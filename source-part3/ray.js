function ray(x,y,dx,dy,max=32){
 let X=floor(x),Y=floor(y),sx=dx>0?1:-1,sy=dy>0?1:-1,ax=Math.abs(1/(dx||1e-9)),ay=Math.abs(1/(dy||1e-9));
 let tx=ax*(dx>0?X+1-x:x-X),ty=ay*(dy>0?Y+1-y:y-Y);
 let hit=false,side=0,d=0;
 for(let i=0;i<60&&d<max;i++){
  if(tx<ty){X+=sx;d=tx;tx+=ax;side=0}else{Y+=sy;d=ty;ty+=ay;side=1}
  hit=map[Y]?.[X]||'#';if(hit!=='.')break;
 }
 let u=(side?x+dx*d:y+dy*d);
 u-=floor(u);if(side?dy>0:dx<0)u=1-u;
 return {d,side,u,hit,X,Y}
}
function tint(q,f,m=0,t=0){
 return (255<<24)|(Math.min(255,(q>>>16&255)*f+12+t)<<16)|(Math.min(255,(q>>>8&255)*f+5+m*.45+t)<<8)|Math.min(255,(q&255)*f+m)
}
