function props(){
 palms();
 for(let i=0;i<2;i++){
  let c=sheet(48,80),g=pen(c);
  fill(g,22,29,5,51,ink);fill(g,23,29,2,51,'#7d6b74');
  rect(g,1,3,46,43,'#ffb045',ink,2);
  g.save();if(i){g.translate(48,0);g.scale(-1,1)}
  polygon(g,ink,9,9,22,9,39,24,22,40,9,40,24,24);g.restore();
  sprites['arrow'+i]=c
 }
 for(let i=0;i<2;i++){
  let c=sheet(80,146),g=pen(c);g.save();if(i){g.translate(80,0);g.scale(-1,1)}
  fill(g,36,18,6,128,ink);fill(g,38,18,2,128,'#995844');
  line(g,36,18,54,4,ink,4);fill(g,55,4,19,6,ink);fill(g,56,8,16,3,paper);
  glow(g,64,10,12,'#ffc454aa');g.restore();sprites['lamp'+i]=c
 }
 for(let [k,name,color] of [['sign0','POINT','#65e3cb'],['sign1','PORT','#ffaf49'],['sign2','PIER','#f06032'],['ramp','RAMP','#ffd750']]){
  let c=sheet(101,86),g=pen(c);
  for(let x of [13,83]){fill(g,x,33,5,53,ink);fill(g,x+2,33,1,53,'#726873')}
  rect(g,0,0,101,49,'#12293a',ink,2);fill(g,3,4,95,5,color);textAt(g,name,50,37,24,paper);
  for(let x=6;x<99;x+=10)fill(g,x,42,5,3,color);
  sprites[k]=c
 }
 for(let i=0;i<3;i++){
  let c=sheet(145,92),g=pen(c),r=randomSequence(501+i);
  let top=20+i*6;
  polygon(g,'#211c37',0,91,5,46,32,top,62,top-7,81,1,107,15,141,78,144,91);
  for(let v=0;v<80;v++){
   let x=r()*103+11,y=top+abs(x-79)*.31+r()*38;
   polygon(g,['#372340','#493053','#63394e','#2b2541'][floor(r()*4)],x,y,x+9,y-8,x+22,y+18,x+6,y+24)
  }
  for(let j=0;j<14;j++){let x=r()*118,y=84-r()*12;oval(g,x+10,y,11,7,j%2?'#173641':'#275245')}
  sprites['rock'+i]=c
 }
 for(let i=0;i<3;i++){
  let c=sheet(140,76),g=pen(c);
  rect(g,0,0,140,73,['#a83e31','#24647a','#b88136'][i],ink,3);
  for(let x=7;x<137;x+=9){fill(g,x,4,4,65,'#131b2f66');fill(g,x-2,6,2,61,'#f7ceb646')}
  rect(g,36,21,70,33,'#111f37');textAt(g,'ONYX',71,45,22,paper);sprites['cargo'+i]=c
 }
 let c=sheet(146,177),g=pen(c);
 fill(g,38,29,9,148,'#132239');fill(g,91,60,6,116,'#11243b');fill(g,26,56,89,10,ink);line(g,43,36,92,65,'#ed743b',5);
 line(g,43,25,139,4,'#1b2033',5);line(g,8,63,139,4,'#fb8b40',6);line(g,124,12,124,73,'#08172c');fill(g,121,73,7,6,orange);rect(g,28,37,25,22,'#a34b3f');sprites.crane=c;
 c=sheet(72,127);g=pen(c);fill(g,18,3,5,124,ink);fill(g,20,6,1,112,'#ffbd73');polygon(g,'#ff7534',21,5,68,8,50,38,21,53);textAt(g,'31',39,29,19,ink);sprites.flag=c
}
const approach=[];
function roadside(){
 const r=randomSequence(9818);
 for(let z=22;z<LENGTH;z+=32){
  const part=section(z),side=r()>.47?-1:1,cur=bend(z);
  const add=(name,w,x,off=0)=>approach.push({name,w,x,z:z+off});
  if(part===0){
   if(z%3!==0)add('rock'+(floor(r()*3)),9+8*r(),2.42,-6);
   if(z%4===2)add('p'+(r()>.55?1:0),7+r()*4,side*(1.5+.32*r()),3);
   if(r()>.56)add('p0',7.5,-1.6,14)
  }else if(part===1){
   if(r()<.4)add('crane',17,-3.1);
   if(r()<.86)add('cargo'+floor(3*r()),9,1.94,8);
   if(r()<.28)add('cargo1',10,-1.9,15)
  }else{
   if(z<3730&&r()<.6)add('rock1',12,2.93,-8);
   if(z>3430)add('flag',3.3,-side*1.23)
  }
  if(abs(cur)>.37)add(cur>0?'arrow0':'arrow1',2.6,Math.sign(cur)*-1.22,13);
  if(z<3840&&z%64===22)for(let s of [-1,1])add('lamp'+(s<0?0:1),4.1,s*1.22,21)
 }
 for(let [name,z] of [['sign0',103],['sign1',1260],['sign2',2610],['ramp',3680],['ramp',3825]]){
  for(let side of [-1,1])approach.push({name,w:5.4,x:side*1.53,z})
 }
 approach.sort((a,b)=>a.z-b.z)
}
function ringGate(g,x,y,r,t,amount=1){
 if(r<1||amount<=0)return;
 const size=r*amount,cx=round(x),cy=round(y);
 glow(g,cx,cy,1.75*size,'#3bedfaa0');
 for(let i=0;i<5;i++){
  const v=(1-i*.075)*size;
  oval(g,cx,cy,v,v,['#0e204a','#54c4da','#beffff','#0c6d90','#101b3a'][i]);
 }
 for(let i=0;i<4;i++){
  const v=((t*1.4+i*.25)%1)*size*.68;
  if(v<2)continue;oval(g,cx,cy,v,v,'#4adeddbb');oval(g,cx,cy,v*.88,v*.88,'#101739')
 }
 for(let a=0;a<32;a++){
  const b=t*1.9+a*.19635;
  line(g,cx+cos(b)*size,cy+sin(b)*size,cx+cos(b+.085)*size*1.09,cy+sin(b+.085)*size*1.09,a%3?'#adfff3':'#ffbc72',max(1,round(size/26)))
 }
}
function chaseView(s,t){
 const g=g4;
 const horizonY=round(H*(portrait?.392:.424)),bottom=round(H*(portrait?.764:.842));
 const scaleV=bottom-horizonY,width=min(W*(portrait?.943:.574),H*1.25),camX=s.x*.91;
 const base=elevation(s.z),near=8.5;
 const r=randomSequence(666+floor(t*17));
 const kick=reduced?0:s.shake*4+s.rough*1.7;g.save();
 if(kick>.04)g.translate(round((r()-.5)*kick),round((r()-.5)*kick));
 horizon(g,s);
 // Integrate curvature ahead of the camera, starting from the tangent at the car.
 let route=[],offset=0,angle=0,dd=0;
 for(let k=0;k<=110;k++){
  let d=k*5;
  angle+=bend(s.z+d)*.035;offset+=angle*5;
  route.push(offset)
 }
 function project(d){
  const i=max(0,floor(d*.2)),off=mix(route[i]||0,route[i+1]||0,max(0,d/5-i));
  const k=near/(near+d),half=width*k;
  const x=W*.5+half*(off/6.7-camX*.84);
  const delta=clamp(elevation(min(LENGTH,d+s.z))-base,-6,6);
  return {x,y:horizonY+scaleV*k*(1-delta*.179),half,d}
 }
 const atEnd=LENGTH-s.z;
 if(atEnd<605){
  const p=project(min(485,atEnd+53));
  const remaining=s.limit-s.t;
  ringGate(g,p.x,p.y-p.half*1.14,max(7,p.half*1.02),t,unit(remaining/4));
 }
 let seen=[],items=[],lastY=H,limit=min(485,atEnd);
 // Draw per scan line, clipping each slice against the nearest crest.
 function paintRow(y,x,w,z){
  const metre=floor(z),segment=floor(z/4),stripe=segment%2===0,side=s.lap;
  const L=round(x-w),R=round(x+w),ty=clamp(round(w*.024),1,10);
  const lip=z>LENGTH-43,bridge=z>2660;
  if(!bridge){
   fill(g,x+w,y,W+abs(x+w),1,stripe?(side===1?'#623d49':'#22464a'):(side===1?'#573747':'#244e4a'));
   fill(g,x-w*1.4,y,w*.62,1,stripe?'#383349':'#453649')
  }else fill(g,x-1.17*w,y,2.34*w,1,stripe?'#1d2944':'#263653');
  fill(g,L-ty*3,y,R-L+ty*6,1,lip?'#9b5544':stripe?'#4e4454':'#484052');
  fill(g,L,y,R-L,1,lip?(metre%2?'#272c46':'#323c5a'):stripe?'#313046':'#343349');
  for(let side of [-1,1]){
   const edge=x+side*w;
   fill(g,edge-ty,y,ty*2,1,lip?'#fff7a0':stripe?'#ff6638':'#fcd78b');
   fill(g,x+side*w*.89,y,ty,1,'#e7b986');
   if((metre+1)%10<5)fill(g,x+side*w*.307,y,ty,1,lip?'#75faf0':'#ada19a');
   if(w>50){fill(g,x+side*w*.548,y,ty*2,1,'#21273d49');fill(g,x+side*w*.707,y,ty*2,1,'#21273d49')}
  }
  if(lip){
   if(metre%8<2)fill(g,x-w*.27,y,w*.54,1,'#4fefe0');
   fill(g,x-.28*w,y,.016*w+1,1,'#edfff0');fill(g,x+.28*w,y,.016*w+1,1,'#edfff0')
  }
 }
 let prevP=project(-2.92);
 for(let d=-2.8;d<limit+2;){
  d=min(limit,d);const p=project(d),top=max(0,round(p.y)),low=min(H,round(prevP.y),lastY);
  if(top<low){
   for(let j=low-1;j>=top;j--){
    const u=unit((prevP.y-j)/max(.001,prevP.y-p.y));
    paintRow(j,mix(prevP.x,p.x,u),mix(prevP.half,p.half,u),s.z+mix(prevP.d,d,u))
   }
   lastY=top
  }
  seen.push([d,lastY]);
  prevP=p;if(d>=limit)break;
  d+=max(.23,(d+8)*.036)
 }
 // A two-tone deck stripe and low rail break the edge from the water.
 function slot(d,x,what,size,kind,extra){
  if(d< -2.05||d>440||d>atEnd+2)return;
  let p=project(d),pos=p.x+x*p.half,w=p.half*size/6.7;
  if(pos<-w||pos>W+w)return;
  items.push({d,x:pos,y:p.y,w,what,kind,extra})
 }
 for(let q of approach){
  if(q.z<s.z-2)continue;if(q.z>s.z+425)break;
  slot(q.z-s.z,q.x,sprites[q.name],q.w)
 }
 for(let z=Math.ceil((s.z-2)/12)*12;z<min(LENGTH,s.z+230);z+=12){
  for(let a of [-1,1])slot(z-s.z,a*1.103,0,.9,'rail',a)
 }
 for(let v of s.traffic)if(v.z<3600&&v.z>s.z-3)slot(v.z-s.z,v.x,sprites.traffic[v.model],v.model===2?2.93:2.49,'car',v.tagged);
 for(let b of s.pads)if(!b.used&&b.z>s.z-3)slot(b.z-s.z,b.x,0,2.95,'pad');
 if(s.otherFlight<1.12)slot(s.other-s.z,s.otherX,sprites.rival,2.72,'other',s.otherFlight);
 items.sort((a,b)=>b.d-a.d);
 let index=seen.length-1;
 for(let q of items){
  while(index>0&&seen[index][0]>q.d-2)index--;
  let {x,y,w,what,kind}=q;
  if(kind==='rail'){
   const ahead=project(min(q.d+12,atEnd));
   const X=ahead.x+q.extra*ahead.half*1.103,Y=ahead.y-ahead.half*.124;
   if(q.d<190){line(g,x,y-w*.93,X,Y,'#10192e',max(1,round(w*.2)));line(g,x,y-w,X,Y,'#d28c6b',max(1,round(w*.065)))}
   fill(g,x-max(1,w*.085),y-w,w*.2+1,w,ink);fill(g,x,y-w,max(1,w*.12),max(1,w*.23),'#ff9841');
   continue
  }
  if(kind==='pad'){
   const v=max(2,w*.34);path(g,'#14435b',x-w*.47,y-v,x+w*.47,y-v,x+w*.57,y,x-w*.57,y);
   for(let j=0;j<3;j++){const yy=y-v+j*v*.31;path(g,aqua,x-w*.4,yy+v*.23,x,yy,x+w*.4,yy+v*.23,x+w*.4,yy+v*.33,x,yy+v*.13,x-w*.4,yy+v*.33)}
   continue
  }
  if(kind==='other'&&q.extra>0){
   const u=unit(q.extra/FLIGHT),dest=project(atEnd+53);
   x=mix(x,dest.x,u);y=mix(y,dest.y-dest.half*1.14,u)-.055*H*sin(u*PI);w*=1-.92*u
  }
  const cut=seen[index]?.[1]??H,bh=what.height*w/what.width;
  if(y-bh>cut+3&&kind!=='other')continue;
  const crop=y>cut+3;
  if(crop){g.save();g.beginPath();g.rect(0,0,W,cut+1);g.clip()}
  stamp(g,what,x,y,w);
  if(crop)g.restore();
  if(kind==='other'&&q.extra<.96){
   const yy=y-bh-5-sin(t*6)*1.7;
   polygon(g,'#ffbd42',x-5,yy-5,x+5,yy-5,x,yy+1);
   if(!portrait||q.d<90)textAt(g,'031',x,yy-7,9,paper)
  }
 }
 if(!s.otherFlight&&s.other-s.z>0){
  let dest=project(s.other-s.z);let x=dest.x+s.otherX*dest.half;
  if(x<6||x>W-6){const l=x<0,X=l?8:W-8,y=horizonY+12;polygon(g,'#ffbb45',X,y,X+(l?8:-8),y-5,X+(l?8:-8),y+5)}
 }
 const carX=W*.5+width*(s.x-camX*.84);
 const cw=min(W*(portrait?.378:.22),H*.424),cy=bottom+round(sin(21*t)*s.rough*1.9);
 if(s.rough>.1||s.skid>0||s.charging||abs(s.turn)>.7){
  for(let sign of [-1,1])for(let i=0;i<17;i++){
   let x=carX+cw*sign*(.278+r()*.13),y=cy+r()*cw*.23;
   fill(g,x,y,1+r()*3,1+r()*4,s.charging?'#8ff6fa8a':s.rough>.4?'#da9a518a':'#afa79d66')
  }
 }
 if(s.charging&&!reduced){
  for(let j=0;j<13;j++){
   let u=r()<.5?-1:1,v=r()*.7+.42,x=W/2+u*v*W*.37,y=horizonY+r()*H*.52;
   line(g,x,y,x+u*r()*24,y+(y-horizonY)*.17,'#b4ffed7e')
  }
  for(let j of [-1,1])glow(g,carX+j*.29*cw,cy-3,cw*.224,'#4cfdfee7')
 }
 stamp(g,sprites.player[s.turn<-.22?0:s.turn>.22?2:1],carX,cy,cw);
 if(s.hit>.72||s.rough>.7||s.skid>0)fill(g,0,0,W,H,s.hit>.72?'#ff4b281c':'#ff81310a');
 if(s.turn||s.v>0)for(let j of [-1,1])glow(g,carX+j*cw*.273,cy-cw*.219,cw*.115,s.braking?'#ff4627ee':'#ff392144');
 g.restore()
}
