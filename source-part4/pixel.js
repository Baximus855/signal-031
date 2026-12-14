// Hand-built, low-resolution canvas art. All sprites are local.
const $=id=>document.getElementById(id),screen4=$('screen'),g4=screen4.getContext('2d',{alpha:false});
let W=520,H=300,portrait=false,sky=[],sprites={},landscape,background,coverScene,cache={};
const ink='#091525',night='#18203a',purple='#442947',aqua='#65f8e8',paper='#fff1c7',orange='#ff692f';
function sheet(w,h){const c=document.createElement('canvas');c.width=round(w);c.height=round(h);return c}
function pen(c){const g=c.getContext('2d');g.imageSmoothingEnabled=false;return g}
function fill(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function rect(g,x,y,w,h,c,col=ink,t=1){fill(g,x,y,w,h,col);fill(g,x+t,y+t,w-t*2,h-t*2,c)}
function polygon(g,c,...p){
 // Integer scan lines preserve deliberate stair steps on diagonals.
 const ys=p.filter((v,i)=>i%2);let from=max(0,round(min(...ys))),to=min(g.canvas.height,round(max(...ys)));
 g.fillStyle=c;
 for(let y=from;y<to;y++){
  let xs=[];
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   let ya=p[i+1],yb=p[j+1];if((ya<=y&&yb>y)||(ya>y&&yb<=y))xs.push(round(p[i]+(y-ya)*(p[j]-p[i])/(yb-ya)))
  }
  xs.sort((a,b)=>a-b);
  for(let i=0;i+1<xs.length;i+=2)g.fillRect(xs[i],y,xs[i+1]-xs[i],1)
 }
}
function path(g,c,...p){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
function line(g,x,y,u,v,c,t=1){
 const d=max(1,Math.ceil(max(abs(u-x),abs(y-v))));g.fillStyle=c;
 for(let i=0;i<=d;i++)g.fillRect(round(x+(u-x)*i/d),round(y+(v-y)*i/d),t,t)
}
function oval(g,x,y,rx,ry,c){
 const n=max(1,round(ry));g.fillStyle=c;
 for(let j=-n;j<=n;j++){let u=round(rx*Math.sqrt(1-j*j/(n*n)));g.fillRect(round(x)-u,round(y)+j,2*u+1,1)}
}
function grad(g,y,h,colors){let k=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>k.addColorStop(i/(colors.length-1),c));return k}
function glow(g,x,y,r,c){
 if(r<1)return;
 const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'transparent');fill(g,x-r,y-r,2*r,2*r,a)
}
function textAt(g,t,x,y,n,c=paper,font='Pixel',align='center'){
 g.font=n+'px '+font;g.textAlign=align;g.fillStyle=c;g.fillText(t,round(x),round(y))
}
function stamp(g,s,x,y,w,h=w*s.height/s.width){
 if(!s||w<=0||h<=0)return;
 g.drawImage(s,round(x-w/2),round(y-h),max(1,round(w)),max(1,round(h)))
}
function logo(){
 const g=pen($('logo')),word='SLIPSTREAM',r=randomSequence(123);
 g.clearRect(0,0,684,167);
 g.save();g.transform(1,0,-.19,1,0,0);
 g.font='167px Tall';const sx=626/g.measureText(word).width;
 for(let i=0;i<5;i++){
  fill(g,30-i*5,44+i*18,173+i*3,5,'#08152c');
  fill(g,19-i*5,44+i*18,175+i*3,3,i<2?'#faffce':'#ff9a3f')
 }
 g.scale(sx,1);g.lineJoin='round';
 for(let d=12;d>=0;d--){
  g.lineWidth=7;g.strokeStyle=d===0?'#071125':d>7?'#070e20':'#b6332c';
  g.strokeText(word,(45+d*.48)/sx,136+d);
  g.fillStyle=d>0?'#7b1c2d':grad(g,23,115,['#fffde0','#fff7c6','#ffdd71','#ff9d30','#ff6528']);g.fillText(word,(45+d*.48)/sx,136+d)
 }
 g.restore();
 g.save();g.globalCompositeOperation='source-atop';
 for(let i=0;i<1900;i++)fill(g,r()*663,18+r()*131,1+r()**8*5,1,r()>.54?'#50214020':'#fff8df37');
 for(let i=0;i<37;i++)fill(g,0,19+4*i,684,1,'#47274c10');
 g.restore()
}
function palm(x,y,k,flip,g,shade=0){
 const r=randomSequence((x+513)*9|0),dark=shade?'#111a31':'#193049',mid=shade?'#193045':'#19635e',light=shade?'#3f4754':'#5e9364';
 const h=111*k,tx=x+flip*11*k,ty=y-h;
 for(let i=0;i<round(h);i++){
  let u=i/h,v=x+(11*u-4*sin(u*PI))*flip*k;
  fill(g,v-k*(5-3*u),y-i,(9-5*u)*k,1,dark);
  if(i%5<3)fill(g,v-k*(3-3*u),y-i,max(1,2*k),1,shade?'#674041':'#b36742')
 }
 for(let n=0;n<11;n++){
  let a=n*2.4,dx=cos(a)*(35+20*r()),dy=(.58+sin(a))*19;
  let length=max(2,round(hypot(dx,dy)*k));
  let cf=n%3===0?dark:mid;
  for(let j=0;j<=length;j++){
   const f=j/length,xx=tx+f*dx*k,yy=ty+(dy*f-sin(PI*f)*(13+r()*1.9))*k;
   const b=sin(PI*f)*(5+r()*8)*k;
   line(g,xx,yy,xx+dx*.08*k,yy+b,cf,max(1,round(1.2*k)));
   if(n%3===1)fill(g,xx,yy,2,1,light)
  }
 }
 oval(g,tx,ty,3*k,3*k,dark)
}
function palms(){
 for(let j=0;j<2;j++){
  const c=sheet(153,180);palm(75,180,1.1,j?-1:1,pen(c),j);sprites['p'+j]=c
 }
}
