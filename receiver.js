'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const E=id=>document.getElementById(id);
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const {RATE,LEN,W,H}=DSP;
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let stage=0,resumeAt=0,station=null,archive=null,original=null,staticNoise;
const part1Key='onyx.signal031.part1.v1';
let mastered,decodedMap,view='wave',zoomSpec=false,solved=false,part1Done=false,studioData;
try{part1Done=localStorage.getItem(part1Key)==='solved'||!!localStorage.getItem('onyx.signal031.lightbelow.v1')}catch(e){}
let sound=true,ac=null,out=null,voice=null,zero=0,pending=null;
let harbour = null;
let hints=[0,0,0,0], busy=false, lastWord='';
const stations=[909,968,1031];
const tracks=[];
const forEachPage=(fn)=>$$('.scene').forEach(fn);
const intro=E('start').querySelector('span');
const fps=1000/32;
let previous=-1, particles=[];
const random=(()=>{let n=71;return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}})();
function icon(name){return '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'}
function studioPlay(active){
  E('playMine').innerHTML=icon(active?'pause':'play')+'<span>'+(active?'Stop':'Listen')+'</span>';
}
function updateSound(){
  E('sound').setAttribute('aria-pressed',sound);
  E('sound').innerHTML=icon(sound?'volume':'mute')+'<span>Sound '+(sound?'on':'off')+'</span>';
}
function readyAudio(){
  if(!sound)return;
  try{
    if(!ac){
      ac=new (window.AudioContext||window.webkitAudioContext)();
      out=ac.createGain();out.gain.value=.56;out.connect(ac.destination);
    }
    if(ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{});
  }catch(e){sound=false;updateSound()}
}
function mixHarbour(){
  if (!harbour) return;
  const idle = stage === 0;
  const tuning = stage === 1;
  const hasSignal = tuning && station?.idx === 2;
  const level = idle ? 1 : tuning ? (hasSignal ? .57 - .49 * station.tone : .57) : 0;
  harbour.mix(sound && !document.hidden ? level : 0);
}
function startHarbour(){
  if (harbour || !sound || !ac || stage > 1 || document.hidden) return;
  try {
    harbour = createHarbour(ac, out);
    mixHarbour();
    harbour.powerOn();
    E('harbourHint').hidden = true;
  } catch (error) {
    // The receiver can still play its tapes if ambience fails to initialise.
    console.warn('Harbour sound unavailable', error);
  }
}
document.addEventListener('click', event => {
  if (stage !== 0 || !sound || event.target.closest('#sound, #start')) return;
  readyAudio();
  startHarbour();
});
function silence(){
  if(pending)clearTimeout(pending);pending=null;
  if(voice&&ac){
    const t=ac.currentTime,src=voice;
    src.vol.gain.cancelScheduledValues(t);src.vol.gain.setTargetAtTime(0,t,.009);
    src.onended=null;try{src.stop(t+.055)}catch(e){}
  }
  voice=null;
  document.body.classList.remove('running');
  if(stage===5)studioPlay(false);
}
function play(data,vol=1,loop=true,sync=true){
  silence();
  if(!ac||!data||!sound||document.hidden)return;
  const buf=ac.createBuffer(1,data.length,RATE);
  buf.copyToChannel(data,0);
  const src=ac.createBufferSource();src.buffer=buf;src.loop=loop;
  const a=ac.currentTime;
  if(!sync)zero=a;
  src.vol=ac.createGain();src.vol.gain.value=0;src.vol.gain.setTargetAtTime(vol,a,.017);
  src.connect(src.vol).connect(out);src.start(a,Math.max(0,(a-zero)%buf.duration));voice=src;
  if(stage!==0&&stage!==4)document.body.classList.add('running');
  src.onended=()=>{if(voice===src){voice=null;document.body.classList.remove('running');if(stage===5)studioPlay(false)}};
}
function chime(completed=false){
  if(!sound||!ac)return;
  const seq=completed?[220,329.63,440,554.37,659.25,880]:[330,440];
  seq.forEach((f,i)=>{
    const o=ac.createOscillator(), a=ac.createGain(), t=ac.currentTime+i*(completed?.19:.09);
    o.frequency.value=f;o.type='sine';
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(completed?.11:.055,t+.012);
    a.gain.exponentialRampToValueAtTime(.0001,t+(completed?2.6:.45));
    o.connect(a).connect(out);o.start(t);o.stop(t+2.7)
  })
}
function setSound(yes) {
  sound=yes;updateSound();
  if(sound){
    readyAudio();if(out)out.gain.setTargetAtTime(.56,ac.currentTime,.015);
    if(stage<=1)startHarbour();
    if(stage>0&&stage<4)audition(true);else if(stage!==0)chime();
  }else{if(out)out.gain.setTargetAtTime(0,ac.currentTime,.015);silence()}
  E('harbourHint').hidden = !!harbour || !sound;
  mixHarbour();
}
E('sound').onclick=()=>setSound(!sound);
function audition(fresh=false){
  if(!sound||!ac||!original||document.hidden)return;
  if(fresh)zero=ac.currentTime;
  if(pending)clearTimeout(pending);
  const fn=()=>{
    pending=null;
    if(stage===1)play(station.samples,station.tone===0?.85:.56);
    else if(stage===2)play(mastered,.38);
    else if(stage===3)play(mastered,2.65);
  };
  if(fresh)fn();else pending=setTimeout(fn,28)
}
document.addEventListener('visibilitychange',()=>{
  mixHarbour();
  if(document.hidden){silence();if(ac)ac.suspend().catch(()=>{})}
  else if(sound&&ac){readyAudio();audition(true)}
});
function initTape(pair){
  [original,archive]=pair;
  let low=0;
  staticNoise=Float32Array.from({length:LEN},(_,i)=>{
    const x=random()*2-1;low=low*.91+x*.09;
    return (.065*low+.034*x)*(.7+.22*Math.cos(i*.00077)+.12*Math.cos(i*.00023));
  });
  [[1.13,.32,.36],[1.16,1.16],[.38,.38,1.12]].forEach((lengths,n)=>{
    if(n===2){tracks[n]=original;return}
    const pcm=Float32Array.from(staticNoise,x=>x*1.65);
    let start=.86;
    for(const len of lengths){
      for(let j=0;j<(len+.55)*RATE;j++){
        const t=j/RATE, x=t*Math.PI*2*(n===0?185:246.94);
        pcm[Math.round(start*RATE)+j]+=.34*Math.min(1,t/.055)*Math.exp(-Math.max(0,t-len)*13)*(Math.sin(x)+.55*Math.sin(1.5*x)+.33*Math.sin(2.01*x));
      }
      start+=len+.59;
    }
    tracks[n]=pcm;
  });
}
let loadJob;
function prepare(){
  if(!loadJob)loadJob=fetch('Needle-Point.wav').then(r=>{if(!r.ok)throw Error('Unavailable');return r.arrayBuffer()}).then(b=>initTape(DSP.parseWav(b))).then(()=>true).catch(()=>{loadJob=null;return false});
  return loadJob;
}
prepare();
function setupCanvas(c,ratio=Math.min(2,window.devicePixelRatio||1)){
  const w=c.clientWidth,h=c.clientHeight;
  if(!w||!h)return null;
  c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);
  const g=c.getContext('2d');g.setTransform(ratio,0,0,ratio,0,0);
  return {w,h,g};
}
// Render the energy of the actual samples in every time slot on the scope.
function waveform(id,pcm,colour='#95e3c8',zoom=1,delta=0){
  const env=setupCanvas(E(id));if(!env)return;
  const {w,h,g}=env, count=Math.floor(w/2), inc=pcm.length/count,mid=h/2;
  g.fillStyle=colour;g.globalAlpha=.36;g.fillRect(0,mid,w,1);g.globalAlpha=1;
  g.shadowColor=colour+'51';g.shadowBlur=3;
  for(let j=0;j<count;j++){
    let total=0,peak=0;
    const start=Math.floor(j*inc)-delta, end=Math.floor((j+1)*inc)-delta;
    for(let i=start;i<end;i++){
      const x=pcm[i]||0;total+=x*x;peak=Math.max(peak,Math.abs(x))
    }
    const v=Math.min(.99,zoom*(Math.sqrt(total/(end-start))*1.62+peak*.4));
    const size=Math.max(.65,v*mid);
    g.fillRect(j*w/count,mid-size,1.32,2*size)
  }
}
function plot(canvas,values,firstColumn=0){
  const temp=document.createElement('canvas');temp.width=W;temp.height=H;
  const ctx=temp.getContext('2d'),data=ctx.createImageData(W,H);
  const colours=[[8,25,27],[13,51,51],[66,143,126],[159,223,183],[255,234,171],[255,246,211]];
  for(let i=0;i<values.length;i++){
    const p=Math.min(4.99999,values[i]*5),k=Math.floor(p);
    for(let j=0;j<3;j++)data.data[4*i+j]=(1-p+k)*colours[k][j]+(p-k)*colours[k+1][j];
    data.data[i*4+3]=255;
  }
  ctx.putImageData(data,0,0);
  const env=setupCanvas(canvas);if(!env)return;
  const {g,w,h}=env;
  g.imageSmoothingQuality='high';g.drawImage(temp,firstColumn,0,W-firstColumn,H,0,0,w,h)
}
function gauge(isFM){
  const env=setupCanvas(E(isFM?'ruler':'msRuler'));if(!env)return;
  const {g,w,h}=env;
  const from=isFM?880:-500,to=isFM?1080:500,step=isFM?5:20;
  const p=+E(isFM?'freq':'delay').value;
  const map=x=>9+(x-from)/(to-from)*(w-18);
  const pos=map(p);
  g.font=(w<295?'12':'13')+'px Mono, monospace';g.textBaseline='bottom';g.textAlign='center';
  for(let v=from;v<=to;v+=step){
    const x=map(v), strong=isFM?(v%40===0):(v%100===0);
    g.fillStyle=strong?'#f5e4c6':'#91a8a3';
    const l=strong?18:((v-from)%(step*2)===0?11:7);
    g.fillRect(x-.5,30-l,strong?1.4:.85,l);
    if((isFM&&strong&&(w>=181||[880,960,1080].includes(v)))||(!isFM&&(v%250===0))){
      const label=isFM?String(v/10):String(v);
      const half=g.measureText(label).width/2;
      g.fillText(label,clamp(x,half,w-half),h-1);
    }
  }
  if(isFM){
    for(const f of stations){
      const x=map(f);g.fillStyle='#ffc071';
      g.beginPath();g.moveTo(x-4,2);g.lineTo(x+4,2);g.lineTo(x,9);g.closePath();g.fill()
    }
  }else{
    if(w>=205)for(const f of [-250,250])g.fillText((f<0?'−':'+')+'250',map(f),h-1);
  }
  g.fillStyle='#ff6333';g.shadowColor='#ff612cb2';g.shadowBlur=6;
  g.fillRect(pos-1.5,0,3,35);g.fillRect(pos-6,30,12,6)
}
function tune(announce=true){
  const input=E('freq'),v=+input.value;
  let idx=0;
  for(let i=1;i<stations.length;i++)if(Math.abs(v-stations[i])<Math.abs(v-stations[idx]))idx=i;
  let dist=Math.abs(v-stations[idx]),tone=clamp(1-dist/14,0,1);
  const samples=dist===0?tracks[idx]:(tone===0?staticNoise:Float32Array.from(staticNoise,(x,i)=>x*(1-tone)*2.5+tracks[idx][i]*tone*tone));
  const names=['Long · short · short','Long · long','Short · short · long'];
  station={samples,idx,dist,tone};
  mixHarbour();
  E('mhz').textContent=(v/10).toFixed(1);
  E('identity').textContent=dist<4?names[idx]:(tone>0?'Weak signal':'Static');
  input.setAttribute('aria-valuetext',(v/10).toFixed(1)+' megahertz, '+E('identity').textContent);
  $$('.strength i').forEach((el,i)=>el.classList.toggle('lit',i<Math.round(tone*5)));
  waveform('signalWave',samples,'#a6efcf',1.15);gauge(true);
  if(announce)audition();
}
function align(announce=true){
  const d=+E('delay').value;
  mastered=DSP.mix(original,archive,d);
  const db=20*Math.log10(Math.max(DSP.rms(mastered),1e-7));
  E('rms').textContent='Mix '+db.toFixed(1).replace('-','−')+' dBFS';
  E('offset').textContent=(d>0?'+':'')+d+' ms';
  E('delay').setAttribute('aria-valuetext',d+' milliseconds, mix '+db.toFixed(1)+' decibels');
  waveform('oldWave',archive,'#ffae70',1.27,Math.round(d*RATE/1000));
  gauge(false);
  if(announce)audition();
}
function recovered(show){
  view=show;
  const spec=show==='spec', c=E('recovered');
  $$('.switches button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.show===show));
  const zoom=spec&&zoomSpec;
  E('zoomSpec').hidden=!spec;
  E('zoomSpec').textContent=zoom?'Full spectrogram':'Zoom lettering';
  E('zoomSpec').setAttribute('aria-pressed',String(zoom));
  c.parentElement.classList.toggle('zoomed',zoom);
  if(spec){
    if(!decodedMap)decodedMap=DSP.spectrum(mastered);
    plot(c,decodedMap,zoom?279:0);
    c.setAttribute('aria-label','A lighthouse. The sound reads Thank you, user. You activated ONYX.');
    E('unit').textContent='0.78–5.16 kHz';
  }else{
    waveform('recovered',mastered,'#95e3c8',31);
    c.setAttribute('aria-label','Waveform of the isolated hiss');
    E('unit').textContent='Amplitude';
  }
}
function render(){
  if(stage===1)tune(false);
  if(stage===2){waveform('nowWave',original,'#a6efcf',1.27);align(false)}
  if(stage===3)recovered(view);
  if(stage===4)plot(E('keepsake'),decodedMap);
  if(stage===5&&studioData)plot(E('created'),studioData.map);
}
function go(next){
  silence();
  stage=next;
  if(next)resumeAt=stage;
  intro.textContent=resumeAt?'Resume':'Tune in';
  document.body.dataset.scene=String(stage);
  forEachPage((s,i)=>s.hidden=i!==stage);
  E('footSteps').hidden=!stage;$('.coverFoot').hidden=!!stage;
  $$('.progress i').forEach((e,i)=>e.classList.toggle('on',i<stage));
  E('back').textContent=stage===1?'Title':(stage===5?'Case file':'Back');
  E('reset').textContent=stage===5?'Restart game':'Restart';
  if(stage!==5)$$('.feedback').forEach(t=>{t.textContent=''});
  if(stage===2){decodedMap=null;zoomSpec=false}
  if(stage===5)compose();
  render();mixHarbour();scrollTo({left:0,top:0,behavior:'instant'});
  $('#scene'+stage+' h'+(stage===0?'1':'2')).focus({preventScroll:true});
  if(stage===4)chime(true);
  else if(stage&&stage!==5)audition(true);
}
function message(n,msg){E('tip'+n).textContent=msg}
function startOver(){
  resumeAt=0;stage=0;solved=false;
  E('freq').value='950';E('delay').value='0';E('name').value='';
  view='wave';hints=[0,0,0,0];decodedMap=null;
  go(0)
}
E('brand').addEventListener('click',()=>window.open('https://x.com/OnyxAudit','_blank','noopener'));
E('back').onclick=()=>{if(stage>0)go(stage-1)};
E('reset').onclick=()=>{if(stage===1)startOver();else askRestart()};
E('start').onclick=async()=>{
  if(busy)return;busy=true;
  readyAudio();startHarbour();intro.textContent='Tuning…';
  try{
    if(!original&&!(await prepare())){
      E('boot').textContent='The tape didn’t load.';
      E('refreshReceiver').hidden=false;
      intro.textContent='Try again';
      return;
    }
    E('boot').textContent='';
    E('refreshReceiver').hidden=true;
    go(resumeAt||1);
  }finally{busy=false}
};
for(const id of ['freq','delay']){
  const slider=E(id),fm=id==='freq';
  let dragging=false;
  const adjust=()=>{message(fm?1:2,'');if(fm)tune();else align()};
  slider.addEventListener('pointerdown',()=>{dragging=true;readyAudio()});
  slider.addEventListener('input',adjust);
  const release=()=>{
    if(!dragging)return;dragging=false;
    if(fm&&station.dist<=4){slider.value=stations[station.idx];adjust()}
    if(!fm&&Math.abs(+slider.value-310)<=15){slider.value=310;adjust()}
  };
  slider.addEventListener('pointerup',release);
  slider.addEventListener('pointercancel',()=>{dragging=false});
  slider.addEventListener('change',release);
}
$$('[data-adjust]').forEach(b=>b.onclick=()=>{
  const el=stage===1?E('freq'):E('delay');
  el.value=String(+el.value+Number(b.dataset.adjust));
  el.dispatchEvent(new Event('input'))
});
E('lock').onclick=()=>{
  if(station.dist>4)return message(1,'The dial is between stations. Try one of the three markers above the scale.');
  E('freq').value=stations[station.idx];tune(false);
  if(station.idx!==2)return message(1,'That rhythm belongs to another station. Look for two short notes, then one long note.');
  chime();go(2)
};
E('extract').onclick=()=>{
  const d=+E('delay').value;
  if(DSP.rms(mastered)>.012)return message(2,Math.abs(d-310)<=50?'Almost. Use the '+(d<310?'+':'−')+' key to nudge the archive until the mix drops below −40 dBFS.':('The archive is still '+(d<310?'early. Move it to the right.':'late. Move it to the left.')));
  view='wave';chime();go(3);
};
$$('[data-show]').forEach(b=>b.onclick=()=>{
  message(3,'');const prev=view;
  recovered(b.dataset.show);
  if(view==='spec'&&prev==='wave'&&!reduce.matches&&E('recovered').animate)
    E('recovered').animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:1150,easing:'ease-out'})
});
E('zoomSpec').onclick=()=>{
  zoomSpec=!zoomSpec;
  recovered('spec')
};
E('sign').onsubmit=e=>{
  e.preventDefault();
  const name=E('name').value.toUpperCase().replace(/[^A-Z]/g,'');
  if(view!=='spec')return message(3,'Switch to the spectrogram to see the signature first.');
  if(name!=='ONYX')return message(3,name==='USER'?'Look between the two lines at the bottom of the spectrogram.':'Look along the bottom of the spectrogram for a four-letter name.');
  solved=true;part1Done=true;try{localStorage.setItem(part1Key,'solved')}catch(e){}go(4)
};
E('make').onclick=()=>go(5);
if(E('part2'))E('part2').onclick=()=>{try{localStorage.setItem(part1Key,'solved')}catch(e){}location.href='./part2.html?from=radio'};
const clues=[[],[
  'There are three little triangles above the scale. Try the one furthest to the right.',
  'Tune to 103.1 MHz. Check the three notes and lock the signal.'
],[
  'Delay the archive. Watch for a sudden fall in the mix level as the rain cancels.',
  'Set the delay to +310 ms. The + and − keys move the tape by 10 ms.'
],[
  'A waveform shows how loud the sound gets. A spectrogram separates the pitches. Try that view.',
  'The name between the two lines is ONYX.'
]];
$$('.help').forEach(b=>b.onclick=()=>message(stage,clues[stage][Math.min(1,hints[stage]++)]));

