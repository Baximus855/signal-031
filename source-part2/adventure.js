// The parser is an alternate control scheme, not a separate game.
function inventory(){
 panelStart('bag','Field bag','Inventory');
 const lamp=S.lamp?'<div class="inventory"><canvas width="32" height="25" id="handLamp" aria-hidden="true"></canvas><div><h3>Brass lamp</h3><p class="fine">Lit. Smells faintly of paraffin.</p></div></div>':'<p>The bag is empty. Three grains of sand cling to the lining.</p>';
 let notes=S.seen?'<p>Beacon • short, short, long. The door takes the call in reverse.</p>':'';
 if(S.book)notes+='<p>Keeper’s log • four litres in the large tank will lift the hatch.</p>';
 if(S.rubbing)notes+='<p>Chalk map • across the top, down the middle. Catch both stones in one beam.</p>';
 if(S.magic)notes+='<p>A tiny brass compass. Its needle points towards the nearest adventure.</p>';
 show(lamp+(notes?'<h3>Notebook</h3>'+notes:'')+'<div class="rule"></div><p class="goal">'+objective()+'</p>'+row(primary('Look around',look),btn('Close bag',close)));
 if(S.lamp){const q=g;g=id('handLamp').getContext('2d');lampSprite(15,22);glow(15,15,12,'#ff8222',.7);g=q}
}
function hint(){
 panelStart('hint','A nudge',"Keeper's notes");
 const clue=!S.open?knockAdvice():!S.lamp?'The lamp is on the workbench just inside the tower. Take it before you go down.':!S.hatch?'At the rain tanks, try this next • '+taps[pumpPlan(S.tanks)[0]]+'.':!S.lit?('At the light table • '+lightAdvice()):!S.sent?'Use the terminal to send the tape.':'The circuit is complete.';
 const nr=!S.open?0:!S.hatch||!S.lamp?1:2;
 const k=nr>S.room?(S.room===0?'door':'hatch'):nr<S.room?(S.room===2?'up':'exit'):!S.open?(S.seen?'door':'post'):!S.lamp?'lamp':!S.hatch?'pump':!S.lit?'lens':'relay';
 const obj=items().find(i=>i[0]===k);
 show('<p class="goal">'+objective()+'</p><p class="note">'+clue+'</p>'+row(obj?primary('Go to '+itemName(obj),()=>walkTo(k)):'',btn('Close hint',close)))
}
function menu(){
 panelStart('menu','The light below','Signal 031 · Part II');
 show('<p>'+objective()+'</p><p class="fine">Tap a marker to walk over and use it. Hold the direction keys to explore. Press E to act, I for your bag or / to type.</p><div class="parts">'+primary('Continue',close)+btn('Hint',hint)+btn('Look around',look)+btn('Commands',command)+(S.sent?btn('Ending',ending):'')+btn('Part I',()=>{save();location.href='./index.html'})+'</div><p class="fine">'+(storageOK?'Your progress is saved on this device.':'Storage is unavailable. Keep this tab open to retain progress.')+'</p>'+row(btn('About',about,'plain'),btn('Restart Part II',restart,'plain')))
}
function about(){
 panelStart('about','For Will Crowther','Signal 031 · Onyx');
 show('<p>I like to think the first tool you need in a cave is a good verb.</p><p>Try <strong>LOOK</strong>, <strong>TAKE LAMP</strong> or <strong>GO EAST</strong>. If you remember an old magic word, there’s a place for that too.</p><p class="credit">A small tribute to Will Crowther and Don Woods, who made so much out of a line of text.</p>'+row(primary('Back to game',close)))
}
function restart(){
 panelStart('reset','Start again?','Part II only');
 show('<p>This clears your progress in the lighthouse and the cavern. Part I stays as it was.</p>'+row(primary('Keep playing',close),btn('Restart',()=>{S=fresh();walker=S.x;initial=true;centerNow();close();begin()})))
}
const nouns={
 skiff:'boat|skiff|dinghy|survey boat',post:'post|radio|signal|signal post|beacon|receiver|call|box',
 rocks:'rocks|sea|rock|shore|water|sea cave',door:'door|tower|tower door|lighthouse|gate|lock|knocker',
 exit:'exit|outside|jetty|pier|door|breakwater',lamp:'lamp|lantern|brass lamp|light|bench|workbench',
 log:'book|log|logbook|journal|desk|pages|diary',pump:'pump|water|tank|tanks|rain|counterweight|rain tanks|cylinders|brake',
 hatch:'hatch|floor|shaft|ladder|chain|trapdoor|cave',up:'ladder|rope|hatch|stairs|rope ladder',
 wall:'wall|stone|chalk|map|drawing|chalk map|marks',
 lens:'lens|table|prism|lamp|light|light table|mirrors|mirror|beam|stones',
 relay:'door|terminal|computer|machine|screen|seam|link|teleprinter|teletype|relay|radio|tape|transmitter'
};
function nameToKey(noun){
 const k=items().find(a=>nouns[a[0]].split('|').includes(noun));return k&&k[0]
}
function nearbyWords(){
 return items().map(it=>itemName(it).toUpperCase()).join(' / ')
}
function describe(){
 const s=['You stand on a wet breakwater. Waves break under the planks. The tower door is '+(S.open?'open.':'shut.'),'You are in a round room. You smell hot metal and old paper. A chain leads to a hatch.','You are beneath the tower in a tidal cave. Your lamp paints the rock in gold.'];
 return s[S.room]+'\n\nWest to east • '+nearbyWords()+'.'
}
function command(){
 panelStart('cmd','Command line',rooms[S.room].name);
 const choices=items().map(it=>({skiff:'LOOK BOAT',post:'LISTEN',door:S.open?'ENTER':'KNOCK',rocks:'LOOK ROCKS',exit:'OUT',lamp:'TAKE LAMP',log:'READ LOG',pump:'USE TANKS',hatch:'DOWN',up:'UP',wall:'READ MAP',lens:'USE LAMP',relay:'USE TERMINAL'})[it[0]]);
 show('<div id="history" role="log" class="terminal"></div><form id="cmd"><input id="words" maxlength="58" aria-label="Adventure command" placeholder="What now?" autocomplete="off" spellcheck="false" autocapitalize="characters"><button class="btn primary">Go</button></form><div class="pred">'+['LOOK','BAG',...choices].map(t=>btn(t,()=>parse(t),'choice')).join('')+'</div><p class="fine">Type HELP for verbs. You can also tap a command.</p>',matchMedia('(pointer:fine)').matches?'words':'');
 id('history').textContent=describe();
 id('cmd').onsubmit=e=>{e.preventDefault();parse(id('words').value);if(id('words'))id('words').value=''}
}
function printLog(s){
 const h=id('history');if(!h)return;
 h.textContent+='\n'+s;
 if(h.textContent.length>3800)h.textContent=h.textContent.slice(-3000);h.scrollTop=h.scrollHeight
}
function parse(text){
 let q=text.toLowerCase().replace(/[^a-z0-9 -]/g,'').replace(/\b(the|a|at|to|my|on|please|an)\b/g,' ').trim().replace(/ +/g,' ');
 if(!q)return;
 printLog('\n> '+q.toUpperCase());
 if(/^(look|l|see|look around|where|examine|room)$/.test(q)){printLog(describe());return}
 if(/^(help|verbs|commands)$/.test(q)){printLog('LOOK • TAKE • READ • USE • OPEN • KNOCK • LISTEN • GO EAST • GO WEST • UP • DOWN • BAG • HINT\nName something from the room to walk to it.');return}
 if(/^(inventory|i|inv|bag)$/.test(q)){inventory();return}
 if(q==='hint'){hint();return}
 if(/^(quit|close|back|return)$/.test(q)){close();return}
 if(/^(say )?(xyzzy|plugh)$/.test(q)){
   if(S.magic){printLog('The compass turns once in your bag.');return}
   if(S.room===2){chime();S.magic=true;save();printLog('A brass compass drops into your bag. In tiny letters on the back, “For Will. Thanks for the first cave.”')}
   else printLog('Somewhere far below, the rock clears its throat. Try saying that underground.');
   return
 }
 if(/^(go |walk |run |move )?(east|west|e|w|left|right)$/.test(q)){
   let d=/east$|right$|\be$/.test(q)?1:-1;
   let choices=items().filter(i=>(i[1]-walker)*d>22);
   if(d<0)choices.reverse();
   if(!choices.length){printLog('No path that way.');return}
   const ob=choices[0];close();startWalk=performance.now();aim=ob[1]-d*15;say('You head '+(d===1?'east':'west')+' towards the '+itemName(ob).toLowerCase()+'.');return
 }
 if(q==='listen'&&S.room>0){printLog(S.room===1?'Running water. Underneath it a measured click.':'Something is counting seconds on the wrong side of the wall.');return}
 if(/^(?:take|get|grab|pick up) (?:brass )?(?:lamp|lantern)$/.test(q)&&S.lamp){printLog('The lamp is already in your hand.');return}
 if(/^use (?:brass )?(?:lamp|lantern)$/.test(q)&&S.lamp&&S.room!==2){printLog('It burns steadily. You can take it down the hatch.');return}
 if(q==='jump'){printLog('You hop. The keeper’s log is unlikely to record this.');return}
 if(/^(?:(?:look|examine|inspect|use|check|x|l) )?compass$/.test(q)){
  printLog(S.magic?'The tiny brass compass warms in your palm. Its needle swings steadily east, towards the next cave.':'You do not have a compass.');
  return
 }
 const lookM=q.match(/^(?:look|examine|inspect|check|x|l) (.+)$/);
 if(lookM){
  if(S.lamp&&/^(?:brass )?lamp$|^lantern$/.test(lookM[1])){printLog('Your brass paraffin lamp burns steadily in your hand.');return}
  if(S.room===1&&S.lamp&&/^(?:work)?bench$/.test(lookM[1])){printLog('The workbench holds only a faint ring of soot where the lamp sat.');return}
  const target=nameToKey(lookM[1]);
  if(target&&items().some(it=>it[0]===target)){
   const desc={
    skiff:'An upturned survey dinghy tied to an iron ring. Salt crusts the oars.',
    post:S.seen?'The signal post still blinks out the call: short, short, long.':'A weathered brass receiver on a timber post. A red lamp pulses in a steady rhythm.',
    door:S.open?'The heavy tower door stands ajar. Warm air drifts out from inside.':'A bolted timber door set into the lighthouse base. A brass plate glints beside the knocker.',
    rocks:'Slick dark basalt where the swell sucks into a sea cave. A rusted cable runs back towards the tower.',
    exit:'The open tower door leads back out to the wet breakwater.',
    lamp:S.lamp?'The workbench holds only a faint ring of soot where the lamp sat.':'A lit brass paraffin lamp sits on the workbench, casting a warm pool of light.',
    log:S.book?'The keeper\u2019s logbook lies open on the desk. You already copied the entry about four litres.':'A salt-stained leather logbook rests on the wooden desk.',
    hatch:S.hatch?'The iron hatch is raised, revealing a dark ladder shaft dropping into the rock.':'A heavy iron floor hatch held shut by a taut chain running to the rain tanks.',
    pump:S.hatch?'The 5 L brass tank hangs steady at 4 L, holding the hatch counterweight open.':'Two glass-fronted rain tanks (5 L and 3 L) linked by brass valves to the hatch chain.',
    up:'An iron ladder bolted to the wet shaft wall leads back up to the keeper\u2019s room.',
    wall:S.rubbing?'Chalk markings on the cavern stone show a path across the top and down the centre.':'Faint white chalk lines and small lettering are sketched across the dark cavern wall.',
    lens:S.lit?'A steady golden beam runs from your lamp through the aligned mirrors and east into the rock.':'A stone light table fitted with six hinged brass mirrors, two dark diamonds, and an eye facing east.',
    relay:S.sent?'The teleprinter sits quiet in the rock alcove, its final paper line resting on the tray.':S.lit?'A narrow door stands open in the rock seam. Inside, a green cursor blinks on an old terminal.':'A tight vertical seam in the east wall with a dark brass eye and an empty light groove.'
   };
   printLog(desc[target]||describe());return
  }
  if(/^(around|room|here)$/.test(lookM[1])){printLog(describe());return}
  printLog('You see nothing special about that here.');return
 }
 if(/^read (?:brass )?(?:lamp|lantern)$/.test(q)){printLog('There is nothing written on the brass lamp.');return}
 if(S.room===0&&S.open&&(q==='read door'||q==='read tower door'||(q==='read'&&current()?.[0]==='door'))){printLog('The heavy tower door stands ajar. A brass plate is screwed beside the knocker.');return}
 const enterKey=S.room===2?'relay':'door';
 const readKey=S.room===2?(current()?.[0]==='relay'&&S.lit?'relay':'wall'):S.room===1?'log':(current()?.[0]==='skiff'?'skiff':current()?.[0]==='door'?'door':'post');
 const basic={listen:'post',knock:'door',enter:enterKey,in:enterKey,inside:enterKey,out:'exit',down:'hatch',d:'hatch',descend:'hatch',up:'up',u:'up',climb:'up',read:readKey,send:'relay'};
 const noun=q.replace(/^(?:go|walk|climb|enter|take|pick up|grab|get|open|turn|light|use|read|knock|ring|send|touch|operate|try) /,'');
 let k=basic[q]||nameToKey(noun);
 if(q==='go down')k='hatch';if(q==='go up')k='up';
 if(q==='go inside'||q==='go in')k=enterKey;
 if(q==='go outside'||q==='go out')k='exit';
 if(/^(use|open|take|get)$/.test(q)&&current())k=current()[0];
 if(k&&items().some(it=>it[0]===k)){walkTo(k);return}
 printLog('I can’t do that here. Try LOOK, or use one of the words below.')
}
function terminal(){
 if(S.sent){ending();return}
 panelStart('relay','The last prompt','Tide cavern · Line 031');
 show('<div id="history" class="terminal" role="log">12 DEC 1996    04:16:59\n\nYOU ARE AT THE END OF A LONG WIRE.\nA TAPE IS ALREADY THREADED.\nTHE LINE TO THE SURFACE IS OPEN.\n\nWHAT NOW?</div><form id="cmd"><input id="words" maxlength="48" aria-label="Terminal command" placeholder=">_" autocomplete="off" autocapitalize="characters"><button class="btn primary">Go</button></form><div class="pred">'+['LOOK','LISTEN','SEND TAPE'].map(t=>btn(t,()=>termParse(t),'choice')).join('')+'</div>');
 id('cmd').onsubmit=e=>{e.preventDefault();const q=id('words').value;id('words').value='';termParse(q)}
}
function termParse(input){
 const q=input.trim().toUpperCase().replace(/\s+/g,' ');if(!q)return;
 printLog('\n> '+q);
 if(/^(SEND|SEND TAPE|SEND CALL|BROADCAST|TRANSMIT|TRANSMIT TAPE|USE TAPE|SEND SIGNAL)$/.test(q)){sendTape();return}
 if(/^(LISTEN|PLAY|PLAY TAPE|HEAR)$/.test(q)){const u=ensureSound();stopRadio();sample();printLog((u?'Sound on.\n':'')+'Rain against glass. A familiar three-note call. Eight seconds, exactly.');return}
 if(/^(LOOK|LOOK TAPE|READ|READ TAPE|EXAMINE TAPE|HELP|L)$/.test(q)){printLog('REEL 031 / RAIN / 00:08\nDESTINATION • NEEDLE POINT, 103.1 MHz\nType SEND TAPE to transmit.');return}
 if(q==='XYZZY'){printLog('You can hear someone drawing a map.');return}
 printLog('TRY LOOK, LISTEN OR SEND TAPE.')
}
function sendTape(){
 panelStart('sending','Sending tape','Needle Point · 1996');
 let mode='loading',dur=8,played=0,startCtx=0,lastWall=null,audioDone=false;
 show('<div class="terminal" id="history">> SEND TAPE\n\nCARRIER OPEN • 103.1 MHz</div><div class="progressTape"><i id="sentFill"></i></div>'+row(btn('Skip transmission',ending,'plain')));
 sample({
  onStart(d,t0){mode='audio';dur=d||8;startCtx=t0;played=0;lastWall=null},
  onEnded(){audioDone=true},
  onFallback(){mode='fallback';dur=8;lastWall=document.hidden?null:performance.now()},
  onMuted(){mode='silent';dur=8;lastWall=document.hidden?null:performance.now()}
 });
 const lines=['RECORDER TURNING','FIRST NOTE · SHORT','SECOND NOTE · SHORT','THIRD NOTE · LONG','THIRD NOTE · LONG','RAIN ON THE GLASS','WAITING FOR REPLY','RECEIPT FOUND'];
 sendingTimer=setInterval(()=>{
  if(sceneName!=='sending')return;
  if(document.hidden){lastWall=null;return}
  const nowMs=performance.now();
  if(!audioOn&&(mode==='loading'||mode==='audio')){mode='silent';lastWall=nowMs}
  if(mode==='audio'){
   if(context&&context.state==='running')played=audioDone?dur:Math.max(played,context.currentTime-startCtx);
  }else if(mode==='silent'||mode==='fallback'){
   if(lastWall!==null)played+=(nowMs-lastWall)/1000;
   lastWall=nowMs;
  }
  if(played>=dur){ending();return}
  if(!id('sentFill'))return;
  id('sentFill').style.width=Math.min(100,Math.floor(played/dur*100))+'%';
  const n=Math.min(7,Math.floor(played/dur*8));
  id('history').textContent=mode==='loading'?'> SEND TAPE\n\nCARRIER OPEN • 103.1 MHz\n\nLOCKING SIGNAL...':'> SEND TAPE\n\n103.1 MHz    00:0'+n+' / 00:08\n\n'+lines[n];
 },70)
}
function ending(){
 panelStart('end','The other end','Signal 031 · Part II complete');
 S.sent=true;save();
 if(audioOn&&context&&context.state==='suspended'&&!document.hidden)context.resume().then(chime).catch(()=>{});
 else chime();
 show('<div class="terminal">SENT       12 DEC 1996   04:17\nRECEIVED   12 DEC 2026   04:17\n\nRECEIVER   YOURS</div><p>The three notes. The rain. Even the thunderclap.</p><p><strong>You just sent yourself the recording that started all this.</strong></p><p>Then the printer feeds out one more line.</p><div class="note">&gt; SOMEONE HAS GONE EAST.</div>'+row(primary('Go east / Part III',()=>{save();location.href='./part3.html'}))+row(btn('Keep exploring',close),btn('Replay',sendTape))+
  '<p class="credit">For Will Crowther,<br>with thanks to Don Woods.</p>'+
  '<p class="credit">Special thanks to Dr Dennis G. Jerz for helping me trace the story of <em>Adventure</em>, and to Will’s daughters, Sandy and Laura, for our conversations.</p>'+
  '<p class="credit"><em>Every cave starts with a word.</em></p>');
 say(placeText());refresh();renderWorld(now)
}
function begin(){
 walker=clamp(+S.x,rooms[S.room].min,rooms[S.room].max);
 initial=S.room===0&&abs(walker-284)<2;
 refresh();fit();save();say(placeText());
 if(!quiet&&id('intro').animate)id('intro').animate([{opacity:1,transform:'translateY(45%)'},{opacity:1,transform:'translateY(-90%)'}],{duration:630,easing:'steps(26)'});
}
hook();begin();requestAnimationFrame(loop);
