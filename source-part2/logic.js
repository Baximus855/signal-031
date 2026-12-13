// Chapter II • puzzle rules. No graphics or network required for these.
const CALL='SSL';
const reverseCall=[...CALL].reverse().join('');
const tubes=[5,3];
const taps=['Fill 5 L','Fill 3 L','Empty 5 L','Empty 3 L','Pour 5 into 3','Pour 3 into 5'];
function pour(pair,move){
  const v=pair.slice(),a=move%2,b=1-a;
  if(move<2)v[a]=tubes[a];
  else if(move<4)v[a]=0;
  else{const n=Math.min(tubes[b]-v[b],v[a]);v[a]-=n;v[b]+=n}
  return v;
}
function pumpPlan(start){
  const queue=[[start,[]]],seen=new Set([String(start)]);
  while(queue.length){
    const [state,path]=queue.shift();
    if(state[0]===4)return path;
    for(let i=0;i<taps.length;i++){
      const next=pour(state,i);
      if(!seen.has(String(next))){seen.add(String(next));queue.push([next,path.concat(i)])}
    }
  }
  return [];
}
// A set bit means a mirror with a downward slant from left to right.
const mirrors=[[1,2],[1,0],[3,0],[3,4],[5,4],[5,2],[1,4],[5,0]];
const gems=[[2,0],[4,4]],originMirrors=0b01110001;
function at(list,x,y){return list.findIndex(p=>p[0]===x&&p[1]===y)}
function trace(mask){
  let x=0,y=2,dx=1,dy=0,charge=0,exit=false;
  const path=[[0,2]],hit=[],visited=new Set();
  for(let steps=0;steps<96;steps++){
    const key=[x,y,dx,dy].join();
    if(visited.has(key))break;
    visited.add(key);x+=dx;y+=dy;
    if(x<0||x>6||y<0||y>4){
      path.push([x-dx*.5,y-dy*.5]);break
    }
    path.push([x,y]);
    if(x===6&&y===2){exit=true;break}
    const dark=at(gems,x,y);
    if(dark>=0)charge|=1<<dark;
    const i=at(mirrors,x,y);
    if(i>=0){
      hit.push(i);
      const m=(mask&(1<<i))?1:-1;
      [dx,dy]=[m*dy,m*dx];
    }
  }
  return {charge,hit,path,exit,won:exit&&charge===3};
}
function mirrorTip(mask){
  const ray=trace(mask);
  for(let i of ray.hit)if(((mask^12)&(1<<i))&&i<6)return i;
  for(let i=0;i<6;i++)if((mask^12)&(1<<i))return i;
  return -1;
}
const fresh=()=>({room:0,x:284,facing:1,seen:false,knocks:'',open:false,lamp:false,book:false,
  tanks:[0,0],hatch:false,rubbing:false,mirrors:originMirrors,lit:false,sent:false,magic:false});
const rooms=[
 {name:'Breakwater',min:50,max:571,items:[
  ['skiff',83,127,'Dinghy','Inspect'],['post',247,120,'Signal post','Listen'],['door',398,123,'Tower door','Knock'],['rocks',533,134,'Sea cave','Listen']]},
 {name:"Keeper's room",min:44,max:585,items:[
  ['exit',80,110,'Outside','Leave'],['lamp',188,120,'Brass lamp','Take lamp'],['log',310,119,'Logbook','Read log'],['hatch',416,146,'Hatch','Open'],['pump',520,96,'Rain tanks','Operate']]},
 {name:'Tide cavern',min:38,max:592,items:[
  ['up',76,102,'Ladder','Climb'],['wall',199,112,'Chalk map','Read map'],['lens',350,114,'Light table','Light'],['relay',532,114,'Seam','Inspect']]}
];
