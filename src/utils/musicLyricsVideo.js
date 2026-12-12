import { beatPosition } from "./musicPulse.js";
import { drawFriendGrammar } from "./musicFriendGrammar.js";
import { vocabularyHighlight } from "./musicVocabularyProps.js";
import { automaticAccents, estimateWordStarts, drawHighlightedWord, performancePose, performanceWords, validWordStarts, wordAtTime } from "./musicPerformance.js";
import { mouthShapeAt } from "./musicLipSync.js";
import { learningWordForLine } from "./musicVideoProduction.js";
import { buildStoryPlan, drawStoryScene, storyAction, storyMood, storyAtmosphere, chooseStoryCamera, resolveStoryBeat } from "./musicStoryAnimation.js";
import { validateLyricCues } from "./songLyrics.js";
export const VIDEO_EXPORT_PRESETS = Object.freeze({
  youtube: Object.freeze({label:"YouTube landscape · 16:9",width:1280,height:720,ratio:"16/9",suffix:"youtube"}),
  tiktok: Object.freeze({label:"TikTok / Shorts / Reels · 9:16",width:720,height:1280,ratio:"9/16",suffix:"vertical"}),
  square: Object.freeze({label:"Square social post · 1:1",width:960,height:960,ratio:"1/1",suffix:"square"}),
});

