/* ================= AUDIO ================= */
const SET={music:true,sfx:true,mv:.7,sv:1,vel:1,fx:true,shake:true,conf:false,tips:true,lang:'es'};
try{Object.assign(SET,JSON.parse(localStorage.getItem('tdn-set')||'{}'))}catch(e){}
const saveSet=()=>{try{localStorage.setItem('tdn-set',JSON.stringify(SET))}catch(e){}};
const A={ac:null};
function ainit(){
  if(A.ac){if(A.ac.state==='suspended')A.ac.resume();return}
  try{A.ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const ac=A.ac,comp=ac.createDynamicsCompressor();comp.connect(ac.destination);
  A.out=ac.createGain();A.out.gain.value=.85;A.out.connect(comp);
  A.sfx=ac.createGain();A.sfx.gain.value=SET.sfx?SET.sv:0;A.sfx.connect(A.out);
  A.mus=ac.createGain();A.mus.gain.value=SET.music?SET.mv:0;A.mus.connect(A.out);
  A.rev=ac.createConvolver();const L=ac.sampleRate*3.2,ir=ac.createBuffer(2,L,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.6)}
  A.rev.buffer=ir;A.rg=ac.createGain();A.rg.gain.value=.5;A.rev.connect(A.rg);A.rg.connect(A.out);
  A.nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const nd=A.nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  musStart();
}
function envG(t,a,pk,d,dest,rv){const g=A.ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(dest);if(rv){const s=A.ac.createGain();s.gain.value=rv;g.connect(s);s.connect(A.rev)}return g}
function osc(type,f,dur,pk,o={}){if(!A.ac)return;const t=(o.t??A.ac.currentTime)+(o.at||0),os=A.ac.createOscillator();os.type=type;os.frequency.setValueAtTime(f,t);if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t+dur);if(o.det)os.detune.value=o.det;
  let n=os;if(o.lp){const b=A.ac.createBiquadFilter();b.type='lowpass';b.frequency.value=o.lp;os.connect(b);n=b}
  n.connect(envG(t,o.a||.004,pk,dur,o.dest||A.sfx,o.rv));os.start(t);os.stop(t+dur+(o.a||.004)+.05)}
function nz(dur,pk,o={}){if(!A.ac)return;const t=(o.t??A.ac.currentTime)+(o.at||0),s=A.ac.createBufferSource();s.buffer=A.nb;const b=A.ac.createBiquadFilter();b.type=o.type||'lowpass';b.frequency.setValueAtTime(o.f||1000,t);if(o.f2)b.frequency.exponentialRampToValueAtTime(o.f2,t+dur);b.Q.value=o.q||.7;
  s.connect(b);b.connect(envG(t,o.a||.003,pk,dur,o.dest||A.sfx,o.rv));s.start(t,Math.random()*1.4);s.stop(t+dur+.1)}
