# Marketing Media Library
Owner-only Social Media Studio tab. Capture real Falowen screens locally and publish only individually approved images. ChatGPT and Windsor.ai can consume the stable public read-only catalog at `https://admin.falowen.app/api/marketing-media` after configuration and deployment. This is not a new student Learning Companion permission or an automatic social media posting action.

## One-time setup
- Provision a **dedicated** synthetic student, with no real student data, class rosters, personal email/phone, payment records, or staff permissions. Use separate German/Kiswahili demo accounts if needed; configure the selected UID locally through `MARKETING_DEMO_UID`. Never use a production student or administrator session. Do not share credentials with ChatGPT or commit them.
- In a local Admin checkout install the optional capture tool: `npm install --no-save --package-lock=false playwright`, then `npx playwright install chromium`. Install the AWS CLI separately. No new build/runtime dependency, cron, or CI screenshot uploads.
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
Approval requires an explicit public consent phrase and validates the exact screenshot hash and dimensions. It uploads only the approved PNG and sanitized catalog metadata, with one latest asset per feature/device. Older approved PNG URLs remain accessible unless explicitly deleted; if a screenshot is mistakenly approved, remove its catalog entry and delete the object from R2, purge caches as applicable, and remove downstream social posts if necessary. Do not assume third-party copies can be revoked. Delete private local drafts when no longer needed.

## Use from ChatGPT
Refresh the Admin tab and copy the catalog URL or individual image URL. The catalog contains public image URLs, feature labels, dimensions and dates; no auth tokens, learner data, signed URLs, or storage write access. ChatGPT can read the public URL and use a selected image URL in Windsor.ai, subject to its available tools and owner approval. The student Learning Companion MCP is intentionally unchanged: a separate reviewed tool could be added later if necessary. No plugin review is needed just to fetch a public URL.
 
## Release gates
Run `node --test tests/marketing-media.test.js`, `node scripts/checkAiDocumentation.mjs`, and the Admin build. After manual deployment and storage setup verify the API returns approved screenshots and no private data; POST returns 405, missing catalog returns 503. Capture Music in desktop and mobile; test a wrong demo UID fails without capture, test actual Exams Room/Study Buddy with synthetic account, approve one image, verify public PNG and Admin refresh/copy. Test a real ChatGPT retrieval and Windsor.ai image upload without publishing an unsolicited post. No automatic deploy or screenshot job. Normal local browser requests and R2 storage/network charges still apply.