// Browser-only music video frames. No external rendering service or upload.
export function videoLyricLines(lyrics = "") {
  return String(lyrics).replace(/\\n/g, "\n").split(/\r?\n/)
    .map(line => line.trim()).filter(line => line && !/^\[.*\]$/.test(line));
}
// Use verified timings only for the exact public recording and its recorded lyrics.
export function verifiedPublishedVideoTiming(data, objectKey) {
  if (!objectKey || data?.objectKey !== objectKey || typeof data?.lyrics !== "string") return null;
  const lines = videoLyricLines(data.lyrics);
  const cues = validateLyricCues(data.cues, lines);
  return lines.length && cues.length === lines.length ? {lyrics:data.lyrics,cues,
    ...(data.timingStatus === "estimated" ? {timingStatus:"estimated"} : {}),
    ...(data.recordingSha256 ? {recordingSha256:data.recordingSha256} : {})} : null;
}
// The metadata endpoint binds translations to an exact MP3 path and German text.
export function publishedVideoEnglish(data, objectKey, lyrics) {
  if (!objectKey || data?.objectKey!==objectKey) return "";
  const german=videoLyricLines(lyrics), lines=data.englishTranslation?.lines;
  if (!german.length || !Array.isArray(lines) || lines.length!==german.length ||
      lines.some((line,i)=>line?.de!==german[i] || typeof line.en!=="string" || !line.en.trim())) return "";
  return lines.map(line=>line.en).join("\n");
}
// Keep published exports on the owned API rather than fetching R2 redirects.
export function musicVideoAudioUrl(activeUrl, track) {
  const expected="https://www.falowen.app/api/music?track="+track?.id;
  return track?.id && activeUrl===expected ? expected+"&download=1" : activeUrl;
}
export function lyricScenes(lyrics = "", duration = 0, starts = [], cues = [], translations = []) {
  const lines = videoLyricLines(lyrics);
  const groups = [];
  for (let i = 0; i < lines.length; i += 3) {
    groups.push({
      index: groups.length,
      lines: lines.slice(i, i + 3),
      lineCues: cues.length === lines.length ? cues.slice(i, i + 3) : [],
      englishLines: translations.length === lines.length ? translations.slice(i, i + 3) : [],
      start: Number.isFinite(Number(starts[groups.length]))
        ? Math.max(0, Number(starts[groups.length]))
        : 0,
    });
  }
  if (!Array.isArray(starts) || !starts.length) {
    groups.forEach((group, index) => {
      group.start = duration > 0 ? Math.round(index * duration / groups.length * 100) / 100 : index * 6;
    });
  }
  return groups;
}
// Never guess a sung line from the position of its three-line screen.
export function activeVideoLyricIndex(scene, time) {
  if (!Number.isFinite(time) || !scene?.lineCues?.length) return -1;
  const cues=scene.lineCues;
  for(let i=cues.length-1;i>=0;i--){
    const cue=cues[i];
    if(time<cue.start)continue;
    if(cue.end!==undefined && time>=cue.end)return -1;
    return i;
  }
  return -1;
}
// An English line must be supplied for EVERY German sung line, in the same order.
// This keeps English subtitles tied to the actual selected lyrics, not another draft.
export function videoEnglishLines(text = "", germanLines = []) {
  const english=String(text||"").trim().split(/\r?\n/).map(line=>line.trim());
  return germanLines.length && english.length===germanLines.length && english.every(Boolean) ? english : [];
}
// Editorial translation for the exact B1 Day 2 studio song, not a generic AI guess.
// Other songs can have their approved translations entered in the editor.
const B1_DAY2_ENGLISH=[
  ["Früher saßen wir oft am Fluss.","We often used to sit by the river."],
  ["Ben und ich erzählten uns alles.","Ben and I told each other everything."],
  ["Dann ist er in eine andere Stadt gezogen,","Then he moved to another city,"],
  ["und unser Kontakt wurde immer seltener.","and we kept in touch less and less."],
  ["Gute Freunde bleiben nicht nur im Bild,","Good friends are not just in photos,"],
  ["sie hören zu, wenn das Leben laut wird.","they listen when life gets loud."],
  ["Ein Anruf kann uns wieder näherbringen.","A phone call can bring us closer again."],
  ["Heute rufe ich ihn nach langer Zeit an.","Today I call him after a long time."],
  ["Er sagt, dass er oft an mich gedacht hat.","He says he has often thought of me."],
  ["Wir lachen über unsere Schulzeit","We laugh about our school days"],
  ["und planen ein Treffen im nächsten Monat.","and plan to meet next month."],
  ["Gute Freunde bleiben nicht nur im Bild,","Good friends are not just in photos,"],
  ["sie hören zu, wenn das Leben laut wird.","they listen when life gets loud."],
  ["Ein Anruf kann uns wieder näherbringen.","A phone call can bring us closer again."],
  ["An der alten Bank am Fluss warten wir.","We wait at the old bench by the river."],
  ["Manche Freundschaften finden zurück.","Some friendships find their way back."],
  ["Bei Falowen erzähle ich, was Freundschaft für mich bedeutet.","At Falowen I explain what friendship means to me."],
];
export function presetVideoEnglish(lyrics, _title, level, day) {
  const lines=videoLyricLines(lyrics);
  // Display titles may change; the level, day and every German line identify this translation.
  if(String(level).toUpperCase()!=="B1" || Number(day)!==2 ||
     lines.length!==B1_DAY2_ENGLISH.length ||
     lines.some((line,i)=>line!==B1_DAY2_ENGLISH[i][0]))return "";
  return B1_DAY2_ENGLISH.map(pair=>pair[1]).join("\n");
}
// Genres are per recording. Do not label every Falowen song Afrobeat.
// A title-specific direction is only used when the publisher has identified
// that recording's sound; explicit genre metadata or owner edits take priority.
export const MUSIC_VIDEO_GENRE_SUGGESTIONS = Object.freeze([
  "West African Palm-Wine Afrobeat",
  "Ghanaian Highlife",
  "Afrobeat",
  "Afro-Pop",
  "Afro-Soul",
  "Acoustic Afro-Pop",
  "German Pop",
  "Bossa Pop",
  "Acoustic Ballad",
  "R&B / Afro-Fusion",
]);
const isTeaSong = title => /^zwei tees,?\s+vier euro\b/i.test(String(title || "").trim());

export function resolveMusicVideoGenre({title = "", genre = ""} = {}) {
  const recorded = String(genre || "").trim().replace(/\s+/g, " ").slice(0, 68);
  if (recorded && !/^(unknown|other|teacher selected|automatic|not set)$/i.test(recorded)) {
    return recorded;
  }
  // This specific track's musical blend was confirmed by the publisher.
  if (isTeaSong(title)) return "West African Palm-Wine Afrobeat";
  return "";
}

