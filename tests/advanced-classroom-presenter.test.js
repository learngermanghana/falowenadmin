import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../src/components/TeachingSlidePresenter.jsx",import.meta.url),"utf8");
const css=readFileSync(new URL("../src/components/AdvancedClassroomPresenter.css",import.meta.url),"utf8");
test("advanced classroom styling is scoped and teacher tools stay mounted",()=>{
 assert.match(source, /advancedDesign = \["C1", "C2"\]\.includes\(presenterLevel\)/);
 assert.match(source,/advanced-tools-collapsed/);
 assert.match(source,/aria-expanded=\{advancedToolsOpen\}/);
 assert.match(source,/<PresenterSessionTimer/);
 assert.match(source,/<PresenterStudentPicker/);
 assert.match(css,/grid-template-columns:minmax\(0,1fr\)/);
 assert.match(css,/overflow:auto/);
});
test("classroom teaching view shares exported scenes and existing interactive slides",()=>{
 assert.match(source,/buildLectureScenes\(slide, teachingStages\)/);
 assert.match(source,/lectureLayout\(lectureScene\)/);
 assert.match(source,/Back to interactive slide/);
 assert.match(source,/appendVideoExportStage\(slide, teachingStages\)/);
 assert.match(source,/<TeachingVideoExport/);
});
