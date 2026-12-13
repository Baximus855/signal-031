let context=null,mix=null,wind=null,windFilter=null,musicBeat=0,musicTime=0,radio=null,tapeBuffer=null,tapeLoading=null,radioToken=0,radioTimers=[],radioCleanup=null;
let audioOn=true;
try{audioOn=localStorage.getItem('031.ii.sound')!=='off'}catch(e){}
const hz=n=>440*2**((n-69)/12);
function blip(f,d=.09,type='square',v=.04,start=0,end=0){
 if(!audioOn||!context||context.state!=='running'||document.hidden)return;
 const a=context,t=a.currentTime+start,o=a.createOscillator(),env=a.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);
 if(end)o.frequency.exponentialRampToValueAtTime(end,t+d);
 env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(v,t+.01);
 env.gain.setValueAtTime(v,t+d*.42);env.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(env);env.connect(mix);o.start(t);o.stop(t+d+.01)
}
function audioInit(){
 if(!audioOn)return;
 try{
  if(context){if(context.state==='suspended')context.resume().catch(()=>{});if(musicTime>context.currentTime+1)musicTime=context.currentTime+.2;return}
  const a=context=new (window.AudioContext||window.webkitAudioContext)();
  if(a.state==='suspended')a.resume().catch(()=>{});
  mix=a.createGain();mix.gain.value=.57;mix.connect(a.destination);
  const buff=a.createBuffer(1,44100*4,44100),samples=buff.getChannelData(0);
  for(let k=0;k<samples.length;k++)samples[k]=Math.random()*2-1;
  let src=a.createBufferSource();src.buffer=buff;src.loop=true;
  windFilter=a.createBiquadFilter();windFilter.frequency.value=630;windFilter.type='lowpass';wind=a.createGain();wind.gain.value=.1;
  src.connect(windFilter);windFilter.connect(wind);wind.connect(mix);src.start();
  musicTime=a.currentTime+.35;
 }catch(e){audioOn=false;updateSound()}
}
function score(t){
 if(!audioOn||!context||context.state!=='running'||document.hidden)return;
 const a=context;
 windFilter.frequency.setTargetAtTime([680+sin(t*1.4)*340,269,400][S.room],a.currentTime,.3);
 wind.gain.setTargetAtTime([.18,.065,.103][S.room],a.currentTime,.45);
 if(a.currentTime<musicTime||radio)return;
 musicTime=a.currentTime+.335;
 const m=musicBeat++%32;
 const seq=[[62,69,74,76,77,76,69,65,58,65,72,74,77,76,69,72],[57,64,69,72,76,71,64,67,53,60,65,69,72,69,64,60],[50,57,64,69,70,69,65,57,46,53,60,62,65,64,53,57]][S.room];
 let n=seq[Math.floor(m/2)];
 if(m%8===0)blip(hz(n-12),2.7,'triangle',.097);
 if(m%2===0&&m!==22)blip(hz(n),.93,'triangle',.037);
 if(m%8===2||m===12){blip(hz(n+12),.43,'sine',.022);blip(hz(n+12),.29,'sine',.012,.43)}
 if(S.room===2&&m%5===0)blip(490,.11,'sine',.021,0,1100)
}
function chime(){[62,69,74,77,81].forEach((n,i)=>blip(hz(n),.5,'triangle',.145,i*.105))}
function knock(long=false,wait=0){
 blip(long?164.81:220,long?.85:.22,'triangle',.26,wait);
 blip(long?330:440,long?.82:.19,'sine',.097,wait)
}
function clack(){blip(520,.081,'square',.039,0,150)}
function misfire(){blip(177,.18,'triangle',.2,0,124);blip(124,.35,'triangle',.2,.17,93)}
function waterFX(){for(let i=0;i<6;i++)blip(200+110*Math.random(),.116,'sine',.065,i*.058,490+Math.random()*380)}
function loadTape(){
 if(tapeBuffer)return Promise.resolve(tapeBuffer);
 if(!tapeLoading){
  const ac=context;
  if(!ac)return Promise.reject(new Error('No audio'));
  tapeLoading=fetch('./Needle-Point.wav')
   .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer()})
   .then(buf=>ac.decodeAudioData(buf))
   .then(decoded=>{tapeBuffer=decoded;return decoded})
   .catch(e=>{tapeLoading=null;throw e});
 }
 return tapeLoading;
}
function sample(cb){
 if(!audioOn){if(cb&&cb.onMuted)cb.onMuted();return}
 if(!context)audioInit();
 if(!context){if(cb&&cb.onMuted)cb.onMuted();return}
 stopRadio();
 const tok=++radioToken;
 const startNow=b=>{
  if(!audioOn||!context||tok!==radioToken)return;
  if(document.hidden){
   const onVis=()=>{
    if(document.hidden||tok!==radioToken)return;
    document.removeEventListener('visibilitychange',onVis);
    if(radioCleanup===clean)radioCleanup=null;
    startNow(b);
   };
   const clean=()=>document.removeEventListener('visibilitychange',onVis);
   radioCleanup=clean;
   document.addEventListener('visibilitychange',onVis);
   return;
  }
  const launch=()=>{
   if(!audioOn||!context||document.hidden||tok!==radioToken)return;
   const playing=context.createBufferSource();
   playing.buffer=b;playing.connect(mix);radio=playing;
   const t0=context.currentTime;
   playing.onended=()=>{if(radio===playing)radio=null;if(cb&&cb.onEnded&&tok===radioToken)cb.onEnded()};
   playing.start();
   if(cb&&cb.onStart)cb.onStart(b.duration||8,t0);
  };
  if(context.state==='suspended')context.resume().then(launch).catch(()=>{if(cb&&cb.onFallback&&tok===radioToken)cb.onFallback()});
  else launch();
 };
 loadTape().then(startNow).catch(()=>{
  if(tok!==radioToken)return;
  if(cb&&cb.onFallback)cb.onFallback();
  if(!audioOn||!context)return;
  [false,false,true].forEach((l,i)=>{
   radioTimers.push(setTimeout(()=>{
    if(audioOn&&context&&context.state==='running'&&!document.hidden&&tok===radioToken)knock(l,0);
   },i*1000));
  });
 });
}
function stopRadio(){
 radioToken++;
 while(radioTimers.length)clearTimeout(radioTimers.pop());
 if(radioCleanup){radioCleanup();radioCleanup=null}
 if(radio){try{radio.stop()}catch(e){}radio=null}
}
function ensureSound(){
 if(audioOn)return false;
 audioOn=true;audioInit();
 if(context&&mix)mix.gain.setTargetAtTime(.57,context.currentTime,.02);
 try{localStorage.setItem('031.ii.sound','on')}catch(e){}
 updateSound();return true
}
function updateSound(){
 id('audio').innerHTML=icon(audioOn?'sound':'mute');id('audio').setAttribute('aria-label',audioOn?'Turn sound off':'Turn sound on');
 id('audio').setAttribute('aria-pressed',String(audioOn))
}
function toggleSound(){
 audioOn=!audioOn;if(!audioOn)stopRadio();audioInit();
 if(context&&mix)mix.gain.setTargetAtTime(audioOn?.57:0,context.currentTime,.02);
 try{localStorage.setItem('031.ii.sound',audioOn?'on':'off')}catch(e){}
 updateSound();if(audioOn)blip(660,.17,'triangle',.10)
}