// Edit-friendly YouTube metadata (no new API/AI call).
// Put song, learning level and specific sound in the title, not an invented
// genre derived from the language level or an unrelated lesson.
export function musicVideoSocialCopy({
  title = "", level = "", day = "", genre = "", topic = "", language = "German",
} = {}) {
  const songTitle = String(title || "").trim().replace(/\s+/g, " ") || "Falowen Music";
  const cleanLevel = /^(A1|A2|B1|B2|C1|C2)$/.test(String(level).toUpperCase())
    ? String(level).toUpperCase() : "";
  const numberDay = Number(day);
  const cleanDay = day !== "" && day != null && Number.isInteger(numberDay) &&
    numberDay >= 1 && numberDay <= 28 ? numberDay : null;
  const genreName = resolveMusicVideoGenre({title: songTitle, genre});
  const subject = cleanLevel ? language + " " + cleanLevel + " Song" : language + " Lyrics Song";
  const titleGenre = genreName.slice(0, 38).trim();
  const suffix = " | " + subject + (titleGenre ? " – " + titleGenre : "") + " | Falowen Music";
  // YouTube title max: 100 characters. Preserve the branding and genre
  // and shorten only an unusually long song title.
  const maxSongLength = Math.max(10, 100 - suffix.length);
  const postingTitle = songTitle.slice(0, maxSongLength).trimEnd() + suffix;
  const validTopic = String(topic || "").trim().replace(/\s+/g, " ").slice(0, 180);
  const focus = validTopic && !/^(day\s*\d+\s*[·:–-]\s*)?(german learning|learning story|lesson song)$/i.test(validTopic)
    && !/^day\s*\d+\s*[·:–-]\s*german learning$/i.test(validTopic)
    ? validTopic : "";
  const teaSong = language === "German" && isTeaSong(songTitle);
  const opening = teaSong
    ? "☕ Two teas, four euros — learn everyday German with a relaxed café song!"
    : "🎶 Learn " + language + " through music with \"" + songTitle + "\" by Falowen Music.";
  const sound = genreName
    ? (teaSong && /palm.wine/i.test(genreName)
      ? "This German-language song blends West African palm-wine-inspired guitar melodies with a warm Afrobeat groove."
      : "Musical style: " + genreName + ". " + language + " lyrics meet an engaging rhythm for listening and sing-along practice.")
    : "Sing along with the " + language + " lyrics and enjoy the music.";
  const learning = teaSong
    ? "🎯 Practise: ordering tea, everyday prices, numbers and polite café expressions."
    : focus ? "🎯 " + language + " practice topic: " + focus + "."
      : "🎯 Practise " + language + " listening, vocabulary and pronunciation with the song.";
  const lesson = cleanLevel ? "Level: " + cleanLevel + (cleanDay ? " · Day " + cleanDay : "") : "";
  const hashtags = [
    "#FalowenMusic", "#Learn" + language,
    cleanLevel ? "#" + language + cleanLevel : "#" + language + "Music",
    /afrobeat/i.test(genreName) ? "#Afrobeat" : "",
    /palm.wine/i.test(genreName) ? "#PalmWineMusic" : "",
    /highlife/i.test(genreName) ? "#Highlife" : "",
    /afro.soul/i.test(genreName) ? "#AfroSoul" : "",
  ].filter(Boolean).join(" ");
  const description = [
    opening,
    sound,
    learning,
    "📝 Follow the on-screen " + language + " lyrics. English translations are available on supported tracks.",
    genreName ? "Genre: " + genreName : "",
    lesson,
    "🎧 Discover more Falowen Music: https://music.falowen.app/",
    "📚 Learn " + language + " with Falowen: https://www.falowen.app/",
    "Share your favourite " + language + " phrase from this song in the comments!",
    hashtags,
  ].filter(Boolean).join("\n\n");
  return {title: postingTitle, description, genre: genreName};
}

