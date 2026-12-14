'use strict';
// World units are metres and seconds. The horizon renderer and tests use this simulation.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),{sin,cos,abs,round,floor,PI,min,max,hypot}=Math;
const TAU=2*PI, mix=(a,b,t)=>a+(b-a)*t,unit=x=>clamp(x,0,1);
function smooth(v){v=unit(v);return v*v*(3-2*v)}
function randomSequence(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
const LENGTH=3980,MIN_SPEED=168,LINE=.32,WINDOW=6.4,FLIGHT=1.1,TARGET_TIME=91.4;
const courseNames=['LIGHTHOUSE BEND','HARBOUR RUN','THE CAUSEWAY'];
const section=z=>z<1330?0:z<2660?1:2;
const turns=[[124,435,.7],[486,790,-.78],[807,1050,.58],[1070,1320,-.6],[1390,1680,.54],[1750,2070,-.89],[2110,2420,.79],[2480,2745,-.54],[2745,3030,-.75],[3080,3310,.54],[3320,3650,.91],[3670,3820,-.42]];
function bend(z){
 for(const [a,b,v] of turns)if(z>=a&&z<=b)return v*sin(PI*(z-a)/(b-a));
 return 0
}
function elevation(z){
 if(z>=LENGTH-43)return (z-(LENGTH-43))*.163;
 const fade=smooth((LENGTH-125-z)/260);
 return (4.9*sin(.0068*z)+1.55*sin(.016*z)+3.1*sin(.00391*z))*fade
}
const laneX=[-.62,0,.62];
const createRace=()=>{

 const traffic=[];
 // Stagger opposing gaps and avoid any three-wide walls.
 for(const [index,at,lane,speed,model] of [
  [0,365,2,16,0],[1,571,1,21,1],[2,749,0,17,2],[3,925,2,24,3],
  [4,1100,0,20,1],[5,1245,1,20,3],[6,1460,0,18,0],[7,1460,2,18,1],
  [8,1640,1,21,2],[9,1825,2,17,0],[10,2040,0,17,3],[11,2240,1,18,1],
  [12,2400,0,24,3],[13,2480,2,23,1],[14,2640,1,21,0],[15,2850,2,24,2],
  [16,3040,0,17,3],[17,3220,1,21,1],[18,3370,2,17,0],[19,3480,1,16,3]
 ]){
  traffic.push({i:index,z:at-speed*at/48.4,x:laneX[lane],v:speed,model,w:model===2?.333:.302,passed:false,tagged:false})
 }
 const pads=[[195,0],[475,-.62],[740,.62],[1030,0],[1290,.62],[1610,0],[1880,-.62],[2110,.62],[2350,-.62],[2660,0],[2960,.62],[3190,-.62],[3500,0],[3730,0],[3908,0]].map(([z,x])=>({x,z,used:false}));
 return {x:.53,z:0,v:0,dx:0,turn:0,t:0,boost:2.8,charging:false,hit:0,rough:0,curve:0,passes:0,bumps:0,traffic,pads,
   other:52,otherX:-.23,otherFlight:0,portalAt:null,limit:TARGET_TIME+WINDOW,shake:0,skid:0,
   flight:0,phase:'road',reason:'',notice:'',noticeTime:0,lap:0}
};
function warn(s,value,t=1.1){s.notice=value;s.noticeTime=t}
function checks(s){return {speed:s.v>=MIN_SPEED,line:abs(s.x)<=LINE,time:s.t+FLIGHT<=s.limit}}
function beginFlight(s){
 const {speed,line,time}=checks(s);
 s.phase='jump';s.flight=0;s.takeX=s.x;s.takeV=s.v;s.takeT=s.t;
 s.reason=!time?'late':!line?'line':!speed?'speed':'';
 s.charging=false;
}
function updateRace(s,k,dt){
 s.noticeTime=max(0,s.noticeTime-dt);s.shake=max(0,s.shake-dt*2.2);s.hit=max(0,s.hit-dt);s.skid=max(0,s.skid-dt);
 if(s.phase==='jump'){s.flight+=dt;if(s.flight>=2.25)s.phase=s.reason?'miss':'through';return}
 if(s.phase!=='road')return;
 s.t+=dt;
 const old=s.z,turn=bend(old+8),edge=abs(s.x),rough=edge>.93;
 s.rough=mix(s.rough,rough?1:0,dt*9);
 let steer=(k.right?1:0)-(k.left?1:0);
 if(k.analog!=null)steer=clamp(k.analog,-1,1);
 s.charging=k.boost&&!k.brake&&s.boost>0&&edge<1.04;
 if(s.charging){s.boost=max(0,s.boost-dt)}
 else if(!k.boost)s.boost=min(4,s.boost+dt*.043);
 // The climb bleeds speed. A clean line over the last strip also works with an empty gauge.
 const climb=s.z>LENGTH-180;
 const maxV=rough?112:s.charging?230:climb?142:187;
 let acceleration=s.charging?60:s.v<137?46:25;
 if(k.brake)s.v=s.v<52?min(s.v+24*dt,52):max(52,s.v-85*dt);
 else s.v+=clamp(maxV-s.v,-(rough?88:climb?18:24)*dt,acceleration*dt);
 const lateral=(1.18+unit(s.v/190)*.4)*(k.brake?.86:1);
 s.turn=mix(s.turn,steer,1-Math.exp(-dt*13));
 s.dx=mix(s.dx,(s.turn*lateral-turn*.49*(s.v/184)**2),1-Math.exp(-dt*10));
 s.x+=s.dx*dt;
 if(abs(s.x)>1.13){s.x=clamp(s.x,-1.13,1.13);s.dx*=.2}
 s.z+=s.v*dt/3.6;s.curve=turn;s.lap=section(s.z);
 // The other car waits just beyond reach if caught, then commits to the jump.
 const pace=52+(LENGTH-52)*(s.t/TARGET_TIME);
 const headStart=32+55*smooth((s.z-3410)/335);
 const limitLead=mix(s.z+172,LENGTH,smooth((s.t-75)/15));
 const desired=min(limitLead,max(s.z+headStart,pace));
 if(s.other<LENGTH){
  const last=s.other;
  s.other=min(LENGTH,max(s.other+dt*27,desired));
  s.otherX=(.51*sin(s.other*.016-1.81)+.095*sin(s.other*.007))*smooth((LENGTH-s.other)/135);
  if(last<LENGTH&&s.other>=LENGTH){
    s.portalAt=s.t;s.limit=min(s.limit,s.t+WINDOW);
  }
 }else{s.otherFlight+=dt}
 for(const v of s.traffic){
  const oldGap=v.z-old;
  v.z+=v.v*dt;const gap=v.z-s.z;
  if(v.z>3600){v.passed=true;continue}
  const sep=abs(v.x-s.x);
  if(!v.tagged&&s.hit<=0&&abs(gap)<3.75&&sep<v.w){
   s.v=min(s.v,max(82,s.v*.57));s.hit=1;s.shake=1;s.bumps++;s.skid=.48;v.tagged=true;
   const shove=Math.sign(s.x-v.x)||(s.x>0?-1:1);
   s.x=clamp(s.x+shove*.15,-1.11,1.11);s.dx=shove*.8;warn(s,'CONTACT  /  − SPEED',.86)
  }
  if(gap<0&&oldGap>=0&&!v.passed){
   v.passed=true;if(!v.tagged&&sep<.47){s.boost=min(4,s.boost+.66);s.passes++;warn(s,'CLOSE PASS  + SURGE',.92)}
  }
 }
 for(const p of s.pads)if(!p.used&&s.z>=p.z-3&&old<=p.z+3&&abs(s.x-p.x)<.234){
  p.used=true;s.boost=min(4,s.boost+1.25);s.v=min(230,max(s.v,p.z===3908?193:174)+15);warn(s,'SURGE CHARGED',.8)
 }
 if(s.z>=LENGTH){
  s.z=LENGTH;
  if(s.portalAt==null){s.portalAt=s.t;s.limit=min(s.limit,s.t+WINDOW)}
  beginFlight(s)
 }
}
