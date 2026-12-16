function scene3(t,s){
 const px=s.x,py=s.y,c=cos(s.a),sn=sin(s.a),h=floor(H*.5+s.bob),focus=projection,
 mx=-sn/focus,my=c/focus,bulk=buffer;
 const half=W*.5,ceil=textures._,ground=textures['~'];
 const deck=s.stage===2;
 if(deck){
  const pano=art.sky,scale=clamp(232/focus,.68,1.46);
  for(let i=0;i<W;i++){
   let u=round(1024+(s.a+Math.atan((i-half)/focus))*2048/TAU)&2047;
   for(let y=0;y<h;y++)bulk[y*W+i]=pano[(Math.max(0,230+floor((y-h)*scale))<<11)+u]
  }
 }
 for(let j=deck?h:0;j<H;j++){
  let above=j<h,d=Math.min(48,focus*(above?.61:.51)/(abs(j-h)+.3)),dx=d*mx,dy=d*my,
  x=px+d*c-dx*half,y=py+d*sn-dy*half;
  let shade=1.15/(1+d*.26),tex=above?ceil:ground;
  for(let i=0,k=j*W;i<W;i++,k++,x+=dx,y+=dy){
   let xx=(x*128)&127,yy=(y*128)&127;
   let slab=((floor(x)+2)%4===0)&&(yy>26&&yy<102);
   let val=above&&slab&&xx>42&&xx<83;
   let warm=x<8||x>18;
   let a=shade*(.86+(.4*slab))+(s.flash*.13);
   let col=tex[(yy<<7)+xx];
   if(s.stage===5&&slab&&xx%25<3)col=0xffb17d6e;
   if(val&&yy>33&&yy<95&&xx>47&&xx<78)col=warm?0xffa7dfff:0xffedffd1;
   else if(!above&&slab&&xx>48&&xx<77)col=tint(col,1, warm?24:4,warm?0:21);
   if(!above&&abs(y-7.5)>.44&&abs(y-7.5)<.49&&xx<94)col=0xff468bdf;
   if(!above&&s.stage===1&&abs(x-13.5)>.42&&abs(x-13.5)<.48&&yy<100)col=0xff8ceafa;
   if(!above&&deck&&xx%32<2)col=0xff342721;
   bulk[k]=tint(col,Math.min(1.2,a),warm&&slab?7:0,warm?0:7)
  }
 }
 for(let i=0;i<W;i++){
  const dx=c+mx*(i-half),dy=sn+my*(i-half);
  const wall=ray(px,py,dx,dy);let {d,u,hit,side}=wall;
  let y0=h-.61*focus/d,y1=h+.51*focus/d,first=Math.max(0,Math.ceil(y0)),last=Math.min(H,Math.ceil(y1));
  depth[i]=d;
  const tx=(floor(u*128)&127),tex=(hit==='L'&&side&&dy>0?textures.left:textures[hit])||textures['#'];
  const boost='TLDXWGABab?V123K'.includes(hit);
  if(deck){
   const apron=hit==='H',top=apron?Math.max(h,Math.ceil(y0+78/128*(y1-y0))):first;
   const u=round(1024+(s.a+Math.atan((i-half)/focus))*2048/TAU)&2047;
   for(let y=h;y<Math.min(top,H);y++)bulk[y*W+i]=art.sky[(Math.min(383,230+floor((y-h)*1.5))<<11)+u];
   if(apron)first=top
  }
  let a=(side?.89:1)*(boost?1.45:1.26)/(1+.115*d);
  let v=(first-y0)*128/(y1-y0),dv=128/(y1-y0),edge=Math.min(tx,127-tx);
  for(let j=first,k=i+first*W;j<last;j++,v+=dv,k+=W){
   let pix=tex[(clamp(v|0,0,127)<<7)+tx],gl=boost&&((pix&255)>185||((pix>>8)&255)>202);
   let lum=a*(v>115?.74:1)*(edge<1?.7:1)+(gl?.34:0);
   bulk[k]=tint(pix,lum,s.flash*36,s.flash*16+(hit==='T'?7*sin(t*13):0))
  }
 }
 ctx.putImageData(imageData,0,0);
 // The two sides of the bulkhead need different arrow directions.
 for(const lamp of [3.5,6.5,11.5,14.5,19.5,25.5]){
  if(!wide&&Math.abs(lamp-px)<.6)continue;
  for(let side of [-1,1]){
   const py2=7.5+side*(lamp>=9&&lamp<18?2.49:1.49),d=(lamp-px)*c+(py2-py)*sn;
   if(d<=.18)continue;
   let xx=round(half+focus*(-(lamp-px)*sn+(py2-py)*c)/d),yy=round(h-focus*.41/d);
   if(xx<0||xx>=W||depth[xx]<d-.08)continue;
   if(at(lamp,py2+side*.1)==='L')glow(ctx,xx,yy,clamp(focus*.55/d,4,60),'#54ffe552')
  }
 }
 function billboard(pic,x,y,size,alt,mode=''){
  let a=x-px,b=y-py,d=a*c+b*sn;if(d<.15)return;
  let w=Math.max(2,round(focus*size/d)),bh=round(w*pic.height/pic.width),mid=round(half+focus*(-a*sn+b*c)/d),left=mid-(w>>1);
  let yy=round(h+focus*(.51-alt)/d-bh);
  if(left>W||left+w<0)return;
  let start=-1;
  for(let i=Math.max(0,left);i<=Math.min(W,left+w);i++){
   let show=i<left+w&&i<W&&d<depth[i]+.01;
   if(show&&start<0)start=i;
   if(!show&&start>=0){ctx.save();ctx.beginPath();ctx.rect(start,0,i-start,H);ctx.clip();
    if(mode==='echo')ctx.globalAlpha=.86+.12*sin(t*17);
    ctx.drawImage(pic,left,yy,w,bh);
    if(mode==='hit'){ctx.globalCompositeOperation='screen';box(ctx,left,yy,w,bh,'#f73a1538')}
    if(mode==='echo'){for(let j=yy;j<yy+bh;j+=4)box(ctx,left,j,w,1,'#80ffd436')}
    if(mode==='bot'||mode==='hit'){glow(ctx,mid,yy+.41*bh,Math.max(3,w*.34),'#ff33004a')}
    ctx.restore();start=-1
   }
  }
 }
 let things=[];
 for(let bot of drones()){
  if(bot.echo){
   things.push({x:bot.x,y:bot.y,pic:bot.shield?art.guarded:(bot.phase<1.15||(bot.p3&&bot.phase<1.65))?art.warning:art.man,size:.65,alt:0,mode:bot.blink?'hit':''});continue
  }
  if(bot.skater){
   things.push({x:bot.x,y:bot.y,pic:art.skater,size:.64,alt:.09+.06*sin(t*6),mode:bot.blink?'hit':'bot'});continue
  }
  let pic=bot.boss?(eyeOpen()?art.eye:art.lid):art.bot;
  things.push({x:bot.x,y:bot.y,pic,size:bot.boss?1.18:.53,alt:bot.boss?.16+.085*sin(t*2):.3+.06*sin(t*3+bot.y),mode:bot.blink?'hit':bot.boss&&!eyeOpen()?'shield':'bot'})
 }
 if(!s.secret&&s.stage===0)things.push({...lampPos,pic:art.lamp,size:.31,alt:.04});
 if(s.stage===1)for(let i=0;i<2;i++){
  let q=ports[i];if(s.first!==i&&!s.answered&&distance(q,s)>1.3)things.push({...q,pic:art.flare,size:.23,alt:.53+.07*sin(4*t)})
 }
 
 for(let q of s.balls)things.push({...q,pic:q.kind==='rocket'?art.flare:art.pulse,size:q.kind==='rocket'?.46:q.kind==='scatter'?.19:.25,alt:q.kind==='rocket'?.35:.39,mode:q.kind==='rocket'?'hit':''});
 for(let q of s.packs)if(!q.used)things.push({...q,pic:art.pack,size:.47,alt:0});
 if(s.stage===5&&!drones().length)things.push({x:69.93,y:7.5,pic:art.man,size:.58,alt:0,mode:'echo'});
 if(s.stage===3){
  const p=ghostPosition(s);
  things.push({...p,size:.49,alt:0,pic:runner[s.moving?floor((s.clock-.31+2)*6)%4:0],mode:'echo'});
  if(s.ghost>0)things.push({x:p.x-.14,y:p.y-.2,pic:art.flare,size:.39,alt:.31})
 }
  things.sort((u,v)=>hypot(v.x-px,v.y-py)-hypot(u.x-px,u.y-py));
 for(let q of things)billboard(q.pic,q.x,q.y,q.size,q.alt,q.mode);
 for(let q of s.bits){
  let a=q.x-px,b=q.y-py,d=a*c+b*sn;if(d<.14)continue;
  let x=round(half+focus*(-a*sn+b*c)/d),y=round(h+(.51-q.z)*focus/d);
  if(x<0||x>=W||depth[x]<d)continue;
  const w=clamp(round(focus*q.life*.035/d),1,6);
  box(ctx,x,y,w,w,q.col)
 }
 if(deck){
  const rand=rng(1996);
  for(let n=0;n<W*.39;n++){
   let x=rand()*W,y=(rand()*H+t*(121+rand()*179))%(H+9);
   let l=round(3+rand()*6);x=((x-y*.21+W)%W);
   line(ctx,x,y,x-1,y+l,'#cff3ff42')
  }
 }
 let rig=art.rig,w=round(Math.min(W*.61,H*.68)),bh=round(w*rig.height/rig.width);
 let x=round(half-w*.5+sin(s.step)*s.sway*5),y=round(H-bh*.80+abs(sin(s.step))*s.sway*5+1.4*sin(t*2)+s.kick*12);
 if(s.flash>0){
  let z=clamp(s.flash,0,1);
  ctx.save();ctx.globalAlpha=z;
  glow(ctx,half,y,46,'#61fdecbe');poly(ctx,'#a0ffff91',half-2,h,half+2,h,half+14,y+5,half-14,y+5);
  line(ctx,half,h,half,y+4,'#f1ffdb',3);
  ctx.restore()
 }
 ctx.drawImage(rig,x,y,w,bh);
 if(s.hurt>0){ctx.save();ctx.globalAlpha=s.hurt*.48;box(ctx,0,0,W,H,'#c53213');ctx.restore()}
}

