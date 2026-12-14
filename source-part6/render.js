// Two layers use the same top-down coordinates. The static coast is rasterised
// once. Tile visibility updates on simulation ticks and draws in one pass.
function terrainArt() {
  const {width, height, terrain, seedNoise} = BEACHHEAD_MAP;
  const size = 16, sheet = document.createElement('canvas');
  sheet.width = width * size;
  sheet.height = height * size;
  const g = sheet.getContext('2d', {alpha: false});
  const box = (x, y, w, h, ink) => {g.fillStyle = ink; g.fillRect(x, y, w, h)};
  const shade = palettes => palettes[Math.floor(index * palettes.length)];
  let index = 0;
  const is = (x,y,k) => x >= 0 && x < width && y >= 0 && y < height && terrain[x + y * width] === k;
  const colours = {
    field:['#334840','#384e45','#3b5247','#3b5042','#3e5447'],
    scrub:['#385041','#3c5545','#395348'],
    sand:['#9b825e','#a88c65','#b1966d','#a78a66'],
    sea:['#1c4753','#204d59','#22505b','#1e4a56'],
    pier:['#4a4a3e','#515345','#5a5b4c'],
    yard:['#50605b','#52635c','#53645d'],
    road:['#35444b','#374850','#384951'],
    rock:['#2e3b3a','#30413e','#364542']
  };
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const kind = terrain[x + y * width], a = x * size, b = y * size;
    index = seedNoise(x * 19, y * 19);
    box(a,b,size,size,shade(colours[kind]));
    if (kind === 'sea') {
      for (let p = 0; p < 4; p++) {
        const r = seedNoise(x * 83 + p, y * 71);
        const c = seedNoise(x * 61, y * 73 + p);
        const ax = Math.floor(r * 11), ay = Math.floor(c * 14);
        box(a+ax,b+ay,2+Math.floor(r*4),1,r>.72?'#447381':'#295c65');
      }
      if (is(x+1,y,'sand')) {
        box(a+11,b,5,16,'#346975');
        box(a+13,b+1,3,8,'#628989');
        box(a+15,b+7,1,9,'#9aa58a');
      }
      continue;
    }
    if (kind === 'sand' || kind === 'field' || kind === 'scrub') {
      for (let p = 0; p < 9; p++) {
        const r = seedNoise(x * 19 + p * 7, y * 89 + p * 2);
        const c = seedNoise(x * 97 + p * 13, y * 31);
        box(a+Math.floor(14*r),b+Math.floor(15*c),r<.4?2:1,1,kind==='sand'?(p%2?'#c0a67a':'#857251'):(p%2?'#58735b':'#2e473e'));
      }
    }
    if (kind === 'scrub') {
      for (let p=0; p<2; p++) {
        const u=a+2+Math.floor(seedNoise(x+p,y*11)*9), v=b+2+Math.floor(seedNoise(x*7,y+p)*11);
        box(u,v+2,6,4,'#273b33');box(u+1,v,4,3,'#4f6a50');box(u+2,v-1,2,2,'#687b52');
        box(u+1,v+3,4,1,'#3b5441');
      }
    }
    if (kind === 'yard') {
      box(a,b,16,1,'#354a48');box(a,b,1,16,'#354a48');box(a+1,b+1,14,1,'#5f7166');
      if (index > .7) box(a+3,b+10,4,1,'#3b514a');
      if ((x + y) % 8 === 1) box(a+13,b+3,1,7,'#5f745f');
    }
    if (kind === 'road') {
      const ns=is(x,y-1,'road')||is(x,y+1,'road'), ew=is(x-1,y,'road')||is(x+1,y,'road');
      if (ns && is(x+1,y,'road')&&!is(x-1,y,'road')) box(a+15,b+2,1,8,'#968260');
      if (ew && is(x,y+1,'road')&&!is(x,y-1,'road')) box(a+2,b+15,8,1,'#968260');
      if (ns && !is(x-1,y,'road')) box(a,b,1,16,'#64716d');
      if (ns && !is(x+1,y,'road')) box(a+15,b,1,16,'#657069');
      if (ew && !is(x,y+1,'road')) box(a,b+15,16,1,'#67756c');
      if (ew && !is(x,y-1,'road')) box(a,b,16,1,'#67756c');
    }
    if (kind === 'pier') {
      for (let p = 1; p < 16; p += 4) {
        box(a,b+p,16,1,'#383b36');box(a,b+p+1,16,1,'#777364');
      }
      if (!is(x,y+1,'pier')) {box(a,b+13,16,3,'#26342f');box(a+1,b+11,3,4,'#90907f')}
    }
    if (kind === 'rock') {
      g.fillStyle = '#303d3b';
      g.beginPath();g.moveTo(a,b+15);g.lineTo(a+3,b+4);g.lineTo(a+11,b+3);g.lineTo(a+16,b+9);g.lineTo(a+16,b+16);g.fill();
      g.fillStyle = '#4a5a51';
      g.beginPath();g.moveTo(a,b+9);g.lineTo(a+4,b+2);g.lineTo(a+10,b+1);g.lineTo(a+15,b+6);g.lineTo(a+8,b+8);g.fill();
      box(a+4,b+3,5,1,'#617368');box(a+7,b+12,5,1,'#202d2c');
    }
  }
  for (const b of [{x:8.8,y:21.4,w:1.4,h:.7},{x:9,y:22.8,w:1.25,h:.7},{x:13,y:15,w:.9,h:.42},
    {x:23.1,y:4.1,w:1.4,h:.77},{x:26,y:16,w:.84,h:.6},{x:27.4,y:14,w:.97,h:.63}]) {
    const x = Math.floor(b.x*size), y = Math.floor(b.y*size), w = Math.floor(b.w*size), h = Math.floor(b.h*size);
    box(x+3,y+4,w,h+2,'#243733');box(x,y+2,w,h,'#394c49');
    box(x,y,w,h-2,'#627471');box(x+1,y,w-1,1,'#bac1a8');
    box(x+1,y+h-2,w-1,2,'#2c413d');box(x+3,y+2,w-5,1,'#47554f');
  }
  return sheet;
}

