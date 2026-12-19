import { SWAHILI_DAY_EIGHT_LESSON, SWAHILI_LEGACY_DAY_EIGHT_WRITING, swahiliDayEightVariant } from "../../functions/swahiliDayEightContract.mjs";
import { B2_WRITING_CRITERIA, B2_SCORE_DESCRIPTORS, B2_READING_IDS, scoreB2PilotRubric } from "../utils/swahiliB2Rubric";
import swahiliWritingPrompts from "../../functions/swahili-writing-prompts.json";
import answerKeys from "../../functions/swahili-answers.json";
import MarkingSectionTabs from "../components/MarkingSectionTabs.jsx";
import { useEffect, useState } from "react";
import { loadAllSwahiliMarkingPage, loadSwahiliMarkingPage, loadSwahiliRoster, loadSwahiliStudentSubmission, loadSwahiliDayEightReference, loadSwahiliReview, loadSwahiliReviewStatuses, saveSwahiliReview, retryQueuedSwahiliDelivery, watchSwahiliReview, retrySwahiliMarking, canRetrySwahiliMarking } from "../services/swahiliMarkingService";
import { filterSwahiliMarkingRows, getSwahiliMarkingIssue, getSwahiliReviewStatus, swahiliLessonKey, isB2LessonKey } from "../utils/swahiliReviewQueue";

const MARKING_ISSUES = {
  missing_reference_or_work: "The submitted sections or workbook version could not be matched to a complete marking reference.",
  uncertain_marking: "The examiner returned incomplete evidence or low confidence.",
  examiner_disagreement: "The independent examiners disagreed or could not verify the assessment.",
  failed_assessment: "The assessment or writing score is below the publication threshold.",
  marking_service_error: "The marking service could not finish.",
  delayed: "Marking has been pending for over 15 minutes. Check the workbook before deciding whether to mark manually.",
  tutor_review_requested: "AI marking was not run because current learner consent was unavailable. Mark this submission manually.",
  existing_result: "An existing result requires tutor review before it can be replaced.",
};

const LESSONS = {
  ...Object.fromEntries(Object.entries(answerKeys).filter(([, key]) => key.title)
    .map(([id, key]) => [swahiliLessonKey(id), { title: key.title, writing: { response: "Kuandika" } }])),
  "b2-day-1": { title: "B2 · Mazingira na usimamizi wa taka", writing: { essay: "Pendekezo" } },
  11: { title: "Dukani", writing: { dialogue: "Mazungumzo" } },
  26: { title: "B1 · Matatizo ya safari na suluhisho zake", writing: { essay: "Insha au ripoti" } },
  27: { title: "B1 · Uchafuzi wa mazingira: sababu na suluhisho", writing: { essay: "Insha au ripoti" } },
  28: { title: "B1 · Kutunza Mazingira katika Maisha ya Kila Siku", writing: { email: "Barua pepe" } },
  1: { title: "Alfabeti, sauti na matamshi", writing: { vowels: "Vokali", syllables: "Silabi", words: "Maneno" } },
  6: { title: "Mgahawani", writing: { likes: "Ninapenda", dislikes: "Sipendi", order: "Agizo" } },
};

const scoresSheetUrl = "https://docs.google.com/spreadsheets/d/1BRb8p3Rq0VpFCLSwL4eS9tSgXBo9hSWzfW_J_7W36NQ/edit?gid=2121051612#gid=2121051612";
const sheetMessages = {
  queued: "Waiting for the result worker.",
  pending: "Waiting for Google Sheets to confirm the write.",
  synced: "Saved to Google Sheets.",
  retrying: "Sheet write failed. Falowen is retrying.",
  failed: "Sheet write failed after retries.",
  no_profile: "Sheet write blocked. No Swahili learner profile was found.",
  outdated: "Sheet write skipped. The learner submitted a newer workbook.",
  publication_failed: "Could not prepare the score for Google Sheets.",
};
const emailMessages = {
  queued: "Waiting for the result worker.",
  pending: "Waiting for the email service.",
  sent: "Email service accepted the result.",
  failed: "Email delivery failed or could not be confirmed. Falowen will retry.",
  no_profile: "Email blocked. No Swahili learner profile was found.",
  no_email: "Email skipped. The learner has no account email.",
  outdated: "Email skipped. The learner submitted a newer workbook.",
  publication_failed: "Could not prepare the result email.",
};

