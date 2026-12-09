import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {staffPageIds,canOpenStaffPage} from "../src/utils/staffPageAccess.js";
import {socialWorkspaceLanguages,publicSocialClasses,loadPublicSocialClasses} from "../src/utils/socialWorkspaceScope.js";
test("Social Media is opt-in and language scope is fail-closed",()=>{
 assert.equal(canOpenStaffPage("/social-media",staffPageIds(undefined,"teacher")),false);
 assert.equal(canOpenStaffPage("/social-media",staffPageIds(["social-media"],"teacher")),true);
 assert.deepEqual(socialWorkspaceLanguages("staff",["swahili"]),["swahili"]);
 assert.deepEqual(socialWorkspaceLanguages("staff",null),[]);
 assert.deepEqual(socialWorkspaceLanguages("admin"),["german","swahili"]);
 assert.equal(canOpenStaffPage("/staff",["social-media"]),false);
});
const row={id:"sw1",slug:"swahili-a1",title:"Kiswahili A1",publicVisible:true,registrationOpen:true,status:"upcoming",startDate:"2027-01-18",endDate:"2027-05-20",timezone:"Europe/Berlin",zoomUrl:"https://example.invalid/secret",scheduleRules:[{day:"mon",startTime:"18:00",durationMinutes:90}]};
const today="2026-12-09";
const catalogue={classes:[{...row,id:"de1",language:"German"}],swahiliClasses:[row,{...row,id:"private",publicVisible:false},{...row,id:"invite",invitationOnly:true},{...row,id:"hamburg",institutionId:"university-hamburg"},{...row,id:"closed",registrationOpen:false},{...row,id:"wrong",language:"German"},{...row,id:"draft",status:"draft"},{...row,id:"missing",publicVisible:undefined}]};
test("public class campaigns exclude private, closed and cross-language records",async()=>{
 const rows=publicSocialClasses(catalogue,"swahili",today);
 assert.deepEqual(rows.map(r=>r.id),["sw1"]);
 assert.equal(rows[0].language,"Swahili");
 assert.equal(rows[0].timezone,"Europe/Berlin");
 assert.equal(rows[0].classUrl,"/classes/#swahili-a1");
 assert.equal(rows[0].zoomUrl,undefined);
 assert.deepEqual(publicSocialClasses(catalogue,"german",today).map(r=>r.id),["de1"]);
 assert.deepEqual(await loadPublicSocialClasses("swahili",today,async()=>({ok:true,json:async()=>catalogue})),rows);
});
test("Kiswahili workspace uses its own post editor and public catalogue, not student reviews API",()=>{
 const ui=readFileSync(new URL("../src/pages/SocialMediaPage.jsx",import.meta.url),"utf8");
 const editor=readFileSync(new URL("../src/components/SocialKiswahiliPosts.jsx",import.meta.url),"utf8");
 assert.match(ui,/restricted \|\| swahili \? await loadPublicSocialClasses/);
 assert.match(ui,/swahili && activeTab !== "posters" \? <SocialKiswahiliPosts/);
 assert.match(editor,/Export answer PNG/);
 assert.match(editor,/permission to share this genuine review/);
 assert.doesNotMatch(editor,/fetch\(|localStorage|publishReview/);
});
