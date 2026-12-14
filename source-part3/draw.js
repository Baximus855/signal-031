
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
 // GONE EAST in Barlow Condensed Bold. Fixed ink coordinates include
 // the italic slant, keyline and shadow, independent of browser text zoom.
 const canvas=$('titleArt'),g=pen(canvas);
 const contours=[
  [[16,107],[23,46],[25,30,33,21],[42,12,54,12],[67,12,73,21],[80,30,78,46],[77,53],[77,54,77,54],[76,55,76,55],[59,55],[59,55,58,54],[58,54,58,53],[59,45],[59,40,57,37],[56,33,52,33],[48,33,46,37],[43,40,42,45],[35,107],[35,112,37,115],[38,119,42,119],[46,119,48,115],[51,112,52,107],[53,92],[53,91,53,91],[47,91],[46,91,45,91],[45,90,45,89],[47,73],[47,72,48,72],[48,71,49,71],[74,71],[74,71,75,72],[75,72,75,73],[71,107],[69,122,61,131],[52,141,39,141],[27,141,20,131],[14,122,16,107]],
  [[83,105],[89,47],[91,31,100,21],[109,12,122,12],[134,12,141,21],[148,31,146,47],[139,105],[137,121,128,131],[119,141,107,141],[94,141,87,131],[81,121,83,105]],
  [[119,106],[126,46],[127,40,125,37],[123,33,119,33],[115,33,112,37],[110,40,109,46],[102,106],[102,112,103,115],[105,119,109,119],[113,119,116,115],[119,112,119,106]],
  [[204,13],[220,13],[221,13,221,14],[221,14,221,15],[207,137],[207,138,207,138],[206,139,205,139],[187,139],[186,139,185,137],[176,68],[176,67,176,67],[175,67,175,68],[168,137],[167,138,167,138],[166,139,166,139],[150,139],[149,139,148,138],[148,138,148,137],[162,15],[162,14,163,14],[163,13,164,13],[182,13],[184,13,184,15],[193,85],[193,85,194,85],[194,85,194,84],[202,15],[202,14,203,14],[203,13,204,13]],
  [[283,35],[254,35],[253,35,253,36],[249,64],[249,65,250,65],[267,65],[267,65,268,66],[268,66,268,67],[266,85],[266,86,265,86],[265,87,264,87],[247,87],[247,87,247,88],[243,116],[243,117,244,117],[273,117],[274,117,274,118],[275,119,274,119],[272,137],[272,138,272,138],[271,139,270,139],[223,139],[222,139,222,138],[221,138,221,137],[236,15],[236,14,236,14],[237,13,237,13],[285,13],[286,13,286,14],[287,14,287,15],[284,33],[284,34,284,34],[283,35,283,35]],
  [[375,35],[346,35],[345,35,345,36],[342,64],[342,65,343,65],[359,65],[360,65,360,66],[361,66,361,67],[359,85],[358,86,358,86],[357,87,357,87],[340,87],[339,87,339,88],[336,116],[336,117,336,117],[365,117],[366,117,367,118],[367,119,367,119],[365,137],[365,138,364,138],[364,139,363,139],[315,139],[315,139,314,138],[314,138,314,137],[328,15],[328,14,329,14],[329,13,330,13],[378,13],[378,13,379,14],[379,14,379,15],[377,33],[377,34,376,34],[376,35,375,35]],
  [[416,137],[415,120],[416,119,415,119],[397,119],[396,119,396,120],[392,137],[392,139,390,139],[374,139],[372,139,373,137],[407,15],[408,13,409,13],[428,13],[429,13,429,15],[436,137],[436,137],[435,139,434,139],[417,139],[416,139,416,137]],
  [[402,99],[414,99],[415,99,415,98],[414,49],[414,49,414,49],[414,49,413,49],[401,98],[401,99,402,99]],
  [[447,108],[448,102],[448,101,448,101],[449,100,450,100],[466,100],[466,100,467,101],[467,101,467,102],[466,106],[466,112,468,115],[469,119,473,119],[476,119,479,116],[481,112,482,107],[483,102,480,98],[478,94,471,86],[465,80,461,75],[457,70,455,62],[453,55,454,45],[456,30,464,21],[472,12,485,12],[497,12,503,21],[509,31,508,46],[507,50],[507,51,507,52],[506,53,505,53],[489,53],[489,53,488,52],[488,51,488,50],[488,46],[489,40,487,37],[485,33,482,33],[479,33,476,36],[474,40,473,45],[473,51,475,55],[477,59,484,66],[491,75,495,80],[499,85,501,91],[502,97,501,106],[500,122,491,131],[482,141,470,141],[462,141,456,136],[451,132,448,125],[446,117,447,108]],
  [[579,15],[577,33],[577,34,576,34],[576,35,575,35],[558,35],[557,35,557,36],[545,137],[545,138,544,138],[544,139,543,139],[527,139],[526,139,526,138],[525,138,525,137],[537,36],[537,35,537,35],[520,35],[519,35,519,34],[518,34,518,33],[521,15],[521,14,521,14],[522,13,522,13],[577,13],[578,13,578,14],[579,14,579,15]]
 ];
 g.clearRect(0,0,canvas.width,canvas.height);
 g.save();g.lineJoin='round';
 const face=grad(g,12,128,['#fffde3','#ffe9b5','#ffc478','#ff8241','#ff6729']);
 for(let d=12;d>=0;d--){
  g.save();g.translate(round(d*.46),d);g.beginPath();
  for(const [first,...edges] of contours){
   g.moveTo(...first);
   for(const edge of edges){
    if(edge.length===2)g.lineTo(...edge);else g.quadraticCurveTo(...edge)
   }
   g.closePath()
  }
  g.lineWidth=5;g.strokeStyle=d===0||d>7?'#071125':'#ac3627';
  g.stroke();g.fillStyle=d>0?'#711e2b':face;g.fill();g.restore()
 }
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