export function findLyricScene(scenes = [], seconds = 0) {
  let index = 0;
  scenes.forEach((scene, i) => { if (seconds >= scene.start) index = i; });
  return index;
}
export function videoRecorderFormat(isSupported) {
  if (typeof isSupported !== "function") return null;
  const mimes = [
    ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "mp4"],
    ["video/mp4;codecs=avc1.42E01E", "mp4"],
    ["video/mp4", "mp4"],
    ["video/webm;codecs=vp9,opus", "webm"],
    ["video/webm;codecs=vp8,opus", "webm"],
    ["video/webm", "webm"],
  ];
  const found = mimes.find(([mime]) => isSupported(mime));
  return found ? {mime:found[0],extension:found[1]} : null;
}
function drawFit(ctx, content, y, maxWidth, fontBase, weight = 700) {
  let size=fontBase;
  ctx.font = weight + " " + size + "px system-ui, sans-serif";
  while (ctx.measureText(content).width > maxWidth && size > 29) {
    size -= 2; ctx.font = weight + " " + size + "px system-ui, sans-serif";
  }
  ctx.fillText(content, ctx.canvas.width / 2, y, maxWidth);
}
// Wrap instead of squeezing long translations into a single unreadable line.
function captionLines(ctx, text, width, maxLines = 2) {
  const rows=[];let row='';
  for(const word of String(text||'').split(/\s+/)) {
    const next=row ? row+' '+word : word;
    if(row && ctx.measureText(next).width>width){rows.push(row);row=word;}else row=next;
  }
  if(row)rows.push(row);
  return rows.slice(0,maxLines).map((line,i)=>i===maxLines-1 && rows.length>maxLines ? line+'…' : line);
}
export function drawMusicVideoFrame(ctx, {title = "Falowen Music", level = "", day = "", scenes = [], time = 0, duration = 0, artwork = null, reviewNote = "", motion = "classic", energy = 0, visualizer = false, storyTopic = "", storyGenre = "", storyOverrides = {}, storyCharacter = "amber", pulseGrid = null, storyPlan = null, cameraOverrides = {}, subtitleMode = "active", lipSyncCues = [], learningWords = [], clipStart = 0, clipLength = 0, branding = false, skipStoryTransition = false, backgrounds = {}, performance = {}} = {}) {
  const {width:w,height:h}=ctx.canvas, landscape=w>h, unit=Math.min(w,h);
  ctx.clearRect(0,0,w,h);
  const shade=ctx.createLinearGradient(0,0,w,h);
  shade.addColorStop(0,'#102b33');shade.addColorStop(1,'#122139');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
  const storyMode=['story','singer','story-singing','story-only'].includes(motion);
  let highlightedWord = -1;
  if(storyMode){
    const index=findLyricScene(scenes,time), current=scenes[index];
    const active=activeVideoLyricIndex(current,time);
    const lineIndex = index * 3 + active;
    const cue = current?.lineCues?.[active];
    const nextCue = current?.lineCues?.[active + 1] || scenes[index + 1]?.lineCues?.[0];
    const marked = performance.words?.[lineIndex];
    const line = current?.lines[active] || "";
    const starts = validWordStarts(line, marked, cue, nextCue?.start, duration) ? marked
      : performance.automatic ? estimateWordStarts(line, cue, nextCue?.start, duration) : null;
    const word = wordAtTime(starts, time);
    highlightedWord = word;
    const pose = performancePose(performance, lineIndex, starts, word, time, cue, nextCue?.start, duration,
      performance.automatic ? automaticAccents(line) : null);
    const plan=storyPlan||buildStoryPlan(scenes,{title,topic:storyTopic,overrides:storyOverrides});
    const beat=resolveStoryBeat(plan[index],time);
    const key=motion==="singer"?"performance":beat.key;
    // Camera is tied to the lyric screen, not individual words or silent gaps.
    const hasVocal=Boolean(current?.lineCues?.length);
    const camera=chooseStoryCamera({override:cameraOverrides[index]&&cameraOverrides[index]!=="auto"?cameraOverrides[index]:(motion==="singer"?"close":["directions","homeSearch","weatherAppointment","radZug","dogCases"].includes(key)?"wide":motion==="story-singing"?"medium":"auto"),hasVocal:motion!=="story-only"&&hasVocal,hasMouthCue:motion!=="story-only"&&lipSyncCues.length>0});
    const highlights=motion==="singer"?[]:vocabularyHighlight({line,cue,nextStart:nextCue?.start,duration,time,objectKey:plan[index]?.objectKey,marked});
    const manualTempo=Number.isFinite(performance.bpm) && performance.bpm>=40 && performance.bpm<=240;
    const pulse=manualTempo ? Math.max(0,time-(performance.firstBeat||0))*performance.bpm/60 : beatPosition(pulseGrid,time);
    const options={pulse,labels:motion==="singer"?{}:beat.labels,highlights,shopping:motion==="singer"?"":beat.shopping,beatStart:beat.start,beatEnd:beat.end,route:motion==="singer"?undefined:beat.route,search:motion==="singer"?undefined:beat.search,weather:motion==="singer"?undefined:beat.weather,journey:motion==="singer"?undefined:beat.journey,dog:motion==="singer"?undefined:beat.dog,greeting:motion==="singer"?undefined:beat.greeting,interview:motion==="singer"?undefined:beat.interview,backgrounds,energy,performance:pose,character:storyCharacter,camera,mouthShape:motion!=="story-only"&&lipSyncCues.length?mouthShapeAt(lipSyncCues,time):"X",action:motion==="singer"?"talk":beat.action,mood:beat.mood,props:motion==="singer"?[]:beat.props,...storyAtmosphere(current?.lines?.join(" "))};
    const beatStart=Number.isFinite(beat.start)?beat.start:current?.start||0;
    const previousBeat=beatStart>(current?.start||0)?resolveStoryBeat(plan[index],beatStart-.001):resolveStoryBeat(plan[index-1],beatStart-.001);
    const fade=Math.max(0,Math.min(1,(time-beatStart)/.35));
    if (key === "friendGrammar") {
      ctx.save();
      drawFriendGrammar(ctx, line, cue ? time - cue.start : 0, backgrounds, time);
      ctx.restore();
    } else if(!skipStoryTransition && index>=0 && (index>0||beatStart>(current?.start||0)) && motion!=="singer" && previousBeat.key!==key && previousBeat.key!=="friendGrammar" && fade<1){
      drawStoryScene(ctx,previousBeat.key,time,storyGenre,{...options,action:previousBeat.action,mood:previousBeat.mood,props:previousBeat.props,labels:previousBeat.labels,shopping:previousBeat.shopping,beatStart:previousBeat.start,beatEnd:previousBeat.end,route:previousBeat.route,search:previousBeat.search,weather:previousBeat.weather,journey:previousBeat.journey,dog:previousBeat.dog,greeting:previousBeat.greeting,interview:previousBeat.interview,highlights:[]});
      ctx.save();ctx.globalAlpha=fade;
      drawStoryScene(ctx,key,time,storyGenre,options);ctx.restore();
    }else drawStoryScene(ctx,key,time,storyGenre,options);
  } else if(artwork && (artwork.naturalWidth || artwork.width)) {
    const iw=artwork.naturalWidth||artwork.width,ih=artwork.naturalHeight||artwork.height;
    const moving = motion !== "classic" && motion !== "minimal";
    const phase = Math.max(0, time) * (motion === "artwork" ? .24 : .18);
    const zoom = moving ? 1.13 + .04 * Math.sin(phase) : 1;
    const scale = Math.max(w / iw, h / ih) * zoom;
    const cropX = moving ? .5 + .3 * Math.sin(phase * .7) : .5;
    const cropY = moving ? .5 + .22 * Math.cos(phase * .83) : .5;
    ctx.drawImage(artwork, (w - iw * scale) * cropX, (h - ih * scale) * cropY, iw * scale, ih * scale);
    const contrast = ctx.createLinearGradient(0, 0, 0, h);
    contrast.addColorStop(0, 'rgba(7,19,30,.58)');
    contrast.addColorStop(.27, 'rgba(7,19,30,.22)');
    contrast.addColorStop(.68, 'rgba(7,19,30,.56)');
    contrast.addColorStop(1, 'rgba(7,19,30,.85)');
    ctx.fillStyle = contrast;
    ctx.fillRect(0, 0, w, h);
  }
  if(motion==="cinematic"||motion==="afrobeat"){
    ctx.save();
    for(let i=0;i<24;i++){
      const x=w*(.5+.47*Math.sin(i*2.39+time*.11)),y=h*(.5+.47*Math.cos(i*1.79+time*.17));
      ctx.fillStyle=motion==="afrobeat"?'rgba(244,181,87,.18)':'rgba(181,239,195,.13)';
      ctx.beginPath();ctx.arc(x,y,unit*(.002+(i%4)*.0015),0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  if(visualizer){
    const strength=Math.max(0,Math.min(1,Number(energy)||0));
    ctx.fillStyle='rgba(181,239,195,.55)';
    for(let i=0;i<36;i++){
      const bar=unit*(.002+strength*.035*(.3+.7*Math.abs(Math.sin(i*.7+time*8))));
      ctx.fillRect(w*(.1+i*.8/36),h*.825-bar,w*.012,bar);
    }
  }
  if(storyMode && !(branding && (time-clipStart<1.5 || (clipLength||duration)-(time-clipStart)<1.5))){
    const index = findLyricScene(scenes, time);
    let scene = scenes[index];
    let active = activeVideoLyricIndex(scene, time);
    if (active < 0 && (performance.words || performance.automatic)) {
      for (const candidate of [index, index + 1]) {
        const upcoming = scenes[candidate];
        const entry = upcoming?.lineCues?.findIndex(cue => cue.start > time && cue.start - time <= .25);
        if (entry == null || entry < 0) continue;
        const cue = upcoming.lineCues[entry];
        const next = upcoming.lineCues[entry + 1] || scenes[candidate + 1]?.lineCues?.[0];
        if (!validWordStarts(upcoming.lines[entry], performance.words?.[candidate * 3 + entry], cue, next?.start, duration) &&
          !(performance.automatic && estimateWordStarts(upcoming.lines[entry], cue, next?.start, duration))) continue;
        scene = upcoming;
        active = entry;
        break;
      }
    }
    if(scene && active>=0){
      ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
      const entries=subtitleMode==="karaoke" ? scene.lines.map((line,i)=>({line,active:i===active})) : [{line:scene.lines[active],active:true}];
      const english=subtitleMode==="bilingual" ? scene.englishLines?.[active] : "";
      let font=unit*(subtitleMode==="karaoke"?.044:.058), rows=[];
      do {ctx.font=`700 ${Math.round(font)}px system-ui, sans-serif`;rows=entries.flatMap(entry=>captionLines(ctx,entry.line,w*.86,8).map(text=>({...entry,text})));if(rows.length<=4)break;font*=.88;} while(font>unit*.022);
      const spacing=font*1.25;
      ctx.font=`500 ${Math.round(unit*.036)}px system-ui, sans-serif`;
      const englishRows=english?captionLines(ctx,english,w*.86,6):[];
      const englishSpacing=unit*.043;
      const vocabulary=learningWordForLine(scene.lines[active],learningWords);
      const vocabularyHeight=vocabulary?unit*.045:0;
      const total=rows.length*spacing+englishRows.length*englishSpacing+vocabularyHeight, top=h*.965-total;
      ctx.fillStyle="rgba(8,22,30,.78)";ctx.fillRect(w*.04,top-unit*.02,w*.92,total+unit*.04);
      ctx.font=`700 ${Math.round(font)}px system-ui, sans-serif`;
      let wordOffset = 0;
      rows.forEach((row, i) => {
        const color = row.active ? "#d0f8d9" : "#d0d8d8";
        const word = row.active ? highlightedWord - wordOffset : -1;
        drawHighlightedWord(ctx, row.text, word, top + i * spacing + spacing / 2, w * .86, color);
        if (row.active) wordOffset += performanceWords(row.text).length;
      });
      ctx.font=`500 ${Math.round(unit*.036)}px system-ui, sans-serif`;ctx.fillStyle="#ffffff";
      englishRows.forEach((row,i)=>ctx.fillText(row,w/2,top+rows.length*spacing+(i+.5)*englishSpacing,w*.86));
      if(vocabulary){ctx.fillStyle="#f8d58a";drawFit(ctx,vocabulary.word+" = "+vocabulary.meaning,top+rows.length*spacing+englishRows.length*englishSpacing+vocabularyHeight/2,w*.84,unit*.023,700);}
      ctx.restore();
    }
    return;
  }
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#b5efc3';ctx.beginPath();ctx.arc(w*.10,h*.08,unit*.028,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#102b33';ctx.font='900 '+Math.round(unit*.032)+'px system-ui, sans-serif';ctx.fillText('F',w*.10,h*.081);
  ctx.fillStyle='#c5ecd5';drawFit(ctx,'F A L O W E N  M U S I C',h*.08,w*.65,unit*.027,800);
  ctx.fillStyle='#ffffff';ctx.font='800 '+Math.round(unit*.053)+'px system-ui, sans-serif';
  captionLines(ctx,title,w*.86).forEach((line,i)=>ctx.fillText(line,w/2,h*.17+i*unit*.06,w*.86));
  const edgeTime=time-clipStart, remaining=(clipLength||duration)-edgeTime;
  if(branding && (edgeTime<1.5 || remaining<1.5)){
    const intro=edgeTime<1.5;
    ctx.fillStyle='rgba(7,19,30,.92)';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#b5efc3';drawFit(ctx,'FALOWEN MUSIC',h*.32,w*.85,unit*.06,800);
    ctx.fillStyle='#fff';drawFit(ctx,intro?title:'Listen · Learn · Practise',h*.5,w*.86,unit*.065,800);
    ctx.fillStyle='#b9ccd0';drawFit(ctx,intro?[level,day!==''?'DAY '+day:''].filter(Boolean).join(' · '):'music.falowen.app',h*.68,w*.85,unit*.034,600);
    return;
  }
  const scene=scenes[findLyricScene(scenes,time)];
  if(scene){
    const active=activeVideoLyricIndex(scene,time);
    const spacing=h*(landscape?.115:.105),first=h*.46-(scene.lines.length-1)*spacing/2;
    scene.lines.forEach((line,i)=>{
      const y=first+i*spacing;
      ctx.save();
      if(i===active && motion!=="classic" && motion!=="minimal"){
        const start=scene.lineCues?.[i]?.start ?? scene.start;
        const phase=Math.max(0,Math.min(1,(time-start)/.28));
        ctx.translate(0,unit*.018*(1-phase));
      }
      if(i===active){ctx.fillStyle='rgba(181,239,195,.14)';ctx.fillRect(w*.06,y-unit*.035,w*.88,unit*.095);}
      ctx.fillStyle=i===active?'#c7f6d2':'#dce5e8';
      const weight=i===active?'800 ':'600 ';
      ctx.font=weight+Math.round(unit*(landscape?.068:.070))+'px system-ui, sans-serif';
      let rows=captionLines(ctx,line,w*.82);
      if(rows.length>1){ctx.font=weight+Math.round(unit*.05)+'px system-ui, sans-serif';rows=captionLines(ctx,line,w*.82);}
      rows.forEach((row,j)=>ctx.fillText(row,w/2,y+j*unit*.06,w*.82));
      ctx.restore();
    });
    const vocabulary=active>=0?learningWordForLine(scene.lines[active],learningWords):null;
    const english=active>=0?scene.englishLines?.[active]:'';
    if(english){
      ctx.fillStyle='#b4cbd0';drawFit(ctx,'ENGLISH',h*.70,w*.84,unit*.019,700);
      ctx.fillStyle='#eff5f3';ctx.font='500 '+Math.round(unit*.033)+'px system-ui, sans-serif';
      captionLines(ctx,english,w*.84).forEach((row,i)=>ctx.fillText(row,w/2,h*.75+i*unit*.043,w*.84));
    }
    if(vocabulary){ctx.fillStyle='#f8d58a';drawFit(ctx,vocabulary.word+' = '+vocabulary.meaning,h*.665,w*.84,unit*.023,700);}
  }else{ctx.fillStyle='#ffffff';drawFit(ctx,'Listen · Learn · Practise',h*.48,w*.85,unit*.05);}
  ctx.fillStyle='#b5efc3';drawFit(ctx,[level,day!==''?'DAY '+day:''].filter(Boolean).join('  ·  '),h*.85,w*.84,unit*.026,700);
  if(reviewNote){ctx.fillStyle='#c5d0ba';drawFit(ctx,reviewNote,h*.882,w*.84,unit*.017,500);}
  ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(w*.08,h*.91,w*.84,unit*.006);
  ctx.fillStyle='#b5efc3';ctx.fillRect(w*.08,h*.91,w*.84*Math.min(1,Math.max(0,(time-clipStart)/Math.max(1,clipLength||duration))),unit*.006);
  ctx.fillStyle='#b9ccd0';drawFit(ctx,'music.falowen.app',h*.955,w*.84,unit*.024,500);
}
export async function isRealMp4Blob(blob) {
  if (!blob || !/video\/mp4/.test(blob.type)) return false;
  const bytes = new Uint8Array(await blob.slice(0,12).arrayBuffer());
  return bytes.length >= 8 && String.fromCharCode(...bytes.slice(4,8)) === "ftyp";
}

// Shared by the public music API, course book and teacher slides.
export function timedLyricsPack(objectKey, lyrics, cues) {
  if (!/^music\/(a1|a2|b1|b2|c1|c2)\/day-(0[1-9]|1[0-9]|2[0-8])\/[^/]{1,150}\.mp3$/i.test(objectKey))
    throw Error("Choose the exact published MP3 object key.");
  const lines=videoLyricLines(lyrics);
  const checked=validateLyricCues(cues,lines);
  if (!lines.length || checked.length!==lines.length)
    throw Error("Mark every lyric line in order before exporting shared timing.");
  return {version:1,objectKey,lyrics,cues:checked};
}