const SFX={
click(){osc('triangle',700,.05,.15,{f2:500})},
hover(){osc('sine',1200,.03,.04)},
draw(){nz(.16,.25,{type:'bandpass',f:2400,f2:5000,q:1.2})},
inf(){nz(.12,.5,{f:500});osc('square',140,.12,.12,{f2:70,lp:600});nz(.05,.3,{type:'highpass',f:3000,at:.12})},
pes(){osc('sawtooth',90,.45,.35,{f2:40,lp:500});nz(.35,.4,{type:'bandpass',f:1600,q:4,rv:.3});osc('triangle',310,.5,.12,{at:.02,rv:.4})},
art(){nz(.08,.4,{type:'bandpass',f:1800,q:3});nz(.08,.4,{type:'bandpass',f:1500,q:3,at:.13});osc('square',220,.1,.1,{at:.26,f2:180})},
ordA(){[523,659,784,1046].forEach((f,i)=>osc('sine',f,1.6,.1,{at:i*.03,rv:.7}));osc('sine',1310,1.2,.05,{rv:.8})},
ordH(){nz(1,.35,{f:200,f2:3000,a:.3,rv:.5});osc('sawtooth',55,1.1,.25,{lp:400,a:.2})},
ordS(){[220,277,330].forEach(f=>osc('sawtooth',f,.6,.08,{lp:1500,a:.03,rv:.4}));nz(.3,.2,{type:'bandpass',f:3000,q:2})},
ordG(){osc('sawtooth',170,1,.12,{lp:900,a:.1,rv:.3});osc('sawtooth',182,1,.1,{lp:900,a:.15});nz(1,.15,{type:'bandpass',f:400,q:8,a:.2})},
rifle(){for(let i=0;i<3;i++){const at=i*.07+Math.random()*.03;nz(.09,.7,{type:'highpass',f:700,at,rv:.2});osc('square',90,.05,.2,{at,f2:40})}},
mg(){for(let i=0;i<7;i++)nz(.05,.55,{type:'highpass',f:900,at:i*.06,rv:.15})},
heavy(){osc('sine',110,.35,.8,{f2:35});nz(.25,.6,{f:900});nz(.4,.3,{type:'bandpass',f:2200,q:6,at:.02,rv:.3})},
whistle(){osc('sine',1500,.45,.1,{f2:500})},
cannon(){osc('sine',70,1,.9,{f2:25});nz(1.3,.8,{f:300,f2:80,rv:.4});nz(.2,.5,{type:'highpass',f:1500})},
hit(){nz(.09,.5,{type:'bandpass',f:1400,q:1.5});osc('sine',160,.1,.3,{f2:60})},
die(){osc('sawtooth',140,.7,.18,{f2:40,lp:500,rv:.4});nz(.4,.35,{f:500,f2:120})},
hq(){osc('sine',55,1.6,1,{f2:22});nz(1.8,.9,{f:400,f2:60,rv:.6});nz(.4,.6,{type:'highpass',f:1200})},
march(){for(let i=0;i<4;i++)nz(.08,.35,{f:350,at:i*.14})},
plague(){nz(.5,.2,{type:'bandpass',f:500,q:10,a:.05});osc('sawtooth',200,.4,.05,{lp:700})},
buff(){[392,523,659].forEach((f,i)=>osc('triangle',f,.4,.12,{at:i*.06,rv:.4}))},
bell(){[196,392,466,588,784].forEach((f,i)=>osc('sine',f,2.6,[.25,.15,.08,.07,.04][i],{rv:.8}))},
horn(){osc('sawtooth',98,1.4,.25,{a:.25,lp:700,rv:.5});osc('sawtooth',147,1.3,.16,{a:.3,lp:700,at:.05,rv:.5})},
win(){[[294,370,440],[392,494,587],[294,370,440,587]].forEach((c,i)=>c.forEach(f=>{osc('sawtooth',f,1.6,.06,{at:i*.7,a:.1,lp:1800,rv:.6});osc('sine',f/2,1.6,.08,{at:i*.7,a:.1})}))},
lose(){[[147,175,220],[139,165,208],[110,131,165]].forEach((c,i)=>c.forEach(f=>osc('sawtooth',f,1.8,.07,{at:i*.9,a:.2,lp:700,rv:.6})))}
};
SFX.ordP=SFX.ordA;
const sfx=k=>{if(A.ac&&SET.sfx)SFX[k]()};
/* música: canto llano */
const mf=m=>440*Math.pow(2,(m-69)/12);
const MODE=[0,2,3,5,7,9,10],dm=d=>50+12*Math.floor(d/7)+MODE[((d%7)+7)%7];
const VOW=[[[600,6,1],[1040,8,.5],[2250,9,.14]],[[400,6,1],[760,8,.45],[2400,9,.1]],[[520,6,1],[900,8,.5],[2300,9,.12]]];
const M={nt:0,iv:null,deg:0,left:0,dr:0,drm:0,org:false,vw:0};
function tension(){if(!G||G.phase!=='play')return 0;const m=Math.min(G.p[0].hq,G.p[1].hq);return m<=6?2:m<=12?1:0}
function musStart(){if(M.iv)return;M.nt=A.ac.currentTime+.3;M.iv=setInterval(musTick,150)}
function chant(m,t,dur,pk,vw){
  const ac=A.ac,g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+.14);g.gain.setValueAtTime(pk,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+.35);
  g.connect(A.mus);const sd=ac.createGain();sd.gain.value=1.1;g.connect(sd);sd.connect(A.rev);
  const fs=VOW[vw].map(([f,q,k])=>{const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const bg=ac.createGain();bg.gain.value=k;b.connect(bg);bg.connect(g);return b});
  [-9,0,8].forEach((det,i)=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=det+Math.random()*4;
    const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=4.6+i*.4;lg.gain.value=2.2;l.connect(lg);lg.connect(o.frequency);
    fs.forEach(b=>o.connect(b));o.start(t);l.start(t);o.stop(t+dur+.5);l.stop(t+dur+.5)});
}
function drone(m,t,dur,pk){const ac=A.ac,o=ac.createOscillator(),b=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=mf(m);b.type='lowpass';b.frequency.value=260;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+2.5);g.gain.setValueAtTime(pk,t+dur-2);g.gain.linearRampToValueAtTime(0,t+dur+1.5);o.connect(b);b.connect(g);g.connect(A.mus);const sd=ac.createGain();sd.gain.value=.5;g.connect(sd);sd.connect(A.rev);o.start(t);o.stop(t+dur+2)}
function musTick(){
  if(!A.ac)return;const te=tension();
  while(M.nt<A.ac.currentTime+.7){
    const t=M.nt;
    if(t>=M.dr){drone(38,t,10,.09);drone(45,t,10,.035);M.dr=t+9}
    if(te>=1&&t>=M.drm){osc('sine',62,.9,te>=2?.5:.3,{t,f2:34,dest:A.mus});nz(.3,te>=2?.2:.1,{t,f:220,dest:A.mus});M.drm=t+(te>=2?1.15:2.3)}
    if(M.left<=0){M.left=5+(Math.random()*7|0);M.org=Math.random()<.4;M.vw=Math.random()*3|0;
      if(Math.random()<.35)[146.8,293.7,349.2,440].forEach((f,i)=>osc('sine',f,4,[.1,.06,.03,.025][i],{t:t+.3,dest:A.mus,rv:.9}));
      M.nt+=1.3+Math.random()*1.2;continue}
    M.left--;let dur=.6+Math.random()*.35;
    if(M.left===0){M.deg=Math.random()<.7?0:4;dur=2.6}
    else{const r=Math.random();M.deg+=r<.4?1:r<.8?-1:r<.9?2:-2;if(M.deg>6)M.deg-=2;if(M.deg<-1)M.deg+=2;if(Math.random()<.2)dur*=1.7}
    chant(dm(M.deg),t,dur,.075,M.vw);if(M.org)chant(dm(M.deg+4),t,dur,.04,M.vw);
    M.nt+=dur;
  }
}
function setMusic(on){SET.music=on;saveSet();if(A.ac)A.mus.gain.setTargetAtTime(on?SET.mv:0,A.ac.currentTime,.3)}
function setSfx(on){SET.sfx=on;saveSet();if(A.ac)A.sfx.gain.value=on?SET.sv:0}
function applyVol(){if(!A.ac)return;A.mus.gain.setTargetAtTime(SET.music?SET.mv:0,A.ac.currentTime,.1);A.sfx.gain.value=SET.sfx?SET.sv:0}
