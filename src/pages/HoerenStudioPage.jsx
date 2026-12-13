import SwahiliConversationStudio from "../components/SwahiliConversationStudio.jsx";
import HoerenBatchPanel from "../components/HoerenBatchPanel.jsx";
import GrammarAudioStudio from "../components/GrammarAudioStudio.jsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "../context/ToastContext";
import { getStudioStatus, makeListeningScript, makeSpeechClip, makeListeningQuestions, publishListeningLesson, getHoerenPublishCatalog } from "../services/hoerenStudioService";
import { QUESTION_KINDS, OSD_QUESTION_KINDS, studioQuestionKindAt, validateDraftQuestions } from "../utils/hoerenQuestions";
import { inspectHoerenDraft } from "../utils/hoerenDraftQuality.js";
import { getStudioCourseCatalog, getStudioCourseContext, resolveStudioCourseModeLesson } from "../utils/hoerenCourseCatalog.js";
import { assembleListeningExam, base64WavToBytes, parseStudioTranscript, formatStudioTranscript, sameSpokenTranscript , repairStudioTranscript, repairUnlabelledStudioLines } from "../utils/hoerenAudio";
import { SCENES, decodeLocalAtmosphere } from "../utils/hoerenSoundscape";
import { assignGoetheSpeakers, suggestRecordingScene } from "../utils/hoerenProductionDefaults.js";
import { encodeWavAsMp3 } from "../utils/hoerenMp3";
import { buildStudioSpeechPlan, sceneVoiceKey, assemblyScenePlan, DEFAULT_SPEAKER_VOICES } from "../utils/hoerenSpeechPlan";
import { osdPlaybackPlan } from "../utils/hoerenOsdPlayback";
import { getSavedVoice, saveVoice } from "../utils/hoerenVoiceCache";
import "./HoerenStudioPage.css";

const TEMPLATES = {
  dialogue: "A: Guten Tag! Ich möchte eine Fahrkarte nach Berlin kaufen.\nB: Möchten Sie heute oder morgen fahren?\nA: Morgen früh, bitte.\nB: Der Zug fährt um acht Uhr fünfzehn.\n[PAUSE 3]\nA: Vielen Dank!",
  announcement: "A: Achtung, liebe Fahrgäste! Der Zug nach Berlin fährt heute nicht von Gleis eins, sondern von Gleis vier.\n[PAUSE 3]\nA: Bitte beachten Sie die geänderte Abfahrtszeit um neun Uhr zwanzig.",
  telephone: "A: Guten Tag, hier spricht Anna Müller. Ich kann heute leider nicht zum Deutschkurs kommen.\n[PAUSE 3]\nA: Bitte rufen Sie mich morgen nach zehn Uhr zurück. Vielen Dank!",
};
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const TYPE_LABELS = { dialogue: "Two-person conversation", announcement: "Public announcement", telephone: "Telephone message" };

function downloadFile(data, filename, mimeType) {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: mimeType }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
const selectedExamPartLabel = (level, osd) => (osd ? level !== "B1" : level === "C2") ? "Aufgabe" : "Teil";

function safeFileName(level, topic, part, mode) {
  const suffix = topic.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 44) || "listening";
  if (mode === "osd") return `falowen-osd-${level.toLowerCase()}-hoeren-${level === "B1" ? "teil" : "aufgabe"}-${part}-${suffix}`;
  return `falowen-${level.toLowerCase()}-hoeren${part ? `-teil-${part}` : ""}-${suffix}`;
}

function SpeechSegmentEditor({ line, index, onSave, hasAudio, disabled }) {
  const [text, setText] = useState(line.text);
  const [speaker, setSpeaker] = useState(line.speaker);
  useEffect(() => { setText(line.text); setSpeaker(line.speaker); }, [line.text, line.speaker]);
  const dirty = text !== line.text || speaker !== line.speaker;
  return <div className="hoeren-segment">
    <div className="hoeren-segment-top">
      <strong>Voice segment {index + 1}</strong>
      <span>{hasAudio ? "Scene cached · free to reuse" : "Scene not yet generated"}</span>
    </div>
    <label>Speaker <select value={speaker} disabled={disabled} onChange={e => setSpeaker(e.target.value)}>
      <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option>
    </select></label>
    <label>Spoken words <textarea rows={2} value={text} disabled={disabled} onChange={e => setText(e.target.value)} /></label>
    <div className="hoeren-segment-bottom">
      <small>{text.length} characters · long text is split safely for speech</small>
      <button type="button" className="hoeren-quiet" disabled={disabled || !dirty || !text.trim()} onClick={() => onSave(index, text, speaker)}>Apply sentence edit</button>
    </div>
  </div>;
}

