import test from "node:test";
import assert from "node:assert/strict";
import {mergePrivateClassEnquiries} from "../src/services/studentLeadService.js";
test("private class leads are deduplicated by class/contact and retain existing registration status",()=>{
 const row={id:"p1",language:"german",email:"person@example.com",number:"+233201234567",className:"A1 Freiburg",classSlug:"a1-freiburg",createdAt:"2026-12-14",privateEnquiry:true,source:"classes-brochure-german"};
 const old={id:"legacy",email:"person@example.com",className:"A1 Freiburg",status:"student_registered",paymentStatus:"paid"};
 const rows=mergePrivateClassEnquiries([old],[row,{...row,id:"p2",createdAt:"2026-12-13"},{...row,id:"p3",language:"swahili",className:"Kiswahili A1",classSlug:"swahili-a1"}]);
 assert.equal(rows.length,2);
 assert.equal(rows.find(x=>x.id==="legacy").paymentStatus,"paid");
 assert.equal(rows.find(x=>x.id==="legacy").number,"+233201234567");
 assert.equal(rows.find(x=>x.id==="p3").language,"swahili");
});
