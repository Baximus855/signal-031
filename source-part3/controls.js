function frame(now){
 requestAnimationFrame(frame);if(!init||document.hidden)return;
 const dt=clamp((now-prev)*.001,0,.19);
 if(dt<.015)return;prev=now;tick+=dt;
 if(mode==='title'){if(now-drawTick>40){showSky(tick);drawTick=now}return}
 if(mode==='tv'){paintTV(tick);return}
 if(mode==='sun'){S.chase+=dt;cinematic();return}
 if(mode!=='play')return;
 // Substep on slower displays so a projectile cannot jump over a hitbox.
 const steps=Math.ceil(dt/.04);
 for(let i=0;i<steps&&mode==='play';i++)step(dt/steps,i===steps-1);
 scene3(tick,S)
}
function controlEvents(){
 $('continue').onclick=restore;$('radar').onclick=face;
 $('start').onclick=intro;$('how').onclick=how;$('pause').onclick=pause;$('use').onclick=use;
 $('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()}catch(e){}
 };
 if(!document.fullscreenEnabled)set('full',false);
 if(touch)$('touch').style.display='block';
 document.addEventListener('pointerlockchange',()=>{
  if(mode==='play'&&!document.pointerLockElement&&mayLock)pause();
  mayLock=!!document.pointerLockElement
 });
 $('sound').onclick=()=>{
  muted=!muted;$('sound').setAttribute('aria-pressed',String(!muted));
  $('waves').setAttribute('d',muted?'M16 9l6 6m0-6l-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14');
  if(!muted)initSound();if(mix)mix.gain.value=muted?0:.45;if(!muted)tone(524,657,.18,.14)
 };
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.code;
  if(k==='Escape'||k==='KeyP'){
   if(e.repeat)return;
   if(mode==='pause')resume();else if(mode==='play')pause();else if(mode==='tv'||mode==='radio')resume();else if(mode==='how'||mode==='intro')home();return
  }
  if(mode==='radio'&&/^Digit[123]$/.test(k)){e.preventDefault();if(!e.repeat)enterNote(Number(k.slice(-1))-1);return}
  if(mode==='tv'&&['ArrowRight','ArrowLeft'].includes(k)){e.preventDefault();tune(k==='ArrowRight'?1:-1);return}
  if(mode!=='play')return;
  if(['Space','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','Enter'].includes(k))e.preventDefault();
  keys.add(k);if(!e.repeat){if(k==='KeyE'||k==='Enter')use();if(k==='KeyF')face();if(k==='Space')fire()}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 function stick(e){
  const rect=$('pad').getBoundingClientRect(),r=rect.width*.38;
  let x=(e.clientX-rect.left-rect.width/2)/r,y=(e.clientY-rect.top-rect.height/2)/r;
  let d=Math.max(1,hypot(x,y));pad.x=x/d;pad.y=y/d;if(hypot(x,y)<.12)pad.x=pad.y=0;
  $('knob').style.transform='translate('+pad.x*r*.74+'px,'+pad.y*r*.74+'px)'
 }
 $('pad').onpointerdown=e=>{if(mode!=='play')return;e.preventDefault();padId=e.pointerId;$('pad').setPointerCapture(padId);stick(e)};
 $('pad').onpointermove=e=>{if(e.pointerId===padId)stick(e)};
 let fireX=0;
 $('zap').onpointerdown=e=>{if(mode!=='play')return;e.preventDefault();$('zap').setPointerCapture(e.pointerId);firing=e.pointerId;fireX=e.clientX;fire()};
 $('zap').onpointermove=e=>{
  if(mode!=='play'||e.pointerId!==firing)return;
  let d=e.clientX-fireX;fireX=e.clientX;S.a+=d*2.65/view.clientWidth;
  if(abs(d)>1)S.assist=0
 };
 view.onpointerdown=e=>{
  if(mode!=='play')return;
  initSound();
  if(e.pointerType==='mouse'&&document.pointerLockElement===view){firing=e.pointerId;fire();return}
  if(e.pointerType==='mouse'&&e.shiftKey&&view.requestPointerLock){
   try{let q=view.requestPointerLock();if(q&&q.catch)q.catch(()=>{})}catch(err){}
  }
  pointer.set(e.pointerId,{x:e.clientX,y:e.clientY,turn:0});
  try{view.setPointerCapture(e.pointerId)}catch(ex){}
 };
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===view&&mode==='play')S.a+=e.movementX*.0031});
 view.onpointermove=e=>{
  let q=pointer.get(e.pointerId);if(!q||mode!=='play'||document.pointerLockElement)return;
  let dx=e.clientX-q.x;q.x=e.clientX;q.turn+=abs(dx);S.assist=0;S.a+=dx*3.3/view.clientWidth
 };
 function up(e){
  if(e.pointerId===padId){padId=null;pad.x=pad.y=0;$('knob').style.transform=''}
  if(e.pointerId===firing)firing=false;
  let q=pointer.get(e.pointerId);if(q&&q.turn<6&&mode==='play'&&e.type==='pointerup')fire();
  pointer.delete(e.pointerId)
 }
 window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
 window.addEventListener('blur',()=>{clearKeys();if(mode==='play')pause()});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(mode==='play')pause();if(ac)ac.suspend().catch(()=>{});clearKeys()}
  else if(!muted&&ac)initSound()
 });
 document.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('resize',fit);
}
Promise.all([document.fonts.load('175px Tall'),document.fonts.load('18px Pixel')]).catch(()=>{}).then(()=>{
 artInit();extras();vaultArt();panorama();title();init=true;home();controlEvents();requestAnimationFrame(frame)
});