export default function HoerenStudioPage() {
  const toast = useToast();
  const [workspace, setWorkspace] = useState("single");
  const [batchProvider, setBatchProvider] = useState("goethe");
  const [packBusy, setPackBusy] = useState(false);
  const [mode, setMode] = useState("course");
  const [level, setLevel] = useState("A1");
  const [examPart, setExamPart] = useState("");
  const [type, setType] = useState("dialogue");
  const [topic, setTopic] = useState("Wechselpräpositionen und Dativpräpositionen");
  const [engine, setEngine] = useState("lite");
  const [speakerVoices, setSpeakerVoices] = useState({ ...DEFAULT_SPEAKER_VOICES });
  const [script, setScript] = useState("");
  const [lineGap, setLineGap] = useState(0.7);
  const [repeats, setRepeats] = useState(2);
  const [repeatGap, setRepeatGap] = useState(6);
  const [sceneOverride, setSceneOverride] = useState(null);
  const [useAtmosphere, setUseAtmosphere] = useState(true);
  const [openingBell, setOpeningBell] = useState(true);
  const [endingSound, setEndingSound] = useState(true);
  const [soundVolume, setSoundVolume] = useState(12);
  const [atmosphereFile, setAtmosphereFile] = useState(null);
  const [status, setStatus] = useState(null);
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState("");
  const [progress, setProgress] = useState("");
  const [audioBlob, setAudioBlob] = useState(null);
  const [generatedClips, setGeneratedClips] = useState(null);
  const voiceClipCache = useRef(new Map());
  const [cacheReady, setCacheReady] = useState(false);
  const [, setCacheRevision] = useState(0);
  const [audioUrl, setAudioUrl] = useState("");
  const [questions, setQuestions] = useState([]);
  const [questionKind, setQuestionKind] = useState("richtig-falsch");
  const [questionScript, setQuestionScript] = useState("");
  const [teacherApproved, setTeacherApproved] = useState(false);
  const [publishDay, setPublishDay] = useState(18);
  const [assignmentKey, setAssignmentKey] = useState("A1-12.1");
  const [published, setPublished] = useState(null);
  const [courseLessons, setCourseLessons] = useState([]);
  const [courseLessonsError, setCourseLessonsError] = useState("");
  const [lessonSearch, setLessonSearch] = useState("");

  useEffect(() => {
    let alive = true;
    getStudioStatus().then((data) => {
      if (alive) { setStatus(data); setServerError(""); }
    }).catch((error) => { if (alive) setServerError(error.message); });
    return () => { alive = false; };
  }, []);
  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);
  useEffect(() => {
    let active = true;
    getHoerenPublishCatalog().then(lessons => {
      if (active) { setCourseLessons(lessons); setCourseLessonsError(""); }
    }).catch(error => { if (active) setCourseLessonsError(error.message); });
    return () => { active = false; };
  }, []);

  const transcript = useMemo(() => {
    try { return { lines: parseStudioTranscript(script), error: "" }; }
    catch (error) { return { lines: [], error: error.message }; }
  }, [script]);
  const spokenLines = transcript.lines.filter((line) => line.type === "speech");
  const examMode = mode !== "course";
  const isOsd = mode === "osd";
  const examProfiles = isOsd ? status?.osdProfiles : status?.profiles;
  const examBrand = isOsd ? "ÖSD" : "Goethe";
  const examPartLabel = selectedExamPartLabel(level, isOsd);
  const selectedProfile = examMode ? (examProfiles?.[level]?.[examPart] || null) : null;
  const suggestedScene = suggestRecordingScene({ script, topic, type: selectedProfile?.type || type, mode });
  const scene = sceneOverride ?? suggestedScene;
  const questionCount = selectedProfile?.questionCount || 5;
  const ready = Boolean(status?.ready);
  const filename = safeFileName(level, topic, examPart, mode);
  const reviewedQuestions = useMemo(() => {
    try { return { data: validateDraftQuestions({ script, questions, kind: questionKind, expectedCount: questionCount }), error: "" }; }
    catch (error) { return { data: [], error: error.message }; }
  }, [script, questions, questionKind, questionCount]);
  const questionsMatchScript = sameSpokenTranscript(questionScript, script);
  const draftAudit = useMemo(() => inspectHoerenDraft({
    script, kind: questionKind, questions, expectedCount: questionCount,
    profile: selectedProfile, mode, questionScript,
  }), [script, questionKind, questions, questionCount, selectedProfile, mode, questionScript]);
  const audioPlan = useMemo(() => buildStudioSpeechPlan(transcript.lines, 520, { separateNarrator: isOsd }), [transcript.lines, isOsd]);
  const speechScenes = useMemo(() => audioPlan.filter(part => part.type === "speech"), [audioPlan]);
  const clipKey = scene => sceneVoiceKey(engine, scene, speakerVoices);
  const cachedVoiceCount = speechScenes.filter(scene => voiceClipCache.current.has(clipKey(scene))).length;
  const missingVoiceKeys = [...new Set(speechScenes.map(clipKey))].filter(key => !voiceClipCache.current.has(key));
  const clipsToGenerate = missingVoiceKeys.length;
  useEffect(() => {
    let active = true;
    setCacheReady(false);
    Promise.all(speechScenes.map(async scene => {
      const key = sceneVoiceKey(engine, scene, speakerVoices);
      if (voiceClipCache.current.has(key)) return;
      const cached = await getSavedVoice(key);
      if (active && cached) voiceClipCache.current.set(key, cached);
    })).finally(() => {
      if (active) { setCacheReady(true); setCacheRevision(revision => revision + 1); }
    });
    return () => { active = false; };
  }, [engine, speechScenes, speakerVoices]);
  // The complete dictionary is the browsing source; the student API only
  // confirms which lessons currently support direct publication.
  const courseCatalog = useMemo(() => getStudioCourseCatalog(level, courseLessons), [level, courseLessons]);
  const selectedCourseEntry = courseCatalog.find(entry => entry.assignmentKey.toUpperCase() === assignmentKey.toUpperCase()) || null;
  const selectedAssignment = selectedCourseEntry?.publishable
    ? courseLessons.find(item => String(item.level).toUpperCase() === level &&
        String(item.assignmentKey).toUpperCase() === selectedCourseEntry.assignmentKey.toUpperCase() &&
        Number(item.day) === selectedCourseEntry.publishDay)
    : null;
  const filteredCatalog = courseCatalog.filter(entry => {
    const query = lessonSearch.toLocaleLowerCase().trim();
    return !query || [entry.assignmentKey, entry.chapter, entry.title, entry.germanTitle, entry.englishTitle]
      .some(value => String(value || "").toLocaleLowerCase().includes(query));
  });
  const canPublish = !!audioBlob && !!reviewedQuestions.data.length && questionsMatchScript &&
    teacherApproved && !busy && mode === "course" && ["A1", "A2", "B1"].includes(level) && questionCount === 5 &&
    !!selectedAssignment && !!selectedCourseEntry?.publishable && Number(publishDay) === Number(selectedCourseEntry.publishDay) && Number.isInteger(Number(publishDay));
  const updateQuestions = (index, changes) => {
    setQuestions(existing => existing.map((q, i) => i === index ? { ...q, ...changes } : q));
    setTeacherApproved(false); setPublished(null);
  };


  function clearAudio(keepGenerated = false) {
    setAudioBlob(null);
    setAudioUrl("");
    if (!keepGenerated) setGeneratedClips(null);
  }
  async function assembleCachedClips(clips) {
    const userAudio = scene !== "none" && useAtmosphere && atmosphereFile ? await decodeLocalAtmosphere(atmosphereFile) : null;
    const soundscape = { scene, ambience: useAtmosphere, bell: openingBell, ending: endingSound, volume: soundVolume / 100, userAudio };
    if (isOsd) {
      const playback = osdPlaybackPlan(audioPlan, selectedProfile, repeatGap);
      return assembleListeningExam(assemblyScenePlan(playback), playback.filter(item => item.type === "speech").map(item => clips[item.clipIndex]), { repeats: 1, lineGap, soundscape });
    }
    return assembleListeningExam(assemblyScenePlan(audioPlan), clips, { repeats, lineGap, repeatGap, soundscape });
  }
  function chooseCourseLesson(nextKey, nextLevel = level) {
    const choice = getStudioCourseCatalog(nextLevel, courseLessons).find(entry =>
      entry.assignmentKey.toUpperCase() === String(nextKey || "").toUpperCase());
    setLevel(nextLevel);
    setLessonSearch("");
    setAssignmentKey(choice?.assignmentKey || "");
    setPublishDay(choice?.publishDay ?? choice?.day ?? 0);
    setTopic(choice?.germanTitle || "");
    setScript("");
    setQuestions([]); setQuestionScript(""); setTeacherApproved(false); setPublished(null);
    clearAudio();
  }
  function changeProductionMode(nextMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    if (nextMode !== "course") {
      const nextLevel = nextMode === "osd" && !status?.osdProfiles?.[level] ? "A1" : level;
      setLevelAndPart(nextLevel, "1", nextMode);
    } else {
      setExamPart("");
      if (mode === "osd") { setSceneOverride(null); setUseAtmosphere(true); }
      setType("dialogue"); setQuestionKind("richtig-falsch"); setRepeats(2);
      const courseLesson = resolveStudioCourseModeLesson(level, assignmentKey, courseLessons);
      chooseCourseLesson(courseLesson?.assignmentKey);
    }
  }
  function updateSpokenSegment(spokenIndex, text, speaker) {
    if (!text.trim()) {
      toast.error("A spoken segment cannot be empty.");
      return;
    }
    let index = 0;
    const changed = transcript.lines.map(line => {
      if (line.type === "pause") return `[PAUSE ${line.seconds}]`;
      const newLine = index === spokenIndex ? `${speaker}: ${text.trim()}` : `${line.speaker}: ${line.text}`;
      index += 1;
      return newLine;
    }).join("\n");
    setScript(changed); setTeacherApproved(false); setPublished(null); clearAudio();
    toast.success("Sentence updated. Unchanged voice clips remain cached.");
  }
  function setLevelAndPart(nextLevel, nextPart, nextMode = mode) {
    const profile = (nextMode === "osd" ? status?.osdProfiles : status?.profiles)?.[nextLevel]?.[nextPart];
    setLevel(nextLevel); setExamPart(nextPart);
    if (profile) {
      setType(profile.type); setTopic(profile.topic); setScript(profile.preview);
      setQuestionKind(profile.kind); setRepeats(profile.repeats);
      setSceneOverride(nextMode === "osd" ? "none" : null); setUseAtmosphere(nextMode !== "osd"); setOpeningBell(false); setEndingSound(false);
    } else if (nextLevel === "A1") {
      setType("dialogue"); setQuestionKind("richtig-falsch");
      setTopic("Eine Fahrkarte am Bahnhof kaufen"); setScript(TEMPLATES.dialogue);
      setRepeats(2);
    }
    setQuestions([]); setQuestionScript(""); setTeacherApproved(false); setPublished(null);
    clearAudio();
  }
  function setTypeAndTemplate(next) {
    setType(next);
    setScript(TEMPLATES[next]);
    setQuestions([]); setQuestionScript(""); setTeacherApproved(false); setPublished(null);
    clearAudio();
  }
  const [refreshingQuota, setRefreshingQuota] = useState(false);
  const [quotaNotice, setQuotaNotice] = useState("");
  async function reloadStatus(showFeedback = false) {
    if (showFeedback) { setRefreshingQuota(true); setQuotaNotice(""); }
    try {
      const fresh = await getStudioStatus();
      setStatus(fresh);
      setServerError("");
      if (showFeedback) {
        setQuotaNotice(`Updated: ${fresh.remaining.script} scripts and ${fresh.remaining.speech} speech requests remain in Falowen today. Google has a separate quota; refreshing does not grant extra credits.`);
      }
    } catch (error) {
      setServerError(error.message);
      if (showFeedback) setQuotaNotice(`Could not refresh quota: ${error.message}`);
    } finally {
      if (showFeedback) setRefreshingQuota(false);
    }
  }
  async function generateScript() {
    setBusy("script"); setProgress(""); clearAudio();
    try {
      const result = await makeListeningScript({ topic, type, level, part: examMode ? examPart : "", mode, kind: questionKind,
        lessonContext: mode === "course" ? getStudioCourseContext(selectedCourseEntry) : null });
      const formatted = repairUnlabelledStudioLines(result.script);
      const produced = mode === "goethe" ? assignGoetheSpeakers(formatted) : formatted;
      setScript(produced);
      setQuestions(result.questions || []);
      setQuestionKind(result.kind || "richtig-falsch");
      setQuestionScript(produced);
      setTeacherApproved(false); setPublished(null);
      setStatus((previous) => previous && ({ ...previous, remaining: { ...previous.remaining, script: result.remaining } }));
      toast.success(`Script and ${questionCount} Hören questions generated. Review the answers before approving.`);
    } catch (error) { toast.error(error.message); }
    finally { setBusy(""); await reloadStatus(); }
  }
  function repairTranscript() {
    const formatted = repairUnlabelledStudioLines(script);
    const repaired = mode === "goethe" ? assignGoetheSpeakers(formatted) : formatted;
    if (repaired === script) { toast.success('Transcript formatting is already valid.'); return; }
    setScript(repaired);
    setTeacherApproved(false);
    setPublished(null);
    clearAudio();
    toast.success('Transcript repaired free of charge. Review speakers and question evidence.');
  }
  function verifyExistingQuestions() {
    if (!questions.length) return;
    if (reviewedQuestions.error) {
      toast.error(`Fix the question evidence or answers first: ${reviewedQuestions.error}`);
      return;
    }
    setQuestionScript(script);
    setTeacherApproved(false);
    setPublished(null);
    toast.success("Questions verified against this transcript. Review the answer key before approving.");
  }
  async function generateQuestions() {
    if (script.trim().length < 35 || !ready) return;
    setBusy("questions"); setProgress("");
    try {
      const result = await makeListeningQuestions({ script, kind: questionKind, level, part: examMode ? examPart : "", mode,
        lessonContext: mode === "course" ? getStudioCourseContext(selectedCourseEntry) : null });
      setQuestions(result.questions);
      setQuestionScript(script);
      setTeacherApproved(false); setPublished(null);
      toast.success(`${questionCount} listening questions generated. Check answers and supporting quotes.`);
    } catch (error) { toast.error(error.message); }
    finally { setBusy(""); await reloadStatus(); }
  }
  async function publishToCourseBook() {
    if (!canPublish) return;
    setBusy("publish"); setProgress("Preparing MP3 locally and uploading to Falowen…");
    try {
      const mp3 = await encodeWavAsMp3(audioBlob);
      const result = await publishListeningLesson({
        mp3,
        metadata: {
          level, day: Number(publishDay), assignmentKey: assignmentKey.trim().toUpperCase(),
          title: selectedCourseEntry?.germanTitle || topic.trim(), script, kind: questionKind,
          questions: reviewedQuestions.data, teacherApproved,
        },
      });
      setPublished(result);
      toast.success("Published! The reviewed questions are now available in the selected Course Book lesson.");
    } catch (error) { toast.error(error.message); }
    finally { setBusy(""); setProgress(""); }
  }
  async function generateAudio() {
    if (!ready || !!busy || !cacheReady || !draftAudit.readyForVoice) {
      toast.error(draftAudit.errors[0] || "Wait for saved scenes to load, then check the transcript.");
      return;
    }
    if (clipsToGenerate > (status?.remaining.speech ?? 0)) {
      toast.error(`You need ${clipsToGenerate} new scene requests but only ${status?.remaining.speech ?? 0} remain in Falowen's daily safety budget.`);
      return;
    }
    setBusy("audio"); setProgress(""); clearAudio();
    try {
      const clips = [], newKeys = new Set();
      for (const [index, scene] of speechScenes.entries()) {
        const key = clipKey(scene);
        let wav = voiceClipCache.current.get(key);
        if (!wav) {
          setProgress(`Generating scene ${index + 1} of ${speechScenes.length} (one Google call for ${scene.turns.length} turns)…`);
          const reply = await makeSpeechClip({ turns: scene.turns.map(turn => ({ ...turn, voice: speakerVoices[turn.speaker] })), engine });
          wav = base64WavToBytes(reply.audioBase64);
          voiceClipCache.current.set(key, wav);
          const saved = await saveVoice(key, wav);
          if (!saved) setProgress("Browser storage unavailable; export WAV/MP3 before closing.");
          newKeys.add(key);
          setCacheRevision(revision => revision + 1);
          setStatus(previous => previous && ({ ...previous, remaining: { ...previous.remaining, speech: reply.remaining } }));
        } else {
          setProgress(`Reusing saved scene ${index + 1} of ${speechScenes.length}…`);
        }
        clips.push(wav);
      }
      setGeneratedClips(clips);
      setProgress("Adding exact pauses and assembling the complete recording locally…");
      const blob = await assembleCachedClips(clips);
      setAudioBlob(blob);
      setAudioUrl(URL.createObjectURL(blob));
      toast.success(`Recording ready. Reused ${speechScenes.length - newKeys.size} scenes; generated ${newKeys.size} new scenes.`);
    } catch (error) {
      toast.error(`${error.message} Successful scenes are saved locally.${error.status === 429 ? " Avoid repeated retries while Google reports 429." : ""}`);
    } finally { setBusy(""); setProgress(""); await reloadStatus(); }
  }

  async function remixWithoutGoogle() {
    if (!generatedClips?.length) return;
    setBusy("remix");
    setProgress("Mixing saved scenes without Google requests…");
    try {
      const clips = speechScenes.map(scene => voiceClipCache.current.get(clipKey(scene)));
      if (clips.some(clip => !clip)) throw new Error("One or more scenes changed. Generate the missing scenes first.");
      const blob = await assembleCachedClips(clips);
      setAudioBlob(blob);
      setAudioUrl(URL.createObjectURL(blob));
      toast.success("Remixed using saved scenes. No Gemini quota used.");
    } catch (error) { toast.error(error.message); }
    finally { setBusy(""); setProgress(""); }
  }

  async function downloadMp3() {
    if (!audioBlob) return;
    setBusy("mp3");
    try {
      const mp3 = await encodeWavAsMp3(audioBlob);
      downloadFile(mp3, `${filename}.mp3`, "audio/mpeg");
      toast.success("MP3 exported on your device. No additional Gemini credits used.");
    } catch (error) { toast.error(error.message); }
    finally { setBusy(""); }
  }

  return (
    <div className="hoeren-studio">
      <header className="hoeren-hero">
        <div className="hoeren-kicker">FALOWEN · PRIVATE AI STUDIO</div>
        <h1>AI Audio Studio</h1>
        <p>Create Hören practice and original grammar narration in English and German using the same protected, budget-aware Falowen audio tools.</p>
        <div className="hoeren-tags"><span>Owner account only</span><span>No audio stored online</span><span>Daily budget limits</span></div>
      </header>
      {serverError ? <div className="hoeren-alert" role="alert">Studio setup: {serverError}. Access is disabled until the owner UID and Gemini API key are configured securely.</div> : null}
      {status && !ready ? <div className="hoeren-alert" role="alert">The Gemini API secret has not been configured. Script and audio generation are disabled.</div> : null}
      <section className="hoeren-usage" aria-label="Daily API limits">
        <div><strong>{status ? status.remaining.script : "—"}</strong><span>script requests remaining today</span></div>
        <div><strong>{status ? status.remaining.speech : "—"}</strong><span>speech requests remaining today</span></div>
        <div className="hoeren-usage-note">Falowen safety limits reset daily (UTC); Google has its own per-model/project minute, day and token quotas. These displayed counts do not guarantee Google's availability. Completed scenes are cached on this device, not on the server.</div>
        <button type="button" className="hoeren-quiet" disabled={refreshingQuota} onClick={() => reloadStatus(true)}>{refreshingQuota ? "Refreshing quota…" : "Refresh quota"}</button>
        {quotaNotice ? <p role="status" className="hoeren-hint">{quotaNotice}</p> : null}
      </section>
      <section className="hoeren-mode-picker" aria-label="Audio production workflow">
        <button type="button" className={`hoeren-mode-choice ${workspace === "single" && mode === "course" ? "is-active" : ""}`}
          aria-pressed={workspace === "single" && mode === "course"} disabled={!!busy || packBusy} onClick={() => { setWorkspace("single"); if (mode !== "course") changeProductionMode("course"); }}>
          <strong>Course Book Audio</strong>
          <span>Flexible German listening activities for everyday Falowen assignments. Choose the question format when needed.</span>
        </button>
        <button type="button" className={`hoeren-mode-choice ${workspace === "single" && mode === "goethe" ? "is-active" : ""}`}
          aria-pressed={workspace === "single" && mode === "goethe"} disabled={!!busy || packBusy || !status?.profiles} onClick={() => { setWorkspace("single"); if (mode !== "goethe") changeProductionMode("goethe"); }}>
          <strong>Goethe Exam Audio</strong>
          <span>Pick a CEFR level and Teil. Questions, format and replay settings follow the exam template automatically.</span>
        </button>
        <button type="button" className={`hoeren-mode-choice ${workspace === "single" && isOsd ? "is-active" : ""}`}
          aria-pressed={workspace === "single" && isOsd} disabled={!!busy || packBusy || !status?.osdProfiles} onClick={() => { setWorkspace("single"); if (!isOsd) changeProductionMode("osd"); }}>
          <strong>ÖSD Exam Audio</strong>
          <span>Generate original A1–C1 listening tasks with ÖSD formats and playback. Preview and download; nothing publishes.</span>
        </button>
        <button type="button" className={`hoeren-mode-choice ${workspace === "grammar" ? "is-active" : ""}`}
           aria-pressed={workspace === "grammar"} disabled={!!busy || packBusy} onClick={() => setWorkspace("grammar")}>
           <strong>Grammar Audio</strong>
           <span>Turn a grammar script into clear English explanations and German examples. Preview, reuse clips and download MP3/WAV.</span>
         </button>
         <button type="button" className={`hoeren-mode-choice ${workspace === "pack" ? "is-active" : ""}`}
          aria-pressed={workspace === "pack"} disabled={!!busy || packBusy || !status?.profiles} onClick={() => { setBatchProvider(isOsd ? "osd" : "goethe"); setWorkspace("pack"); }}>
          <strong>Complete level ZIP</strong>
          <span>Generate all Goethe or ÖSD listening tasks for one level. Review once, then download MP3s, transcripts, questions and answers together.</span>
        </button>
        <button type="button" className={`hoeren-mode-choice ${workspace === "swahili" ? "is-active" : ""}`}
          aria-pressed={workspace === "swahili"} disabled={!!busy || packBusy} onClick={() => setWorkspace("swahili")}>
          <strong>Swahili</strong>
          <span>Create a Kiswahili conversation or a short two-host podcast.</span>
        </button>
      </section>
      <div hidden={workspace !== "swahili"}>
        <SwahiliConversationStudio ready={ready} remaining={status?.remaining} refreshStatus={reloadStatus} onBusyChange={setPackBusy} />
      </div>
      <div hidden={workspace !== "pack"}>
        <HoerenBatchPanel key={batchProvider} provider={batchProvider} onProviderChange={setBatchProvider} canSelectOsd={Boolean(status?.osdProfiles)} profiles={(batchProvider === "osd" ? status?.osdProfiles : status?.profiles) || {}} ready={ready} initialLevel={level} onBusyChange={setPackBusy} onStatusChange={setStatus} />
      </div>
      <div hidden={workspace !== "grammar"}>
        <GrammarAudioStudio ready={ready} status={status} onStatusChange={setStatus} onBusyChange={setPackBusy} />
      </div>
      <div hidden={workspace !== "single"}>
      <div className="hoeren-columns">
        <section className="hoeren-panel">
          <h2>1. {isOsd ? "Select an ÖSD listening task" : mode === "goethe" ? "Select the Goethe exam Teil" : "Prepare Course Book audio"}</h2>
          <div className="hoeren-input-grid">
            <label>German level<select value={level} disabled={!!busy} onChange={event => {
              const next = event.target.value;
              if (examMode) setLevelAndPart(next, "1");
              else {
                const first = getStudioCourseCatalog(next, courseLessons).find(entry => entry.chapter !== "0");
                chooseCourseLesson(first?.assignmentKey, next);
              }
            }}>{(isOsd ? LEVELS.filter(choice => examProfiles?.[choice]) : LEVELS).map(choice => <option key={choice}>{choice}</option>)}</select></label>
            {examMode ? <label>Hören {examPartLabel}
              <select value={examPart} disabled={!!busy || !examProfiles?.[level]} onChange={event => setLevelAndPart(level, event.target.value)}>
                {Object.entries(examProfiles?.[level] || {}).map(([part, profile]) => <option key={part} value={part}>{profile.examLabel} {part} · {profile.label}</option>)}
              </select>
            </label> : <label>Recording type<select value={type} disabled={!!busy} onChange={event => setTypeAndTemplate(event.target.value)}>
              {Object.entries(TYPE_LABELS).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select></label>}
          </div>
          {selectedProfile ? <div className="hoeren-placeholder">
            <strong>{level} Hören · {selectedProfile.examLabel} {examPart} — {selectedProfile.label}</strong>
            <p>{selectedProfile.structure}</p>
            <p>{questionCount} questions · {selectedProfile.repeats === 1 ? "Listen once" : "Listen twice"} · target ~{selectedProfile.wordTarget} spoken words. Original Falowen practice, not an official {examBrand} recording.</p>
            {isOsd ? <p>Official module: about {selectedProfile.moduleMinutes} minutes. Falowen generates one practice task at a time.{selectedProfile.adaptation ? ` Worksheet adaptation: ${selectedProfile.adaptation}.` : ""} <a href={selectedProfile.sourceUrl} target="_blank" rel="noreferrer">Official ÖSD format</a></p> : null}
            {isOsd ? <button className="hoeren-quiet" type="button" disabled={!!busy || packBusy} onClick={() => { setBatchProvider("osd"); setWorkspace("pack"); }}>Build complete ÖSD level ZIP</button> : null}
            {!isOsd && level === "C1" && examPart === "1" ? <p><strong>Book matching:</strong> 3 original books (Buch 1, Buch 2, Buch 3), 6 statements, one play. Exam reading time: 60 seconds.</p> : null}
          </div> : null}
          {mode === "course" ? <div className="hoeren-course-destination">
            <h3>Choose a Course Book chapter by title</h3>
            <p className="hoeren-hint">All {courseCatalog.length} {level} dictionary lessons are available for generating audio, including chapters not yet in the student publish catalogue. The lesson title and ID guide the AI automatically.</p>
            <label>Search chapter, lesson title or assignment ID
              <input type="search" value={lessonSearch} disabled={!!busy}
                onChange={e => setLessonSearch(e.target.value)}
                placeholder="e.g. B1-10.28, Klimafreundlich leben" />
            </label>
            <label>Dictionary lesson title
              <select value={filteredCatalog.some(item => item.assignmentKey === assignmentKey) ? assignmentKey : ""}
                disabled={!!busy || !courseCatalog.length}
                onChange={e => chooseCourseLesson(e.target.value)}>
                <option value="">Select a lesson by title</option>
                {filteredCatalog.map(item => <option key={item.assignmentKey} value={item.assignmentKey}>{item.label}</option>)}
              </select>
            </label>
            {filteredCatalog.length === 0 ? <p className="hoeren-hint">No matching titles. Clear your search to show the complete dictionary.</p> : null}
            {selectedCourseEntry ? <div className="hoeren-exam-schema">
              <strong>{selectedCourseEntry.assignmentKey} · {selectedCourseEntry.germanTitle}</strong>
              <p>Chapter {selectedCourseEntry.chapter} · {selectedCourseEntry.englishTitle}</p>
              <p>{selectedCourseEntry.publishable && ["A1", "A2", "B1"].includes(level)
                ? "This lesson has a supported student publishing destination."
                : "Available for script, questions and audio export. Direct publishing is not available for this lesson."}</p>
              {selectedCourseEntry.publishRoute ? <p>Course Book location: {selectedCourseEntry.publishRoute}</p> : null}
            </div> : null}
            {courseLessonsError ? <p className="hoeren-hint">Publishing status unavailable: {courseLessonsError}. The full course dictionary remains available for audio creation.</p> : null}
          </div> : <div className="hoeren-exam-schema">
            <strong>Goethe Hören preset is locked</strong>
            <p>{selectedProfile ? `${selectedProfile.questionCount} questions · ${QUESTION_KINDS[selectedProfile.kind]} · play ${selectedProfile.repeats === 1 ? "once" : "twice"}` : "Select an exam Teil to load its rules."}</p>
          </div>}
          <div className="hoeren-input-grid">
            <label>Recording style<input value={selectedProfile?.type || type} readOnly /></label>
            <label>Recording limits<input value={`Long text auto-split · max 36 voice clips · ${status?.remaining.speech ?? "—"} calls left`} readOnly /></label>
          </div>
          {isOsd ? <p className="hoeren-hint">Use A: for the opening and B:, C: or D: for the recording.{selectedProfile?.repeatEachText ? " Separate the five short texts with [PAUSE 8]." : ""}</p> : null}
          <label>{mode === "course" ? "Lesson-aligned audio topic (optional subtopic)" : "Topic for an original exam script"}<input value={topic} disabled={!!busy} maxLength={240} onChange={(event) => { setTopic(event.target.value); clearAudio(); }} placeholder="e.g. Shopping at a supermarket" /></label>
          <button className="hoeren-button" type="button" disabled={!ready || !!busy || topic.trim().length < 4 || !status?.remaining.script || (examMode && !selectedProfile) || (mode === "course" && !selectedCourseEntry)} onClick={generateScript}>{busy === "script" ? "Generating script…" : isOsd ? "Generate ÖSD practice task" : mode === "goethe" ? "Generate complete Goethe task" : "Generate Course Book script + questions"}</button>
          <p className="hoeren-hint">{mode === "course" ? "The selected dictionary chapter, assignment ID and German/English titles are passed to the AI so the recording and questions stay aligned with that course lesson." : "You can also write or paste your own script without spending a script-generation request."}</p>
          <label>Transcript — edit before creating audio
            <textarea rows={13} spellCheck lang="de" value={script} disabled={!!busy} onChange={(event) => { setScript(repairStudioTranscript(event.target.value)); setTeacherApproved(false); setPublished(null); clearAudio(); }} onBlur={() => { if (mode === "goethe") { const cast = assignGoetheSpeakers(repairUnlabelledStudioLines(script)); if (cast !== script) { setScript(cast); setTeacherApproved(false); clearAudio(); } } }} />
          </label>
          <p className="hoeren-hint">Pasted dialogue, numbered announcements and pauses are formatted automatically. Goethe instruction voice A stays separate from task voices B/C/D; casting runs when you finish editing. Long text is divided into speech-safe clips without deleting words.</p>
          <button type="button" className="hoeren-quiet" disabled={!!busy || !script.trim()} onClick={repairTranscript}>Fix transcript formatting · free</button>
           <p className="hoeren-hint"><strong>Transcript format:</strong> Use <code>A:</code> for the exam narrator and <code>B:</code>, <code>C:</code> or <code>D:</code> for task actors. Put <code>[PAUSE 3]</code> on its own line. Each speaker has a distinct voice.</p>
          {!transcript.error && spokenLines.length ? <details className="hoeren-sentence-editor">
            <summary>Edit individual voice segments · reuse unchanged audio</summary>
            <p className="hoeren-hint">Edit any sentence; only its dialogue scene requires a new Google call. Unchanged scenes remain cached across refreshes on this browser. Keep questions aligned with the edited transcript.</p>
            {spokenLines.map((line, index) => <SpeechSegmentEditor key={index} line={line} index={index}
              onSave={updateSpokenSegment} disabled={!!busy} hasAudio={speechScenes.some(scene => scene.turns.some(turn => turn.speaker === line.speaker && turn.text === line.text) && voiceClipCache.current.has(clipKey(scene)))} />)}
          </details> : null}
          {transcript.error ? <p className="hoeren-validation" role="alert">{transcript.error}</p> : <p className="hoeren-hint">{spokenLines.length} spoken lines · {transcript.lines.filter((line) => line.type === "pause").length} custom pauses</p>}
          <fieldset className="hoeren-fieldset">
            <legend>{examMode ? `2. Review ${examBrand} practice questions` : "2. Generate & review Course Book questions"}</legend>
            {mode === "course" ? <label>Question format
              <select value={questionKind} disabled={!!busy} onChange={(event) => {
                setQuestionKind(event.target.value); setQuestions([]); setQuestionScript(""); setTeacherApproved(false); setPublished(null);
              }}>{Object.entries(QUESTION_KINDS).map(([kind, label]) => <option key={kind} value={kind}>{label}</option>)}</select>
            </label> : <div className="hoeren-exam-schema">
              <strong>Preset · {questionCount} questions · {QUESTION_KINDS[questionKind] || OSD_QUESTION_KINDS[questionKind]}</strong>
              <p>The selected {examBrand} {examPartLabel} determines the question type and number automatically. No manual format selection.</p>
            </div>}
            <p className="hoeren-hint">AI creates the script and questions together in one request. Regenerating questions from edited text uses one of Falowen's daily script requests. Review the answer key and evidence before using any activity.</p>
            <button type="button" className="hoeren-quiet" disabled={!ready || !!busy || !status?.remaining.script || script.trim().length < 35} onClick={generateQuestions}>
              {busy === "questions" ? "Creating questions…" : `Generate ${questionCount} questions · one script quota`}
            </button>
            {questions.length ? <>
              {!questionsMatchScript ? <div className="hoeren-validation">
                <p>The transcript changed. Check every question and its evidence, then confirm without spending AI credits.</p>
                <button type="button" className="hoeren-quiet" disabled={!!busy || !!reviewedQuestions.error} onClick={verifyExistingQuestions}>Verify existing questions · free</button>
                {reviewedQuestions.error ? <p>Resolve first: {reviewedQuestions.error}</p> : null}
              </div> : null}
              {questions.map((q, index) => <div className="hoeren-question" key={index}>
                <strong>Question {index + 1}</strong>
                <label>Statement / question
                  <textarea rows={2} value={q.question || ""} disabled={!!busy} onChange={e => updateQuestions(index, { question: e.target.value })} />
                </label>
                {questionKind === "short-answer" ? <label>Reference answer
                  <input maxLength={140} value={q.answer || ""} disabled={!!busy} onChange={e => updateQuestions(index, { answer: e.target.value })} />
                </label> : questionKind === "multi-select" ? <>
                  {Array.from({ length: questionCount === 1 ? 8 : 5 }, (_, optionIndex) => <div key={optionIndex}>
                    <label>Option {optionIndex + 1}<input maxLength={140} disabled={!!busy} value={q.options?.[optionIndex] || ""} onChange={e => {
                      const value = e.target.value;
                      if (questionCount === 1) updateQuestions(index, { options: Array.from({ length: 8 }, (_, n) => n === optionIndex ? value : (q.options?.[n] || "")) });
                      else {
                        setQuestions(existing => existing.map(item => ({ ...item, options: Array.from({ length: 5 }, (_, n) => n === optionIndex ? value : (item.options?.[n] || "")) })));
                        setTeacherApproved(false);
                      }
                    }} /></label>
                    <label className="hoeren-effect-option"><input type="checkbox" disabled={!!busy} checked={q.correctIndices?.includes(optionIndex) || false} onChange={e => {
                      const selected = (q.correctIndices || []).filter(n => n !== optionIndex);
                      updateQuestions(index, { correctIndices: e.target.checked ? [...selected, optionIndex] : selected });
                    }} /> Correct option {optionIndex + 1}</label>
                  </div>)}
                </> : studioQuestionKindAt(questionKind, index) === "richtig-falsch" ? <label>Correct answer
                  <select value={q.answer || ""} disabled={!!busy} onChange={e => updateQuestions(index, { answer: e.target.value })}>
                    <option value="">Choose</option><option>Richtig</option><option>Falsch</option>
                  </select>
                </label> : <>
                  {(q.options || ["", "", ""]).map((option, optionIndex) => <label key={optionIndex}>
                    Option {optionIndex + 1}
                    <input value={option} disabled={!!busy} onChange={e => updateQuestions(index, {
                      options: [0, 1, 2].map(i => i === optionIndex ? e.target.value : (q.options?.[i] || "")),
                    })} />
                  </label>)}
                  <label>Correct option
                    <select value={Number.isInteger(q.correctIndex) ? q.correctIndex : ""} disabled={!!busy}
                      onChange={e => updateQuestions(index, { correctIndex: e.target.value === "" ? null : Number(e.target.value) })}>
                      <option value="">Choose</option><option value="0">Option 1</option><option value="1">Option 2</option><option value="2">Option 3</option>
                    </select>
                  </label>
                </>}
                <label>Exact supporting quote from the spoken script
                  <textarea rows={2} value={q.evidence || ""} disabled={!!busy} onChange={e => updateQuestions(index, { evidence: e.target.value })} />
                </label>
              </div>)}
              {reviewedQuestions.error ? <p className="hoeren-validation" role="alert">{reviewedQuestions.error}</p> : <p className="hoeren-hint">All {questionCount} questions have structurally valid answers and matching supporting quotes. Check their meaning before approving.</p>}
            </> : <p className="hoeren-hint">Your {questionCount} questions and their source quotes will appear here for editing.</p>}
          </fieldset>
        </section>
        <section className="hoeren-panel">
          <h2>2. Audio settings</h2>
          <fieldset className="hoeren-fieldset"><legend>Google voice model</legend>
            <label className="hoeren-choice"><input type="radio" name="engine" checked={engine === "lite"} disabled={!!busy} onChange={() => { setEngine("lite"); clearAudio(); }} /><span><strong>Flash-Lite · Budget</strong><small>Recommended for your first tests</small></span></label>
            <label className="hoeren-choice"><input type="radio" name="engine" checked={engine === "flash"} disabled={!!busy} onChange={() => { setEngine("flash"); clearAudio(); }} /><span><strong>Flash · Higher fidelity</strong><small>More expressive, higher API cost</small></span></label>
          </fieldset>
          <fieldset className="hoeren-fieldset">
            <legend>Speaker voices · explicit gender selection</legend>
            <p className="hoeren-hint">Choose a voice for each speaker label. The choice follows that label through Goethe casting and is sent directly with every audio request.</p>
            {["A", "B", "C", "D"].filter(label => spokenLines.some(line => line.speaker === label)).map(label => <label key={label}>Speaker {label}
              <select value={speakerVoices[label]} disabled={!!busy} onChange={event => { setSpeakerVoices(current => ({ ...current, [label]: event.target.value })); clearAudio(); }}>
                <option value="Kore">Female · Kore</option><option value="Zephyr">Female · Zephyr</option>
                <option value="Puck">Male · Puck</option><option value="Charon">Male · Charon</option>
              </select>
            </label>)}
            <p className="hoeren-hint">Preview the recording before approval; generated voices can occasionally vary.</p>
          </fieldset>
          <div className="hoeren-input-grid">
            <label>Scene spacing (seconds)<input type="number" value={lineGap} step="0.1" min="0" max="5" disabled={!!busy} onChange={(event) => { setLineGap(Number(event.target.value)); clearAudio(true); }} /></label>
            {mode === "course" ? <label>Play the full audio<select value={repeats} disabled={!!busy} onChange={(event) => { setRepeats(Number(event.target.value)); clearAudio(true); }}><option value={1}>Once</option><option value={2}>Twice</option></select></label> : <div className="hoeren-exam-schema"><strong>Exam playback: {repeats === 1 ? "Once" : "Twice"}</strong><p>Chosen automatically for this {examBrand} {examPartLabel}.{isOsd && selectedProfile?.repeatEachText ? " Each short text repeats before the next one." : ""}{isOsd && selectedProfile?.prepSeconds ? ` ${selectedProfile.prepSeconds} seconds of preparation time follow the opening instructions.` : ""}</p></div>}
          </div>
          {repeats === 2 ? <label>Silence before second playback (seconds)<input type="number" min="0" max="30" step="1" value={repeatGap} disabled={!!busy} onChange={(event) => { setRepeatGap(Number(event.target.value)); clearAudio(true); }} /></label> : null}
          <p className="hoeren-hint">Repeats and pauses are added locally after synthesis. Playing the recording twice does not double the Google API charge. {selectedProfile ? `The selected exam format normally plays ${selectedProfile.repeats === 1 ? "once" : "twice"}.` : ""}</p>
          <fieldset className="hoeren-fieldset hoeren-atmosphere">
            <legend>Sound effects &amp; atmosphere · no extra AI credits</legend>
            <label>Recording environment
              <select value={sceneOverride ?? "auto"} disabled={!!busy} onChange={(event) => { setSceneOverride(event.target.value === "auto" ? null : event.target.value); clearAudio(true); }}>
                <option value="auto">Auto · {SCENES[suggestedScene]}</option>
                {Object.entries(SCENES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <p className="hoeren-hint">Auto selects a suitable setting. Mixed locations and interviews remain clean instead of placing one ambience under unrelated tasks. Manual override is available.</p>
             {scene !== "none" ? <>
              <label className="hoeren-effect-option"><input type="checkbox" checked={useAtmosphere} disabled={!!busy} onChange={(event) => { setUseAtmosphere(event.target.checked); clearAudio(true); }} /> Ambient background</label>
              <label className="hoeren-effect-option"><input type="checkbox" checked={openingBell} disabled={!!busy} onChange={(event) => { setOpeningBell(event.target.checked); clearAudio(true); }} /> {scene === "station" ? "Station announcement bell" : "Short opening chime"}</label>
              {scene === "station" ? <label className="hoeren-effect-option"><input type="checkbox" checked={endingSound} disabled={!!busy} onChange={(event) => { setEndingSound(event.target.checked); clearAudio(true); }} /> Gentle departing-train cue</label> : null}
              <label>Effects volume: {soundVolume}%
                <input type="range" min="0" max="35" step="1" value={soundVolume} disabled={!!busy} onChange={(event) => { setSoundVolume(Number(event.target.value)); clearAudio(true); }} />
              </label>
              <label>Optional real-life ambience (MP3/WAV, up to 15 MB)
                <input type="file" accept="audio/mpeg,audio/mp3,audio/wav,audio/mp4,audio/ogg,.mp3,.wav,.m4a,.ogg" disabled={!!busy} onChange={(event) => { setAtmosphereFile(event.target.files?.[0] || null); clearAudio(true); }} />
              </label>
              {atmosphereFile ? <button className="hoeren-quiet" type="button" disabled={!!busy} onClick={() => { setAtmosphereFile(null); clearAudio(true); }}>Remove background recording ({atmosphereFile.name})</button> : null}
              <p className="hoeren-hint">Built-in sounds are simple, locally generated ambience. For a truly realistic station, upload a sound you recorded or have permission to reuse. Atmosphere is mixed quietly beneath the voices, and your uploaded sound stays in your browser.</p>
            </> : null}
          </fieldset>
          <div className="hoeren-quality" role="status">
            <h3>{examMode ? "Pre-audio exam quality check" : "Pre-audio checks"}</h3>
            <p>{draftAudit.wordCount} spoken words · {spokenLines.length} voice segments · {draftAudit.pauseCount} pauses</p>
            {draftAudit.errors.map((issue, i) => <p key={`error-${i}`} className="hoeren-validation">Fix: {issue}</p>)}
            {draftAudit.warnings.map((issue, i) => <p key={`warn-${i}`} className="hoeren-hint">Review: {issue}</p>)}
            {!draftAudit.errors.length ? <p className="hoeren-hint">Structure checks passed. Correct answers and pronunciation still need a teacher review.</p> : null}
          </div>
          <div className="hoeren-exam-schema">
            <strong>Audio cost preview</strong>
            <p>{cacheReady ? `${cachedVoiceCount} of ${speechScenes.length} scenes saved · ${clipsToGenerate} new Google call(s) needed` : "Checking saved scenes…"} · {status?.remaining.speech ?? "—"} Falowen calls left. {spokenLines.length} spoken turns become {speechScenes.length} scenes; pauses remain intact.</p>
          </div>
          <div className="hoeren-divider" />
          {generatedClips?.length && !audioBlob ? <button type="button" className="hoeren-button" disabled={!!busy} onClick={remixWithoutGoogle}>Remix existing recording · no Gemini credits</button> : null}
          <button type="button" className="hoeren-button" disabled={!ready || !!busy || !cacheReady || !draftAudit.readyForVoice || clipsToGenerate > (status?.remaining.speech ?? 0)} onClick={generateAudio}>
            {busy === "audio" ? "Preparing German audio…" : clipsToGenerate ? `Generate ${clipsToGenerate} missing scene(s)` : "Assemble saved scenes · no Gemini credits"}
          </button>
          {progress ? <p role="status" aria-live="polite">{progress}</p> : null}
          {!transcript.error && spokenLines.length > 36 ? <p className="hoeren-validation">Maximum 36 spoken lines per recording, to prevent accidental high-cost requests.</p> : null}
          <p className="hoeren-hint">Two-speaker dialogues use one Google request per scene. Voice gender and voice choice are explicit per speaker; preview every recording before approval because generated voices can occasionally drift. Exact pauses, repeats and ambience are mixed locally.</p>
          {audioBlob ? <div className="hoeren-output">
            <h3>3. Preview and download</h3>
            <audio controls preload="metadata" src={audioUrl} aria-label="Preview generated Hören recording" />
            <p>{(audioBlob.size / 1_000_000).toFixed(1)} MB · WAV · 24 kHz</p>
            <div className="hoeren-downloads">
              {questions.length > 0 && !questionsMatchScript ? <p className="hoeren-validation" role="status">Answer-key download is locked because the transcript has changed. Review the questions and click “Verify existing questions · free” to unlock it. Audio downloads remain available.</p> : null}
              {questions.length && !reviewedQuestions.error && questionsMatchScript ? <button type="button" className="hoeren-quiet" onClick={() => downloadFile(JSON.stringify({ mode, level, examPart, title: topic, kind: questionKind, questions: reviewedQuestions.data }, null, 2), `${filename}-questions-key.json`, "application/json")}>Download questions &amp; answer key</button> : null}
              <button type="button" className="hoeren-button" disabled={!!busy} onClick={downloadMp3}>{busy === "mp3" ? "Converting to MP3…" : "Download MP3"}</button>
              <button type="button" className="hoeren-quiet" disabled={!!busy} onClick={() => downloadFile(audioBlob, `${filename}.wav`, "audio/wav")}>Download WAV</button>
              <button type="button" className="hoeren-quiet" onClick={() => downloadFile(script, `${filename}.txt`, "text/plain;charset=utf-8")}>Download transcript</button>
            </div>
          </div> : <div className="hoeren-placeholder">Your approved recording will appear here for playback and download.</div>}
        </section>
      </div>
      {mode === "course" ? <section className="hoeren-panel">
        <h2>4. Teacher approval &amp; publish to Course Book</h2>
        {!["A1", "A2", "B1"].includes(level) ? <p className="hoeren-hint">This Course Book level can export audio, but direct publishing is currently supported only for A1–B1 activities.</p> : null}
        <p className="hoeren-hint">Publish only after listening to the final MP3 and checking all answers. Course Book publishing currently supports five-question A1–B1 activities; higher-level or longer exam Teils can be downloaded but not yet published. This does not overwrite existing tutor assignments.</p>
        <label className="hoeren-effect-option">
          <input type="checkbox" checked={teacherApproved} disabled={!!busy || !audioBlob || !!reviewedQuestions.error || !questionsMatchScript}
            onChange={e => setTeacherApproved(e.target.checked)} />
          I listened to the recording and checked the five Course Book questions, correct answers and supporting quotes.
        </label>
        <button type="button" className="hoeren-button" disabled={!canPublish} onClick={publishToCourseBook}>
          {busy === "publish" ? "Publishing to Falowen…" : "Publish approved MP3 + 5 questions"}
        </button>
        {published ? <div className="hoeren-output" role="status">Published to {published.assignmentKey} · Day {published.day} · Revision {published.revision.slice(0, 8)}. The student practice will appear in the Course Book.</div> : null}
        <p className="hoeren-hint">No Google generation occurs during publishing. Cloudflare R2 and Firebase may charge their normal storage or request costs.</p>
      </section> : <section className="hoeren-panel">
        <h2>4. Download Goethe exam materials</h2>
        <p className="hoeren-hint">This Goethe exam builder prepares downloadable audio, transcript and question key. Direct Exams Room publication is not yet supported for these preset formats. Nothing is uploaded automatically.</p>
        <p className="hoeren-hint">For all Teile in one download, choose Complete level ZIP above. Verify the correct answers and recording quality before exporting.</p>
      </section>}
      </div>
      <p className="hoeren-footer">Practice recordings are original teaching materials and not official Goethe-Institut exam audio. Listen and check all numbers, names and pronunciation before use.</p>
    </div>
  );
}
