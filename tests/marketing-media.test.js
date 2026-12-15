import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { publicBase, validateManifest, publicCatalog, assetKey } from "../src/utils/marketingMediaCatalog.js";
import { createMarketingMediaHandler } from "../api/marketing-media.js";
const item = { feature:"music",viewport:"desktop",sha256:"a".repeat(64),capturedAt:"2026-12-14T10:00:00Z",approvedAt:"2026-12-14T11:00:00Z" };
const valid = {schemaVersion:1,assets:[item]};
const base = "https://marketing.example.com";
test("approved catalog derives URLs and excludes untrusted metadata",()=>{
  const catalog = publicCatalog({schemaVersion:1,assets:[{...item,imageUrl:"https://evil.example/a",email:"private"}]},base);
  assert.equal(catalog.assets[0].imageUrl,base+"/"+assetKey(item));
  assert.equal(catalog.assets[0].email,undefined);
});
test("invalid features, hashes, timestamps, duplicate entries and private storage rejected",()=>{
  for(const bad of [{...item,feature:"billing"},{...item,sha256:"../private"},{...item,approvedAt:"bad"},{...item,approvedAt:"2025-01-01"}]) assert.throws(()=>validateManifest({schemaVersion:1,assets:[bad]}));
  assert.throws(()=>validateManifest({schemaVersion:1,assets:[item,item]}));
  assert.throws(()=>publicBase("http://marketing.example.com"));
  assert.throws(()=>publicBase("https://abc.r2.cloudflarestorage.com"));
});
function res(){return {headers:{},statusCode:0,body:null,setHeader(k,v){this.headers[k]=v;},status(n){this.statusCode=n;return this;},json(v){this.body=v;return this;}};}
test("public handler GET is read-only and uses only configured catalog",async()=>{
 const calls=[];const handler=createMarketingMediaHandler({env:{MARKETING_MEDIA_PUBLIC_BASE:base},fetchImpl:async(url,opts)=>{calls.push([url,opts.redirect]);return new Response(JSON.stringify(valid));}});
 const r=res();await handler({method:"GET",query:{url:"https://evil.example"}},r);
 assert.equal(r.statusCode,200);assert.deepEqual(calls,[[base+"/catalog.json","error"]]);assert.equal(r.body.assets.length,1);
 const deny=res();await handler({method:"POST"},deny);assert.equal(deny.statusCode,405);assert.equal(calls.length,1);
});
test("missing, invalid and oversized catalog fail closed",async()=>{
 for(const handler of [createMarketingMediaHandler({env:{}}),createMarketingMediaHandler({env:{MARKETING_MEDIA_PUBLIC_BASE:base},fetchImpl:async()=>new Response("x".repeat(33000))}),createMarketingMediaHandler({env:{MARKETING_MEDIA_PUBLIC_BASE:base},fetchImpl:async()=>new Response(JSON.stringify({schemaVersion:1,assets:[{...item,feature:"student-records"}]}))})]){
  const r=res();await handler({method:"GET"},r);assert.equal(r.statusCode,503);assert.equal(r.body.assets,undefined);
 }
});
test("owner-only workspace mount, no capture in API",()=>{
 const ui=readFileSync(new URL("../src/pages/SocialMediaPage.jsx",import.meta.url),"utf8");
 const router=readFileSync(new URL("../api/router.js",import.meta.url),"utf8");
 assert.match(ui,/!restricted && activeTab === "media"/);
 assert.match(router,/path === "marketing-media"/);
});

test("capture readiness rejects loading and navigation-only text",async()=>{
 const { readyText } = await import("../scripts/marketingMedia.mjs");
 const content = "Course Book\n" + "Read the lesson and practise these words. ".repeat(5);
 assert.equal(readyText(content),true);
 assert.equal(readyText("Home Games Course Book"),false);
 for(const state of ["Checking access…","Loading course...","Please wait","Access denied"]) assert.equal(readyText(content+"\n"+state),false);
});
test("batch replacement preserves other slots; exact removal cannot delete newer image",async()=>{
 const { mergeApproved, withoutAsset } = await import("../scripts/marketingMedia.mjs");
 const other = {...item,feature:"games"};
 const replacement = {...item,sha256:"b".repeat(64)};
 const next = mergeApproved({schemaVersion:1,assets:[item,other]},[replacement]);
 assert.deepEqual(next.assets.map(e=>e.sha256),[replacement.sha256,other.sha256]);
 assert.equal(withoutAsset(next,item).assets.length,2);
 assert.deepEqual(withoutAsset(next,replacement).assets.map(e=>e.feature),["games"]);
});
