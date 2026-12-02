# Falowen Admin architecture

Reviewed: 2026-11-01.

The Admin UI is React/Vite in `src/`, hosted on Vercel. `api/router.js` handles local endpoints or proxies selected paths to Firebase Functions in `functions/`. Firebase Auth and Firestore provide controlled staff, student and class records.

The Admin app provides tutor lesson presentation, attendance, student management, content studios, music analytics, communications and teacher-reviewed/automatic marking. These are **not** learner public routes.

## Cross-repo boundary
- Learner site, student workbook and Music public playback: [falowenexamtrainer](https://github.com/learngermanghana/falowenexamtrainer).
- Admin marking receives student submissions and binds them to canonical assignment IDs, answer-key version and rubric. See [automatic marking](../automatic-course-marking.md) and [structured submissions](../structured-submission-contract.md).
- Admin Music Studio can author songs and lyric slides but an MP3 becomes public through the learner music publication rules. The two players must use exact recording-specific text/cues.
- The Student Learning Companion MCP is served by the learner platform and has read-only student-scoped tools. No Admin permission is granted merely by connecting it.

## Operational boundaries
- Staff-only functions enforce server permissions; client UI or VITE configuration cannot serve as an authorization check.
- Separate deployments may be required: Admin Vercel, Admin Firebase Functions, learner Vercel, learner APIs and plugin review.
- Avoid unbounded analytics polling, background AI calls or audio transcription during student playback.

## Teacher application review

The public learner site `/teach` posts JSON to `/api/public/teacher-applications`, which proxies POST to Admin `/api/teacher-applications`. Admin owns the validation and stores text-only records in the private `falowenTeacherApplications` Firestore collection using the existing server service account. No browser Firestore access or uploads are required. Public POST requires consent, a supported HTTPS demonstration video URL, required text fields and levels. The endpoint deduplicates by normalized email and uses an instance-local request throttle. The response is `{ok:true}` for accepted or duplicate submissions. A newly created application requests an applicant acknowledgement and owner notification through the existing Announcement Apps Script webhook, in one batch with stable per-row event IDs. Duplicate public submissions do not request emails again. Owner-verified GET/PATCH/DELETE power `/teacher-applications`; GET is paginated and review saves carry the Firestore update-time version to reject stale writes. Refresh remounts changed review forms. Approval never provisions a staff account. Deploy Admin Vercel before the learner website; verify both actual revisions, public submission, owner listing/review/deletion, and denied anonymous reads. See the [learner release runbook](https://github.com/learngermanghana/falowenexamtrainer/blob/main/docs/workflows/deployment-and-rollback.md). No new schedules, storage service or Firebase functions deployment. Email acceptance is recorded on the application (pending, unconfirmed, or queued), independent of saving the review. Only the verified owner may retry unconfirmed requests; existing applications are not backfilled. The existing Announcement Outbox/Delivery Log remains authoritative for delivery.


### Interactive curriculum pilot missions

A1 Day 18 (`A1-12.1`), A2 Day 8 (`A2-3.8`) and B1 Day 4 (`B1-2.4`) have optional lost-and-found, restaurant and housing missions respectively. The A1 grammar presenter and standard teaching slide presenter expose a collapsible game launcher on the exact lesson assignment only. The React component `src/components/PilotMission.jsx` is vendored byte-identically in the learner and Admin repositories; update both copies together. In-round state and replay variants are transient, with existing browser saves untouched; closing the game resets only this pilot. No marks, assessment task changes, backend requests, new dependencies or services. Teacher mode adds classroom discussion instructions. Validate both frontend builds and real viewport layouts before release.
