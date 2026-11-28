import { useEffect, useMemo, useRef, useState } from 'react';
import { activeLyricIndex, hasCompleteSongTiming, lyricLines } from '../utils/songLyrics.js';
import { buildStoryPlan, chooseStoryScene, drawStoryScene, storyAction, storyMood, storyAtmosphere } from '../utils/musicStoryAnimation.js';
import { lipAnalysisUrl, lipEnergy } from '../utils/teachingLipSync.js';
import './TeachingSongAnimation.css';

// The visual follows the existing audio element; it never starts another player.
export default function TeachingSongAnimation({audioRef, title='', lyrics='', cues=[], timingStatus='', language='de'}) {
  const canvas=useRef(null);
  const [showLyrics,setShowLyrics]=useState(false);
  const [lipStatus,setLipStatus]=useState('idle');
  const bufferRef=useRef(null);
  const lines=useMemo(()=>lyricLines(lyrics),[lyrics]);
  const timed=hasCompleteSongTiming(cues,lyrics);
  useEffect(()=>{ if (!timed) setShowLyrics(false); },[timed]);
  // Analyze a separate public download only after playback starts. The original
  // media element is never routed through Web Audio, so a blocked CORS request
  // cannot mute class audio. Playback continues if analysis is unavailable.
  useEffect(()=>{
    const player=audioRef.current;
    if(!player)return undefined;
    const controller=new AbortController();let started=false,context=null,disposed=false;
    bufferRef.current=null;setLipStatus('idle');
    const load=async()=>{
      if(started)return;started=true;
      const url=lipAnalysisUrl(player.currentSrc || player.src);
      const AudioContextClass=window.AudioContext || window.webkitAudioContext;
      if(!url||!AudioContextClass){setLipStatus('unavailable');return;}
      setLipStatus('loading');
      try {
        const response=await fetch(url,{signal:controller.signal});
        if(!response.ok)throw Error('Audio analysis unavailable');
        const declared=Number(response.headers.get('content-length'));
        if(declared>40000000)throw Error('Audio too large');
        const bytes=await response.arrayBuffer();
        if(bytes.byteLength>40000000)throw Error('Audio too large');
        context=new AudioContextClass();
        const decoded=await context.decodeAudioData(bytes);
        if(decoded.duration>600)throw Error('Audio too long');
        if(!disposed){bufferRef.current=decoded;setLipStatus('ready');}
      } catch {if(!disposed&&!controller.signal.aborted)setLipStatus('unavailable');}
      finally {if(context){context.close().catch(()=>{});context=null;}}
    };
    player.addEventListener('play',load);if(!player.paused&&!player.ended)load();
    return ()=>{disposed=true;controller.abort();player.removeEventListener('play',load);bufferRef.current=null;if(context)context.close().catch(()=>{});};
  },[audioRef,title]);
  useEffect(()=>{
    const player=audioRef.current, ctx=canvas.current?.getContext('2d');
    if (!player || !ctx) return undefined;
    let frame=0;
    const draw=()=>{
      const time=Number.isFinite(player.currentTime)?player.currentTime:0;
      const i=timed ? activeLyricIndex(cues,time) : -1;
      const line=i>=0?lines[i]:'';
      const key=line ? buildStoryPlan([{lines:[line],start:0}],{title})[0].key : chooseStoryScene({title});
      const energy=lipEnergy(bufferRef.current,time,{playing:!player.paused&&!player.ended,cues,timed});
      drawStoryScene(ctx,key,time,'',{action:storyAction(line),mood:storyMood(line),energy,...storyAtmosphere(line)});
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,ctx.canvas.width,52);
      ctx.font='bold 24px sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(title,ctx.canvas.width/2,34,ctx.canvas.width-30);
      if(showLyrics && line){
        ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect(0,ctx.canvas.height-84,ctx.canvas.width,84);
        ctx.fillStyle='#fff';ctx.font='bold 26px sans-serif';ctx.fillText(line,ctx.canvas.width/2,ctx.canvas.height-34,ctx.canvas.width-36);
      }
    };
    const tick=()=>{draw();if(!player.paused&&!player.ended)frame=requestAnimationFrame(tick);};
    const start=()=>{cancelAnimationFrame(frame);tick();};
    const refresh=()=>{draw();};
    player.addEventListener('play',start);player.addEventListener('pause',refresh);
    player.addEventListener('seeked',refresh);player.addEventListener('ended',refresh);player.addEventListener('loadedmetadata',refresh);
    draw();if(!player.paused&&!player.ended)start();
    return ()=>{cancelAnimationFrame(frame);player.removeEventListener('play',start);player.removeEventListener('pause',refresh);player.removeEventListener('seeked',refresh);player.removeEventListener('ended',refresh);player.removeEventListener('loadedmetadata',refresh);};
  },[audioRef,title,lines,cues,timed,showLyrics]);
  const sw=language==='sw';
  return <div className="teaching-song-animation">
    <canvas ref={canvas} width="640" height="360" role="img" aria-label={sw?'Uhuishaji wa wimbo':'Liedanimation'} />
    <label><input type="checkbox" checked={showLyrics} disabled={!timed} onChange={e=>setShowLyrics(e.target.checked)}/>{sw?' Onyesha maneno':' Liedtext anzeigen'}</label>
    {lipStatus==='unavailable' && <small>{sw?'Mwendo wa mdomo haupatikani kwa rekodi hii.':'Mundbewegung ist für diese Aufnahme nicht verfügbar.'}</small>}
    {!timed && <small>{sw?'Maneno yanayofuata sauti hayapatikani bado.':'Synchronisierter Liedtext ist für diese Aufnahme noch nicht verfügbar.'}</small>}
    {showLyrics && timingStatus==='estimated' && <small>{sw?'Muda wa maneno umekadiriwa; tafadhali kagua.':'Zeitmarken sind geschätzt und sollten beim Hören geprüft werden.'}</small>}
  </div>;
}
