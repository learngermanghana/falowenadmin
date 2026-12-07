import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const app=readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
const page=readFileSync(new URL("../src/pages/ProfessionalEnrolmentsPage.jsx",import.meta.url),"utf8");
test("professional enrolment page is admin-only and uses the authenticated read API",()=>{
 assert.match(app,/path="\/professional-enrolments" element={<ProtectedRoute>{role === "admin"/);
 assert.match(page,/if\(role!=="admin"\)return null/);
 assert.match(page,/Authorization:"Bearer "\+token/);
 assert.match(page,/professional\/admin\/enrolments/);
 assert.match(page,/professional\/admin\/welcome/);
 assert.doesNotMatch(page,/setInterval|onSnapshot|updateDoc/);
});
