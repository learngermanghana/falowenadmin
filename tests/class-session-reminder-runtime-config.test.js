import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { runClassSessionReminderEmailJob, sendManualClassReminder } = require("../functions/classSessionReminderEmails.js");

function createFirestore(seed = {}) {
  const collections = new Map();
  const nestedDocs = new Map();

  for (const [name, rows] of Object.entries(seed)) {
    collections.set(name, new Map(Object.entries(rows)));
  }

  function collectionMap(name) {
    if (!collections.has(name)) collections.set(name, new Map());
    return collections.get(name);
  }

  function snapshot(id, value) {
    return { id, exists: value !== undefined, data: () => value };
  }

  function collectionDocRef(name, id) {
    const map = collectionMap(name);
    return {
      id,
      async get() {
        return snapshot(id, map.get(id));
      },
      async set(value, options = {}) {
        const current = map.get(id) || {};
        map.set(id, options.merge ? { ...current, ...value } : value);
      },
    };
  }

  function nestedRef(path) {
    return {
      id: path.split("/").at(-1),
      path,
      async get() {
        return snapshot(this.id, nestedDocs.get(path));
      },
      async set(value, options = {}) {
        const current = nestedDocs.get(path) || {};
        nestedDocs.set(path, options.merge ? { ...current, ...value } : value);
      },
    };
  }

  return {
    collection(name) {
      return {
        doc(id) {
          return collectionDocRef(name, id);
        },
        where(field, op, value) {
          const filters = [[field, op, value]];
          const query = {
            where(f, o, v) { filters.push([f, o, v]); return query; },
            async get() {
              return { docs: [...collectionMap(name)].filter(([, row]) => filters.every(([f, o, v]) => {
                const actual = row[f];
                if (actual == null || typeof actual !== typeof v) return false;
                return o === "==" ? actual === v : o === ">=" ? actual >= v : actual <= v;
              })).map(([id, row]) => ({ id, data: () => row })) };
            },
          };
          return query;
        },
        async get() {
          return {
            docs: [...collectionMap(name)].map(([id, value]) => ({ id, data: () => value })),
          };
        },
      };
    },
    doc(path) {
      return nestedRef(path);
    },
    async runTransaction(callback) {
      return callback({
        get: (ref) => ref.get(),
        set: (ref, value, options) => ref.set(value, options),
      });
    },
    readNested(path) {
      return nestedDocs.get(path);
    },
  };
}

const admin = {
  firestore: {
    FieldValue: {
      serverTimestamp: () => ({ serverTimestamp: true }),
    },
    Timestamp: {
      fromMillis: (milliseconds) => ({
        milliseconds,
        toMillis: () => milliseconds,
        toDate: () => new Date(milliseconds),
      }),
    },
  },
};

test("a backup reminder accepts the class's legacy session owner and still rejects foreign ownership", async () => {
  const classId = "example-class-document";
  const name = "A1 Example Klasse";
  const sessionId = `${name}_2026-12-12_0800`;
  const klass = { name, status: "active", levelId: "A1", timezone: "Africa/Accra" };
  const session = {
    classId: name, startsAt: "2026-12-12T08:00:00Z", endsAt: "2026-12-12T09:30:00Z",
    status: "scheduled", assignmentIds: ["A1-1.2"],
  };
  const db = createFirestore({
    classes: { [classId]: klass },
    classSessions: { [sessionId]: session },
    students: {
      enrolled: { classId, role: "student", status: "active", name: "Learner", email: "learner@example.test" },
      other: { classId: "foreign-class", role: "student", status: "active", email: "other@example.test" },
    },
  });
  const delivered = [];
  const send = () => sendManualClassReminder({
    admin, db, classId, sessionId, now: new Date("2026-12-11T17:37:00Z"),
    runtimeConfig: { communication: { announcement_webhook_url: "https://mailer.example.test/reminder" } },
    fetchImpl: async (_url, { body }) => {
      delivered.push(...JSON.parse(body).rows);
      return { ok: true, json: async () => ({ ok: true, count: 1 }) };
    },
  });

  const result = await send();
  assert.equal(result.sent, 1);
  assert.equal(new URL(result.checkinUrl).searchParams.get("classId"), classId);
  assert.equal(new URL(result.checkinUrl).searchParams.get("sessionId"), sessionId);
  assert.equal((await send()).skipped, "already_sent_or_changed");
  assert.deepEqual(delivered.map((row) => row.email), ["learner@example.test"]);

  await db.collection("classSessions").doc(sessionId).set({ classRecordId: "foreign-class" }, { merge: true });
  await assert.rejects(send, /Session does not belong to this class/);
  assert.equal(delivered.length, 1);
});

test("scheduler opens check-in at 30 minutes and sends one email at 15 despite legacy lead settings", async () => {
  const classId = "Y4xjoaF5wK0RmDyIEvkY";
  const sessionId = "A2 Munich Klasse_2026-09-02_1900";
  const klass = {
    name: "A2 Munich Klasse",
    timezone: "Africa/Accra",
    status: "active",
    levelId: "A2",
  };
  const session = {
    classId,
    startsAt: "2026-09-02T19:00:00.000Z",
    endsAt: "2026-09-02T20:30:00.000Z",
    status: "scheduled",
    topic: "Day 14: Beruf und Karriere",
    assignmentIds: ["A2-5.14"],
  };
  const student = {
    classId,
    role: "student",
    status: "active",
    name: "Ama Student",
    email: "ama@example.com",
  };
  const db = createFirestore({
    classes: { [classId]: klass },
    classSessions: { [sessionId]: session },
    students: { "student-1": student },
    holidayCalendar: {},
    classReminderSends: {},
  });

  let delivered = null;
  const fetchImpl = async (url, options) => {
    delivered = { url, body: JSON.parse(options.body) };
    return {
      ok: true,
      status: 200,
      json: async () => ({ ok: true, count: 1 }),
    };
  };

  const runtimeConfig = {
    communication: {
      announcement_webhook_url: "https://mailer.example.test/class-reminder",
      class_checkin_base_url: "https://attendance.example.test/",
      class_reminder_leads_minutes: [30, 5],
    },
  };

  const runAt = (time) => runClassSessionReminderEmailJob({
    admin,
    db,
    runtimeConfig,
    now: new Date(`2026-09-02T${time}:00.000Z`),
    fetchImpl,
  });

  const early = await runAt("18:30");
  assert.equal(early.autoOpen.opened, 1);
  assert.equal(early.sent, 0);
  assert.equal(delivered, null);

  const result = await runAt("18:45");
  assert.equal(result.sent, 1);
  assert.equal(delivered.url, "https://mailer.example.test/class-reminder");
  assert.equal(delivered.body.rows.length, 1);
  assert.equal(delivered.body.rows[0].reminder_lead_minutes, "15");
  assert.equal((await runAt("18:55")).sent, 0);
  assert.match(delivered.body.rows[0].checkin_link, /^https:\/\/attendance\.example\.test\/checkin\?/);
  assert.match(delivered.body.rows[0].announcement, /https:\/\/attendance\.example\.test\/checkin\?/);

  const attendance = db.readNested(`attendance/${classId}/sessions/${sessionId}`);
  assert.equal(attendance.opened, true);
  assert.equal(attendance.assignmentId, "A2-5.14");
  assert.equal(attendance.autoOpenLeadMinutes, 30);
});

test("class reminder worker exposes manual delivery without any Firebase scheduler factory", () => {
  const worker = require("../functions/classSessionReminderEmails.js");
  assert.equal(typeof worker.sendManualClassReminder, "function");
  assert.equal(worker.createClassSessionReminderEmailJob, undefined);
});
