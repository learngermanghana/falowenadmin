import React, { useEffect, useRef, useState } from "react";

export default function GameSoundtrack({level, day, language="de"}) {
  const [track,setTrack]=useState(null);
  const [playing,setPlaying]=useState(false);
  const [failed,setFailed]=useState(false);
  const audio=useRef(null);
  const sw=language==="sw";
  useEffect(()=>{
    const controller=new AbortController();
    setTrack(null);setFailed(false);setPlaying(false);
    fetch("https://www.falowen.app/music/catalog.json",{signal:controller.signal}).then(r=>{
      if(!r.ok)throw Error("catalog");return r.json();
    }).then(data=>{
      const matches=(Array.isArray(data.tracks)?data.tracks:[]).filter(song=>{
        try {
          const url=new URL(song.audioUrl);
          return song.level===String(level).toUpperCase() && Number(song.day)===Number(day) &&
            song.slides!==false && song.approved===true && (sw ? /swahili|kiswahili/i.test(song.language||"") : !/swahili|kiswahili/i.test(song.language||"")) &&
            url.protocol==="https:" && !/(^|\.)r2\.cloudflarestorage\.com$/i.test(url.hostname);
        } catch {return false;}
      });
      if(!controller.signal.aborted)setTrack(matches[0]||null);
    }).catch(()=>{});
    return ()=>controller.abort();
  },[level,day,sw]);
  useEffect(()=>{
    const el=audio.current;
    if(!el)return;
    el.volume=.18;
    const pause=()=>el.pause();
    const hidden=()=>{if(document.hidden)pause();};
    const otherAudio=event=>{if(event.target!==el && event.target instanceof HTMLMediaElement)pause();};
    document.addEventListener("play",otherAudio,true);
    document.addEventListener("falowen:game-listen",pause);
    document.addEventListener("visibilitychange",hidden);
    window.addEventListener("pagehide",pause);
    return ()=>{
      pause();window.removeEventListener("pagehide",pause);document.removeEventListener("play",otherAudio,true);
      document.removeEventListener("falowen:game-listen",pause);
      document.removeEventListener("visibilitychange",hidden);
    };
  },[track]);
  if(!track)return null;
  async function toggle(){
    const el=audio.current;if(!el)return;
    if(!el.paused){el.pause();return;}
    try{if(failed||el.error)el.load();setFailed(false);await el.play();}catch{if(audio.current===el)setFailed(true);}
  }
  return <div className="game-soundtrack">
    <button type="button" data-game-silent="" aria-pressed={playing} onClick={toggle}>
      {playing?(sw?"Sitisha muziki":"Musik pausieren"):(sw?"Cheza muziki":"Musik abspielen")}
    </button>
    <span>{track.title}</span>
    <audio ref={audio} src={track.audioUrl} preload="none" loop onPlay={()=>setPlaying(true)}
      onPause={()=>setPlaying(false)} onError={()=>{setFailed(true);setPlaying(false);}} />
    {failed&&<small role="status">{sw?"Muziki haupatikani.":"Musik nicht verfügbar."}</small>}
  </div>;
}
