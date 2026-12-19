# Automatic A1, A2 and B1 course marking

New submitted course assignments create one deterministic Firebase marking job per submission path. The worker bundles the same Admin marking service and production patches: objective parsing, level weights, question-aware writing guards, zero-score recovery and independent second examiner. Objective-only submissions avoid an AI call. Other levels and mock/speaking exam flows remain outside this worker.

Reliable passing results (score >= 60, no failed pass outcome or writing-minimum failure, marked, confidence >= 0.8, no review reasons/warnings or examiner disagreement) are published atomically to the submission, markingResults and scores. A private aiMarkingAudit record preserves the submitted work, reference key/version and full marking result. Missing keys, uncertain work, errors or existing assignment scores go to tutor review. A valid passing resubmission may replace a saved failed attempt only when its submission timestamp is demonstrably newer; passed scores and explicit manual overrides remain protected. The old score is retained in the private audit and bounded score history. Only new jobs marked automatic are processed; historical submissions are not regraded.

Completely empty submissions are handled separately: the worker skips AI and answer-key lookup, records a failed score of 0, and publishes clear feedback asking the student to add answers and resubmit. The existing Results notification returns the attempt to the learner without tutor review. Partially missing objective sections and uncertain marking evidence still require review; a missing or faulty assignment key is not treated as a student failure.

The learner listens to its saved submission and shows marking, review or score/feedback with /campus/results. The Results page supplements Sheet results with the student's saved automatic scores so publication does not wait for Sheet refresh.

The automatic worker now resolves known A1–B1 assignment keys from the same **checked-in answer dictionary** bundled into the Firebase marking pipeline, instead of trusting a potentially stale Firestore registry. Unbundled keys retain the prior Firestore fallback. Where the student submission carries an explicit `answerKeyVersion` or `markingReferenceVersion`, the worker refuses to auto-publish if the reference disagrees or is unversioned; historic untagged submissions still follow the existing legacy detection rules. A1-11 now distinguishes the current Richtig/Falsch Wegbeschreibung Teil 3 from historical 15-answer reading exercises. Inconsistent final totals, objective counts, writing marks or writing-minimum pass flags route to tutor review.

Temporary AI/network failures are classified separately from missing keys and student/score validation problems. The Firebase event is retried with a **maximum of two worker attempts**, preserving original submission data and never overwriting a previously saved tutor score. The three submission-to-job creation triggers are retry-enabled and idempotent. The Admin AI-marked panel has an owner-only, explicit **Check marking health** action; it reads at most 26 Firestore records per status and displays bounded samples (never system-wide totals), including delayed jobs and Sheet export failures. Missing jobs for particular students are still checked through Results → Saved Drafts. This adds no scheduled polling.

A separate Firebase outbox worker uses the existing upsertScoreRows Apps Script contract (studentcode + assignment_id), with the same stable event ID on retries. It reads the latest score before sending and retries at most five times. The existing Sheet email process remains the email sender. A Sheet failure does not erase a saved result or call the AI again. Verify the deployed Apps Script's event/row deduplication and email trigger in the staging smoke test.


German A1 Day 11 (A1-7) and Day 12 (A1-8) accept final work without current AI assessment permission for human tutor review. The worker checks the server-owned permission before loading keys or invoking automatic marking. Without current permission it enters the existing tutor review queue and posts no score. Release the worker before publishing the shared student Firestore rules.

## Deployment

Deploy the Admin Firebase workers and the learner frontend/rules together. The Firebase workflow includes both new workers, installs the shared bundle dependencies and rebuilds the pipeline after Admin marking patches.

