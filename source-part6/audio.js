// A low-volume, original signal motif and short confirmation cues.
// Audio starts only through the sound control, so the map is playable muted.
function commandAudio() {
  let context=null, bus=null, enabled=false, beat=0, nextBeat=0;
  const pattern=[50,57,62,57,53,60,65,60,55,62,67,62,53,60,65,57];
  const tone=(hz,type,volume,length,when)=>{
    const osc=context.createOscillator(), gain=context.createGain();
    osc.type=type;osc.frequency.value=hz;
    gain.gain.setValueAtTime(.0001,when);
    gain.gain.exponentialRampToValueAtTime(volume,when+.025);
    gain.gain.exponentialRampToValueAtTime(.0001,when+length);
    osc.connect(gain).connect(bus);
    osc.onended=()=>{osc.disconnect();gain.disconnect()};
    osc.start(when);osc.stop(when+length+.01);
  };
  async function set(value) {
    enabled=value;
    try{
      if(enabled&&!context){
        context=new (window.AudioContext||window.webkitAudioContext)();
        bus=context.createGain();bus.gain.value=0;bus.connect(context.destination);
      }
      if(context&&enabled&&!document.hidden)await context.resume();
      if(bus)bus.gain.setTargetAtTime(enabled&&!document.hidden?.53:0,context.currentTime,.035);
    }catch{enabled=false}
    return enabled;
  }
  function suspend(){
    if(!context)return;
    context.suspend().catch(()=>{});
    nextBeat=0;
  }
  function resume() {if(enabled)set(true)}
  function cue(ordered=true){
    if(!enabled||context?.state!=='running'||document.hidden)return;
    const t=context.currentTime;
    tone(ordered?468:163,'triangle',.11,.145,t);
    if(ordered)tone(702,'sine',.075,.24,t+.072);
  }
  function update(running){
    if(!enabled||!running||context?.state!=='running'||document.hidden)return;
    const t=context.currentTime;
    if(nextBeat>t+.08)return;
    nextBeat=Math.max(t+.035,nextBeat);
    const h=440*2**((pattern[beat%pattern.length]-69)/12);
    tone(h,'triangle',.023,.63,nextBeat);
    if(beat%4===0)tone(h*.5,'sine',.061,1.2,nextBeat);
    if(beat%8===5)tone(h*2,'sine',.028,.48,nextBeat+.06);
    beat++;
    nextBeat+=.44;
  }
  return {set,suspend,resume,cue,update};
}
