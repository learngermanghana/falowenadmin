const test=require("node:test");
const assert=require("node:assert/strict");
const {paymentLifecycle}=require("../functions/levelUpgradeLifecycle");
const row={tuitionFee:3000,paid:0,balanceDue:3000,status:"active",contractStart:"2026-12-05",contractEnd:"2027-06-05"};
test("first partial payment establishes calendar-month deadline",()=>{assert.deepEqual(paymentLifecycle(row,980,"2026-12-05"),{paymentDeadline:"2027-01-05"});assert.deepEqual(paymentLifecycle(row,980,"2027-01-31"),{paymentDeadline:"2027-02-28"});});
test("subsequent partial preserves deadline and final clears it",()=>{const partial={...row,paid:2020,balanceDue:980,paymentDeadline:"2027-01-05"};assert.deepEqual(paymentLifecycle(partial,500,"2026-12-15"),{});assert.deepEqual(paymentLifecycle(partial,0,"2026-12-15"),{paymentDeadline:""});});
