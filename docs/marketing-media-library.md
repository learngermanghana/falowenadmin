# Marketing Media Library
Owner-only Social Media Studio tab. Capture real Falowen screens locally and publish only individually reviewed images (one batch confirmation is supported). ChatGPT and Windsor.ai can consume the stable public read-only catalog at `https://admin.falowen.app/api/marketing-media` after configuration and deployment. This is not a new student Learning Companion permission or an automatic social media posting action.

## One-time setup
- Provision a **dedicated** synthetic student, with no real student data, class rosters, personal email/phone, payment records, or staff permissions. Use separate German/Kiswahili demo accounts if needed; configure the selected UID locally through `MARKETING_DEMO_UID`. Never use a production student or administrator session. Do not share credentials with ChatGPT or commit them.
- In a local Admin checkout install the optional capture tool: `npm install --no-save --package-lock=false playwright`, then `npx playwright install chromium`. Install the AWS CLI separately for catalog reads. Install Wrangler alongside Playwright with `npm install --no-save --package-lock=false playwright wrangler`, then `npx wrangler login` for writes and deletes. Alternatively point `FALOWEN_WRANGLER` at an existing local Wrangler JS entry point. No new build/runtime dependency, cron, or CI screenshot uploads.
- Create a dedicated R2 bucket named `falowen-marketing-<suffix>` and attach a public HTTPS custom domain. Do **not** change any existing private audio or student bucket policy. This bucket may contain **only** individually approved public screenshots and catalog metadata. Configure a least-privilege bucket-scoped R2 read/write key using a private AWS CLI profile, never repository files. Set `AWS_PROFILE`, `MARKETING_R2_ACCOUNT_ID`, `MARKETING_R2_BUCKET` and `MARKETING_MEDIA_PUBLIC_BASE` in the local shell. Public base must be a bare HTTPS origin. Set only `MARKETING_MEDIA_PUBLIC_BASE` in Admin Vercel; no storage credentials are needed by the deployed API.
- For the first release, use one publishing operator at a time. Do not run approvals concurrently; catalog updates are read-modify-write.

## Capture and approve
Choose a feature and device format in Admin Social Media → Marketing Media; copy the local command:
```sh
node scripts/marketingMedia.mjs capture music desktop
node scripts/marketingMedia.mjs capture exams mobile
node scripts/marketingMedia.mjs capture study-buddy desktop
```
Other targets: games, course-book, swahili-course-book. The script launches a fresh browser without saved auth state. Private routes require matching the configured Firebase demo UID before navigating and again before screenshot. Manually prepare the relevant screen; for Study Buddy open the existing chat panel. Do not submit tasks, click payment, or request paid AI responses just for a screenshot. Public Music is captured without login. Course Book uses its canonical entry route, not invented lesson URLs; ensure the selected demo account has the intended language. Capture is interactive: check the actual page before confirming. If a gate, wrong UID, unexpected redirect, or closed Study Buddy is detected, no screenshot is taken.
Drafts are saved outside the repository under an OS temporary folder, with a SHA-256 digest. Inspect the full-resolution image for student names, email, roster, attendance, results, chat history, private documents, answer keys, contact details and accidental login UI; reject anything unsuitable. This is a human review gate, **not** automatic PII detection.
```sh
node scripts/marketingMedia.mjs approve /absolute/path/to/falowen-marketing-XXXXXX
```
Batch capture uses one demo session per run, reusing browser auth in memory across desktop and mobile contexts. It checks loading indicators, minimum meaningful content, the approved route and demo UID. The operator must still open actual lesson/game content and confirm the correct language; readiness heuristics cannot prove visual quality. Use CAPTURE or SKIP at each page. For a separate Kiswahili demo set its UID before that run.
```sh
node scripts/marketingMedia.mjs capture-batch both
node scripts/marketingMedia.mjs capture-batch both swahili-course-book
node scripts/marketingMedia.mjs capture-batch desktop games course-book
node scripts/marketingMedia.mjs approve-batch
```
Without explicit draft directory arguments, approve-batch selects the newest valid draft per feature/device from the OS temporary folder, excluding identical catalog entries. Invalid drafts are skipped with a reason. The isolated local review window shows the exact validated bytes at full size; select only suitable images, then type APPROVE ALL once. You may provide explicit draft directories instead. Uploads are sequential; a failed remote write stops the batch, which can be retried after resolving the error. AWS reads remain; Wrangler writes avoid the observed S3 PutObject failure. Wrangler's local login may have broad account permissions: use only a trusted machine and dedicated marketing bucket, never share its credentials.

The Admin preview opens an enlarged image. Replace copies a capture command, followed by normal approval. Delete copies the exact local removal command, which requires DELETE PUBLIC:
```sh
node scripts/marketingMedia.mjs remove <feature> <viewport> <sha256>
```
Removal unlists the matching hash and deletes only that exact approved PNG; a newer replacement is unaffected. Refresh after the command finishes. It does not remove other copies or purge caches automatically. The API remains read-only; no privileged credentials are added to Vercel.

Approval requires an explicit public consent phrase and validates the exact screenshot hash and dimensions. It uploads only the approved PNG and sanitized catalog metadata, with one latest asset per feature/device. Older approved PNG URLs remain accessible unless explicitly deleted; if a screenshot is mistakenly approved, remove its catalog entry and delete the object from R2, purge caches as applicable, and remove downstream social posts if necessary. Do not assume third-party copies can be revoked. Delete private local drafts when no longer needed.

## Use from ChatGPT
Refresh the Admin tab and copy the catalog URL or individual image URL. The catalog contains public image URLs, feature labels, dimensions and dates; no auth tokens, learner data, signed URLs, or storage write access. ChatGPT can read the public URL and use a selected image URL in Windsor.ai, subject to its available tools and owner approval. The student Learning Companion MCP is intentionally unchanged: a separate reviewed tool could be added later if necessary. No plugin review is needed just to fetch a public URL.
 
## Release gates
Run `node --test tests/marketing-media.test.js`, `node scripts/checkAiDocumentation.mjs`, and the Admin build. After manual deployment and storage setup verify the API returns approved screenshots and no private data; POST returns 405, missing catalog returns 503. Capture Music in desktop and mobile; test a wrong demo UID fails without capture, test actual Exams Room/Study Buddy with synthetic account, approve one image, verify public PNG and Admin refresh/copy. Test a real ChatGPT retrieval and Windsor.ai image upload without publishing an unsolicited post. No automatic deploy or screenshot job. Normal local browser requests and R2 storage/network charges still apply.

## Upcoming classes overview poster

In Social Media Studio → Upcoming Classes, choose **Individual class** for the existing five-design campaign or **All upcoming classes** for a shareable registration overview. The overview uses the same public, language-scoped catalogue already used by staff: it lists all explicitly public and open, future-dated cohorts, ordered A1–C2 and then by start date. Private, invitation-only, closed, ongoing, archived, draft and self-learning records are excluded; an empty/error response never invents a class. German and Kiswahili remain separate. Reload classes before sharing to confirm dates. The overview offers square, portrait and story PNGs, accessible source rows, a caption with all dates and published schedules, and a QR code linking to the public class catalogue. If more cohorts exist than fit on one poster, paginate and export every page plus the caption in a ZIP. The same local video recorder can export every overview page as a single video (optional existing German music picker, 60-second limit). All rendering and downloads are local; no posting, new database reader, background job or AI API. The existing single-class campaign and video editor are unchanged. Run `node --test tests/social-upcoming-classes.test.js tests/social-class-campaign.test.js tests/social-workspace-scope.test.js` and verify the Admin build.
