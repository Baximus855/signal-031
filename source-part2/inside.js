function beam(x,y,w,h){
 box(x,y,w,h,'#120f18');box(x+1,y+1,w-2,h-2,'#372328');
 if(w>h){box(x,y,w,2,'#895538');box(x,y+3,w,1,'#56332b')}
 else{box(x+1,y,2,h,'#764131');box(x+5,y,1,h,'#562c26')}
 for(let j=0;j<w*h/30;j++)box(x+ri(w-2),y+ri(h-2),2,1,pick(['#0c111a','#b2704388']))
}
function pipe(x,y,w,h){
 box(x,y,w,h,'#281c20');box(x+1,y+1,w-2,h-2,'#8c5336');
 if(w>h){box(x+2,y+1,w-3,1,'#edab5b');box(x+2,y+3,w-3,1,'#533636')}
 else{box(x+1,y,1,h,'#ec9554');box(x+3,y,1,h,'#5b3935')}
}
function shelf(x,y,w,h){
 box(x,y,w,h,'#1b161f');
 for(let k=0;k<3;k++){
  const base=y+Math.floor((k+1)*h/3);
  for(let j=4;j<w-6;){
   const hh=7+ri(10),ww=2+ri(5), col=pick(['#c47640','#7a342c','#304b4c','#ad884f','#4f2d31']);
   box(x+j,base-hh,ww,hh,col);box(x+j+1,base-hh,1,hh,'#e5b36a50');
   box(x+j,base-hh+3,ww,1,'#e7b87399');j+=ww+1
  }
  beam(x,base-2,w,4)
 }
 beam(x,y,4,h);beam(x+w-5,y,5,h);beam(x-3,y-3,w+6,5)
}
function table(x,y,w){
 for(let k=0;k<2;k++)beam(x+4+k*(w-12),y,6,F-y);
 beam(x,y,w,6);box(x+3,y+5,w-6,4,'#372328');box(x+2,y+1,w-4,1,'#e9a651');
}
function ray(x,y,w,h,dx,c){
 for(let i=0;i<h;i++)box(x+i*dx/h,y+i,w+.21*i,1,c);
}
function windowAt(x,y,w,h){
 const r=Math.floor(w/2),top=y+r;
 for(let i=0;i<h;i++){
  const half=i<r?round(Math.sqrt(Math.max(0,r*r-(i-r)*(i-r)))):r;
  box(x-half-6,y+i,2*half+13,1,'#100f1a');box(x-half-3,y+i,2*half+7,1,'#5e3b2c');
  box(x-half,y+i,2*half+1,1,i<h-17?tint('#246675','#ffc579',i/(h-17)):'#2f6571');
  if(i>h-18){box(x-half+ri(12),y+i,ri(9),1,'#96beaa');box(x+ri(7),y+i,ri(8),1,'#edc587')}
 }
 for(let k=-1;k<=1;k++)box(x+k*round(r*.59)-1,y+(k===0?0:4),3,h-(k===0?0:4),'#31282a');
 for(let i=1;i<=3;i++)box(x-r,y+i*round(h/4),w,3,'#352326');
 beam(x-r-7,y+h,w+15,6)
}
function printMap(x,y){
 box(x-4,y-4,51,40,'#281d20');box(x-2,y-2,47,35,'#97663d');box(x,y,43,31,'#e7b473');
 for(let j=0;j<29;j++){
  const a=round(12+4*cos(j*.61)+j*.22);box(x+1,y+j+1,a,1,'#b18c58');dot(x+a,y+j,'#493438')
 }
 for(let j=0;j<13;j++)dot(x+10+j*2,y+15+sin(j*.4)*7,'#9c3823');
 line(x+33,y+6,x+37,y+10,'#9c321c');line(x+37,y+6,x+33,y+10,'#9c321c');
 box(x+26,y+24,13,1,'#796142');box(x+28,y+27,11,1,'#796142')
}
function lampSprite(x,y){
 disc(x,y-15,3,'#1a171b');disc(x,y-15,2,'#986438');
 box(x-4,y-13,9,3,'#472820');box(x-3,y-13,6,1,'#fdbc5c');
 box(x-5,y-11,11,9,'#4d2e20');box(x-3,y-10,7,7,'#ff9a26');box(x-2,y-9,4,6,'#fff3a3');
 box(x-5,y-3,11,3,'#794027');box(x-4,y-3,9,1,'#fab84a');box(x-6,y-1,13,1,'#342028')
}
function wheel(x,y,r,theta=0){
 for(let i=0;i<4;i++){
  const a=i*PI/4+theta;line(x+r*cos(a),y+r*sin(a),x-r*cos(a),y-r*sin(a),'#7f4c30',2)
 }
 for(let k=0;k<6.29;k+=.04){
  box(x+r*cos(k),y+r*sin(k),3,3,'#3a2221');dot(x+r*cos(k)+1,y+r*sin(k),sin(k)<0?'#ffd176':'#9b6335')
 }
 disc(x+1,y,4,'#ad6140');disc(x,y,2,'#ffcd72')
}
function roomStatic(){
 bands([[0,'#111520'],[101,'#523533'],[171,'#1c2127'],[216,'#07141d']]);
 for(let y=0;y<171;y+=8){
  for(let x=-ri(16);x<W;){
   const w=15+ri(16);
   const c=pick(['#663931','#463235','#624037','#7b4936','#553232','#322935']);
   box(x,y,w-1,7,c);box(x+1,y,w-2,1,'#a26f4355');box(x,y+6,w,1,'#0b1920a6');
   for(let j=0;j<5;j++)box(x+ri(w),y+ri(7),ri(4),1,'#18142755');
   x+=w
  }
 }
 for(let i=0;i<600;i++)box(ri(W),ri(170),2+ri(5),ri(3),'#b6865033')
 box(0,0,W,55,'#071521ab');box(0,52,W,113,'#14233038');
 for(let p of [36,134,249,365,463,594]){
  beam(p,0,11,172);line(p+5,65,p+44,26,'#120f18',8);
  line(p+7,64,p+44,27,'#62372a',4);
  line(p,66,p-38,28,'#18131b',6);
  for(let y of [48,119,160]){box(p-1,y,13,5,'#17232b');dot(p+1,y+1,'#b49256');dot(p+9,y+1,'#b49256')}
 }
 beam(0,24,W,13);beam(0,9,W,5);
 for(let i=0;i<5;i++){sag(i*114+40,37,i*114+157,37,12+ri(13),'#17141b')}
 for(let x of [189,407])windowAt(x,50,54,62);
 windowAt(80,56,48,112);box(55,113,51,58,'#392627');
 for(let i=0;i<8;i++)beam(55+i*6,113,6,58)
 beam(53,112,55,7);beam(53,155,55,6);disc(95,139,3,'#ffc275');
 box(70,115,20,6,'#101b23');box(76,117,4,1,'#f6b257');
 ray(162,73,25,97,51,'#ffbe5526');ray(174,79,32,91,58,'#ffe88c13');ray(381,79,35,91,34,'#fff1ac16');
 glow(181,99,69,'#f67a2b',.29);glow(404,95,68,'#fc8a3c',.25);
 shelf(0,80,35,68);shelf(218,74,31,67);printMap(284,69);
 // Brass pendulum clock and a rack of maritime charts.
 disc(344,74,12,'#231520');disc(344,74,10,'#b76e39');disc(344,74,8,'#f4c47f');line(344,74,340,71,'#502c24');line(344,74,350,76,'#502c24');
 box(338,86,13,27,'#3c2221');box(340,86,9,25,'#1d1e22');
 table(150,147,77);table(274,147,76);
 barrel(125,154);crate(202,158,12);crate(215,154,16);
 box(162,131,9,16,'#142f32');box(164,127,5,8,'#395359');box(165,126,3,2,'#d1a363');box(164,134,2,6,'#72a485');
 for(let i=0;i<3;i++){box(207-i*3,144-i*3,14,3,['#954536','#e0aa68','#496457'][i])}
 for(let i=0;i<4;i++){box(280,143-i*3,15,3,i%2?'#b96536':'#dcb071')}
 box(299,144,25,3,'#693226');slope([300,308],[297,310],138,7,'#f4cc85');slope([312,320],[311,323],138,7,'#ffdda3');box(310,140,1,6,'#9e5931');
 line(327,143,334,130,'#c7bc8d');box(324,142,7,5,'#15191a');
 for(let x of [122,312,475,570]){
  const y=x===312?48:65;
  box(x,32,1,y-32,'#120e14');disc(x,y+5,4,'#ffbb49');slope([x-4,x+4],[x-10,x+10],y-2,6,'#0d2125');box(x-10,y+4,21,1,'#dd8046');
  ray(x-6,y+8,15,112,-10,'#ffbf410f');glow(x,y+9,45,'#ff8025',.5);glow(x,y+8,11,'#ffba40',.77);
 }
 // Two measuring cylinders at the service hatch.
 for(let i=0;i<2;i++){
  const x=496+i*30,h=i===0?58:35;
  pipe(x+5,19,6,119);box(x-2,146-h,24,h,'#112832');box(x+1,146-h,20,h,'#235963');
  for(let j=0;j<2;j++){pipe(x+j*19-2,144-h,4,h+2);pipe(x-4,145-j*h,28,6)}
  box(x+4,153,9,18,'#161c20')
 }
 pipe(480,47,120,6);pipe(565,20,7,149);wheel(568,118,13);glow(566,115,55,'#ed761e',.2);
 for(let x of [387,447]){box(x,20,2,145,'#221b20');for(let y=29;y<164;y+=7)box(x-1,y,4,4,'#856443')}
 for(let x=0;x<W;x+=27){
  beam(x,171,27,7);box(x+2,171,23,1,'#c1844e');box(x+2,175,18,1,'#533229')
 }
 beam(0,178,W,12);
 box(0,188,W,28,'#0a1520');
 for(let x=0;x<W;x+=84){beam(x,179,13,38);beam(x+4,178,54,7);line(x+8,211,x+51,184,'#12171c',6)}
 box(380,166,73,6,'#0e161e');box(381,166,70,2,'#ab7845')
}
function keeper(t){
 art('workroom',roomStatic);
 const a=sin(t*3.25)*.32;line(344,87,344+sin(a)*14,87+cos(a)*14,'#c69152');disc(344+sin(a)*14,87+cos(a)*14,3,'#e0a457');
 if(!S.lamp){lampSprite(188,147);glow(188,139,26,'#ff951c',.75+.12*cos(7*t))}
 for(let i=0;i<2;i++){
  const x=499+i*30,n=S.tanks[i];
  if(n){box(x,145-n*11,14,n*11,'#2da7a0');box(x,145-n*11,14,2,'#80ead6')}
  box(x,148-tubes[i]*11,1,tubes[i]*11-5,'#b6ddb4');
  for(let k=0;k<tubes[i];k++)box(x+11,144-11*k,3,1,'#f4d6a0')
 }
 if(S.hatch){
  box(389,167,55,49,'#06121b');
  for(let i=0;i<5;i++)box(405,175+i*10,23,3,'#4f7a74');
  box(403,169,3,47,'#987651');box(427,169,3,47,'#987651');
  glow(416,204,54,'#11b4ba',.5);
  for(let x of [382,442]){beam(x,146,9,24);pipe(x-1,143,11,4)}
 }else{
  box(397,164,37,3,'#99633b');box(400,163,30,1,'#edb052');box(411,160,8,3,'#edb052')
 }
 seed=121;for(let i=0;i<155;i++){let x=ri(W)+sin(t*.7+i)*7,y=20+(ri(147)+t*(2+i%5))%147;dot(x,y,i%3?'#ffca6b46':'#fff2888a')}
 box(0,192,W,24,'#040d1666')
}
function shard(x,y,r,h,dir,c1,c2,c3){
 for(let j=0;j<h;j++){
  const taper=Math.max(0,1-j/h);
  let xx=round(r*taper*(1+.2*sin(j*.45)));
  box(x-xx,y+dir*j,xx*2+1,1,c1);box(x-xx,y+dir*j,xx*.66,1,c2);
  if(j<h*.8)box(x-xx+2,y+dir*j,1,1,c3)
 }
}
function distantCave(){
 bands([[0,'#061321'],[84,'#11616b'],[145,'#2d9390'],[174,'#0f545e'],[216,'#061622']]);
 for(let k=0;k<3;k++){
  for(let x=0;x<W;){
   const w=10+ri(56),h=50+ri(71)+12*k;
   const cols=['#12626a','#0d424f','#103340'];
   shard(x,158,w,h,-1,cols[k],'#1b5961','#226768');x+=w+ri(35)
  }
 }
 for(let x=0;x<W;x+=28+ri(73)){
  const y=ri(61),r=9+ri(30);
  shard(x,-1,r,57+y,1,'#0a2938','#0e404c','#0b3849')
 }
 glow(280,128,124,'#118881',.6);glow(505,105,96,'#175f73',.54);
 for(let x of [145,280,295,462,604]){
  let w=10+ri(19);
  box(x,0,w,162,'#50ddc328');box(x,0,3,161,'#59daca49');
  for(let i=0;i<14;i++)box(x+ri(w),ri(25),1,140,'#97fcce17');
  glow(x,149,43,'#37b4a1',.26);
 }
 for(let i=0;i<670;i++)box(ri(W),151+ri(40),1+ri(14),1,pick(['#b6e8c077','#05212b44','#28717766']));
}
function caveRock(){
 for(let k=0;k<2;k++){
  for(let x=0;x<W;x++){
   let y=round(26+6*sin(.03*x)+8*cos(.082*x)+3*cos(.18*x)+ri(4)-k*14);
   box(x,0,1,y,k?'#061321':'#0c2736');
  }
  for(let x=0;x<W;x+=6+ri(19)){
   let size=10+ri(54);
   if(k===0)shard(x,6,6+ri(8),size,1,'#0a2332','#163d49','#24545a');
   else shard(x,0,3+ri(13),size*.63,1,'#07151f','#0c2230','#142d39');
  }
 }
 for(let i=0;i<170;i++){
  let x=ri(W),y=ri(17)+163;
  rock(x,y,9+ri(25),ri(12)+8,['#347d76','#17515c','#0c303d'])
 }
 for(let i=0;i<330;i++){
  const x=ri(W),y=171+ri(45);
  rock(x,y,9+ri(20),ri(16)+11,y<182?['#346865','#153844','#0a2231']:['#132c3c','#0d2030','#071521'])
 }
 for(let x of [8,33,139,171,184,221,295,321,376,460,502,551,585,618]){
  const r=6+ri(14);
  shard(x,166,r,17+ri(52),-1,'#061d29','#134154','#1f6165');
  for(let j=0;j<4;j++){
   const n=x+ri(29)-15;
   shard(n,170,ri(4)+2,8+ri(20),-1,'#13838b','#37b5a4','#9aedd2')
  }
 }
 for(let i=0;i<165;i++){let x=ri(W);dot(x,162+ri(12),'#9adb9f')}
 // Rope ladder and the surveyor’s mark.
 for(let x of [65,86]){box(x,0,2,171,'#48352a');box(x,0,1,171,'#f5bd78')}
 for(let i=0;i<18;i++)beam(64,i*10,25,4)
 glow(75,34,81,'#cc7533',.41);
 slope([181,214],[164,234],75,95,'#0b202e');slope([184,209],[173,220],78,92,'#254854');
 slope([179,185],[166,175],83,87,'#1b6464');box(181,101,35,56,'#213c47');
 for(let j=0;j<8;j++)box(184+ri(18),106+ri(46),ri(10),2,'#142e37');
 chain([[185,142],[190,142],[190,132],[203,132],[203,147],[213,147]],'#ecc887');
 for(let x of [189,197,205]){line(x,119,x+3,124,'#c6dcd3');line(x+3,124,x+6,119,'#c6dcd3')}
 // Lamp stand and articulated polished mirrors.
 box(327,162,46,8,'#132432');box(330,158,40,5,'#b27545');box(337,146,26,13,'#483733');
 box(332,144,36,4,'#815035');box(334,144,33,1,'#f6c26c');
 wheel(349,132,17);disc(350,133,13,'#133e4b');disc(350,133,11,'#2e6971');disc(350,133,7,'#0b2432');
 for(let i=0;i<3;i++){line(342+i*5,123,337+i*6,131,'#a2e6c8')}
 for(let x of [455,576])shard(x,0,25,124,1,'#09202f','#153540','#13525b');
 // Buried doorway.
 for(let y=0;y<108;y++){
  const r=19+round(Math.min(20,y/3)+cos(y*.21)*2+ri(3));
  box(532-r,63+y,r*2,1,'#071c2b');box(535-r,63+y,7,1,'#17545a')
 }
 for(let i=0;i<42;i++)box(505+ri(48),89+ri(78),3+ri(11),1,'#103041');
 line(532,79,532,170,'#31515a');box(528,128,9,9,'#996439');box(531,130,3,5,'#facb70')
}
function cavern(t){
 art('distantCave',distantCave,(cam-(W-view)*.5)*.34);
 seed=111;
 for(let i=0;i<105;i++){
  let x=pick([145,280,295,462,604])+ri(12)+(cam-(W-view)*.5)*.34,y=(ri(152)+t*(35+ri(27)))%152;
  box(x,y,1,ri(13)+1,'#c5ffd328')
 }
 art('caveRock',caveRock);
 if(S.lit){
  for(let x=350;x<535;x++){const y=133+sin(x*.25+t*2);box(x,y,1,1,'#ffeba6')}
  glow(350,133,50,'#ffaf4c',.82);glow(531,134,65,'#ffc977',.51);
  box(512,96,43,63,'#181919');box(514,99,39,56,'#855034');box(516,101,35,52,'#272628');
  box(519,105,29,23,'#5c7862');box(521,107,25,19,'#082528');
  for(let j=0;j<5;j++)box(523,109+j*3,7+ri(13),1,'#8ed097');
  box(518,132,31,6,'#9c7551');for(let i=0;i<9;i++)box(520+3*i,133,2,3,'#39292b');
  glow(533,119,34,'#66dc8e',.44);
 }
 for(let i=0;i<64;i++){
  const x=ri(W)+sin(t*.52+i)*10,y=47+((ri(108)+sin(t+i)*6+112)%109);
  if(cos(i+t*1.2)>-.4){dot(x,y,'#c2fdb1');glow(x,y,4,'#72cc87',.38)}
 }
 for(let i=0;i<9;i++){
  const u=(t*.61+i*.21)%1,x=33+i*69;
  if(u<.78)line(x,20+235*u*u,x,22+235*u*u,'#82ddd0');
  else{const w=(u-.78)*41;line(x-w,169,x+w,169,'#91d5ac88')}
 }
 const shade=g.createRadialGradient(walker,146,10,walker,146,Math.max(142,view*.73));
 shade.addColorStop(0,'#03091305');shade.addColorStop(.58,'#03091431');shade.addColorStop(1,'#030912b0');g.fillStyle=shade;g.fillRect(cam,0,view,H)
}
