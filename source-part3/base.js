const keys=new Set(),pointer=new Map(),pad={x:0,y:0},touch=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0;
let S,mode='title',prev=0,tick=0,firing=false,muted=false,ac=null,mix,padId=null;
let drawTick=-1,lastPrompt='',mayLock=false,init=false,history=[],sync=280;
function fit(){
 const a=$('app'),ar=a.clientWidth/a.clientHeight;
 wide=ar>=.8;
 const splash=!S;
 H=splash?(wide?350:588):(wide?228:360);
 W=round(H*ar);if(W>615){W=615;H=round(W/ar)}
 view.width=W;view.height=H;ctx.imageSmoothingEnabled=false;
 projection=wide?Math.min(W*.645,H*1.29):W*.78;
 imageData=ctx.createImageData(W,H);buffer=new Uint32Array(imageData.data.buffer);depth=new Float32Array(W);
 if(init){if(mode==='sun'){cinematic();return}if(splash){scene=landscape(W,H,!wide);showSky(tick)}else scene3(tick,S)}
}
function initSound(){
 if(document.hidden||muted)return;
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   mix=ac.createGain();mix.gain.value=.45;mix.connect(ac.destination);
   let a=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),b=a.getChannelData(0),r=rng(42);
   for(let i=0;i<b.length;i++)b[i]=(r()-.5)*.15;
   let source=ac.createBufferSource(),filter=ac.createBiquadFilter();source.buffer=a;source.loop=true;
   source.connect(filter);filter.type='lowpass';filter.frequency.value=670;filter.connect(mix);source.start()
  }
  if(!ac.onstatechange)ac.onstatechange=syncTheme;
  if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().then(syncTheme).catch(syncTheme);
  syncTheme()
 }catch(e){}
}
function tone(f,to,d=.12,volume=.12,kind='sine',wait=0){
 if(!ac||muted||!mix||document.hidden||ac.state==='closed')return;
 let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+wait;
 o.type=kind;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(v);v.connect(mix);o.start(t);o.stop(t+d+.02)
}
function call(){for(let j=0;j<3;j++){let f=j===2?164.81:220;tone(f,f,j===2?.74:.26,.16,'sine',j*.39);tone(f*2,f*2,j===2?.73:.28,.08,'triangle',j*.39)}}
function fresh(){
 const bots=[[5.35,7.46,0],[11.22,7.55,1],[13.5,4.55,1],[15.7,8.5,1],[22.9,7.42,2],[25.5,5.4,2],[26.7,9.4,2],[30,7.5,2],[47.3,7.5,4],[50.3,5.3,4],[54.2,9,4],[66,7.5,5]];
 S={x:1.83,y:7.5,a:0,hp:100,stage:0,clock:0,shots:0,kills:0,flash:0,kick:0,hurt:0,inv:0,time:0,balls:[],bots:bots.map(([x,y,stage],i)=>({x,y,spawnX:x,spawnY:y,stage,hp:i===11?30:i===9?18:i===7?15:2,maxHp:i===11?30:i===9?18:i===7?15:2,boss:i===7||i===9,echo:i===11,absorbed:0,skater:[5,8,10].includes(i),phase:0,shield:false,wait:1.5+(i%4)*.35,blink:0,lastAtk:-1,burst:0,burstT:0,burstKind:"burst",dashT:0,dashX:0,dashY:0,enraged:false,p2:false,p3:false,atkPlan:0,i})),packs:[{x:9.78,y:7.5},{x:16.8,y:7.52},{x:21.2,y:8.5},{x:27.4,y:5.3},{x:28,y:8.65},{x:46.5,y:9.5},{x:53.6,y:5.45},{x:60,y:5.4},{x:60,y:9.6},{x:69.1,y:7.52}],bits:[],sway:0,step:0,bob:0,move:0,lag:0,moving:false,cool:0,song:[],first:-1,answered:false,beat:.25,beats:0,eye:0,secret:false,seen:false,alert:0,assist:0,ghost:0,echoes:[],chase:0,fuses:0,files:0,route:null,log:[],victory:false,join:0};
 history=[];sync=280;deckPlan();fit()
}
function clearKeys(){
 keys.clear();pointer.clear();pad.x=pad.y=0;padId=null;firing=false;
 $('knob').style.transform='';
}
function set(v,on){$(v).hidden=!on}
function put(el,text){if($(el).textContent!==text)$(el).textContent=text}
function release(){
 if(document.pointerLockElement)document.exitPointerLock();
 clearKeys()
}
function panel(type,tag,heading,content,actions){
 mode=type;syncTheme();$('app').dataset.mode=type;release();set('scrim',true);set('ui',false);set('pause',false);set('front',false);set('foot',false);set('brand',false);
 const p=$('panel');p.innerHTML='<div class="tag">'+tag+'</div><h2 id="heading">'+heading+'</h2>'+content+'<div class="line"></div>';
 let line=p.querySelector('.line');
 for(const [text,callback] of actions){
  const b=document.createElement('button');b.className='btn'+(line.children.length?' alt':'');b.textContent=text;
  b.onclick=()=>{initSound();tone(450,280,.07,.05,'square');callback()};line.append(b)
 }
 p.scrollTop=0;p.querySelector('.line button').focus({preventScroll:true})
}
function home(){
 release();S=null;mode='title';syncTheme();$('app').dataset.mode='title';for(let id of ['cover','front','brand','foot'])set(id,true);
 for(let id of ['ui','scrim','pause'])set(id,false);
 set('continue',!!loadCheckpoint());fit()
}