function dialog(title,html,label='Got it',action=null){
  E('modalTitle').textContent=title;E('notes').innerHTML=html;
  E('ok').textContent=label;E('ok').onclick=()=>{E('modal').close();if(action)action()};
  if(!E('modal').open){silence();E('modal').showModal()}
  E('modal').scrollTop=0;
}
function showNotes(){
  if(stage===4||stage===5)return proof();
  dialog('How to play',
    '<p>Find the right station, compare two recordings and identify who signed the transmission.</p>'+
    '<p>Drag the dial, or use <strong>+</strong> and <strong>−</strong> for fine adjustments. Both sliders also respond to the arrow keys.</p>'+
    '<p>You can play in silence. The waveforms and captions carry every clue. Tap <strong>Hint</strong> once for a nudge and again for the answer.</p>'+
    '<p class="fine">Needle Point and its history are fictional. The audio is original. The receiver works directly on the recording.</p>'+
    '<p><a href="./refresh.html">Refresh receiver</a> if your browser is showing an older recording.</p>'+
    '<p id="installNote" class="fine" aria-live="polite"></p><button class="plain" hidden id="installNow">Install Signal 031</button>'+
    (solved?'<p><a id="goStudio" href="#">Open signal studio</a></p>':'')+
    ((solved||part1Done)?'<p><a href="./part2.html?from=radio">Part II · The light below</a></p>':''),stage?'Resume':'Got it');
  if(window.showInstallInfo)window.showInstallInfo();
  if(E('goStudio'))E('goStudio').onclick=e=>{e.preventDefault();E('modal').close();go(5)}
}
function askRestart(){
  dialog('Rewind the case?','<p>This resets the radio and takes you back to the opening screen.</p><p><button id="stay" class="plain">Keep playing</button></p>','Restart',startOver);
  E('stay').onclick=()=>E('modal').close()
}
function proof(){
  dialog('Check my work',
  '<p>The WAV contains two tracks. The left is today’s broadcast. The right is the original weather, made from scratch for the story.</p>'+
  '<p>Delay the right channel by <strong>310 ms</strong> (4,960 samples at 16 kHz). Invert it and add it to the left. Keep the tracks at equal gain.</p>'+
  '<p>The identical rain cancels. The remaining hiss is a drawing made of tones. Time runs across the page, pitch runs upwards, and the louder a tone is, the brighter it appears.</p>'+
  '<p class="fine">To check it in an audio editor, use a linear spectrogram with a 1,024-sample Hann window, a 10 ms hop and a range of about 780 to 5,160 Hz. Set the display floor 41 dB below the peak.</p>'+
  '<p><a href="Needle-Point.wav" download="Needle-Point.wav">Download original stereo WAV</a></p>'+
  '<p><a id="clean" download="Signal-031-isolated.wav" href="#">Save isolated sound</a></p>');
  E('clean').onclick=e=>{e.preventDefault();saveBuffer(DSP.wav(Float32Array.from(mastered,v=>v*10)),'Signal-031-isolated.wav')};
}
E('about').onclick=showNotes;E('how').onclick=showNotes;E('showProof').onclick=proof;
E('dismiss').onclick=()=>E('modal').close();
E('modal').addEventListener('click',e=>{if(e.target===E('modal'))E('modal').close()});
E('modal').addEventListener('close',()=>{
  if(sound&&ac){readyAudio();if(stage>0&&stage<4)audition(true)}
});
function saveBuffer(buf,name){
  const a=document.createElement('a'), blob=new Blob([buf],{type:'audio/wav'}),url=URL.createObjectURL(blob);
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function fieldText(id){return E(id).value.trim().toUpperCase()}
function getScore(a,b,c){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const pen=canvas.getContext('2d',{willReadFrequently:true});
  pen.fillStyle='white';pen.textAlign='center';
  function label(msg,centre,height,maxWidth){
    if(!msg)return;
    pen.font='700 110px Cond, sans-serif';
    pen.textBaseline='alphabetic';
    const m=pen.measureText(msg);
    const hasBox=(m.actualBoundingBoxAscent||0)+(m.actualBoundingBoxDescent||0)>0;
    const hh=hasBox?(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent):78;
    const boxW=(m.actualBoundingBoxRight||0)+(m.actualBoundingBoxLeft||0);
    const ww=boxW>0?boxW:(m.width||msg.length*50);
    pen.save();pen.translate(W/2,centre);pen.scale(Math.min(maxWidth/ww,height/hh*1.47),height/hh);
    if(hasBox){
      pen.fillText(msg,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
    }else{
      pen.textBaseline='middle';
      pen.fillText(msg,0,4);
    }
    pen.restore()
  }
  if(a&&b){label(a,64,74,610);label(b,156,74,610)}
  else label(a||b,111,142,610);
  label(c||'031',239,42,390);
  for(let n=0;n<2;n++){
    pen.fillRect(n?625:71,237,105,4);
    for(let i=0;i<5;i++){
      const r=[9,18,28,18,9][i];pen.fillRect((n?755:43)+(i-2)*8,141-r,4,2*r)
    }
  }
  const data=pen.getImageData(0,0,W,H).data;
  return Float32Array.from({length:W*H},(_,j)=>data[4*j+3]/255)
}
function compose(){
  if(stage!==5)return;
  const values=['line1','line2','author'].map(fieldText);
  const key=JSON.stringify(values);
  if(studioData&&key===lastWord){plot(E('created'),studioData.map);return}
  if(!values[0]&&!values[1]){
    studioData=null;lastWord='';
    setupCanvas(E('created'));message(5,'Write at least one line to make a signal.');return;
  }
  const score=getScore(...values);
  const residual=DSP.synthesize(score);
  const pair=DSP.wav(DSP.mix(residual,archive,310,1),archive);
  const [left,right]=DSP.parseWav(pair);
  const map=DSP.spectrum(DSP.mix(left,right,310));
  studioData={pair,map,left};lastWord=key;
  plot(E('created'),map);
  E('created').setAttribute('aria-label',values.join(' '));
}
let composer=0;
$$('.fields input').forEach(e=>e.addEventListener('input',()=>{
  silence();message(5,'');clearTimeout(composer);composer=setTimeout(compose,180)
}));
function composeNow(){
  clearTimeout(composer);compose();return !!studioData;
}
E('save').onclick=()=>{
  if(!composeNow())return;
  saveBuffer(studioData.pair,'Signal-031-postcard.wav');
};
E('playMine').onclick=()=>{
  if(voice){silence();return}
  if(!composeNow())return;
  if(!sound){sound=true;updateSound()}readyAudio();
  if(ac){play(studioData.left,.58,false,false);studioPlay(true)}
};
E('readMine').onclick=()=>{
  dialog('Read a WAV','<p>Choose a stereo WAV exported from this studio. The desk will cancel the rain and read the result. The file stays on your device.</p>'+
    '<input type="file" id="localFile" accept=".wav,audio/wav,audio/x-wav" aria-label="Choose a stereo WAV">'+
    '<div class="trace large" style="margin-top:18px" hidden id="fileWrap"><canvas id="localMap" aria-label="Decoded audio"></canvas></div><p role="status" id="fileStatus"></p>');
  E('localFile').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    const status=E('fileStatus'),wrap=E('fileWrap');wrap.hidden=true;
    try{
      if(file.size>3000000)throw Error('Choose a WAV exported by Signal 031.');
      const [a,b]=DSP.parseWav(await file.arrayBuffer());
      const clean=DSP.mix(a,b,310);
      if(DSP.rms(clean)>.02||DSP.rms(clean)<1e-7)throw Error('No matching signal found. Use a WAV exported by the studio.');
      wrap.hidden=false;plot(E('localMap'),DSP.spectrum(clean));status.textContent='Stereo signal recovered.';
    }catch(err){status.textContent='Use an unmodified stereo WAV from Signal 031.'}
  }
};
function atmosphere(){
  const layer=E('art'), node=E('coast'),glow=E('glow'),w=layer.clientWidth,h=layer.clientHeight;
  const fits=getComputedStyle(node).objectPosition.split(' ').map(p=>parseFloat(p)/100);
  const s=Math.max(w/1672,h/941);
  glow.style.left=((w-s*1672)*fits[0]+1282*s)+'px';
  glow.style.top=((h-s*941)*fits[1]+232*s)+'px';
  const weather=E('weather');
  weather.width=weather.clientWidth;weather.height=weather.clientHeight;
  particles=Array.from({length:Math.min(300,Math.floor(weather.width*.175))},()=>({
    x:random()*weather.width,y:random()*weather.height,z:.23+random()*.76
  }))
}
function film(ms){
  if(ms-previous>fps){
    const delta=Math.min(53,ms-previous);previous=ms;
    if(!reduce.matches){
      const weather=E('weather'),g=weather.getContext('2d');
      g.clearRect(0,0,weather.width,weather.height);
      if(!stage){
        g.strokeStyle='rgba(204,224,207,.19)';g.lineWidth=.7;g.beginPath();
        for(let p of particles){
          p.x-=delta*.175*p.z;p.y+=delta*.43*p.z;
          if(p.y>weather.height){p.y=-14;p.x=Math.random()*weather.width}
          if(p.x<-10)p.x=weather.width+6;
          const l=13*p.z;
          g.moveTo(p.x,p.y);g.lineTo(p.x-.4*l,p.y+l)
        }
        g.stroke()
      }
      if(voice&&ac){
        const t=(ac.currentTime-zero)%8;
        $$('#scene'+stage+' .cursor').forEach(c=>c.style.left=(t/8*100)+'%')
      }
    }
  }
  requestAnimationFrame(film)
}
let resizeJob;
function resize(){
  clearTimeout(resizeJob);
  resizeJob=setTimeout(()=>{
    atmosphere();render();
    if(stage===5&&E('fileWrap')&&!E('fileWrap').hidden&&E('localFile').files.length)E('localFile').onchange({target:E('localFile')})
  },85)
}
window.addEventListener('resize',resize);
document.fonts.load('700 110px Cond').then(()=>{if(stage===5){lastWord='';compose()}});
document.fonts.ready.then(()=>render());
atmosphere();requestAnimationFrame(film);


let revokeBonus = null;
E('sideB').onclick=async()=>{
  dialog('Side B','<p>A second transmission arrived on the same frequency. Try listening before you look.</p>'+
      '<audio id="listenB" controls preload="auto" aria-label="Play Side B"></audio>'+
      '<div class="bActions"><button class="plain" id="scanB" disabled>Reveal the picture</button><a id="saveB" hidden download="Side-B.wav">Save Side B</a></div>'+
      '<div id="viewB" class="trace large" hidden><canvas id="mapB" aria-label="Decoded picture from Side B"></canvas></div>'+
      '<p class="fine" id="statusB" role="status"></p>','Close');
  const listen=E('listenB'),status=E('statusB'),show=E('scanB');
  try{
    const bin=await sideTape();
    if(!listen.isConnected||!E('modal').open)return;
    const [l,r]=DSP.parseWav(bin), residual=DSP.mix(l,r,310);
    const u=URL.createObjectURL(new Blob([bin],{type:'audio/wav'}));
    revokeBonus=()=>{listen.pause();listen.removeAttribute('src');listen.load();URL.revokeObjectURL(u)};
    listen.src=u;E('saveB').href=u;E('saveB').hidden=false;show.disabled=false;
    let picture;
    show.onclick=()=>{
      const frame=E('viewB');
      frame.hidden=!frame.hidden;
      show.textContent=frame.hidden?'Reveal the picture':'Hide the picture';
      status.textContent=frame.hidden?'':'For the second layer, listen to the length of each note in Morse.';
      if(!frame.hidden){
        if(!picture)picture=DSP.spectrum(residual);
        plot(E('mapB'),picture);
        E('mapB').setAttribute('aria-label','Laughing in satire. Signed Onyx.');
      }
    };
  }catch(err){status.textContent='The second tape could not be read. Close the window and try again.'}
};
E('modal').addEventListener('close',()=>{if(revokeBonus){revokeBonus();revokeBonus=null}});

async function sideTape(){
  const r=await fetch('./Side-B.wav');
  if(!r.ok)throw Error('Unavailable');
  return r.arrayBuffer()
}
