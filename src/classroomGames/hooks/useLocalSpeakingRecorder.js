// Disable microphone capture on shared classroom screens.
const noop=()=>{};
export default function useLocalSpeakingRecorder(){return {supported:false,status:'idle',url:'',error:'',start:noop,stop:noop,clear:noop};}
