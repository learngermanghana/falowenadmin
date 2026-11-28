import { activeLyricIndex } from './songLyrics.js';

// Read a short RMS window from the decoded recording at the player's clock.
// This follows seeks and playback-rate changes without altering audible playback.
export function lipEnergy(buffer, time, {playing=true, cues=[], timed=false}={}) {
  if (!playing || !buffer || !Number.isFinite(time) || time < 0 || (timed && activeLyricIndex(cues,time)<0)) return 0;
  const rate=buffer.sampleRate, start=Math.floor(time*rate), count=Math.max(1,Math.floor(rate*.055));
  if(!Number.isFinite(rate)||rate<=0||start>=buffer.length)return 0;
  let sum=0,n=0;
  for(let c=0;c<buffer.numberOfChannels;c++){
    const data=buffer.getChannelData(c);
    for(let i=start;i<Math.min(start+count,data.length);i+=4){sum+=data[i]*data[i];n++;}
  }
  if(!n)return 0;
  return Math.max(0,Math.min(1,(Math.sqrt(sum/n)-.02)*5));
}

// Only the public music download endpoint is read; never fetch arbitrary URLs.
export function lipAnalysisUrl(src) {
  try {
    const url=new URL(src);
    if(url.origin!=='https://www.falowen.app'||url.pathname!=='/api/music'||!url.searchParams.get('track'))return '';
    url.searchParams.set('download','1');return url.href;
  } catch {return '';}
}
