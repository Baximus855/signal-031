
'use strict';
const $=s=>document.getElementById(s),TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),{sin,cos,abs,floor,round,hypot,atan2}=Math;
const view=$('view'),ctx=view.getContext('2d',{alpha:false});
function paper(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function pen(c){const g=c.getContext('2d');g.imageSmoothingEnabled=false;return g}
function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function poly(g,c,...p){g.fillStyle=c;g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(round(p[j]),round(p[j+1]));g.closePath();g.fill()}
function line(g,x,y,u,v,c,w=1){let d=Math.max(abs(u-x),abs(v-y));for(let i=0;i<=d;i++)box(g,x+(u-x)*i/d,y+(v-y)*i/d,w,w,c)}
function disc(g,x,y,r,c){for(let i=-r;i<=r;i++){let h=Math.round(Math.sqrt(r*r-i*i));box(g,x-h,y+i,h*2+1,1,c)}}
function glow(g,x,y,R,c){let a=g.createRadialGradient(x,y,0,x,y,R);a.addColorStop(0,c);a.addColorStop(1,'transparent');box(g,x-R,y-R,R*2,R*2,a)}
function words(g,str,x,y,n,c,font='Pixel',align='left'){g.font=n+'px '+font;g.fillStyle=c;g.textAlign=align;g.fillText(str,round(x),round(y))}
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function grad(g,y,h,colors){let m=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>m.addColorStop(i/(colors.length-1),c));return m}
let W,H,wide,scene,span,runner;
function title(){
 const g=pen($('titleArt'));g.clearRect(0,0,600,170);g.save();g.transform(1,0,-.115,1,0,0);
 const t='GONE EAST';g.font='175px Tall';const ratio=500/g.measureText(t).width;g.scale(ratio,1);
 const col=grad(g,28,131,['#fffde3','#ffe9b5','#ffc478','#ff8241','#ff6729']);
 for(let j=11;j>=0;j--){g.fillStyle=j===0?col:j<5?'#a33f25':'#0b1524';g.fillText(t,(22+j/2)/ratio,141+j)}
 g.restore();let r=rng(813);g.save();g.globalCompositeOperation='source-atop';
 for(let i=0;i<1550;i++){let x=r()*600,y=r()*170;box(g,x,y,r()**6*6+1,1,r()>.5?'#3b2a2240':'#fff4ca42')}
 for(let i=0;i<23;i++)box(g,0,i*8,600,1,'#050d150d');
 g.restore();
}
function human(frame=0){
 let c=paper(54,98),g=pen(c);
 const dark='#071724',hi='#d26b37',lit='#ffbd69';
 let f=round(sin(frame*Math.PI/2)*5);
 box(g,12,79+f,11,13,'#0c1c27');box(g,31,77-f,10,15,'#0c1c27');
 box(g,9,90+f,14,5,dark);box(g,32,89-f,15,5,dark);
 poly(g,'#121f2b',11,50,40,50,43,78-f,30,86-f,26,65,22,84+f,10,85+f);
 box(g,34,65,5,16-f,'#273740');box(g,14,63,4,18+f,'#22323c');
 poly(g,dark,13,28,20,19,37,19,47,29,52,60,43,65,36,51,18,49,11,64,3,62,6,33);
 poly(g,'#6c3831',12,25,23,20,38,21,46,28,44,42,38,37,43,64,11,64,16,40,6,49,6,33);
 poly(g,'#a3492b',8,30,20,22,37,23,47,28,49,45,40,34,14,33,6,42);
 poly(g,hi,8,31,17,23,36,21,44,26,36,26,20,27);
 line(g,5,36,9,29,lit,2);line(g,10,28,19,23,lit);line(g,36,23,45,27,lit);
 box(g,7,44,6,4,'#e68a43');box(g,42,44,6,4,'#ffd982');
 box(g,16,35,23,16,'#17202a');box(g,17,36,21,2,'#f2ae59');box(g,22,53,13,3,'#b96438');
 words(g,'031',27,48,10,'#e5bb75','Pixel','center');
 poly(g,'#311f24',15,21,15,12,19,4,29,0,37,5,40,15,38,23,28,29);
 poly(g,'#81432b',15,20,15,10,20,3,29,0,36,5,27,3,22,8,20,15,27,24);
 line(g,18,7,25,2,lit,2);box(g,15,11,2,8,hi);box(g,11,59,31,3,'#272734');box(g,27,56,6,7,'#473932');
 box(g,2,55,8,9,dark);box(g,44,56,7,8,dark);line(g,46,28,50,53,hi);line(g,6,34,3,57,lit);return c
}
function landscape(w,h,portrait){
 const c=paper(w,h),g=pen(c),r=rng(31);
 let tx=round(w*(portrait?.71:.755)),hor=round(h*(portrait?.666:.59)),ty=round(h*(portrait?.383:.175)),k=(hor-ty)/126;
 box(g,0,0,w,hor,grad(g,0,hor,['#07101f','#1b3044','#426072','#ba6a52','#ffa75c']));
 for(let i=0;i<250;i++){let x=r()*w,y=r()*hor*.82;box(g,x,y,r()*5+1,1,'#ffddb033')}
 for(let layer=0;layer<4;layer++){
  for(let j=0;j<22;j++){
   const x=r()*w,y=(.06+layer*.164+r()*.20)*hor;
   for(let i=0;i<40;i++){const dx=r()*134-67,s=Math.max(0,1-abs(dx)/67);
    box(g,x+dx,y-r()*s*(27-layer*5),r()*52+3,r()*(12-layer*2)+1,['#101e35a6','#19273bad','#3b3d51bb','#844b4b99'][layer])}
  }
 }
 for(let i=0;i<65;i++)box(g,r()*w,hor*(.7+r()*.3),8+r()*95,1,'#ffbb6e55');
 const sx=tx-53*k,sy=hor-37*k;glow(g,sx,sy,85*k,'#ff862fcc');
 disc(g,round(sx),round(sy),round(k*20),'#ffce79');
 for(let i=0;i<11;i++)box(g,sx-29*k,sy+r()*18*k,65*k,1+r()*1.6,'#d0653c9b');
 for(let i=0;i<2;i++)for(let x=0;x<w;){
  const b=5+floor(r()*15),y=hor-(6+r()**2*27)*(i?1:.75);
  box(g,x,y,b,hor-y,i?'#273447':'#62505b');if(r()>.67)box(g,x+3,y-8,1,9,'#253444');
  for(let a=1;a<b-2;a+=4)for(let l=y+3;l<hor;l+=4)if(r()>.69)box(g,x+a,l,2,1,r()>.43?'#f9994b':'#9ad4c0');
  x+=b+floor(r()*4)
 }
 for(let x of [tx-120*k,tx+54*k,tx-167*k]){
   box(g,x,hor-39*k,3,39*k,'#1d2f3b');line(g,x-13,hor-29*k,x+43*k,hor-46*k,'#1c293a',2);
   line(g,x,hor-40*k,x+17*k,hor-37*k,'#263540');line(g,x+35*k,hor-43*k,x+35*k,hor-20*k,'#1d3342');box(g,x-6,hor-32*k,11,5,'#152636')
 }
 box(g,0,hor,w,h-hor,grad(g,hor,h-hor,['#244554','#102d3e','#081826','#08131e']));
 for(let i=0;i<w*4;i++){
  let x=r()*w,z=r(),y=hor+z*(h-hor);
  let warm=abs(x-sx)<(9+r()*44)*k||abs(x-tx)<15*k;
  box(g,x,y,1+r()*14*(.35+z),1,warm?(r()>.65?'#fb813b98':'#ecb06b56'):(r()>.5?'#739c9c55':'#020d1a8c'))
 }
 function rect(x,y,a,b,col){box(g,tx+x*k,ty+y*k,a*k,b*k,col)}
 function rock(x,y,v,w,d){poly(g,d,x-v,y+w,x-v*.72,y+w*.28,x-v*.3,y,x+v*.3,y-3,x+v*.96,y+w*.62,x+v,y+w)}
 for(let i=0;i<38;i++){let u=(r()-.5)*113*k;rock(tx+u,hor-(18+r()*7)*k+abs(u)*.21,r()*20*k+7,30*k,'#101d2a')}
 rect(-28,88,57,13,'#392e35');rect(-26,90,56,9,'#835044');rect(-24,91,52,8,'#25303e');rect(-21,92,3,4,'#ec9d61');rect(18,92,4,4,'#ffd594');
 for(let i=0;i<71;i++){
  let a=8+i*.083,col=i>27&&i<43;
  rect(-a,i+21,a*2.1,1.5,col?'#822f27':'#b47960');rect(-a,i+21,3.1,1.5,col?'#f97739':'#ffdc94');rect(-a*.2,i+21,a*1.28,1.5,col?'#562529':'#54414a');rect(a*.55,i+21,a*.55,1.5,col?'#2b2230':'#252c39')
 }
 for(let y of [31,55,77]){rect(-3,y,3,6,'#142433');rect(-3,y,1,4,'#f9a144')}
 rect(-12,19,24,4,'#172131');rect(-10,9,20,10,'#251f2c');rect(-8,10,16,8,'#f7b051');rect(-5,11,11,6,'#ffffb6');
 rect(-5,3,10,3,'#122533');rect(-9,5,18,3,'#1d2330');rect(-11,8,22,1,'#191e2d');rect(-1,-5,2,10,'#151d2a');rect(-1,-6,2,2,'#fa5233');
 for(let x of [-12,-9,-4,5,10,12])rect(x,13,.8,7,'#11212f');rect(-13,14,26,1,'#332d31');
 glow(g,tx,ty+14*k,24*k,'#ffba5fdd');
 for(let i=0;i<17;i++){let x=tx+(r()-.5)*127*k,y=hor+(r()-.35)*22*k;rock(x,y,4+r()*7,4+r()*8,'#10202d')}
 let bx=w*(portrait?.35:.55),by=h*(portrait?.79:.88);
 poly(g,'#0b1925',bx-60,by,bx+85,by-12,w,by-52,w,h,0,h,0,by-27);
 for(let i=0;i<w;i++)box(g,r()*w,by-3+r()*h*.2,r()*13+1,1+r()*2,r()>.48?'#28414a66':'#00071499');
 for(let i=0;i<5;i++){
  let a=bx+80+i*32,y=by-9-i*8;
  box(g,a,y-30,4,33,'#0c1a25');line(g,a,y-29,a+32,y-37,'#0e1b26',3);line(g,a,y-16,a+32,y-24,'#12202c',2);
  line(g,a,y-30,a+32,y-38,'#b76746')
 }
 const q=portrait?.75:Math.max(.8,w/650),xx=bx+8;g.drawImage(runner[2],round(xx-27*q),round(by-92*q),round(q*54),round(q*98));
 box(g,xx-19*q,by-1,48*q,3,'#071019');
 for(let i=0;i<130;i++)box(g,xx-25*q+r()*50*q,by+3+r()*31,r()*9,1,r()>.56?'#7f483399':'#192b36');
 for(let j=0;j<2;j++){
  let pole=w*(j?.97:.08);box(g,pole,0,7,hor+(j?37:13),'#091721');
  for(let i=0;i<w;i++)if(i>0)box(g,i,(j?4:11)+sin(i/w*2.7)*(j?31:49),1,2,'#0d1b26');
 }
 for(let i=0;i<40;i++)box(g,r()*w,hor+7+r()*(h-hor),r()*8,1,'#a8d5c51e')
 return {c,tx,ty:ty+14*k,hor}
}
function showSky(t){
 let {c,tx,ty,hor}=scene;ctx.drawImage(c,0,0);
 let z=sin(t*.83),s=tx+.4*W*z;
 let b=ctx.createLinearGradient(tx,ty,s,ty+H*.25);b.addColorStop(0,'#fffac9bb');b.addColorStop(1,'#ffdd8900');
 poly(ctx,b,tx-2,ty-3,tx,ty+3,s+69,ty+H*.25,s-63,ty+H*.25);
 b=ctx.createLinearGradient(tx,ty,0,ty);b.addColorStop(0,'#ffefb1a3');b.addColorStop(1,'#ffc27a00');
 poly(ctx,b,tx-2,ty-3,tx+3,ty+3,0,ty+W*(.08+z*.19),0,ty+W*(-.04+z*.19));
 glow(ctx,tx,ty,17+5*z,'#ffe288cd');box(ctx,tx-3,ty-2,7,4,'#fffad4');
 let rand=rng(125);
 for(let i=0;i<W*.42;i++){
  const x=rand()*W,a=rand()*H,j=rand(),y=(a+t*(96+j*130))%(H+10);
  line(ctx,(x-y*.235+W)%W,y,(x-y*.235+W)%W-1,y+3+j*5,'#aecef425')
 }
}