function makeRenderer(canvas, inset) {
  const {width: worldW, height: worldH, terrain, sectors} = BEACHHEAD_MAP;
  const art = terrainArt(), g = canvas.getContext('2d',{alpha:false}), mini = inset.getContext('2d');
  const fog = document.createElement('canvas');
  fog.width = worldW;fog.height = worldH;
  const fogPen = fog.getContext('2d'), fogPixels = fogPen.createImageData(worldW,worldH);
  let lastFog=-1, explored=new Uint8Array(worldW*worldH), vw=1, vh=1, scale=13, dpr=1, centerX=17, centerY=17;
  let wheel=1, scene=null, miniStamp=-1;
  const fitScale=()=>Math.min(vw/worldW,vh/worldH);
  const zoomMin=()=>fitScale();
  const zoomMax=()=>Math.max(52,fitScale()*4);
  const screen=p=>({x:vw*.5+(p.x-centerX)*scale,y:vh*.5+(p.y-centerY)*scale});
  const world=p=>({x:centerX+(p.x-vw*.5)/scale,y:centerY+(p.y-vh*.5)/scale});
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
  function bound() {
    const mx=Math.min(worldW*.5, vw/(2*scale)),my=Math.min(worldH*.5, vh/(2*scale));
    centerX=Math.max(mx,Math.min(worldW-mx,centerX));
    centerY=Math.max(my,Math.min(worldH-my,centerY));
  }
  function centre(p, factor=wheel) {
    centerX=p.x;centerY=p.y;wheel=Math.max(1,Math.min(zoomMax()/zoomMin(),factor));
    scale=Math.max(zoomMin(),Math.min(zoomMax(),zoomMin()*wheel));bound()
  }
  function size() {
    vw=Math.max(1,canvas.clientWidth);vh=Math.max(1,canvas.clientHeight);
    dpr=Math.min(1.65,window.devicePixelRatio||1);
    canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr);
    centre({x:centerX,y:centerY});
  }
  function settle(s) {
    explored.fill(0);scene=s;lastFog=-1;miniStamp=-1;
    const relay = s.structures.find(b=>b.kind==='relay') || BEACHHEAD.HQ;
    const focusY = s.clock === 0 ? 20.7 : relay.y-3;
    centre({x:s.clock===0?15:relay.x,y:focusY}, Math.max(1.15,Math.min(2,fitScale()<9?1.56:1.40)));
  }
  function changeZoom(factor,p={x:vw*.5,y:vh*.5}) {
    const anchor=world(p);
    scale=Math.max(zoomMin(),Math.min(zoomMax(),scale*factor));wheel=scale/zoomMin();
    centerX=anchor.x-(p.x-vw*.5)/scale;centerY=anchor.y-(p.y-vh*.5)/scale;bound()
  }
  function pan(dx,dy) {centerX-=dx/scale;centerY-=dy/scale;bound()}
  function focusFor(p) {
    const d=screen(p);
    if (d.x<54||d.y<58||d.x>vw-50||d.y>vh-56) centre(p);
  }
  function sight(s) {
    if (s.clock === lastFog || (lastFog >= 0 && Math.abs(s.clock-lastFog) < 6)) return;
    const pixels=fogPixels.data;
    for(let i=0;i<terrain.length;i++){
      const p={x:i%worldW+.5,y:Math.floor(i/worldW)+.5};
      const clear=BEACHHEAD.visible(s,p);
      if(clear)explored[i]=1;
      pixels[i*4]=8; pixels[i*4+1]=19; pixels[i*4+2]=24;
      pixels[i*4+3]=clear?0:explored[i]?82:138;
    }
    fogPen.putImageData(fogPixels,0,0);
    lastFog=s.clock;
  }
  function badge(text,x,y,ink){
    g.font='11px Terminal, monospace';g.textAlign='center';g.textBaseline='middle';
    const w=Math.ceil(g.measureText(text).width)+10;
    rect(x-w/2,y-9,w,18,'#0a171bea');
    g.fillStyle=ink;g.fillText(text,Math.round(x),Math.round(y));
  }
  function ring(x,y,r,ink,begin=0,end=Math.PI*2){
    g.beginPath();g.strokeStyle=ink;g.arc(x,y,r,begin,end);g.stroke()
  }
  function cellOutline(p,color,dash=false){
    const size=Math.max(8,scale);
    g.strokeStyle=color;g.lineWidth=1.5;g.setLineDash(dash?[4,3]:[]);
    g.strokeRect(Math.round(p.x-size/2)+.5,Math.round(p.y-size/2)+.5,Math.ceil(size),Math.ceil(size));g.setLineDash([])
  }
  function meter(x, y, ratio, width, color) {
    rect(x-width/2,y,width,4,'#071513');rect(x-width/2+1,y+1,Math.max(0,width-2)*ratio,2,color);
  }
  const friendly='#a1e6bf',danger='#fd9273',gold='#ffbd7b';
  function siteArt(s, site) {
    const p=screen(site), flag=s.sites[site.id], r=Math.max(scale*.93,12), c=flag.owner===1?friendly:flag.owner===2?danger:gold;
    if(p.x<0||p.x>vw||p.y<0||p.y>vh)return;
    rect(p.x-r *.65,p.y-r*.65,r*1.3,r*1.3,'#0b2728b0');
    g.lineWidth=1.6;g.setLineDash([3,3]);ring(p.x,p.y,r,c);g.setLineDash([]);
    g.save();g.translate(p.x,p.y);g.rotate(Math.PI/4);rect(-r*.29,-r*.29,r*.58,r*.58,c);rect(-r*.16,-r*.16,r*.32,r*.32,'#142d2f');g.restore();
    if(flag.work>0){g.lineWidth=3;ring(p.x,p.y,r+4,flag.team===1?friendly:danger,-Math.PI/2,-Math.PI/2+Math.PI*2*flag.work/66)}
    badge(site.label.toUpperCase(),Math.min(vw-58,Math.max(58,p.x)),p.y+r+18>vh?p.y-r-14:p.y+r+16,c);
  }
  function structureArt(b, brownout) {
    const p=screen(b), u=Math.max(13,scale)*.55, x=p.x, y=p.y;
    rect(x-u*.95,y+u*.46,u*2.4,u*.77,'#071b1c9e');
    if(b.left){
      rect(x-u,y-u,u*2,u*2,'#2a3931');cellOutline(p,gold,true);
      const ratio=1-b.left/BEACHHEAD.builds[b.kind].ticks;
      meter(x,y+u*.8,ratio,u*2.25,gold);
      return
    }
    if(b.kind==='relay') {
      rect(x-u*1.15,y-u*.73,u*2.3,u*1.7,'#7b9a91');
      rect(x-u*1.15,y+u*.42,u*2.3,u*.55,'#2e514f');
      rect(x-u*.88,y-u*.57,u*1.7,u*.26,'#d5dec0');
      rect(x-u*.23,y-u*.98,u*.45,u*1.55,'#324d4b');
      rect(x-u*.1,y-u*1.48,u*.2,u*.85,'#d6e1c3');
      rect(x-u*.46,y-u*1.3,u*.88,u*.21,'#9eebc4');
      rect(x-u*.29,y+u*.17,u*.53,u*.28,'#e9b577');
    }else if(b.kind==='generator'){
      rect(x-u,y-u*.67,u*2,u*1.54,'#455f5a');
      rect(x-u*.86,y-u*.62,u*1.76,u*.57,'#9aa98f');
      rect(x-u*.64,y-u*.18,u*.52,u*.71,'#225156');
      rect(x+u*.12,y-u*.18,u*.52,u*.71,'#225156');
      rect(x-u*.46,y-u*.09,u*.19,u*.43,'#a1edd1');
      rect(x+u*.28,y-u*.09,u*.19,u*.43,'#a1edd1');
    }else if(b.kind==='yard'){
      rect(x-u*1.19,y-u*.78,u*2.38,u*1.67,'#6c8c86');
      rect(x-u*1.02,y-u*.71,u*2.04,u*.23,'#c6d2b7');
      rect(x+u*.02,y-u*.28,u*.97,u*1.14,'#293e3d');
      rect(x-u*.93,y+u*.31,u*.95,u*.54,'#445f59');
      rect(x+u*.15,y+u*.1,u*.14,u*.74,'#d6ad69');
      rect(x+u*.75,y+u*.1,u*.14,u*.74,'#d6ad69');
    }else{
      rect(x-u*.87,y-u*.75,u*1.74,u*1.59,'#879477');rect(x-u*.73,y+u*.36,u*1.46,u*.48,'#314e46');
      rect(x-u*.35,y-u*1.02,u*.7,u*.81,'#bbc493');rect(x-u*.23,y-u*1.3,u*.46,u*.44,'#d5b56f');
      rect(x-u*.56,y-u*.49,u*1.12,u*.2,'#b9ddb1');
    }
    if(b.hp<BEACHHEAD.builds[b.kind].hp)meter(x,y+u*1.1,b.hp/BEACHHEAD.builds[b.kind].hp,u*2.1,friendly);
    if(brownout && BEACHHEAD.builds[b.kind].draw) badge('OFFLINE',x,y-u*1.75,danger);
  }
  function unitArt(u, selected) {
    const p=screen(u), x=p.x, y=p.y, size=Math.max(10,Math.min(28,scale*.9)), ink=u.team===1?friendly:danger;
    g.save();g.translate(x,y);g.rotate(u.angle+Math.PI*.5);
    rect(-size*.48,-size*.33+2,size*.96,size*.72,'#07171ad9');
    if(u.kind==='rover'){
      rect(-size*.56,-size*.45,size*.2,size*.97,'#2e2423');
      rect(size*.36,-size*.45,size*.2,size*.97,'#2e2423');
      rect(-size*.38,-size*.39,size*.76,size*.86,'#b56354');
      rect(-size*.23,-size*.23,size*.46,size*.54,ink);
      rect(-size*.06,-size*.66,size*.12,size*.53,'#ffbca1');
    }else if(u.kind==='scout'){
      g.beginPath();g.fillStyle=ink;g.moveTo(0,-size*.55);g.lineTo(size*.43,size*.4);g.lineTo(0,size*.25);g.lineTo(-size*.43,size*.4);g.fill();
      rect(-size*.075,-size*.1,size*.15,size*.34,'#2c6864');
    }else if(u.team===2){
      g.rotate(Math.PI*.25);rect(-size*.32,-size*.32,size*.64,size*.64,ink);rect(-size*.18,-size*.18,size*.36,size*.36,'#9c584f');
    }else{
      rect(-size*.39,-size*.38,size*.78,size*.81,'#55847c');
      rect(-size*.38,-size*.41,size*.76,size*.33,ink);
      rect(-size*.075,-size*.57,size*.15,size*.35,'#c6efcb');
      if(u.kind==='support'){
        rect(-size*.2,-size*.08,size*.4,size*.16,'#e3f6db');
        rect(-size*.08,-size*.21,size*.16,size*.42,'#e3f6db');
      }else rect(-size*.17,size*.06,size*.34,size*.1,'#294e4a');
    }
    g.restore();
    if(selected){
      g.lineWidth=1.5;g.setLineDash([4,2]);ring(x,y,size*.73,'#b1ffe1');g.setLineDash([])
    }
    if(selected||u.hp<BEACHHEAD.troops[u.kind].hp)meter(x,y+size*.65,u.hp/BEACHHEAD.troops[u.kind].hp,size*1.16,ink);
  }
  function markRoute(s,selected) {
    if(!selected.size)return;
    for(const u of s.units.filter(u=>selected.has(u.id)&&u.path.length)) {
      const start=screen(u);
      g.beginPath();g.moveTo(start.x,start.y);
      for(const point of u.path) {
        const p=screen(point);g.lineTo(p.x,p.y)
      }
      g.strokeStyle='#adf4c689';g.lineWidth=1.4;g.setLineDash([3,4]);g.stroke();g.setLineDash([])
    }
  }
  function minimap(s) {
    const key=[Math.floor(s.clock/3),Math.round(centerX*10),Math.round(centerY*10),Math.round(scale*10)].join('/');
    if(key===miniStamp)return;
    miniStamp=key;
    const w=inset.width,h=inset.height,sx=w/worldW,sy=h/worldH;
    mini.imageSmoothingEnabled=false;
    mini.drawImage(art,0,0,w,h);
    mini.drawImage(fog,0,0,w,h);
    for(const site of sectors){
      mini.fillStyle=s.sites[site.id].owner===1?friendly:gold;
      mini.fillRect(site.x*sx-1,site.y*sy-1,3,3)
    }
    for(const u of s.units){
      if(u.team!==1&&!BEACHHEAD.visible(s,u))continue;
      mini.fillStyle=u.team===1?friendly:danger;
      mini.fillRect(u.x*sx-1,u.y*sy-1,2.6,2.6)
    }
    const tl=world({x:0,y:0});
    mini.strokeStyle='#e7eed9';mini.lineWidth=1;
    mini.strokeRect(Math.max(.5,tl.x*sx),Math.max(.5,tl.y*sy),Math.min(w-1,vw/scale*sx),Math.min(h-1,vh/scale*sy));
  }
  function draw(s, v){
    if(scene!==s)settle(s);
    sight(s);
    g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=false;
    rect(0,0,vw,vh,'#132930');
    const tl=screen({x:0,y:0}), dw=worldW*scale, dh=worldH*scale;
    g.drawImage(art,tl.x,tl.y,dw,dh);g.drawImage(fog,tl.x,tl.y,dw,dh);
    g.strokeStyle='#b9d7bf12';g.lineWidth=1;
    g.beginPath();
    for(let i=2;i<worldW;i+=2){
      const q=tl.x+i*scale;
      if(q>0&&q<vw){g.moveTo(q,Math.max(0,tl.y));g.lineTo(q,Math.min(vh,tl.y+dh))}
    }
    for(let i=2;i<worldH;i+=2){
      const q=tl.y+i*scale;
      if(q>0&&q<vh){g.moveTo(Math.max(0,tl.x),q);g.lineTo(Math.min(vw,tl.x+dw),q)}
    }
    g.stroke();
    markRoute(s,v.selection);
    for(const site of sectors)siteArt(s,site);
    const grid=BEACHHEAD.power(s);
    for(const b of s.structures)structureArt(b,grid.brownout);
    for(const u of s.units){
      if(u.team===1||BEACHHEAD.visible(s,u))unitArt(u,v.selection.has(u.id))
    }
    for(const shot of s.shots){
      const a=screen(shot),b=screen({x:shot.toX,y:shot.toY});
      g.globalAlpha=shot.life/5;g.strokeStyle=shot.heal?'#d0fba6':shot.team===1?'#c2f7f0':'#ffa577';
      g.lineWidth=1.3;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.globalAlpha=1;
    }
    if(v.preview){
      const p=screen(v.preview.point||v.point);
      const c=v.preview.error?danger:gold;
      rect(p.x-scale*.5,p.y-scale*.5,scale,scale,v.preview.error?'#9e3f293d':'#fec16c4f');
      cellOutline(p,c,true);badge(BEACHHEAD.builds[v.build].name.toUpperCase(),p.x,p.y-scale*.8,c)
    }else if(v.cursor){
      const p=screen(v.cursor);
      cellOutline(p,'#f8db9e',true)
    }
    minimap(s);
  }
  return {size,settle,centre,world,screen,pan,changeZoom,focusFor,draw,
    overview:()=>centre({x:worldW*.5,y:worldH*.5},1), scale:()=>scale};
}
