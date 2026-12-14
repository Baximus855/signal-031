// Run the actual inline game in Node with a lightweight display double.
const assert=require('node:assert/strict'),fs=require('node:fs');
const root=__dirname,html=fs.readFileSync(process.argv[2]||root+'/../part3.html','utf8'),src=html.split('<script>')[1].split('</script>')[0];
const mem=new Map(),localStorage={setItem:(k,v)=>mem.set(k,v),getItem:k=>mem.get(k)};
const nop=()=>{},ctxStub=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:()=>({addColorStop:nop}),createRadialGradient:()=>({addColorStop:nop}),measureText:()=>({width:520})},{get:(o,k)=>o[k]||nop});
const nodes={};
class El {
 constructor(id=''){this.id=id;this.children=[];this.style={};this.dataset={};this.classList={toggle:nop};this.clientWidth=360;this.clientHeight=780}
 set innerHTML(v){
  this.children=[];this._html=v;
  if(v.includes('class="line"'))this.buttons=new El();
  for(let m of v.matchAll(/id="([^"]+)"/g))nodes[m[1]]=new El(m[1]);
  if(this.id==='panel'&&v.includes('id="piano"'))for(let i=0;i<3;i++){let el=new El();el.dataset.note=i;nodes.piano.append(el)}
 }
 get innerHTML(){return this._html}
 append(b){this.children.push(b)}
 querySelector(q){if(q==='.line')return this.buttons;if(q==='.line button')return this.buttons.children[0];throw Error(q)}
 getContext(){return ctxStub}
 focus(){} setAttribute(k,v){this[k]=v}
}
for(const m of html.split('<script>')[0].matchAll(/id="([^"]+)"/g))nodes[m[1]]=new El(m[1]);
const document={getElementById:id=>nodes[id],createElement:()=>new El(),hidden:false},window={},matchMedia=()=>({matches:true});
const code=src.split("Promise.all([document.fonts.load")[0];
const tests=`
muted=true;artInit();extras();vaultArt();panorama();title();init=true;home();intro();
const eq=(a,b)=>assert.equal(a,b),sel=(i=0)=>{const b=$('panel').buttons.children[i];assert(b);b.onclick()},drive=(t)=>{for(let i=0;i<Math.ceil(t*40);i++)step(.025)},place=p=>{S.x=p.x;S.y=p.y},gate=()=>{place(gatePoint(S.stage));assert(nextPrompt());use()};
function auditMap(){
 for(const [i,point] of [...ports,...fuses,lampPos,...gates.map((_,i)=>gatePoint(i))].entries()){
   let pos=i<=1?1:i<=4?4:i===5?0:i-6;
   assert(canWalk(point.x,point.y));assert(route({x:entries[pos],y:7.5},point).length>1,'no route '+i)
 }
 for(let b of S.bots)assert(canWalk(b.x,b.y),'spawn '+b.i);
 for(let b of S.packs)assert(canWalk(b.x,b.y),'pack');
}
function combat(){
 let tries=0;
 while(drones().length&&mode==='play'&&tries++<1800){
  if(tries%10===1)face();
  const {dest,next}=guidance();const close=direct(S,dest);
  if(!close)keys.add('KeyW');else keys.clear();
  firing=close;step(.025)
 }
 firing=false;keys.clear();console.log('room',S.stage+1,'HP',S.hp,'hits',S.kills,'time',tries/40,'s',mode);
 eq(mode,'play');eq(drones().length,0);
}
function run(){
 auditMap();sel();eq(mode,'play');eq(S.stage,0);scene3(0,S);combat();
 place(lampPos);use();eq(mode,'lamp');sel();assert(S.secret);
 gate();eq(mode,'tv');match();eq(mode,'tv');tune(3);match();eq(mode,'matched');sel();eq(S.stage,1);
 combat();scene3(0,S);place(ports[0]);use();eq(mode,'radio');[1,2,0].forEach(enterNote);sendCall();eq(mode,'play');
 home();restore();eq(S.stage,1);eq(S.song.join(''),'120');place(ports[1]);use();[0,1,2].forEach(enterNote);sendCall();eq(mode,'radio');[0,2,1].forEach(enterNote);sendCall();eq(mode,'voice');sel();gate();eq(S.stage,2);scene3(0,S);
 combat();gate();eq(mode,'power');assert(S.board!==63);sel();eq(mode,'power');gridHint();
 for(let n of [0,4,5])$('grid').children[n].onclick();eq(S.board,63);sel();eq(mode,'file');sel();eq(S.stage,3);scene3(0,S);
 fire();drive(.33);assert(S.ghost>0);gate();eq(mode,'archive');sel();eq(mode,'archive');
 for(let n of [2,1,3,0])$('sort').children[n].onclick();sel();sel();eq(S.stage,4);scene3(0,S);combat();
 place(gatePoint(4));eq(nextPrompt(),'');for(let i of [1,0,1,2]){place(fuses[i]);use();eq(mode,'breaker');sel()}
 eq(loadTotal(),13);gate();eq(mode,'meeting');sel();eq(S.stage,5);eq(S.hp,100);scene3(0,S);
 const b=drones()[0],ex=b.x;drive(1.2);assert(S.balls.length>0);drive(2.2);assert(b.shield);assert(b.x!==ex||b.y!==7.5);face();const old=b.hp;fire();eq(b.hp,old);
 S.hp=1;S.inv=0;S.balls.push({x:S.x,y:S.y,vx:0,vy:0,life:1});step(.02);eq(mode,'down');sel();eq(S.hp,100);combat();eq(S.kills,12);
 gate();eq(mode,'anchor');sel();eq(mode,'anchor');
 for(let i=0;i<3;i++)if(anchorGoal()&(1<<i))$('mine').children[i].onclick();
 sel();eq(mode,'release');sel();eq(mode,'sun');
 for(let t of [0,1.5,2.9,3.65,4.5,5.24]){S.chase=t;cinematic()}
 eq(mode,'end');sel(3);eq(mode,'credits');sel();eq(mode,'title');
 for(let j=0;j<2;j++)for(let n=0;n<27;n++){
  fresh();S.stage=1;S.bots.forEach(b=>b.hp=0);
  let a=[n%3,Math.floor(n/3)%3,Math.floor(n/9)];radio(j);a.forEach(enterNote);sendCall();radio(1-j);a.reverse().forEach(enterNote);sendCall();eq(mode,'voice');assert(anchorGoal()>0&&anchorGoal()<7)
 }
 console.log('Passed. All six rooms, 54 calls, checkpoint, boss defence, retry, sever and Part IV transition.')
}
run();
function follow(){
  for(let i=0;i<1600;i++){
   if(nextPrompt()){keys.clear();return}
   if(i%6===0)face();
   keys.add('KeyW');step(.025,i%6===0);
  }
  throw Error('Navigation blocked in '+S.stage+' at '+S.x+','+S.y+' toward '+JSON.stringify(guidance()))
}
function walkRoute(){
 fresh();resume();
 for(let i=0;i<6;i++){
  for(const b of drones())b.hp=0;
  if(i===1){
    follow();assert(nextPrompt().startsWith('Relay'));
    use();[0,2,1].forEach(enterNote);sendCall();
    follow();assert(nextPrompt().startsWith('Relay'));
    use();[1,2,0].forEach(enterNote);sendCall();sel();
  }
  if(i===4){
    for(let f=0;f<4&&loadTotal()!==13;f++){
     follow();assert(nextPrompt().startsWith('Fuse'));use();sel();keys.add('KeyW');drive(.61);keys.clear()
    }
    eq(loadTotal(),13)
  }
  follow();assert(nextPrompt()===actions[i],nextPrompt()+' vs '+actions[i]);
  if(i!==5)openGate()
 }
 console.log('Walking, collision and map guidance passed for six rooms.')
}
walkRoute();
`;
eval(code+'\n'+tests);
