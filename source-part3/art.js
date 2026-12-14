let art={},textures={},imageData,buffer,depth,projection;
const N=128,indigo='#0b121d',steel='#48626a',amber='#f59546';
function texture(id,paint){
 const c=paper(N),g=pen(c),r=rng(445+id.charCodeAt(0)*7);
 paint(g,r);const d=g.getImageData(0,0,N,N),p=d.data;
 for(let k=0;k<p.length;k+=4){let a=(r()-.5)*13;for(let j=0;j<3;j++)p[k+j]+=a}
 textures[id]=new Uint32Array(d.data.buffer);
}
function rim(g,x,y,w,h,inside,edge='#5b7578',shadow='#101923',a=2){
 box(g,x,y,w,h,shadow);box(g,x,y,w-a,h-a,edge);box(g,x+a,y+a,w-2*a,h-2*a,inside)
}
function bolt(g,x,y){box(g,x,y,3,4,'#15232b');box(g,x,y,2,2,'#91a3a0')}
function band(g,x,y,w,h){
 box(g,x,y,w,h,'#151e22');
 for(let i=0;i<h;i++)for(let j=0;j<w;j++)if((i+j)%18<9)box(g,x+j,y+i,1,1,'#dd8b40')
}
function panelWall(g,r){
 box(g,0,0,128,128,'#0e1c26');
 for(let i=0;i<2;i++){
  let x=i*64;
  rim(g,x+1,1,63,126,'#384d55','#688084');
  rim(g,x+5,14,54,92,'#334c58','#182e39','#5b686c',2);
  for(let k=0;k<120;k++)box(g,x+6+r()*48,16+r()*86,1+r()*3,1+r()*5,r()>.5?'#a4c7bf14':'#080d2029');
  for(let y of [6,112])for(let u of [6,53])bolt(g,x+u,y);
  for(let z=0;z<6;z++)box(g,x+9,25+3*z,22,2,'#142632')
 }
 box(g,0,78,128,8,'#9b4d2c');box(g,0,78,128,2,'#da8a53');
 for(let j=0;j<2;j++){let v=j?119:6;box(g,0,v,128,8,'#192732');box(g,0,v,128,2,'#61777a')}
}
function artInit(){
 runner=Array.from({length:4},(_,i)=>human(i));
 texture('#',panelWall);
 texture('~',(g,r)=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=i*32,y=j*32;rim(g,x,y,32,32,(i+j)%2?'#405058':'#384850','#4d6064','#1b2e36',1);
   for(let z=0;z<60;z++)box(g,x+2+r()*27,y+2+r()*27,1+r()*2,1,'#07142125')
  }
  for(let n of [3,121])for(let j=0;j<4;j++)bolt(g,n,6+32*j);
  for(let x=47;x<87;x+=7)for(let y=1;y<127;y+=4)box(g,x,y,5,2,'#1b262e');
  box(g,42,0,2,128,'#718789');box(g,88,0,2,128,'#718789')
 });
 texture('_',(g,r)=>{
  for(let y=0;y<128;y+=32){rim(g,0,y,128,32,'#1a2b35','#32474c','#091623');for(let x=3;x<128;x+=7)box(g,x,y+5,3,23,'#10232f')}
  for(let y of [8,94]){rim(g,36,y,56,21,'#0f1e26');for(let x=42;x<84;x+=6)box(g,x,y+5,2,11,'#5a8581')}
 });
 texture('L',(g,r)=>{
  panelWall(g,r);rim(g,7,14,114,93,'#152931');
  for(let x=10;x<120;x+=18){rim(g,x,16,14,90,'#203039');for(let y=21;y<103;y+=8)box(g,x+3,y,8,3,'#101c26')}
  for(let y of [20,91]){rim(g,4,y-5,119,17,'#21373d');box(g,10,y,108,6,'#71edd6');box(g,14,y+1,100,3,'#edfff1')}
  rim(g,10,42,109,37,'#07282b','#37595b');words(g,'EAST',48,69,24,'#9fffe0','Pixel','center');
  poly(g,'#f6a046',81,57,98,57,98,49,111,60,98,72,98,64,81,64);
 });
 const arrow=textures.left=textures.L.slice();
 for(let y=44;y<77;y++)for(let x=80;x<=112;x++)arrow[y*128+x]=textures.L[y*128+192-x];
 texture('P',(g,r)=>{
  panelWall(g,r);box(g,5,7,118,113,'#101d27');
  for(let x of [8,31,59,85,104]){
   let w=x===31?20:14;box(g,x,7,w,115,grad(g,0,128,['#543e32','#aa6241','#7b4837']));
   box(g,x,7,4,115,'#cf8256');box(g,x+6,7,3,115,'#7b4836');box(g,x+w-3,7,3,115,'#46272a');
   for(let y of [24,94]){rim(g,x-2,y,w+4,8,'#674942');bolt(g,x,y+3)}
  }
  rim(g,46,47,46,29,'#253234');words(g,'031',69,68,17,'#ffac55','Pixel','center');
 });
 texture('B',(g,r)=>{
  panelWall(g,r);rim(g,8,12,112,96,'#1e3438');
  box(g,12,15,104,31,'#db6327');words(g,'DANGER',64,39,20,'#121e23','Pixel','center');
  words(g,'LIVE',64,70,22,'#ffcf81','Pixel','center');words(g,'RELAY',64,90,18,'#e2bd85','Pixel','center');
  band(g,10,99,108,7)
 });
 texture('R',(g,r)=>{
  box(g,0,0,128,128,'#101e27');for(let y=1;y<128;y+=21){
   rim(g,1,y,126,20,'#20313b','#3d525b','#0c141b',2);
   for(let j=0;j<4;j++)box(g,10,y+5+j*3,32,1,'#0b1b27');
   for(let i=0;i<13;i++)box(g,49+i*4,y+6,3,4,r()>.54?'#f98442':'#5ec8ac');
   for(let i=0;i<3;i++)box(g,106+i*5,y+6,3,8,'#667679')
  }
 });
 texture('C',(g,r)=>{
  box(g,0,0,128,128,'#191e28');
  for(let i=0;i<65;i++){
   const x=r()*155-15,y=r()*140-12,u=r()*20+9,b=r()*19+5;
   poly(g,['#1e2b37','#2d4049','#42515a','#37444b'][floor(r()*4)],x,y,x+u,y+b*.45,x+u*.9,y+b,x-2,y+b*.8);line(g,x,y,x+u,y+b*.45,'#57666c')
  }
  for(let j=0;j<3;j++)for(let i=0;i<128;i++)box(g,i,20+j*4+sin(i/128*Math.PI)*14,1,3,j===1?'#ab5938':'#0c1422');
  for(let j=0;j<4;j++){rim(g,56,9+j*25,14,29,'#253341');box(g,61,14+j*25,4,17,'#ff9544')}
 });
 texture('W',(g,r)=>{
  panelWall(g,r);rim(g,2,15,124,84,'#0d1820');
  box(g,6,20,116,74,grad(g,20,73,['#1a3248','#7a4c51','#ec7440','#1a4048','#0f3644']));
  box(g,6,67,116,27,'#174050');
  for(let i=0;i<65;i++)box(g,6+r()*105,68+r()*25,4+r()*7,1,'#eda06166');
  for(let x=6;x<120;x+=6){
   let y=43+r()*20;
   box(g,x,y,7,67-y,'#183041');for(let i=y+1;i<66;i+=4)box(g,x+1,i,2,1,r()>.4?'#ffb557':'#668490')
  }
  for(let i=0;i<95;i++){let x=9+r()*110,y=22+r()*65;line(g,x,y,x-1,y+4,'#b3dedd4d')}
  for(let x of [7,57,111])rim(g,x,18,9,80,'#243844');rim(g,2,92,124,6,'#273640')
 });
 for(let id of ['T','D','X']){
  texture(id,(g,r)=>{
   const c=id==='T'?'#84ffd8':id==='D'?'#ff9e4a':'#ff7859';
   panelWall(g,r);rim(g,4,3,120,125,'#0f1a25','#7d9290');
   for(let x of [6,112]){rim(g,x,7,11,116,'#31434d');box(g,x+4,16,4,88,c)}
   for(let i=0;i<7;i++)rim(g,18,7+i*17,93,17,'#34434a','#536471','#16262f');
   band(g,18,106,92,9);box(g,16,10,96,25,'#0c1b26');
   words(g,id==='T'?'CCTV 03':id==='D'?'RELAY':'LINE 031',64,29,17,c,'Pixel','center');
   if(id==='T'){
    rim(g,14,36,99,62,'#5e6661','#9da79a','#131c24',3);
    rim(g,19,40,73,53,'#0e423e','#101f25','#869b8a',3);
    for(let y=46;y<88;y+=4)box(g,23,y,65,2,'#29685c');
    g.drawImage(runner[1],42,44,26,44);words(g,'REC',26,53,9,c);box(g,26,84,41,2,c);
    disc(g,101,52,7,'#0b1f24');disc(g,101,52,5,'#828d80');for(let y=68;y<87;y+=3)box(g,96,y,11,1,'#182026')
   }else{
    rim(g,19,42,89,48,'#12202a');words(g,id==='X'?'SEND':'BAY',64,69,27,c,'Pixel','center');words(g,id==='D'?'02':'12 DEC 96',64,84,12,'#ffe9ac','Pixel','center')
   }
  })
 }
 for(let id of ['M','J']){
  texture(id,(g,r)=>{
   box(g,0,0,128,128,id==='M'?'#243b40':'#393834');
   for(let x=0;x<128;x+=32)rim(g,x,0,32,128,'#293b43','#54686e');
   for(let x=0;x<128;x+=32)for(let y=0;y<128;y+=32){bolt(g,x+3,y+3);bolt(g,x+25,y+25)}
   for(let i=0;i<2;i++){
    line(g,5,6+i*110,120,116-i*110,'#121e26',9);
    line(g,5,6+i*110,120,116-i*110,'#6c7973',5)
   }
   rim(g,32,47,64,34,'#142529');words(g,'031',64,71,21,'#e8b16e','Pixel','center')
  })
 }
 art.bot=paper(80,66);
 {let g=pen(art.bot);
  for(let i=0;i<2;i++){g.save();if(i){g.translate(80,0);g.scale(-1,1)}
   poly(g,'#101929',32,16,8,11,0,26,5,45,14,46,20,35,32,36);
   poly(g,'#804132',29,20,9,14,4,23,21,27,27,24);poly(g,'#ff9546',10,11,31,17,28,20,7,16);
   box(g,7,27,10,9,'#21303a');box(g,8,29,7,4,'#58efd2');box(g,10,41,3,9,'#f9783e');box(g,11,48,1,7,'#ffda78');
   g.restore()
  }
  poly(g,'#081826',19,21,23,8,40,2,56,8,62,22,59,39,47,50,34,50,21,39);
  poly(g,'#716256',20,21,25,10,40,5,54,10,60,21,52,16,33,14);
  line(g,24,11,37,6,'#ffcd93',2);line(g,43,6,55,11,'#ed8c47',2);
  disc(g,40,27,18,'#1b3040');disc(g,40,27,15,'#b75134');disc(g,40,27,12,'#250f1c');disc(g,40,27,9,'#fb441e');disc(g,40,27,6,'#ff9342');disc(g,40,26,3,'#fff8a4');box(g,29,47,23,3,'#607077');box(g,37,50,6,6,'#ff6533')
 }
 art.pack=paper(56,40);
 {let g=pen(art.pack);rim(g,1,7,54,32,'#365252','#9bb095');band(g,3,10,50,5);box(g,24,17,7,18,'#64ecc8');box(g,19,23,17,6,'#64ecc8')}
 art.pulse=paper(38);{let g=pen(art.pulse);glow(g,19,19,19,'#fe331dee');disc(g,19,19,8,'#ff4a21');disc(g,19,19,5,'#ffb039');disc(g,19,19,3,'#fff8b1')}
 art.rig=paper(170,116);
 {let g=pen(art.rig);
  for(let j=0;j<2;j++){g.save();if(j){g.translate(170,0);g.scale(-1,1)}
   poly(g,'#130f1c',2,116,15,87,42,68,56,74,67,116);
   poly(g,'#92402d',7,116,17,92,37,80,53,114);poly(g,'#f27b35',6,116,15,94,24,89,15,116);
   line(g,20,98,44,110,'#582a27',5);
   poly(g,'#090f1b',25,80,23,49,43,32,63,37,72,79,58,108,38,94);
   poly(g,'#384555',27,68,26,50,46,36,57,39,54,57,36,76);
   for(let k=0;k<4;k++){let x=28+6*k,y=62-6*k;rim(g,x,y,14,13,'#293642','#627278','#090f1a');}
   g.restore()
  }
  poly(g,'#07171f',38,46,55,21,63,14,106,14,116,21,133,46,131,101,112,116,56,116,37,100);
  rim(g,60,2,50,25,'#293f4b','#99b3a4','#0b1522',3);box(g,66,5,38,8,'#13202d');box(g,72,7,26,4,'#7cffe0');
  poly(g,'#829695',43,44,58,19,111,19,128,44,112,97,55,97);
  for(let j=0;j<2;j++){g.save();if(j){g.translate(170,0);g.scale(-1,1)}
   poly(g,'#293746',41,45,59,17,68,17,59,43,60,115,45,107);
   poly(g,'#da6936',43,44,53,27,59,26,49,47,48,93,43,89);
   for(let k=0;k<5;k++)box(g,48,49+k*9,8,5,'#0d1d27');
   box(g,46,97,12,7,'#0f151d');bolt(g,48,99);g.restore()
  }
  rim(g,61,19,48,27,'#475766','#162937','#101e2a');for(let i=0;i<3;i++){
   box(g,65,23+i*7,40,5,'#132334');box(g,68,24+i*7,34,2,'#6fdaca')}
  rim(g,57,43,56,73,'#34444e','#748890','#122332',3);
  rim(g,62,50,46,34,'#051f22','#0f1c23','#70818a',3);
  words(g,'031',85,72,16,'#8fffd6','Pixel','center');
  rim(g,64,88,42,17,'#0c151c');for(let i=0;i<7;i++)box(g,68+5*i,92,3,8,i<4?'#78fcd5':'#ffd07a');
  band(g,62,107,46,8)
 }
}
