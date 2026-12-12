// Local onset envelope, sampled every 10 ms. No recording bytes leave the browser.
export function detectPulse(buffer) {
  if (!buffer || !(buffer.duration >= 4 && buffer.duration <= 600)) return null;
  const channels = Array.from({length: Math.min(2,buffer.numberOfChannels)}, (_,i) => buffer.getChannelData(i));
  const hop = buffer.sampleRate / 100;
  const flux = new Float32Array(Math.floor(buffer.duration*100));
  let prior = 0, total = 0;
  for (let i=0;i<flux.length;i++) {
    let energy = 0;
    const end = Math.floor((i+1)*hop);
    for(const samples of channels) {
      for(let j=Math.floor(i*hop);j<end;j+=4) energy += samples[j]*samples[j];
    }
    const level = Math.log1p(40*Math.sqrt(energy*4/hop));
    flux[i] = Math.max(0,level-prior-.025);
    prior = level;
    total += flux[i]**2;
  }
  if(total<.1) return null;
  // Autocorrelation over 72–158 BPM. Prefer the shorter period on close ties.
  let period=0, best=.16;
  for(let lag=38;lag<=83;lag++){
    let score=0;
    for(let i=lag;i<flux.length;i++) score+=flux[i]*flux[i-lag];
    if(score/total>best){best=score/total;period=lag;}
  }
  if(!period) return null;
  let first=0, peak=0;
  for(let i=0;i<flux.length;i++){
    if(flux[i]>peak){peak=flux[i];first=i;}
  }
  // Snap to nearby transients in both directions to avoid cumulative tempo drift.
  const beats=[first];
  let hits=1;
  for(const direction of [-1,1]){
    const side=[];
    let previous=first;
    for(let target=first+direction*period;target>=0 && target<flux.length;target=previous+direction*period){
      let pick=target, strength=0;
      for(let j=Math.max(0,target-5);j<=Math.min(flux.length-1,target+5);j++){
        const value=flux[j]*(1-Math.abs(target-j)*.1);
        if(value>strength){strength=value;pick=j;}
      }
      if(strength>peak*.06) hits++;
      else pick=target;
      side.push(pick);
      previous=pick;
    }
    if(direction<0) beats.unshift(...side.reverse());
    else beats.push(...side);
  }
  if(hits<5 || hits<beats.length*.42) return null;
  return {bpm:Math.round(6000*(beats.length-1)/(beats.at(-1)-beats[0])),beats:beats.map(n=>n/100)};
}

export function beatPosition(grid,time){
  const marks=grid?.beats;
  if(!marks || marks.length<2) return null;
  let lo=0,hi=marks.length-1;
  while(hi-lo>1){
    const mid=(hi+lo)>>1;
    if(marks[mid]<=time)lo=mid;
    else hi=mid;
  }
  return lo+(time-marks[lo])/(marks[hi]-marks[lo]);
}
