function extras(){
 texture('!',(g,r)=>{panelWall(g,r);rim(g,9,8,110,111,'#223138');band(g,10,11,108,9);
 words(g,'NO ENTRY',64,58,20,'#fa9968','Pixel','center');words(g,'SEALED',64,80,13,'#a7babc','Pixel','center');band(g,10,102,108,9)});
 for(const key of ['A','B','a','b']){
  const lit=key===key.toLowerCase(),col=lit?'#78ffcd':'#ffb253';
  texture(key,(g,r)=>{
   panelWall(g,r);rim(g,3,3,122,123,'#132638','#90a093');
   for(let x of [7,114]){box(g,x,10,5,104,col);box(g,x+1,11,2,102,'#ffffd9')}
   rim(g,18,8,92,70,'#0b171b','#546e75');band(g,21,12,84,7);
   words(g,key.toUpperCase(),64,65,50,col,'Tall','center');
   for(let i=0;i<19;i++){let h=3+floor(14*abs(sin(i*1.6)*cos(i*.28)));box(g,27+i*4,87-h/2,2,h,col)}
   words(g,lit?'ON AIR':'CALL',64,114,17,col,'Pixel','center')
  })
 }
 texture('G',(g,r)=>{
  panelWall(g,r);rim(g,5,0,118,128,'#132d38');for(let y=3;y<127;y+=14)rim(g,9,y,110,14,'#405962');
  for(let x of [10,111])box(g,x,11,6,108,'#fb8748');
  rim(g,16,31,94,65,'#0a242d');words(g,'UPLINK',64,59,20,'#ffb472','Pixel','center');words(g,'04',64,85,22,'#adffef','Pixel','center');band(g,18,101,90,8)
 });
 texture('?',(g,r)=>{
  panelWall(g,r);rim(g,9,9,110,110,'#081a20');words(g,'> LOOK',64,69,20,'#9fffe0','Pixel','center');
  for(let i=0;i<12;i++)box(g,23+i*7,97,3,7,'#a46536')
 });
 texture('H',(g,r)=>{
  box(g,0,0,128,128,'#0a1724');rim(g,0,77,128,12,'#502d2b','#dd7650');band(g,0,80,128,6);
  for(let x of [2,63,124])rim(g,x,88,5,36,'#394354','#89959b','#0a1422',1);
  rim(g,0,102,128,5,'#354353','#636171','#080f20',1);rim(g,0,117,128,11,'#29404b')
 });
 art.lamp=paper(40,62);{
  const g=pen(art.lamp);
  for(let a=0;a<3.14;a+=.05)box(g,19+11*cos(a),14-12*sin(a),2,2,'#f6b24a');
  rim(g,8,13,24,7,'#c8803b','#ffd471');rim(g,5,50,30,10,'#cd7830','#ffcd56');rim(g,10,21,20,28,'#ffba56','#ffe490');
  disc(g,20,37,6,'#ffffc5');for(let x of [6,32])box(g,x,22,3,29,'#c0833c');
  glow(g,20,33,23,'#ffcc6799')
 }
 // A rotating weather station with an armoured iris.
 for(const variant of ['lid','eye']){
  const g=pen(art[variant]=paper(128,84)),open=variant==='eye',col=open?'#ff844d':'#63f5ef';
  for(let i=0;i<2;i++){
   g.save();if(i){g.translate(128,0);g.scale(-1,1)}
   poly(g,'#0c1321',2,9,11,2,49,17,59,42,21,57,8,77,0,74,6,35);
   poly(g,'#4a6775',4,9,11,5,45,18,47,25,7,19);line(g,9,5,42,17,'#ebc585',2);
   rim(g,6,24,26,25,'#334452');band(g,8,25,20,6);box(g,11,34,16,7,'#10132a');
   for(let j=0;j<3;j++)box(g,13+j*5,35,3,5,col);
   line(g,13,51,5,72,'#b16446',4);box(g,3,70,5,5,col);g.restore()
  }
  for(let [r,c] of [[38,'#050e1a'],[35,'#738796'],[32,'#293240'],[29,'#0d111d'],[25,col],[21,'#461e2d'],[15,'#ff5729'],[10,'#ffa84e'],[6,'#ffffcd']])disc(g,64,41,r,c);
  for(let d=0;d<12;d++)disc(g,round(64+31*cos(d*TAU/12)),round(41+31*sin(d*TAU/12)),2,'#131d2a');
  if(!open){
   for(let y=-24;y<=24;y+=4){let w=round(Math.sqrt(625-y*y));box(g,64-w,40+y,2*w,4,'#244452');box(g,64-w,40+y,2*w,1,'#598697')}
   box(g,44,36,40,10,'#081722');box(g,49,40,30,2,col)
  }
 }
 art.flare=paper(36);{let g=pen(art.flare);glow(g,18,18,18,'#ffd266');disc(g,18,18,5,'#fffdd9')}
 art.portrait=paper(98,94);{
  const g=pen(art.portrait);
  poly(g,'#140f1c',0,94,6,75,28,63,19,40,24,13,37,2,60,1,77,21,78,53,69,65,92,77,98,94);
  poly(g,'#aa4626',4,93,9,77,28,65,22,41,26,16,41,5,59,4,74,23,75,52,65,67,90,79,94,93);
  poly(g,'#f2813b',6,90,10,76,30,63,23,44,26,19,41,6,56,5,38,16,29,47,38,66,23,74,15,90);
  line(g,26,22,42,6,'#ffdb89',3);line(g,11,76,30,66,'#ffce7f',2);
  poly(g,'#131a26',29,54,31,26,46,15,61,19,70,33,66,62,51,75,38,67);
  poly(g,'#603633',31,48,34,33,43,28,54,30,50,50,57,55,48,66,41,65);
  poly(g,'#da8752',34,47,35,34,42,33,41,45,46,55,42,58,37,54);
  box(g,34,38,30,7,'#191a25');box(g,37,41,6,2,'#fed38d');box(g,53,41,6,2,'#e99861');
  line(g,45,47,41,54,'#f2b767',2);box(g,42,59,12,2,'#221823');box(g,45,61,6,1,'#eb9960');
  poly(g,'#192332',16,94,27,69,52,82,68,70,86,93);line(g,27,70,50,82,'#ef9e4d',2);
  box(g,51,81,23,12,'#0d1b27');words(g,'031',62,90,9,'#ffcf78','Pixel','center')
 }
}
// The storm deck wraps all the way round, so the lighthouse stays put when you turn.
function panorama(){
 const w=2048,h=384,c=paper(w,h),g=pen(c),r=rng(415);
 box(g,0,0,w,h,grad(g,0,231,['#071326','#122239','#293c56','#704153','#f67f48','#ffc571']));
 for(let k=0;k<4;k++)for(let i=0;i<48;i++){
  let bx=r()*w,by=70+k*32+r()*23;
  for(let j=0;j<28;j++){
   let x=bx+r()*145,y=by-r()*26*sin((x-bx)*.021);
   for(let dx of [0,-w])box(g,x+dx,y,12+r()*60,2+r()*6,['#13213794','#1b253d90','#3a304990','#6a334898'][k])
  }
 }
 glow(g,1102,213,98,'#ff9e42cc');disc(g,1102,211,18,'#ffe2a0');
 for(let i=0;i<106;i++)box(g,900+r()*370,188+r()*43,6+r()*45,1,'#d1643d80');
 box(g,0,230,w,h-230,grad(g,230,154,['#4a4854','#122d3b','#091b2b','#06141c']));
 for(let i=0;i<4900;i++){
  let x=r()*w,y=r()*145;
  let gold=abs(x-1100)<r()*112;
  box(g,x,230+y,1+r()*15,1,gold?'#ff975297':'#53b4c44d')
 }
 for(let layer=0;layer<2;layer++)for(let x=0;x<w;){
  let ht=(12+r()**3*40)*(layer?.78:1),bw=4+r()*18;
  if(abs(x-1044)>171||r()<.15){
   box(g,x,230-ht,bw,ht+2,layer?'#152738':'#4e3f53');
   for(let u=2;u<bw-2;u+=4)for(let j=3;j<ht;j+=4)if(r()>.53)box(g,x+u,230-ht+j,2,1,r()>.53?'#e8924d':'#68a6a6')
  }
  x+=bw+r()*5
 }
 for(let x of [336,681,1172,1188,1278,1442,1783]){
  box(g,x,158,4,74,'#132436');line(g,x-14,181,x+49,153,'#131f2e',3);
  line(g,x+40,158,x+40,186,'#252033');line(g,x,160,x+31,162,'#142231',2);box(g,x,155,3,2,'#ff7456')
 }
 const x=943;
 for(let i=0;i<27;i++){let a=(r()-.5)*113;disc(g,round(x+a),228,round(17-abs(a)*.26),'#101f2a')}
 for(let y=0;y<67;y++){
  let dx=6+y*.082;
  box(g,x-dx,148+y,dx*2,1,y>23&&y<38?'#892e22':'#58474d');box(g,x+dx-4,148+y,4,1,y>23&&y<38?'#de6436':'#fec478');
  box(g,x-dx,148+y,4,1,'#242636')
 }
 box(g,x-10,144,20,5,'#152335');box(g,x-7,134,14,10,'#292231');
 box(g,x-3,135,8,8,'#ffea8e');poly(g,'#14202e',x-10,135,x,125,x+10,135);
 box(g,x-1,121,2,6,'#201a29');box(g,x-1,119,2,2,'#fb8122');glow(g,x,139,34,'#ffb755cc');box(g,x,137,3,5,'#fffdd8');
 const data=g.getImageData(0,0,w,h);art.sky=new Uint32Array(data.data.buffer)
}
