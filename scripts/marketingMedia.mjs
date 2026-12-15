// Local, interactive only. Never run with real student or staff credentials.
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, writeFile, realpath, stat, rm, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join, basename, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { FEATURES, VIEWPORTS, publicBase, approvedEntry, assetKey, validateManifest } from "../src/utils/marketingMediaCatalog.js";

const hash = data => createHash("sha256").update(data).digest("hex");
const env = process.env;
function requireChoice(obj, key, label) {
  if (!Object.hasOwn(obj, key)) throw new Error("Unknown " + label + ". Choose: " + Object.keys(obj).join(", "));
  return obj[key];
}
function inside(parent, child) {
  return child === parent || child.startsWith(parent + "/") || child.startsWith(parent + "\\");
}
async function privateDirectory() {
  const dir = await mkdtemp(join(tmpdir(), "falowen-marketing-"));
  if (inside(await realpath(process.cwd()), await realpath(dir))) throw new Error("Drafts must remain outside the repository.");
  return dir;
}
async function checkDemo(page, expectedUid) {
  // Firebase browser persistence can be IndexedDB or localStorage. Return UIDs only.
  const uids = await page.evaluate(async () => {
    const result = new Set();
    const inspect = value => { if (value && typeof value.uid === "string") result.add(value.uid); };
    for (const store of [localStorage, sessionStorage]) {
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (k?.startsWith("firebase:authUser:")) {
          try { inspect(JSON.parse(store.getItem(k))); } catch { /* fail closed below */ }
        }
      }
    }
    if (indexedDB.databases && (await indexedDB.databases()).some(db => db.name === "firebaseLocalStorageDb")) {
      const db = await new Promise((resolve, reject) => {
        const req = indexedDB.open("firebaseLocalStorageDb");
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(new Error("Cannot verify demo session."));
      });
      try {
        if (db.objectStoreNames.contains("firebaseLocalStorage")) {
          const rows = await new Promise((resolve, reject) => {
            const req = db.transaction("firebaseLocalStorage", "readonly").objectStore("firebaseLocalStorage").getAll();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(new Error("Cannot verify demo session."));
          });
          for (const row of rows) if (row.fbase_key?.startsWith("firebase:authUser:")) inspect(row.value);
        }
      } finally { db.close(); }
    }
    return [...result];
  });
  if (uids.length !== 1 || uids[0] !== expectedUid) throw new Error("Dedicated demo UID did not match. No screenshot captured.");
}
function verifyPage(page, feature) {
  const current = new URL(page.url());
  const target = new URL(feature.url);
  const normalized = p => p.replace(/\/$/, "") || "/";
  const path = normalized(current.pathname), expected = normalized(target.pathname);
  if (current.origin !== target.origin || !(path === expected || (expected !== "/" && path.startsWith(expected + "/")))) throw new Error("Unexpected page or redirect. No screenshot captured.");
}
export function readyText(text) {
  const lines = String(text || "").split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  return lines.join(" ").length >= 100 && !lines.some(x => /^(?:checking (?:your )?(?:access|enrollment|enrolment|course access)|loading(?:\s+(?:your\s+)?(?:course|lesson|games|content|profile|account|campus|data|page|student|exams|access))?|please wait|redirecting|signing in|access denied|no access|session expired)[.!…\s]*$/i.test(x));
}
async function checkReady(page, id) {
  const deadline = Date.now() + 25000;
  while (Date.now() < deadline) {
    const snapshot = await page.evaluate(() => {
      const root = document.querySelector("main, [role=main]") || document.body;
      const copy = root.cloneNode(true);
      copy.querySelectorAll("nav, header, footer, script, style, [hidden], [aria-hidden=true], [role=navigation]").forEach(x => x.remove());
      return { text: root.innerText || "", content: copy.textContent || "", busy: [...root.querySelectorAll('[aria-busy=true], [role=progressbar]')].some(x => x.getClientRects().length > 0) };
    });
    if (!snapshot.busy && readyText(snapshot.text) && snapshot.content.replace(/\s+/g," ").trim().length >= 100 && (id !== "study-buddy" || await page.locator("#study-buddy-content").isVisible())) return;
    await page.waitForTimeout(500);
  }
  throw new Error("Content not ready. Open the actual lesson, game or Study Buddy panel and retry.");
}
async function captureOne(page, prompt, featureId, viewportId, demoUid) {
  const feature = requireChoice(FEATURES, featureId, "feature");
  await page.goto(feature.url, { waitUntil: "domcontentloaded" });
  for (;;) {
    const answer = await prompt.question(feature.label + " / " + viewportId + ": prepare visible content and correct language. CAPTURE or SKIP: ");
    if (answer === "SKIP") return;
    if (answer !== "CAPTURE") continue;
    try {
      verifyPage(page, feature);
      if (feature.private) await checkDemo(page, demoUid);
      await checkReady(page, featureId);
      verifyPage(page, feature);
      if (feature.private) await checkDemo(page, demoUid);
      const png = await page.screenshot({ animations: "disabled", timeout: 20000 });
      if (png.length < 10240) throw new Error("Screenshot too small; prepare visible content and retry.");
      const folder = await privateDirectory();
      await writeFile(join(folder, "screenshot.png"), png, { mode: 0o600 });
      await writeFile(join(folder, "draft.json"), JSON.stringify({ feature: featureId, viewport: viewportId, capturedAt: new Date().toISOString(), sha256: hash(png) }, null, 2), { mode: 0o600 });
      console.log("Private draft:", folder);
      return;
    } catch (error) { console.log(error.message); }
  }
}
async function captureBatch(ids, formats) {
  const features = ids.map(id => requireChoice(FEATURES, id, "feature"));
  formats.forEach(id => requireChoice(VIEWPORTS, id, "viewport"));
  const needsDemo = features.some(f => f.private);
  const demoUid = String(env.MARKETING_DEMO_UID || "").trim();
  if (!stdin.isTTY || (needsDemo && !demoUid)) throw new Error("Use an interactive terminal and dedicated demo UID for private pages.");
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ headless: false });
  const prompt = createInterface({ input: stdin, output: stdout });
  let session;
  try {
    for (const format of formats) {
      const options = { viewport: VIEWPORTS[format], deviceScaleFactor: format === "mobile" ? 2 : 1, isMobile: format === "mobile", hasTouch: format === "mobile" };
      const publicContext = features.some(f => !f.private) ? await browser.newContext(options) : null;
      const privateContext = needsDemo ? await browser.newContext({ ...options, ...(session ? { storageState: session } : {}) }) : null;
      try {
        const publicPage = publicContext && await publicContext.newPage();
        const privatePage = privateContext && await privateContext.newPage();
        if (privatePage) {
          await privatePage.goto("https://www.falowen.app/login/", { waitUntil: "domcontentloaded" });
          if (!session && await prompt.question("Sign into the dedicated synthetic student only. Type DEMO after login: ") !== "DEMO") throw new Error("Capture cancelled.");
          if (new URL(privatePage.url()).origin !== "https://www.falowen.app") throw new Error("Unexpected login origin.");
          await checkDemo(privatePage, demoUid);
        }
        for (const id of ids) {
          const page = FEATURES[id].private ? privatePage : publicPage;
          await page.bringToFront();
          page.setDefaultTimeout(20000);
          await captureOne(page, prompt, id, format, demoUid);
        }
        // Reuse browser auth only in memory, never write tokens to disk.
        if (privateContext && format !== formats.at(-1)) session = await privateContext.storageState({ indexedDB: true });
      } finally { await publicContext?.close(); await privateContext?.close(); }
    }
  } finally { session = undefined; prompt.close(); await browser.close(); }
  console.log("Nothing uploaded. Review with approve-batch.");
}
function storageConfig() {
  const bucket = String(env.MARKETING_R2_BUCKET || "");
  const account = String(env.MARKETING_R2_ACCOUNT_ID || "");
  const base = publicBase(env.MARKETING_MEDIA_PUBLIC_BASE || "");
  // Dedicated bucket is mandatory; never reuse the course audio or student bucket.
  if (!/^falowen-marketing-[a-z0-9-]+$/.test(bucket) || !/^[a-f0-9]{32}$/i.test(account)) throw new Error("Configure a dedicated falowen-marketing-* bucket and R2 account ID.");
  return { bucket, base, endpoint: "https://" + account + ".r2.cloudflarestorage.com" };
}
function awsRead(config, destination) {
  const result = spawnSync("aws", ["--no-cli-pager", "--endpoint-url", config.endpoint, "s3api", "get-object", "--bucket", config.bucket, "--key", "catalog.json", destination], { encoding: "utf8", timeout: 300000, env: { ...env, AWS_DEFAULT_REGION: "auto" } });
  if (result.status === 0) return true;
  if (/\b(?:NoSuchKey|404|Not Found)\b/i.test(result.stderr || "")) return false;
  throw new Error("R2 catalog read failed. Check AWS profile, connection and clock.");
}
function wrangler(config, action, key, options = []) {
  const cli = env.FALOWEN_WRANGLER || resolve("node_modules/wrangler/bin/wrangler.js");
  const result = spawnSync(process.execPath, [cli, "r2", "object", action, config.bucket + "/" + key, ...options, "--remote"], { stdio: "inherit", timeout: 300000, env: { ...env, CLOUDFLARE_ACCOUNT_ID: env.MARKETING_R2_ACCOUNT_ID } });
  if (result.status !== 0) throw new Error("Wrangler " + action + " failed. Check login and connection.");
}
async function loadDraft(input) {
  const dir = await realpath(resolve(input || "."));
  if (inside(await realpath(process.cwd()), dir) || !basename(dir).startsWith("falowen-marketing-")) throw new Error("Select the private capture directory, not the repository.");
  const image = await realpath(join(dir, "screenshot.png"));
  if (dirname(image) !== dir || (await stat(image)).size > 8 * 1024 * 1024) throw new Error("Invalid screenshot.");
  const draft = JSON.parse(await readFile(join(dir, "draft.json"), "utf8"));
  const bytes = await readFile(image);
  if (bytes.length < 10240 || !bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) || hash(bytes) !== draft.sha256) throw new Error("Screenshot does not match the captured draft.");
  const e = approvedEntry({ ...draft, approvedAt: new Date().toISOString() });
  const viewport = VIEWPORTS[e.viewport], scale = e.viewport === "mobile" ? 2 : 1;
  if (bytes.readUInt32BE(16) !== viewport.width * scale || bytes.readUInt32BE(20) !== viewport.height * scale) throw new Error("Unexpected screenshot dimensions.");
  return { e, bytes, dir };
}
const slot = e => e.feature + ":" + e.viewport;
export function mergeApproved(current, entries) {
  const latest = new Map(validateManifest(current).assets.map(e => [slot(e), e]));
  for (const entry of entries) { const e = approvedEntry(entry); latest.set(slot(e), e); }
  return validateManifest({ schemaVersion: 1, assets: [...latest.values()] });
}
export function withoutAsset(current, target) {
  return validateManifest({ schemaVersion: 1, assets: validateManifest(current).assets.filter(e => !(slot(e) === slot(target) && e.sha256 === target.sha256)) });
}
async function readCatalog(config, staging) {
  const path = join(staging, "remote-manifest.json");
  return awsRead(config, path) ? validateManifest(JSON.parse(await readFile(path, "utf8"))) : { schemaVersion: 1, assets: [] };
}
async function writeCatalog(config, staging, manifest) {
  const path = join(staging, "catalog.json");
  await writeFile(path, JSON.stringify(validateManifest(manifest), null, 2), { mode: 0o600 });
  wrangler(config, "put", "catalog.json", ["--file", path, "--content-type", "application/json", "--cache-control", "no-cache"]);
}
async function upload(config, staging, current, draft) {
  const { e, bytes } = draft;
  const path = join(staging, "approved.png");
  await writeFile(path, bytes, { mode: 0o600 });
  wrangler(config, "put", assetKey(e), ["--file", path, "--content-type", "image/png", "--cache-control", "public,max-age=300"]);
  const next = mergeApproved(current, [e]);
  await writeCatalog(config, staging, next);
  console.log("Approved image:", config.base + "/" + assetKey(e));
  return next;
}
async function reviewBatch(drafts) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ headless: false });
  const prompt = createInterface({ input: stdin, output: stdout });
  try {
    const context = await browser.newContext();
    await context.route("**/*", route => route.abort());
    const page = await context.newPage();
    await page.setContent('<h1>Review screenshots for public publication</h1><p>Inspect each full-size image. Select only suitable images; no private data, answer keys or loading screens.</p>' +
      drafts.map(({ e, bytes }, i) => '<section style="margin:24px 0"><label><input type="checkbox" value="' + i + '"> Approve ' + FEATURES[e.feature].label + ' / ' + e.viewport + '</label><br><img style="width:auto;height:auto" src="data:image/png;base64,' + bytes.toString("base64") + '"></section>').join(""));
    if (await prompt.question("Select suitable images in the review window, then type APPROVE ALL to publish only those selected: ") !== "APPROVE ALL") throw new Error("Approval cancelled.");
    const selected = await page.locator('input[type=checkbox]:checked').evaluateAll(nodes => nodes.map(n => Number(n.value)));
    return selected.map(i => drafts[i]).filter(Boolean);
  } finally { prompt.close(); await browser.close(); }
}
async function approve(inputs, batch = false) {
  if (!stdin.isTTY) throw new Error("Approval must be interactive.");
  const config = storageConfig(), staging = await privateDirectory();
  try {
    let current = await readCatalog(config, staging);
    const paths = inputs.length ? inputs : (await readdir(tmpdir(), { withFileTypes: true })).filter(x => x.isDirectory() && x.name.startsWith("falowen-marketing-")).map(x => join(tmpdir(), x.name));
    const latest = new Map();
    for (const path of paths) {
      try {
        const d = await loadDraft(path);
        const old = latest.get(slot(d.e));
        if (!old || d.e.capturedAt > old.e.capturedAt) latest.set(slot(d.e), d);
      } catch (error) { if (!batch) throw error; console.log("Skipped " + basename(path) + ": " + error.message); }
    }
    let chosen = [...latest.values()].filter(d => !batch || !current.assets.some(e => slot(e) === slot(d.e) && e.sha256 === d.e.sha256));
    if (!chosen.length) { console.log("No new valid drafts."); return; }
    if (batch) chosen = await reviewBatch(chosen);
    else {
      const prompt = createInterface({ input: stdin, output: stdout });
      try {
        console.log("Review:", join(chosen[0].dir, "screenshot.png"));
        if (await prompt.question("Have you inspected every visible detail, confirmed this is synthetic/public, and approved worldwide publication? Type APPROVE PUBLIC: ") !== "APPROVE PUBLIC") throw new Error("Approval cancelled.");
      } finally { prompt.close(); }
    }
    for (const d of chosen) current = await upload(config, staging, current, d);
    console.log("Published " + chosen.length + " screenshot(s). Catalog:", config.base + "/catalog.json");
  } finally { await rm(staging, { recursive: true, force: true }); }
}
async function remove(feature, viewport, sha256) {
  if (!stdin.isTTY) throw new Error("Removal must be interactive.");
  const now = new Date().toISOString();
  const target = approvedEntry({ feature, viewport, sha256, capturedAt: now, approvedAt: now });
  const prompt = createInterface({ input: stdin, output: stdout });
  try {
    console.log("Remove exact public image:", assetKey(target));
    if (await prompt.question("Type DELETE PUBLIC to remove this exact image and matching catalog entry: ") !== "DELETE PUBLIC") throw new Error("Removal cancelled.");
  } finally { prompt.close(); }
  const config = storageConfig(), staging = await privateDirectory();
  try {
    const current = await readCatalog(config, staging), next = withoutAsset(current, target);
    if (next.assets.length !== current.assets.length) await writeCatalog(config, staging, next);
    wrangler(config, "delete", assetKey(target));
    console.log("Removed. Cached or downstream copies may remain; purge/remove those separately.");
  } finally { await rm(staging, { recursive: true, force: true }); }
}
async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === "capture") await captureBatch([args[0]], [args[1] || "desktop"]);
  else if (command === "capture-batch") {
    const format = args.shift() || "both";
    const features = args.length ? [...new Set(args)] : ["music","exams","study-buddy","games","course-book"];
    await captureBatch(features, format === "both" ? ["desktop","mobile"] : [format]);
  } else if (command === "approve" && args.length === 1) await approve(args);
  else if (command === "approve-batch") await approve(args, true);
  else if (command === "remove" && args.length === 3) await remove(...args);
  else throw new Error("Usage: capture <feature> [desktop|mobile] | capture-batch [both|desktop|mobile] [features...] | approve <draft-dir> | approve-batch [draft-dirs...] | remove <feature> <viewport> <sha256>");
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { await main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