Firebase Secret Manager must contain OPENAI_API_KEY (existing), SCORES_WEBHOOK_URL and SCORES_WEBHOOK_TOKEN. The two SCORES values must match the existing Admin integration hub's working score webhook settings; Vercel environment values are not automatically copied into Firebase. Existing SCORES_WEBHOOK_SHEET_NAME / VITE_SCORES_WEBHOOK_SHEET_NAME and SCORES_WEBHOOK_SHEET_GID / VITE_SCORES_WEBHOOK_SHEET_GID are preserved so the worker targets the exact existing Sheet tab. The deployment check reuses existing Firebase secrets or provisions them from the shared protected runtime config (`scores.webhook_url`, `scores.webhook_token`, `scores.sheet_name`, `scores.sheet_gid`). It never creates a new Sheet or token and stops deployment if the existing values are unavailable.

The learner rules protect marking fields from student writes and make score writes staff-only. Automatic jobs, private keys and audit records stay staff-only. No long-running Vercel endpoint, timer, polling loop or new email sender is introduced.

Before release, test one new A1, A2 and B1 assignment with test accounts and real registry entries, verify Results + one Sheet row/email, then replay the event and test a tutor correction. The worker/module tests use in-memory storage and stubbed transport; they do not prove production credentials or Apps Script email delivery.

## Marking inbox and release policy

Valid passing assessments publish and create their Sheet outbox automatically. Failed assessments retain their AI evidence for tutor review before publication. Missing keys, conflicting totals, service errors and unverified speaking evidence remain marking issues; they are not treated as student failures. Objective-only results legitimately carry null writing fields, which must not be validated as invalid writing marks. Real non-null out-of-range writing marks still block publication.

The inbox defaults to unpublished work and provides Failed results, Marking issues, Published and All results views, with student/assignment search and level filtering. Queries page by createdAt descending, 25 rows at a time. Counts and filters cover loaded rows only; Load more retrieves older results. Diagnostics stay collapsed until opened and checked explicitly. No new polling or scheduled AI calls are introduced.

The inbox uses the existing single-field date index, filters each bounded page by source and advances its raw cursor even for pages containing other sources. No new composite index is required. Deploy the Admin marking worker for the publication-policy and null-writing validation fixes. Previously held jobs are not automatically replayed or approved; review their original evidence individually.

Missing legacy display names are resolved on each loaded page from the exact submission and registered student. Only unnamed rows are enriched, reads are bounded by page size and no polling is added. New results preserve registered studentName and first/last name aliases as well as name/fullName.

## Named matching answers

For known choice questions, the shared comparison accepts a capitalized person name followed by a single option letter (for example, `Jonas a` or `Herr und Frau Weber X`). It tolerates pasted tabs and invisible formatting characters while retaining the submitted text in review details. This fallback does not alter reference-key parsing or free-text marking. Ambiguous suffixes and prose do not qualify. Flattened reports with explicit Teil headings also recognise numbered named choices. Genuine letter mismatches still count as wrong. Existing held or published results are not regraded automatically; a tutor must rerun marking and review before saving.

Explicitly labelled objective sections are isolated: when Lesen/Teil 3 is present and Hören/Teil 4 is absent or empty, listening answers remain missing. API reconciliation and the deterministic checker must not fall back to the whole submission for that missing part. Unlabelled legacy submissions retain the existing fallback. Missing required questions remain in the total, with blank submitted values for tutor review; this does not infer completion or change the writing-evidence review gate.

## Manual marking without a retrievable submission

The owner-only Marking page has a Manual marking tab. Select a registered student, course level and canonical lesson day to load the bundled answer reference and writing prompt. Review the emailed work outside this form, enter the final score and feedback, then save through the existing score integration and Firestore mirror. A submission ID or pasted student work is not required. The saved row records the external-work source and tutor review reason. Existing grades are blocked from accidental replacement; review them in Results before making a correction.

Saved-work retrieval is optional and starts only when clicked. It uses the selected student code and level and displays only exact assignment matches. Retrieval failure or an absent submission does not prevent manual grading. Selection changes clear the assessment and discard late retrieval responses. Switching to the Manual marking tab does not mount the incoming submission queue or fetch student submissions automatically. The tab does not send an email request to the student.