function SubmissionReview({ submission, day, onReviewSaved }) {
  const isDayEight = submission.lessonId === SWAHILI_DAY_EIGHT_LESSON;
  const dayEightVariant = swahiliDayEightVariant(submission);
  const [dayEightKey, setDayEightKey] = useState(null);
  useEffect(() => {
    let active = true;
    if (dayEightVariant === "revised") {
      loadSwahiliDayEightReference()
        .then(key => { if (active) setDayEightKey({ submission, key }); })
        .catch(() => { if (active) setDayEightKey({ submission, key: null }); });
    }
    return () => { active = false; };
  }, [submission, dayEightVariant]);
  const protectedKey = dayEightKey?.submission === submission ? dayEightKey.key : null;
  const reference = (isDayEight && dayEightVariant !== "legacy"
    ? protectedKey : answerKeys[submission.lessonId]) || {};
  const isLegacyDayFour = submission.lessonId === "swahili-day-4" && Number(submission.readingVersion || 1) < 2;
  const isLegacyDayThirteen = submission.lessonId === "swahili-day-13" && Number(submission.contentVersion) !== 4;
  const isLegacyDayFifteen = submission.lessonId === "swahili-day-15" && Number(submission.contentVersion || 1) === 1;
  const readingReference = isLegacyDayFour || isLegacyDayThirteen || isLegacyDayFifteen ? reference.legacyReading : reference.reading;
  const listeningReference = isLegacyDayFour || isLegacyDayFifteen ? null : reference.listening;
  const [review, setReview] = useState(null);
  const [status, setStatus] = useState("reviewed");
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");
  const [rubric, setRubric] = useState({ reading: {}, writing: {} });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [deliveryError, setDeliveryError] = useState("");
  const [retryingDelivery, setRetryingDelivery] = useState(false);
  const [retryRequested, setRetryRequested] = useState(false);

  useEffect(() => watchSwahiliReview(submission, day, setReview, () => {
    setDeliveryError("Live delivery status is unavailable. Refresh to check again.");
  }), [submission, day]);

  useEffect(() => {
    let active = true;
    loadSwahiliReview(submission, day).then((value) => {
      if (!active) return;
      const currentStatus = getSwahiliReviewStatus(submission, value);
      if (currentStatus !== "awaiting_review") {
        setStatus(currentStatus);
        setFeedback(value.feedback || "");
        setScore(value.score ?? "");
        setRubric(value.rubric || { reading: {}, writing: {} });
      }
      setLoading(false);
    }).catch(() => {
      if (active) {
        setLoading(false);
        setError("Could not load existing feedback. Reopen the submission to retry.");
      }
    });
    return () => { active = false; };
  }, [submission, day]);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const finalScore = isB2LessonKey(day) ? scoreB2PilotRubric(rubric) : score === "" ? null : Number(score);
      await saveSwahiliReview({ submission, day, status, feedback, score: finalScore, rubric });
      setSaved(true);
      onReviewSaved?.(submission, status);
    } catch (failure) {
      setError(failure.message || "Could not save feedback.");
    } finally {
      setSaving(false);
    }
  }

  async function retryDelivery() {
    setRetryingDelivery(true);
    setDeliveryError("");
    try {
      await retryQueuedSwahiliDelivery({ submission, day });
      // Firestore will update this receipt when the restored publisher runs.
      // Do not suggest a second retry until the operator refreshes the page.
      setRetryRequested(true);
    } catch (failure) {
      setDeliveryError(failure.message || "Could not retry delivery. Refresh and try again.");
    } finally {
      setRetryingDelivery(false);
    }
  }

  if (isB2LessonKey(day)) return <section role="alert" className="marking-card">
    <h3>B2 marking unavailable</h3>
    <p>The pilot reference is unavailable. A replacement task and protected tutor reference must be reviewed before marking can resume.</p>
  </section>;

  const reviewState = saved ? status : getSwahiliReviewStatus(submission, review);
  const currentReview = getSwahiliReviewStatus(submission, review) !== "awaiting_review" ? review : null;
  return (
    <form className="marking-card swahili-marking-form" onSubmit={submit}>
      <h3>{submission.studentName || submission.studentEmail || submission.studentId}</h3>
      <p>{loading ? "Loading feedback…" : { awaiting_review: "Awaiting review", reviewed: "Reviewed", needs_revision: "Needs revision" }[reviewState]}</p>
      {Object.keys(LESSONS[day].writing).length > 0 && <section>
        <h4>Teil 2 · Kuandika</h4>
        {dayEightVariant === "legacy" && <p>{SWAHILI_LEGACY_DAY_EIGHT_WRITING}</p>}
        {dayEightVariant === "revised" && <p>{swahiliWritingPrompts[SWAHILI_DAY_EIGHT_LESSON].response}</p>}
        {day === 27 && !submission.writing?.essay && <p>Hakuna insha iliyowasilishwa. Kazi za awali za Somo la 19 zinaweza kuwa za kusikiliza pekee.</p>}
        {day === 26 && !submission.writing?.essay && <p>Hakuna insha iliyowasilishwa. Kazi za awali za Somo la 18 zinaweza kuwa za kusoma na kusikiliza pekee.</p>}
        {Object.entries(LESSONS[day].writing).map(([key, label]) => (
          <p key={key}><strong>{label}</strong> {String(submission.writing?.[key] ?? "—")}{!isDayEight && reference.writing?.[label] && <><br /><small>Model response (accept suitable alternatives): {reference.writing[label]}</small></>}</p>
        ))}
      </section>}
      {isDayEight && !readingReference && <section>
        <h4>Day 8 submitted answers</h4>
        <p>{dayEightVariant === "revised" && dayEightKey?.submission !== submission
          ? "Loading the protected Day 8 marking reference…" : "No matching Day 8 reference is available. Do not use classroom-code answers to mark the revised task."}</p>
        {["reading", "listening"].map(section => <ul key={section} aria-label={section}>
          {Object.entries(submission[`${section}Answers`] || {}).map(([key, value]) =>
            <li key={key}><strong>{key}</strong> {String(value)}</li>)}
        </ul>)}
      </section>}
      {Object.keys(readingReference || {}).length > 0 && <section>
        <h4>Teil 3 · Kusoma</h4>
        {day === 27 && !Object.values(submission.readingAnswers || {}).some(value => String(value || "").trim()) && <p>Kazi za awali za Somo la 19 zinaweza kuwa za kusikiliza pekee.</p>}
        <ol>
          {Object.entries(readingReference).map(([key, { prompt, answer }]) => (
            <li key={key}><strong>{prompt}</strong> {String(submission.readingAnswers?.[key] ?? "—")}<br /><small>Expected: {answer}</small></li>
          ))}
        </ol>
      </section>}
      {listeningReference && <section>
        <h4>Teil 4 · Kusikiliza</h4>
        <ol>{Object.entries(listeningReference).map(([key, { prompt, answer }]) => (
          <li key={key}><strong>{prompt}</strong> {String(submission.listeningAnswers?.[key] ?? "—")}<br /><small>Expected: {answer}</small></li>
        ))}</ol>
      </section>}
      <fieldset disabled={loading || saving || (!saved && error.startsWith("Could not load existing feedback"))}>
        <label>Decision
          <select value={status} onChange={(event) => { setStatus(event.target.value); setSaved(false); }}>
            <option value="reviewed">Reviewed</option>
            <option value="needs_revision">Needs revision</option>
          </select>
        </label>
        {isB2LessonKey(day) ? <section aria-label="B2 structured marking rubric">
          <h4>Kusoma · 50</h4>
          {B2_READING_IDS.map(id => <label key={id}>{readingReference?.[id]?.prompt || id}
            <select required value={rubric.reading[id] ?? ""} onChange={event => { const value = event.target.value; setRubric(old => ({ ...old, reading: { ...old.reading, [id]: value === "" ? undefined : Number(value) } })); setSaved(false); }}>
              <option value="">Chagua alama</option><option value="0">0 · Hakuna ushahidi</option><option value="5">5 · Sehemu sahihi</option><option value="10">10 · Sahihi na kamili</option>
            </select></label>)}
          <h4>Kuandika · 50</h4>
          {B2_WRITING_CRITERIA.map(([id, label]) => <label key={id}>{label}
            <select required value={rubric.writing[id] ?? ""} onChange={event => { const value = event.target.value; setRubric(old => ({ ...old, writing: { ...old.writing, [id]: value === "" ? undefined : Number(value) } })); setSaved(false); }}>
              <option value="">Chagua alama</option>{B2_SCORE_DESCRIPTORS.map((description, mark) => <option key={mark} value={mark}>{mark} · {description}</option>)}
            </select></label>)}
          <p>Jumla: {scoreB2PilotRubric(rubric) ?? "—"} / 100 (kusoma 50 + kuandika 50)</p>
        </section> : <label>Score out of 100
          <input type="number" min="0" max="100" step="1" value={score} required
            onChange={(event) => { setScore(event.target.value); setSaved(false); }} />
        </label>}
        <label>Feedback for the learner
          <textarea value={feedback} onChange={(event) => { setFeedback(event.target.value); setSaved(false); }} maxLength={3000} rows={5} required />
        </label>
        <button type="submit">{saving ? "Saving…" : "Save feedback"}</button>
      </fieldset>
      {(saved || currentReview) && (
        <section aria-label="Result delivery" role="status">
          <p><strong>Review saved in Falowen.</strong></p>
          <p><strong>Google Sheets</strong> · {sheetMessages[currentReview?.sheetDelivery] || (currentReview ? "No delivery receipt recorded for this review." : "Checking status…")}{" "}
            <a href={scoresSheetUrl} target="_blank" rel="noreferrer">Open scores sheet</a>
          </p>
          <p><strong>Result email</strong> · {emailMessages[currentReview?.emailDelivery] || (currentReview ? "No delivery receipt recorded for this review." : "Checking status…")}
            {currentReview?.emailDelivery === "sent" && (currentReview.emailBccRequested ? " Ruth was included as BCC in the request." : " No teacher BCC was configured for this send.")}
          </p>
          {currentReview?.sheetDelivery === "queued" && currentReview?.emailDelivery === "queued" && (
            <button type="button" disabled={retryingDelivery || retryRequested || saving} onClick={retryDelivery}>
              {retryingDelivery ? "Requesting delivery…" : retryRequested ? "Delivery retry requested" : "Retry queued result delivery"}
            </button>
          )}
        </section>
      )}
      {deliveryError && <p role="alert">{deliveryError}</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

function LessonQueue({ day, automatic }) {
  const [page, setPage] = useState({ rows: [], nextCursor: null });
  const [selectedPath, setSelectedPath] = useState("");
  const [reviewStatuses, setReviewStatuses] = useState({});
  const [queueNotice, setQueueNotice] = useState("");
  const [regrading, setRegrading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    (day ? loadSwahiliMarkingPage(day) : loadAllSwahiliMarkingPage()).then(async (result) => {
      // Status lives on tutor reviews, not on the submitted workbook itself.
      const statuses = await loadSwahiliReviewStatuses(result.rows);
      if (!active) return;
      setPage(result);
      setReviewStatuses(statuses);
      setSelectedPath("");
    }).catch((failure) => {
      if (active) setError(failure.code === "permission-denied"
        ? "Your account needs Swahili marking access. If it was just granted, sign out and back in."
        : "Could not load Swahili submissions. Use Refresh to retry.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [day, version]);

  async function loadMore() {
    setLoading(true);
    setError("");
    try {
      const next = await (day ? loadSwahiliMarkingPage(day, page.nextCursor) : loadAllSwahiliMarkingPage(page.nextCursor));
      const statuses = await loadSwahiliReviewStatuses(next.rows);
      setReviewStatuses((previous) => ({ ...previous, ...statuses }));
      setPage(({ rows }) => ({
        rows: [...rows, ...next.rows.filter((row) => !rows.some(({ path }) => path === row.path))],
        nextCursor: next.nextCursor,
      }));
    } catch {
      setError("Could not load more submissions.");
    } finally {
      setLoading(false);
    }
  }

  const visibleRows = filterSwahiliMarkingRows(page.rows, reviewStatuses).filter(row =>
    automatic ? Boolean(getSwahiliMarkingIssue(row)) : !row.autoMarkingContract
  );
  const processingCount = page.rows.filter(row => ["pending", "processing"].includes(row.markingStatus) &&
    reviewStatuses[row.path] === "awaiting_review" && !getSwahiliMarkingIssue(row)).length;
  const activePath = visibleRows.some((row) => row.path === selectedPath)
    ? selectedPath : visibleRows[0]?.path || "";
  const selected = visibleRows.find(({ path }) => path === activePath);
  const unavailableCount = Object.values(reviewStatuses).filter((status) => status === "unavailable").length;
  async function requestRegrade() {
    if (!selected || regrading) return;
    setRegrading(true); setError("");
    try {
      await retrySwahiliMarking(selected);
      setQueueNotice("Reassessment requested for the original workbook. Refresh to see the result; no student resubmission is needed.");
      setLoading(true); setVersion(value => value + 1);
    } catch (cause) { setError(cause.message || "Could not request reassessment."); }
    finally { setRegrading(false); }
  }
  return (
    <section aria-label="Swahili student submissions" className="swahili-marking-queue">
      <div className="swahili-marking-toolbar">
        <h2>{day ? `Day ${[26,27,28].includes(day) ? day-8 : day} · ${LESSONS[day].title}` : automatic ? "Kiswahili marking issues" : "Manual submissions"}</h2>
        <button type="button" disabled={loading} onClick={() => {
          setLoading(true);
          setError("");
          setPage({ rows: [], nextCursor: null });
          setReviewStatuses({});
          setSelectedPath("");
          setQueueNotice("");
          setVersion((value) => value + 1);
        }}>Refresh</button>
      </div>
      <p className="swahili-marking-queue-summary">
        <strong>{visibleRows.length}</strong> {automatic ? "flagged on loaded pages" : "awaiting manual marking"}
        {automatic && processingCount > 0 && <span> · {processingCount} marking in progress</span>}
        <span> · Published scores are available in Results.</span>
      </p>
      {queueNotice && <p role="status" className="swahili-marking-notice">{queueNotice}</p>}
      {loading && <p role="status">Loading submissions and review status…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && unavailableCount > 0 && (
        <p role="alert">Could not verify the review status of {unavailableCount} submission{unavailableCount === 1 ? "" : "s"}. Refresh to retry. Refresh to confirm which submissions still need a decision.</p>
      )}
      {!loading && !error && visibleRows.length === 0 && (
        <p>{page.nextCursor
          ? "No work awaiting review on this page. Load more to check older submissions."
          : automatic ? "No automatic marking issues found." : "No submissions awaiting manual review."}</p>
      )}
      {visibleRows.length > 0 && (
        <label>Learner submission
          <select value={activePath} onChange={(event) => setSelectedPath(event.target.value)}>
            {visibleRows.map((row) => <option key={row.path} value={row.path}>
              {row.studentName || row.studentEmail || row.studentId} · {row.lessonId.startsWith("swahili-b2-") ? `B2 · Sura ${Math.ceil(Number(row.lessonId.split("-").at(-1))/5)}.${((Number(row.lessonId.split("-").at(-1))-1)%5)+1}` : "Day " + (row.lessonId.startsWith("swahili-b1-") ? Number(row.lessonId.split("-").at(-1))-8 : row.lessonId.split("-").at(-1))}
            </option>)}
          </select>
        </label>
      )}
      {automatic && selected && (
        <p role="status" className="swahili-marking-notice">
          <strong>Why it was flagged</strong><br />
          {MARKING_ISSUES[getSwahiliMarkingIssue(selected)] || "The submission needs a tutor decision."}
        </p>
      )}
      {automatic && selected && reviewStatuses[selected.path] === "awaiting_review" && canRetrySwahiliMarking(selected) && (
        <button type="button" disabled={loading || regrading} onClick={requestRegrade}>
          {regrading ? "Requesting reassessment…" : "Reassess with AI"}
        </button>
      )}
      {selected && <SubmissionReview key={selected.path} submission={selected}
        day={swahiliLessonKey(selected.lessonId)}
        onReviewSaved={(row, status) => {
          setReviewStatuses((previous) => ({ ...previous, [row.path]: status }));
          setQueueNotice("Feedback saved. This submission has left the marking queue. Its score remains in Results.");
        }} />}
      {page.nextCursor && <button type="button" disabled={loading} onClick={loadMore}>Load more submissions</button>}
    </section>
  );
}

function ManualSwahiliMarking({ day }) {
  const [roster, setRoster] = useState({ students: [], nextCursor: null });
  const [uid, setUid] = useState("");
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lookupPending, setLookupPending] = useState(false);
  const [rosterError, setRosterError] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    loadSwahiliRoster().then(result => { if (active) setRoster(result); }).catch(() => {
      if (active) setRosterError("Could not load the Swahili student list.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retry]);

  useEffect(() => {
    if (!uid) return;
    let active = true;
    loadSwahiliStudentSubmission(uid, day).then(result => { if (active) setSubmission(result); }).catch(() => {
      if (active) setLookupError("Could not load this student's workbook. Select the student again to retry.");
    }).finally(() => { if (active) setLookupPending(false); });
    return () => { active = false; };
  }, [uid, day]);

  async function moreStudents() {
    setLoading(true);
    setRosterError("");
    try {
      const next = await loadSwahiliRoster(roster.nextCursor);
      setRoster({ students: [...roster.students, ...next.students.filter(student => !roster.students.some(existing => existing.uid === student.uid))], nextCursor: next.nextCursor });
    } catch {
      setRosterError("Could not load more Swahili students.");
    } finally {
      setLoading(false);
    }
  }

  return <section className="swahili-marking-queue">
    <h2>Manual marking</h2>
    <label>Swahili student
      <select value={uid} onChange={event => {
        setSubmission(null);
        setLookupError("");
        setLookupPending(Boolean(event.target.value));
        setUid(event.target.value);
      }}>
        <option value="">Select a student</option>
        {roster.students.map(student => <option key={student.uid} value={student.uid}>
          {student.name || student.studentCode || student.email || student.uid}
        </option>)}
      </select>
    </label>
    {loading && <p role="status">Loading students…</p>}
    {rosterError && <p role="alert">{rosterError}</p>}
    {roster.nextCursor ? <button type="button" disabled={loading} onClick={moreStudents}>Load more students</button>
      : rosterError && <button type="button" onClick={() => {
        setRosterError("");
        setLoading(true);
        setRetry(value => value + 1);
      }}>Retry</button>}
    {lookupPending && <p role="status">Loading submitted workbook…</p>}
    {lookupError && <p role="alert">{lookupError}</p>}
    {uid && !lookupPending && !lookupError && !submission && <p>This student has yet to submit this lesson.</p>}
    {submission && <SubmissionReview key={submission.path} submission={submission} day={day} />}
  </section>;
}

export default function SwahiliMarkingPage() {
  return <MarkingSectionTabs defaultTab="automatic" automaticLabel="Marking issues" incomingLabel="Manual submissions">
    {tab => <div className="swahili-marking-workspace">
      {tab === "automatic" && <p className="swahili-marking-scope">
        Automatic marking checks published A1 and B1 submissions. A2 has no live assignments and B2 is in preview.
      </p>}
      <SwahiliLessonSelection key={tab} manual={tab === "manual"} automatic={tab === "automatic"} />
    </div>}
  </MarkingSectionTabs>;
}

function SwahiliLessonSelection({ manual, automatic }) {
  const [day, setDay] = useState(manual ? 1 : 0);
  return (
    <>
      <label className="swahili-marking-lesson">Lesson
        <select value={day} onChange={(event) => setDay(isB2LessonKey(event.target.value) ? event.target.value : Number(event.target.value))}>
          {!manual && <option value={0}>All lessons</option>}
          {Object.entries(LESSONS).map(([number, { title }]) => <option key={number} value={number}>Day {["26","27","28"].includes(number) ? Number(number)-8 : number} · {title}</option>)}
        </select>
      </label>
      {manual ? <ManualSwahiliMarking key={day} day={day} /> : <LessonQueue key={day} day={day} automatic={automatic} />}
    </>
  );
}
