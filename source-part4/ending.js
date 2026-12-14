function surf(g,t,level,deep=false){
 const r=randomSequence(2601),h=round(level);
 fill(g,0,h,W,H-h,grad(g,h,max(1,H-h),deep?['#508f9e','#14405b','#071a34']:['#5dc2bf','#137691','#0a3a5e']));
 for(let i=0;i<W*1.56;i++){
  let x=r()*W,y=r()*(H-h),z=y/(H-h);
  const w=2+(r()*26+3)*z,v=sin(x*.029+t*1.64+y*.2);
  fill(g,(x+sin(t*.76+y*.09)*w*.21+W)%W,h+y+v*z*4,w,1,v>.52?'#adf3df81':'#003e687f')
 }
 for(let j=0;j<5;j++){
  let f=(t*.22+j*.2)%1;for(let x=-3;x<W;x+=4){
   let y=h+(H-h)*f*f+sin(t*2+x*.04+j)*3*f;
   if(sin(x*.032-t*1.6+j)>.34)fill(g,x,y,4,1+r()*2,'#aae0ce8b')
  }
 }
}
function leap(s){
 const t=s.flight,g=g4,phase=unit(t/FLIGHT),fail=s.reason;
 const cx=W/2,cy=H*.395,edge=min(W,H);
 // On the second coast the moon replaces the sun before the player hits the water.
 if(!fail&&t>1.26){
  const p=unit((t-1.26)/.99),sw=max(W,H*1.01),sh=sw*.4;
  fill(g,0,0,W,H,grad(g,0,H,['#030f24','#25496a']));
  g.drawImage(landscape,round((W-sw)/2),round(.415*H-sh*.83),round(sw),round(sh));
  surf(g,t,H*.415,true);
  const cw=min(W*(portrait?.399:.244),H*.45)*(.64+.38*p);
  const y=H*(.35+.69*p*p);
  if(p<.81)stamp(g,sprites.player[1],cx,y,cw);
  if(p>.55){
   const u=unit((p-.55)/.45),r=randomSequence(931);
   for(let j=0;j<148;j++){
    const a=r()-.5;
    oval(g,cx+a*(cw+u*W*1.29),H*(.655+.19*r()-(.31+r()*.65)*sin(u*PI)*(.41+abs(a))),
     1+r()*u*20,1+r()*u*34,j%3?'#afdde5':'#398cb4')
   }
   fill(g,0,0,W,H,'rgba(145,227,243,'+smooth((p-.82)/.18)+')')
  }
  fill(g,0,0,W,H,'rgba(219,255,249,'+(1-smooth(p/.27))+')');
  return
 }
 horizon(g,s,2);surf(g,t,H*.424);
 const rr=(.118+.44*phase**2)*edge;
 const projected=clamp(s.takeX,-1.2,1.2);
 const gateX=cx-(fail==='line'?Math.sign(projected)*phase*W*.64:projected*W*.36*phase);
 if(fail==='late'||s.limit-s.takeT<t){ringGate(g,gateX,cy,rr,t,unit(.97-phase*1.9))}
 else ringGate(g,gateX,cy,rr,t,fail==='speed'?1-phase*.43:1);
 const x=cx+projected*W*.12*(1-phase),base=H*(portrait?.767:.847);
 const speedMiss=fail==='speed'?H*.52*phase**2:0,drop=fail?H*.58*unit((t-.91)/.7)**2:0;
 let y=mix(base,cy+H*.107,phase)-H*.131*sin(PI*phase)+drop+speedMiss;
 let size=min(W*(portrait?.4:.24),H*.445)*(1-.25*phase);
 if(t<1.32||fail)stamp(g,sprites.player[1],x,y,size);
 if(!fail){
  const r=randomSequence(76);
  for(let i=0;i<49;i++){
   let a=r()*TAU,v=(r()+t*1.48)%1;
   line(g,gateX+cos(a)*v*edge,cy+sin(a)*v*edge,gateX+cos(a)*v*edge*1.16,cy+sin(a)*v*edge*1.16,'#cbfff9bb')
  }
  fill(g,0,0,W,H,'rgba(201,255,251,'+smooth((t-.87)/.37)+')')
 }else{
  const impact=fail==='speed'?.86:1.39,u=unit((t-impact)*1.39);
  if(u>0){
   let r=randomSequence(85);for(let i=0;i<154;i++){
    let d=(r()-.5)*2;
    oval(g,x+d*W*u*.8,H*(.935-(.48+r()*.82)*sin(PI*u)+r()*.24),1+r()*u*11,1+u*19,i%3?'#beeee7':'#6dcdd3')
   }
   fill(g,0,0,W,H,'rgba(4,29,50,'+unit(u*1.6-.3)+')')
  }
 }
}
function beachArt(){
 const c=sheet(560,224),g=pen(c),r=randomSequence(940);
 fill(g,0,0,560,224,grad(g,0,202,['#0c1b39','#305585','#8ea5b7','#d2918c']));
 for(let i=0;i<150;i++)fill(g,r()*560,r()*90,1,1,'#baf5e497');
 oval(g,386,81,28,28,'#fdefbb');glow(g,386,81,56,'#ffdfaa85');
 for(let j=0;j<3;j++)for(let i=0;i<560;i++){
  let y=142+j*11+sin(j+i*.018)*16+cos(i*.034+j)*9+r()*4;
  fill(g,i,y,1,220-y,['#466080','#304663','#182743'][j])
 }
 // An unfamiliar coast. The complex is only a silhouette at this distance.
 for(let j=0;j<14;j++){
  let x=148+j*19,y=119+floor(r()*28),h=185-y;
  rect(g,x,y,25,h,'#132039','#0c192e');fill(g,x,y,3,h,'#384359');
  for(let a=y+7;a<165;a+=7)for(let b=x+5;b<x+22;b+=5)if(r()>.53)fill(g,b,a,2,2,r()>.2?'#ffc986':'#6fd6d3')
 }
 for(let x of [201,249,342]){
  fill(g,x-6,108,12,61,'#0d182c');rect(g,x-10,95,20,17,'#2b3f55');fill(g,x-8,98,16,4,'#ff9861');
  line(g,x,97,x,69,'#17203a');fill(g,x-1,68,3,2,'#ff572d')
 }
 for(let x of [173,309]){
  line(g,x,153,x+11,62,ink,2);line(g,x+20,153,x+11,62,ink,2);
  for(let i=0;i<5;i++){line(g,x+6,94+i*10,x+17,105+i*10,ink);line(g,x+17,94+i*10,x+5,105+i*10,ink)}
  fill(g,x+8,61,4,3,orange)
 }
 for(let i=0;i<24;i++){
  let x=r()*560;oval(g,x,179,11+r()*38,8+r()*14,i%3?'#111f35':'#0a1b2d')
 }
 fill(g,0,188,560,39,'#877c79');
 for(let i=0;i<490;i++)fill(g,r()*560,188+r()*34,r()*9,1,r()>.5?'#54454f':'#afa18c');
 for(let i=0;i<12;i++)palm(i<6?20+r()*140:409+r()*133,196,.27+r()*.32,i%2?-1:1,g,1);
 landscape=c
}
function underwater(g,t,exitTime){
 const r=randomSequence(618),rise=unit(exitTime/1.72),cam=H*rise;
 fill(g,0,0,W,H,grad(g,0,H,['#4c9eaa','#10526f','#042142','#051122']));
 for(let j=0;j<9;j++){
  let x=(j+.25)*W/9+sin(t*.7+j)*9;
  path(g,'#82e1d319',x,0,x+12,0,x-H*.26+W*.21,H,x-H*.26,H)
 }
 for(let j=0;j<95;j++){
  let x=r()*W,y=H-(r()*H+t*(15+r()*42)+cam*.62)%(H+4);
  oval(g,x+sin(t*2+y*.04)*2,y,1+r()*2,1+r()*2,'#b2fbf869')
 }
 const x=W*.5+W*.17*rise,y=H*.49+cam*.54;
 let h=H*.16,w=min(W*.68,H*.83);
 g.save();g.translate(round(x),round(y));g.rotate(.14*rise);
 polygon(g,ink,-w,-2*h,-w*1.3,-2*h,-w*.62,h,w*.65,h,w*1.2,-2*h,w,-2*h,w*.54,h*.61,-w*.52,h*.61);
 fill(g,-W,-H,2*W,H-2*h,'#081627');
 polygon(g,'#10192b',-W,h*.77,-w*.35,h*.38,w*.6,h*.7,W,h*.63,W,H,-W,H);
 fill(g,-W,h*.75,W*2,H,'#081528');
 oval(g,-.2*w,h*1.1,w*.21,w*.21,'#07121f');oval(g,-.2*w,h*1.1,w*.173,w*.173,'#164457');
 rect(g,w*.036,h*.86,w*.39,h*.61,'#0c2b38',ink,3);textAt(g,'103.1',w*.226,h*1.28,round(h*.25),aqua);
 for(let i=0;i<28;i++)fill(g,r()*W-W*.5,-h*1.94,r()*13+1,1,'#89cecc58');
 g.restore();
 if(rise>0)fill(g,0,0,W,H,'rgba(167,235,235,'+rise**3+')')
}
function seaScene(s,t){
 let g=g4,p=unit(s.swum/70),u=smooth(p),bw=max(W,H*1.02)*(1+.65*u),bh=bw*.4;
 let y=H*(portrait?.466:.487)+sin(2.7*t)*H*.012*u,beachH=y+u**2*H*.56;
 g.drawImage(landscape,round((W-bw)/2),round(y-bh*.81),round(bw),round(bh));
 const top=y-bh*.81;if(top>0)fill(g,0,0,W,top+1,grad(g,0,top+1,['#050f24','#0c1b39']));
 fill(g,0,y+bh*.17,W,H,'#867a77');
 for(let j of [201,342]){
  let x=W*.5+(j/560-.5)*bw,Y=y-bh*.36;
  const theta=-PI*.5+sin(t*.63+j)*1.07;
  let dx=cos(theta)*W,dy=sin(theta)*W;
  const a=g.createLinearGradient(x,Y,x+dx,Y+dy);
  a.addColorStop(0,'#fff4cc66');a.addColorStop(.6,'#fff9cd00');
  path(g,a,x,Y,x+dx-dy*.083,Y+dy+dx*.083,x+dx+dy*.083,Y+dy-dx*.083)
 }
 // A wet trail appears as the swimmer reaches the sand.
 const grain=randomSequence(503);
 for(let n=0;n<310;n++){
  const yy=y+bh*.17+grain()*H*.52;
  fill(g,grain()*W,yy,1+grain()*7,1,grain()>.49?'#51435363':'#ecbd9238')
 }
 if(p>.34){
  for(let i=0;i<11;i++){
   let d=i/10,side=i%2?1:-1;
   let xx=W*(.48-.05*d)+side*(.016+d*.044)*W,yy=y+H*(.06+.59*d*d);
   const size=1+d*d*4.9;
   oval(g,xx,yy,size,1.4*size,'#42364388');
   oval(g,xx+.5*side,yy+2.04*size,.83*size,.66*size,'#53434b75')
  }
 }
 if(beachH<H)surf(g,t,beachH,true);
 if(beachH<H)swimStroke(g,s,p,beachH)
}
// First-person crawl. Project a single hand/sleeve rig in its own coordinate
// system, then mirror it. All lengths use the same scale in either orientation.
function swimStroke(g,s,p,shore){
 const lift=(s.armLift||0)*(1-smooth((p-.74)/.16));
 if(lift<=0)return;
 const scale=min(W/278,H/342);
 for(const side of [-1,1]){
  const phase=(s.swum/11.25+(side>0?.5:0))%1;
  const reach=smooth(phase/.36)*(1-smooth((phase-.40)/.44));
  const pull=smooth((phase-.38)/.32),rise=sin(PI*unit(phase/.4));
  const k=scale*(1.2-.27*reach),angle=.22+.28*reach+.09*rise;
  const wx=W/2+side*scale*(121-48*reach+15*rise+14*pull);
  const wy=H+scale*76-lift*scale*(204*reach+11*rise);
  if(wy>H+65*k)continue;
  // Wrist is the common origin. The back of the hand rolls into the
  // water while the elbow swings out on the return stroke.
  const point=(x,y)=>{
   const a=angle+(y<0?(.13*rise-.22*pull):.13*rise*smooth(y/65));
   const v=y<0?y*(1-.43*pull):y;
   return [wx-side*k*(x*cos(a)-v*sin(a)),wy+k*(v*cos(a)+x*sin(a))]
  };
  function paint(col,...vertices){
   const xy=[];
   for(let i=0;i<vertices.length;i+=2)xy.push(...point(vertices[i],vertices[i+1]));
   polygon(g,col,...xy)
  }
  // Tapered cuff, folds and the reflective stripe of the jacket.
  paint('#061225',-15,0,14,0,22,20,23,42,33,84,46,193,-54,193,-38,78,-26,43,-25,25,-19,15);
  paint('#233850',-13,4,13,3,20,22,21,44,31,84,42,175,-47,175,-35,78,-24,42,-22,23);
  paint('#11243d',-15,14,-5,24,-6,50,8,68,-13,60,1,79,7,112,19,174,-47,174,-34,80,-24,42,-22,24);
  paint('#36516a',4,18,18,23,20,42,8,34,1,36,14,44,20,68,1,54,11,54,0,47);
  paint('#10223a',-24,42,6,33,16,36,-8,42,8,49,-17,46);
  paint('#953f32',-22,24,19,20,21,29,-22,34);
  paint('#f07841',-8,23,18,20,20,27,-3,30);
  paint('#ffc57c',5,22,19,20,19,23,9,25);
  paint('#081525',-17,0,15,-1,18,13,11,17,-19,18);
  paint('#415469',-17,1,14,0,16,9,9,11,-17,12);
  paint('#243546',-17,5,7,3,7,12,-17,12);
  paint('#91c8c9',8,2,14,1,14,3,8,4);
  // Fingers stay together. The thumb faces the centre of the picture.
  paint('#131b2b',-13,4,-15,-10,-18,-25,-17,-42,-13,-45,-10,-43,-9,-52,-5,-55,-2,-53,0,-57,5,-57,7,-53,10,-54,14,-51,14,-28,18,-32,22,-31,23,-26,18,-12,12,-5,12,3);
  paint('#985c51',-11,2,-13,-10,-16,-25,-15,-41,-12,-43,-10,-39,-9,-26,-7,-51,-4,-53,-2,-50,-2,-28,1,-54,4,-55,6,-51,5,-28,9,-50,12,-51,12,-23,18,-30,21,-29,20,-24,16,-13,10,-6,10,1);
  paint('#ca805d',-7,0,-12,-24,-9,-31,-6,-30,-4,-40,-2,-29,2,-32,5,-30,10,-42,11,-21,16,-23,16,-15,8,-6,6,0);
  paint('#eda878',-12,-39,-10,-30,-13,-29,-14,-39);
  paint('#f4b482',-7,-49,-4,-52,-3,-47,-5,-34,-7,-33);
  paint('#ffc58d',1,-53,4,-54,4,-46,1,-36);
  paint('#ffca90',10,-49,12,-49,11,-34,8,-30);
  paint('#f5b784',13,-21,19,-29,20,-26,17,-19,13,-15);
  paint('#f0a577',-8,-26,-1,-28,7,-26,5,-21,1,-23,-5,-20);
  paint('#995344',-9,-19,-6,-22,-3,-16,1,-19,0,-9,-4,-2);
  paint('#ffcb94',5,-25,10,-28,9,-19,6,-16);
  paint('#93cfd3',3,-55,5,-54,6,-48,4,-51,1,-51);
  // A moving waterline covers the fingertips first. Ripples follow
  // the hand into the pull instead of travelling with the camera.
  const entry=smooth((phase-.32)/.19),lip=max(shore,wy+k*(-56+entry*88));
  if(entry>0){
   const [tx]=point(0,-44);
   paint('rgba(14,75,104,'+(.79*entry)+')',-18,-56,15,-58,24,-28,17,14,-19,14);
   for(let j=0;j<12;j++){
    const fraction=((j*.37+phase*3)%1);
    const xx=mix(tx,wx,entry)+scale*(sin(j*73)*(19+fraction*18));
    const yy=lip+scale*(cos(j*63)*6-17*sin(fraction*PI)*(j%2));
    fill(g,xx,yy,scale*(j%2?3:8+j),scale*(1+j%3),j%3?'#a0e3e5cc':'#548ca9bb')
   }
  }
 }
}
