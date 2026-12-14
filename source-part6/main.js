'use strict';
(() => {
  const B = BEACHHEAD;
  const $ = id => document.getElementById(id);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const map = $('map'), renderer = makeRenderer(map,$('minimap')), audio = commandAudio();
  function get(key) {try {return localStorage.getItem(key)} catch {return null}}
  const transfer = B.validTransfer(get(B.HANDOFF_KEY));
  let mission = B.readSave(get(B.SAVE_KEY)) || B.createMission(transfer);
  let paused=false, soundOn=false, lastClock=mission.clock, terminalShown=false;
  let shown=null, lastFrame=0, debt=0, lastUI=0, indexReport=-1, noticeUntil=0, dirty=true;
  let lastVisual=0, queuedMarkup='', squadMarkup='', uiDirty=true, pauseOnDialog=false;
  const view = {selection:new Set(), build:null, point:null, preview:null, cursor:null};
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const allIds = () => B.allies(mission).map(u=>u.id);
  const ids = () => [...view.selection];
  const name = unit => unit.id===2 ? 'Line One' : B.troops[unit.kind].name+' '+(unit.id-2);
  const text = (id,value) => {
    const e=$(id), v=String(value);
    if(e.textContent!==v)e.textContent=v
  };
  function save() {
    try {localStorage.setItem(B.SAVE_KEY,B.snapshot(mission))} catch {}
    lastClock=mission.clock
  }
  function announce(message,ok=true){
    text('dispatch',message);
    audio.cue(ok);
    uiDirty=dirty=true;
  }
  function setPause(value){
    paused=value;debt=0;
    $('pause').setAttribute('aria-pressed',String(value));
    $('pause').setAttribute('aria-label',value?'Resume mission':'Pause mission');
    $('pause').innerHTML=value?'▶ <span>Resume</span>':'Ⅱ <span>Pause</span>';
    if(!shown)note(value?'Paused · You can still issue orders.':'',value?Infinity:0);
    if(value)save();
  }
  function select(values,focus=false){
    view.selection=new Set(values);
    const units=B.allies(mission).filter(u=>view.selection.has(u.id));
    if(focus&&units.length){
      const centre={x:units.reduce((n,u)=>n+u.x,0)/units.length,y:units.reduce((n,u)=>n+u.y,0)/units.length};
      renderer.centre(centre);
    }
    uiDirty=dirty=true;
  }
  function available(){return mission.status==='active'}
  function note(value,seconds=7){
    text('mapNotice',value);
    $('mapNotice').hidden=!value;
    noticeUntil=Number.isFinite(seconds)?performance.now()+seconds*1000:Infinity;
  }
  function changeTab(which){
    for(const k of ['orders','build','train']){
      $(k+'Tab').setAttribute('aria-pressed',String(k===which));
      $(k==='orders'?'orderPane':k+'Pane').hidden=k!==which;
    }
    if(which!=='build')cancelBuild();
    uiDirty=true;
  }
  function cancelBuild(){
    view.build=null;view.point=null;view.preview=null;
    $('placeControls').hidden=true;
    $$('[data-build]').forEach(e=>e.setAttribute('aria-pressed','false'));
    if(!paused)note('');
    dirty=true;
  }
  function chooseBuild(kind){
    if(!available())return;
    view.build=kind;
    view.point=kind==='extractor'?B.sectors[0]:null;
    view.preview=null;
    $$('[data-build]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.build===kind)));
    $('placeControls').hidden=false;
    if(view.point){
      setPlacement(view.point);
      renderer.focusFor(view.point);
    }else{
      note('Tap clear land near a controlled relay.',Infinity);
    }
    uiDirty=dirty=true;
  }
  function setPlacement(point){
    view.point=point;
    view.preview=B.placement(mission,view.build,point);
    note(view.preview.error||'Placement ready. Confirm build below.',Infinity);
    uiDirty=dirty=true;
  }
  function confirm(){
    if(!available()||!view.build||!view.point)return;
    const result=B.place(mission,view.build,view.point);
    announce(result.message,!!result.id);
    if(!result.id){setPlacement(view.point);return}
    cancelBuild();save();
  }
  function sendSite(site){
    if(!available())return;
    cancelBuild();
    if(!ids().length&&allIds().length)select([allIds()[0]]);
    const line=B.captureOrder(mission,ids(),site.id);
    announce(line,!line.startsWith('Select'));
    const p=renderer.screen(site);
    if(p.x<0||p.x>map.clientWidth||p.y<30||p.y>map.clientHeight-47)renderer.centre(site);
    save();
  }
  function mapAction(p,multi=false){
    if(!available())return;
    if(view.build){setPlacement(p);return}
    const near = (q,r) => (q.x-p.x)**2+(q.y-p.y)**2<r**2;
    const units=B.allies(mission).filter(u=>near(u,Math.max(.51,11/renderer.scale())));
    units.sort((a,b)=>(a.x-p.x)**2+(a.y-p.y)**2-(b.x-p.x)**2-(b.y-p.y)**2);
    if(units.length){
      const id=units[0].id;
      const target=multi?ids().includes(id)?ids().filter(n=>n!==id):[...ids(),id]:[id];
      select(target);
      changeTab('orders');
      announce(name(units[0])+' selected.');
      return;
    }
    const site=B.sectors.find(s=>near(s,1.24));
    if(site){sendSite(site);return}
    const target=mission.units.find(u=>u.team===2&&near(u,.9)&&B.visible(mission,u));
    if(target){announce(B.attackOrder(mission,ids(),target.id));save();return}
    const b=mission.structures.find(b=>near(b,.58));
    if(b?.kind==='yard'){changeTab('train');return}
    if(b?.kind==='relay'&&!ids().length){renderer.centre(b);return}
    const move=B.moveOrder(mission,ids(),p);
    announce(move,move.endsWith('moving.'));
    save();
  }
  function show(kind,tag,title,fill,actions){
    const modal=$('modal');
    if(!modal.open)pauseOnDialog=paused;
    setPause(true);
    shown=kind;
    text('modalTag',tag);text('modalTitle',title);
    $('modalBody').replaceChildren();$('modalActions').replaceChildren();
    fill($('modalBody'));
    for(const [label,callback] of actions){
      const button=document.createElement('button');
      button.className=$('modalActions').children.length?'subtle':'primary';
      button.type='button';button.textContent=label;button.addEventListener('click',callback);
      $('modalActions').append(button);
    }
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  const close = () => $('modal').close();
  function guide(){
    show('guide','FIELD GUIDE','Command the beachhead',body=>{
      body.innerHTML='<p>Move Line One to <strong>Pier Relay</strong> and hold the pad until it turns green. Build an extractor there, then a generator and assembly yard nearby. Produce reinforcements to defend the pier and take <strong>North Relay</strong>.</p>'+
        '<ul><li>Tap a squad to select it. Tap land to move, a relay to capture, or a visible hostile to engage.</li>'+
        '<li>Drag to pan. Pinch or use the zoom buttons. The inset fits the whole coast.</li>'+
        '<li>Use <strong>Build</strong>, choose a structure, tap a tile and confirm. A brownout stops the extractor and production.</li>'+
        '<li>At a keyboard, focus the map, use arrow keys and press Enter. Keys 1 and 2 send your selection to the two relays. P pauses. A selects all.</li></ul>';
    },[['Back to map',close],['Field reports',fieldReports],['Restart mission',confirmRestart]]);
  }
  function confirmRestart(){
    show('restart','RELAY BEACHHEAD','Restart this mission?',body=>{
      body.textContent='This resets the battle and replaces its checkpoint.';
    },[['Keep playing',close],['Restart battle',reset]]);
  }
  function fieldReports(){
    show('reports','COMMUNICATIONS','Field reports',body=>{
      const log=document.createElement('div');log.className='reportLog';
      for(const record of [...mission.reports].reverse()){
        const row=document.createElement('div'), stamp=document.createElement('time');
        stamp.textContent=time(record.tick);row.append(stamp,document.createTextNode(record.text));
        log.append(row);
      }
      body.append(log)
    },[['Back to map',close]]);
  }
  function reset(){
    mission=B.createMission(transfer);indexReport=-1;
    terminalShown=false;select([B.allies(mission)[0].id]);changeTab('orders');
    renderer.settle(mission);text('dispatch','Line One ready. Capture Pier Relay.');
    if($('modal').open){pauseOnDialog=false;close()}else setPause(false);
    save();uiDirty=dirty=true;
  }
  function time(tick){
    const sec=Math.floor(tick/20);
    return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
  }
  function end(){
    if(terminalShown)return;
    terminalShown=true;
    save();
    const won=mission.status==='won';
    show('end','MISSION 01 / '+(won?'COMPLETE':'SIGNAL LOST'),won?'Beachhead secured':'Relay lost',body=>{
      const p=document.createElement('p');
      p.textContent=won?'Both relays answer to you. The northern line has gone quiet. A new dispatch is waiting beyond the ridge.':'The resistance took out the command relay. Try positioning a second line squad at the pier before taking the ridge.';
      const stats=document.createElement('p');
      stats.textContent='Time '+time(mission.clock)+' · Structures built '+mission.built+' · Units produced '+mission.trained;
      body.append(p,stats);
    },[['Inspect map',close],['Play again',reset]]);
  }
  function renderDock(force=false){
    const chosen=B.allies(mission);
    const surviving=new Set(chosen.map(u=>u.id));
    const selected=chosen.filter(u=>view.selection.has(u.id));
    const label=selected.length>1 ? selected.length+' squads selected' : selected.length===1 ? name(selected[0])+' selected' : 'No squad selected';
    text('selection',label);
    view.selection=new Set(ids().filter(id=>surviving.has(id)));
    $('all').disabled=!chosen.length;
    $('reserve').hidden=!!chosen.length||!B.active(mission,'relay')||!available();
    const mark=chosen.map(u=>u.id).join(',');
    if(force||mark!==squadMarkup){
      squadMarkup=mark;$('squadList').replaceChildren();
      for(const u of chosen){
        const button=document.createElement('button');
        button.type='button';button.dataset.squad=u.id;
        const label=document.createElement('span');label.textContent=name(u);
        const bar=document.createElement('span');bar.className='smallBar';bar.append(document.createElement('i'));
        button.append(label,bar);button.onclick=()=>select([u.id],true);
        $('squadList').append(button)
      }
    }
    for(const b of $('squadList').children){
      const u=chosen.find(u=>u.id===Number(b.dataset.squad));
      b.setAttribute('aria-pressed',String(view.selection.has(u.id)));
      b.querySelector('i').style.width=(u.hp/B.troops[u.kind].hp*100)+'%';
    }
    const pier=mission.sites.pier.owner,ridge=mission.sites.ridge.owner;
    text('orderPier',pier===1?'Defend pier':'Capture pier');
    text('orderRidge',ridge===1?'Defend north':'Capture north');
    $('orderPier').disabled=$('orderRidge').disabled=!chosen.length||!available();
    const canBuild=available() && !!B.active(mission,'relay');
    for(const button of $$('[data-build]')){
      const kind=button.dataset.build;
      button.disabled=!canBuild||(kind==='extractor'&&(pier!==1||mission.structures.some(b=>b.kind===kind)))||mission.supply<B.builds[kind].cost;
    }
    if(view.build&&view.point)view.preview=B.placement(mission,view.build,view.point);
    $('confirmBuild').disabled=!canBuild||!view.preview||!!view.preview.error;
    const yard=B.active(mission,'yard'), grid=B.power(mission);
    text('queueCount',mission.queue.length?' '+mission.queue.length:'');
    text('productionStatus',!yard?'An assembly yard is required.':grid.brownout?'Brownout. Queue paused until power returns.':
      mission.queue.length?'Tap a queued unit to cancel and refund.':'The yard is ready. Select a unit to train.');
    for(const button of $$('[data-train]')){
      button.disabled=!available()||!yard||mission.supply<B.troops[button.dataset.train].cost||mission.queue.length>=5;
    }
    const queueShape=mission.queue.map(x=>x.kind).join(',');
    if(force||queuedMarkup!==queueShape){
      queuedMarkup=queueShape;$('queue').replaceChildren();
      mission.queue.forEach((q,i)=>{
        const button=document.createElement('button');
        button.type='button';button.textContent=B.troops[q.kind].name+' ×';button.setAttribute('aria-label','Cancel '+B.troops[q.kind].name.toLowerCase()+' at position '+(i+1));
        const bar=document.createElement('span');bar.className='smallBar';bar.append(document.createElement('i'));
        button.append(bar);
        button.onclick=()=>{if(available()){announce(B.cancelQueue(mission,i));save()}};
        $('queue').append(button);
      });
    }
    mission.queue.forEach((q,i)=>$('queue').children[i].querySelector('i').style.width=(100*(1-q.left/B.troops[q.kind].ticks))+'%');
  }
  function renderUI(force=false) {
    const grid=B.power(mission), goal=B.objective(mission);
    text('supply',mission.supply);text('power',grid.demand+' / '+grid.capacity);
    $('power').closest('.counter').classList.toggle('brownout',grid.brownout);
    text('unitCount',B.allies(mission).length);
    text('objective',goal.title);text('objectiveDetail',goal.detail);
    text('linkStatus',mission.status==='lost'?'LINK LOST':'● LINKED');
    $('pierStep').classList.toggle('done',mission.sites.pier.owner===1);
    $('baseStep').classList.toggle('done',!!B.active(mission,'yard')&&!!B.active(mission,'extractor')&&!grid.brownout);
    $('lineStep').classList.toggle('done',mission.status==='won');
    for(const [id,state] of [['pier',mission.sites.pier],['ridge',mission.sites.ridge]]){
      text(id+'State',['Neutral','Secured','Hostile'][state.owner]);
      $(id+'State').dataset.owner=state.owner;
    }
    renderDock(force);
    uiDirty=false;
  }
  function handleReports(){
    const newest=mission.reports.at(-1);
    if(!newest||newest.tick===indexReport)return;
    indexReport=newest.tick;
    const message=mission.reports.slice().reverse().find(x=>x.tick===newest.tick&&x.text.includes('convoy inbound'));
    text('dispatch',message?.text||newest.text);
    if(message&&!paused&&!view.build)note(message.text,8);
  }
  function frame(stamp) {
    requestAnimationFrame(frame);
    if(document.hidden){lastFrame=stamp;return}
    const elapsed=lastFrame?Math.min(.125,(stamp-lastFrame)*.001):0;
    lastFrame=stamp;
    if(!paused&&available()){
      debt+=elapsed;
      for(let i=0;debt>=B.DT&&i<4;i++){
        B.tick(mission);debt-=B.DT;
      }
      if(mission.clock-lastClock>=100)save();
      audio.update(true);
    }
    if(stamp>noticeUntil&&!$('mapNotice').hidden&&!paused&&!view.build)note('');
    if(uiDirty||stamp-lastUI>170){renderUI();handleReports();lastUI=stamp}
    if(dirty||(!paused&&stamp-lastVisual>=30)){
      renderer.draw(mission,view);lastVisual=stamp;dirty=false;
    }
    if(!available()&&!terminalShown)end();
  }
  $('pause').onclick=()=>{setPause(!paused);dirty=true};
  $('guide').onclick=guide;
  $('reports').onclick=$('mobileReports').onclick=fieldReports;
  $('closeModal').onclick=close;
  $('modal').addEventListener('close',()=>{
    const prior=shown;shown=null;
    setPause(prior==='end'?true:pauseOnDialog);dirty=true;
  });
  $('audioToggle').onclick=async()=>{
    const button=$('audioToggle');
    button.disabled=true;
    try{soundOn=await audio.set(!soundOn)}finally{button.disabled=false}
    button.textContent=soundOn?'♫':'♪';
    button.setAttribute('aria-pressed',String(soundOn));button.setAttribute('aria-label',soundOn?'Sound on':'Sound off');
  };
  $('all').onclick=()=>{select(allIds());changeTab('orders');announce('All squads selected.')};
  $('orderPier').onclick=()=>sendSite(B.sectors[0]);
  $('orderRidge').onclick=()=>sendSite(B.sectors[1]);
  $('locPier').onclick=()=>{renderer.centre(B.sectors[0]);dirty=true};
  $('locRidge').onclick=()=>{renderer.centre(B.sectors[1]);dirty=true};
  $('reserve').onclick=()=>{
    const message=B.reinforce(mission);select(allIds(),true);announce(message);save();
  };
  ['orders','build','train'].forEach(k=>$(k+'Tab').onclick=()=>changeTab(k));
  $$('[data-build]').forEach(button=>button.onclick=()=>chooseBuild(button.dataset.build));
  $$('[data-train]').forEach(button=>button.onclick=()=>{
    if(available()){
      const message=B.enqueue(mission,button.dataset.train);
      announce(message,message.startsWith('Queued'));save();
    }
  });
  $('confirmBuild').onclick=confirm;
  $('cancelBuild').onclick=cancelBuild;
  $('tacticalInset').onclick=()=>{renderer.overview();dirty=true};
  $('zoomOut').onclick=()=>{renderer.changeZoom(.79);dirty=true};
  $('zoomIn').onclick=()=>{renderer.changeZoom(1.26);dirty=true};
  $('center').onclick=()=>{
    const unit=B.allies(mission).find(u=>view.selection.has(u.id));
    renderer.centre(unit||B.HQ);dirty=true
  };

  const pointers=new Map();
  let pinch=false;
  function local(e) {const r=map.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
  function pointerAdd(e){
    if(e.pointerType==='mouse'&&e.button!==0)return;
    const p=local(e);
    pointers.set(e.pointerId,{...p,origin:p,drag:false});
    pinch=pointers.size>1;
    if(pinch)for(const entry of pointers.values())entry.drag=true;
    map.setPointerCapture(e.pointerId);
  }
  function pointerMove(e){
    const prev=pointers.get(e.pointerId);if(!prev)return;
    const p=local(e);
    const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)?.[1];
    if(other){
      const old=Math.hypot(prev.x-other.x,prev.y-other.y), size=Math.hypot(p.x-other.x,p.y-other.y);
      if(old>4&&size>4){
        renderer.pan((p.x-prev.x)*.5,(p.y-prev.y)*.5);
        renderer.changeZoom(size/old,{x:(p.x+other.x)*.5,y:(p.y+other.y)*.5});
      }
      prev.drag=true;
    }else if(prev.drag||Math.hypot(p.x-prev.origin.x,p.y-prev.origin.y)>6){
      prev.drag=true;
      renderer.pan(p.x-prev.x,p.y-prev.y);
    }
    prev.x=p.x;prev.y=p.y;dirty=true;
  }
  function pointerEnd(e){
    const prev=pointers.get(e.pointerId);
    if(!prev)return;
    if(e.type==='pointerup'&&!prev.drag&&!pinch){
      view.cursor=null;mapAction(renderer.world(local(e)),e.shiftKey)
    }
    pointers.delete(e.pointerId);if(!pointers.size)pinch=false;
    dirty=true;
  }
  map.addEventListener('pointerdown',pointerAdd);
  map.addEventListener('pointermove',pointerMove);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(event,pointerEnd);
  map.addEventListener('wheel',e=>{
    e.preventDefault();renderer.changeZoom(e.deltaY<0?1.13:.885,local(e));dirty=true;
  },{passive:false});

  map.addEventListener('keydown',e=>{
    const k=e.key;
    if(k==='+'||k==='-'||k==='='){e.preventDefault();renderer.changeZoom(k==='-'?.8:1.25);dirty=true;return}
    const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(k==='Enter'||k===' '||keys[k]){
      e.preventDefault();
      const anchor=view.cursor||B.allies(mission).find(u=>view.selection.has(u.id))||B.HQ;
      if(keys[k]){
        const [dx,dy]=keys[k];
        view.cursor={x:clamp(Math.floor(anchor.x)+.5+dx,.5,BEACHHEAD_MAP.width-.5),
          y:clamp(Math.floor(anchor.y)+.5+dy,.5,BEACHHEAD_MAP.height-.5)};
        renderer.focusFor(view.cursor);
        if(view.build)setPlacement(view.cursor);
      }else if(view.build&&view.point)confirm();
      else mapAction(anchor,e.shiftKey);
      dirty=true;
    }
  });
  window.addEventListener('keydown',e=>{
    if($('modal').open||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
    if(e.code==='KeyP'){e.preventDefault();setPause(!paused);dirty=true}
    if(e.code==='KeyA'){e.preventDefault();select(allIds());changeTab('orders')}
    if(e.code==='Digit1'){e.preventDefault();sendSite(B.sectors[0])}
    if(e.code==='Digit2'){e.preventDefault();sendSite(B.sectors[1])}
    if(e.code==='Escape'&&view.build){e.preventDefault();cancelBuild()}
  });
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{
    debt=0;
    if(document.hidden){setPause(true);save();audio.suspend()}else audio.resume();
  });
  if(typeof ResizeObserver==='function'){
    new ResizeObserver(()=>{renderer.size();dirty=true}).observe($('battlefield'));
  }else window.addEventListener('resize',()=>{renderer.size();dirty=true});
  select(allIds().slice(0,1));renderer.size();renderer.settle(mission);setPause(false);renderUI(true);renderer.draw(mission,view);
  if(navigator.serviceWorker && location.protocol!=='file:'){
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{})
  }
  requestAnimationFrame(frame);
})();
