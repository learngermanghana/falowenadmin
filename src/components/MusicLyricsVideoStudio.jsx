import { detectPulse } from "../utils/musicPulse.js";
import MusicPerformanceEditor from "./MusicPerformanceEditor.jsx";
import { animationBackgroundIds, loadAnimationBackgrounds, configuredAnimationAssetBase } from "../utils/musicAnimationBackgrounds.js";
import { validateLipSyncPack, recordingSha256 } from "../utils/musicLipSync.js";
import { musicClipRange, parseLearningWords, musicVideoChecks, MUSIC_PRODUCTION_PRESETS, musicVideoQuality, subtitleSrt, verifyRecordedVideo } from "../utils/musicVideoProduction.js";
import { friendSongKey } from "../utils/musicFriendGrammar.js";
import { STORY_SCENES, STORY_CHARACTERS, STORY_ACTIONS, musicLead, musicPartner, buildStoryPlan } from "../utils/musicStoryAnimation.js";
import { SWAHILI_MUSIC_TRACKS } from "../data/swahiliMusicTracks.js";
import fixWebmDuration from "fix-webm-duration";
import SongTimingEditor from "./SongTimingEditor.jsx";
import { savePublishedMusicTiming, loadPublishedLipSync } from "../services/musicStudioService.js";
import { A1_DAY5_FINAL_RECORDING } from "../data/a1Day5FinalRecording.js";
import { A1_DAY6_FINAL_RECORDING } from "../data/a1Day6FinalRecording.js";
import { A1_DAY7_FINAL_RECORDING } from "../data/a1Day7FinalRecording.js";
import { A1_DAY8_FINAL_RECORDING } from "../data/a1Day8FinalRecording.js";
import { A1_DAY10_FINAL_RECORDING } from "../data/a1Day10FinalRecording.js";
import { A1_DAY17_FINAL_RECORDING } from "../data/a1Day17FinalRecording.js";
import { A1_DAY18_FINAL_RECORDING } from "../data/a1Day18FinalRecording.js";
import { recordingTimingDrafts } from "../data/recordingTimingDrafts.js";
import { A1_DAY22_FINAL_RECORDING } from "../data/a1Day22FinalRecording.js";
import { A2_DAY21_FINAL_RECORDING } from "../data/a2Day21FinalRecording.js";
import { A2_DAY22_FINAL_RECORDING } from "../data/a2Day22FinalRecording.js";
import { getReusableSongDraft } from "../data/reusableMusicSongbook.js";
import { matchingMusicEnglishDraft } from "../utils/musicEnglishDrafts.js";
import { readSongCues, validateLyricCues } from "../utils/songLyrics.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { videoLyricLines, lyricScenes, findLyricScene, videoRecorderFormat, drawMusicVideoFrame, isRealMp4Blob, timedLyricsPack, verifiedPublishedVideoTiming, musicVideoSocialCopy, resolveMusicVideoGenre, MUSIC_VIDEO_GENRE_SUGGESTIONS, videoEnglishLines, publishedVideoEnglish, musicVideoAudioUrl, VIDEO_EXPORT_PRESETS } from "../utils/musicLyricsVideo.js";

