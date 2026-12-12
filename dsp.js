'use strict';
// Signal 031. All audio in this story originates as 16 kHz PCM.
// A radix-2 FFT is used in both the reader and the postcard synthesiser.
const DSP = (() => {
  const RATE=16000, SIZE=1024, HOP=160, LOW=50, HIGH=330;
  const W=801, H=HIGH-LOW+1, LEN=HOP*(W-1);
  const win=Float64Array.from({length:SIZE},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(SIZE-1)));
  const rev=Uint16Array.from(win,(_,i)=>{
    let k=0; for(let j=1;j<SIZE;j*=2){k=(k<<1)|(i&1);i>>=1} return k;
  });
  const sin=win.map((_,i)=>Math.sin(-2*Math.PI*i/SIZE));
  const cos=win.map((_,i)=>Math.cos(-2*Math.PI*i/SIZE));
  function transform(a,b,inverse=false) {
    for(let i=0;i<SIZE;i++) {
      const k=rev[i];
      if(i<k){let tmp=a[i]; a[i]=a[k];a[k]=tmp;tmp=b[i];b[i]=b[k];b[k]=tmp}
    }
    for(let step=1;step<SIZE;step*=2) {
      const skip=SIZE/(step*2);
      for(let i=0;i<SIZE;i+=step*2){
        for(let m=i,k=0;m<i+step;m++,k+=skip){
          const x=cos[k], y=inverse?-sin[k]:sin[k], n=m+step;
          const u=x*a[n]-y*b[n], v=x*b[n]+y*a[n];
          a[n]=a[m]-u;b[n]=b[m]-v;a[m]+=u;b[m]+=v;
        }
      }
    }
    if(inverse) for(let j=0;j<SIZE;j++){a[j]/=SIZE;b[j]/=SIZE}
  }
  function spectrum(pcm){
    const re=new Float64Array(SIZE), im=new Float64Array(SIZE), values=new Float32Array(W*H);
    let mx=1e-18;
    for(let x=0;x<W;x++){
      const start=x*HOP-SIZE/2;
      for(let i=0;i<SIZE;i++)re[i]=win[i]*(pcm[start+i]||0);
      im.fill(0);transform(re,im);
      for(let k=LOW;k<=HIGH;k++){
        const e=re[k]*re[k]+im[k]*im[k];
        mx=Math.max(e,mx);values[(HIGH-k)*W+x]=e;
      }
    }
    for(let i=0;i<values.length;i++)values[i]=Math.max(0,Math.min(1,(10*Math.log10(values[i]/mx+1e-10)+41)/35));
    return values;
  }
  function synthesize(ink,seed=317){
    const wave=new Float64Array(LEN+SIZE), re=new Float64Array(SIZE), im=new Float64Array(SIZE);
    let mx=1e-12;
    for(let x=0;x<W;x++){
      re.fill(0);im.fill(0);
      for(let k=LOW;k<=HIGH;k++){
        const a=ink[(HIGH-k)*W+x];
        if(a<=.02) continue;
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const phase=(seed>>>22);
        re[k]=re[SIZE-k]=a*cos[phase];
        im[k]=a*sin[phase];im[SIZE-k]=-im[k];
      }
      transform(re,im,true);
      for(let i=0;i<SIZE;i++)wave[x*HOP+i]+=re[i]*win[i];
    }
    const signal=wave.subarray(SIZE/2,SIZE/2+LEN);
    for(const v of signal)mx=Math.max(mx,Math.abs(v));
    return Float32Array.from(signal,v=>Math.round(1343*v/mx)/32768);
  }
  function parseWav(buf){
    const dv=new DataView(buf);
    const ascii=i=>String.fromCharCode(...new Uint8Array(buf,i,4));
    if(buf.byteLength<44 || ascii(0)!=='RIFF' || ascii(8)!=='WAVE')throw Error('Expected a WAV file.');
    let ok=false;
    for(let p=12;p+8<=buf.byteLength;){
      const name=ascii(p),len=dv.getUint32(p+4,true);p+=8;
      if(p+len>buf.byteLength)break;
      if(name==='fmt '&&len>=16)ok=dv.getUint16(p,true)===1&&dv.getUint16(p+2,true)===2&&dv.getUint32(p+4,true)===RATE&&dv.getUint16(p+14,true)===16;
      if(name==='data'&&ok&&len===LEN*4){
        const a=new Float32Array(LEN), b=new Float32Array(LEN);
        for(let i=0;i<LEN;i++){
          a[i]=dv.getInt16(p+4*i,true)/32768;
          b[i]=dv.getInt16(p+4*i+2,true)/32768;
        }
        return [a,b];
      }
      p+=len+(len%2);
    }
    throw Error('Choose an eight-second stereo WAV made with Signal 031.');
  }
  function wav(left,right){
    const channels=right?2:1, n=channels*left.length*2;
    const bin=new ArrayBuffer(44+n), data=new DataView(bin);
    const four=(p,s)=>{for(let i=0;i<s.length;i++)data.setUint8(p+i,s.charCodeAt(i))};
    const i16=(p,n)=>data.setUint16(p,n,true),i32=(p,n)=>data.setUint32(p,n,true);
    four(0,'RIFF');i32(4,n+36);four(8,'WAVE');four(12,'fmt ');i32(16,16);
    i16(20,1);i16(22,channels);i32(24,RATE);i32(28,RATE*2*channels);i16(32,channels*2);i16(34,16);
    four(36,'data');i32(40,n);
    const wr=(p,x)=>data.setInt16(p,Math.max(-32768,Math.min(32767,Math.round(x*32768))),true);
    for(let j=0;j<left.length;j++){
      wr(44+j*2*channels,left[j]);
      if(right)wr(46+j*4,right[j]);
    }
    return bin;
  }
  function mix(left,right,delay,sign=-1){
    const output=new Float32Array(LEN), n=Math.round(delay*RATE/1000);
    for(let i=0;i<LEN;i++)output[i]=left[i]+sign*(right[i-n]||0);
    return output;
  }
  function rms(data){
    let sum=0; for(const x of data) sum+=x*x;
    return Math.sqrt(sum/data.length);
  }
  return {RATE,LEN,W,H,parseWav,wav,spectrum,synthesize,mix,rms};
})();
if(typeof module==='object') module.exports=DSP;

