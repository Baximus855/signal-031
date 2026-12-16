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
 if(b.echo&&(b.shield||b.absorbed>=(b.p3?5:6))){
  sparks(b.x,b.y,10,'#80fcff');tone(916,315,.15,.085);return
 }
 if(b.boss&&!eyeOpen()){
  sparks(b.x,b.y,7,'#82efff');tone(1440,710,.14,.14);
  if(S.alert<=0){say('Armour closed. Wait for orange.',1.1);S.alert=2}
  return
 }
 if(b.echo){
  b.absorbed++;
  if(b.absorbed>=(b.p3?5:6))b.shield=true
 }
 b.hp--;b.blink=.12;sparks(b.x,b.y,b.hp>0?12:30,'#ef6d39');tone(176,69,.26,.25,'square');
 if(b.hp===0){
  S.kills++;tone(84,24,.53,.21,'sawtooth');
    if(b.boss){S.packs.push({x:b.x,y:b.y,used:false});sparks(b.x,b.y,26,'#ff9d3c');}
  if(!drones().length){S.balls=[];S.files=Math.max(S.files,S.stage+1);checkpoint();say(['The TV has your badge number.','Pick a radio. A or B.','Route the power at the east gate.','','Use the numbered breakers. Draw 13 MW.','He’s down. His link is still live.'][S.stage],2.8)}
 }
}

function eyeOpen(){return S.eye>=1.25}
function ghostPosition(s){
 const x=Math.max(36.7,Math.min(42.17,s.x+2.6));
 return {x,y:7.5+clamp(s.lag*.72,-.92,.92)}
}
function shootBall(b,x,y,turn=0,opts){
  const o=opts||{};
  const u=x*cos(turn)-y*sin(turn),v=x*sin(turn)+y*cos(turn);
  const f=o.speed||(b.echo?3.15:b.boss?2.45:1.65);
  S.balls.push({x:b.x,y:b.y,vx:u*f,vy:v*f,life:o.life||7,kind:o.kind||'bolt',dmg:o.dmg||0,splash:o.splash||0});
}
function ai(s,dt){
 const before=s.eye;s.eye=(s.eye+dt)%3.45;
 for(let b of drones()){
  b.blink=Math.max(0,b.blink-dt);b.wait-=dt;
  let dx=s.x-b.x,dy=s.y-b.y,d=Math.max(.01,hypot(dx,dy)),x=dx/d,y=dy/d;
  const visible=direct(b,s);
  if(b.echo){counterpart(s,b,dt,visible);continue}
  if(b.boss){
      if(!b.enraged&&b.hp<=b.maxHp*.5){
        b.enraged=true;
        tone(140,560,.42,.22,'sawtooth');
        say('EYE OVERDRIVE! WATCH FOR ROCKETS!',1.8);
      }
      const fast=b.enraged?1.35:1;
      if(b.dashT>0){
        b.dashT=Math.max(0,b.dashT-dt);
        move(b,b.dashX*dt*4.1*fast,b.dashY*dt*4.1*fast,.32);
      }else if(!visible){
        const path=route(b,s),goal=path.find(q=>distance(q,b)>.25)||s;
        const dir=atan2(goal.y-b.y,goal.x-b.x);
        move(b,cos(dir)*dt*1.35*fast,sin(dir)*dt*1.35*fast,.32);
      }else{
        const strafe=Math.sin(s.clock*(b.enraged?2.9:1.95)+b.i)*1.35*fast;
        const push=clamp((d-3.4)*.65,-.95,1.15)*fast;
        move(b,dt*(x*push-y*strafe),dt*(y*push+x*strafe),.32);
      }
      if(b.burst>0){
        b.burstT-=dt;
        if(b.burstT<=0){
          b.burst--;
          b.burstT=b.burstKind==='rocket'?.28:(b.enraged?.14:.19);
          if(visible){
            if(b.burstKind==='rocket'){
              tone(130,42,.32,.22,'sawtooth');
              shootBall(b,x,y,(Math.random()-.5)*.08,{kind:'rocket',speed:b.enraged?3.75:3.25,dmg:b.enraged?22:18,splash:1.3,life:6});
            }else{
              tone(310,120,.14,.14,'sawtooth');
              shootBall(b,x,y,(Math.random()-.5)*.12,{kind:'burst',speed:b.enraged?3.3:2.85,dmg:13,life:6});
            }
          }
        }
      }
      if(visible&&b.wait<=0){
        const pool=b.enraged?[0,1,2,3,4]:[0,1,2,3];
        let pick=pool[Math.floor(Math.random()*pool.length)];
        if(pick===b.lastAtk)pick=pool[(pool.indexOf(pick)+1)%pool.length];
        b.lastAtk=pick;
        b.wait=(b.enraged?1.25:1.75)+Math.random()*.55;
        if(pick===0){
          tone(160,52,.36,.24,'sawtooth');
          if(S.alert<=0){say('EYE: ROCKET LOCK!',1.0);S.alert=1.4}
          shootBall(b,x,y,0,{kind:'rocket',speed:b.enraged?3.75:3.25,dmg:b.enraged?22:18,splash:1.35,life:6});
          if(b.enraged){b.burst=1;b.burstT=.30;b.burstKind='rocket';}
        }else if(pick===1){
          tone(280,74,.28,.20,'sawtooth');
          if(S.alert<=0){say('EYE: SCATTERSHOT!',1.0);S.alert=1.4}
          const spread=b.enraged?[-.48,-.32,-.16,0,.16,.32,.48]:[-.38,-.19,0,.19,.38];
          for(const sh of spread){
            shootBall(b,x,y,sh+(Math.random()-.5)*.07,{kind:'scatter',speed:2.1+Math.random()*.9,dmg:11,life:5.5});
          }
        }else if(pick===2){
          const side=Math.random()<.5?1:-1;
          b.dashX=-y*side;b.dashY=x*side;b.dashT=.46;
          tone(420,860,.24,.18,'triangle');
          if(S.alert<=0){say('EYE: PHASE FLANK!',1.0);S.alert=1.4}
          b.burst=b.enraged?4:3;b.burstT=.16;b.burstKind='burst';
        }else if(pick===3){
          tone(245,62,.30,.18,'sawtooth');
          b.burst=b.enraged?4:3;b.burstT=.12;b.burstKind='burst';
        }else{
          tone(110,690,.42,.24,'sawtooth');
          s.flash=Math.max(s.flash,.26);
          if(S.alert<=0){say('EYE: CHAOS BARRAGE!',1.1);S.alert=1.5}
          shootBall(b,x,y,0,{kind:'rocket',speed:3.65,dmg:21,splash:1.35,life:6});
          for(const sh of [-.34,-.17,.17,.34])shootBall(b,x,y,sh,{kind:'scatter',speed:2.75,dmg:11,life:5.5});
        }
      }
      if(before<1.25&&s.eye>=1.25)tone(274,665,.3,.09);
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
