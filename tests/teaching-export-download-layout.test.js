import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("prepared file remains available for a direct user download",()=>{
 const source=read("src/components/TeachingVideoExport.jsx");
 assert.match(source,/setPrepared\(\{url:URL.createObjectURL\(blob\),name\}\)/);
 assert.match(source,/href=\{prepared.url\} download=\{prepared.name\}/);
 assert.match(source,/URL.revokeObjectURL\(prepared.url\)/);
 assert.match(source,/await document.exitFullscreen\(\);window.print\(\)/);
});
test("shared export workspace has top aligned scroll and unclipped print",()=>{
 const css=read("src/components/TeachingVideoExport.css");
 assert.match(css,/presenter-content\.presenter-content-video-export/);
 assert.match(css,/align-content:start; justify-content:start/);
 assert.match(css,/overflow:visible!important/);
});
