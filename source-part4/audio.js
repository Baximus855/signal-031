let soundOn=true,ac=null,out,engine,engineLevel,wind,lo,scoreAt=0,beat=0;
function audioOn(){
 if(!soundOn)return;
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.42;out.connect(ac.destination);
   engine=ac.createOscillator();engine.type='sawtooth';engineLevel=ac.createGain();engineLevel.gain.value=0;
   let lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=430;engine.connect(lp);lp.connect(engineLevel);engineLevel.connect(out);engine.start();
   const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),z=buf.getChannelData(0),r=randomSequence(111);
   for(let i=0;i<z.length;i++)z[i]=r()*2-1;
   let wave=ac.createBufferSource();wave.buffer=buf;wave.loop=true;wind=ac.createGain();wind.gain.value=0;
   lo=ac.createBiquadFilter();lo.frequency.value=1300;wave.connect(lo);lo.connect(wind);wind.connect(out);wave.start()
  }
  if(ac.state!=='running')ac.resume().catch(()=>{})
 }catch{}
}
function note(f,end,len,vol,type='triangle',delay=0){
 if(!out||!soundOn||document.hidden||ac.state==='closed')return;
 const a=ac.currentTime+delay,o=ac.createOscillator(),v=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(end,a+len);
 v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(vol,a+.012);v.gain.exponentialRampToValueAtTime(.0001,a+len);
 o.connect(v);v.connect(out);o.start(a);o.stop(a+len+.02)
}
function callSign(){[220,220,164.81].forEach((n,i)=>{note(n,n,i===2?.58:.18,.22,'triangle',i*.31);note(n*2,n*2,i===2?.6:.21,.065,'sine',i*.31)})}
function motor(s,mode){
 if(!engineLevel||!wind||!engine)return;
 const t=ac.currentTime,run=mode==='race'&&s.phase==='road',sea=['sea','submerged','surface'].includes(mode);
 const gear=s.v<68?0:s.v<115?1:s.v<163?2:3;
 engine.frequency.setTargetAtTime(43+s.v*.59-gear*14+sin(s.t*29)*.8+(s.charging?20:0),t,.06);
 engineLevel.gain.setTargetAtTime(run?.125:mode==='count'?.054:0,t,.035);
 wind.gain.setTargetAtTime(run?.035+s.v*.00022+s.rough*.23:sea?.13+.07*sin(s.water*2.7):0,t,.07);
 if(!run||!soundOn||t<scoreAt)return;
 scoreAt=t+.151;
 const i=beat++%64,bass=[73.42,58.27,87.31,65.41][floor(i/16)];
 if(i%4===0){note(145,39,.18,.24,'sine');note(bass,bass,.27,.125)}
 if(i%4===2)note(bass*2,bass,.19,.052,'square');
 if(i%8===4)note(266,71,.17,.052,'sawtooth');
 if(i%2===1)note(4020,880,.05,.02,'sine');
 let j=[0,0,7,12,10,7,0,3,7,10,12,15,14,12,10,7][i%16];let f=bass*4*2**(j/12);
 if(i%4!==0)note(f,f,.27,.046,'triangle')
}