// "The other frequency" / a distant 031 call over rain and the waterline.
// All tails wrap through the first bar so the loop has no break.
function coastTheme(rate){
 const beat=rate*60/78,n=round(32*beat),pcm=new Float32Array(n),rand=rng(3103);
 // A lookup oscillator keeps the first tap responsive on phones.
 const table=Float32Array.from({length:4096},(_,i)=>sin(i*TAU/4096));
 const wave=cycles=>table[(cycles*4096)&4095];
 let slow=0,spray=0,air=0;
 for(let i=0;i<n;i++){
  const hiss=2*rand()-1,phase=i/n;
  slow+=.019*(hiss-slow);air+=.12*(hiss-air);spray+=.48*(hiss-spray);
  const gust=.8+.17*wave(phase*3)+.16*wave(phase*7);
  pcm[i]=(.39*slow+.072*air)*gust+.034*(spray-hiss)+.018*spray
 }
 // Individual drops on metal, with a few louder ticks.
 const decayStep=Math.exp(-170/rate);
 for(let j=0;j<850;j++){
  const at=floor(rand()*n),freq=760+rand()*2900,vol=.04*rand()**3;
  let decay=vol;
  for(let i=0;i<rate*.035;i++){
   const t=i/rate;
   pcm[(at+i)%n]+=decay*(wave(freq*t*(1+2*t))+rand()-.5);decay*=decayStep
  }
 }
 function key(at,f,length,gain,attack,decay){
  const start=round(at*beat),len=round(length*beat);
  const curve=Float32Array.from({length:2049},(_,j)=>(1-j/2048)**decay);
  for(let i=0;i<len;i++){
   const t=i/rate,x=i/len,phase=f*t;
   const env=Math.min(1,t/attack,3*(1-x))*curve[floor(x*2048)];
   pcm[(start+i)%n]+=gain*env*(wave(phase)+.32*wave(phase*2.002)+.128*wave(phase*3-.0366))
  }
 }
 const bass=[73.42,58.27,87.31,65.41,73.42,58.27,65.41,55];
 for(let b=0;b<8;b++){
  const f=bass[b],at=b*4;
  key(at,f,5.4,.11,.31,1.15);
  key(at,f*3,5.75,.038,.8,1.24);
  key(at+.04,f*3.014,5.77,.032,.84,1.24);
  for(const off of [0,.75,2,2.5]){
   key(at+off,f*2,.63,off%2===0?.095:.053,.013,3.1);
   if(off%2===0)key(at+off,49,.49,.167,.018,2.2)
  }
 }
 for(const [at,f] of [[0,220],[.5,220],[1,164.81],[5,174.61],[6.5,146.83],[9,261.63],[11,220],[13,196],[16,440],[16.5,440],[17,329.63],[21,349.23],[22.5,293.66],[25,261.63],[26,196],[28.5,220],[30,138.59]]){
  key(at,f,2.2,.111,.048,2.6);key(at,f*2.003,1.1,.046,.012,2.95);
  key(at+.76,f,2.95,.042,.09,2);key(at+1.51,f,2.4,.023,.12,2.4)
 }
 // Smooth the wind's sample boundary without interrupting the sustained notes.
 const first=pcm[0],last=pcm[n-1];
 for(let i=1;i<=144;i++)pcm[n-i]+=(first-last)*(1-i/145);
 return pcm
}

// One scheduled, gapless loop per menu visit. The hardware clock runs
// independently of the frame rate. Leave the radio and gameplay mix alone.
let titleBuffer=null,titleSource=null;
function syncTheme(){
 const on=!muted&&ac?.state==='running'&&!document.hidden;
 const btn=$('sound');
 btn.setAttribute('aria-pressed',String(!!on));
 btn.setAttribute('aria-label',on?'Mute sound':mode==='title'?'Play music':'Enable sound');
 $('waves').setAttribute('d',on?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6l-6 6');
 const menu=mode==='title'||mode==='how'||mode==='intro';
 if(!menu||!mix){
  if(titleSource){
   const {source,level}=titleSource,t=ac.currentTime;
   level.gain.cancelScheduledValues(t);level.gain.setTargetAtTime(0,t,.024);
   source.stop(t+.14);titleSource=null
  }
  return
 }
 if(!on||titleSource)return;
 if(!titleBuffer){
  const samples=coastTheme(22050);
  titleBuffer=ac.createBuffer(1,samples.length,22050);
  titleBuffer.getChannelData(0).set(samples)
 }
 const source=ac.createBufferSource(),level=ac.createGain();
 source.loop=true;source.buffer=titleBuffer;
 level.gain.value=0;level.gain.setTargetAtTime(1.17,ac.currentTime,.055);
 source.connect(level);level.connect(mix);
 source.onended=()=>{source.disconnect();level.disconnect()};
 source.start();titleSource={source,level}
}
function titleAudioEvents(){
 const btn=$('sound');
 btn.onclick=()=>{
  const playing=!muted&&ac?.state==='running';
  muted=playing;
  if(!playing)initSound();
  if(mix){
   mix.gain.cancelScheduledValues(ac.currentTime);
   mix.gain.setTargetAtTime(playing?0:.45,ac.currentTime,.008)
  }
  syncTheme()
 };
 // The sound button owns its click. Never unlock on its pointerup and
 // then immediately mute on the synthetic click fired by mobile browsers.
 const unlock=e=>{
  if((e.type==='keydown'&&(e.repeat||e.ctrlKey||e.altKey||e.metaKey))||
     btn.contains(e.target)||document.hidden||muted||ac?.state==='running')return;
  initSound()
 };
 for(const type of ['pointerup','touchend','click','keydown'])
  document.addEventListener(type,unlock,{capture:true,passive:true});
}
