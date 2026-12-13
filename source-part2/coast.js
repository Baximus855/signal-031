// Pixel scenery, drawn at native resolution. A room is 632 by 216 pixels.
const PI=Math.PI,sin=Math.sin,cos=Math.cos,round=Math.round,abs=Math.abs,clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const $=s=>document.querySelector(s),id=s=>document.getElementById(s);
const canvas=id('land'),screen=canvas.getContext('2d',{alpha:false});
const W=632,H=216,F=171;
let g=screen,seed=1234,view=468,cam=0;
let now=0,walker=284,walking=false,walkPhase=0;
const cache=new Map(), quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const ri=(n)=>Math.floor(rand()*n);
function pick(a){return a[ri(a.length)]}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function dot(x,y,c){box(x,y,1,1,c)}
function line(x,y,X,Y,c,n=1){
 x=round(x);y=round(y);X=round(X);Y=round(Y);
 const len=Math.max(abs(X-x),abs(Y-y),1);
 g.fillStyle=c;
 for(let i=0;i<=len;i++)g.fillRect(round(x+(X-x)*i/len),round(y+(Y-y)*i/len),n,n)
}
function chain(points,c,n=1){for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],c,n)}
function disc(x,y,r,c,h=r){
 for(let j=-h;j<=h;j++){let dx=round(r*Math.sqrt(Math.max(0,1-j*j/h/h)));box(x-dx,y+j,dx*2+1,1,c)}
}
function glow(x,y,r,c,power=.7){
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=power;
 const q=g.createRadialGradient(x,y,0,x,y,r);
 q.addColorStop(0,c);q.addColorStop(.33,c+'65');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
}
function slope(a,b,y,h,c){for(let j=0;j<h;j++){let z=j/h;let x=round(a[0]+(b[0]-a[0])*z),X=round(a[1]+(b[1]-a[1])*z);box(x,y+j,X-x+1,1,c)}}
function sag(x,y,X,Y,drop,c='#09222b'){
 for(let u=0;u<=X-x;u++){
  const z=u/(X-x);
  dot(x+u,y+(Y-y)*z+4*drop*z*(1-z),c)
 }
}
function layer(name,fn,w=W,h=H){
 if(!cache.has(name)){
  const save=g,old=seed,el=document.createElement('canvas');el.width=w;el.height=h;seed=42;
  g=el.getContext('2d');fn();cache.set(name,el);g=save;seed=old;
 }
 return cache.get(name)
}
function art(name,fn,offset=0,w=W,h=H){g.drawImage(layer(name,fn,w,h),round(offset),0)}
function tint(a,b,t){return '#'+[1,3,5].map(i=>Math.floor(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('')}
function bands(colors,l=0,w=W){
 for(let i=0;i<colors.length-1;i++){
  const [y,a]=colors[i],[end,b]=colors[i+1];let last=a;
  for(let k=y;k<end;k++){
   const c=tint(a,b,(Math.floor((k-y)/3)*3)/(end-y));box(l,k,w,1,c);
   if(c!==last)for(let n=0;n<w;n+=2)if(ri(4)===0)dot(l+n,k,last);
   last=c
  }
 }
}
function stamp(rows,x,y,palette){
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
  const c=palette[rows[j][i]];if(c)dot(x+i,y+j,c)
 }
}
function paintSky(){
 bands([[0,'#091e31'],[30,'#153c49'],[61,'#497074'],[91,'#dc7952'],[116,'#ffb364'],[136,'#ffdec0']]);
 for(let i=0;i<96;i++){let x=ri(W),y=ri(65);dot(x,y,pick(['#abcfbb','#699594','#648c92']));if(i%16===0){line(x-1,y,x+1,y,'#99c4bc');line(x,y-1,x,y+1,'#99c4bc')}}
 glow(342,85,121,'#ff651a',.40);
 for(let y=-41;y<=41;y++){
  let width=round(Math.sqrt(41*41-y*y));box(342-width,83+y,2*width+1,1,tint('#ffdd94','#ff532e',Math.floor((y+41)/6)*6/82));
 }
 for(let i=0;i<25;i++){
  let y=83+ri(40),x=310+ri(90);
  box(x,y,ri(38),1,ri(2)?'#ff9d64':'#fa7951')
 }
}
function clouds(){
 for(let i=0;i<58;i++){
  let x=ri(665)-33,y=23+ri(84),s=ri(42)+5;
  const col=y<50?'#254956':y<73?'#557170':'#c07056';
  box(x,y,s*2,1,col);box(x+ri(s),y-2,s,2,col)
 }
 for(let [cx,base,w,h,light] of [[25,107,130,44,0],[116,66,100,31,0],[202,84,94,20,1],[236,49,51,12,1],[432,73,98,22,1],[535,52,103,29,0],[610,109,115,74,0],[48,29,153,34,0],[424,24,49,10,0]]){
  const cols=light?['#b7614a','#6c5151','#354955','#2b4551']:['#47636a','#244553','#193642','#102e3d'];
  for(let n=0;n<65;n++){
   let dx=ri(w*2)-w,y=base-ri(h*(1-dx*dx/w/w)),l=3+ri(w/2);
   for(let k=0;k<4;k++)box(cx+dx,y-k,l,2+k,cols[k])
  }
  for(let i=0;i<24;i++)box(cx-w+ri(w*2),base+ri(6),ri(w*.65),1,pick(cols))
 }
 for(let i=0;i<30;i++)box(263+ri(134),70+ri(51),2+ri(37),1,pick(['#f58b59','#d3674c','#ffbb7399']));
}
function ocean(){
 bands([[126,'#88735d'],[131,'#28616b'],[149,'#153945'],[173,'#0d2c37'],[216,'#071b25']]);
 for(let j=0;j<3;j++){
  let k=0;
  for(let x=0;x<W;x++){
   k=clamp(k+rand()*2.6-1.3,-5,5);
   const h=Math.max(0,round((abs(x-323)-115-j*26)*.21+sin(x*.032)*6+cos(x*.071)*3+k+7-j*4));
   if(h>0)box(x,128-h+j*3,1,h,['#60616a','#274754','#102e39'][j]);
  }
 }
 for(let i=0;i<3600;i++){
  let x=ri(W),y=127+ri(65),l=1+ri(9);
  box(x,y,l,1,abs(x-343)<(rand()*26+(y-127)*.48)?pick(['#ff9258','#f6c77a','#da684b','#9e5c4c']):pick(['#66939088','#46929394','#0d2c39a8','#0e3a4988','#8bbbb960']))
 }
 // A few ships at anchor.
 for(let [x,y,w] of [[218,124,18],[131,128,29],[315,125,11],[475,127,22]]){
  box(x,y,w,2,'#283642');box(x+w-6,y-3,4,3,'#283642');box(x+4,y-4,1,4,'#283642');dot(x+4,y-5,'#ffbb69')
 }
}
function rock(x,y,w,h,cols){
 const top=ri(Math.max(1,w*.22))+1;
 for(let v=0;v<h;v++){
  let left=round(top*Math.max(0,1-v/(h*.52))),right=round((v/h)*w*.23);
  box(x+left,y+v,w-left-right,1,v<2?cols[0]:v<5?cols[1]:cols[2]);
  if(v>=2)box(x+left+1,y+v,Math.max(1,w*.29-v*.36),1,cols[1])
 }
}
function barrel(x,y){
 box(x,y,13,17,'#071922');box(x+1,y+1,11,15,'#704333');
 for(let i=0;i<3;i++){box(x+2+i*3,y+1,1,15,'#a0633b');box(x,y+3+i*5,13,2,'#214049');box(x+1,y+3+i*5,6,1,'#7c8780')}
 box(x+2,y,9,1,'#d09257')
}
function crate(x,y,s){
 box(x,y,s,s,'#071922');box(x+1,y+1,s-2,s-2,'#663f31');
 for(let i=1;i<s;i+=3)box(x+i,y+2,1,s-4,'#472d29');
 box(x+1,y+1,s-2,1,'#cc9551');
 line(x+1,y+1,x+s-3,y+s-3,'#a76c3f',2);line(x+s-3,y+2,x+1,y+s-2,'#915439',2)
}
function rail(a,b,y,step=18){
 for(let x=a;x<=b;x+=step){
  box(x,y,2,F-y,'#09212c');box(x-1,y-1,4,2,'#122935');box(x-1,y-2,4,1,'#be9466')
 }
 line(a,y+1,b,y+1,'#0d222d',2);line(a,y,b,y,'#d48b52');line(a,y+7,b,y+7,'#172e37')
}
function coast(){
 // Wet pier, gatehouse and basalt platform.
 for(let i=0;i<104;i++){
  let x=ri(W);
  if(x<317&&x>75)continue;
  rock(x,142+ri(34),9+ri(34),12+ri(27),['#aa7550','#33535a','#16303b'])
 }
 rail(26,315,155);rail(503,620,154);
 for(let x of [153,294,486,595]){
  box(x,96,3,76,'#0b2229');box(x,96,1,74,'#665440');
  for(let y of [98,102]){box(x-5,y,13,2,'#102431');dot(x-4,y-1,'#cd7550');dot(x+6,y-1,'#cd7550')}
 }
 sag(0,93,153,99,16);sag(153,99,294,99,21);sag(153,103,294,103,24);sag(294,99,390,110,13);sag(486,99,595,100,17);sag(486,103,595,103,20);sag(595,100,632,100,9);
 // Amber-lit keeper’s cottage.
 box(424,119,69,51,'#162731');box(425,123,65,46,'#714434');
 for(let i=0;i<128;i++)box(426+ri(60),124+ri(43),ri(5),2,pick(['#8c5335','#523634','#382f2e']));
 for(let i=0;i<3;i++){
  let x=440+i*16;box(x-2,133,12,21,'#19202b');box(x,135,8,16,'#ffba58');box(x,135,8,3,'#dd542e');box(x+3,135,1,16,'#653922');box(x,142,8,2,'#633933');box(x-2,153,12,1,'#ffb059')
 }
 box(472,91,6,18,'#633939');box(471,90,8,2,'#1a2831');
 slope([423,474],[409,496],101,22,'#081d2a');slope([422,475],[414,496],102,17,'#643532');
 for(let i=0;i<80;i++)box(424+ri(51),102+ri(17),4,1,pick(['#96442d','#472c2c','#c46a38']));
 box(424,101,53,2,'#e3743b');
 // Masonry tower. Light catches the curved edge of each course.
 for(let y=61;y<=170;y++){
  const r=19+Math.floor((y-61)*.166),red=y>=85&&y<=112;
  const pal=red?['#5e302c','#fa7040','#cb4027','#8a2d24','#572a29','#33232a','#101e29']:['#825d44','#ffe09a','#e0aa6d','#bb8054','#836052','#4f4242','#202c34'];
  box(398-r-2,y,2*r+5,1,'#101e26');
  for(let x=-r;x<=r;x++){
   let a=(x/r+1)*.5,shade=a<.02?0:a<.17?1:a<.34?2:a<.53?3:a<.73?4:a<.88?5:6;
   if((y%5===0&&ri(6)!==0)||(ri(19)===0))shade=clamp(shade+1,0,6);
   if((x+Math.floor(y/5)*7)%13===0&&ri(3))shade=Math.min(6,shade+1);
   dot(x+398,y,pal[shade]);
  }
 }
 for(let y of [71,94,115]){
  box(388,y,8,12,'#7f482a');box(389,y+1,6,10,'#102431');box(390,y+2,2,7,'#ffce65');box(389,y+5,6,1,'#4f2e26');box(387,y+11,10,2,'#31292b')
 }
 for(let i=0;i<7;i++)box(371+i,56+i,54-i*2,1,i%2?'#3e3e38':'#0d212b');
 box(378,39,40,19,'#0c202a');box(380,40,36,14,'#d55627');
 for(let i=0;i<6;i++){box(381+i*6,41,4,12,'#ffa336');box(382+i*6,43,3,8,'#ffe28b')}
 slope([394,401],[374,422],29,11,'#0a1a24');slope([394,396],[375,389],29,10,'#633634');
 box(374,38,48,2,'#0c1b26');box(397,18,2,11,'#0d1b27');disc(398,27,3,'#0a2230');
 box(370,48,56,1,'#1a2631');
 for(let x=370;x<=426;x+=4)box(x,48,1,9,'#1b272c');
 box(369,55,58,3,'#0b1f29');line(370,54,390,54,'#d38647')
 // Door with a rounded stone arch.
 disc(398,144,15,'#412b27');box(383,144,31,27,'#412b27');
 disc(398,144,12,'#0d1e26');box(386,144,25,27,'#0d1e26');
 disc(398,145,10,'#613827');box(388,144,21,27,'#613827');
 for(let x=389;x<408;x+=4)box(x,140,1,29,'#3c2823');
 for(let y of [143,161])box(388,y,21,2,'#231e24');
 disc(399,151,4,'#251f22');disc(399,151,3,'#e5a342');disc(399,151,2,'#53302a');box(398,149,2,2,'#ffe89e');
 box(376,136,6,10,'#342522');box(377,138,4,6,'#ffbf47');box(378,139,2,4,'#fff497');
 crate(337,152,18);barrel(354,153);crate(490,157,14);crate(502,161,10);
 // A telegraph receiver, horn and painted brass switch box.
 box(244,136,5,35,'#16232b');box(239,162,15,9,'#273a3e');
 box(236,133,22,22,'#101d27');box(237,134,20,19,'#a25030');box(238,135,18,3,'#f79c45');box(239,139,15,10,'#272d2a');
 for(let i=0;i<3;i++)box(241+i*5,141,3,5,'#fcbd56');
 box(245,126,3,9,'#1c2229');slope([239,253],[244,248],125,6,'#604834');box(238,124,17,2,'#d38950');box(241,124,9,1,'#feca71');
 sag(233,128,244,137,8);
 // Dinghy.
 for(let j=0;j<13;j++)box(54+j,157+j,57-j*2,1,j<3?'#eb8c48':j<8?'#883f30':'#212c37');
 box(78,140,2,16,'#1b2c30');line(79,140,101,156,'#243236');
 box(0,171,W,45,'#06141e');
 for(let x=0;x<341;x+=13+ri(4)){
  box(x,170,14,8,'#594536');box(x,170,14,2,pick(['#b37649','#708078','#b59a6c']));box(x,174,13,2,'#392e2b')
 }
 for(let x=0;x<355;x+=32){
  box(x,177,8,40,'#142530');box(x,177,2,40,'#473937');line(x+7,196,x+30,177,'#303033',3);
  box(x,178,8,4,'#081620');box(x+1,184,1,2,'#ce7643')
 }
 for(let i=0;i<350;i++){
  let x=306+ri(335),y=170+ri(52);
  rock(x,y,4+ri(17),4+ri(10),y<175?['#c38957','#526358','#253b3c']:y<190?['#2a4548','#1e343d','#142333']:['#1b3340','#11262f','#071721'])
 }
 for(let x=306;x<632;x++)box(x,170,1,1,ri(3)?'#c29c65':'#827949');
 for(let x of [329,359,433,482,528,544,560,584,610,617])for(let n=0;n<20;n++){
  let v=x+ri(11);line(v,170,v+ri(9)-4,169-ri(10),pick(['#415141','#9a873e','#c79a46','#5a7049']))
 }
 for(let i=0;i<260;i++)box(ri(315),192+ri(25),ri(15),1,pick(['#18323c','#17343e','#0e212f','#3c4a4a']));
}
function gull(x,y,phase,c){
 let m=round(2*sin(phase));line(x-4,y+m,x-2,y-1,c);line(x-2,y-1,x,y+1,c);line(x,y+1,x+2,y-1,c);line(x+2,y-1,x+4,y+m,c)
}
function seaside(t){
 const drift=Math.round((cam-(398-.72*view))*.84);
 const bgX=k=>clamp(Math.round(drift*k),cam+view-W,cam);
 art('sky',paintSky,bgX(.64));art('cloud',clouds,bgX(.48));art('sea',ocean,bgX(.38));
 seed=132;
 for(let i=0;i<370;i++){
  const x=ri(W)+4*sin(i+t*1.1),y=128+ri(40);
  if(sin(i*25+t*2)>.24)box(x,y,ri(8)+1,1,abs(x-342-drift*.4)<32?'#ffe09f':'#81b8af')
 }
 for(let i=0;i<6;i++)gull(252+i*13+sin(.22*t+i*.77)*14,61-i*4+cos(.58*t+i)*5,i+t*4,'#102738');
 for(let i=0;i<4;i++)gull(451+i*9+sin(.31*t+i)*12,41+i*5+cos(.68*t+i)*3,i+t*3,'#081e28');
 // The beam and its warm halo sit behind the gallery rail.
 const sweep=cos(t*.75+.4),dir=sweep>0?-1:1,size=450*abs(sweep);
 for(let k=0;k<size;k++){
  const w=2+k*.077;
  g.globalAlpha=.50*(1-k/size)*abs(sweep);
  box(398+dir*k,46-w,1,2*w,'#ffd071');
  g.globalAlpha*=.68;box(398+dir*k,46-w*.5,1,w,'#ffdf88')
 }
 g.globalAlpha=1;
 art('coast',coast);
 const fl=t%5.5,lit=(fl<.30||fl>.74&&fl<1.05||fl>1.51&&fl<2.64);
 glow(397,46,45,'#ff721b',lit?.85:.37);glow(398,46,14,'#ffad47',lit?1:.5);
 if(lit){box(392,43,12,8,'#ffedaa');box(395,41,6,12,'#ffedaa')}
 glow(379,141,23,'#ff7923',.68+.06*cos(t*5));glow(454,141,39,'#ff6b16',.23);
 glow(247,143,15,'#fa8a27',lit?.67:.20);
 if(S.open){
  disc(398,144,11,'#1a1a1a');box(387,144,23,27,'#12191c');
  box(388,143,3,28,'#d2692a');box(391,150,2,21,'#7f4120');glow(390,164,25,'#f89127',.47)
 }
 for(let i=0;i<6;i++){let k=(t*.45+i*.78)%2.6;disc(475+k*10,89-k*11,round(2+k*2),'#bbab9a27',2+round(k))}
 for(let i=0;i<75;i++){const j=(t*.94+i*.156)%1;dot(301-j*(9+i%21),171-sin(PI*j)*(i%18),'#bddbccaa')}
}
