let soundOn=true,ac=null,out,engine,engineLevel,wind,lo,scoreAt=0,beat=0;
function audioOn(){
 if(document.hidden||!soundOn)return;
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
  if(!ac.onstatechange)ac.onstatechange=syncTheme;
  if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().then(syncTheme).catch(syncTheme);
  syncTheme()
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

// "Redline 031" / 168 BPM. Render sixteen bars once. The tracker uses
// four-bit oscillators (16 levels per voice) before the gain envelopes.
function raceTheme(rate){
 const tick=rate*60/168/4,n=round(256*tick),pcm=new Float32Array(n),noise=randomSequence(3104);
 const hz=k=>440*2**((k-69)/12);
 const chip=x=>round((x+1)*7.5)/7.5-1;
 function play(step,key,length,volume,voice){
  const start=round(step*tick),len=round(length*tick),pitch=hz(key)/rate;
  let phase=0;
  for(let j=0;j<len;j++){
   const x=j/len,t=j/rate;
   phase+=pitch*(voice===1&&t>.11?1+.004*sin(36*t):1);
   phase-=floor(phase);
   const tri=1-4*abs(phase-.5);
   let wave;
   if(voice===0)wave=.74*tri+.26*(phase<.5?1:-1);
   else if(voice===1)wave=.47*tri+.53*(phase<.31?.69:-.31)*1.8;
   else wave=.70*tri+.30*(2*phase-1);
   const env=min(1,j/55,(len-j)/110)*(voice===2?(1-x)**2:1-.43*x);
   pcm[(start+j)%n]+=volume*chip(wave)*env
  }
 }
 function kit(step,drum,level){
  const start=round(step*tick),length=round(rate*[.215,.167,.056,.122][drum]);
  let prev=0;
  for(let j=0;j<length;j++){
   const t=j/rate,v=noise()*2-1,h=(v-prev)*.5;prev=v;
   const x=drum===0?sin(TAU*(49*t+2.63*(1-Math.exp(-t*52))))+.22*v*Math.exp(-510*t):
    drum===1?.54*v+.4*sin(TAU*(192*t+.63*(1-Math.exp(-44*t))))*Math.exp(-19*t):h;
   pcm[(start+j)%n]+=level*chip(clamp(x,-1,1))*(1-j/length)**3
  }
 }
 // D minor, B-flat, F, C. The second eight bars answer in the upper register.
 const roots=[38,34,41,36,38,34,36,33,34,36,38,41,34,36,33,33];
 const hooks=[
  [[0,69,2],[3,69,1],[4,72,2],[6,74,3],[10,72,2],[12,69,2],[14,65,1]],
  [[0,65,3],[4,62,2],[6,65,2],[9,70,2],[12,69,3]],
  [[0,69,2],[2,72,1],[4,77,3],[8,76,2],[10,72,2],[13,69,2]],
  [[0,67,3],[4,64,2],[7,67,2],[10,72,1],[12,74,3]],
  [[0,74,2],[2,77,2],[5,81,3],[9,77,2],[12,74,3]],
  [[0,76,2],[3,79,2],[6,76,2],[8,72,3],[12,67,2],[14,69,1]],
  [[0,74,4],[5,72,2],[8,69,2],[10,65,2],[13,64,2]],
  [[0,64,3],[4,69,3],[8,73,3],[12,76,2],[14,73,1]]
 ];
 for(let bar=0;bar<16;bar++){
  const start=bar*16,root=roots[bar],third=root===38?3:4;
  for(let i=0;i<16;i++){
   const s=start+i,fill=bar%4===3&&i>=12;
   if(i%4===0||i===11&&bar%2===1)kit(s,0,.48);
   if(i%8===4||fill&&i%2===0||bar===15&&i>=13)kit(s,1,i%8===4?.31:.18);
   if(i%2===0||bar>=8)kit(s,i%4===2?3:2,i%4===2?.15:.077);
   if(i%2===0||i===7||i===15)play(s,root+[0,0,12,0,0,0,7,12,0,0,12,0,7,0,12,7][i],i%4===0?1.7:.84,.25,0);
   if(i%2||bar>7)play(s,root+24+[0,third,7,12,7,third,7,12][i%8],.93,.102,2)
  }
  for(const [offset,note,len] of hooks[[0,1,2,3,0,1,5,7,4,5,6,2,4,5,7,7][bar]]){
   play(start+offset,note,len*.94,.233,1);
   play(start+offset+3,note,len*.91,.061,2)
  }
 }
 const seam=pcm[0]-pcm[pcm.length-1];
 for(let i=0;i<48;i++)pcm[pcm.length-1-i]+=seam*(1-i/48);
 return pcm
}

// One scheduled, gapless loop per menu visit. The hardware clock runs
// independently of the frame rate. Leave the radio and gameplay mix alone.
let titleBuffer=null,titleSource=null;
function syncTheme(){
 const on=soundOn&&ac?.state==='running'&&!document.hidden;
 const btn=$('mute');
 btn.setAttribute('aria-pressed',String(!!on));
 btn.setAttribute('aria-label',on?'Mute sound':mode==='title'?'Play music':'Enable sound');
 $('waves').setAttribute('d',on?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6l-6 6');
 const menu=mode==='title'||mode==='help'||mode==='intro';
 if(!menu||!out){
  if(titleSource){
   const {source,level}=titleSource,t=ac.currentTime;
   level.gain.cancelScheduledValues(t);level.gain.setTargetAtTime(0,t,.024);
   source.stop(t+.14);titleSource=null
  }
  return
 }
 if(!on||titleSource)return;
 if(!titleBuffer){
  const samples=raceTheme(22050);
  titleBuffer=ac.createBuffer(1,samples.length,22050);
  titleBuffer.getChannelData(0).set(samples)
 }
 const source=ac.createBufferSource(),level=ac.createGain();
 source.loop=true;source.buffer=titleBuffer;
 level.gain.value=0;level.gain.setTargetAtTime(.89,ac.currentTime,.055);
 source.connect(level);level.connect(out);
 source.onended=()=>{source.disconnect();level.disconnect()};
 source.start();titleSource={source,level}
}
function titleAudioEvents(){
 const btn=$('mute');
 btn.onclick=()=>{
  const playing=soundOn&&ac?.state==='running';
  soundOn=!playing;
  if(!playing)audioOn();
  if(out){
   out.gain.cancelScheduledValues(ac.currentTime);
   out.gain.setTargetAtTime(playing?0:.42,ac.currentTime,.008)
  }
  syncTheme()
 };
 // The sound button owns its click. Never unlock on its pointerup and
 // then immediately mute on the synthetic click fired by mobile browsers.
 const unlock=e=>{
  if((e.type==='keydown'&&(e.repeat||e.ctrlKey||e.altKey||e.metaKey))||
     btn.contains(e.target)||document.hidden||!soundOn||ac?.state==='running')return;
  audioOn()
 };
 for(const type of ['pointerup','touchend','click','keydown'])
  document.addEventListener(type,unlock,{capture:true,passive:true});
}
