// Run with node source-part4/tests.cjs [path/to/part4.html]. No libraries required.
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../part4.html'),'utf8');
const src=html.split('<script>')[1].split('</script>')[0];
assert.equal(html.match(/<script>/g).length,1);
assert.equal(src, '\n'+('physics pixel scenery cars course ending audio main'.split(' ').map(k=>fs.readFileSync(path.join(__dirname,k+'.js'),'utf8')).join('\n'))+'\n');
assert(!/\b(fetch|XMLHttpRequest|WebSocket)\s*\(/.test(src));
const {createRace,checks,beginFlight,updateRace,LINE,MIN_SPEED,FLIGHT,LENGTH,bend}=new Function(src.split('const $=')[0]+'\nreturn {createRace,checks,beginFlight,updateRace,LINE,MIN_SPEED,FLIGHT,LENGTH,bend}')();
for (const dx of [0,LINE,-LINE,LINE+.001,-LINE-.001])for(const v of [MIN_SPEED-.001,MIN_SPEED,230])for(const left of [FLIGHT-.001,FLIGHT,FLIGHT+.001]){
 const s={...createRace(),x:dx,v,t:0,limit:left};
 assert.deepEqual(checks(s),{speed:v>=MIN_SPEED,line:Math.abs(dx)<=LINE,time:left>=FLIGHT});
 beginFlight(s);
 for(let i=0;i<280;i++)updateRace(s,{},.01);
 assert.equal(s.phase,Math.abs(dx)<=LINE&&v>=MIN_SPEED&&left>=FLIGHT?'through':'miss')
}
function drive(run,hz=120){
 let s=createRace(),dt=1/hz,goal=0,k={};
 while (s.phase==='road'&&s.t<311){
  if(run!=='idle'){
   if(run==='avoid'||run==='fast'){
    const near=s.traffic.filter(v=>v.z<3590&&v.z>s.z-4&&v.z-s.z<Math.max(40,1.5*(s.v/3.6-v.v)));
    goal=[0,.62,-.62].find(a=>near.every(v=>Math.abs(a-v.x)>.31))||0
   }
   if(run==='wide'&&s.z>=3860)goal=.75;
   if((run==='missStrip'||run==='surgeOnly')&&s.z>=3815)goal=.29;
   k.analog=(goal-s.x)*3.8+bend(s.z+8)*.31*(s.v/184)**2;
  }
  k.boost=run==='fast'&&s.v>152&&s.boost>.8||run==='surgeOnly'&&s.z>3890;
  k.brake=run==='late'&&s.z<500||run==='brake'&&s.z>=3910;
  updateRace(s,k,dt);
  assert(Math.abs(s.x)<=1.13&&s.v>=0&&s.v<=230&&s.z<=LENGTH&&s.boost>=0&&s.boost<=4);
 }
 assert(s.portalAt>0&&s.portalAt<s.takeT&&s.z===LENGTH);
 for(let i=0;i<3*hz;i++)updateRace(s,k,dt);
 return s
}
for (let hz of [80,90,120,144]){
 for(const [run,reason] of Object.entries({avoid:'',fast:'',surgeOnly:'',idle:'line',wide:'line',late:'late',brake:'speed',missStrip:'speed'})){
  const s=drive(run,hz);
  assert.equal(s.reason,reason,run+' @ '+hz);
  assert.equal(s.phase,reason?'miss':'through');
  if(run==='avoid')assert.equal(s.bumps,0);
  if(run==='surgeOnly'||run==='missStrip')assert(!s.pads.at(-1).used);
 }
}
const fast=drive('fast'),clean=drive('avoid');
assert(fast.takeT<clean.takeT);
console.log('Pass. 45 threshold checks and 32 full runs across four simulation rates.');
console.log('Clean run',clean.takeT.toFixed(2),'s. With Surge',fast.takeT.toFixed(2),'s.');
// Exercise the actual user interface logic with a synthetic display and clock.
const memory=new Map(),localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
const noop=()=>{},nodes={};
class Element{
 constructor(id=''){
  this.id=id;this.children=[];this.dataset={};this.style={};this.listeners={};
  this.classList={toggle:noop,remove:noop};this.clientWidth=360;this.clientHeight=780
 }
 addEventListener(n,f){this.listeners[n]=f}
 set innerHTML(s){this.copy=s;this.buttons=new Element()}
 append(e){this.children.push(e)}
 setAttribute(k,v){this[k]=v}
 setPointerCapture(){}
 querySelector(s){return s==='.buttons'?this.buttons:this.buttons.children[0]}
 focus(){} click(){this.onclick()}
 getContext(){
  const gradient=()=>({addColorStop:noop});
  return new Proxy({canvas:this,measureText:()=>({width:535}),createRadialGradient:gradient,createLinearGradient:gradient},{get:(a,k)=>a[k]||noop})
 }
}
for(const m of html.split('<script>')[0].matchAll(/id="([^"]+)"/g))nodes[m[1]]=new Element(m[1]);
const buttons=['left','right','boost','brake'].map(key=>{const b=new Element();b.dataset.key=key;return b});
const document=Object.assign(new Element(),{hidden:false,createElement:()=>new Element(),getElementById:id=>nodes[id],querySelectorAll:q=>q.includes('#swim')?[...buttons,nodes.swim]:buttons});
const window=new Element();
const tests=String.raw`
soundOn=false;makeVehicles();props();roadside();beachArt();logo();fit();events();ready=true;title();
const press=(index=0)=>$('pane').buttons.children[index].click();
const advance=(n)=>{for(let i=0;i<n;i++)loop(lastTick+100)};
const gesture=(button,type,id=1)=>button.listeners[type]({pointerId:id,preventDefault(){}});
$('guide').click();assert.equal(mode,'help');press(1);$('start').click();assert.equal(mode,'intro');press();
gesture(buttons[0],'pointerdown');gesture(buttons[2],'pointerdown',2);advance(31);
assert(mode==='race'&&playKeys.left&&playKeys.boost);
gesture(buttons[0],'pointercancel');gesture(buttons[2],'lostpointercapture',2);
assert(!playKeys.left&&!playKeys.boost);
for(const [w,h] of [[320,480],[540,320],[360,780],[780,360],[1366,768]]){
 $('game').clientWidth=w;$('game').clientHeight=h;fit();
 for (let z=0;z<LENGTH;z+=49){S4.z=z;S4.lap=section(z);S4.other=min(LENGTH,z+60);instrument();draw()}
}
document.hidden=true;document.listeners.visibilitychange();assert.equal(mode,'pause');
const t=S4.t;advance(50);assert.equal(S4.t,t);document.hidden=false;document.listeners.visibilitychange();press();assert.equal(mode,'race');
function finish(x){
 start();advance(31);S4.z=3898;S4.x=x;S4.v=187;S4.t=82;S4.other=3962;advance(56)
}
finish(.78);assert.equal(mode,'lost');assert(!memory.size);press();assert.equal(mode,'count');assert(S4.z===0&&S4.t===0);
finish(0);assert.equal(mode,'submerged');assert(!memory.size);$('getout').click();advance(19);assert.equal(mode,'sea');
gesture($('swim'),'pointerdown');advance(29);gesture($('swim'),'pointerup');const a=S4.swum;advance(9);assert(a>0&&S4.swum===a);
pause();advance(11);press();assert.equal(S4.swum,a);
gesture($('swim'),'pointerdown');advance(67);assert.equal(mode,'ashore');assert(!memory.size);advance(27);
assert.equal(mode,'arrival');assert.equal(memory.size,1);assert(JSON.parse(memory.get(saveName)).ashore);
press(1);assert($('pane').copy.includes('PROJECT ONYX'));press();press(2);assert($('pane').copy.includes('Clayton Bax'));press();press(3);assert.equal(mode,'title');
console.log('Pass. Controls, five render sizes, pause, full restart, crossing, escape, swim, save, log and credits.');
`;
const setup=src.split('Promise.all([document.fonts.load')[0];
new Function('assert','document','window','localStorage','memory','buttons','navigator','matchMedia','requestAnimationFrame',setup+'\n'+tests)(assert,document,window,localStorage,memory,buttons,{maxTouchPoints:1},()=>({matches:false}),noop);
