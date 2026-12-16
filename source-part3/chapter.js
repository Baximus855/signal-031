// Only room state, puzzle choices and counters are persisted. No input recordings.
const saveKey='onyx.signal031.goneeast.v2';
function checkpoint(){
 const {stage,song,first,answered,secret,files,shots,fuses,victory}=S;
 const dead=S.bots.map(b=>b.hp===0);
 try{localStorage.setItem(saveKey,JSON.stringify({stage,song,first,answered,secret,files,shots,fuses,dead,victory}))}catch{}
}
function loadCheckpoint(){
 try{
  const a=JSON.parse(localStorage.getItem(saveKey));
  if(!a||!Number.isInteger(a.stage)||a.stage<0||a.stage>5||!Array.isArray(a.song)||![0,3].includes(a.song.length)||!a.song.every(n=>[0,1,2].includes(n))||!Array.isArray(a.dead)||a.dead.length!==12)return null;
  if(!Number.isInteger(a.files)||a.files<0||a.files>6||!Number.isInteger(a.shots)||a.shots<0||!Number.isInteger(a.fuses)||a.fuses<0||a.fuses>7)return null;
  if(a.stage>1&&(!a.answered||!a.song.length)||a.song.length&&![0,1].includes(a.first)||!a.song.length&&(a.first!==-1||a.answered))return null;
  return a
 }catch{return null}
}
function restore(){
 const a=loadCheckpoint();if(!a){home();return}
 fresh();for(const id of ['cover','front','brand','foot'])set(id,false);
 for(const k of ['stage','first','song','files','answered','fuses','shots','secret'])S[k]=a[k];
 S.x=entries[S.stage];S.inv=1.8;S.victory=!!a.victory;
 for(let i=0;i<S.stage;i++)map[7][gates[i]]='!';
 for(let b of S.bots)if(a.dead[b.i]&&b.stage<=S.stage){b.hp=0;S.kills++}
 for(let j=0;j<2;j++)if(S.answered||S.first===j)map[j?13:1][13]=ports[j].name.toLowerCase();
 fit();if(S.stage===5&&S.victory&&!drones().length){sunlight();return}
 resume();say('Checkpoint / '+zones[S.stage],2.4)
}
const files=[
 ['CCTV maintenance','Both clocks stopped at 04:17. Rain fell on one camera and rose on the other. Added 310 ms to the second feed. The two images held.'],
 ['Field recording','Two receivers use call sign 031. Each operator heard the other’s call before making his own. Play the reply backwards to clear the line.'],
 ['Project ONYX / Research','The disruption left a pocket between two universes. It has no sky. The weather outside these windows is a recording of Needle Point.'],
 ['Cold archive','A rain sample crossed the boundary intact. A desk drawer contained two copies of the same brass key. We have no explanation for the scratches on only one of them.'],
 ['Station engineer','Three breakers feed one lift. It draws exactly 13 MW. The south generator is the only one that can carry the larger share. Hangar access lies beyond the vault.'],
 ['Anchor vault','One carrier is local. The other belongs to a visitor. Invert the visitor’s signal to release his tether. The pull will carry him towards his own side.']
];
function fileText(i){return '<div class="readout">PROJECT ONYX / CLASSIFIED 0'+(i+1)+'</div><p><strong>'+files[i][0]+'</strong></p><p>'+files[i][1]+'</p>'}
function records(back,i=Math.max(0,S.files-1)){
 const opts=[];
 if(i>0)opts.push(['Previous',()=>records(back,i-1)]);
 if(i+1<S.files)opts.push(['Next',()=>records(back,i+1)]);
 opts.push(['Back',back]);
 panel('records','FIELD RECORDS / '+S.files+' OF 6','Project ONYX',S.files?fileText(i):'<p>The first camera holds a file. Clear the tunnel patrol to recover it.</p>',opts)
}
const links=[[0,1,3],[0,1,2,4],[1,2,5],[0,3,4],[1,3,4,5],[2,4,5]];
function flip(v,i){for(const j of links[i])v^=1<<j;return v}
const initialBoard=flip(flip(flip(63,0),4),5);
function gridPanel(){
 panel('power','03 / DECK CIRCUIT','Light all six',
  '<p>A switch flips its own lamp and every neighbour sharing an edge. Diagonals stay put.</p><div id="grid"></div><div class="tiny" id="lamps" role="status"></div>',
  [['Send power',()=>{if(S.board!==63){put('lamps','All six lamps must show ON.');return}
    panel('file','DECK / FILE 03','The sky repeats',fileText(2),[['Enter archive',()=>{openGate();resume();say('Try firing once. Watch his hand.',3.2)}]])}],
   ['Reset',()=>{S.board=initialBoard;paintGrid()}],['Hint',gridHint],['Back',resume]]);
 if(S.board==null)S.board=initialBoard;
 for(let i=0;i<6;i++){
  const b=document.createElement('button');b.onclick=()=>{S.board=flip(S.board,i);ring(i%3);paintGrid()};$('grid').append(b)
 }
 paintGrid()
}
function paintGrid(){
 let count=0;
 for(let i=0;i<6;i++){
  const b=$('grid').children[i],on=!!(S.board&(1<<i));count+=Number(on);
  b.setAttribute('aria-pressed',String(on));b.textContent=(i+1)+(on?'  ON':'  OFF')
 }
 put('lamps',count===6?'Power stable. Send it to the shutter.':count+' / 6 lamps lit')
}
function gridHint(){
 if(S.board===63){paintGrid();return}
 let best=null;
 for(let k=1;k<64;k++){
  let arr=[],v=S.board;
  for(let i=0;i<6;i++)if(k&(1<<i)){arr.push(i+1);v=flip(v,i)}
  if(v===63&&(!best||best.length>arr.length))best=arr
 }
 put('lamps','Try switch '+best[0]+'. '+best.length+' move'+(best.length>1?'s':'')+' left on this route.')
}
const recordsNames=['CAVE','RAIN','LAMP','GLASS'];
function archive(){
 S.order=[];
 panel('archive','04 / PROJECT ONYX / CLASSIFIED','Restore the log',
  '<p>The timestamps are corrupt. Sort the records from first to last.</p><pre>GLASS came just after RAIN.\nLAMP came before RAIN.\nCAVE came after GLASS.</pre><div id="sort"></div><div id="order" class="tiny" role="status"></div>',
  [['Read file',()=>{if(S.order.join()!=='2,1,3,0'){put('order','Out of sequence. Start with the earliest event.');resetOrder(false);return}
   panel('file','04 / RESEARCH','Duplicate key',fileText(3)+'<p><strong>Generator log</strong> · The east lift draws 13 MW. Find the numbered breakers.</p>',
    [['Enter turbines',()=>{openGate();resume();say('The low skaters fire in pairs.',2.8)}]])}],
   ['Reset',()=>resetOrder(true)],['Back',resume]]);
 for(let i=0;i<4;i++){
  const b=document.createElement('button');b.textContent=recordsNames[i];
  b.onclick=()=>{if(S.order.includes(i))return;S.order.push(i);b.disabled=true;ring(i%3);put('order',S.order.map(j=>recordsNames[j]).join(' > '))};$('sort').append(b)
 }
 resetOrder(true)
}
function resetOrder(msg){S.order=[];for(let b of $('sort').children)b.disabled=false;if(msg)put('order','Select a record to begin.')}
const fuses=[{x:46.5,y:4.55,name:'1'},{x:55.45,y:5.5,name:'2'},{x:53.5,y:10.45,name:'3'}],loads=[5,6,8];
function fuseHere(){return fuses.findIndex(f=>distance(S,f)<1.28&&direct(S,f))}
function loadTotal(){return loads.reduce((a,n,i)=>a+((S.fuses&(1<<i))?n:0),0)}
function fuseTargets(){
 const candidates=fuses.filter((p,i)=>!(S.fuses&(1<<i)));
 if(S.fuses&2)return [fuses[1]];
 return candidates
}
function breaker(i){
 const on=!!(S.fuses&(1<<i));
 panel('breaker','05 / TURBINE '+(i+1),'Draw exactly 13 MW',
 '<pre>'+loads.map((n,j)=>'0'+(j+1)+'    '+n+' MW    '+(S.fuses&(1<<j)?'ON':'OFF')).join('\n')+'\n\nLIFT  '+loadTotal()+' / 13 MW</pre><p>Walk to a breaker to switch it. A surplus trips the lift.</p>',
 [[on?'Switch off':'Switch on',()=>{
  S.fuses^=1<<i;ring(i);checkpoint();resume();face();
  say(loadTotal()===13?'Lift ready. Head east.':loadTotal()+' MW connected. You need 13.',2.6)
 }],['Back',resume]])
}
function meeting(){
 panel('meeting','06 / THE ANCHOR VAULT','He turns around.',
 '<div class="face"><canvas id="face" width="98" height="94" aria-label="The runner in an orange hood"></canvas><p>It’s your face.<br><br><strong>“I told myself to go to hell. The bastard went east.”</strong></p></div>'+
 '<p>He puts a hand over the transmitter. “You don’t even know what you’re carrying.”</p><p>His shield turns bright. <strong>Sidestep when DODGE appears. Fire when EXPOSED.</strong> The pillars stop his pulses.</p>',
 [['Enter the vault',()=>{openGate();resume();say('Watch the shield. Move between bursts.',2.8)}],['Back',resume]]);
 pen($('face')).drawImage(art.portrait,0,0)
}
function counterpart(s,b,dt,visible){
  // Three-phase endgame duel before line severance: rapid bursts, rockets, scatter sweeps & flanking rushes
  if(!b.p2&&b.hp<=20){
    b.p2=true;
    tone(120,620,.48,.24,'sawtooth');
    say('COUNTERPART OVERDRIVE! ROCKETS INBOUND!',2.2);
    const usedRoom6=s.packs.find(q=>q.used&&q.x>58);
    if(usedRoom6)usedRoom6.used=false;
  }
  if(!b.p3&&b.hp<=10){
    b.p3=true;
    s.flash=Math.max(s.flash,.35);
    tone(95,780,.55,.26,'sawtooth');
    say('COUNTERPART CRITICAL: ALL OUT ASSAULT!',2.4);
    const usedP3=s.packs.find(q=>q.used&&q.x>58);
    if(usedP3)usedP3.used=false;
  }
  const cycle=b.p3?3.55:b.p2?3.95:4.3;
  const shieldAt=b.p3?2.35:b.p2?2.55:2.75;
  const prev=b.phase;b.phase+=dt;
  if(b.phase>=cycle){b.phase-=cycle;b.lock=null;b.lane=null;b.absorbed=0;b.atkPlan=(b.atkPlan+1+(Math.random()<.45?1:0))%3}
  if(!b.lock){
    b.lock=atan2(s.y-b.y,s.x-b.x);b.side=-(b.side||1);
    b.lane={x:clamp(s.x+((s.x>65)?-5.0:5.5),59.3,68.6),y:b.side>0?9.52:5.48};
    tone(344,777,.46,.12,'triangle');
  }
  b.shield=b.phase>=shieldAt||b.absorbed>=(b.p3?5:6);
  const aim=atan2(s.y-b.y,s.x-b.x);
  if(visible){
    const burstTimes=b.p3?[0.58,0.74,0.90]:b.p2?[0.62,0.78,0.94]:[0.68,0.86,1.04];
    for(const ft of burstTimes){
      if(prev<ft&&b.phase>=ft){
        const a=b.p2||b.p3?aim:b.lock;
        tone(220,58,.18,.18,'sawtooth');
        const offs=b.p3?[-.16,0,.16]:b.p2?[-.11,.11]:[0];
        for(const off of offs)shootBall(b,cos(a),sin(a),off,{kind:'burst',speed:b.p3?3.55:b.p2?3.35:3.1,dmg:b.p3?15:14,life:6});
      }
    }
    const specT=b.p3?1.52:b.p2?1.58:1.68;
    if(prev<specT&&b.phase>=specT){
      if(!b.p2&&!b.p3){
        tone(182,47,.25,.20,'sawtooth');
        for(const off of [-.30,-.15,0,.15,.30])shootBall(b,cos(aim),sin(aim),off,{kind:'scatter',speed:2.65,dmg:11,life:5.5});
      }else if(b.atkPlan===0){
        tone(110,36,.38,.26,'sawtooth');
        shootBall(b,cos(aim),sin(aim),0,{kind:'rocket',speed:b.p3?3.6:3.35,dmg:b.p3?20:18,splash:1.15,life:6});
        if(b.p3){
          shootBall(b,cos(aim),sin(aim),-.25,{kind:'rocket',speed:3.45,dmg:18,splash:1.05,life:6});
          shootBall(b,cos(aim),sin(aim),.25,{kind:'rocket',speed:3.45,dmg:18,splash:1.05,life:6});
        }
      }else if(b.atkPlan===1){
        tone(260,52,.28,.22,'sawtooth');
        const fan=b.p3?[-.45,-.30,-.15,0,.15,.30,.45]:[-.36,-.21,-.07,.07,.21,.36];
        for(const off of fan)shootBall(b,cos(aim),sin(aim),off+(Math.random()-.5)*.05,{kind:'scatter',speed:2.55+Math.random()*.65,dmg:11,life:5.5});
      }else{
        tone(135,44,.34,.24,'sawtooth');
        shootBall(b,cos(aim),sin(aim),0,{kind:'rocket',speed:3.45,dmg:19,splash:1.15,life:6});
        for(const off of [-.24,.24])shootBall(b,cos(aim),sin(aim),off,{kind:'burst',speed:3.3,dmg:14,life:5.5});
      }
    }
    if(b.p3&&prev<2.02&&b.phase>=2.02){
      tone(240,68,.16,.18,'sawtooth');
      for(const off of [-.17,.17])shootBall(b,cos(aim),sin(aim),off,{kind:'burst',speed:3.5,dmg:14,life:5.5});
    }
  }
  if(!b.shield&&visible&&distance(b,s)>3.0&&!b.p2)return;
  let dest=b.shield?b.lane:{x:clamp(s.x+(b.side>0?3.4:-3.4),59.3,68.6),y:b.side>0?9.4:5.6};
  if(distance(s,b)<2.8)dest={x:clamp(b.x+Math.sign(b.x-s.x)*3.0,59.3,68.6),y:b.side>0?9.4:5.6};
  if(distance(b,dest)<.22)return;
  let p=dest;
  if(!openPath(b,dest)){const path=route(b,dest);p=path.find(q=>distance(q,b)>.22)||dest}
  const theta=atan2(p.y-b.y,p.x-b.x),v=dt*(b.p3?3.55:b.p2?3.2:2.75);
  move(b,v*cos(theta),v*sin(theta),.17);
}
function anchor(){
 S.mask=0;panel('anchor','06 / TEMPORAL TETHER','Release the visitor',
 '<p>Your feed is local. His feed has three bands. Set each return band to the <strong>opposite sign</strong> of his. Keep your line intact.</p>'+
 '<div class="readout">HIS SIGNAL</div><div class="bands" id="his"></div><div class="readout">RETURN / TAP TO INVERT</div><div class="bands" id="mine"></div><p class="tiny" id="nulls" role="status"></p>',
 [['Sever his link',()=>{if(S.mask!==anchorGoal()){put('nulls','Still connected. Check each pair for opposite signs.');tone(180,80,.2);return}
   S.victory=true;checkpoint();panel('release','PROJECT ONYX / LINK SEVERED','He’s slipping away.',
   '<p>The tether snaps. For an instant you can see straight through him to a road above the ocean.</p><p>His own universe is pulling him back. He bolts through the hangar doors. Outside, an engine catches.</p>',
   [['Pursue him',sunlight]])}],['Back',resume]]);
 for(let j=0;j<3;j++){
  let b=document.createElement('button'),t=document.createElement('span');t.textContent=anchorGoal()&(1<<j)?'+':'−';$('his').append(t);
  b.onclick=()=>{S.mask^=1<<j;ring(j);marks()};$('mine').append(b)
 }
 marks()
}
function anchorGoal(){return 1+((S.song[0]+3*S.song[1]+9*S.song[2])%6)}
function marks(){
 let n=0;for(let i=0;i<3;i++){
  const b=$('mine').children[i],ok=!((anchorGoal()^S.mask)&(1<<i));b.textContent=S.mask&(1<<i)?'−':'+';
  b.setAttribute('aria-label','Band '+(i+1)+' '+(b.textContent==='+'?'positive':'negative'));b.classList.toggle('ok',ok);n+=Number(ok)
 }
 put('nulls',n+' / 3 cancelled. Your line is intact.')
}
