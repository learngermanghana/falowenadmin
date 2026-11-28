import { useEffect, useMemo, useRef, useState } from 'react';
import { activeLyricIndex, hasCompleteSongTiming, lyricLines } from '../utils/songLyrics.js';
import { buildStoryPlan, chooseStoryScene, drawStoryScene, storyAction, storyMood, storyAtmosphere } from '../utils/musicStoryAnimation.js';
import './TeachingSongAnimation.css';

// The visual follows the existing audio element; it never starts another player.
export default function TeachingSongAnimation({audioRef, title='', lyrics='', cues=[], timingStatus='', language='de'}) {
  const canvas=useRef(null);
  const [showLyrics,setShowLyrics]=useState(false);
  const lines=useMemo(()=>lyricLines(lyrics),[lyrics]);
  const timed=hasCompleteSongTiming(cues,lyrics);
  useEffect(()=>{ if (!timed) setShowLyrics(false); },[timed]);
  useEffect(()=>{
    const player=audioRef.current, ctx=canvas.current?.getContext('2d');
    if (!player || !ctx) return undefined;
    let frame=0;
    const draw=()=>{
      const time=Number.isFinite(player.currentTime)?player.currentTime:0;
      const i=timed ? activeLyricIndex(cues,time) : -1;
      const line=i>=0?lines[i]:'';
      const key=line ? buildStoryPlan([{lines:[line],start:0}],{title})[0].key : chooseStoryScene({title});
      drawStoryScene(ctx,key,time,'',{action:storyAction(line),mood:storyMood(line),...storyAtmosphere(line)});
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
    {!timed && <small>{sw?'Maneno yanayofuata sauti hayapatikani bado.':'Synchronisierter Liedtext ist für diese Aufnahme noch nicht verfügbar.'}</small>}
    {showLyrics && timingStatus==='estimated' && <small>{sw?'Muda wa maneno umekadiriwa; tafadhali kagua.':'Zeitmarken sind geschätzt und sollten beim Hören geprüft werden.'}</small>}
  </div>;
}
