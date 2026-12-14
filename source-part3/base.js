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
 if(muted)return;
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   mix=ac.createGain();mix.gain.value=.45;mix.connect(ac.destination);
   let a=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),b=a.getChannelData(0),r=rng(42);
   for(let i=0;i<b.length;i++)b[i]=(r()-.5)*.15;
   let source=ac.createBufferSource(),filter=ac.createBiquadFilter();source.buffer=a;source.loop=true;
   source.connect(filter);filter.type='lowpass';filter.frequency.value=670;filter.connect(mix);source.start()
  }
  if(ac&&(ac.state==='suspended'||ac.state==='interrupted'))ac.resume().catch(()=>{})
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
 S={x:1.83,y:7.5,a:0,hp:100,stage:0,clock:0,shots:0,kills:0,flash:0,kick:0,hurt:0,inv:0,time:0,balls:[],bots:bots.map(([x,y,stage],i)=>({x,y,spawnX:x,spawnY:y,stage,hp:i===11?14:i===7?7:i===9?3:2,boss:i===7,echo:i===11,absorbed:0,skater:[5,8,10].includes(i),phase:0,shield:false,wait:2+(i%4)*.42,blink:0,i})),packs:[{x:9.78,y:7.5},{x:16.8,y:7.52},{x:21.2,y:8.5},{x:27.4,y:5.3},{x:28,y:8.65},{x:46.5,y:9.5},{x:53.6,y:5.45},{x:60,y:5.4},{x:60,y:9.6},{x:69.1,y:7.52}],bits:[],sway:0,step:0,bob:0,move:0,lag:0,moving:false,cool:0,song:[],first:-1,answered:false,beat:.25,beats:0,eye:0,secret:false,seen:false,alert:0,assist:0,ghost:0,echoes:[],chase:0,fuses:0,files:0,route:null,log:[],victory:false,join:0};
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
 mode=type;$('app').dataset.mode=type;release();set('scrim',true);set('ui',false);set('pause',false);set('front',false);set('foot',false);set('brand',false);
 const p=$('panel');p.innerHTML='<div class="tag">'+tag+'</div><h2 id="heading">'+heading+'</h2>'+content+'<div class="line"></div>';
 let line=p.querySelector('.line');
 for(const [text,callback] of actions){
  const b=document.createElement('button');b.className='btn'+(line.children.length?' alt':'');b.textContent=text;
  b.onclick=()=>{initSound();tone(450,280,.07,.05,'square');callback()};line.append(b)
 }
 p.scrollTop=0;p.querySelector('.line button').focus({preventScroll:true})
}
function home(){
 release();S=null;mode='title';$('app').dataset.mode='title';for(let id of ['cover','front','brand','foot'])set(id,true);
 for(let id of ['ui','scrim','pause'])set(id,false);
 set('continue',!!loadCheckpoint());fit()
}
