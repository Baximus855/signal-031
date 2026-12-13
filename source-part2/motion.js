function keeperSprite(x,y,facing,t){
 const step=walking?Math.round(sin(walkPhase)*5):2;
 const flip=facing<0?-1:1, shift=walking?round(Math.abs(sin(walkPhase))*2):round(.52+.42*sin(t*2.1));
 const coat=['......xxxxxxx....','....xxfffffffxx..','...xfeeeeeeeefx..','..xfeeeeeeeeddx..','..xfeedddddddxxx.','..xeedxhhhhhhdexx','..xedxhbbbbbbxxx.','..xedxbsbfbbfwx..','..xddxbsbfbfffx..','..xcdxssbbbbxx...','...xccxssbssx....','..xxddexxxxx.....','..xedeeddbexx....','..xdeeedddex.....','.xxcdedddcex.....','.xcceeeddbex.....','.xcddedddceex....','.xcffeffffdxx....','xxcdddddddcxx....','xcccccccccccx....','xxxxxxxxxxxxx....'];
 const pal={x:'#081522',c:'#a34c20',d:'#e68a1e',e:'#ffbf26',f:'#ffe485',s:'#9b4830',b:'#e78a43',h:'#47282a',w:'#fff4b0'};
 disc(x,y,12,'#050e1c99',2);
 g.save();g.translate(round(x),round(y));g.scale(flip,1);
 for(let k of [-1,1]){
   let d=k*step,up=walking&&k*cos(walkPhase)>.12?3:0;
   line(k*2-2,-9,d-2,-4-up,'#091725',4);line(k*2-1,-9,d-1,-5-up,k===1?'#3a4c57':'#203641',2);
   box(d-2,-4-up,5,4,'#08131c');box(d+2,-3-up,2,3,'#07131c');box(d,-3-up,3,1,'#8e5331');
 }
 g.translate(0,-shift);
 box(-9,-20,6,12,'#0a1723');box(-9,-19,5,8,'#5a3b30');box(-10,-19,5,2,'#b46938');
 stamp(coat,-7,-28,pal);
 if(!walking&&(t%5.9<.13))box(5,-20,2,1,pal.b);
 let arm=S.lamp?7:-Math.floor(step*.83);
 line(-3,-15,arm,-10-(S.lamp?4:0),'#141b24',5);line(-3,-15,arm,-11-(S.lamp?4:0),'#c16c1e',4);
 line(-3,-15,arm,-11-(S.lamp?4:0),'#ffaf23',2);box(-2,-9-(S.lamp?1:0),2,1,pal.f);
 if(S.lamp){
  let n=12,j=round(sin(walkPhase)*.8);
  line(8,-13,n,-13,'#65452c');box(n-1,-14,3,3,'#f9c260');box(n-3,-12+j,7,9,'#362b23');
  box(n-2,-11+j,5,6,'#fb9223');box(n-1,-10+j,3,4,'#fff9af');box(n-3,-5+j,7,1,'#b57526');
  glow(n,-8+j,19,'#ff9c19',.61);
 }
 g.restore()
}
function renderWorld(t){
 if(!view||!screen)return;
 const u=quiet?2.2:t;
 g=screen;g.imageSmoothingEnabled=false;g.setTransform(1,0,0,1,-cam,0);
 box(cam,0,view,H,'#061722');
 if(S.room===0)seaside(u);else if(S.room===1)keeper(u);else cavern(u);
 if(S.lamp)glow(walker+13*S.facing,155,S.room===2?73:42,'#ff8b21',.36+.025*sin(6*u));
 keeperSprite(walker,F,S.facing,u);
 seed=1001;
 if(S.room===0&&!quiet){
  for(let i=0;i<270;i++){
   const speed=83+ri(84),x=(ri(W)+W-((u*speed*.42)%W))%W,y=(ri(216)+u*speed)%216;
   const l=ri(5)+1;if(x<cam||x>cam+view)continue;
   line(x,y,x-l*.4,y+l,i%2?'#bae8df46':'#e0ecd02e')
  }
 }
 if(S.lamp){
   const mx=round(walker+S.facing*12+13*cos(u*2.3)),my=round(149+6*sin(3.5*u)+4*sin(u*1.7));
   dot(mx,my,'#fee9a7');if(sin(u*32)>.15){dot(mx-1,my-1,'#ffd881');dot(mx+1,my-1,'#ffd881')}
 }
 // Close objects at the very bottom of the picture move faster than the player.
 art('near-'+S.room,nearRock,-cam*.23,875);
 g.setTransform(1,0,0,1,0,0)
}
function nearRock(){
 for(let i=0;i<20;i++){
  let x=ri(875);
  if(S.room===1){if(i%5===0)box(x,197,6,19,'#07111a')}
  else{
   let r=ri(33)+9;
   rock(x,198+ri(16),r,25,['#0e2430','#0a1a24','#06121c']);
   if(S.room===2)shard(x,216,10,ri(22)+9,-1,'#06131b','#082027','#0c343a')
  }
 }
}
