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

A1 Day 18 (`A1-12.1`), A2 Day 8 (`A2-3.8`) and B1 Day 4 (`B1-2.4`) have optional lost-and-found, restaurant and housing missions respectively. The A1 grammar presenter and standard teaching slide presenter render these missions directly as the dedicated final game slide, rather than placing a launcher on every slide. The React component `src/components/PilotMission.jsx` is vendored byte-identically in the learner and Admin repositories; update both copies together. In-round state and replay variants are transient, with existing browser saves untouched; closing the game resets only this pilot. No marks, assessment task changes, backend requests, new dependencies or services. Teacher mode adds classroom discussion instructions. Validate both frontend builds and real viewport layouts before release.


### German classroom game finale

The live presenter projects its existing authored teaching stages through `src/utils/classroomGameFinale.js`. For the 23 supported A1 chapter games, the standard ending is music, the existing reading activity, and the chapter game. Teaching before music stays in place; old post-music speaking, exit checks and workbook bridges are omitted in the live presenter. Where a specialised deck lacks a separate reading stage, the existing assignment-specific reading source is used. Combined music/reading pages reuse their published song separately when available, and embedded exit-page music is projected separately. No recording is invented. For regular A2/B1 lessons with a published topic game, the final two stages are the existing workbook presentation and the corresponding game (B1 Day 17 retains its current Goethe classroom roleplay rather than the retired presentation). For A2/B1, the other original teaching and workbook stages stay before the finale. Dedicated mocks, orientation, unsupported/archived lessons and other levels are unchanged. The original curriculum stage contract remains intact for audits.

The classroom finale now mounts the learner's actual CurriculumGame dispatcher and game components vendored under `src/classroomGames/` from learner commit `8a04765d0b5e2d67fdbbcd69ee8885404cec3cc4`. The classroom assignment identity is preserved; A2/B1 use the canonical level/day game identity and A1 uses its assignment key. The legacy content table is retained only for existing slide eligibility and compatibility, not as a playable fallback. The classroom copies redirect storage to a no-op adapter and disable microphone capture, retain local German speech where available, and reset by remounting the current game. No student progress, grade, attendance or backend calls are added. Keep the vendored sources synchronized with future learner changes using the pinned upstream revision. The shared avatar gait follows rendered travel in every classroom game that uses MovementActor. The supermarket scene stays visible during shopping and payment, and reduced-motion preferences skip travel animation. Existing slide order and Finish lesson/report controls are unchanged. Validate full-screen layout and the build before release.

Curriculum games share five browser-generated sound cues for controls, correct answers, retries, advancing and completion. The Spielton toggle stores a browser preference on the current app origin. Answer and completion cues replace the button click for that action, and German speech playback keeps its own controls. Keep the game audio module and frame synchronized between learner Campus and Admin.

### Classroom game experience 2.4

The classroom game audio frame, scene reactions and progress widgets follow learner revision `dda176e346462f8bd240eb2173d41d2881e1b8f1`, with hidden-tab and audio lifecycle improvements selected from learner PR #3963 (`c8334cbfe1589b8c239676bda7c72ebb9f24f2e2`). Optional music uses the learner public catalog, selecting approved slide-enabled recordings for the corresponding level/day. No autoplay or listening credit. Classroom mission progress remains transient; the no-op storage adapter and teacher restart remain authoritative. No persistent learner checkpoints are copied to shared screens.

### A2 immersive visual parity

The A2 planning, visual, restaurant, railway, interview and shared world components port learner revision `f7f262c048284619f9a42c421b21acad7a9ed114` (PR #3972), including conversation partners, simulated consequences, resource indicators and mission completion feedback. Classroom storage remains transient; no change to attendance, grades, slide sequence or teacher restart. A1 parity remains tracked separately in PR #1918. Verify both frontend checks and live presentation before release.

### B2 classroom debate parity

The decision component and B2 chapter scenarios port learner revision `ed9766937ddf77f578f7c98ce7d5f44653c14ea9` (PR #3978). Shared B1 dependencies are included because PR #1921 is still open; coordinate overlapping changes before merging. B2 notes, evidence and choices remain mounted state, and classroom rewards use the existing no-op storage adapter. Existing slide routing is unchanged; verify which B2 lessons actually mount the classroom game before claiming full slide coverage. No new backend or recording.

### Shared classroom animation parity
The existing German classroom finale and Kiswahili immersive A1 presenter reuse MovementActor, AdvancedGameScene, avatar gestures, scene locations and local-only NPC speech from learner PRs #3993–#3995 (candidate source `208786169ce8cf912360a9d6024ec8e0367632fc`; #3995 was not yet merged at port time). Kiswahili market and special visual controls remain intact. Existing German A1/A2/B1 slide routing, teacher restart, no-op classroom storage and disabled microphone adapter remain authoritative. B2/C1 animation is supported by the shared decision renderer where mounted, not a new slide eligibility rule. No new network calls, student records, grading or attendance changes. Verify build, source parity and real presentation layouts before release.

The classroom browser audit mounts the registered finale components with transient classroom storage. The Kiswahili markets use distinct product, negotiation, payment and exit stops. The shared advanced scenes keep longer decision prompts and their movement in view, and animated previews follow the current round. Browser fixtures exercise desktop clicks and emulated mobile taps without classroom authentication.
See the [per-game classroom animation coverage](../game-animation-audit.md) for the registry, fixes and browser results.

### Marketing media library

The owner-only Social Media Studio tab reads `/api/marketing-media`, a public read-only catalog of explicitly approved, content-addressed screenshots in a separate marketing R2 bucket. Capture is an interactive local Playwright command with a synthetic learner UID guard; human review and a separate explicit publish step are mandatory. The server reads only the configured public catalog, never lists private R2 storage or accesses learner records. No scheduler, automatic social publishing, or new student MCP permissions. See [Marketing Media Library](../marketing-media-library.md).

### Teaching board (browser-only)

All three admin presenters share the annotation toolbar. Teachers can select Pointer, Pen, Vanishing Pen, Highlighter, Spotlight, Laser pointer, Rectangle, Circle, Text box or Eraser, select ink, undo and clear. The toolbar can be dragged, moved with arrow keys on its grip, reset and collapsed. Alt+Shift tool shortcuts are active only when annotation is open. Ink, fade duration and toolbar position are stored locally when available; spotlight and laser are hover-only, never saved or included in Undo. A1 Day 14 hotel and train vocabulary uses wider cards and an in-slide enlarged word view with previous/next and existing example reveal, without changing authored lesson content or adding audio requests. Vanishing Pen fades after drawing stops, with a 3-second default and selectable 5- or 10-second durations, and does not enter undo history. Temporary ink is cleared on slide or whiteboard changes and presenter exit. Text mode offers drag handles for moving and resizing notes (arrow keys also work), font sizing, and delete. Whiteboard opens a separate blank dotted canvas per lesson; Back to slide restores the annotated teaching content without unmounting its activities. Slide notes and whiteboard notes are independent, temporary React state; they are not saved on reload or exit, exported, shared via backend, or used for attendance/assessment. Existing screen sharing shows the visible board. Significant layout reflow may require repositioning marks. No additional server requests, database operations, storage or meeting service. Test real touch/mouse and full-screen layouts before release.

German and Kiswahili slide annotation use the same compact Pointer, Vanishing Pen, Text box and Undo toolbar. More opens the full tool set and switches between bottom and left docking. The dock choice is remembered locally and shared by all presenters.