const recordingReferences=[A1_DAY5_FINAL_RECORDING,A1_DAY6_FINAL_RECORDING,A1_DAY7_FINAL_RECORDING,...(A1_DAY8_FINAL_RECORDING.cueStarts.length ? [A1_DAY8_FINAL_RECORDING] : []),A1_DAY10_FINAL_RECORDING,A1_DAY17_FINAL_RECORDING,...(A1_DAY18_FINAL_RECORDING.cueStarts.length ? [A1_DAY18_FINAL_RECORDING] : []),...recordingTimingDrafts,A1_DAY22_FINAL_RECORDING,A2_DAY21_FINAL_RECORDING,A2_DAY22_FINAL_RECORDING];
const frameStyle = {width:"min(100%,440px)",borderRadius:14,background:"#102f34",boxShadow:"0 6px 20px #102f3426"};
const fieldStyle = {width:"100%",maxWidth:520,padding:"8px",borderRadius:8,border:"1px solid #cbd5e1",boxSizing:"border-box"};
function StoryThumbnail({options, time}) {
  const canvas = useRef(null);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (context) drawMusicVideoFrame(context, {...options, time, skipStoryTransition:true});
  }, [options, time]);
  return <canvas ref={canvas} width={240} height={135} aria-hidden="true" style={{display:"block",width:120,height:67.5,borderRadius:4}} />;
}
function saveBlob(blob, name) {
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");a.href=url;a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),5000);
}
// Check actual local decoding before telling the owner a recorded file is playable.
async function canReadVideoBlob(blob, expected) {
  if (!blob || blob.size < 1000) return {ok:false,error:"Video file is empty."};
  const url=URL.createObjectURL(blob);
  const video=document.createElement("video");
  return new Promise(resolve=>{
    let finished=false;
    const timer=window.setTimeout(()=>finish({ok:false,error:"Video preview timed out."}),12000);
    function finish(ok) {
      if(finished)return;
      finished=true;
      window.clearTimeout(timer);
      video.onloadeddata=null;
      video.onerror=null;
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
      resolve(ok);
    }
    video.muted=true;
    video.preload="auto";
    video.onloadeddata=()=>finish(verifyRecordedVideo({width:video.videoWidth,height:video.videoHeight,duration:video.duration},expected));
    video.onerror=()=>finish({ok:false,error:"Video could not be decoded."});
    video.src=url;
    video.load();
  });
}
function nameSlug(value) {
  return String(value||"song").normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"song";
}
function audioFilenameObjectKey(text) {
  const key=String(text||"").trim();
  if (/^swahili\/music\/(A1|A2|B1|B2|C1|C2)\/day-(0[1-9]|1[0-9]|2[0-8])\/[^/]{1,150}\.mp3(?:\.mpeg)?$/.test(key)) return key;
  return /^music\/(a1|a2|b1|b2|c1|c2)\/day-(0[1-9]|1[0-9]|2[0-8])\/[^/]{1,150}\.mp3$/i.test(key) ? key : "";
}
// Never mix German and Swahili catalogs or manual R2 sidecars in the same editor.
export function isMusicKeyForLanguage(key, language) {
  const normalized = audioFilenameObjectKey(key);
  if (!normalized) return false;
  if (language === "swahili") return normalized.startsWith("swahili/music/");
  if (language === "german") return /^music\/(a1|a2|b1|b2|c1|c2)\/day-/i.test(normalized);
  return false;
}
export default function MusicLyricsVideoStudio({ generated = null, lyrics = "", title = "Falowen Music", level = "", day = "", onOverwriteLyrics = null, savingLyrics = false, loadingLyrics = false, lyricsSaveNotice = "", assignmentKey = "", active = true, swahili = false }) {
  const lyricLanguage = swahili ? "Swahili" : "German";
  const assignedLanguage = swahili ? "swahili" : "german";
  const allowedMusicKey = key => isMusicKeyForLanguage(key, assignedLanguage);
  const [file,setFile] = useState(null);
  const [tracks,setTracks] = useState([]);
  const [publishedTrack,setPublishedTrack] = useState(null);
  const [loadingTracks,setLoadingTracks] = useState(false);
  const [catalogError,setCatalogError] = useState("");
  const [catalogLoaded,setCatalogLoaded] = useState(false);
  const [catalogRequested,setCatalogRequested] = useState(false);
  const [timingStatus,setTimingStatus] = useState("");
  const [fileUrl,setFileUrl] = useState("");
  const [lyricText,setLyricText] = useState(lyrics || "");
  const [englishText,setEnglishText] = useState("");
  const [publishedMetadata,setPublishedMetadata] = useState(null);
  const [showEnglish,setShowEnglish] = useState(true);
  const [motion,setMotion] = useState("story");
  const [catalogLevel,setCatalogLevel]=useState("");
  const [lipSync,setLipSync]=useState(null);
  const [lipNotice,setLipNotice]=useState("");
  const [lipBusy,setLipBusy]=useState(false);
  const lipRequest=useRef(0);
  const lipHashCache=useRef(null);
  const [quality,setQuality]=useState("standard");
  const [branding,setBranding]=useState(false);
  const exportLock=useRef(false);
  const [clipStart,setClipStart]=useState(0);
  const [clipLength,setClipLength]=useState(0);
  const [learningMode,setLearningMode]=useState(false);
  const [learningText,setLearningText]=useState("");
  const learningWords=useMemo(()=>learningMode?parseLearningWords(learningText):[],[learningMode,learningText]);
  const [storyEdits,setStoryEdits]=useState(()=>{try{return JSON.parse(localStorage.getItem("falowen-story-projects-v1")||"{}")||{};}catch{return {};}});
  const [storySaveError,setStorySaveError]=useState(false);
  useEffect(()=>{try{localStorage.setItem("falowen-story-projects-v1",JSON.stringify(storyEdits));setStorySaveError(false);}catch{setStorySaveError(true);}},[storyEdits]);
  const [visualizer,setVisualizer] = useState(true);
  const [duration,setDuration] = useState(0);
  const clip=musicClipRange(duration,clipStart,clipLength);
  const [starts,setStarts] = useState([]);
  const [cues,setCues] = useState([]);
  const [error,setError] = useState("");
  const [message,setMessage] = useState("");
  const [exporting,setExporting] = useState(false);
  const [progress,setProgress] = useState(0);
  const [objectKey,setObjectKey] = useState("");
  const [postingTitle,setPostingTitle] = useState("");
  const [postingDescription,setPostingDescription] = useState("");
  const [postingGenreOverride,setPostingGenreOverride] = useState(null);
  const [copyNotice,setCopyNotice] = useState("");
  const [timingReview,setTimingReview] = useState(false);
  const [recordingFingerprint,setRecordingFingerprint] = useState("");
  const [allowWebm,setAllowWebm] = useState(false);
  const [videoPresetId,setVideoPresetId] = useState("youtube");
  const [savingTiming,setSavingTiming] = useState(false);
  const videoPreset=musicVideoQuality(VIDEO_EXPORT_PRESETS[videoPresetId],quality);
  function applyProductionPreset(key){const p=MUSIC_PRODUCTION_PRESETS[key];if(!p)return;setMotion(p.motion);setVideoPresetId(p.aspect);setShowEnglish(p.english);setLearningMode(p.learning);setClipLength(p.clip);setClipStart(0);setBranding(p.branding);setVisualiserSafe();}
  function setVisualiserSafe(){setVisualizer(true);}
  const [exportedVideo,setExportedVideo] = useState(null);
  const exportedUrlRef=useRef(null);
  const [coverImage,setCoverImage]=useState(null);
  const [coverNotice,setCoverNotice]=useState('');
  const [customCover,setCustomCover]=useState('');
  const canvasRef=useRef(null), audioRef=useRef(null), cancelRef=useRef(null);
  const previousEditorLyrics=useRef(lyrics), currentLyricText=useRef(lyrics || "");
  const activeUrl=fileUrl || publishedTrack?.audioUrl || generated?.url || "";
  const lipSource=JSON.stringify([activeUrl,publishedTrack?.objectKey||""]);
  const [pulseSync,setPulseSync]=useState(true);
  const [analysis,setAnalysis]=useState(null);
  const pulseGrid=pulseSync && analysis?.source===lipSource ? analysis.grid : null;
  const analysisRequest=useRef(null);
  useEffect(()=>{
    setAnalysis(null);
    return ()=>analysisRequest.current?.abort();
  },[lipSource]);
  async function analyzeRhythm(){
    const controller=new AbortController();
    analysisRequest.current=controller;
    setAnalysis({source:lipSource,busy:true});
    try{
      const response=await fetch(musicVideoAudioUrl(activeUrl,publishedTrack),{
        signal:AbortSignal.any([controller.signal,AbortSignal.timeout(45000)])
      });
      if(!response.ok)throw Error();
      const bytes=await response.arrayBuffer();
      if(bytes.byteLength>40000000)throw Error();
      const decoder=new OfflineAudioContext(2,1,22050);
      const grid=detectPulse(await decoder.decodeAudioData(bytes));
      if(!controller.signal.aborted)setAnalysis({source:lipSource,grid});
    }catch{
      if(!controller.signal.aborted)setAnalysis({source:lipSource,failed:true});
    }
  }
  const lipSyncCues=lipSync?.source===lipSource ? lipSync.pack.mouthCues : [];
  useEffect(()=>{lipRequest.current++;lipHashCache.current=null;setLipSync(null);setLipNotice("");setLipBusy(false);if(activeUrl)loadLipSync(null);return()=>{lipRequest.current++;};},[lipSource,file]);
  async function downloadLipSyncRecording(){
    if(!activeUrl||lipBusy||exporting)return;
    const request=++lipRequest.current;
    setLipBusy(true);setLipNotice("");
    try{
      const bytes=file?await file.arrayBuffer():await (async()=>{
        const response=await fetch(musicVideoAudioUrl(activeUrl,publishedTrack),{signal:AbortSignal.timeout(45000)});
        if(!response.ok)throw Error("Could not download this recording.");
        if(Number(response.headers.get("content-length"))>40_000_000)throw Error("Recording exceeds 40 MB.");
        return response.arrayBuffer();
      })();
      if(bytes.byteLength>40_000_000)throw Error("Recording exceeds 40 MB.");
      const hash=await recordingSha256(bytes);
      if(request!==lipRequest.current)return;
      lipHashCache.current={source:lipSource,hash};
      saveBlob(new Blob([bytes],{type:file?.type||"audio/mpeg"}),"falowen-recording.mp3");
      setLipNotice("Exact recording downloaded. Generate a draft locally, then import its JSON. SHA-256: "+hash);
    }catch(cause){if(request===lipRequest.current)setLipNotice(cause.message||"Recording download failed.");}
    finally{if(request===lipRequest.current)setLipBusy(false);}
  }
  async function loadLipSync(importFile){
    const request=++lipRequest.current;
    setLipBusy(true);setLipNotice("");
    try{
      if(!activeUrl)throw Error("Select the recording first.");
      if(importFile && importFile.size>3000000)throw Error("Lip-sync file is too large.");
      const bytes=lipHashCache.current?.source===lipSource ? null : file?await file.arrayBuffer():await (async()=>{
        const response=await fetch(musicVideoAudioUrl(activeUrl,publishedTrack),{signal:AbortSignal.timeout(45000)});
        if(!response.ok)throw Error("Could not verify the selected MP3.");
        return response.arrayBuffer();
      })();
      const hash=bytes ? await recordingSha256(bytes) : lipHashCache.current.hash;
      if(request!==lipRequest.current)return;
      lipHashCache.current={source:lipSource,hash};
      const key="falowen-lip-sync:"+hash;
      let data;
      if(importFile)data=JSON.parse(await importFile.text());
      else {
        try{data=JSON.parse(localStorage.getItem(key)||"null");}catch{}
        if(!data && !file && publishedTrack?.objectKey && allowedMusicKey(publishedTrack.objectKey))
          data=await loadPublishedLipSync(publishedTrack.objectKey);
      }
      if(request!==lipRequest.current)return;
      if(!data){setLipNotice("No matching lip-sync available. Import a lip-sync JSON.");return;}
      const pack=validateLipSyncPack(data,hash,duration);
      setLipSync({source:lipSource,pack});
      let cached=true;try{localStorage.setItem(key,JSON.stringify(pack));}catch{cached=false;}
      setLipNotice("Draft lip-sync — review required. "+pack.mouthCues.length+" mouth cues loaded. "+(cached?"Cached locally.":"Local cache unavailable; export a backup.")+" Review the singing before publishing.");
    }catch(cause){if(request===lipRequest.current)setLipNotice(/different recording/i.test(cause.message)?"Recording mismatch. Lip-sync was not loaded.":cause.message||"Lip-sync import failed.");}
    finally{if(request===lipRequest.current)setLipBusy(false);}
  }
  useEffect(()=>{
    if(!duration || !lipSync || lipSync.source!==lipSource)return;
    try{validateLipSyncPack(lipSync.pack,lipSync.pack.recordingSha256,duration);}
    catch{setLipSync(null);setLipNotice("Recording mismatch or lip-sync extends beyond this recording.");}
  },[duration,lipSync,lipSource]);
  const videoTitle=publishedTrack?.title || title;
  const storyTopic=publishedTrack?.topic || "";
  const storyIdentity=JSON.stringify([publishedTrack?.objectKey||assignmentKey,videoTitle,lyricText]);
  const storyProject=storyEdits[storyIdentity] || {};
  const storyOverrides=storyProject.overrides || {};
  const storyCharacter=storyProject.character || musicLead(videoTitle,swahili?"sw":"de");
  const cameraOverrides=storyProject.cameras || {};
  const actionOverrides=storyProject.actions || {};
  const subtitleMode=storyProject.subtitleMode || "active";
  const [performanceFile, setPerformanceFile] = useState(null);
  useEffect(() => {
    if (!file || !globalThis.crypto?.subtle) return;
    let cancelled = false;
    file.arrayBuffer().then(bytes => crypto.subtle.digest("SHA-256", bytes)).then(digest => {
      if (!cancelled) {
        const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
        setPerformanceFile({ file, hash });
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [file]);
  const performanceKey = file ? (performanceFile?.file === file ? performanceFile.hash : "")
    : publishedTrack?.objectKey || activeUrl;
  const performanceSettings = { automatic: true, ...storyProject.performances?.[performanceKey] };
  const manualTempo=Number.isFinite(performanceSettings.bpm) && performanceSettings.bpm>=40 && performanceSettings.bpm<=240;
  function updatePerformance(patch) {
    setStoryEdits(old => {
      const project = old[storyIdentity] || {};
      const performances = project.performances || {};
      return {...old, [storyIdentity]: {...project,
        performances: {...performances, [performanceKey]: {...performances[performanceKey], ...patch}}}};
    });
  }
  useEffect(()=>{
    let cancelled=false;
    setCoverImage(null);setCoverNotice('');
    (async()=>{
      let source=customCover;
      if(!source){
        try {
          const response=await fetch('https://music.falowen.app/music/covers/artwork-map.json');
          if(!response.ok)throw Error('Artwork unavailable');
          const map=await response.json();
          const name=map.byObjectKey?.[publishedTrack?.objectKey] || map.default || 'music';
          if(!/^[a-z-]+$/.test(name))throw Error('Invalid artwork');
          source='https://music.falowen.app/music/covers/photos/'+name+'.jpg';
        }catch{if(!cancelled)setCoverNotice('Using the Falowen gradient. Choose artwork below to add a background.');return;}
      }
      const image=new Image();image.crossOrigin='anonymous';
      image.onload=()=>{if(!cancelled)setCoverImage(image);};
      image.onerror=()=>{if(!cancelled)setCoverNotice('Artwork could not load safely for export. Choose a local image or use the gradient.');};
      image.src=source;
    })();
    return()=>{cancelled=true;};
  },[publishedTrack?.objectKey,customCover]);
  useEffect(()=>()=>{if(customCover)URL.revokeObjectURL(customCover);},[customCover]);

  const videoLevel=publishedTrack?.level || level;
  const videoDay=publishedTrack?.day ?? day;
  const draftGenre=getReusableSongDraft(publishedTrack?.assignmentKey || assignmentKey)?.genre || "";
  // The creator confirmed this song's palm-wine/Afrobeat arrangement.
  // Every other track uses published recording metadata, then the saved draft.
  const titleGenre=resolveMusicVideoGenre({title:videoTitle});
  const defaultPostingGenre=titleGenre || publishedTrack?.genre || draftGenre || "";
  const selectedPostingGenre=postingGenreOverride === null ? defaultPostingGenre : postingGenreOverride;
  useEffect(()=>{setPostingGenreOverride(null);},[videoTitle,publishedTrack?.objectKey]);

  const englishStorageKey="falowen-video-english:"+(publishedTrack?.objectKey || assignmentKey || videoLevel+"-"+videoDay+"-"+videoTitle);
  useEffect(()=>{
    // Exact lyric matching prevents a different recording's English from surviving a song change.
    let saved=null;
    try{saved=JSON.parse(localStorage.getItem(englishStorageKey)||"null");}catch{}
    const approved = publishedVideoEnglish(publishedMetadata,publishedTrack?.objectKey,lyricText);
    const songbook = matchingMusicEnglishDraft(assignmentKey,lyricText);
    setEnglishText(saved?.lyrics===lyricText && typeof saved?.english==="string"
      ? saved.english : (approved || songbook?.text || ""));
  },[englishStorageKey,lyricText,publishedMetadata,publishedTrack?.objectKey,assignmentKey]);
  const postingDefaults=useMemo(()=>musicVideoSocialCopy({
    title:videoTitle,level:videoLevel,day:videoDay,genre:selectedPostingGenre,
    topic:publishedTrack?.topic || "", language:lyricLanguage,
  }),[videoTitle,videoLevel,videoDay,selectedPostingGenre,publishedTrack?.topic,lyricLanguage]);
  useEffect(()=>{
    // A new recording or deliberate genre edit regenerates the suggested copy.
    // Typing in the title/description itself never replaces a manual wording edit.
    setPostingTitle(postingDefaults.title);
    setPostingDescription(postingDefaults.description);
    setCopyNotice("");
  },[postingDefaults]);
  async function copyPostingText(value,what) {
    try {
      if(!value.trim() || !navigator.clipboard?.writeText) throw Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      setCopyNotice(what+" copied. Paste it when uploading your video.");
    } catch {
      setCopyNotice("Copy was blocked by your browser. Select the text above and copy it manually.");
    }
  }
  useEffect(()=>{
    const editorChanged=lyrics !== previousEditorLyrics.current;
    previousEditorLyrics.current=lyrics;
    // Published recordings have their own recorded lyrics, not necessarily the songbook draft.
    if (publishedTrack?.objectKey) return;
    const next=editorChanged ? lyrics || "" : generated?.lyrics || lyrics || "";
    // Saving the same text from this video editor must not clear hand-marked timing.
    if (next !== currentLyricText.current) {
      currentLyricText.current=next;
      setLyricText(next);
      setStarts([]);
    }
  },[lyrics,generated?.url,generated?.lyrics,publishedTrack?.objectKey]);

  // Record-specific provisional timing is never applied to a different MP3 take.
  useEffect(()=>{
    const reference=recordingReferences.find(x=>x.assignmentKey===assignmentKey);
    if(!file||!reference)return undefined;
    let cancelled=false;
    async function loadRecordedTiming(){
      try{
        if(!window.crypto?.subtle)return;
        const digest=await window.crypto.subtle.digest("SHA-256",await file.arrayBuffer());
        if(cancelled)return;
        const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
        if(hash!==reference.sha256)return;
        const recordedLyrics=reference.lyrics || getReusableSongDraft(reference.assignmentKey)?.lyrics || "";
        const recordedLines=videoLyricLines(recordedLyrics);
        if(recordedLines.length!==reference.cueStarts.length)throw Error("Recorded lyrics and draft timestamp counts do not match.");
        const estimated=recordedLines.map((text,i)=>({text,start:reference.cueStarts[i]}));
        const key="falowen-video-timing:"+assignmentKey;
        let reviewed=false,selected=estimated;
        try{
          const stored=JSON.parse(localStorage.getItem(key)||"null");
          const checked=validateLyricCues(stored?.cues,recordedLines);
          reviewed=stored?.recordingHash===hash && stored?.reviewed===true &&
            stored?.lyrics===recordedLyrics && checked.length===recordedLines.length;
          if(stored?.recordingHash===hash && stored?.lyrics===recordedLyrics && checked.length)selected=checked;
          else localStorage.setItem(key,JSON.stringify({lyrics:recordedLyrics,cues:estimated,recordingHash:hash,reviewed:false}));
        }catch{}
        if(cancelled)return;
        setRecordingFingerprint(hash);
        setObjectKey(reference.objectKey||"");
        currentLyricText.current=recordedLyrics;
        setLyricText(recordedLyrics);
        setCues(selected);
        setStarts([]);
        setTimingReview(!reviewed);
        setTimingStatus(reviewed?"local":"estimated");
        setMessage(reviewed
          ?"Previously reviewed timings restored for this exact MP3."
          :"Draft timing loaded for this exact MP3. Listen to all lyric lines, correct their starts and confirm before publishing shared timing.");
      }catch(cause){if(!cancelled)setError(cause.message||"Could not load the recording timing.");}
    }
    loadRecordedTiming();
    return ()=>{cancelled=true;};
  },[file,assignmentKey]);
  useEffect(()=>{
    if(!file){setFileUrl("");return undefined;}
    const url=URL.createObjectURL(file);setFileUrl(url);
    return ()=>URL.revokeObjectURL(url);
  },[file]);
  const lines=useMemo(()=>videoLyricLines(lyricText),[lyricText]);
  const completeCues=lines.length>0 && validateLyricCues(cues,lines).length===lines.length;
  const englishLines=useMemo(()=>videoEnglishLines(englishText,lines),[englishText,lines]);
  const scenes=useMemo(()=>lyricScenes(lyricText,duration,
    completeCues ? cues.filter((_,i)=>i%3===0).map(c=>c.start) : starts,
    completeCues ? cues : [], showEnglish ? englishLines : []),
    [lyricText,duration,starts,cues,completeCues,showEnglish,englishLines]);
  const storyPlan=useMemo(()=>buildStoryPlan(scenes,{title:videoTitle,topic:storyTopic,overrides:storyOverrides,actions:actionOverrides,objectKey}),[scenes,videoTitle,storyTopic,objectKey,storyEdits,storyIdentity,learningWords,clipStart,clipLength,quality,branding,lipSync]);
  const storyAssetIds=animationBackgroundIds(storyPlan).join(",");
  const storyMode=["story","singer","story-singing","story-only"].includes(motion);
  const [backgrounds,setBackgrounds]=useState({});
  const [storyboardOpen,setStoryboardOpen]=useState(false);
  const [backgroundStatus,setBackgroundStatus]=useState("");
  useEffect(()=>{
    if(!active||!storyMode)return;
    let live=true;
    setBackgroundStatus("Loading reusable scene artwork…");
    loadAnimationBackgrounds(storyAssetIds.split(","),configuredAnimationAssetBase).then(images=>{
      if(live){setBackgrounds(images);setBackgroundStatus(Object.keys(images).length?"Reusable illustrated backgrounds ready.":"Using built-in scene fallback.");}
    });
    return()=>{live=false;};
  },[active,storyMode,storyAssetIds]);
  const timingKey="falowen-video-timing:"+(publishedTrack?.objectKey || assignmentKey || objectKey || "custom");
  useEffect(()=>{
    // The published recording's verified timings are hydrated separately below.
    if (publishedTrack?.objectKey || (file && recordingFingerprint)) return;
    try {
      const saved=JSON.parse(localStorage.getItem(timingKey)||"null");
      setCues(saved?.lyrics===lyricText ? validateLyricCues(saved.cues,lines) : []);
    } catch { setCues([]); }
  },[timingKey,lyricText,lines,publishedTrack?.objectKey,file,recordingFingerprint]);
  function selectPublishedTrack(track) {
    if (track?.objectKey === publishedTrack?.objectKey) return;
    setPublishedTrack(track);
    setFile(null);
    setDuration(0);
    setStarts([]);
    setCues([]);
    setTimingReview(false);
    setRecordingFingerprint("");
    setObjectKey(track?.objectKey || "");
    setError("");
  }
  useEffect(()=>{
    if (!active || catalogRequested) return;
    if (swahili) {
      const track = SWAHILI_MUSIC_TRACKS.find(row => row.level === level && row.day === Number(day));
      if (track) selectPublishedTrack(track);
    }
    setCatalogRequested(true);
    loadTracks();
  },[active,catalogRequested,swahili,level,day]);
  useEffect(()=>{
    const key=publishedTrack?.objectKey;
    setPublishedMetadata(null);
    if (!key) {setTimingStatus("");return undefined;}
    const controller=new AbortController();
    setTimingStatus("loading");
    setError("");
    setStarts([]);
    setCues([]);
    setLyricText("");
    currentLyricText.current="";
    async function restorePublishedTiming() {
      let responseData=null, failed=false;
      try {
        const response=await fetch("https://www.falowen.app/api/music-lyrics?key="+encodeURIComponent(key),
          {cache:"no-cache",signal:controller.signal});
        if (!response.ok && response.status!==404) throw Error("Shared timing unavailable");
        responseData=await response.json();
      } catch (cause) {
        if (controller.signal.aborted) return;
        failed=true;
      }
      if (controller.signal.aborted) return;
      setPublishedMetadata(responseData);
      const published=verifiedPublishedVideoTiming(responseData,key);
      // Use the recorded text only for this exact R2 object. Never borrow a different lesson's draft.
      const recordedLyrics=published?.lyrics || (responseData?.objectKey===key && typeof responseData?.lyrics==="string"
        ? responseData.lyrics : publishedTrack?.lyrics || "");
      const approvedUnreviewedSong={
        "music/a1/day-02/Ich heiße Bina.mp3":"A1-0.2",
        "music/a1/day-03/Wer bist du_ Sag es mir!.mp3":"A1-1.1",
        "music/a2/day-23/Fahrrad zur Schule.mp3":"A2-9.23",
        "music/a2/day-24/Endlich Urlaub.mp3":"A2-9.24",
        "music/a2/day-25/Endlich Urlaub.mp3":"A2-9.25",
        "music/a1/day-11/Mein Tag – Von morgens bis.mp3":"A1-7",
        "music/a1/day-12/Samstag um zehn.mp3":"A1-8",
        "music/a1/day-21/Bina, tut mir leid.mp3":"A1-13",
      };
      const approvedAssignment=approvedUnreviewedSong[key];
      const approvedLyrics=approvedAssignment ? getReusableSongDraft(approvedAssignment)?.lyrics : "";
      // The exact recording's timed lyrics can differ from the lesson's writing draft.
      const selectedLyrics=published?.lyrics || approvedLyrics || recordedLyrics;
      const local=readSongCues({id:publishedTrack?.id || "",objectKey:key,lyrics:selectedLyrics});
      const lineCount=videoLyricLines(selectedLyrics).length;
      const localComplete=lineCount>0 && local.length===lineCount;
      let savedVideo=null;
      try { savedVideo=JSON.parse(localStorage.getItem("falowen-video-timing:"+key)||"null"); } catch {}
      const matchesPublished=published && savedVideo?.lyrics===published.lyrics &&
        (savedVideo.recordingHash || "")===(published.recordingSha256 || "");
      const videoEdits=matchesPublished ? validateLyricCues(savedVideo.cues,videoLyricLines(selectedLyrics)) : [];
      const restored=videoEdits.length ? videoEdits : localComplete ? local : published?.cues || local;
      // Only hydrate draft timing when the exact published MP3 bytes match a teacher recording.
      const draftReference=!swahili && recordingReferences
        .find(x=>x.objectKey===key || (!x.objectKey && x.level===publishedTrack?.level && Number(x.day)===Number(publishedTrack?.day)));
      // Day 22 replaced a previously published short song. Check the new MP3
      // even when an old sidecar is present, so stale lyrics/cues cannot win.
      const day22Replacement=draftReference?.assignmentKey==="A1-14.1" &&
        recordedLyrics!==getReusableSongDraft("A1-14.1")?.lyrics;
      if(((!published&&!localComplete)||day22Replacement)&&draftReference&&window.crypto?.subtle){
        try{
          const remote=await fetch(musicVideoAudioUrl(publishedTrack.audioUrl,publishedTrack),{signal:controller.signal});
          if(!remote.ok)throw Error("Audio unavailable");
          const digest=await window.crypto.subtle.digest("SHA-256",await remote.arrayBuffer());
          if(controller.signal.aborted)return;
          const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
          if(hash===draftReference.sha256){
            const draftLyrics=draftReference.lyrics || getReusableSongDraft(draftReference.assignmentKey)?.lyrics||"";
            const draftLines=videoLyricLines(draftLyrics);
            if(draftLines.length!==draftReference.cueStarts.length)throw Error("Recorded song lyric count has changed.");
            const estimated=draftLines.map((text,i)=>({text,start:draftReference.cueStarts[i]}));
            const localKey="falowen-video-timing:"+key;
            let stored=null;
            try { stored=JSON.parse(localStorage.getItem(localKey)||"null"); } catch {}
            const checked=validateLyricCues(stored?.cues,draftLines);
            const reviewed=stored?.recordingHash===hash&&stored?.reviewed===true&&stored?.lyrics===draftLyrics&&checked.length===draftLines.length;
            const sameDraft=stored?.recordingHash===hash && stored?.lyrics===draftLyrics;
            const selected=sameDraft && checked.length ? checked : estimated;
            currentLyricText.current=draftLyrics;
            setLyricText(draftLyrics);
            setCues(selected);
            setRecordingFingerprint(hash);
            setTimingReview(!reviewed);
            setTimingStatus(reviewed?"local":"estimated");
            setMessage(reviewed?"Reviewed timing restored for the matching R2 song."
              :"Published audio matches the teacher MP3. Provisional lyric timings loaded; listen to every line before confirming and exporting R2 timing.");
            return;
          }
        }catch(e){if(controller.signal.aborted)return;/* Do not guess timings for mismatched R2 audio. */}
      }
      if(day22Replacement){
        // Fail closed: if the new R2 audio is inaccessible or doesn't match the
        // user-uploaded take, show the approved text but never borrow old cues.
        const approvedLyrics=getReusableSongDraft("A1-14.1")?.lyrics||"";
        if(approvedLyrics){
          currentLyricText.current=approvedLyrics;
          setLyricText(approvedLyrics);
          setCues([]);
          setTimingStatus("missing");
          setMessage("Day 22 approved lyrics are loaded. The published MP3 could not be verified against the supplied recording, so no timing was attached. Upload the same MP3 here or check its R2 URL.");
          return;
        }
      }
      currentLyricText.current=selectedLyrics;
      setLyricText(selectedLyrics);
      setCues(restored);
      const estimated = videoEdits.length ? savedVideo.reviewed!==true : !localComplete && published?.timingStatus === "estimated";
      setTimingReview(estimated);
      setRecordingFingerprint(published?.recordingSha256 || "");
      setTimingStatus(estimated ? "estimated" : localComplete || videoEdits.length ? "local" : published ? "published" : restored.length ? "edited" : failed ? "unavailable" : "missing");
    }
    restorePublishedTiming();
    return ()=>controller.abort();
  },[publishedTrack?.objectKey]);
  function saveCues(next){
    const checked=validateLyricCues(next,lines);
    if(checked.length!==next.length)return false;
    setCues(checked);
    if (publishedTrack?.objectKey || timingStatus==="estimated") setTimingStatus(timingReview ? "estimated" : checked.length===lines.length ? "local" : "edited");
    try {
      localStorage.setItem(timingKey,JSON.stringify({lyrics:lyricText,cues:checked,recordingHash:recordingFingerprint || undefined,reviewed:!timingReview}));
      if(allowedMusicKey(objectKey) && !timingReview){
        localStorage.setItem("falowen-song-timing:"+objectKey,JSON.stringify({objectKey,cues:checked}));
        window.dispatchEvent(new CustomEvent("falowen-song-cues-changed",{detail:objectKey}));
      }
      return true;
    }catch{return false;}
  }
  const reviewNote=publishedMetadata?.transcriptionStatus==='automatic' ? 'Automatic lyric draft' : timingReview ? 'Estimated timing' : '';
  const hasLyrics=videoLyricLines(lyricText).length>0;
  const drawAt=(seconds)=>{
    const canvas=canvasRef.current,ctx=canvas?.getContext("2d");
    if(ctx) drawMusicVideoFrame(ctx,{pulseGrid,title:videoTitle,level:videoLevel,day:videoDay,scenes,time:seconds,duration,artwork:coverImage,reviewNote,motion,visualizer,storyTopic,storyGenre:selectedPostingGenre,storyOverrides,storyCharacter,storyPlan,backgrounds,cameraOverrides,subtitleMode,performance:performanceSettings,lipSyncCues,learningWords,clipStart:clip.start,clipLength:clip.length,branding});
  };
  useEffect(()=>{if(!exporting)drawAt(audioRef.current?.currentTime||0);},[scenes,videoTitle,videoLevel,videoDay,duration,exporting,videoPresetId,coverImage,reviewNote,motion,visualizer,storyTopic,selectedPostingGenre,storyEdits,storyIdentity,learningWords,clipStart,clipLength,quality,branding,lipSync,backgrounds,performanceKey,pulseGrid]);
  useEffect(()=>{
    if(exporting || !activeUrl || !active)return;
    let frame=0;
    let lastDraw=-Infinity;
    const tick=(now)=>{const audio=audioRef.current;if(!audio || audio.paused || document.hidden)return;if(now-lastDraw>=1000/24){drawAt(audio.currentTime);lastDraw=now;}frame=requestAnimationFrame(tick);};
    const audio=audioRef.current;
    const start=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);};
    const stop=()=>cancelAnimationFrame(frame);
    const seek = () => drawAt(audio.currentTime);
    const visibility=()=>{if(document.hidden)stop();else if(audio && !audio.paused)start();};
    document.addEventListener("visibilitychange",visibility);
    audio?.addEventListener("play",start);audio?.addEventListener("pause",stop);audio?.addEventListener("ended",stop);
    audio?.addEventListener("seeked",seek);
    if(audio&&!audio.paused)start();
    return()=>{stop();document.removeEventListener("visibilitychange",visibility);audio?.removeEventListener("play",start);audio?.removeEventListener("pause",stop);audio?.removeEventListener("ended",stop);audio?.removeEventListener("seeked",seek);};
  },[active,activeUrl,scenes,videoTitle,videoLevel,videoDay,duration,exporting,videoPresetId,coverImage,reviewNote,motion,visualizer,storyTopic,selectedPostingGenre,storyEdits,storyIdentity,learningWords,clipStart,clipLength,quality,branding,lipSync,backgrounds,performanceKey,pulseGrid]);
  useEffect(()=>()=>{cancelRef.current?.();if(exportedUrlRef.current)URL.revokeObjectURL(exportedUrlRef.current);},[]);
  async function publishTimingDirectly(){
    if(savingTiming || exporting || timingReview)return;
    setError("");setMessage("");
    try {
      const key=allowedMusicKey(objectKey) ? audioFilenameObjectKey(objectKey) : "";
      if(!key || !completeCues)throw Error("Choose the exact published MP3 and mark every sung line first.");
      setSavingTiming(true);
      const payload=timedLyricsPack(key,lyricText,cues);
      const result=await savePublishedMusicTiming(payload);
      setTimingStatus("published");
      setMessage("Saved "+result.cueCount+" reviewed lyric timestamps directly to Cloudflare R2. Falowen Music, course book and slides can now use the matching timing file.");
    }catch(cause){setError(cause.message||"Could not save timing. Your local marks are still here.");}
    finally{setSavingTiming(false);}
  }
  function exportLyricsSidecar(){
    const key=allowedMusicKey(objectKey) ? audioFilenameObjectKey(objectKey) : "";
    if(!key || !hasLyrics || !completeCues){setError("Enter the exact R2 MP3 key and mark every lyric line before exporting shared timing.");return;}
    const payload=timedLyricsPack(key,lyricText,cues);
    saveBlob(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),
      key.split("/").pop().replace(/\.mp3(?:\.mpeg)?$/i,".lyrics.json"));
    setMessage("Downloaded the timed lyrics sidecar for music, course book and slides. Upload it alongside the matching MP3 in R2.");
    setError("");
  }
  async function loadTracks(){
    setLoadingTracks(true);setCatalogError("");setCatalogLoaded(false);
    try {
      if (swahili) {
        setTracks(SWAHILI_MUSIC_TRACKS.filter(track => allowedMusicKey(track.objectKey)));
        setCatalogLoaded(true);
        return;
      }
      const response=await fetch("/api/attendance-music-library", {cache:"no-cache",signal:AbortSignal.timeout(15000)});
      if(!response.ok)throw Error("Could not load the public song catalog.");
      const data=await response.json();
      if (!Array.isArray(data.tracks) || data.ok === false) throw Error("The song catalog is unavailable. Please retry.");
      setTracks(data.tracks.filter(track=>allowedMusicKey(track.objectKey) &&
        track.audioUrl==="https://www.falowen.app/api/music?track="+track.id));
      setCatalogLoaded(true);
    }catch(cause){setCatalogError("Could not load Falowen songs. Check your connection and retry. " + (cause.message || ""));}
    finally{setLoadingTracks(false);}
  }
  async function exportVideo(){
    if(exportLock.current||exporting||analysis?.busy||!activeUrl||!hasLyrics)return;
    if(!completeCues){setError("This recording has no complete line-by-line lyric timing. Mark each sung line in the timing editor before exporting; screen timings alone cannot highlight the current lyric accurately.");return;}
    setError("");setMessage("");setProgress(0);
    const canvas=canvasRef.current;
    if(!canvas?.captureStream || typeof MediaRecorder==="undefined" || !MediaRecorder.isTypeSupported){
      setError("This browser cannot record canvas video. Try an up-to-date Chrome or Edge browser.");return;
    }
    const format=videoRecorderFormat(mime=>MediaRecorder.isTypeSupported(mime));
    if(!format){setError("No supported video recording format is available in this browser.");return;}
    if(format.extension==="webm"&&!allowWebm){
      setError("This browser cannot export MP4 directly. For a widely playable video, open Falowen Music Studio in a browser with MP4 recording support. Choose WebM only if your player accepts WebM/VP8 or VP9.");
      return;
    }
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextClass){setError("Browser audio mixing is unavailable.");return;}
    let context=null,canvasStream=null,source=null,recorder=null,animation=0,cancelled=false,started=false,recordingStart=0,visibilityChanged=null;
    const release=()=>{
      clearInterval(animation);
      if(visibilityChanged)document.removeEventListener("visibilitychange",visibilityChanged);canvasStream?.getTracks().forEach(track=>track.stop());
      try{source?.disconnect();}catch{}
      if(context && context.state!=="closed")context.close().catch(()=>{});
      cancelRef.current=null;
      exportLock.current=false;
      setExporting(false);
    };
    exportLock.current=true;setExporting(true);
    const abort=new AbortController();
    cancelRef.current=()=>{cancelled=true;abort.abort();};
    try{
      let audioResponse;
      try {
        audioResponse=await fetch(musicVideoAudioUrl(activeUrl,publishedTrack), {signal:AbortSignal.any([abort.signal,AbortSignal.timeout(45000)])});
      } catch {
        throw Error("Could not download the MP3 for video export. Retry while connected; if this continues, the published music download service needs deployment or is unavailable.");
      }
      if(!audioResponse.ok)throw Error("Unable to read the MP3 for local video export. Upload the MP3 from your computer.");
      const bytes=await audioResponse.arrayBuffer();
      if(bytes.byteLength>40_000_000)throw Error("The selected audio is too large for browser-only rendering (40 MB maximum).");
      context=new AudioContextClass();
      const buffer=await context.decodeAudioData(bytes);
      if(cancelled)throw Error("Export cancelled.");
      if(!Number.isFinite(buffer.duration)||buffer.duration<1||buffer.duration>600)throw Error("Use an audio track between 1 second and 10 minutes.");
      const exportGrid=pulseSync && !manualTempo && motion.startsWith("story") ? detectPulse(buffer) : null;
      if(pulseSync && !manualTempo && motion.startsWith("story"))setAnalysis({source:lipSource,grid:exportGrid});
      if(completeCues && cues.at(-1).start>=buffer.duration)
        throw Error("The last lyric mark is outside this recording. Check the MP3 and timing marks.");
      const exportClip=musicClipRange(buffer.duration,clipStart,clipLength);
      await context.resume();
      if(cancelled||document.hidden)throw Error("Export cancelled or tab hidden.");
      // Record a dedicated canvas: preview effects cannot overwrite export frames.
      const exportCanvas=document.createElement("canvas");
      exportCanvas.width=videoPreset.width;exportCanvas.height=videoPreset.height;
      const exportContext=exportCanvas.getContext("2d");
      const exportScenes=lyricScenes(lyricText,buffer.duration,
        cues.filter((_,i)=>i%3===0).map(c=>c.start),
        cues, showEnglish ? englishLines : []);
      const exportStoryPlan=buildStoryPlan(exportScenes,{title:videoTitle,topic:storyTopic,overrides:storyOverrides,actions:actionOverrides,objectKey});
      const exportBackgrounds=storyMode?await loadAnimationBackgrounds(animationBackgroundIds(exportStoryPlan),configuredAnimationAssetBase):{};
      if(cancelled||document.hidden)throw Error("Export cancelled or tab hidden.");
      drawMusicVideoFrame(exportContext,{pulseGrid:exportGrid,title:videoTitle,level:videoLevel,day:videoDay,scenes:exportScenes,time:exportClip.start,duration:buffer.duration,artwork:coverImage,reviewNote,motion,visualizer,storyTopic,storyGenre:selectedPostingGenre,storyOverrides,storyCharacter,storyPlan:exportStoryPlan,backgrounds:exportBackgrounds,cameraOverrides,subtitleMode,performance:performanceSettings,lipSyncCues,learningWords,clipStart:exportClip.start,clipLength:exportClip.length,branding});
      canvasStream=quality==="standard"?exportCanvas.captureStream(24):exportCanvas.captureStream(videoPreset.fps);
      const destination=context.createMediaStreamDestination();
      source=context.createBufferSource();source.buffer=buffer;source.connect(destination);
      const analyser=context.createAnalyser();analyser.fftSize=256;source.connect(analyser);
      const samples=new Uint8Array(analyser.fftSize);
      const stream=new MediaStream([...canvasStream.getVideoTracks(),...destination.stream.getAudioTracks()]);
      recorder=new MediaRecorder(stream,{mimeType:format.mime,videoBitsPerSecond:videoPreset.bitrate,audioBitsPerSecond:128000});
      const chunks=[];
      const complete=new Promise((resolve,reject)=>{
        recorder.ondataavailable=event=>{if(event.data?.size)chunks.push(event.data);};
        recorder.onerror=event=>reject(Error(event.error?.message||"Browser video recording failed."));
        recorder.onstop=()=>cancelled?reject(Error("Export cancelled.")):resolve(new Blob(chunks,{type:recorder.mimeType||format.mime}));
      });
      cancelRef.current=()=>{
        cancelled=true;
        try{if(started)source.stop();}catch{}
        try{if(recorder.state!=="inactive")recorder.stop();}catch{}
      };
      audioRef.current?.pause();
      visibilityChanged=()=>{
        if(document.hidden){cancelRef.current?.();setError("Export stopped because this tab was hidden. Keep it visible for the complete recording.");}
      };
      document.addEventListener("visibilitychange",visibilityChanged);
      recordingStart=performance.now();
      recorder.start();
      started=true;
      const startAt=context.currentTime+0.08;
      const draw=()=>{
        const elapsed=Math.min(exportClip.length,Math.max(0,context.currentTime-startAt));
        const t=exportClip.start+elapsed;
        analyser.getByteTimeDomainData(samples);
        const energy=Math.min(1,Math.sqrt(samples.reduce((sum,v)=>sum+((v-128)/128)**2,0)/samples.length)*3);
        drawMusicVideoFrame(exportContext,{pulseGrid:exportGrid,title:videoTitle,level:videoLevel,day:videoDay,scenes:exportScenes,time:t,duration:buffer.duration,artwork:coverImage,reviewNote,motion,visualizer,storyTopic,storyGenre:selectedPostingGenre,storyOverrides,storyCharacter,storyPlan:exportStoryPlan,backgrounds:exportBackgrounds,cameraOverrides,subtitleMode,performance:performanceSettings,lipSyncCues,energy,learningWords,clipStart:exportClip.start,clipLength:exportClip.length,branding});
        canvas.getContext("2d").drawImage(exportCanvas,0,0,canvas.width,canvas.height);
        setProgress(previous=>Math.abs(previous-elapsed)>0.5?elapsed:previous);

      };
      draw();
      animation=window.setInterval(draw,1000/videoPreset.fps);
      source.onended=()=>{
        if(recorder.state!=="inactive")window.setTimeout(()=>{
          if(recorder.state!=="inactive")recorder.stop();
        },220);
      };
      source.start(startAt,exportClip.start,exportClip.length);
      setExporting(true);
      let blob=await complete;
      if(!blob.size)throw Error("Video export returned an empty file.");
      if(format.extension==="mp4" && !(await isRealMp4Blob(blob)))
        throw Error("The browser returned a video that is not a valid MP4. No mislabeled file was downloaded.");
      if(format.extension==="webm"){
        // Some WebM duration repairs produce containers that other players reject.
        // Keep the original recording and fall back to it if the repaired copy cannot decode.
        try {
          const repaired=await fixWebmDuration(blob,performance.now()-recordingStart,{logger:false});
          const repairedCheck=await canReadVideoBlob(repaired,{width:videoPreset.width,height:videoPreset.height,length:exportClip.length});
          if(repairedCheck.ok&&repairedCheck.durationVerified)blob=repaired;
        } catch { /* The original WebM can still be checked for playback. */ }
      }
      const verified=await canReadVideoBlob(blob,{width:videoPreset.width,height:videoPreset.height,length:exportClip.length});
      if(!verified.ok)throw Error(verified.error+" Nothing was downloaded. Try an MP4-capable browser or export again.");
      const extension=format.extension;
      if(exportedUrlRef.current)URL.revokeObjectURL(exportedUrlRef.current);
      const previewUrl=URL.createObjectURL(blob);
      exportedUrlRef.current=previewUrl;
      const filename="falowen-lyrics-"+nameSlug(videoTitle)+"-"+videoPreset.suffix+(clipLength?"-clip-"+Math.round(exportClip.start)+"s":"")+"."+extension;
      setExportedVideo({url:previewUrl,blob,filename,format:extension,preset:videoPreset.label,durationVerified:verified.durationVerified,expectedLength:exportClip.length});
      saveBlob(blob,filename);
      setMessage(extension==="mp4"
        ? "MP4 was checked for playback in this browser and downloaded. Preview the result below before sharing."
        : "WebM was checked for playback in this browser and downloaded. Many default phone and Windows players do not support WebM; use an MP4-capable browser for an MP4 export.");
    }catch(cause){setError(cause.message||"Unable to export this song video.");}
    finally{release();}
  }
  const supported=typeof MediaRecorder!=="undefined" && typeof MediaRecorder.isTypeSupported==="function"
    ?videoRecorderFormat(mime=>MediaRecorder.isTypeSupported(mime)):null;
  useEffect(()=>{if(!active&&!exporting&&audioRef.current&&!audioRef.current.paused)audioRef.current.pause();},[active,exporting]);
  const visibleTracks=tracks.filter(track=>!catalogLevel||track.level===catalogLevel||track.objectKey===publishedTrack?.objectKey);
  const checks=musicVideoChecks({audio:activeUrl,lyrics:hasLyrics,cuesComplete:completeCues,duration,format:supported,allowWebm,showEnglish,englishComplete:englishLines.length===lines.length,artwork:coverImage,motion,lines});
  return <section className="music-card compact-animation-studio" aria-label="Lyrics video studio" style={{marginTop:18,padding:18,display:"grid",gap:14}}>
    <div><h2 style={{margin:"0 0 6px"}}>Animation Studio · {lyricLanguage}</h2>
      <p style={{margin:0}}>Select a song, choose an actor and preview. Video rendering stays on this device.</p>
    </div>
    <div>
      <button type="button" disabled={exporting||loadingTracks} onClick={loadTracks}>{loadingTracks?"Loading songs…":"Load available Falowen songs"}</button>
      {catalogError && <p role="alert" style={{color:"#b91c1c"}}>{catalogError}</p>}
      {catalogLoaded && <p role="status">{tracks.length ? tracks.length+" published songs loaded. Choose a recording below to load its lyrics and timing." : "No published songs are available. Retry loading the catalog."}</p>}
      {!!tracks.length && <label>Published recording <select disabled={exporting} value={publishedTrack?.objectKey||""} onChange={event=>{
        const track=tracks.find(row=>row.objectKey===event.target.value)||null;
        selectPublishedTrack(track);
      }}><option value="">Choose a recording</option>{visibleTracks.map(track=><option key={track.objectKey} value={track.objectKey}>{track.level} · Day {track.day} · {track.title}</option>)}</select></label>}
      {!!tracks.length && <label>Filter level <select aria-label="Filter animation songs by level" value={catalogLevel} disabled={exporting} onChange={event=>setCatalogLevel(event.target.value)}><option value="">All levels</option>{[...new Set(tracks.map(track=>track.level))].filter(Boolean).sort().map(item=><option key={item}>{item}</option>)}</select></label>}
    </div>
    <details className="animation-fold"><summary>Use a local MP3 instead</summary>
    <label style={{display:"grid",gap:5,maxWidth:540,fontWeight:700}}>Audio source
      <input type="file" accept="audio/mpeg,audio/mp3,.mp3" disabled={exporting}
        onChange={event=>{setFile(event.target.files?.[0]||null);setPublishedTrack(null);setObjectKey("");setCues([]);setStarts([]);setDuration(0);setError("");setTimingReview(false);setRecordingFingerprint("");}} />
      <small>{file?"Using uploaded MP3: "+file.name:generated?.url?"Using the generated track shown above. You can also upload a final MP3.":"Upload the approved final MP3 to make a video. No audio is uploaded to Falowen."}</small>
    </label>
    </details>
    <div className="animation-preview-block">
    <canvas ref={canvasRef} width={videoPreset.width} height={videoPreset.height} style={{...frameStyle,aspectRatio:videoPreset.ratio,width:videoPresetId==="youtube"?"min(100%,680px)":"min(100%,320px)"}} aria-label={videoPreset.label+" lyric video preview"} />
    {activeUrl?<audio ref={audioRef} src={activeUrl} controls preload="metadata"
      onSeeked={event=>{if(!exporting)drawAt(event.currentTarget.currentTime);}}
      onLoadedMetadata={event=>{const value=event.currentTarget.duration;setDuration(Number.isFinite(value)?value:0);}}
      onTimeUpdate={event=>{if(!exporting)drawAt(event.currentTarget.currentTime);}} />:null}
    </div>
    <details className="animation-fold"><summary>Lyrics &amp; English translation · {lines.length} lines</summary>
    <label style={{display:"grid",gap:5,fontWeight:700}}>Lyrics for this recording (editable)
      <textarea rows={9} style={{...fieldStyle,maxWidth:"100%",fontFamily:"inherit"}} disabled={exporting}
        value={lyricText} onChange={event=>{currentLyricText.current=event.target.value;setLyricText(event.target.value);setStarts([]);if(publishedTrack?.objectKey){setCues([]);setTimingStatus("edited");}}} />
    </label>
    <section aria-label="English subtitles" style={{display:"grid",gap:7,border:"1px solid #b5d7ba",borderRadius:12,padding:12}}>
      <label style={{display:"flex",gap:8,alignItems:"center",fontWeight:700}}>
        <input type="checkbox" checked={showEnglish} disabled={exporting} onChange={event=>setShowEnglish(event.target.checked)}/>
        Show English translation below the highlighted {lyricLanguage} line
      </label>
      <label style={{display:"grid",gap:5,fontWeight:600,fontSize:13}}>English translation · one line for each {lyricLanguage} sung line ({lines.length} lines)
        <textarea rows={5} style={{...fieldStyle,maxWidth:"100%",fontFamily:"inherit",fontSize:13}}
          disabled={exporting} value={englishText} placeholder={`Enter one English translation per ${lyricLanguage} sung line, without verse/chorus headings.`}
          onChange={event=>{
            const next=event.target.value;
            setEnglishText(next);
            try{localStorage.setItem(englishStorageKey,JSON.stringify({lyrics:lyricText,english:next}));}catch{}
          }}/>
      </label>
      <small role="status" style={{color:englishLines.length===lines.length?"#24613a":"#715826"}}>
        {englishLines.length===lines.length
          ? `English lines match this song. They will appear under the active ${lyricLanguage} line when Show English is checked.`
          : `No complete matching English translation for this recording. You can enter or paste one translation for each ${lyricLanguage} line.`}
      </small>
      {publishedMetadata?.englishTranslation?.source==="course-draft" &&
        publishedVideoEnglish(publishedMetadata,publishedTrack?.objectKey,lyricText) &&
        <small>English translates the matching course draft; it is not a teacher-verified recording transcript.</small>}
    </section>
        {onOverwriteLyrics && <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
      <button type="button" disabled={!hasLyrics || savingLyrics || loadingLyrics || exporting || lyricText === lyrics}
        onClick={()=>onOverwriteLyrics(lyricText)}>{savingLyrics ? "Saving lyrics…" : "Overwrite Lyrics · Save permanently"}</button>
      <small>Save the edited lyric layers for this course lesson. It does not alter the MP3 or your timing marks.</small>
      {lyricsSaveNotice && <p role="status" style={{width:"100%",fontSize:13}}>{lyricsSaveNotice}</p>}
    </div>}
    </details>
    {publishedTrack?.objectKey && <p role="status" className={completeCues ? "music-video-timing-ready" : "music-video-timing-review"}>
      {timingStatus==="loading" ? "Loading the published recording's lyrics and timing…" :
        timingStatus === "estimated" ? "Approximate timing loaded for this recording. Listen and correct delayed lines before confirming or saving." :
        completeCues ? "Timing ready: "+cues.length+"/"+lines.length+" lines from "+(timingStatus==="local" ? "saved corrections" : "the published recording")+". No new marking needed." :
        timingStatus==="unavailable" ? "Could not reach the published lyrics file. You can import saved timings or retry selecting the song." :
        timingStatus==="missing" ? "No matching verified timing found for this recording. Add or import line timings before exporting." :
        cues.length ? cues.length+" of "+lines.length+" line starts saved. Resume marking at line "+(cues.length+1)+"." :
        "Lyrics have changed. Review or re-import timing before exporting."}
    </p>}

    <section className="animation-main-controls" aria-label="Actor and animation settings">
      <label>Animation style <select style={fieldStyle} disabled={exporting} value={motion} onChange={event=>setMotion(event.target.value)}>
        <option value="story">Adaptive Story Animation</option><option value="singer">Singer performance</option><option value="story-singing">Story and singing</option><option value="story-only">Story only</option><option value="cinematic">Cinematic motion</option><option value="karaoke">Karaoke motion</option><option value="artwork">Animated artwork</option><option value="minimal">Minimal typography</option><option value="afrobeat">Afrobeat particles</option><option value="classic">Classic (original)</option>
      </select></label>
      {["story","singer","story-singing","story-only"].includes(motion) && <div style={{display:"grid",gap:8}}>
        <small>Scenes stay stable for each lyric screen; the active German or Swahili line controls actions and expressions. Unknown topics use abstract motion.</small>
        <label>Lead character <select style={fieldStyle} disabled={exporting} value={storyCharacter} onChange={event=>{const character=event.target.value;setStoryEdits(old=>({...old,[storyIdentity]:{...old[storyIdentity],character}}));}}>
          {Object.keys(STORY_CHARACTERS).map(key=><option key={key} value={key}>{STORY_CHARACTERS[key].name||key}</option>)}
        </select></label>
        {motion.startsWith("story") && (manualTempo ? <small>Using the manually marked tempo and first beat.</small> : <fieldset>
          <legend>Dance timing</legend>
          <label><input type="checkbox" checked={pulseSync} disabled={exporting} onChange={e=>setPulseSync(e.target.checked)}/> Detect beats during export</label>
          <button type="button" disabled={!pulseSync||!activeUrl||exporting||analysis?.busy} onClick={analyzeRhythm}>Analyze recording for preview</button>
          <small role="status">{!pulseSync?"Using genre timing.":analysis?.busy?"Listening for a steady pulse…":pulseGrid?"Estimated tempo · "+pulseGrid.bpm+" BPM":analysis?.failed?"Preview analysis unavailable. Using genre timing.":analysis?.source===lipSource?"No steady pulse found. Using genre timing.":"Preview uses genre timing until analyzed. Beat detection runs locally."}</small>
        </fieldset>)}
        <small>In Story mode, choose “Duet · dance together” in the storyboard to pair this lead with {STORY_CHARACTERS[musicPartner(storyCharacter)].name}. Only the lead uses recorded mouth cues.</small>
        <section aria-label="Recording lip sync" style={{display:"grid",gap:6,border:"1px solid #cbd5e1",borderRadius:8,padding:8}}>
          <strong>Actor lip-sync</strong>
          <small>Import externally analysed mouth cues for the exact MP3. Only the lead actor sings. Without verified cues the actor remains at rest; no guessed pronunciation.</small>
          <button type="button" disabled={!activeUrl||exporting||lipBusy} onClick={()=>loadLipSync(null)}>Verify recording and restore cached lip-sync</button>
          <label>Import lip-sync JSON <input type="file" accept=".json,application/json" disabled={!activeUrl||exporting||lipBusy} onChange={event=>{const selected=event.target.files?.[0];event.target.value="";if(selected)loadLipSync(selected);}}/></label>
          <small role="status">{lipBusy?"Verifying recording…":lipNotice||"No verified mouth timing loaded."}</small>
          <details><summary>Generate new mouth timing locally</summary>
            <p>Download the exact selected recording. Use the free local Rhubarb phonetic recognizer with FFmpeg, preferably with an aligned vocal stem. Review the resulting draft and import it above. No browser audio analysis or paid service is used.</p>
            <button type="button" disabled={!activeUrl||exporting||lipBusy} onClick={downloadLipSyncRecording}>Download exact recording for local lip-sync</button>
            <a href="https://github.com/learngermanghana/falowenadmin/blob/main/scripts/generate_music_lipsync.py" target="_blank" rel="noreferrer">Open local generator</a>
            <pre style={{whiteSpace:"pre-wrap"}}>python generate_music_lipsync.py --choose</pre>
            <small>After review, import the generated falowen-recording.lipsync.json. For automatic R2 retrieval, save it beside the published MP3 using its exact basename plus .lipsync.json.</small>
          </details>
          {!!lipSyncCues.length&&<><button type="button" disabled={exporting} onClick={()=>saveBlob(new Blob([JSON.stringify(lipSync.pack)],{type:"application/json"}),"falowen-"+nameSlug(videoTitle)+".lipsync.json")}>Download reusable mouth timing</button>
          <button type="button" disabled={exporting} onClick={()=>{setLipSync(null);setLipNotice("Lip-sync disabled for this session.");}}>Disable lip-sync</button></>}
        </section>
        <label>Subtitle display <select style={fieldStyle} value={subtitleMode} disabled={exporting} onChange={event=>{const value=event.target.value;setStoryEdits(old=>({...old,[storyIdentity]:{...old[storyIdentity],subtitleMode:value}}));}}>
          <option value="active">Active line only</option><option value="karaoke">Three-line karaoke</option><option value="bilingual">Bilingual subtitles</option>
        </select></label>
        <MusicPerformanceEditor key={performanceKey} performance={performanceSettings} update={updatePerformance}
          lines={lines} cues={cues} duration={duration} audioRef={audioRef} disabled={exporting || !performanceKey || !activeUrl} />
        <details className="animation-fold" onToggle={event=>setStoryboardOpen(event.currentTarget.open)}><summary>Storyboard &amp; scene changes · {scenes.length} screens</summary>
        <button type="button" disabled={exporting} onClick={()=>setStoryEdits(old=>({...old,[storyIdentity]:{...old[storyIdentity],overrides:{}}}))}>Reset to automatic scenes</button>
        <div aria-label="Storyboard timeline" style={{display:"flex",overflowX:"auto",gap:4,padding:4}}>
          {scenes.map((scene,i)=><button type="button" key={i} disabled={exporting} style={{minWidth:136,flex:"0 0 auto",padding:8,borderRadius:8}} onClick={()=>{if(audioRef.current)audioRef.current.currentTime=scene.start;drawAt(scene.start);}}>
            {storyboardOpen&&!exporting&&<StoryThumbnail time={scene.start} options={{pulseGrid,title:videoTitle,level:videoLevel,day:videoDay,scenes,duration,artwork:coverImage,motion,storyTopic,storyGenre:selectedPostingGenre,storyOverrides,storyCharacter,storyPlan,backgrounds,cameraOverrides,subtitleMode,performance:performanceSettings,lipSyncCues,learningWords}} />}
            {i+1} · {STORY_SCENES[storyPlan[i]?.key]||"Abstract"}<br/>{scene.start.toFixed(1)}s
          </button>)}
        </div>
        <div style={{maxHeight:280,overflowY:"auto",display:"grid",gap:6}}>
          {scenes.map((scene,i)=><label key={i} style={{display:"grid",gap:3}}>
            Screen {i+1}: {scene.lines.join(" / ")}
            <select style={fieldStyle} disabled={exporting} value={storyOverrides[i]||"auto"} onChange={event=>{
              const value=event.target.value;setStoryEdits(old=>({...old,[storyIdentity]:{...old[storyIdentity],overrides:{...old[storyIdentity]?.overrides,[i]:value}}}));
            }}>
              <option value="auto">Automatic · {STORY_SCENES[buildStoryPlan([scene],{title:videoTitle,topic:storyTopic,objectKey})[0].key]}</option>
              {Object.entries(STORY_SCENES).filter(([key])=>key!=="friendGrammar" || objectKey===friendSongKey).map(([key,label])=><option key={key} value={key}>{label}</option>)}
            </select>
            <select aria-label={`Camera for screen ${i+1}`} style={fieldStyle} disabled={exporting} value={cameraOverrides[i]||"auto"} onChange={event=>{const value=event.target.value;setStoryEdits(old=>({...old,[storyIdentity]:{...old[storyIdentity],cameras:{...old[storyIdentity]?.cameras,[i]:value}}}));}}>
              <option value="auto">Automatic camera</option><option value="wide">Wide shot</option><option value="medium">Medium shot</option><option value="close">Close-up</option>
            </select>
            <select aria-label={`Action for screen ${i+1}`} style={fieldStyle} disabled={exporting} value={actionOverrides[i]||"auto"} onChange={event=>{const value=event.target.value;setStoryEdits(old=>({...old,[storyIdentity]:{...old[storyIdentity],actions:{...old[storyIdentity]?.actions,[i]:value}}}));}}>
              <option value="auto">Automatic action</option>{Object.entries(STORY_ACTIONS).map(([key,label])=><option key={key} value={key}>{label}</option>)}
            </select>
          </label>)}
        </div>
        <small>{backgroundStatus} Character and scene overrides are saved in this browser.</small>
        {storySaveError && <small role="alert">Local project storage unavailable or full. Changes remain in this session only.</small>}
        <button type="button" disabled={exporting} onClick={()=>saveBlob(new Blob([JSON.stringify({version:1,identity:storyIdentity,project:storyProject},null,2)],{type:"application/json"}),"falowen-story-"+nameSlug(videoTitle)+".json")}>Back up story project</button>
        <label>Restore story project <input type="file" accept=".json,application/json" disabled={exporting} onChange={async event=>{
          const file=event.target.files?.[0];event.target.value="";if(!file)return;
          try{
            if(file.size>1000000)throw Error("Project file is too large.");
            const data=JSON.parse(await file.text());
            if(data.version!==1||data.identity!==storyIdentity)throw Error("Select the matching song and lyrics before restoring.");
            const character=Object.hasOwn(STORY_CHARACTERS,data.project?.character)?data.project.character:"amber";
            const overrides=Object.fromEntries(Object.entries(data.project?.overrides||{}).filter(([k,v])=>/^\d+$/.test(k)&&Number(k)<scenes.length&&(v==="auto"||Object.hasOwn(STORY_SCENES,v))));
            const cameras=Object.fromEntries(Object.entries(data.project?.cameras||{}).filter(([k,v])=>/^\d+$/.test(k)&&Number(k)<scenes.length&&["auto","wide","medium","close"].includes(v)));
            const actions=Object.fromEntries(Object.entries(data.project?.actions||{}).filter(([k,v])=>/^\d+$/.test(k)&&Number(k)<scenes.length&&(v==="auto"||Object.hasOwn(STORY_ACTIONS,v))));
            const subtitleMode=["active","karaoke","bilingual"].includes(data.project?.subtitleMode)?data.project.subtitleMode:"active";
            setStoryEdits(old=>({...old,[storyIdentity]:{character,overrides,cameras,actions,subtitleMode,performances:data.project?.performances}}));setMessage("Story project restored.");
          }catch(cause){setError(cause.message||"Invalid project backup.");}
        }}/></label>
        </details>
      </div>}
    </section>
    <details className="animation-fold"><summary>Video format &amp; export settings · {videoPreset.label}</summary>
    <label style={{display:"grid",gap:5,maxWidth:410,fontWeight:700}} htmlFor={swahili?"music-video-aspect-sw":"music-video-aspect"}>Video format
      <select id={swahili?"music-video-aspect-sw":"music-video-aspect"} value={videoPresetId} disabled={exporting} onChange={event=>{
        setVideoPresetId(event.target.value);
        if(exportedUrlRef.current){URL.revokeObjectURL(exportedUrlRef.current);exportedUrlRef.current=null;}
        setExportedVideo(null);
      }} style={fieldStyle}>
        {Object.entries(VIDEO_EXPORT_PRESETS).map(([id,preset])=><option key={id} value={id}>{preset.label} · {preset.width}×{preset.height}</option>)}
      </select>
      <small>Choose YouTube for normal widescreen videos, or vertical for TikTok, YouTube Shorts and Reels. The downloaded video uses this exact ratio.</small>
    </label>
    <section aria-label="Animation Studio" style={{display:"grid",gap:8,border:"1px solid #b5d7ba",borderRadius:12,padding:12}}>
      <strong>Animation Studio</strong>
      <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{Object.entries({cinematic:"Cinematic video",learning:"Learning video",social:"Social media video"}).map(([key,label])=><button key={key} type="button" disabled={exporting} onClick={()=>applyProductionPreset(key)}>{label}</button>)}</div>
      <label>Export quality <select style={fieldStyle} value={quality} disabled={exporting} onChange={event=>setQuality(event.target.value)}>
        <option value="low">480p · low performance</option><option value="standard">Standard</option><option value="high">1080p · high quality</option>
      </select></label>
      <small>{videoPreset.width} × {videoPreset.height} · {videoPreset.fps} fps · estimated {(clip.length*(videoPreset.bitrate+128000)/8000000).toFixed(1)} MB (actual size varies)</small>
      <label><input type="checkbox" checked={branding} disabled={exporting} onChange={event=>setBranding(event.target.checked)}/> Branded intro and outro (covers first and last 1.5 seconds, audio unchanged)</label>
      <label><input type="checkbox" checked={learningMode} disabled={exporting} onChange={event=>setLearningMode(event.target.checked)}/> Learning vocabulary overlay</label>
      {learningMode&&<label style={{display:"grid",gap:4}}>Approved vocabulary (one word or phrase = English meaning per line)
        <textarea style={fieldStyle} rows={4} disabled={exporting} value={learningText} onChange={event=>setLearningText(event.target.value)} placeholder="zu spät = too late"/>
        <small>Only entries matching the active lyric appear. Paste approved course vocabulary; no AI translation is generated.</small>
      </label>}
      <label>Export length <select style={fieldStyle} disabled={exporting} value={clipLength} onChange={event=>setClipLength(Number(event.target.value))}>
        <option value={0}>Full song</option>{[15,30,60].map(n=><option key={n} value={n}>{n} seconds</option>)}
      </select></label>
      <button type="button" disabled={exporting || !duration} onClick={()=>{setClipStart(Math.min(audioRef.current?.currentTime||0,Math.max(0,duration-15)));setClipLength(15);}}>Prepare 15-second test from player time</button>
      <small>Choose this to review a short section, then use Export video below. If the song is shorter than 15 seconds, the entire available audio is used.</small>
      {!!clipLength&&<label>Clip start (seconds) <input type="number" min={0} max={Math.max(0,duration-1)} step={.1} value={clipStart} disabled={exporting} onChange={event=>setClipStart(Number(event.target.value))}/>
        <button type="button" disabled={exporting} onClick={()=>setClipStart(audioRef.current?.currentTime||0)}>Use player time</button>
        <small>Actual export: {clip.start.toFixed(1)}–{(clip.start+clip.length).toFixed(1)} seconds.</small>
      </label>}
      <div aria-label="Video quality checker" style={{display:"grid",gap:4,border:"1px solid #cbd5e1",padding:8,borderRadius:8}}>
        <strong>Export checklist</strong>{checks.map(check=><small key={check.label} style={{color:check.ok?"#166534":check.blocking?"#b91c1c":"#92400e"}}>{check.ok?"✓":check.blocking?"✕":"Review:"} {check.label}</small>)}
      </div>
      <label><input type="checkbox" checked={visualizer} disabled={exporting} onChange={event=>setVisualizer(event.target.checked)}/> Audio-reactive visualizer in exported video</label>
      <small>Play the song to preview lyric and artwork motion. The exported visualizer follows audio amplitude; preview shows its resting state. All rendering runs locally, with no new AI or cloud rendering service.</small>
    </section>
    </details>
    <details className="animation-fold"><summary>Custom artwork (optional)</summary>
    <label style={{display:'grid',gap:6}}>Video artwork (optional)
      <input type="file" accept="image/png,image/jpeg,image/webp" disabled={exporting} onChange={event=>{
        const file=event.target.files?.[0];
        if(!file)return;
        if(!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>10*1024*1024){setCoverNotice('Choose a PNG, JPEG or WebP image under 10 MB.');return;}
        setCustomCover(URL.createObjectURL(file));
      }}/>
      <small>{coverNotice || 'Published song artwork loads automatically when available. Your selected image stays in this browser.'}</small>
      {customCover && <button type="button" disabled={exporting} onClick={()=>setCustomCover('')}>Use song artwork instead</button>}
      <a href="https://music.falowen.app/music/covers/credits.html" target="_blank" rel="noopener noreferrer">Song artwork credits</a>
    </label>
    </details>
    <details className="animation-fold"><summary>Lyric timing &amp; Cloudflare save · {cues.length}/{lines.length} lines marked{timingReview?" (review required)":""}</summary>
    <p>Check the lyrics and timing against the exact finished recording before publishing.</p>
    <div style={{display:"flex",flexWrap:"wrap",gap:18,alignItems:"start"}}>
      <div style={{display:"grid",gap:9,flex:"1 1 280px",maxHeight:500,overflowY:"auto"}}>
        <strong>Lyric layers · {scenes.length} screens (up to 3 lines each)</strong>
        {scenes.map((scene,index)=><div key={index} style={{padding:9,border:"1px solid #d1e5da",borderRadius:10,display:"grid",gap:4}}>
          <strong style={{fontSize:12}}>Screen {index+1}</strong>
          <div style={{fontSize:13,whiteSpace:"pre-line"}}>{scene.lines.join("\n")}</div>
          <div style={{display:"flex",gap:7,alignItems:"center",flexWrap:"wrap"}}>
            <label style={{fontSize:12}}>Start (seconds) <input style={{width:90,padding:5}} type="number" min="0" step="0.1"
              max={duration||600} value={scene.start} disabled={exporting||completeCues}
              onChange={event=>{const v=Number(event.target.value);setStarts(old=>scenes.map((s,i)=>i===index?(Number.isFinite(v)?v:0):s.start));}} /></label>
            <button type="button" disabled={!activeUrl||exporting||completeCues} onClick={()=>{
              const t=Math.round((audioRef.current?.currentTime||0)*10)/10;
              setStarts(scenes.map((s,i)=>i===index?t:s.start));
            }}>Mark at player time</button>
            <button type="button" disabled={!activeUrl||exporting} onClick={()=>{
              if(audioRef.current){audioRef.current.currentTime=scene.start;drawAt(scene.start);}
            }}>Preview</button>
          </div>
        </div>)}
      </div>
    </div>
    {!exporting && <SongTimingEditor song={{lyrics:lyricText,objectKey:(allowedMusicKey(objectKey) ? audioFilenameObjectKey(objectKey) : "")}} audio={audioRef} cues={cues} onSave={saveCues}/>}
    {timingReview && completeCues && <div role="group" style={{border:"1px solid #e0c88b",padding:12,borderRadius:12,display:"grid",gap:8}}>
      <strong>Time marks still require listening review</strong>
      <p style={{margin:0,fontSize:13}}>Open the teacher timing editor above, play this recording, adjust each sung line and confirm only after you have checked the whole recording. The published R2 timing file stays blocked until then.</p>
      <button type="button" disabled={exporting} onClick={()=>{
        setTimingReview(false);
        setTimingStatus("local");
        try{
          localStorage.setItem(timingKey,JSON.stringify({lyrics:lyricText,cues,recordingHash:recordingFingerprint,reviewed:true}));
          if(allowedMusicKey(objectKey)){
            localStorage.setItem("falowen-song-timing:"+objectKey,JSON.stringify({objectKey,cues}));
            window.dispatchEvent(new CustomEvent("falowen-song-cues-changed",{detail:objectKey}));
          }
        }catch{}
        setMessage("Timing review confirmed. Click Save Timing to Falowen to publish it directly to the matching R2 song.");
      }}>I reviewed and confirmed all lyric time marks</button>
    </div>}
    <p role="status">Shared line timing: {cues.length}/{lines.length} marked. {timingReview ? "Estimated timing for this exact MP3 — not yet verified. Listen, adjust and save the marks below." : completeCues ? "Ready to use in the video." : "Mark missing lines or import a matching timing file."}</p>
    <div style={{display:"grid",gap:6,border:"1px solid #b5d7ba",borderRadius:12,padding:12}}>
      <strong>Save timing to Falowen Music</strong>
      <p style={{margin:0,fontSize:13}}>When every sung line is marked and reviewed, save directly beside the published MP3 in Cloudflare. No JSON download or manual upload is needed. Your local marks remain available if publishing fails.</p>
      <button type="button" disabled={savingTiming||exporting||timingReview||!completeCues||!allowedMusicKey(objectKey)}
        onClick={publishTimingDirectly}>{savingTiming?"Saving to Cloudflare…":"Save Timing to Falowen · Cloudflare R2"}</button>
      {!allowedMusicKey(objectKey) && <small>Select a published song or enter its exact R2 MP3 key in the backup section below.</small>}
    </div>
    </details>
    {checks.some(check=>check.blocking&&!check.ok)&&<div role="status" className="animation-export-blockers"><strong>Before exporting</strong>{checks.filter(check=>check.blocking&&!check.ok).map(check=><small key={check.label}>{check.label}</small>)}</div>}
    <p style={{margin:0,fontSize:12,color:"#52635e"}}>{completeCues
      ? "The exported video follows each sung line using its saved timing, including the matching English translation when enabled."
      : "To export real active-line highlighting, play the song and mark every lyric line's beginning in the timing editor. Screen-only estimates are not sufficient."} Keep this browser tab open while exporting; recording runs in real time.</p>
    {exporting?<div role="status"><strong>Rendering locally… {Math.floor(progress)}s / {Math.ceil(clip.length)}s</strong>
      <button type="button" style={{marginLeft:12}} onClick={()=>cancelRef.current?.()}>Cancel export</button></div>:null}
    {supported?.extension==="webm" && <div className="music-video-format-warning" role="note">
      <strong>MP4 is not available in this browser.</strong>
      <p>WebM videos may not open in your Windows or phone video player even when the file contains valid audio and video. For a widely supported MP4, export in a browser that supports native MP4 recording (often Chrome or Edge).</p>
      <label><input type="checkbox" checked={allowWebm} onChange={event=>setAllowWebm(event.target.checked)}/> I understand — export WebM anyway</label>
    </div>}
    <button type="button" className="music-generate" disabled={analysis?.busy||!activeUrl||!hasLyrics||!supported||exporting||timingStatus==="loading"||!completeCues||(supported?.extension==="webm"&&!allowWebm)||scenes.some((scene,i)=>i>0&&scene.start<=scenes[i-1].start)}
      onClick={exportVideo}>{exporting?"Recording music video…":"Export "+(supported?.extension==="mp4"?"MP4":supported?.extension==="webm"?"WebM":"video")+" · "+(videoPresetId==="youtube"?"16:9 YouTube":videoPresetId==="tiktok"?"9:16 vertical":"1:1 square")+" with MP3"}</button>
    {exportedVideo && <section className="music-video-export-preview" aria-label="Verify downloaded video">
      <h3>Check your exported video</h3>
      <video controls playsInline preload="metadata" src={exportedVideo.url}/>
      <p>The {exportedVideo.preset} {exportedVideo.format.toUpperCase()} file decoded with the expected dimensions. {exportedVideo.durationVerified?("Duration verified against the selected "+exportedVideo.expectedLength.toFixed(1)+"-second range."):"The browser could not report a finite duration; check playback length manually."} Play it here before uploading.</p>
      <button type="button" onClick={()=>saveBlob(exportedVideo.blob,exportedVideo.filename)}>Download video again</button>
    </section>}
    <details className="animation-fold"><summary>Publishing tools · thumbnail, subtitles, social copy</summary>
    <section aria-label="Publishing assets" style={{display:"grid",gap:6}}>
      <strong>Publishing assets</strong>
      <button type="button" disabled={exporting||!hasLyrics} onClick={()=>{const c=document.createElement("canvas");c.width=1280;c.height=720;const ctx=c.getContext("2d");drawMusicVideoFrame(ctx,{pulseGrid,title:videoTitle,level:videoLevel,day:videoDay,scenes,time:clip.start,duration,artwork:coverImage,motion,storyTopic,storyGenre:selectedPostingGenre,storyCharacter,storyPlan,backgrounds,cameraOverrides,subtitleMode,performance:performanceSettings,lipSyncCues,clipStart:clip.start,clipLength:clip.length,branding:true});c.toBlob(blob=>{if(blob)saveBlob(blob,"falowen-"+nameSlug(videoTitle)+"-thumbnail.png");else setError("Unable to create thumbnail.");},"image/png");}}>Download YouTube thumbnail</button>
      <button type="button" disabled={exporting||!completeCues||!clip.length} onClick={()=>saveBlob(new Blob([subtitleSrt(cues,lines,showEnglish?englishLines:[],clip)],{type:"text/plain;charset=utf-8"}),"falowen-"+nameSlug(videoTitle)+".srt")}>Download SRT subtitles</button>
      <button type="button" disabled={exporting} onClick={()=>saveBlob(new Blob([postingTitle+"\n\n"+postingDescription],{type:"text/plain;charset=utf-8"}),"falowen-"+nameSlug(videoTitle)+"-publishing.txt")}>Download publishing text</button>
    </section>
    <section className="music-video-posting" aria-label="Video title and description for publishing">
      <h3>Video title & description · ready to copy</h3>
      <p>Prepared from the song's own genre and lesson (not a generic Afrobeat label). Edit the style, title or description before copying to YouTube, TikTok or Instagram.</p>
      <label htmlFor={swahili?"music-video-post-genre-sw":"music-video-post-genre"}>Musical genre for this recording
        <input id={swahili?"music-video-post-genre-sw":"music-video-post-genre"} type="text" list={swahili?"music-video-genre-options-sw":"music-video-genre-options"}
          maxLength={68} value={selectedPostingGenre}
          placeholder="Select or type the verified music style"
          onChange={event=>setPostingGenreOverride(event.target.value)}/>
        <datalist id={swahili?"music-video-genre-options-sw":"music-video-genre-options"}>
          {MUSIC_VIDEO_GENRE_SUGGESTIONS.map(genre=><option key={genre} value={genre}/>)}
        </datalist>
      </label>
      <small>Use the actual sound of this recording. Changing the genre regenerates the suggested title and description; you can edit both afterwards.</small>
      <label htmlFor={swahili?"music-video-post-title-sw":"music-video-post-title"}>Video title
        <input id={swahili?"music-video-post-title-sw":"music-video-post-title"} type="text" maxLength={100} value={postingTitle}
          onChange={event=>setPostingTitle(event.target.value)} />
      </label>
      <button type="button" onClick={()=>copyPostingText(postingTitle,"Title")}>Copy title</button>
      <label htmlFor={swahili?"music-video-post-description-sw":"music-video-post-description"}>Video description
        <textarea id={swahili?"music-video-post-description-sw":"music-video-post-description"} rows={7} value={postingDescription}
          onChange={event=>setPostingDescription(event.target.value)} />
      </label>
      <div className="music-video-posting-buttons">
        <button type="button" onClick={()=>copyPostingText(postingDescription,"Description")}>Copy description</button>
        <button type="button" onClick={()=>copyPostingText(postingTitle+"\n\n"+postingDescription,"Title and description")}>Copy both</button>
      </div>
      {copyNotice && <p role="status">{copyNotice}</p>}
    </section>
    </details>
    <details className="animation-fold"><summary>R2 object key and manual JSON backup (optional)</summary>
      <p>Normally use Save Timing to Falowen above. This optional backup downloads the same .lyrics.json file if you want a manual copy.</p>
      <label style={{display:"grid",gap:5}}>Published R2 MP3 object key
        <input style={fieldStyle} value={objectKey} disabled={exporting} onChange={event=>setObjectKey(event.target.value)}
          placeholder="music/a1/day-13/your-approved-song.mp3" />
      </label>
      <button type="button" disabled={!allowedMusicKey(objectKey)||!completeCues||exporting||timingReview} onClick={exportLyricsSidecar}>
        Download matching .lyrics.json
      </button>
    </details>
    {error?<p role="alert" style={{color:"#b91c1c",margin:0}}>{error}</p>:null}
    {message?<p role="status" style={{color:"#166534",margin:0}}>{message}</p>:null}
  </section>;
}
