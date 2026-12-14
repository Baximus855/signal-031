function vaultArt(){
 for(const id of ['V','1','2','3','K'])texture(id,(g,r)=>{
  panelWall(g,r);
  const c=id==='V'?'#c491ff':id==='K'?'#73ecff':'#ffba4e';
  rim(g,5,5,118,118,'#0d192b');for(const x of [10,114])box(g,x,15,4,98,c);
  if(id==='V'){
   for(let i=0;i<9;i++){let a=i*5;g.strokeStyle=i%2?c:'#773e95';g.lineWidth=2;g.beginPath();g.moveTo(64,a+7);g.lineTo(117-a,64);g.lineTo(64,121-a);g.lineTo(11+a,64);g.closePath();g.stroke()}
   glow(g,64,64,44,'#bf64ff99')
  }else if(id==='K'){
   for(let y=13;y<112;y+=14)rim(g,19,y,90,13,'#29465a');
   box(g,17,44,94,37,'#0b1528');words(g,'ARCHIVE',64,67,17,c,'Pixel','center')
  }else{
   band(g,21,14,86,9);words(g,'FUSE',64,42,14,c,'Pixel','center');words(g,id,64,86,52,'#fff0c8','Tall','center');
   words(g,loads[+id-1]+' MW',64,109,16,c,'Pixel','center')
  }
 });
 let g=pen(art.skater=paper(74,46));
 poly(g,'#060d21',1,4,37,19,73,4,66,31,41,44,30,44,6,29);poly(g,'#ed8252',1,5,34,20,71,6,57,24,20,24);
 for(const x of [17,57]){disc(g,x,27,11,'#425972');disc(g,x,27,7,'#f44b45');disc(g,x,27,4,'#fff9c5')}
 rim(g,25,14,24,17,'#162234');box(g,28,18,16,6,'#62ebf6');
 for(let id of ['warning','guarded','man']){
  let g=pen(art[id]=paper(80,119));
  g.drawImage(runner[0],11,6,58,110);g.drawImage(art.portrait,26,6,28,30);
  rim(g,23,42,35,28,'#172036');words(g,'031',40,59,12,'#ffc161','Pixel','center');
  line(g,15,68,40,53,'#182938',9);line(g,58,68,40,53,'#132432',9);
  disc(g,40,53,11,'#07131b');disc(g,40,53,7,'#f67a53');disc(g,40,53,3,'#fff3ae');
  if(id==='warning')glow(g,40,53,36,'#ff411b');
  if(id==='guarded'){
   g.strokeStyle='#8dfff7';g.fillStyle='#61f2f547';g.lineWidth=3;g.beginPath();g.ellipse(40,59,36,56,0,0,TAU);g.stroke();g.fill();
   for(let i=14;i<110;i+=6)box(g,15,i,51,2,'#95fcff98')
  }
 }
}
function sunlight(){
 release();set('scrim',false);set('ui',false);set('pause',false);set('tools',false);set('noise',false);
 mode='sun';syncTheme();S.chase=0;prev=performance.now();tone(54,243,3.1,.14,'sawtooth');tone(54,81,2.2,.14);
 cinematic()
}
function cinematic(){
 const t=S.chase,g=ctx,cx=W*.5,h=H*.515+sin(t*11)*1.2;
 const open=clamp(t/3.9,0,1),door=.085*W+W*.55*open**2;
 box(g,0,0,W,H,grad(g,0,h,['#228eba','#fff1a1','#fffde1']));
 glow(g,W*.62,h*.6,H*.56,'#fffef3');disc(g,round(W*.62),round(h*.6),Math.max(3,round(H*.11)),'#fffce1');
 box(g,0,h,W,H,'#35869b');let r=rng(230);
 for(let i=0;i<100;i++)box(g,r()*W,h+r()*H*.21,r()*19,1,'#ffefb673');
 poly(g,'#434655',0,H,cx-door*.11,h,cx+door*.11,h,W,H);
 for(let j of [-1,1]){
  poly(g,'#f2a244',cx+j*.03*door,h,cx+j*.05*door,h,cx+j*.24*W,H,cx+j*.21*W,H);
  const m=cx+j*door;
  box(g,j===1?m:0,0,Math.max(0,cx-door),H,'#091726');
  for(let i=0;i<7;i++){let x=m+j*(i*29);box(g,x,0,5,H,'#283946');box(g,x,0,2,H,'#8a6241')}
  box(g,m,0,3,H,'#ffcc68')
 }
 const top=h-.9*door;
 if(top>0){box(g,0,0,W,top,'#10212c');band(g,Math.floor(cx-door),Math.floor(top-7),round(door*2),6)}
 let w=Math.max(11,round(.11*Math.min(W,H)*(1-.59*open))),x=cx+door*.25*sin(t*1.1),y=h+(1-open)*H*.38;
 if(t<2.95)g.drawImage(runner[floor(t*9)%4],round(x-w/2),round(y-w*1.8),w,round(w*1.8));
 if(t>=2.95){let z=clamp((t-2.95)*1.1,0,1);let v=round(W*(.55+z*z*.62)),u=h+H*.16;rim(g,v-20,u,40,12,'#61413a');rim(g,v-13,u-5,24,8,'#233441');for(let i of [-15,10])box(g,v+i,u+3,6,4,'#ff6237')}
 if(t>3.15)box(g,0,0,W,H,'rgba(255,255,255,'+clamp((t-3.15)/1.3,0,1)+')');
 if(t>5.2){
  set('noise',true);
  panel('end','SIGNAL 031 / PART III COMPLETE','Part IV',
  '<p>The road runs along the cliff. His tail lights are already on the bend.</p><p>A second car idles beside you. The radio is tuned to <strong>103.1 MHz.</strong></p>'+
  '<pre>&gt; KEEP HIM IN SIGHT.</pre><p class="tiny">To be continued · '+S.shots+' pulses · '+S.files+'/6 files · Lamp '+(S.secret?1:0)+'/1</p>',
  [['Part IV: Slipstream',()=>{location.href='./part4.html'}],['Title',home],['Replay exit',sunlight],['Credits',credits]]);
  set('tools',true)
 }
}
function credits(){
 panel('credits','SIGNAL 031 / III','Gone East',
  '<p><strong>Created, written and directed by Clayton Bax</strong><br>ONYX Digital Intelligence</p>'+
  '<p>AI-assisted development<br>OpenAI / ChatGPT · Google / Gemini</p>'+
  '<p class="tiny">Development names from the project notes<br>ChatGPT · Astra 6.3<br>Gemini · Neon High and Auto</p>'+
  '<p>Special thanks to Will Crowther, Don Woods, Sandy and Laura, Dr Dennis G. Jerz and Ken Williams.</p>'+
  '<p>With thanks to the teams behind Quake, Unreal Tournament, Silent Hill, Colossal Cave Adventure, Metal Gear Solid, Command &amp; Conquer, Red Alert and Rusted Warfare.</p>'+
  '<p>To James Cameron, Gale Anne Hurd and the creators of Terminator, for making it a permanent part of my imagination for the past thirty years.</p>',
  [['Title',home]])
}
