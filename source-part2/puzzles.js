function slots(keys){
 return [...(keys+'   ').slice(0,3)].map(k=>'<i data-dot="'+k+'" aria-label="'+({L:'Long',S:'Short'}[k]||'Empty')+'"></i>').join('')
}
function callBox(){
 S.seen=true;save();say(placeText());
 panelStart('post','Outgoing call','Needle Point · 103.1 MHz');
 show('<p>The receiver picks up the beacon. Three flashes, in the same rhythm as the call on the radio.</p><div class="scope" id="flashbox">'+slots(CALL)+'</div><p class="goal">Short · Short · Long</p><div class="note">The keeper has scratched a note into the brass. “Coming home? Give the door the call backwards.”</div>'+row(btn('Again',replayCall),primary('Tower door',()=>walkTo('door'))));
 replayCall()
}
function replayCall(){
 const n=++wSeq;
 document.querySelectorAll('#flashbox i').forEach((a,i)=>{
  setTimeout(()=>{if(n!==wSeq)return;const l=CALL[i]==='L';knock(l);a.classList.add('lit');setTimeout(()=>a.classList.remove('lit'),l?760:230)},[20,620,1220][i])
 })
}
function doorPuzzle(){
 if(S.open){interact('door');return}
 panelStart('knock','The echo lock','01 / 03 · Tower door');
 show('<p>A brass plate reads <strong>“Last flash first.”</strong> Reproduce the beacon’s call in reverse.</p><div class="scope" id="echo">'+slots(S.knocks)+'</div><div class="buttons lampStrip">'+btn('<b></b>Short',()=>pressKnock('S'))+btn('<b class="long"></b>Long',()=>pressKnock('L'))+'</div>'+row(btn('Clear',()=>pressKnock('clear')),primary('Try door',tryDoor))+
 '<div class="bar">'+btn('Signal post',()=>walkTo('post'),'plain')+btn('Hint',()=>tell(knockAdvice()),'plain')+'</div>'+msg());
 if(S.seen)tell('Logged call • short, short, long.')
}
function knockAdvice(){return S.seen?'Knock long, then short, then short. Try the door.':'The signal post west of the door records the outward call.'}
function pressKnock(k){
 if(k==='clear'){S.knocks='';clack()}
 else if(k==='undo')S.knocks=S.knocks.slice(0,-1);
 else{if(S.knocks.length>=3)S.knocks='';S.knocks+=k;knock(k==='L')}
 id('echo').innerHTML=slots(S.knocks);tell([...S.knocks].map(ch=>ch==='L'?'Long':'Short').join(' · '));save()
}
function tryDoor(){
 if(S.knocks!==reverseCall){misfire();tell(S.knocks.length!==3?'The lock expects exactly three knocks.':S.knocks===CALL?'That’s the outgoing call. The door wants the echo.':'The bolt rattles but stays shut. Try the call in reverse.');return}
 S.open=true;S.seen=true;save();chime();
 panelStart('entry','The bolt slides back','01 / 03 · Echo answered');
 show('<p>The door swings inwards. Beyond it, chains rattle in a room that smells of lamp oil and salt.</p>'+row(primary('Enter tower',()=>change(1,105,1))));
 say(placeText());renderWorld(now)
}
function logbook(){
 S.book=true;save();
 panelInfo('log',"The keeper's log",'<div class="note"><p>12 December 1996</p><p>Lost the iron weight down the shaft. Four litres in the big cylinder works just as well. If only I’d marked the glass.</p><p>Left the lamp lit. The survey party is still down there.</p></div><p class="fine">Your notebook now holds a copy.</p>',()=>primary('Rain tanks',()=>walkTo('pump')))
}
function chalk(){
 S.rubbing=true;save();
 panelInfo('wall',"The surveyor's map",'<p>Someone has sketched a path among eight squares. It runs across the <strong>top</strong> first, then down through the <strong>centre</strong>.</p><p class="note">“Wake both stones on the same ray. Only then will the eye see.”</p><p class="fine">Small print beneath the map reads “Try a magic word.”</p>',()=>primary('Light table',()=>walkTo('lens')))
}
function pumpPuzzle(){
 if(S.hatch){panelInfo('pump','Balanced','<p>The heavy tank hangs steady at exactly four litres. The passage is open.</p>',()=>primary('To hatch',()=>walkTo('hatch')));return}
 panelStart('pump','Rain counterweight','02 / 03 · Service hatch');
 const set=[0,1].map(i=>'<div class="tank"><div class="gauge"><div class="glass" style="height:'+tubes[i]*20+'%"><div class="water" id="water'+i+'"></div></div></div><span class="amount" id="tank'+i+'"></span>'+btn('Fill '+tubes[i]+' L',()=>adjust(i))+btn('Empty '+tubes[i]+' L',()=>adjust(i+2))+btn('Pour into '+tubes[1-i]+' L',()=>adjust(i+4))+'</div>').join('');
 show('<p>Get <strong>4 litres into the 5 L tank</strong>. Water pours until the source is empty or the other tank is full.</p><div class="tanks">'+set+'</div><div class="bar">'+btn('Reset',()=>adjust(-1),'plain')+btn('Next move',()=>tell('Try this • '+pumpPlan(S.tanks).map(i=>taps[i])[0]),'plain')+'</div>'+msg());refreshTanks()
}
function refreshTanks(){
 for(let i=0;i<2;i++){
  const k=S.tanks[i],w=id('water'+i);w.style.height=k*100/tubes[i]+'%';w.style.opacity=k?1:0;
  id('tank'+i).textContent=k+' / '+tubes[i]+' L';
  const tank=id('tank'+i).parentElement,btns=tank.querySelectorAll('button');
  btns[0].disabled=k===tubes[i];btns[1].disabled=!k;btns[2].disabled=!k||S.tanks[1-i]===tubes[1-i]
 }
}
function adjust(m){
 if(S.hatch)return;
 const prev=S.tanks;
 S.tanks=m<0?[0,0]:pour(S.tanks,m);waterFX();refreshTanks();
 tell(m<0?'Both tanks drained.':m>=4?(prev[m%2]-S.tanks[m%2])+' L transferred.':taps[m]+'.');
 if(S.tanks[0]===4){
  S.hatch=true;chime();say(placeText());renderWorld(now);
  for(const a of panel.querySelectorAll('button'))a.disabled=true;
  tell('Exactly 4 L. The chain tightens.');
  pendingTimer=setTimeout(()=>{
   if(sceneName!=='pump')return;
   panelStart('balanced','The hatch rises','02 / 03 · Counterweight set');
   show('<p>Below the boards, an iron ladder descends into a cavern. '+(S.lamp?'The little flame leans towards it.':'It is pitch black. You’ll need the lamp on the bench.')+'</p>'+row(primary(S.lamp?'To the hatch':'Get lamp',()=>walkTo(S.lamp?'hatch':'lamp'))))
  },480)
 }
 save()
}
function lightPuzzle(){
 if(S.lit){panelInfo('lens','A living beam','<p>Light flows east, into a crack in the wall. An old machine is tapping.</p>',()=>primary('Follow beam',()=>walkTo('relay')));return}
 panelStart('mirror','The light table','03 / 03 · Tide cavern');
 show('<p>Your lamp sits on the left. Turn the mirrors to light <strong>both diamonds</strong> and reach the eye on the right in one beam.</p><div class="board" id="board"></div><div class="bar"><span id="rayStatus" class="kcap"></span>'+btn('Reset',()=>{S.mirrors=originMirrors;drawTable();save();tell('')},'plain')+btn('Hint',()=>tell(lightAdvice()),'plain')+'</div>'+row(primary('Lock beam',lockRay))+msg());
 drawTable()
}
function drawTable(){
 let html='',ray=trace(S.mirrors);
 for(let y=0;y<5;y++)for(let x=0;x<7;x++){
  const k=at(mirrors,x,y),gem=at(gems,x,y);
  if(k>=0){
   const name=String.fromCharCode(65+k),back=!!(S.mirrors&(1<<k));
   html+='<button class="cell mirror '+(back?'back ':'')+(ray.hit.includes(k)?'on':'')+'" id="mir'+k+'" aria-label="Mirror '+name+' sloping '+(back?'down':'up')+' to the right"><small>'+name+'</small></button>'
  }else if(gem!==-1)html+='<div class="cell gem '+(ray.charge&(1<<gem)?'on':'')+'"></div>';
  else if(y===2&&(x===0||x===6))html+='<div class="cell endpoint '+(x===6&&ray.exit?'on':'')+'">'+(x?'Eye':icon('star'))+'</div>';
  else html+='<div class="cell"></div>'
 }
 const points=ray.path.map(([x,y])=>[(x+.5)*100,(y+.5)*100]);
 points[0]=[76,250];if(ray.exit)points[points.length-1]=[608,250];
 html+='<svg class="beams" viewBox="0 0 700 500"><polyline fill="none" stroke="#ff991c" stroke-width="9" points="'+points.map(v=>v.join(',')).join(' ')+'"/><polyline fill="none" stroke="#fff6ae" stroke-width="4" points="'+points.map(v=>v.join(',')).join(' ')+'"/></svg>';
 id('board').innerHTML=html;
 mirrors.forEach((v,k)=>id('mir'+k).onclick=()=>rotateMirror(k));
 id('rayStatus').textContent=String((ray.charge&1)+(ray.charge>>1))+'/2 lit · '+(ray.exit?'Eye on':'Eye off');
}
function rotateMirror(k){
 const focus=document.activeElement===id('mir'+k);S.mirrors^=1<<k;drawTable();save();
 if(focus)id('mir'+k).focus({preventScroll:true});
 const ray=trace(S.mirrors);
 blip(hz(60+k),.2,'triangle',.1);
 tell(ray.won?'Both stones sing. Lock the beam.':'')
}
function lightAdvice(){
 const i=mirrorTip(S.mirrors);
 if(i<0)return 'Lock the beam.';
 const d=['up','right','down','right','up','right'][i];
 return 'Turn mirror '+String.fromCharCode(65+i)+' to send the light '+d+'.'
}
function lockRay(){
 const beam=trace(S.mirrors);
 if(!beam.won){misfire();tell(beam.exit?'The eye is lit, but both diamonds need the same beam.':'The eye is still dark. Start at the lamp and follow the ray.');return}
 S.lit=true;chime();close();say('A narrow door opens in the rock. Beyond it, a <b>green cursor</b> blinks. Walk east.');renderWorld(now)
}
