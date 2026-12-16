function how(){
 panel('how','FIELD GUIDE / NEEDLE POINT','Follow the signal',
  (touch?'<p>Use the <strong>left pad</strong> to walk or sidestep. Drag the view to turn. Hold <strong>FIRE</strong> to shoot and drag it to aim. Tap the orange action when you get close.</p>':'<p><strong>W A S D</strong> to move. Turn with the arrows or drag. <strong>Space</strong> to fire. <strong>E</strong> to interact. <strong>P</strong> to pause.</p>')+
  '<p><strong>Tap the map or press F</strong> to face the next target. Follow the gold route. Most patrols take two pulses. The heavy patrol takes three. Green cells restore your link.</p>'+
  '<p class="tiny">All effects are fictional. The game runs locally in your browser. A local checkpoint records the last room you entered when storage is available.</p>',[['Back',home]])
}
function intro(){
 initSound();call();fresh();for(const id of ['cover','front','brand','foot'])set(id,false);
 panel('intro','12 DEC 2026 / DURBAN','Thank you, user.',
 '<pre>&gt; YOU HAVE NOW ACTIVATED ONYX.</pre><p>You laughed. It was a radio puzzle. Then the signal triggered a memory.</p>'+
 '<p><strong>12 December 1996. Needle Point.</strong> You were looking for someone. Three notes in the rain took you to a lighthouse, down into a cave, to a printer still warm from your last transmission.</p>'+
 '<pre>&gt; SOMEONE HAS GONE EAST.</pre><p>An orange coat slips around the corner. You follow him. The clock on the wall reads 04:17 in both years.</p>',
 [['Go east',()=>{checkpoint();resume();say(touch?'Hold FIRE for two hits. Tap the map to aim.':'Space to fire. F to face a target.',4.2)}],['Back',home]])
}
function resume(){
 clearKeys();mode='play';$('app').dataset.mode='play';set('scrim',false);set('ui',true);set('pause',true);
 set('use',false);lastPrompt='';prev=performance.now();initSound();hud()
}
function pause(){
 if(!['play','records'].includes(mode))return;
 panel('pause','PAUSE / '+zones[S.stage],'Signal held',
 '<p><strong>'+objective()+'</strong></p><p>'+(touch?'Left pad to walk. Drag the view to turn. Hold FIRE and drag it to aim. Tap the orange action to interact.':'WASD to move, drag or arrows to turn. Space to fire, E to interact. P to pause.')+'</p>'+
 '<p>Tap the map or press <strong>F</strong> to face the next target. Follow the gold route.</p>'+
 (S.song.length?scoreLine(S.song):'')+'<p class="tiny">Units down '+S.kills+'/12 · Brass lamp '+(S.secret?'1':'0')+'/1</p>',
 [['Resume',resume],['Files',()=>records(pause)],['Restart',intro],['Title',home]])
}
function down(){
 tone(130,29,.8,.3,'sawtooth');
 panel('down','CARRIER LOST / 103.1 MHz','Out of range',
 '<p>The last relay is still open. Everything you disabled stays down.</p><p>Sidestep the red pulses. Tap the map to face your target.</p>',
 [['Retry here',()=>{S.x=entries[S.stage];S.y=7.5;S.a=0;S.hp=100;S.hurt=S.kick=S.flash=S.cool=0;S.inv=2;S.balls=[];S.bits=[];for(const b of drones()){b.wait=2+(b.i%4)*.5;b.x=b.spawnX;b.y=b.spawnY;b.phase=0;b.absorbed=0;b.shield=false;b.lock=null;b.lane=null;b.burst=0;b.burstT=0;b.dashT=0;b.lastAtk=-1;b.atkPlan=0}resume();say('Signal restored.',2)}],['Title',home]])
}
function lamp(){
 S.secret=true;S.hp=100;checkpoint();ring(0);ring(2,.31);
 panel('lamp','SECRET 01 / MAINTENANCE','The brass lamp',
 '<pre>&gt; LOOK\n\nYou are in a little room above the sea. A brass lamp is here.\n\n&gt; TAKE LAMP\n\nTaken.</pre>'+
 '<p>There’s a scrap of paper under it, in your handwriting.</p><p><strong>“When the two lights meet, let the opposite one through.”</strong></p>'+
 '<p class="tiny">Link restored. The note was filed under Project ONYX.</p>',
 [['Back to the tunnel',()=>{S.a=-Math.PI/2;resume()}]])
}
function say(msg,time=3){S.line=msg;S.time=time;put('caption',msg);set('caption',true)}
function drones(){return S.bots.filter(b=>b.hp>0&&b.stage===S.stage)}
function monitor(){
 call();panel('tv','CCTV 03 / EAST GATE','Two feeds. One delay.',
 '<canvas width="300" height="92" id="screen" aria-label="Two camera feeds of the runner and a signal alignment indicator"></canvas>'+
 '<p>His feed leads yours. Align the pulses to unlock the gate.</p>'+
 '<div id="dial"><button aria-label="Reduce delay" id="minus" class="btn alt">-</button><div id="read" aria-live="polite"></div><button aria-label="Increase delay" id="plus" class="btn alt">+</button></div><p class="tiny" id="quality"></p>',
 [['Lock signal',match],['Back',resume]]);
 for(let [id,n] of [['minus',-1],['plus',1]]){$(id).onclick=()=>tune(n)}
 tune(0);paintTV(tick)
}
function tune(n){sync=clamp(sync+10*n,0,500);put('read','+'+sync+' ms');put('quality',sync===310?'IN PHASE · Both pulses line up.':sync<310?'Feed B leads. Increase the delay.':'Feed B trails. Reduce the delay.');if(n)tone(210+sync,210+sync,.1,.1,'sine')}
function paintTV(t){
 let screen=$('screen');if(!screen)return;
 const g=pen(screen);box(g,0,0,300,92,'#03191e');
 for(let i=0;i<2;i++){
  let x=i*151,shift=i*(310-sync)/1000,p=t+shift*3,base=x+75;
  box(g,x,0,147,66,'#0a2830');
  for(let j=-3;j<=3;j++){line(g,base+j*11,44,base+j*28,65,'#2f5558');line(g,base+j*12,14,base+j*28,0,'#204349')}
  for(let j=0;j<4;j++){
   let z=4+j*10;box(g,x+z,3+j*3,2,55-j*5,'#27605c');box(g,x+144-z,3+j*3,2,55-j*5,'#27605c')
  }
  g.drawImage(runner[floor(p*6)%4],round(base-15+sin(p*2.5)*30),8,29,55);
  for(let y=1;y<65;y+=3)box(g,x,y,147,1,'#0422276e');
  words(g,i?'B / 2026':'A / 1996',x+5,11,10,'#ffe5ab');
  for(let dx=0;dx<298;dx++){
   let a=dx-148-shift*365;
   let value=sin(a*.2)*Math.exp(-a*a/520);
   box(g,dx,78+value*11,2,2,i?'#ffb95e':'#72fff6');
  }
 }
}
function match(){
 if(sync!==310){tone(122,35,.3,.2,'square');put('quality',sync<310?'Still out. Add more delay.':'Still out. Reduce the delay.');return}
 tone(440,880,.48,.16);panel('matched','OFFSET LOCKED / +310 MS','Seen this before?',
 '<p>He lifts his left hand. A white burn runs across the cuff. You turn your wrist over.</p><p><strong>Same mark.</strong></p>'+
 '<pre>CAM  A    12 DEC 1996\nCAM  B    12 DEC 2026\nBADGE     031 / 031</pre><p>Three patrols stand between you and the radios. Start at either end of the hall.</p>',
 [['Enter relay hall',()=>{openGate();resume();say('Three patrols. Tap the map to turn.',2.8)}]])
}
