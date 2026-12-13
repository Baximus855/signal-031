const ico={
 left:'M3 10h3V7h3V4h3V1h3v3h-2v3h-3v3h11v4H10v3h3v3h2v3h-3v-3H9v-3H6v-3H3z',
 right:'M21 10h-3V7h-3V4h-3V1H9v3h2v3h3v3H3v4h11v3h-3v3H9v3h3v-3h3v-3h3v-3h3z',
 bag:'M8 2h8v3h3v3h2v14H3V8h2V5h3zm2 2v2h4V4zM6 9v10h12V9zm1 4h10v2h-4v2h-2v-2H7z',
 sound:'M2 9h4V7h2V5h2V3h3v18h-3v-2H8v-2H6v-2H2zm13-2h2v2h1v6h-1v2h-2zm4-4h2v3h1v3h1v6h-1v3h-1v3h-2v-4h1V7h-1z',
 mute:'M2 9h4V7h2V5h2V3h3v18h-3v-2H8v-2H6v-2H2zm13-1h2v2h2v2h-2v2h-2v2h2v-2h2v2h2v-2h-2v-2h2v-2h2V8h-2v2h-2V8z',
 menu:'M2 4h20v3H2zm0 6h20v3H2zm0 6h20v3H2z',
 x:'M4 3h3v3h3v3h4V6h3V3h3v4h-3v3h-3v4h3v3h3v4h-3v-3h-3v-3h-4v3H7v3H4v-4h3v-3h3v-4H7V7H4z',
 eye:'M1 10h3V7h3V5h10v2h3v3h3v4h-3v3h-3v2H7v-2H4v-3H1zm4 0v4h3v2h8v-2h3v-4h-3V8H8v2zm5 0h4v4h-4z',
 star:'M10 1h4v6h3v3h6v4h-6v3h-3v6h-4v-6H7v-3H1v-4h6V7h3z'
};
function icon(key){return '<svg viewBox="0 0 24 24" fill-rule="evenodd" aria-hidden="true"><path d="'+ico[key]+'"/></svg>'}
for(let [e,key] of [['west','left'],['east','right'],['bag','bag'],['exitPanel','x'],['menu','menu']])id(e).innerHTML=icon(key);
updateSound();
const saveKey='onyx.signal031.lightbelow.v1';
let S=fresh(),storageOK=true;
try{
 const last=JSON.parse(localStorage.getItem(saveKey)||'null');
 if(last&&Number.isInteger(last.room)&&rooms[last.room]&&Number.isFinite(last.x)&&Array.isArray(last.tanks)&&last.tanks.length===2&&last.tanks.every((a,i)=>Number.isInteger(a)&&a>=0&&a<=tubes[i])&&/^[SL]{0,3}$/.test(last.knocks)&&Number.isInteger(last.mirrors))S=Object.assign(S,last);
}catch(e){storageOK=false}
function save(){
 S.x=round(walker);
 try{localStorage.setItem(saveKey,JSON.stringify(S))}catch(e){storageOK=false}
}
const modal=id('dialog'),panel=id('panel'),world=id('world');
let held=0,aim=null,onReach='',locked=false,latest=0,near='',wSeq=0,camReal=0,initial=true;
let pendingTimer=0,sendingTimer=0,sceneName='',lastPins='',startWalk=0;
function say(line){id('readout').innerHTML=line}
const actions=new Map();
function btn(title,cb,cls='btn',disabled=false){
 const key=String(actions.size);actions.set(key,cb);
 return '<button type="button" class="'+cls+'" data-action="'+key+'" '+(disabled?'disabled':'')+'>'+title+'</button>'
}
function primary(t,cb){return btn(t,cb,'btn primary')}
function row(...items){return '<div class="buttons">'+items.join('')+'</div>'}
function msg(){return '<p class="msg" role="status" id="msg"></p>'}
function tell(line){if(id('msg'))id('msg').textContent=line}
function clearWalk(){held=0;aim=null;onReach='';walking=false;id('west').classList.remove('pressed');id('east').classList.remove('pressed')}
function panelStart(type,title,sub='Field notes'){
 clearTimeout(pendingTimer);clearInterval(sendingTimer);wSeq++;stopRadio();
 actions.clear();sceneName=type;clearWalk();
 id('panelName').textContent=title;id('kind').textContent=sub;panel.replaceChildren()
}
function show(html,focus=''){
 panel.innerHTML=html;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
 if(focus&&id(focus))id(focus).focus({preventScroll:true});
 else id('exitPanel').focus({preventScroll:true})
}
function close(){
 clearTimeout(pendingTimer);clearInterval(sendingTimer);wSeq++;stopRadio();sceneName='';
 if(modal.open)modal.close();
 refresh();fit();save()
}
modal.addEventListener('cancel',e=>{e.preventDefault();close()});
id('exitPanel').onclick=close;
modal.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');
 if(b&&modal.contains(b)&&!b.disabled){const fn=actions.get(b.dataset.action);if(fn)fn(b)}
 if(e.target===modal)close()
});
function panelInfo(name,title,text,extras=null){
 panelStart(name,title,rooms[S.room].name);
 show(text+row(extras?extras():'',btn('Back',close)))
}
function items(){
 return rooms[S.room].items.filter(it=>!(it[0]==='lamp'&&S.lamp))
}
function current(){
 let found=null,dist=39;
 for(let thing of items()){
  const d=abs(thing[1]-walker);
  if(d<dist){dist=d;found=thing}
 }
 return found
}
function itemName(it){
 const k=it[0];
 return k==='relay'&&S.lit?'Terminal':k==='door'&&S.open?'Open door':k==='hatch'&&S.hatch?'Ladder':it[3]
}
function actionName(it){
 if(!it)return 'Look';
 const k=it[0];
 return k==='door'&&S.open?'Enter':k==='hatch'&&S.hatch?'Descend':k==='relay'&&S.lit?'Read':k==='pump'&&S.hatch?'Inspect':k==='lens'&&S.lit?'Inspect':it[4]
}
const done=k=>({door:S.open,post:S.seen,pump:S.hatch,log:S.book,wall:S.rubbing,lens:S.lit,relay:S.sent})[k];
function refresh(){
 id('place').textContent=rooms[S.room].name;
 const marks=[S.open,S.hatch,S.lit];
 id('stages').innerHTML=marks.map(ok=>'<b class="'+(ok?'complete':'')+'"></b>').join('');
 id('stages').setAttribute('aria-label',marks.filter(Boolean).length+' of three puzzles solved');
 id('bag').classList.toggle('full',!!S.lamp);
 const tar=id('targets');tar.replaceChildren();
 for(const it of items()){
  let b=document.createElement('button');b.className='pin'+(done(it[0])?' done':'');
  b.id='pin-'+it[0];b.innerHTML='<span>'+itemName(it)+'</span>';
  b.setAttribute('aria-label','Walk to '+itemName(it));
  b.title=itemName(it);b.onclick=()=>walkTo(it[0]);tar.appendChild(b)
 }
 canvas.setAttribute('aria-label',[
   'A keeper on a stormy breakwater by a lighthouse. The flashes are short, short, long.',
   'A workbench, logbook and two brass tanks stand over an iron hatch.',
   S.lit?'A beam of light leads right to a terminal in the rock.':'Light catches a chalk map and a brass table in the cavern.'
 ][S.room]);near='?';lastPins='';pins()
}
function pins(){
 const it=current(),which=it?it[0]:'';
 const key=[which,cam,view,S.room].join();
 if(key===lastPins)return;
 lastPins=key;
 if(which!==near){near=which;id('act').innerHTML=icon(it?'star':'eye')+'<span>'+actionName(it)+'</span>';id('act').setAttribute('aria-label',it?actionName(it)+' · '+itemName(it):'Look around')}
 for(const ob of items()){
  const b=id('pin-'+ob[0]);if(!b)continue;
  const x=(ob[1]-cam)/view,y=ob[2]/H;
  b.hidden=x<.024||x>.976;
  if(!b.hidden){
   b.style.left=clamp(x*100,6,94)+'%';b.style.top=(y*100)+'%';
   b.classList.toggle('near',near===ob[0]);b.querySelector('span').style.transform=x<.18?'translateX(28%)':x>.82?'translateX(-28%)':''
  }
 }
}
function placeText(){
 if(S.sent)return 'The terminal is quiet. The eight seconds have found their way home.';
 if(S.room===0){
  if(S.open)return 'Amber light leaks through the door. The sound came from inside.';
  if(S.seen)return 'Two short flashes and one long. The brass door has a knocker, but no handle.';
  return 'The radio cuts out. Something knocks beneath the tower. The signal post is still ticking.'
 }
 if(S.room===1){
  if(!S.lamp&&S.hatch)return 'The hatch is open. Take the brass lamp on the bench before you go down.';
  if(!S.lamp)return 'Cold air comes through a seam in the floor. A brass lamp burns on the bench.';
  if(!S.hatch)return 'The hatch is on a counterweight. Follow its chains to the rain tanks on the right.';
  return 'The hatch is open. A ladder disappears into the rock.'
 }
 return S.lit?'The rock splits along a seam. A little green cursor blinks to the east.':'Your lamp catches a chalk mark. Further east, a brass table waits in the dark.'
}
function objective(){
 if(S.sent)return 'The circuit is complete. Visit the terminal to replay the ending.';
 if(!S.open)return S.seen?'Open the door by echoing the beacon.':'Find the call at the signal post.';
 if(!S.lamp)return 'Pick up the lamp in the keeper’s room.';
 if(!S.hatch)return 'Use the two rain tanks to open the hatch.';
 if(!S.lit)return 'Climb down and use the lamp at the light table.';
 return 'Follow the beam east and wake the terminal.'
}
function moveDirection(d){
 if(locked||modal.open)return;aim=null;onReach='';held=d;startWalk=performance.now();
 for(let k of ['west','east'])id(k).classList.toggle('pressed',d===(k==='west'?-1:1));
}
function walkTo(key){
 if(modal.open)close();if(locked)return;
 const object=items().find(q=>q[0]===key);
 if(!object){say('You cannot see that from here.');return}
 clearWalk();startWalk=performance.now();onReach=key;
 aim=object[1]+(walker>object[1]?15:-15);
 if(abs(walker-object[1])<23)aim=walker
}
function interact(key){
 if(modal.open||locked)return;
 clearWalk();
 const k=key||current()?.[0];if(!k){look();return}
 switch(k){
 case 'skiff':
  panelInfo(k,'The survey boat','<p>A dinghy lies upside down. Under the keel someone has drawn a tiny cave in chalk.</p><div class="note">A place begins with a name. Try <strong>LOOK</strong> at the command prompt.</div>',()=>primary('Command',command));break;
 case 'post':callBox();break;
 case 'rocks':
  panelInfo(k,'Beneath the rocks','<p>The waves pull away. Three sharp knocks come up through your boots. No path down from here.</p><p>A length of old cable runs back to the tower.</p>',()=>primary('Tower door',()=>walkTo('door')));break;
 case 'door':if(S.open)change(1,105,1);else doorPuzzle();break;
 case 'exit':change(0,373,-1);break;
 case 'lamp':
  S.lamp=true;chime();save();refresh();say('<b>Lamp taken.</b> A moth follows you. '+(S.hatch?'The open hatch leads down into the rock.':'The floorboards shiver as the rain tanks fill.'));break;
 case 'log':logbook();break;
 case 'pump':pumpPuzzle();break;
 case 'hatch':
  if(!S.hatch)panelInfo(k,'Counterweight','<p>You pull on the iron ring. It pulls back. The chain passes over two pulleys to a pair of brass tanks.</p><div class="note">Balance at four litres.</div>',()=>primary('Rain tanks',()=>walkTo('pump')));
  else if(!S.lamp)panelInfo(k,'Too dark','<p>The first rung is visible. The second is a matter of faith. There’s a lamp on the bench.</p>',()=>primary('Get lamp',()=>walkTo('lamp')));
  else change(2,105,1);break;
 case 'up':change(1,397,-1);break;
 case 'wall':chalk();break;
 case 'lens':lightPuzzle();break;
 case 'relay':if(S.lit)terminal();else panelInfo(k,'A smooth seam','<p>There’s a brass eye in the rock. It’s dark. An empty groove points back to the light table.</p>',()=>primary('Light table',()=>walkTo('lens')));break;
 }
}
function look(){
 panelStart('look','You look around',rooms[S.room].name);
 show('<p>'+placeText()+'</p><p class="fine">From west to east. Choose a place to walk there.</p><div class="parts">'+items().map(it=>btn(itemName(it),()=>walkTo(it[0]))).join('')+'</div>'+row(btn('Command',command,'plain'),btn('Inventory',inventory,'plain')))
}
function change(room,x,dir){
 close();clearWalk();locked=true;
 if(!quiet&&world.animate){
  world.animate([{opacity:1},{opacity:0,offset:.46},{opacity:0,offset:.55},{opacity:1}],{duration:390,easing:'steps(6)'})
 }
 blip(132,.35,'triangle',.16,0,58);
 setTimeout(()=>{
  S.room=room;S.facing=dir;walker=x;initial=false;save();centerNow();refresh();say(placeText());renderWorld(now);
  locked=false;
 },quiet?0:185)
}
function cameraTarget(){
 if(S.room===0&&initial){
  let c=clamp(398-.72*view,0,W-view);
  const p=rooms[0].items.find(i=>i[0]==='post');
  if(p&&p[1]<c+view*.08)c=clamp(p[1]-view*.12,0,W-view);
  return c;
 }
 return clamp(walker-view*(S.facing>0?.40:.60),0,W-view)
}
function centerNow(){camReal=cameraTarget();cam=round(camReal)}
let lastAppH=0;
function fit(){
 if(!modal.open){const h=Math.round(window.innerHeight);if(h>200&&h!==lastAppH){lastAppH=h;document.documentElement.style.setProperty('--app-h',h+'px')}}
 const a=world.clientWidth,b=world.clientHeight;if(!a||!b)return;lastPins='';
 view=clamp(round(H*a/b),206,594);canvas.width=view;canvas.height=H;
 centerNow();pins();renderWorld(now);
 id('movesHelp').textContent=matchMedia('(pointer:coarse)').matches||innerWidth<761?'Tap a marker or hold a direction.':'A / D  Walk    ·    E  Interact    ·    /  Command';
}
function loop(clock){
 requestAnimationFrame(loop);
 if(document.hidden)return;
 const raw=(clock-latest)*.001;
 if(raw<(aim!==null||held?.015:.031))return;
 const dt=Math.max(0,Math.min(raw,(clock-startWalk)*.001,aim!==null?4:.12));
 latest=clock;now=clock*.001;
 if(modal.open||locked){score(now);return}
 const r=rooms[S.room],move=held||(aim===null?0:Math.sign(aim-walker));
 const old=walker;
 if(move){
  S.facing=move;
  let delta=dt*(aim===null?105:123)*move;
  if(aim!==null&&abs(delta)>abs(aim-walker))delta=aim-walker;
  walker=clamp(walker+delta,r.min,r.max)
 }
 const was=walking;walking=old!==walker;
 if(walking){
  if(initial)initial=false;
  const oldPhase=walkPhase;
  walkPhase+=abs(walker-old)*.182;
  if(Math.floor(oldPhase/Math.PI)!==Math.floor(walkPhase/Math.PI))blip(S.room===1?137:95,.057,'triangle',.063,0,39)
 }
 if(was&&!walking)save();
 if(aim!==null&&abs(aim-walker)<.2){
  let what=onReach;if(what)S.facing=items().find(i=>i[0]===what)[1]<walker?-1:1;
  clearWalk();save();if(what)interact(what)
 }
 const target=cameraTarget(),diff=target-camReal;
 camReal=abs(diff)<.28||modal.open?target:camReal+diff*Math.min(1,raw*6.8);cam=round(camReal);
 pins();score(now);renderWorld(now)
}
function key(dir,el){
 const b=id(el);let startX=0;
 b.onpointerdown=e=>{e.preventDefault();startX=walker;b.setPointerCapture(e.pointerId);moveDirection(dir)};
 b.onpointerup=()=>{
  if(held!==dir)return;
  moveDirection(0);
  if(abs(startX-walker)<13)aim=clamp(startX+dir*13,rooms[S.room].min,rooms[S.room].max)
 };
 b.onlostpointercapture=b.onpointercancel=()=>{if(held===dir)moveDirection(0)};
 b.oncontextmenu=e=>e.preventDefault();
 b.onclick=e=>{if(e.detail===0&&!held){clearWalk();startWalk=performance.now();aim=clamp(walker+dir*28,rooms[S.room].min,rooms[S.room].max)}}
}
function hook(){
 key(-1,'west');key(1,'east');
 id('act').onclick=()=>interact();id('type').onclick=command;
 id('bag').onclick=inventory;id('audio').onclick=toggleSound;
 id('title').onclick=id('menu').onclick=menu;id('hintBtn').onclick=hint;
 const wakeAudio=e=>{if(!id('audio').contains(e.target))audioInit()};
 document.addEventListener('pointerup',wakeAudio,{passive:true});
 document.addEventListener('touchend',wakeAudio,{passive:true});
 document.addEventListener('click',wakeAudio,{passive:true});
 world.onclick=e=>{
  if(e.target.closest('button')||locked)return;
  const area=world.getBoundingClientRect(),x=(e.clientX-area.left)/area.width*view+cam;
  const obj=items().find(v=>abs(v[1]-x)<20);
  if(obj){walkTo(obj[0]);return}
  clearWalk();startWalk=performance.now();aim=clamp(x,rooms[S.room].min,rooms[S.room].max)
 };
 document.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey||e.altKey)return;
  audioInit();
  if(modal.open){
   if(e.target.tagName==='INPUT')return;
   if(sceneName==='knock'&&['.','-','s','l','backspace'].includes(k)){
    e.preventDefault();if(!e.repeat)pressKnock(k==='backspace'?'undo':k==='s'||k==='.'?'S':'L')
   }else if(sceneName==='mirror'&&/^[a-h]$/.test(k)&&!e.repeat)rotateMirror(k.charCodeAt(0)-97);
   return
  }
  const d=({arrowleft:-1,a:-1,arrowright:1,d:1})[k];
  if(d){e.preventDefault();moveDirection(d);return}
  if(e.repeat)return;
  if((k===' '||k==='enter')&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
  const cb=({e:()=>interact(),' ':()=>interact(),arrowup:()=>interact(),w:()=>interact(),enter:command,'/':command,i:inventory,l:look,escape:menu,'?':hint,h:hint,m:toggleSound})[k];
  if(cb){e.preventDefault();cb()}
 });
 window.addEventListener('keyup',e=>{const d=({arrowleft:-1,a:-1,arrowright:1,d:1})[e.key.toLowerCase()];if(held===d)moveDirection(0)});
 window.addEventListener('blur',()=>{clearWalk();save()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearWalk();save();if(context)context.suspend().catch(()=>{})}else if(context&&audioOn)audioInit()});
 window.addEventListener('pagehide',save);
 window.addEventListener('resize',fit);
 if(window.ResizeObserver)new ResizeObserver(fit).observe(world);
 if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{})
}

