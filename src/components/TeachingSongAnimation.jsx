import { drawHighlightedWord, estimateWordStarts, wordAtTime } from "../utils/musicPerformance.js";
import { vocabularyHighlight, vocabularyProps, vocabularyLabels } from "../utils/musicVocabularyProps.js";
import { drawFriendGrammar, friendSongKey } from '../utils/musicFriendGrammar.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { activeLyricIndex, hasCompleteSongTiming, lyricLines } from '../utils/songLyrics.js';
import { musicLead, buildStoryPlan, chooseStoryScene, drawStoryScene, resolveStoryBeat, storyAtmosphere } from '../utils/musicStoryAnimation.js';
import { animationBackgroundIds, loadAnimationBackgrounds } from '../utils/musicAnimationBackgrounds.js';
import './TeachingSongAnimation.css';

// The visual follows the existing audio element; it never starts another player.
export default function TeachingSongAnimation({audioRef, title='', objectKey='', lyrics='', cues=[], timingStatus='', language='de'}) {
  const canvas=useRef(null);
  const lyricCanvas=useRef(null);
  const [showLyrics,setShowLyrics]=useState(false);
  const lines=useMemo(()=>lyricLines(lyrics),[lyrics]);
  const timed=hasCompleteSongTiming(cues,lyrics);
  const plan=useMemo(()=>timed?buildStoryPlan([{lines,start:cues[0]?.start||0,lineCues:cues}],{title,objectKey}):[{key:chooseStoryScene({title,objectKey}),start:0,props:vocabularyProps(title),labels:vocabularyLabels(title)}], [timed,cues,lines,title,objectKey]);
  const ids=animationBackgroundIds(plan).join(",");
  const [backgrounds,setBackgrounds]=useState({});
  useEffect(()=>{
    let live=true;
    loadAnimationBackgrounds(ids.split(",")).then(images=>{if(live)setBackgrounds(images);});
    return()=>{live=false;};
  },[ids]);
  useEffect(()=>{ if (!timed) setShowLyrics(false); },[timed]);
  useEffect(()=>{
    const player=audioRef.current, ctx=canvas.current?.getContext('2d');
    if (!player || !ctx) return undefined;
    let frame=0;
    const draw=()=>{
      const time=Number.isFinite(player.currentTime)?player.currentTime:0;
      const i=timed && !player.ended ? activeLyricIndex(cues,time) : -1;
      const line=i>=0?lines[i]:'';
      const beat=resolveStoryBeat(plan[0],time);
      const highlights=vocabularyHighlight({line,cue:cues[i],nextStart:cues[i+1]?.start,time,objectKey});
      if(objectKey===friendSongKey) drawFriendGrammar(ctx,line,i>=0?time-cues[i].start:0,backgrounds,time);
      else drawStoryScene(ctx,beat.key,time,'',{backgrounds,character:musicLead(title,language),action:beat.action,mood:beat.mood,props:beat.props,labels:beat.labels,
        shopping:beat.shopping,beatStart:beat.start,beatEnd:beat.end,route:beat.route,search:beat.search,weather:beat.weather,journey:beat.journey,dog:beat.dog,greeting:beat.greeting,interview:beat.interview,highlights,...storyAtmosphere(line)});
      if(objectKey!==friendSongKey){
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,ctx.canvas.width,104);
      ctx.font='bold 48px sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(title,ctx.canvas.width/2,68,ctx.canvas.width-60);
      }
      const strip=lyricCanvas.current;
      if(!strip)return;
      const hide=!line;
      if(strip.hidden!==hide)strip.hidden=hide;
      if(hide)return;
      const caption=strip.getContext("2d");
      if(showLyrics && caption){
        caption.fillStyle="#102739";
        caption.fillRect(0,0,1280,108);
        caption.font="bold 48px sans-serif";
        caption.textAlign="center";
        caption.textBaseline="middle";
        if(line){
          const starts=estimateWordStarts(line,cues[i],cues[i+1]?.start,player.duration);
          drawHighlightedWord(caption,line,wordAtTime(starts,time),54,1210,"#fff");
        }
      }
    };
    const tick=()=>{draw();if(!player.paused&&!player.ended)frame=requestAnimationFrame(tick);};
    const start=()=>{cancelAnimationFrame(frame);tick();};
    const refresh=()=>{draw();};
    player.addEventListener('play',start);player.addEventListener('pause',refresh);
    player.addEventListener('seeked',refresh);player.addEventListener('ended',refresh);player.addEventListener('loadedmetadata',refresh);
    draw();if(!player.paused&&!player.ended)start();
    return ()=>{cancelAnimationFrame(frame);player.removeEventListener('play',start);player.removeEventListener('pause',refresh);player.removeEventListener('seeked',refresh);player.removeEventListener('ended',refresh);player.removeEventListener('loadedmetadata',refresh);};
  },[audioRef,title,objectKey,lines,cues,timed,showLyrics,plan,backgrounds,language]);
  const sw=language==='sw';
  return <div className="teaching-song-animation">
    <canvas ref={canvas} width="1280" height="720" role="img" aria-label={sw?'Uhuishaji wa wimbo':'Liedanimation'} />
    {showLyrics && timed && <canvas className="song-caption-strip" ref={lyricCanvas} width="1280" height="108" aria-label={sw?"Maneno ya wimbo":"Liedtext"} />}
    <label className="song-lyrics-toggle"><input type="checkbox" checked={showLyrics} disabled={!timed} onChange={e=>setShowLyrics(e.target.checked)}/>{sw?' Onyesha maneno':' Liedtext anzeigen'}</label>
    {timed && showLyrics && timingStatus!=='estimated' && <small>{sw?'Muda wa kila neno umekadiriwa.':'Die Wortzeiten sind geschätzt.'}</small>}
    {!timed && <small>{sw?'Maneno yanayofuata sauti hayapatikani bado.':'Synchronisierter Liedtext ist für diese Aufnahme noch nicht verfügbar.'}</small>}
    {showLyrics && timingStatus==='estimated' && <small>{sw?'Muda wa maneno umekadiriwa; tafadhali kagua.':'Zeitmarken sind geschätzt und sollten beim Hören geprüft werden.'}</small>}
  </div>;
}
