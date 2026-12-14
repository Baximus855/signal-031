const show=(id,on)=>{$(id).hidden=!on},put=(id,str)=>{if($(id).textContent!==str)$(id).textContent=str};
const keymap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'brake',KeyS:'brake',Space:'boost',ShiftLeft:'boost',ShiftRight:'boost',ArrowUp:'boost',KeyW:'boost'};
const touch=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const saveName='onyx.signal031.slipstream.v1';
let pausedView='title';
let S4=createRace(),mode='title',ready=false,lastTick=-1,time=0,age=0,countdown=0,lapStamp=0,displayInterval=-1,best=0;
const held=new Set(),sticks=new Map(),playKeys={left:false,right:false,brake:false,boost:false,analog:null};
const leftTime=n=>(floor(max(0,n)*10+1e-8)/10).toFixed(1);
const shortTime=v=>floor(round(v*10)/600)+':'+(round(v*10)%600/10).toFixed(1).padStart(4,'0');
function fit(){
 const area=$('game'),w=area.clientWidth,h=area.clientHeight,ar=w/h;
 portrait=ar<=.8;H=portrait?490:320;W=round(H*ar);
 if(W>672){W=672;H=round(W/ar)}
 if(W<226){W=226;H=round(W/ar)}
 screen4.width=W;screen4.height=H;g4.imageSmoothingEnabled=false;
 distant();coverScene=coverArt();
 if(ready){
  if(mode==='pause'){mode=pausedView;draw();mode='pause'}else draw()
 }
}
function ctrl(){
 for(const key of ['left','right','brake','boost','swim'])playKeys[key]=[...held].some(code=>keymap[code]===key)||[...sticks.values()].includes(key);
 for(const button of document.querySelectorAll('[data-key]'))button.classList.toggle('press',playKeys[button.dataset.key]);
 $('swim').classList.toggle('press',!!playKeys.swim)
}
function clearAll(){held.clear();sticks.clear();playKeys.analog=null;ctrl()}
function change(m){
 mode=m;age=0;$('game').classList.remove('approach');$('game').dataset.view=m;clearAll();
 show('cover',m==='title');show('brand',m==='title');
 show('tools',!['lost','help','arrival','log','pause','intro'].includes(m));
 show('pause',['count','race','sea','submerged'].includes(m));
 show('drive',m==='race'||m==='count');
 show('shade',false);show('escape',m==='submerged');show('swimming',m==='sea');
 show('banner',false);show('subtitle',false);show('jump',false);$('wash').style.opacity='0';
 if(ready)motor(S4,m)
}
function dialog(type,tag,title,copy,actions){
 change(type);show('shade',true);
 let p=$('pane');p.innerHTML='<div class="tag">'+tag+'</div><h2 id="heading">'+title+'</h2>'+copy+'<div class="buttons"></div>';
 const line=p.querySelector('.buttons');
 actions.forEach(([label,fn],i)=>{
  const b=document.createElement('button');b.textContent=label;b.className=i?'dark':'hot';b.onclick=()=>{audioOn();note(470,280,.093,.065);fn()};line.append(b)
 });
 p.scrollTop=0;line.children[0].focus({preventScroll:true})
}
function title(){
 change('title');try{let saved=JSON.parse(localStorage.getItem(saveName));if(Number.isFinite(saved?.best)&&saved.best>0&&saved.best<120)best=saved.best}catch{}
 put('record',best?'BEST '+shortTime(best):'');drawCover(time)
}
function how(){
 const keys=touch?'Hold the left and right pads to steer. Tap Brake for tight bends. Hold Surge for a burst of speed.':'Steer with A and D or the arrow keys. Hold S or Down to brake. Hold Space or Shift for Surge. P pauses.';
 dialog('help','FIELD NOTES / 103.1 MHz','Coast road',
 '<p>The car accelerates for you. '+keys+'</p>'+
 '<p>Close passes and cyan strips refill <strong>Surge</strong>. The verge and other cars cost you speed. The gold marker tracks the other car.</p>'+
 '<p>At the ramp, hold the <strong>centre lane</strong> at <strong>168 km/h or more</strong>. Keep <strong>1.1 seconds</strong> for the jump. The climb slows you down. Use Surge or hit the final strip.</p>',
 [['Take the car',take],['Back',title]])
}
function take(){
 audioOn();callSign();S4=createRace();S4.water=0;drawCover(time);
 dialog('intro','NEEDLE POINT / BETWEEN WORLDS','Keys in the ignition.',
 '<p>Through the glare outside the hangar, you see the man with your face take the coast road.</p><p>A red coupé sits on the verge, engine running. You get in. Someone’s shopping rolls off the passenger seat.</p><p><strong>His number plate is 031. So is yours.</strong></p>'+
 '<p>103.1 MHz. Your own voice. “I’m going to need that back.”</p>',
 [['Floor it',start],['Controls',how]])
}
function start(){
 S4=createRace();S4.water=0;lapStamp=0;countdown=4;scoreAt=0;beat=0;change('count');lastTick=performance.now();instrument();chaseView(S4,time);note(62,198,.82,.15,'sawtooth')
}
function pause(){
 if(!['count','race','submerged','sea'].includes(mode))return;
 const former=mode,elapsed=age;pausedView=former;
 const info=former==='sea'?'Hold Swim or Space to reach the beach.':former==='submerged'?'Use Get out or press Space to leave the car.':'Automatic acceleration. Steer with the pads or arrows. Hold Surge or Space for more speed. The ramp needs 168 km/h in the centre lane, with at least 1.1 seconds left.';
 dialog('pause','SIGNAL 031 / IV','Chase paused','<p>'+info+'</p>',[
 ['Resume',()=>{change(former);age=elapsed;lastTick=performance.now();if(former==='sea'||former==='submerged')waterLabels();else instrument()}],['Restart race',start],['Title',title]])
}
function banner(msg,big=false){
 show('banner',!!msg);if(msg){put('banner',msg);$('banner').classList.toggle('big',big)}
}
function instrument(){
 const s=S4,r=LENGTH-s.z;
 put('district',courseNames[s.lap]);put('distance',(r/1000).toFixed(2)+' km');
 put('count',(s.portalAt!=null?'GATE ':'')+leftTime(s.limit-s.t)+' s');put('speed',String(floor(s.v)));
 $('progress').style.width=100*s.z/LENGTH+'%';$('mark').style.left=100*s.other/LENGTH+'%';
 $('power').style.width=s.boost*25+'%';put('label',s.charging?'SURGE ON':s.boost<=.03?'EMPTY':'SURGE');
 if(mode==='count'){if(!reduced)$('wash').style.opacity=String(1-smooth(age/.51));banner(String(max(1,Math.ceil(3-age))),true);return}
 const air=s.phase==='jump',ok=checks(s);$('game').classList.toggle('approach',r<=490&&!air);show('jump',r<=490&&!air);
 if(r<=490){
  for(const [id,k,title] of [['checkSpeed','speed','168+ KM/H'],['checkLine','line','CENTRE'],['checkTime','time','1.1 S']]){
   $(id).classList.toggle('yes',ok[k]);put(id,(ok[k]?'OK ':'! ')+title)
  }
 }
 if(air){banner('');return}
 let msg='';
 if(s.t<.86)msg='GO!';
 else if(s.t<4.1)msg=touch?'Hold the pads to steer':'A / D  STEER     SPACE  SURGE';
 else if(!ok.time)msg='PORTAL CLOSED';
 else if(r<=490)msg=r<260?(ok.line?(r>72?'STRIP OR SURGE':ok.speed?'HOLD YOUR LINE':'SURGE NOW'):s.x<0?'MOVE RIGHT':'MOVE LEFT'):'RAMP  /  CENTRE LANE';
 else if(s.noticeTime>0)msg=s.notice;
 else if(s.rough>.47)msg='BACK ON THE ROAD';
 else if(s.t<6.5)msg='CYAN STRIPS REFILL SURGE';
 else if(s.t-lapStamp<2.3)msg=s.lap===1?'PORT  /  WATCH THE VANS':'CAUSEWAY  /  FOLLOW 031';
 else if(s.z>3140&&s.z<3300)msg='RAMP AHEAD  /  SAVE SURGE';
 banner(msg,s.t<.86)
}
function loss(){
 const s=S4;
 const why={line:['Off the ramp','Line up with the cyan middle lane before the striped ramp. Watch the CENTRE light.'],speed:['Short of the portal','You needed at least 168 km/h. Save a burst of Surge for the final straight.'],late:['The gate shut','The jump needs 1.1 seconds. Use Surge on the straights and avoid the shoulders.']}[s.reason];
 const where=abs(s.takeX)<=LINE?'Centre':s.takeX>0?'Right':'Left';
 dialog('lost','INDIAN OCEAN / SIGNAL LOST',why[0],'<p>You hit the water on this side. '+why[1]+'</p><div class="log">Speed     '+floor(s.takeV)+' km/h\nLane      '+where+'\nTime left '+leftTime(s.limit-s.takeT)+' s</div>',
 [['Restart race',start],['Title',title]])
}
function waterLabels(){
 show('subtitle',true);put('subtitle',mode==='submerged'?'You made it through.\nThe car is sinking.\nThe window is open.':mode==='sea'?'The coast is wrong.\nSwim for the lights.':'')
}
function exitCar(){if(mode!=='submerged')return;audioOn();change('surface');note(73,21,.7,.27,'sawtooth')}
function arrived(){
 const s=S4;
 best=best?min(best,s.takeT):s.takeT;
 try{localStorage.setItem(saveName,JSON.stringify({best,ashore:true}))}catch{}
 callSign();
 dialog('arrival','SIGNAL 031 / PART IV COMPLETE','The other shore',
 '<p>You crawl up the beach. Behind you, the car sinks out of sight. Ahead, searchlights sweep a fence.</p><p>You follow the prints up to the wire. A patrol passes on the other side. You drop into the grass.</p><div class="log">Crossing   '+shortTime(s.takeT)+'\nClose runs '+s.passes+'\nBest       '+shortTime(best)+'</div>'+
 '<p><strong>PART V</strong> &nbsp; No gear. No way back.</p>',
 [['Race again',start],['Read file',file],['Credits',credits],['Title',title]])
}
function credits(){
 dialog('log','SIGNAL 031 / IV','Slipstream',
 '<p><strong>Created, written and directed by Clayton Bax</strong><br>ONYX Digital Intelligence</p>'+
 '<p>AI-assisted development across the anthology<br>OpenAI / ChatGPT · Google / Gemini</p>'+
 '<p>Project credits from the development notes<br>ChatGPT · Astra 6.3<br>Gemini · Neon High and Auto</p>'+
 '<p>Special thanks to Will Crowther, Don Woods, Sandy and Laura, Dr Dennis G. Jerz and Ken Williams.</p>'+
 '<p>With thanks to the creators of Silent Hill, Colossal Cave Adventure, Quake, Unreal Tournament, Metal Gear Solid, Command &amp; Conquer, Red Alert, Red Alert 2 and Rusted Warfare.</p>'+
 '<p>To James Cameron, Gale Anne Hurd and the creators of Terminator, for making it a permanent part of my imagination for the past thirty years.</p>',
 [['Back',arrived]])
}
function file(){
 dialog('log','PROJECT ONYX / CLASSIFIED','Recovery log 04',
 '<div class="log">COASTAL RECEIVER 031\nCONTACTS      02\nIDENTITIES    01</div><p>Two vehicles entered the boundary. Only one was logged on the road. The other was heard below the tide line.</p><p>The receiver is still picking up three notes.</p>',
 [['Back',arrived]])
}
function draw(){
 if(mode==='title'||mode==='help'||mode==='intro'){drawCover(time);return}
 if(mode==='count'||mode==='race'||mode==='lost'){
  if(S4.phase==='road')chaseView(S4,time);else leap(S4);
  return
 }
 if(['sea','ashore','arrival','log'].includes(mode))seaScene(S4,time);
 if(['submerged','surface','splash'].includes(mode))underwater(g4,time,mode==='surface'?age:0)
}
function loop(timestamp){
 requestAnimationFrame(loop);if(!ready||document.hidden)return;
 if(lastTick<0)lastTick=timestamp;
 const dt=clamp((timestamp-lastTick)/1000,0,.24);
 if(dt<.012)return;
 lastTick=timestamp;age+=dt;time+=dt;
 const s=S4;
 if(mode==='title'){
  if(time-displayInterval>.042){drawCover(time);displayInterval=time}
  return
 }
 if(mode==='count'){
  const now=Math.ceil(3-age);
  if(now<countdown){note(now===0?881:440,now===0?881:440,.22,.14,'square');countdown=now}
  if(age>=3){const down=[...held],hands=[...sticks.entries()],analog=playKeys.analog;change('race');playKeys.analog=analog;for(let code of down)held.add(code);for(let [key,val]of hands)sticks.set(key,val);ctrl()}
  instrument()
 }else if(mode==='race'){
  s.braking=playKeys.brake;
  let oldLap=s.lap,hit=s.bumps,pass=s.passes,was=s.phase,avail=s.boost;
  const steps=Math.ceil(dt*80),prevFlight=s.flight;
  for(let i=0;i<steps;i++)updateRace(s,playKeys,dt/steps);
  if(prevFlight<1.78&&s.flight>=1.78)note(223,26,1.42,.30,'sawtooth');
  if(s.lap!==oldLap){lapStamp=s.t;callSign()}
  if(hit!==s.bumps)note(145,22,.35,.3,'sawtooth');
  if(pass!==s.passes||s.boost-avail>.5)note(425,949,.27,.1);
  if(was==='road'&&s.phase==='jump')note(139,1100,.89,.12,'triangle');
  instrument();
  if(s.phase==='miss'){leap(s);loss();return}
  if(s.phase==='through'){change('splash');$('wash').style.opacity='1';s.water=0}
 }else if(mode==='splash'){
  s.water+=dt;$('wash').style.opacity=1-smooth(age/.81);
  if(age>.96){change('submerged');waterLabels()}
 }else if(mode==='surface'){
  s.water+=dt;if(age>1.73){change('sea');s.swum=0;waterLabels()}
 }else if(mode==='sea'){
  s.water+=dt;s.stroking=playKeys.swim||playKeys.boost;s.swum=min(70,s.swum+(s.stroking?7.5:0)*dt);
  if(age>3)show('subtitle',false);
  put('shoreDist',Math.ceil(70-s.swum)+' M TO SHORE');
  if(s.swum>=70){s.stroking=false;change('ashore');seaScene(s,time);show('subtitle',true);put('subtitle','One set of footprints.\nStill wet.');return}
 }else if(mode==='ashore'){if(age>2.6){arrived();return}}else if(mode!=='submerged')return;
 motor(s,mode);draw()
}
function events(){
 $('start').onclick=take;$('guide').onclick=how;$('getout').onclick=exitCar;$('pause').onclick=pause;
 $('mute').onclick=()=>{
  soundOn=!soundOn;
  $('mute').setAttribute('aria-pressed',String(soundOn));$('waves').style.display=soundOn?'':'none';
  if(soundOn)audioOn();
  if(out){out.gain.cancelScheduledValues(ac.currentTime);out.gain.setTargetAtTime(soundOn?.42:0,ac.currentTime,.008)}
 };
 if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
  $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
 }else show('full',false);
 if(touch)$('pads').style.display='block';
 const active=()=>mode==='race'||mode==='count'||mode==='sea';
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='KeyP'||e.code==='Escape'){
   if(!e.repeat){
    if(mode==='pause')$('pane').querySelector('button').click();
    else if(mode==='help')title();
    else if(mode==='log')arrived();
    else pause();
   }
   e.preventDefault();return
  }
  if(mode==='submerged'&&(e.code==='Space'||e.code==='Enter')){if(!e.repeat)exitCar();e.preventDefault();return}
  if(active()&&keymap[e.code]){
   e.preventDefault();if(!e.repeat){held.add(e.code);ctrl()}
  }else if(mode==='title'&&e.code==='Enter'&&!e.repeat&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();take()}
 });
 window.addEventListener('keyup',e=>{if(keymap[e.code]){held.delete(e.code);ctrl()}});
 for(const b of document.querySelectorAll('[data-key],#swim')){
  b.addEventListener('pointerdown',e=>{
   e.preventDefault();if(!active())return;
   b.setPointerCapture(e.pointerId);sticks.set(e.pointerId,b.dataset.key||'swim');ctrl();audioOn()
  });
  const release=e=>{if(sticks.delete(e.pointerId))ctrl()};
  for(let ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,release)
 }
 let drag=null;
 screen4.addEventListener('pointerdown',e=>{
  if((mode==='race'||mode==='count')&&!drag){
   drag={id:e.pointerId,x:e.clientX};screen4.setPointerCapture(e.pointerId)
  }
 });
 screen4.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId&&active())playKeys.analog=clamp((e.clientX-drag.x)/Math.min(105,screen4.clientWidth*.19),-1,1)});
 function releaseDrag(e){if(e&&drag?.id!==e.pointerId)return;drag=null;playKeys.analog=null}
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])screen4.addEventListener(ev,releaseDrag);
 function unfocus(){releaseDrag();clearAll();pause()}
 window.addEventListener('blur',unfocus);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){unfocus();if(ac)ac.suspend().catch(()=>{})}
  else{lastTick=-1;if(ac&&soundOn)audioOn()}
 });
 window.addEventListener('resize',fit);document.addEventListener('fullscreenchange',fit);
 $('game').addEventListener('contextmenu',e=>e.preventDefault())
}
Promise.all([document.fonts.load('167px Tall'),document.fonts.load('18px Pixel')]).catch(()=>{}).then(()=>{
 makeVehicles();props();roadside();beachArt();logo();fit();events();ready=true;title();requestAnimationFrame(loop)
});
