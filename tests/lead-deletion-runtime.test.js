import test from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { runInNewContext } from "node:vm";

function buildRoute(t, options = {}) {
  const root = mkdtempSync(join(tmpdir(), "falowen-lead-delete-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const dir of ["functions", "scripts"]) mkdirSync(join(root, dir));
  cpSync("functions/index.js", join(root, "functions/index.js"));
  const config = JSON.parse(readFileSync("firebase.json", "utf8"));
  const predeploy = config.functions.find(f => f.codebase === "falowenadmin").predeploy;
  const patches = predeploy.filter(cmd => /patchStudent(?:Lead)?DeletionRuntime/.test(cmd));
  assert.equal(patches.length, 2);
  for (const command of patches) {
    const path = command.split(" ")[1];
    cpSync(path, join(root, path));
    const patch = spawnSync(process.execPath, [path], { cwd: root, encoding: "utf8" });
    assert.equal(patch.status, 0, patch.stderr || patch.stdout);
  }
  const generated = readFileSync(join(root, "functions/index.js"), "utf8");
  const begin = generated.indexOf("async function deleteLeadRowFromSheet(");
  const end = generated.indexOf('app.post("/students/delete-account"', begin);
  assert.ok(begin >= 0 && end > begin);
  let route;
  const requests = [];
  runInNewContext(generated.slice(begin, end), {
    app: { post(path, handler) { assert.equal(path, "/student-leads/delete"); route = handler; } },
    runtimeConfig: options.runtimeConfig || {},
    process: { env: options.env || {} },
    requireAuth: async () => options.account || { admin: true },
    cleanIdentifier: value => String(value || "").trim(),
    normalizeLower: value => String(value || "").trim().toLowerCase(),
    fetch: async (url, { body }) => {
      requests.push({ url, body: JSON.parse(body) });
      return { ok: true, json: async () => {
        if (options.nonJson) throw new Error("not JSON");
        return { ok: true };
      } };
    },
  });
  return {
    requests,
    async invoke() {
      const result = { status: 200 };
      await route({ body: { leadId: "test-lead" } }, {
        status(code) { result.status = code; return this; },
        json(body) { result.body = body; },
      });
      return result;
    },
  };
}

const dedicated = { student_delete: { webhook_url: "https://example.test/delete", webhook_token: "test-only" } };

test("generated admin route sends the dedicated lead delete request", async t => {
  const route = buildRoute(t, { runtimeConfig: dedicated });
  const result = await route.invoke();
  assert.equal(result.body.ok, true);
  assert.equal(route.requests.length, 1);
  assert.equal(route.requests[0].url, "https://example.test/delete");
  assert.equal(route.requests[0].body.action, "deleteLead");
  assert.equal(route.requests[0].body.secret, "test-only");
  assert.equal(route.requests[0].body.leadId, "test-lead");
});

test("missing or partial dedicated configuration fails closed", async t => {
  const route = buildRoute(t, { env: { STUDENT_DELETE_APPS_SCRIPT_URL: "https://example.test/partial" }, runtimeConfig: dedicated });
  const result = await route.invoke();
  assert.equal(result.status, 502);
  assert.match(result.body.error, /not configured/);
  assert.equal(route.requests.length, 0);
});

test("non-admin cannot reach the webhook", async t => {
  const route = buildRoute(t, { runtimeConfig: dedicated, account: { admin: false } });
  assert.equal((await route.invoke()).status, 403);
  assert.equal(route.requests.length, 0);
});

test("a non-JSON response is not a successful deletion", async t => {
  const route = buildRoute(t, { runtimeConfig: dedicated, nonJson: true });
  assert.equal((await route.invoke()).status, 502);
});
