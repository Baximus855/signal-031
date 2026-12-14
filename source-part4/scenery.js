function drawSky(g,w,h,hz,sx,layer=0,cover=false){
 const r=randomSequence(4826+layer),sunY=hz-h*(cover?.113:.107),sunH=h*(cover?.082:.074);
 const scheme=[['#163c71','#2d80a5','#69c9c8','#f6d094','#ff9554'],['#252557','#624a92','#ae7392','#fd975f','#ffb653'],['#101b3d','#224576','#2c91ae','#9cd3cc','#ffbe85']][layer];
 fill(g,0,0,w,hz,grad(g,0,hz,scheme));
 glow(g,sx,sunY,sunH*3.6,'#ffb338c5');
 for(let j=0;j<5;j++){
  const col=['#d6d6c447','#e8e6c662','#ffcf9980','#ffce95ad','#ffdca384'][j];
  for(let i=0;i<w/48;i++){
   let x=r()*w,yy=hz*(.18+j*.157+r()*.065),u=10+r()*67;
   for(let n=0;n<17;n++){
    let z=r(),y=yy-(.6+.4*r())*sin(z*PI)*u*(.12+.07*r());
    fill(g,x+u*z,y,3+r()*u*.4,1+r()*3,col)
   }
   fill(g,x+u*.43,yy+3,r()*u*.7,1,'#fff6d171')
  }
 }
 oval(g,sx,sunY,sunH,sunH,'#fff9cb');
 for(let i=0;i<5;i++)fill(g,sx-sunH-1,sunY+sunH*(.1+.197*i),sunH*2+2,1+i*.3,'#ffab5680');
 glow(g,sx,sunY,sunH*1.45,'#fff2b056');
 // The coast, cranes and a long line of warm windows.
 for(let j=0;j<3;j++){
  for(let x=0;x<w;x++){
   let amp=clamp((x-sx)/w*2+.46,0,1),rise=(.44+.25*sin(x*.026+j*3.5)+.12*sin(x*.06+j)+.035*r())*(1+amp)*h;
   const y=hz-rise*(.18-j*.055);
   fill(g,x,y,1,hz-y+1,['#a56c79a8','#704c6f','#454064'][j])
  }
 }
 for(let i=0;i<w;){
  let k=3+floor(10*r()),ht=3+floor((r()**3)*h*.109),y=hz-ht;
  if(i<sx-.13*w||i>sx+.112*w){
   fill(g,i,y,k,ht,'#35365a');fill(g,i,y,2,ht,'#865065');
   if(r()>.68)fill(g,i+k/2,y-r()*6,1,9,'#393856');
   for(let yy=y+2;yy<hz-1;yy+=3)for(let u=i+2;u<i+k-1;u+=3)if(r()>.37)fill(g,u,yy,1,1,r()>.4?'#ffb364':'#55afa9')
  }
  i+=k+r()*2
 }
 for(let i=0;i<7;i++){
  let x=r()*w,y=hz-h*(.04+r()*.096);if(abs(x-sx)<w*.12)continue;
  line(g,x,hz,x,y,'#2d3653',2);line(g,x-7,y+11,x+26,y-3,'#303550',2);line(g,x+19,y+2,x+19,y+13,'#303550');line(g,x,y,x+19,y,'#303550');
  fill(g,x-3,y+5,7,5,'#232f4d')
 }
 fill(g,0,hz,w,h-hz,grad(g,hz,h*.47,layer===1?['#b06579','#563c69','#212647']:['#407e9f','#1a6a85','#0e445e','#0c293f']));
 for(let i=0;i<w*3.3;i++){
  let x=r()*w,y=r()**1.5*h*.37;
  const gold=abs(x-sx)<(h*.02+r()*(h*.115+y*.52));
  fill(g,x,hz+y,r()*h*.055+1,1,gold?(r()>.38?'#ffad60ab':'#ffe99e8a'):r()>.4?'#aeddd862':'#071e443a')
 }
 for(let i=0;i<w/40;i++){
  let x=r()*w,y=hz-h*(.1+r()*.31),f=r()*2+1;
  line(g,x-f,y-1,x,y+1,'#192940aa');line(g,x,y+1,x+f,y-1,'#192940aa')
 }
}
function beacon(g,x,y,k){
 let r=randomSequence(369);
 for(let i=0;i<40;i++){
  const dx=(r()-.5)*125*k,b=y-(1-abs(dx)/(66*k))*9*k;
  oval(g,x+dx,b,(r()*8+3)*k,(r()*8+3)*k,i%3?'#142d43':'#355163')
 }
 function a(x1,y1,w,h,c){fill(g,x+x1*k,y+y1*k,w*k,h*k,c)}
 a(-18,-20,37,12,'#824336');a(-18,-22,39,4,'#412844');a(-14,-17,29,7,'#152438');a(-14,-16,3,6,'#f6a151');
 for(let j=0;j<62*k;j++){
  const t=j/k,u=6.7+t*.093,Y=y-81*k+j,red=t>20&&t<36;
  fill(g,x-u*k,Y,2*u*k,1,red?'#b54133':'#eed6ac');
  fill(g,x-u*k,Y,3*k,1,red?'#ff8344':'#fff7be');fill(g,x+u*k*.18,Y,u*k*.82,1,red?'#632b37':'#866070');
  fill(g,x+(u-2)*k,Y,2*k,1,'#3a2a43')
 }
 for(let i of [-72,-54,-34])a(-3,i,2,5,'#1d2838');
 a(-10,-83,20,4,'#121c32');a(-7,-94,14,11,'#322e41');a(-5,-92,9,7,'#ffd470');
 a(-8,-96,16,3,'#11213a');a(-4,-99,9,3,'#2b2736');a(0,-108,1,10,'#172031');a(-1,-110,3,3,'#ff6929');
 for(let xx=-10;xx<12;xx+=5)a(xx,-88,1,6,'#221f2b');a(-11,-88,22,1,'#251e2b');
 glow(g,x,y-k*89,k*18,'#fc9639c0');a(-4,-91,6,4,'#fff9d4')
}
function distant(){
 sky=[];
 for(let i=0;i<3;i++){
  const c=sheet(W*1.8,H),g=pen(c),w=c.width;
  drawSky(g,w,H,round(H*(portrait?.392:.424)),W*(i===0?.72:i===1?.91:1.045),i);
  if(i===0)beacon(g,W*.591,H*(portrait?.42:.467),H*.00149);
  sky.push(c)
 }
}
function horizon(g,s,part=s.lap){
 const c=sky[part],drift=unit(.49+.31*sin(.004*s.z)+.09*sin(.012*s.z));
 g.drawImage(c,-round((c.width-W)*drift),0);
}
function coverArt(){
 let c=sheet(W,H),g=pen(c),r=randomSequence(512);
 const h=round(H*(portrait?.544:.49)),x=W*(portrait?.505:.682);
 drawSky(g,W,H,h,x,0,true);
 const bX=W*(portrait?.76:.87),bY=h+.04*H;
 beacon(g,bX,bY,min(H/326,W/258)*.88);
 // Terraced headland and the service road.
 polygon(g,'#192a3e',0,H,0,h-18,W*.17,h-5,W*.29,h+8,W*.42,h+9,W*.6,h+23,W*.77,h+34,W,h+35,W,H);
 for(let i=0;i<170;i++){
  let v=r(),z=r()*W;
  if(z<W*.28||z>W*.76){
   let yy=h+H*(z<W*.28?.055:.128)+v*H*.09;
   oval(g,z,yy,3+r()*16,1+r()*4,['#173745','#1d514d','#294b44','#525641','#786746'][i%5])
  }
 }
 const top=h+H*.045,l=W*(portrait?.32:.46);
 polygon(g,'#1a2236',0,H,l-W*.09,top,l+W*.03,top,W,h+H*.21,W,H);
 polygon(g,'#54435a',0,H,l-W*.035,top,l+W*.018,top,W,h+H*.24,W,H);
 polygon(g,'#75626b',l,top,l+9,top,W,h+H*.249,W,h+H*.31);
 for(let i=0;i<900;i++){
  const y=r()*(H-top),a=l+r()*y*3.6-y;
  fill(g,a,top+y,r()*12+1,1,r()>.4?'#0e14243a':'#ffa56530')
 }
 line(g,l+6,top,W,h+.248*H,'#ffc57b',2);
 polygon(g,'#ffb459',l-3,top,l+1,top,W*.69,H,W*.65,H);
 for(let i=0;i<7;i++){
  const p=(i/6)**1.8,X=l+(W-l)*p,y=top+p*H*.175,h1=H*(.017+p*.063);
  fill(g,X,y-h1,2+3*p,h1,'#14223b');
  if(i<6){
   let p2=((i+1)/6)**1.8;line(g,X,y-h1,l+(W-l)*p2,top+p2*H*.175-H*(.017+p2*.063),'#243248',2)
  }
 }
 // Palm fronds frame rather than conceal the car.
 palm(W*.03,h+H*.128,(portrait?.00174:.0026)*H,-1,g,1);
 if(!portrait)palm(W*.985,h+H*.195,H*.0046,1,g,1);
 for(let i=0;i<3;i++){
  let x=W*.13+i*W*.061,y=h+i*3;
  palm(x,y+22,(.0008+i*.00022)*H,i%2?1:-1,g,1)
 }
 stamp(g,sprites.rival,l-1,top+10,max(14,W*.065));
 const dark=g.createLinearGradient(0,0,portrait?0:W*.69,portrait?H*.47:0);
 dark.addColorStop(0,'#04122bdc');dark.addColorStop(.6,'#07163587');dark.addColorStop(1,'#04112300');
 fill(g,0,0,W,H,dark);
 fill(g,0,H*.73,W,H*.28,grad(g,H*.73,H*.27,['#03102300','#030e22d9']));
 return c
}
function drawCover(t){
 g4.drawImage(coverScene,0,0);
 const x=W*(portrait?.76:.87),y=H*(portrait?.544:.49)+H*.04-min(H/326,W/258)*.88*89;
 glow(g4,x,y,6+4*sin(t*2),'#fff7aea6');
 const w=min(portrait?W*.91:W*.51,portrait?H*.55:H*1.04),mx=portrait?.516*W:.712*W,by=H*(portrait?.787:.866);
 stamp(g4,sprites.hero,mx,by,w);
 // Exhaust heat and a tiny shimmer on the rear screen.
 let r=randomSequence(21);
 for(let i=0;i<12;i++){
  let v=(t*.74+r())%1;
  g4.globalAlpha=(1-v)*.14;oval(g4,mx+w*(.384+v*.098),by-w*(.049+r()*.019+v*.026),1+v*4,1+v*1.4,'#ffead2')
 }
 g4.globalAlpha=1
}
