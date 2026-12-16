function step(dt,display=true){
 const s=S;
 s.clock+=dt;rhythm(dt);
 s.alert=Math.max(0,s.alert-dt);s.ghost=Math.max(0,s.ghost-dt);
 if(s.stage===3){
  while(s.echoes.length&&s.echoes[0]<=s.clock){
   s.echoes.shift();s.ghost=.15;const q=ghostPosition(s);sparks(q.x,q.y-.22,9,'#ffbf57',.45);tone(720,260,.19,.16,'triangle')
  }
 }
 s.time=Math.max(0,s.time-dt);
 s.flash=Math.max(0,s.flash-dt*8);s.kick=Math.max(0,s.kick-dt*6);s.inv=Math.max(0,s.inv-dt);s.cool=Math.max(0,s.cool-dt);s.hurt=Math.max(0,s.hurt-dt*2.7);
 const key=k=>Number(keys.has(k));let x=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')-pad.y,y=key('KeyD')-key('KeyA')+pad.x;
 s.a+=(key('ArrowRight')-key('ArrowLeft'))*dt*2.2;
 if(s.assist>0){
  if(key('ArrowRight')||key('ArrowLeft'))s.assist=0;
  else{
   const {next:p}=guidance();let d=atan2(p.y-s.y,p.x-s.x)-s.a;
   if(p.hp&&abs(atan2(sin(d),cos(d)))<.43)s.a+=atan2(sin(d),cos(d))*Math.min(1,dt*8);
   s.assist-=dt
  }
 }
 let c=cos(s.a),v=sin(s.a),speed=2.36*dt/Math.max(1,hypot(x,y));
 let px=s.x,py=s.y;move(s,(x*c-y*v)*speed,(x*v+y*c)*speed,.17);
 for(let b of drones()){
  const gap=b.boss?.66:.38,d=distance(s,b);
  if(d<gap&&d>.0001){
   const nx=(s.x-b.x)/d,ny=(s.y-b.y)/d;
   move(s,nx*(gap-d),ny*(gap-d),.17)
  }
 }
 s.moving=hypot(px-s.x,py-s.y)>.0001;
 if(s.moving){
  s.step+=dt*8.4;
  if(floor(s.step/Math.PI)>s.move){s.move=floor(s.step/Math.PI);tone(84,43,.1,.09,'triangle')}
 }
 s.sway=clamp(s.sway+(s.moving?1:-1)*dt*7,0,1);s.bob=sin(s.step)*1.7*s.sway;
 history.push([s.clock,s.y-7.5]);while(history.length>1&&history[1][0]<s.clock-.31)history.shift();s.lag=history[0][1];
 if(firing||keys.has('Space'))fire();
 ai(s,dt);
 for(const b of s.balls){
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  if(b.kind==='rocket'&&Math.random()<.55)sparks(b.x,b.y,1,'#ff8c2b');
  const hitWall=!clear(b.x,b.y),dPlayer=hypot(b.x-s.x,b.y-s.y),hitPlayer=dPlayer<(b.kind==='rocket'?.35:.28);
  if(hitWall||hitPlayer){
    b.life=0;
    if(b.kind==='rocket'){
      sparks(b.x,b.y,18,'#ff6a24');tone(92,26,.38,.28,'sawtooth');
      if(dPlayer<(b.splash||1.35)){
        s.kick=Math.max(s.kick,.55);
        if(s.inv<=0){
          const dmg=hitPlayer?(b.dmg||22):Math.round((b.dmg||22)*.58);
          s.hp=Math.max(0,s.hp-dmg);s.hurt=1;s.inv=s.stage===5?.44:.44;tone(129,23,.36,.26,'square');
          if(s.hp<=0){down();return}
        }
      }
    }else if(hitWall){
      sparks(b.x,b.y,4,'#ff9d3c');
    }else if(s.inv<=0){
      const dmg=b.dmg||(s.stage===0?8:s.stage===5?15:11);
      s.hp=Math.max(0,s.hp-dmg);s.hurt=1;s.inv=s.stage===5?.44:(s.stage===2||s.stage===4?.44:.56);tone(129,23,.36,.23,'square');
      if(s.hp<=0){down();return}
    }
  }
}
 s.balls=s.balls.filter(b=>b.life>0);
 for(let q of s.packs)if(!q.used&&s.hp<100&&hypot(s.x-q.x,s.y-q.y)<.54){
  q.used=true;s.hp=Math.min(100,s.hp+40);tone(380,900,.3,.12);say('Link restored.',1.3)
 }
 for(let q of s.bits){
  q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vz-=5*dt
 }
 s.bits=s.bits.filter(q=>q.life>0&&q.z>0);
 if(display){$('aim').classList.toggle('hot',!!target());hud()}
}
