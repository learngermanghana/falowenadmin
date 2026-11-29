// Portable, recording-bound Rhubarb mouth cues. No network or video storage.
export const MOUTH_SHAPES=Object.freeze(["A","B","C","D","E","F","G","H","X"]);
export function validateLipSyncPack(pack, sha256, duration=0){
  if(!/^[a-f0-9]{64}$/.test(sha256||"") || pack?.version!==1 || pack.recordingSha256!==sha256)
    throw Error("Lip-sync belongs to a different recording. Verify the exact MP3.");
  const cues=pack.mouthCues;
  if(!Array.isArray(cues)||!cues.length||cues.length>50000)throw Error("Invalid mouth cue count.");
  let last=0;
  const mouthCues=cues.map(({start,end,value}={})=>{
    if(!Number.isFinite(start)||!Number.isFinite(end)||start<last||end<=start||end>7200||
        (duration>0&&end>duration+.15)||!MOUTH_SHAPES.includes(value))throw Error("Invalid or overlapping mouth cues.");
    last=end;return {start,end,value};
  });
  return {version:1,recordingSha256:sha256,mouthCues};
}
export function mouthShapeAt(cues=[],seconds=0){
  if(!Number.isFinite(seconds)||seconds<0)return "X";
  let lo=0,hi=cues.length-1;
  while(lo<=hi){const mid=(lo+hi)>>1,c=cues[mid];
    if(seconds<c.start)hi=mid-1;
    else if(seconds>=c.end)lo=mid+1;
    else return c.value;
  }
  return "X";
}
export async function recordingSha256(bytes){
  if(!globalThis.crypto?.subtle)throw Error("Recording verification requires a secure browser.");
  const digest=await globalThis.crypto.subtle.digest("SHA-256",bytes);
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
}
// Rhubarb shape definitions: closed, consonant, open mid, open wide,
// rounded, puckered, teeth-on-lip, tongue-raised, rest.
export function drawActorMouth(ctx,x,y,shape,mood="neutral"){
  const line=(a,b,c,d,color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();};
  const oval=(rx,ry,color,dy=0)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y+dy,rx,ry,0,0,Math.PI*2);ctx.fill();};
  if(shape==="X"||shape==="A"){line(x-6,y,x+6,y+(shape==="X"?(mood==="sad"?-2:mood==="happy"?2:0):0),"#382632",2.5);return;}
  const sizes={B:[8,2.8],C:[7,4.5],D:[6,7],E:[4.5,6],F:[3,4],G:[7,3.5],H:[6,5]};
  const [rx,ry]=sizes[shape]||sizes.B;
  oval(rx,ry,"#382632");
  if(["B","C","G","H"].includes(shape)){ctx.fillStyle="#fff0df";ctx.fillRect(x-rx*.75,y-ry*.6,rx*1.5,Math.min(2,ry));}
  if(shape==="H"||shape==="D")oval(rx*.52,ry*.28,"#d78380",ry*.45);
}
