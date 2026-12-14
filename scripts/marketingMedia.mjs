// Local, interactive only. Never run with real student or staff credentials.
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile, realpath, stat, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join, basename, dirname } from "node:path";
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
async function capture(featureId, viewportId) {
  const feature = requireChoice(FEATURES, featureId, "feature");
  const viewport = requireChoice(VIEWPORTS, viewportId, "viewport");
  const demoUid = String(env.MARKETING_DEMO_UID || "").trim();
  if (!stdin.isTTY || (feature.private && !demoUid)) throw new Error("Use an interactive terminal; private views require MARKETING_DEMO_UID for a synthetic student.");
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ headless: false });
  const prompt = createInterface({ input: stdin, output: stdout });
  try {
    const context = await browser.newContext({ viewport, deviceScaleFactor: viewportId === "mobile" ? 2 : 1, isMobile: viewportId === "mobile", hasTouch: viewportId === "mobile" });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    if (feature.private) {
      await page.goto("https://www.falowen.app/login/", { waitUntil: "domcontentloaded" });
      if (await prompt.question("Sign into the dedicated synthetic student only. Type DEMO after login: ") !== "DEMO") throw new Error("Capture cancelled.");
      if (new URL(page.url()).origin !== "https://www.falowen.app") throw new Error("Unexpected login origin.");
      await checkDemo(page, demoUid);
    }
    await page.goto(feature.url, { waitUntil: "domcontentloaded" });
    if (await prompt.question("Prepare the feature on screen. Check language, access, and no personal data. Type CAPTURE to save a PRIVATE draft: ") !== "CAPTURE") throw new Error("Capture cancelled.");
    verifyPage(page, feature);
    if (feature.private) await checkDemo(page, demoUid);
    if (featureId === "study-buddy" && !await page.locator("#study-buddy-content").isVisible()) throw new Error("Study Buddy is not open.");
    const folder = await privateDirectory();
    const png = await page.screenshot({ path: join(folder, "screenshot.png"), animations: "disabled", timeout: 20000 });
    await writeFile(join(folder, "draft.json"), JSON.stringify({ feature: featureId, viewport: viewportId, capturedAt: new Date().toISOString(), sha256: hash(png) }, null, 2), { mode: 0o600 });
    console.log("Private draft:", folder);
    console.log("Inspect screenshot.png at full size before approving. Nothing uploaded.");
  } finally {
    prompt.close();
    await browser.close();
  }
}
function storageConfig() {
  const bucket = String(env.MARKETING_R2_BUCKET || "");
  const account = String(env.MARKETING_R2_ACCOUNT_ID || "");
  const base = publicBase(env.MARKETING_MEDIA_PUBLIC_BASE || "");
  // Dedicated bucket is mandatory; never reuse the course audio or student bucket.
  if (!/^falowen-marketing-[a-z0-9-]+$/.test(bucket) || !/^[a-f0-9]{32}$/i.test(account)) throw new Error("Configure a dedicated falowen-marketing-* bucket and R2 account ID.");
  return { bucket, base, endpoint: "https://" + account + ".r2.cloudflarestorage.com" };
}
function aws(config, command, args, allowMissing = false) {
  const result = spawnSync("aws", ["--no-cli-pager", "--endpoint-url", config.endpoint, "s3api", command, "--bucket", config.bucket, ...args], { encoding: "utf8", timeout: 60000, env: { ...env, AWS_DEFAULT_REGION: "auto" } });
  if (result.status === 0) return true;
  if (allowMissing && /\b(?:NoSuchKey|404|Not Found)\b/i.test(result.stderr || "")) return false;
  throw new Error("R2 " + command + " failed. Verify dedicated bucket permissions and AWS profile. No credentials logged.");
}
async function approve(input) {
  if (!stdin.isTTY) throw new Error("Approval must be interactive.");
  const dir = await realpath(resolve(input || "."));
  if (inside(await realpath(process.cwd()), dir) || !basename(dir).startsWith("falowen-marketing-")) throw new Error("Select the private capture directory, not the repository.");
  const image = await realpath(join(dir, "screenshot.png"));
  if (dirname(image) !== dir || (await stat(image)).size > 8 * 1024 * 1024) throw new Error("Invalid screenshot.");
  const draft = JSON.parse(await readFile(join(dir, "draft.json"), "utf8"));
  const bytes = await readFile(image);
  if (bytes.length < 10240 || !bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) || hash(bytes) !== draft.sha256) throw new Error("Screenshot does not match the captured draft.");
  const e = approvedEntry({ ...draft, approvedAt: new Date().toISOString() });
  const viewport = VIEWPORTS[e.viewport];
  const scale = e.viewport === "mobile" ? 2 : 1;
  if (bytes.readUInt32BE(16) !== viewport.width * scale || bytes.readUInt32BE(20) !== viewport.height * scale) throw new Error("Unexpected screenshot dimensions.");
  const prompt = createInterface({ input: stdin, output: stdout });
  try {
    if (await prompt.question("Have you inspected every visible detail, confirmed this is synthetic/public, and approved worldwide publication? Type APPROVE PUBLIC: ") !== "APPROVE PUBLIC") throw new Error("Approval cancelled.");
  } finally { prompt.close(); }
  const config = storageConfig();
  const manifestPath = join(dir, "remote-manifest.json");
  const exists = aws(config, "get-object", ["--key", "catalog.json", manifestPath], true);
  const current = exists ? validateManifest(JSON.parse(await readFile(manifestPath, "utf8"))) : { schemaVersion: 1, assets: [] };
  const manifest = validateManifest({ schemaVersion: 1, assets: [...current.assets.filter(x => x.feature !== e.feature || x.viewport !== e.viewport), e] });
  // Copy inspected bytes to a private temporary file; upload precisely the reviewed hash.
  const staging = await privateDirectory();
  try {
    const staged = join(staging, "approved.png"), catalog = join(staging, "catalog.json");
    await writeFile(staged, bytes, { mode: 0o600 });
    await writeFile(catalog, JSON.stringify(manifest, null, 2), { mode: 0o600 });
    aws(config, "put-object", ["--key", assetKey(e), "--body", staged, "--content-type", "image/png", "--cache-control", "public,max-age=300"]);
    aws(config, "put-object", ["--key", "catalog.json", "--body", catalog, "--content-type", "application/json", "--cache-control", "no-cache"]);
    console.log("Approved image:", config.base + "/" + assetKey(e));
    console.log("Catalog:", config.base + "/catalog.json");
  } finally { await rm(staging, { recursive: true, force: true }); }
}
try {
  const [command, arg, viewport] = process.argv.slice(2);
  if (command === "capture") await capture(arg, viewport || "desktop");
  else if (command === "approve") await approve(arg);
  else throw new Error("Usage: node scripts/marketingMedia.mjs capture <feature> <desktop|mobile> OR approve <private-draft-dir>");
} catch (error) { console.error(error.message); process.exitCode = 1; }
