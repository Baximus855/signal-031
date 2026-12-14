const zones=['CABLE TUNNEL','RELAY HALL','STORM DECK','COLD ARCHIVE','TURBINE HALL','ANCHOR VAULT'];
const actions=['Tune TV','Open deck','Route power','Read archive','Enter vault','Sever link'];
const gatePoint=stage=>({x:gates[stage]-.55,y:7.5,tag:'EAST'});
function availablePorts(){
 if(S.stage!==1||S.answered||drones().length)return [];
 return ports.filter((p,j)=>S.first!==j)
}
function nextPrompt(){
 if(!S)return '';
 if(S.stage===0&&!S.secret&&distance(S,lampPos)<1.3)return 'Look';
 if(drones().length)return '';
 for(const p of availablePorts())if(distance(S,p)<1.52)return 'Relay '+p.name;
 if(availablePorts().length)return '';
 if(S.stage===4){
  const f=fuseHere();if(f>=0)return 'Fuse '+(f+1)+' / '+loads[f];
  if(loadTotal()!==13)return ''
 }
 if(distance(S,gatePoint(S.stage))<1.65)return actions[S.stage];
 return ''
}
function use(){
 if(mode!=='play')return;
 const act=nextPrompt();
 if(!act){face();return}
 if(act==='Look'){lamp();return}
 if(act.startsWith('Relay')){radio(act.endsWith('A')?0:1);return}
 if(S.stage===0){monitor();return}
 if(S.stage===1){openGate();say('Dodge the bursts. Hit the open eye.',3.1);return}
 if(S.stage===2){gridPanel();return}
 if(S.stage===3){archive();return}
 if(S.stage===4){const f=fuseHere();if(f>=0)breaker(f);else meeting();return}
 anchor()
}
function openGate(){
 const s=S;s.files=Math.max(s.files,s.stage+1);map[7][gates[s.stage]]='!';s.stage++;s.balls=[];s.bits=[];s.a=0;
 s.y=7.5;s.x=entries[s.stage];s.inv=1.6;s.step=s.bob=s.move=s.sway=0;
 s.hurt=s.flash=s.kick=s.cool=s.time=0;s.alert=s.assist=0;s.beat=.25;s.beats=0;history=[];
 for(const b of drones())b.wait=2+(b.i%4)*.42;
 if(s.stage===2){s.eye=0;s.hp=Math.max(75,s.hp)}
 if(s.stage===4)s.hp=Math.max(70,s.hp);
 if(s.stage===5)s.hp=100;
 checkpoint();
 tone(83,47,.5,.25,'sawtooth');tone(47,124,.8,.18,'triangle',.13);
 if(s.stage===3)ringOut(s.song,.44);else call()
}
function objective(){
 const n=drones().length;
 if(S.stage===0)return n?'Disable the drone':'Tune the east TV';
 if(S.stage===1){
  if(n)return 'Clear patrols  /  '+(3-n)+' of 3';
  if(S.answered)return 'East shutter';
  return S.song.length?'Answer at relay '+ports[1-S.first].name:'Call from A or B'
 }
 if(S.stage===2)return n>1?'Clear the deck  /  '+(4-n)+' of 4':n?(drones()[0].boss?'Stop the Watcher':'Last patrol'):'Route deck power';
 if(S.stage===3)return 'Search the archive';
 if(S.stage===4)return n?'Clear the turbines':loadTotal()===13?'Enter the vault':'Load  '+loadTotal()+' / 13 MW';
 return n?'Break his link':'Sever his tether'
}
function direct(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy);
 return d<.01||ray(a.x,a.y,dx/d,dy/d).d>d
}
function route(a,b){
 const x=floor(a.x),y=floor(a.y),u=floor(b.x),v=floor(b.y);
 const todo=[{x,y,back:null}],seen=new Set([x+y*73]);
 for(let n=0;n<todo.length;n++){
  let k=todo[n];
  if(k.x===u&&k.y===v){
   let path=[b];
   while(k.back){path.unshift({x:k.x+.5,y:k.y+.5});k=k.back}
   return path
  }
  for(let [dx,dy] of [[1,0],[0,1],[0,-1],[-1,0]]){
   let x=k.x+dx,y=k.y+dy,id=x+y*73;
   if(!clear(x,y)||seen.has(id))continue;
   seen.add(id);todo.push({x,y,back:k})
  }
 }
 return [b]
}
function openPath(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy);
 if(d<.02)return true;
 for(let i of [-.191,0,.191]){
  let from={x:a.x+i*dy/d,y:a.y-i*dx/d},to={x:b.x+i*dy/d,y:b.y-i*dx/d};
  if(!direct(from,to))return false
 }
 return true
}
function guidance(){
 const ds=drones(),ps=availablePorts();if(S.stage===4&&loadTotal()!==13)ps.push(...fuseTargets());
 function cost(q){return distance(S,q)+(q.hp&&!direct(S,q)?40:0)+(q.boss&&q.hp>0?1.5:0)}
 const dest=(ds.length?ds:ps.length?ps:[gatePoint(S.stage)]).sort((a,b)=>cost(a)-cost(b))[0];
 let next=dest,path=[dest];
 if(!(dest.hp&&direct(S,dest))&&!openPath(S,dest)){
  path=route(S,dest);next=path[0];
  for(let i=path.length-1;i>=0;i--)if(openPath(S,path[i])){next=path[i];path=path.slice(i);break}
 }
 return {dest,next,path}
}
function face(){
 if(mode!=='play')return;
 const {next}=guidance();
 S.a=atan2(next.y-S.y,next.x-S.x);S.assist=.55;S.alert=0;
 tone(491,760,.1,.055)
}
function bearing(nav){
 const p=nav.next,angle=atan2(p.y-S.y,p.x-S.x)-S.a;
 const delta=atan2(sin(angle),cos(angle)),width=Math.atan(W*.4/projection);
 const show=abs(delta)>width&&!nextPrompt()&&!target()&&distance(p,S)>.2;
 set('bearing',show);
 if(show){
  const e=$('bearing'),l=delta<0;
  e.style.left=l?'1%':'auto';e.style.right=l?'auto':'1%';
  const hint=p.hp?(p.echo?'031':p.boss?'EYE':'DRONE'):p.name||p.tag||'TURN';
  put('bearing',l?'< '+hint:hint+' >')
 }
}
function radar(nav){
 const g=pen($('scope')),stage=S.stage,first=stage?gates[stage-1]+1:1,last=gates[stage];
 const scale=[12,7,9,10,9,9][stage],ox=72-(last+first)*scale*.5,oy=46-7.5*scale;
 const X=x=>ox+x*scale,Y=y=>oy+y*scale;
 box(g,0,0,144,92,'#06161e');
 for(let y=1;y<14;y++)for(let x=first;x<last;x++){
  if(clear(x,y))box(g,X(x),Y(y),scale,scale,'#244249');
  else if(['M','J'].includes(at(x,y)))box(g,X(x)+1,Y(y)+1,scale-2,scale-2,'#567276')
 }
 let m=S;
 for(const p of nav.path){if(distance(m,p)>.04)line(g,X(m.x),Y(m.y),X(p.x),Y(p.y),'#ffcf77',2);m=p}
 const r=gatePoint(stage);
 box(g,X(last)-2,Y(r.y)-5,4,10,'#fb9951');
 if(stage===0&&!S.secret)disc(g,X(lampPos.x),Y(lampPos.y),2,'#ffe984');
 if(stage===1)for(let [j,p] of ports.entries()){
  let live=S.answered||j===S.first;
  words(g,p.name,X(p.x),Y(p.y)+4,11,live?'#7ee7cf':'#ffd780','Pixel','center')
 }
 if(stage===4)for(let i=0;i<3;i++){
  const f=fuses[i];words(g,String(i+1),X(f.x),Y(f.y)+4,11,S.fuses&(1<<i)?'#78ffcb':'#ffd580','Pixel','center')
 }
 for(const b of drones()){
  const x=X(b.x),y=Y(b.y);
  disc(g,x,y,b.boss?5:3,'#ff6242');disc(g,x,y,b.boss?2:1,'#ffefb5')
 }
 for(const q of S.packs)if(!q.used&&q.x>first&&q.x<last&&S.hp<100){box(g,X(q.x),Y(q.y)-2,1,5,'#7bffd0');box(g,X(q.x)-2,Y(q.y),5,1,'#7bffd0')}
 if(stage===3){const p=ghostPosition(S);disc(g,X(p.x),Y(p.y),3,'#ffad54')}
 let x=X(S.x),y=Y(S.y),c=cos(S.a),s=sin(S.a);
 poly(g,'#9bfff4',x+c*8,y+s*8,x-c*4-s*5,y-s*4+c*5,x-c*2,y-s*2,x-c*4+s*5,y-s*4-c*5);
 disc(g,x,y,2,'#ffffff')
}
function hud(){
 const s=S;put('zone','0'+(s.stage+1)+' / '+zones[s.stage]);put('goal',objective());
 put('health',String(s.hp));$('hpbar').style.width=s.hp+'%';put('charge',s.cool>.12?'...':'READY');
 const nav=guidance();bearing(nav);radar(nav);
 const boss=drones().find(b=>b.boss||b.echo);
 set('warden',!!boss);
 if(boss){
  if(boss.echo){
   $('warden').classList.toggle('canHit',!boss.shield);put('eyeLabel',boss.shield?'SHIELD':boss.phase<1.1?'DODGE':'EXPOSED');
   $('bossHP').style.width=(boss.hp*100/14)+'%'
  }else{
  $('warden').classList.toggle('canHit',eyeOpen());
  put('eyeLabel',eyeOpen()?'EYE OPEN':'ARMOURED');
  $('bossHP').style.width=(boss.hp*100/7)+'%'}
 }
 set('caption',s.time>0);const act=nextPrompt();
 if(act!==lastPrompt){lastPrompt=act;put('use',act?((touch?'':'E / ')+act):'');set('use',!!act)}
}
