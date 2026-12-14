function canWalk(x,y,r=.17){return clear(x-r,y-r)&&clear(x+r,y-r)&&clear(x-r,y+r)&&clear(x+r,y+r)}
function move(o,dx,dy,r){
 if(canWalk(o.x+dx,o.y,r))o.x+=dx;if(canWalk(o.x,o.y+dy,r))o.y+=dy
}
function sparks(x,y,amt,col,z=.53){
 for(let i=0;i<amt;i++){
  let a=Math.random()*TAU,speed=.2+Math.random()*1.25;
  S.bits.push({x,y,z,vx:cos(a)*speed,vy:sin(a)*speed,vz:Math.random()*2.6-.6,life:.11+Math.random()*.46,col:i%2?col:'#ffd57d'})
 }
}
function target(){
 let c=cos(S.a),v=sin(S.a),min=99,choice=null;
 for(let b of drones()){
  let dx=b.x-S.x,dy=b.y-S.y,d=dx*c+dy*v;if(d<=.001||d>min)continue;
  if(abs(c*dy-v*dx)>(b.boss?.54:.33)+d*(touch?.105:.05))continue;
  let r=hypot(dx,dy);if(ray(S.x,S.y,dx/r,dy/r).d<r)continue;
  min=d;choice=b
 }
 return choice
}
function fire(){
 if(mode!=='play'||S.cool>0)return;
 S.flash=1;S.kick=1;S.cool=.245;S.shots++;
 tone(440,44,.22,.22,'sawtooth');tone(940,226,.14,.15,'triangle');
 const b=target();
 if(!b){
  let x=cos(S.a),y=sin(S.a),wall=ray(S.x,S.y,x,y);
  sparks(S.x+x*(wall.d-.08),S.y+y*(wall.d-.08),6,'#8afff0');
  if(S.stage===3){S.echoes.push(S.clock+.31);if(!S.seen){S.seen=true;say('He copies every pulse. 310 ms late.',2.7)}}
  return
 }
 if(b.echo&&(b.shield||b.absorbed>=5)){
  sparks(b.x,b.y,10,'#80fcff');tone(916,315,.15,.085);return
 }
 if(b.boss&&!eyeOpen()){
  sparks(b.x,b.y,7,'#82efff');tone(1440,710,.14,.14);
  if(S.alert<=0){say('Armour closed. Wait for orange.',1.1);S.alert=2}
  return
 }
 if(b.echo){
  b.absorbed++;
  if(b.absorbed>=5)b.shield=true
 }
 b.hp--;b.blink=.12;sparks(b.x,b.y,b.hp>0?12:30,'#ef6d39');tone(176,69,.26,.25,'square');
 if(b.hp===0){
  S.kills++;tone(84,24,.53,.21,'sawtooth');
  if(!drones().length){S.balls=[];S.files=Math.max(S.files,S.stage+1);checkpoint();say(['The TV has your badge number.','Pick a radio. A or B.','Route the power at the east gate.','','Use the numbered breakers. Draw 13 MW.','He’s down. His link is still live.'][S.stage],2.8)}
 }
}

function eyeOpen(){return S.eye>=1.75}
function ghostPosition(s){
 const x=Math.max(36.7,Math.min(42.17,s.x+2.6));
 return {x,y:7.5+clamp(s.lag*.72,-.92,.92)}
}
function shootBall(b,x,y,turn=0){
 const u=x*cos(turn)-y*sin(turn),v=x*sin(turn)+y*cos(turn),f=b.boss?2.15:1.65;
 S.balls.push({x:b.x,y:b.y,vx:u*f,vy:v*f,life:7});
}
function ai(s,dt){
 const before=s.eye;s.eye=(s.eye+dt)%4.15;
 for(let b of drones()){
  b.blink=Math.max(0,b.blink-dt);b.wait-=dt;
  let dx=s.x-b.x,dy=s.y-b.y,d=Math.max(.01,hypot(dx,dy)),x=dx/d,y=dy/d;
  const visible=direct(b,s);
  if(b.echo){counterpart(s,b,dt,visible);continue}
  if(b.boss){
   b.y=7.43+sin(s.clock*1.25)*.78;
   if(visible&&((before>1.75&&s.eye<1.75)||(before<1&&s.eye>=1))){
    tone(245,54,.45,.18,'sawtooth');
    for(const shift of [-.22,0,.22])shootBall(b,x,y,shift)
   }
   if(before<1.75&&s.eye>=1.75)tone(274,665,.3,.09);
   continue
  }
  if(!visible){
   const path=route(b,s),goal=path.find(q=>distance(q,b)>.2)||s;
   let dir=atan2(goal.y-b.y,goal.x-b.x);move(b,cos(dir)*dt*.72,sin(dir)*dt*.72,.2)
  }else{
   let a=clamp((d-2.35)*.4,-.89,.43),sway=(s.stage?.46:.27)*sin(s.clock*1.35+b.i*2);
   if(d<1.3)sway=0;
   if(b.skater){a=clamp((d-1.35)*.8,-.5,1.15);sway=Math.sin(s.clock*3)*1.1}
   move(b,dt*(x*a-y*sway),dt*(y*a+x*sway),.22);
   if(b.wait<=0){
    b.wait=2.5+(b.i%3)*.29;shootBall(b,x,y);if(b.skater)shootBall(b,x,y,.31);
    tone(177,540,.29,.08,'triangle')
   }
  }
 }
}
