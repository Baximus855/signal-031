// All notes are synthesised locally. The three digits live only for this run.
const pitches=[293.665,349.228,440],keysNames=['LOW','MID','HIGH'];
function ring(n,t=0){
 const f=pitches[n];tone(f,f,.36,.18,'triangle',t);tone(f*2,f*2,.24,.052,'sine',t);tone(f*.5,f*.5,.43,.09,'sine',t)
}
function ringOut(notes,delay=0){notes.forEach((n,i)=>ring(n,delay+i*.31))}
function scoreLine(notes){
 return '<div class="score">'+[0,1,2].map((_,j)=>{
  let n=notes[j];return '<span class="key'+(n==null?' empty':'')+'">'+(n==null?'·':(n+1)+' '+keysNames[n])+'</span>'
 }).join('')+'</div>'
}
let panelPort=0,typed=[];
function radio(j){
 panelPort=j;typed=[];
 const answering=!!S.song.length,port=ports[j].name,from=ports[1-j].name;
 let text=answering?
  '<p>His receiver played this <strong>sixteen seconds before</strong> you picked the notes.</p><div class="readout">FROM HIS SET  /  04:16:52</div>'+scoreLine(S.song)+
  '<div class="readout">REPLY  /  PLAY IT BACKWARDS</div>':
  '<p>There’s a radio on the other side of the hall. Make up a three-note call. See who answers.</p><div class="readout">OUTGOING  /  04:17:08</div>';
 panel('radio','RELAY '+port+' / 103.1 MHz',answering?'An old recording':'Make the call',text+
  '<div id="typed"></div><div id="piano">'+keysNames.map((k,n)=>'<button class="note" data-note="'+n+'"><b>'+(n+1)+'</b>'+k+'</button>').join('')+'</div>'+
  '<div id="response" class="tiny" role="status"></div>',
  [[answering?'Send reply':'Transmit',sendCall],['Clear',()=>{typed=[];showNotes()}],['Back',resume]]);
 for(let b of $('piano').children)b.onclick=()=>enterNote(Number(b.dataset.note));
 if(answering)ringOut(S.song);
 showNotes()
}
function showNotes(msg){
 $('typed').innerHTML=scoreLine(typed);
 put('response',msg||(typed.length===3?(S.song.length?'Send your reply.':'Transmit your call.'):'Tap the keys or press 1, 2 or 3.'))
}
function enterNote(n){
 if(mode!=='radio')return;
 if(typed.length===3)typed=[];
 typed.push(n);ring(n);showNotes()
}
function sendCall(){
 if(typed.length<3){showNotes('Enter all three notes first.');return}
 const j=panelPort;
 if(!S.song.length){
  S.song=typed.slice();S.first=j;map[j?13:1][13]=ports[j].name.toLowerCase();ringOut(S.song);
  checkpoint();S.a=j?-Math.PI/2:Math.PI/2;resume();say('A voice on relay '+ports[1-j].name+'. Across the hall.',3.5)
 }else{
  if(typed.some((n,i)=>n!==S.song[2-i])){
   tone(144,77,.21,.1,'square');typed=[];showNotes('Out of phase. Read his notes from right to left.');return
  }
  S.answered=true;checkpoint();map[j?13:1][13]=ports[j].name.toLowerCase();ringOut(typed);S.a=atan2(7.5-S.y,13.5-S.x);
  panel('voice','TWO STATIONS / ONE CALL SIGN','A voice in the rain',
   '<p>“You made that up, didn’t you? So did I.”</p><p>A siren cuts him off. You hear the same siren through the wall a moment later.</p><p><strong>“Meet me outside. Watch the big one. Wait for its eye to open.”</strong></p>',
   [['Head for the deck',()=>{resume();say('Follow the route to the east shutter.',2.7)}]])
 }
}
function rhythm(dt){
 const s=S;
 s.beat-=dt;if(s.beat>0)return;
 s.beat=.31+(s.beat% .31);let i=s.beats++%24;
 const roots=[73.416,58.27,43.654,65.41],root=roots[floor(i/6)];
 if(s.stage===3){
  if(i%6<3)tone(pitches[s.song[i%6]],pitches[s.song[i%6]],.75,.065,'triangle');
  if(i%6===0)tone(root,root,1.6,.08);
  return
 }
 if(i%3===0){tone(125,36,.22,.16);tone(root,root,.54,.09,'triangle')}
 if(s.stage&&i%3===2)tone(228,73,.125,.025,'square');
 if(s.stage===2){tone(root*2,root,.21,.04,'sawtooth');if(i%3===1)tone(810,230,.062,.023,'triangle')}
 if(s.stage===1&&i%6===0)tone(root*4,root*4,1.18,.04)
}
