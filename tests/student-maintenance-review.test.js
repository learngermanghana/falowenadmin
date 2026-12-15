import {test} from "node:test";
import assert from "node:assert/strict";
import {studentMaintenanceReasons} from "../src/utils/studentMaintenance.js";
const now=Date.UTC(2026,11,13);
const day=86400000;
test("trial recovery window is protected and expired trial appears once after retention",()=>{
  const student={status:"trial_expired",trialStartedAt:now-20*day,trialEndsAt:now-13*day,email:"example@example.test"};
  assert.deepEqual(studentMaintenanceReasons(student,now),["reminder"]);
  assert.deepEqual(studentMaintenanceReasons({...student,trialStartedAt:now-40*day,trialEndsAt:now-33*day},now),["trial"]);
});
test("paid, managed and institutional students are protected from trial cleanup",()=>{
  const base={status:"trial_expired",trialStartedAt:now-40*day,trialEndsAt:now-33*day};
  for(const protectedFields of [{paid:100},{paymentStatus:"Partially Paid"},{trialConvertedAt:now-10*day},{effectiveEnrollmentId:"enrollment"},{registrationSource:"university-invite"},{accountType:"exam_only"},{secondaryProgram:"swahili"}]) assert.deepEqual(studentMaintenanceReasons({...base,...protectedFields},now),[]);
  assert.deepEqual(studentMaintenanceReasons({...base,paid:100,contractEnd:now-1},now),["contract"]);
});
test("stale nontrial unpaid registrations are separate from trial retention",()=>{
  assert.deepEqual(studentMaintenanceReasons({status:"pending",paymentStatus:"pending",joined_at:now-8*day},now),["unpaid"]);
  assert.deepEqual(studentMaintenanceReasons({status:"pending",paymentStatus:"pending",joined_at:now-8*day,trialStartedAt:now-8*day},now),[]);
});