The bundled B1 Day 24 reference is aligned with learner PR #3407 (five approved questions; A, B, A, C, A). Release the learner questions before the Admin snapshot sync. Historical work from the previous optional-listening period needs individual review against the content available at submission time.

## Kiswahili workbooks

New authenticated workbook submissions carry a server-owned contract marker and
a pending status. The Kiswahili worker claims each submitted version, checks
the bundled objective key and the writing task against its submitted sections,
and keeps private assessment evidence in the existing marking audit. It checks
exact answers and unambiguous multiple-choice letters deterministically. Two
independent examiner calls check writing and any free-text answers that need
judgment. Only complete assessments with agreement, confidence of at least
0.8, an overall and writing score of at least 60, and adequate task fulfilment
publish automatically. Objective questions and writing each contribute half
the score. Speaking remains classroom practice. Day 1 listening may be skipped
in full, as in the learner workbook.

Kiswahili A1 Day 8 keeps the three-answer, no-listening classroom-code workbook
separate from the revised five-reading/five-listening family workbook. Complete
revised submissions use the staff-only `answerKeyRegistry/swahili-day-8-v2`
document (`lessonId: "swahili-day-8"`, `version: 2`, `reading` and `listening`
maps keyed by current question ID with `prompt` and `answer` strings). Provision
that document from the reviewed teacher key before enabling automated marking
for the revised task. The worker does not use the legacy key if the protected
key or required answers are missing. The revised teacher key is not copied to
learner-visible review records. Existing flagged work and published results are
not changed by release alone.

The Swahili Marking page opens on **Marking issues**. Low confidence,
disagreement, incomplete or unsupported work, failed assessments, existing
results, missing current AI consent, and exhausted service failures require a tutor decision. Manual
submissions and the manual marking editor remain available. Pending work
appears as a count for the loaded pages. Passed results use the existing
Kiswahili result, Sheet upsert and email flow. Manual decisions take precedence;
the worker checks for a protected saved result before calling the examiner
and checks the saved result and submission version again before publishing.
A newer, otherwise eligible attempt may still be marked after an older
automatic failure.

The bundled coverage is A1 Days 1–20 and the three published B1 workbooks.
A1 Day 8 needs a revised objective key, so a mismatched submission goes to
review. A2 has no published submission path. B2 remains preview-only while its
replacement task and protected tutor reference await approval. Historical
submissions keep their existing review workflow.

Deploy the Admin result and automatic marking workers before the learner
submission API. Use staging accounts to check a passing and flagged
submission, a resubmission during marking, the learner Results page and one
Sheet row/email. The automated tests stub examiner and delivery requests.


## A1 Day 2 V3

For canonical assignment `A1-0.2_1.1`, the explicit `A1-DAY2-ALPHABET-PRONOUNS-V3` submission marker selects the revised reference; untagged V2 work retains its historical reference. Four objective parts contribute 80 marks and guided introduction contributes 20. Manual tutor preview and saved calculated totals use the same 80/20 calculation as the marking policy (80% objective and 20% writing yields 68/100); missing writing remains review-required and cannot pass. Existing published grades are not retroactively changed. The two classroom presenters share `a1Day2Classroom.js` and `A1Day2TeachingStage.jsx`, covering spelling, singular subject pronouns and formal Sie without conjugation tables. Day 3 teaches full conjugation.

## Learner AI assessment permission

New learner final German assignment writes require a current server-owned version 1 grant in `learnerAiConsent/{uid}`; the learner API enforces the same prerequisite for Kiswahili workbook submission. Drafts and ordinary study remain accessible. The learner explicitly accepts once at registration or in the Campus prompt and may withdraw or re-enable AI in Account. The marking worker still checks consent before transmitting learner content to OpenAI; tutor sign-in does not substitute for learner permission. Previously submitted work or withdrawal during pending marking can still require review. No existing preference or submission is automatically changed. Deploy both repositories' matching Firestore rule changes with the learner API and web release.
