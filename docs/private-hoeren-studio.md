# Private Hören Studio (Falowen Admin)

Owner-only editor: `https://admin.falowen.app/ai-studio`

This feature adds original Goethe-style **practice** recordings (not official recordings), with A1–C2 scripted dialogs, public announcements, telephone messages, four assigned Google voices, local timed pauses, optional second full playback and downloadable **WAV** + transcript. No audio files are persisted in Firestore/Cloud Storage.

## Activation (required; fail closed)

1. The operator-provided Firebase owner UID has been pinned as a SHA-256 digest in `functions/hoerenStudioApi.js`. The backend checks the verified Firebase ID token; the raw UID is not committed.
2. No Firebase UID runtime setting is needed for this account. If the owner changes, update the pinned digest after verifying the replacement UID. An explicitly configured `HOEREN_STUDIO_OWNER_UID` or `CLOUD_RUNTIME_CONFIG.ai_studio.owner_uid` overrides the pinned account.
3. Set the Firebase Functions Secret Manager secret: `firebase functions:secrets:set GEMINI_API_KEY --project <FIREBASE_PROJECT>`. Use a *restricted Gemini API key* from Google AI Studio. Never commit it to Git or put it in a `VITE_*` variable.
4. Bindings are declared in `functions/index.js`. Deploy the existing Firebase API function after validating the project selection, e.g. `firebase deploy --only functions:api --project <FIREBASE_PROJECT>` (check actual function codebase and name in the deployment first). Deployment **cannot complete until the secret exists**.
5. `VITE_HOEREN_STUDIO_OWNER_UID` was set for production and preview in the existing Vercel **attendance** project, confirmed to own `admin.falowen.app`. Redeploy that website to include the build-time value. Backend Firebase authorization is enforced separately.
6. Open `/ai-studio` with the owner account and verify the status says the key is ready. Test one short script/clip using Flash-Lite. Confirm browser preview, downloaded WAV, German numbers and pronunciation before producing lessons.

**Do not merge/deploy blindly** until the Gemini secret is correctly bound to the Firebase API and quotas are verified. The Gemini API secret was created by the operator in Google Cloud. No new billing plan is configured by this PR.

## Budget safeguards

- Firebase verifies the signed ID token and requires **exact owner UID**.
- Firestore transactions reserve a hard application limit of **20 generated scripts and 72 speech scenes per UTC day** across parallel calls.
- Individual Google TTS turns remain limited to 320 characters; the browser automatically splits longer spoken lines without discarding text. A recording is limited to 36 speech segments and 64 transcript lines, with up to 8 turns and 2 speakers per Google scene.
- Max API response WAV 2.6 MB per clip; no files uploaded or published automatically.
- Repeats and pauses are assembled in browser without extra AI calls. Save/download the recording after generation to avoid paying for regeneration.
- Google free quotas and billing are independent of this application cap. **Firestore limits are not a financial ceiling**: Gemini billing and other cloud usage may still incur charges, including errors/retries. Use a Google Cloud budget/alerts, restrict key scope and review actual consumption before enabling paid access.

## Technical details

- Server: `functions/hoerenStudioApi.js`; registered with existing `functions/index.js` + Firebase secret binding.
- Browser: `src/pages/HoerenStudioPage.jsx`, `src/utils/hoerenAudio.js`; existing `api/router.js` forwards `/api/ai-studio/*`.
- Google script model: `gemini-3.5-flash-lite` (REST `generateContent`).
- Google speech models: `gemini-3.8-flash-lite-tts` and `gemini-3.8-flash-tts` (REST `/v1beta/interactions`). Audio is generated as 24kHz 16-bit mono WAV.
- Test: `node --test tests/hoeren-studio.test.js`.
- No ElevenLabs subscription or Vercel plan upgrade is introduced. Existing Vercel Hobby commercial-use terms should be evaluated separately from this feature.
- Local **MP3/WAV export** and exam question generation are available. Direct Course Book publication remains restricted to approved five-question A1–B1 lessons; Goethe exam sets remain local exports.

## Transcript notation

```
A: Guten Tag! Ich möchte eine Fahrkarte nach Berlin.
B: Möchten Sie heute oder morgen fahren?
[PAUSE 3]
A: Morgen früh, bitte.
```

In Goethe Exam mode, A is the formal narrator; B, C and D are distinct task speakers. The speaker roles and recording environment are inferred automatically but can be edited manually. `[PAUSE N]` adds N seconds of *exact* digital silence. Line gap and repeat gap are added on the device, not spoken by the AI. Audio is generated turn by turn and cached only in the open browser session; losing the session before downloading means the WAV must be regenerated.

## ÖSD listening practice (A1–C1)

Choose **ÖSD Exam Audio** in the private studio, then a level and task. The new profiles follow the adult standard exam, not youth, healthcare or Deutsch Österreich variants. The complete official modules run for approximately [A1: 10 min / 3 tasks](https://osd.at/portfolio-item/osd-zertifikat-a1-za1/), [A2: 15 min / 3](https://osd.at/portfolio-item/osd-zertifikat-a2-za2/), [B1: 40 min / 4](https://osd.at/portfolio-item/osd-zertifikat-b1-zb1/), [B2: 30 min / 2](https://osd.at/portfolio-item/osd-zertifikat-b2-zb2/), and [C1: 40 min / 2](https://osd.at/portfolio-item/osd-zertifikat-c1-zc1/). Generated clips are individual, original practice tasks, not full timed official modules. B1 uses the standard joint ÖSD–Goethe certificate format.

- A1 and A2 use one listen for tasks 1 and 3, and two for the note-taking task. B2 replays task 1 only; C1 replays both tasks. B1 Teil 1 replays each of its five texts before advancing; Teile 2 and 3 play once, and Teil 4 repeats.
- Keep voice **A** for the one-time instruction, then use **B/C/D** for the actual content. In ÖSD B1 Teil 1, use exactly four standalone `[PAUSE 8]` markers between the five texts. The browser inserts the profile's preparation pause and reuses the existing clips for replay without extra synthesis.
- Review the questions, literal evidence, names and numbers, and the final MP3 before use. The studio supports short reference answers, multiple selections and B1 paired item types. The A1 photo/raster tasks and B2 table task use labeled text-based adaptations, not replicas of the official worksheet or point conversion.
- No official ÖSD recordings or exam questions are imported. The studio saves no new learner results and cannot publish an ÖSD task to the learner app. Export audio, transcript, and the answer key locally. For all tasks at once, choose **Complete level ZIP → ÖSD** or **Build complete ÖSD level ZIP** from the ÖSD task screen. Generate or resume the selected mock, review and approve each task, then download one ZIP with each MP3, transcripts, questions PDF, private solutions PDF and answer key, local manifest, and optional CapCut slides. Goethe and ÖSD mock drafts are stored separately on the same device. ÖSD exports do not contain learner upload paths.
- The new selector depends on `osdProfiles` from the existing authenticated Firebase AI Studio API. Release the Admin API and Admin frontend together; production credentials and request caps are unchanged.
