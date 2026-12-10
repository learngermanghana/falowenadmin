import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function write(relativePath, content) {
  fs.writeFileSync(path.join(root, relativePath), content, "utf8");
}

function replaceRequired(content, before, after, label) {
  if (content.includes(after)) return content;
  if (!content.includes(before)) throw new Error(`Payment-driven upgrade patch could not find ${label}.`);
  return content.replace(before, after);
}

function replaceBetween(content, startMarker, endMarker, replacement, label) {
  const start = content.indexOf(startMarker);
  if (start < 0) throw new Error(`Payment-driven upgrade patch could not find ${label} start.`);
  const end = content.indexOf(endMarker, start + startMarker.length);
  if (end < 0) throw new Error(`Payment-driven upgrade patch could not find ${label} end.`);
  return `${content.slice(0, start)}${replacement}${content.slice(end)}`;
}

function patchFunctions() {
  const file = "functions/index.js";
  let content = read(file);

  content = replaceRequired(
    content,
    'if (!["pending", "expired"].includes(upgradeStatus)) return res.status(409).json({ ok: false, error: "This student has no payable level upgrade." });',
    'if (!["awaiting_payment", "pending", "expired"].includes(upgradeStatus)) return res.status(409).json({ ok: false, error: "This student has no payable level upgrade." });',
    "upgrade payment-link status guard",
  );

  const accountingStart = '    if (paymentPurpose === "level_upgrade") {\n';
  const accountingEnd = '    } else {\n      const currentBalance = resolveStudentCurrentBalance(student);';
  const accountingReplacement = `    if (paymentPurpose === "level_upgrade") {
      const upgradeStatus = String(student.upgradeStatus || "").trim().toLowerCase();
      const targetLevel = normalizeContractLevel(payment.targetLevel || student.upgradeToLevel);
      const expectedTargetLevel = normalizeContractLevel(student.upgradeToLevel);
      if (!["awaiting_payment", "pending", "expired"].includes(upgradeStatus)) throw new Error("Student has no payable level upgrade");
      if (!targetLevel || (expectedTargetLevel && targetLevel !== expectedTargetLevel)) throw new Error("Payment target level does not match the student upgrade");

      const currentUpgradeBalance = roundMoney(student.upgradeBalanceDue);
      if (currentUpgradeBalance <= 0) throw new Error("Student upgrade has no outstanding balance");
      if (tuitionCredit > currentUpgradeBalance + 0.01) throw new Error("Upgrade payment exceeds the remaining balance");

      const nextUpgradePaid = roundMoney(paymentNumber(student.upgradePaid) + tuitionCredit);
      const nextUpgradeBalance = roundMoney(Math.max(0, currentUpgradeBalance - tuitionCredit));
      const upgradeCompleted = nextUpgradeBalance <= 0;
      nextBalance = nextUpgradeBalance;
      paymentStatus = upgradeCompleted ? "Paid" : "Partially Paid";

      studentUpdate = {
        paid: nextPaid,
        upgradePaid: nextUpgradePaid,
        upgradeBalanceDue: nextUpgradeBalance,
        lastPaymentAmount: tuitionCredit,
        lastPaymentProvider: "Paystack",
        lastPaymentReference: reference,
        lastPaymentAt: paymentTimestamp,
        updated_at: admin.firestore.FieldValue.serverTimestamp(),
      };

      if (upgradeCompleted) {
        const extendedContractEnd = computeExtendedContractEnd(student.contractEnd, paidAtDate, CONTRACT_TERM_MONTHS);
        Object.assign(studentUpdate, {
          level: targetLevel,
          paidLevel: targetLevel,
          balanceDue: 0,
          balance: 0,
          paymentStatus: "Paid",
          status: "Paid",
          contractEnd: extendedContractEnd,
          contractTermMonths: String(CONTRACT_TERM_MONTHS),
          upgradeStatus: "completed",
          upgradeCompletedAt: paymentTimestamp,
          paymentReminderLevel: admin.firestore.FieldValue.delete(),
        });
        if (String(student.upgradeTargetClassName || "").trim()) studentUpdate.className = String(student.upgradeTargetClassName).trim();
      } else if (upgradeStatus === "awaiting_payment") {
        const graceEnd = computeUpgradeGraceEnd(paidAtDate);
        Object.assign(studentUpdate, {
          level: targetLevel,
          balanceDue: nextUpgradeBalance,
          balance: nextUpgradeBalance,
          paymentStatus: "Partially Paid",
          status: "Active",
          upgradeStatus: "pending",
          upgradeStartedAt: paymentTimestamp,
          upgradeGraceEnd: graceEnd ? graceEnd.toISOString().slice(0, 10) : "",
          paymentReminderLevel: targetLevel,
        });
        if (String(student.upgradeTargetClassName || "").trim()) studentUpdate.className = String(student.upgradeTargetClassName).trim();
      } else if (upgradeStatus === "pending") {
        Object.assign(studentUpdate, {
          level: targetLevel,
          balanceDue: nextUpgradeBalance,
          balance: nextUpgradeBalance,
          paymentStatus: "Partially Paid",
          status: "Active",
          paymentReminderLevel: targetLevel,
        });
        if (String(student.upgradeTargetClassName || "").trim()) studentUpdate.className = String(student.upgradeTargetClassName).trim();
      }
`;
  content = replaceBetween(content, accountingStart, accountingEnd, accountingReplacement, "level-upgrade accounting");

  const routeStart = 'app.post("/payments/start-upgrade", async (req, res) => {\n';
  const routeEnd = 'app.post("/payments/reconcile-student/:studentId", async (req, res) => {\n';
  const routeReplacement = `app.post("/payments/start-upgrade", async (req, res) => {
  try {
    const user = await requirePaymentAdmin(req);
    const studentId = String(req.body?.studentId || "").trim();
    const requestedTargetLevel = normalizeContractLevel(req.body?.targetLevel);
    const tuitionFee = roundMoney(req.body?.tuitionFee);
    const targetClassName = String(req.body?.targetClassName || "").trim();
    if (!studentId) return res.status(400).json({ ok: false, error: "studentId is required" });
    if (tuitionFee <= 0) return res.status(400).json({ ok: false, error: "A valid full tuition fee is required" });

    const studentRef = db.collection(STUDENTS_COLLECTION).doc(studentId);
    let responseUpdate = null;
    await db.runTransaction(async (transaction) => {
      const snap = await transaction.get(studentRef);
      if (!snap.exists) { const error = new Error("Student not found"); error.statusCode = 404; throw error; }
      const student = snap.data() || {};
      const currentLevel = normalizeContractLevel(student.paidLevel || student.level);
      const expectedTargetLevel = nextContractLevel(currentLevel);
      const targetLevel = requestedTargetLevel || expectedTargetLevel;
      if (!currentLevel || !expectedTargetLevel) { const error = new Error("This student has no next Falowen level to upgrade to"); error.statusCode = 400; throw error; }
      if (targetLevel !== expectedTargetLevel) { const error = new Error("Upgrades must move to the next level: " + expectedTargetLevel); error.statusCode = 400; throw error; }
      if (!contractIsActive(student.contractEnd, new Date())) { const error = new Error("The current paid contract has expired. Renew the current level before preparing a next-level upgrade."); error.statusCode = 409; throw error; }

      const previousBalance = resolveStudentCurrentBalance(student);
      if (previousBalance > 0.01) { const error = new Error("Complete the current level balance before preparing a next-level upgrade."); error.statusCode = 409; throw error; }

      const existingUpgradeStatus = String(student.upgradeStatus || "").trim().toLowerCase();
      if (["awaiting_payment", "pending", "expired"].includes(existingUpgradeStatus)) { const error = new Error("This student already has an unfinished level upgrade."); error.statusCode = 409; throw error; }

      const upgradeId = createUpgradeId(studentId);
      const paidLevel = normalizeContractLevel(student.paidLevel || currentLevel) || currentLevel;
      const update = {
        paidLevel,
        upgradeId,
        upgradeStatus: "awaiting_payment",
        upgradeFromLevel: currentLevel,
        upgradeToLevel: targetLevel,
        upgradeTuitionFee: tuitionFee,
        upgradePaid: 0,
        upgradeBalanceDue: tuitionFee,
        upgradePreviousLevel: currentLevel,
        upgradePreviousClassName: String(student.className || ""),
        upgradePreviousBalanceDue: previousBalance,
        upgradePreviousPaymentStatus: String(student.paymentStatus || "Paid"),
        upgradePreviousStatus: String(student.status || "Paid"),
        upgradeTargetClassName: targetClassName,
        upgradeCreatedBy: user.uid,
        upgradeCreatedAt: admin.firestore.FieldValue.serverTimestamp(),
        upgradeStartedAt: admin.firestore.FieldValue.delete(),
        upgradeGraceEnd: admin.firestore.FieldValue.delete(),
        paymentReminderLevel: admin.firestore.FieldValue.delete(),
        updated_at: admin.firestore.FieldValue.serverTimestamp(),
      };
      transaction.set(studentRef, update, { merge: true });
      responseUpdate = {
        paidLevel,
        upgradeId,
        upgradeStatus: "awaiting_payment",
        upgradeFromLevel: currentLevel,
        upgradeToLevel: targetLevel,
        upgradeTuitionFee: tuitionFee,
        upgradePaid: 0,
        upgradeBalanceDue: tuitionFee,
        upgradePreviousLevel: currentLevel,
        upgradePreviousClassName: String(student.className || ""),
        upgradePreviousBalanceDue: previousBalance,
        upgradePreviousPaymentStatus: String(student.paymentStatus || "Paid"),
        upgradePreviousStatus: String(student.status || "Paid"),
        upgradeTargetClassName: targetClassName,
      };
    });
    return res.json({ ok: true, studentUpdate: responseUpdate });
  } catch (error) {
    return res.status(error?.statusCode || 500).json({ ok: false, error: error?.message || "Could not prepare level upgrade" });
  }
});

app.post("/payments/restore-paid-contract", async (req, res) => {
  try {
    const user = await requirePaymentAdmin(req);
    const studentId = String(req.body?.studentId || "").trim();
    if (!studentId) return res.status(400).json({ ok: false, error: "studentId is required" });

    const studentRef = db.collection(STUDENTS_COLLECTION).doc(studentId);
    let responseUpdate = null;
    await db.runTransaction(async (transaction) => {
      const snap = await transaction.get(studentRef);
      if (!snap.exists) { const error = new Error("Student not found"); error.statusCode = 404; throw error; }

      const student = snap.data() || {};
      const upgradeStatus = String(student.upgradeStatus || "").trim().toLowerCase();
      if (!["pending", "expired"].includes(upgradeStatus)) {
        const error = new Error("Only a partial or expired unfinished upgrade can be returned to the paid contract.");
        error.statusCode = 409;
        throw error;
      }

      const remainingUpgradeBalance = roundMoney(student.upgradeBalanceDue);
      if (remainingUpgradeBalance <= 0) {
        const error = new Error("This upgrade has no outstanding balance and cannot be downgraded.");
        error.statusCode = 409;
        throw error;
      }

      const paidLevel = normalizeContractLevel(
        student.paidLevel || student.upgradePreviousLevel || student.upgradeFromLevel,
      );
      if (!paidLevel) {
        const error = new Error("Falowen cannot identify the student's previous paid level.");
        error.statusCode = 409;
        throw error;
      }

      const previousBalance = roundMoney(student.upgradePreviousBalanceDue);
      const previousPaymentStatus = String(
        student.upgradePreviousPaymentStatus || (previousBalance <= 0 ? "Paid" : "Partially Paid"),
      );
      const previousStatus = String(
        student.upgradePreviousStatus || (previousBalance <= 0 ? "Paid" : "Active"),
      );
      const previousClassName = String(student.upgradePreviousClassName || "").trim();
      const update = {
        level: paidLevel,
        paidLevel,
        balanceDue: previousBalance,
        balance: previousBalance,
        paymentStatus: previousPaymentStatus,
        status: previousStatus,
        upgradeStatus: "expired",
        upgradeExpiredAt: admin.firestore.FieldValue.serverTimestamp(),
        upgradeRestoredAt: admin.firestore.FieldValue.serverTimestamp(),
        upgradeRestoredBy: user.uid,
        paymentReminderLevel: admin.firestore.FieldValue.delete(),
        updated_at: admin.firestore.FieldValue.serverTimestamp(),
      };

      if (String(student.upgradeTargetClassName || "").trim()) {
        update.className = previousClassName || admin.firestore.FieldValue.delete();
      }

      transaction.set(studentRef, update, { merge: true });
      transaction.set(db.collection("auditLogs").doc(), {
        type: "studentUpgrade.restoredPaidContract",
        studentId,
        fromLevel: student.level || student.upgradeToLevel || "",
        restoredLevel: paidLevel,
        targetLevel: student.upgradeToLevel || "",
        remainingBalance: remainingUpgradeBalance,
        upgradeId: student.upgradeId || "",
        contractEnd: student.contractEnd || "",
        actorId: user.uid,
        reason: "admin_manual_restore",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      responseUpdate = {
        level: paidLevel,
        paidLevel,
        balanceDue: previousBalance,
        balance: previousBalance,
        paymentStatus: previousPaymentStatus,
        status: previousStatus,
        upgradeStatus: "expired",
        paymentReminderLevel: "",
        ...(String(student.upgradeTargetClassName || "").trim() ? { className: previousClassName } : {}),
      };
    });

    return res.json({ ok: true, studentUpdate: responseUpdate });
  } catch (error) {
    return res.status(error?.statusCode || 500).json({ ok: false, error: error?.message || "Could not restore the paid contract" });
  }
});

`;
  content = replaceBetween(content, routeStart, routeEnd, routeReplacement, "start-upgrade route");

  // Register outside the generated lifecycle block so repeated patch runs remain idempotent.
  const manualRoute = 'require("./manualUpgradePayment").registerManualUpgradePayment({ app, db, admin, requirePaymentAdmin, studentsCollection: STUDENTS_COLLECTION });';
  if (!content.includes(manualRoute)) {
    const marker = 'app.post("/payments/reconcile-student/:studentId", async (req, res) => {';
    if (!content.includes(marker)) throw new Error("Manual upgrade route anchor missing");
    content = content.replace(marker, manualRoute + "\n" + marker);
  }
  const enrollmentHook = '    if (payment.purpose === "level_enrollment") return require("./studentLevelEnrollments").applyEnrollmentCheckout({transaction, paymentRef, payment, eventData, db, admin});';
  if (!content.includes(enrollmentHook)) {
    const marker = '    const payment = paymentSnap.data() || {};';
    const start = content.indexOf('async function applySuccessfulPaystackPayment(');
    const index = content.indexOf(marker, start);
    if (start < 0 || index < 0) throw new Error("Enrollment webhook anchor missing");
    content = content.slice(0,index) + marker + "\n" + enrollmentHook + content.slice(index+marker.length);
  }
  const enrollmentRoute = 'require("./studentLevelEnrollments").registerEnrollmentCheckout({app,db,admin,requirePaymentAdmin,initializePaystackPayment,calculateStudentCheckoutAmount,createPaymentReference,verifyPaystackTransaction,applySuccessfulPaystackPayment});';
  content = content.replace('require("./studentLevelEnrollments").registerEnrollmentCheckout({app,db,admin,requirePaymentAdmin,initializePaystackPayment,calculateStudentCheckoutAmount,createPaymentReference});', enrollmentRoute);
  if (!content.includes(enrollmentRoute)) {
    const marker = 'app.post("/payments/reconcile-student/:studentId", async (req, res) => {';
    if (!content.includes(marker)) throw new Error("Enrollment checkout route anchor missing");
    content = content.replace(marker,enrollmentRoute+"\n"+marker);
  }
  // A webhook replay retries the same sheet version without re-crediting tuition.
  // Remove the older generated block on repeated builds before inserting the receipt-aware block.
  content = content.replace("    if (result.enrollmentId && !result.requiresAllocation) { const ref = db.collection(\"students\").doc(result.studentId).collection(\"levelEnrollments\").doc(result.enrollmentId); const sync = await require(\"./levelEnrollmentSheetSync\").syncEnrollmentRef({ref,db,admin}); if (sync.status !== \"synced\") throw new Error(sync.error || \"Enrollment sheet synchronization incomplete\"); }\n", '');
  content = replaceRequired(content,
    '    console.log("paystack_payment_applied", result);',
    '    if (result.enrollmentId && !result.requiresAllocation) { const ref = db.collection("students").doc(result.studentId).collection("levelEnrollments").doc(result.enrollmentId); const sync = await require("./levelEnrollmentSheetSync").syncEnrollmentRef({ref,db,admin}); const receipt = await require("./levelPaymentReceipts").safeLevelPaymentReceipt({db,admin,studentId:result.studentId,enrollmentId:result.enrollmentId,reference:result.reference}); console.log("level_payment_receipt",receipt); if (sync.status !== "synced") throw new Error(sync.error || "Enrollment sheet synchronization incomplete"); }\n    console.log("paystack_payment_applied", result);',
    "enrollment webhook sheet recovery");
  // Sheet sync is optional. A missing integration must not block the core API deployment.
  content = content.replace('const levelEnrollmentSyncSecret = defineSecret("LEVEL_ENROLLMENT_SYNC_SECRET");\n', '').replace('    levelEnrollmentSyncSecret,\n', '');
  content = content.replace(/^exports\.syncLevelEnrollmentSheet = .*\n/gm, '');
  content += '\nexports.syncLevelEnrollmentSheet = require("firebase-functions/v2/firestore").onDocumentWritten({document:"students/{studentId}/levelEnrollments/{enrollmentId}"}, async event => { const after=event.data?.after; if (!after?.exists) return; const before=event.data?.before; const next=after.data(); if (before?.exists && before.data().sheetVersion===next.sheetVersion) return; if(next.sheetSyncStatus!=="pending") return; const sync=await require("./levelEnrollmentSheetSync").syncEnrollmentRef({ref:after.ref,db,admin}); if(next.lastPaystackReference && (!before?.exists || before.data().lastPaystackReference!==next.lastPaystackReference)){ const receipt=await require("./levelPaymentReceipts").safeLevelPaymentReceipt({db,admin,studentId:event.params.studentId,enrollmentId:event.params.enrollmentId,reference:next.lastPaystackReference}); console.log("level_payment_receipt",receipt); } return sync; });\n';
  write(file, content);
}

patchFunctions();
console.log("Payment-driven student upgrade rules applied.");
