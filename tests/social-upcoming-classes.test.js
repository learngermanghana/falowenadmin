import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { publicSocialClasses } from "../src/utils/socialWorkspaceScope.js";
import { upcomingClassRows, upcomingClassPages, upcomingClassesCaption, renderUpcomingClasses, UPCOMING_CLASSES_URL } from "../src/utils/socialUpcomingClasses.js";

const today = "2026-12-17";
const klass = (id, level, startDate="2027-01-15", extra={}) => ({
  id, name: level+" "+id, levelId:level, language:"German", status:"upcoming",
  publicVisible:true, registrationOpen:true, startDate, endDate:"2027-05-01", ...extra,
});

test("all upcoming public cohorts are sorted by CEFR level and then start date", () => {
  const rows = upcomingClassRows([
    klass("late","A1","2027-02-01"), klass("c1","C1"), klass("b2","B2"), klass("early","A1"),
    klass("a2","A2"), klass("b1","B1"), klass("c2","C2"), klass("early","A1"),
  ], today);
  assert.deepEqual(rows.map(row => row.id), ["early","late","a2","b1","b2","c1","c2"]);
  assert.equal(rows[0].dateLabel, "15 January 2027");
  assert.equal(upcomingClassRows([klass("today","A1",today)],today).length,1);
});

test("the aggregate mode is strictly public, language-scoped and future only", () => {
  const classes = [klass("open","B1"),klass("private","B1",undefined,{private:true}),
    klass("institution","A1",undefined,{institutionId:"university"}),
    klass("closed","A1",undefined,{registrationOpen:false}), klass("hidden","A2",undefined,{publicVisible:false}),
    klass("missing","A2",undefined,{publicVisible:undefined}), klass("expired","A1","2026-12-16"),
    klass("ongoing","A1","2026-12-01",{status:"active"}),
    klass("draft","A1",undefined,{status:"draft"}),
    klass("cancelled","A1",undefined,{status:"cancelled"}),
    klass("no-date","A1",""), klass("swahili","A1",undefined,{language:"Swahili"}),
    klass("self-learning","A1",undefined,{availability:"always"})];
  const publicRows = publicSocialClasses({classes,swahiliClasses:[]}, "german", today);
  assert.deepEqual(upcomingClassRows(publicRows,today).map(row=>row.id),["open"]);
  assert.deepEqual(upcomingClassRows(classes.filter(row=>row.language==="German"),today).map(row=>row.id),["open"]);
});

test("all formats paginate without dropping any cohorts and the caption retains every class", () => {
  const classes=Array.from({length:19},(_,index)=>klass("class-"+index,"A1",undefined,{scheduleRules:[{day:"mon",startTime:"18:00"}],timezone:"Europe/Berlin"}));
  const rows=upcomingClassRows(classes,today);
  for(const [format,limit] of [["square",4],["portrait",6],["story",9]]) {
    const pages=upcomingClassPages(rows,format);
    assert.deepEqual(pages.flat(),rows);
    assert.ok(pages.every(page=>page.length<=limit));
  }
  const caption=upcomingClassesCaption(rows,"swahili");
  assert.ok(rows.every(row=>caption.includes(row.name)));
  assert.match(caption,/Mon 18:00 \(Europe\/Berlin\)/);
  assert.match(caption,/Enquire: https:\/\/www\.falowen\.app\/classes/);
  assert.equal(upcomingClassesCaption([]),"");
});

test("the rendered artwork contains every level, cohort, date and public registration link", () => {
  const rendered = [];
  const rectangles = [];
  const ctx = {
    fillText(text,x,y,maxWidth) { rendered.push({text,x,y,maxWidth}); },
    fillRect(x,y,width,height){rectangles.push({x,y,width,height});},
    measureText(text) { return {width:text.length*17}; },
    drawImage() {},
  };
  const canvas = {getContext:()=>ctx};
  const rows=upcomingClassRows(["A1","A2","B1","B2","C1","C2"].map(level=>klass("cohort",level,undefined,{id:level})),today);
  for(const formatId of ["square","portrait","story"]) {
    rendered.length=0;
    rectangles.length=0;
    const pages=upcomingClassPages(rows,formatId);
    renderUpcomingClasses(canvas,pages[0],{formatId,qrCanvas:{},totalPages:pages.length});
    for(const row of pages[0]){
      assert.ok(rendered.some(item=>item.text===row.level));
      assert.ok(rendered.some(item=>item.text===row.name));
      assert.ok(rendered.some(item=>item.text==="Starts "+row.dateLabel));
    }
    assert.ok(rendered.some(item=>item.text===UPCOMING_CLASSES_URL.replace("https://","")));
    assert.ok(rectangles.every(rect=>rect.x>=0&&rect.y>=0&&rect.x+rect.width<=canvas.width&&rect.y+rect.height<=canvas.height));
  }
});

test("Social Media offers the all-class selection without replacing individual campaigns", () => {
  const page = readFileSync(new URL("../src/pages/SocialMediaPage.jsx",import.meta.url),"utf8");
  const component = readFileSync(new URL("../src/components/SocialUpcomingClasses.jsx",import.meta.url),"utf8");
  assert.match(page,/>Individual class<\/button>/);
  assert.match(page,/>All upcoming classes<\/button>/);
  assert.match(page,/<SocialUpcomingClasses language=\{language\} \/>/);
  assert.match(component,/loadPublicSocialClasses\(language, today\)/);
  assert.match(component,/Download all pages ZIP/);
  assert.match(component,/recordSocialPosterVideo\(\{ posters,/);
  assert.match(component,/pages\.map\(\(_,index\) => renderPage\(index\)\)/);
  assert.match(component,/QRCodeCanvas ref=\{qrRef\} value=\{UPCOMING_CLASSES_URL\}/);
  assert.doesNotMatch(component,/listClassCohorts|fetch\(|publishPost/);
});
