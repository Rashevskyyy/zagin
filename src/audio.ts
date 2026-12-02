// @ts-nocheck
// Synthesised sound effects and generative fight music (WebAudio, no assets).
export const ENV={G:()=>({opts:{sfx:false,music:false}}),mode:()=>"hub",S:()=>null,rooms:()=>4};
export function bindAudio(e){Object.assign(ENV,e)}
/* ---------- sound (synthesised, no assets) ---------- */
export const SND={ctx:null,sfx:null,mus:null,noise:null,last:{},next:0,ci:0};
export function audioInit(){if(SND.ctx)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const c=new AC();SND.ctx=c;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(c.destination);
  const m=c.createGain();m.gain.value=0.9;m.connect(comp);SND.sfx=c.createGain();SND.sfx.connect(m);SND.mus=c.createGain();SND.mus.connect(m);applyVol();
  const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;SND.noise=b}catch(e){SND.ctx=null}}
export function applyVol(){if(!SND.ctx)return;SND.sfx.gain.value=ENV.G().opts.sfx?0.55:0;SND.mus.gain.value=ENV.G().opts.music?0.16:0}
if(typeof document!=='undefined')document.addEventListener('pointerdown',()=>{audioInit();if(SND.ctx&&SND.ctx.state==='suspended')SND.ctx.resume().catch(()=>{})},true);
export function tone(f,d,o){const c=SND.ctx;if(!c)return;o=o||{};const t=c.currentTime+(o.t0||0),os=c.createOscillator(),g=c.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(o.v||0.2,t+(o.a||0.006));g.gain.exponentialRampToValueAtTime(0.0001,t+d);os.connect(g);g.connect(o.dest||SND.sfx);os.start(t);os.stop(t+d+0.03)}
export function noise(d,o){const c=SND.ctx;if(!c||!SND.noise)return;o=o||{};const t=c.currentTime+(o.t0||0),sr=c.createBufferSource();sr.buffer=SND.noise;const fl=c.createBiquadFilter();fl.type=o.type||'lowpass';fl.frequency.setValueAtTime(o.f||1200,t);if(o.f2)fl.frequency.exponentialRampToValueAtTime(o.f2,t+d);fl.Q.value=o.q||0.8;
  const g=c.createGain();g.gain.setValueAtTime(o.v||0.2,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);sr.connect(fl);fl.connect(g);g.connect(o.dest||SND.sfx);sr.start(t,Math.random()*1.5);sr.stop(t+d+0.03)}
export const arp=(fs,step,o)=>fs.forEach((f,i)=>tone(f,o.d||0.35,Object.assign({},o,{t0:(o.t0||0)+i*step})));
export const LIM={hit:55,arrow:70,fire:80,zap:90,heal:110,crit:70,boom:120,pop:80};
export function sfx(n){if(!SND.ctx||!ENV.G().opts.sfx)return;const now=performance.now();if(LIM[n]&&SND.last[n]&&now-SND.last[n]<LIM[n])return;SND.last[n]=now;const r=1+(Math.random()-0.5)*0.14;
  switch(n){
  case 'hit':noise(0.07,{v:0.16,f:1500*r,f2:380});tone(150*r,0.09,{v:0.16,f2:70});break;
  case 'bash':noise(0.12,{v:0.3,f:900,f2:120});tone(110,0.16,{type:'triangle',v:0.25,f2:55});tone(700,0.08,{type:'square',v:0.05});break;
  case 'crit':noise(0.1,{v:0.24,f:3200,f2:600});tone(240*r,0.12,{type:'triangle',v:0.2,f2:110});tone(1400,0.05,{type:'square',v:0.04});break;
  case 'arrow':noise(0.06,{v:0.1,type:'highpass',f:2600});tone(950*r,0.05,{type:'triangle',v:0.05,f2:480});break;
  case 'aimed':noise(0.14,{v:0.18,type:'bandpass',f:3000,f2:900,q:2});tone(1200,0.12,{type:'triangle',v:0.08,f2:400});break;
  case 'arrow3':for(let i=0;i<3;i++)noise(0.05,{v:0.1,type:'highpass',f:2800,t0:i*0.05});break;
  case 'fire':noise(0.24,{v:0.16,type:'bandpass',f:420,f2:1700,q:0.7});tone(95,0.22,{v:0.12,f2:50});break;
  case 'boom2':noise(0.45,{v:0.32,f:1400,f2:70});tone(80,0.4,{v:0.28,f2:35});break;
  case 'frost':tone(1500,0.2,{v:0.07,f2:2600});noise(0.14,{v:0.08,type:'highpass',f:4200});tone(2200,0.25,{type:'triangle',v:0.03,t0:0.04});break;
  case 'zap':tone(880*r,0.07,{type:'triangle',v:0.04,f2:660});break;
  case 'heal':tone(660,0.22,{v:0.06});tone(990,0.28,{v:0.04,t0:0.05});break;
  case 'heal2':arp([523,659,784,1047],0.06,{v:0.05,d:0.5});break;
  case 'shield':tone(520,0.4,{type:'triangle',v:0.06,f2:780});tone(527,0.4,{v:0.05,f2:790});break;
  case 'skill':noise(0.2,{v:0.12,type:'bandpass',f:600,f2:2400,q:1.2});break;
  case 'shoutS':tone(140,0.3,{type:'sawtooth',v:0.07,f2:110});noise(0.25,{v:0.1,f:700,f2:200});break;
  case 'kick':tone(880,0.12,{type:'square',v:0.07});tone(1320,0.2,{type:'triangle',v:0.07});noise(0.08,{v:0.18,type:'highpass',f:2200});break;
  case 'warn':tone(320,0.32,{type:'sawtooth',v:0.045,f2:640});tone(640,0.3,{type:'sine',v:0.03,f2:1280,t0:0.05});break;
  case 'mark':tone(110,0.6,{type:'sawtooth',v:0.06,f2:92});tone(220,0.6,{v:0.05});tone(330,0.5,{v:0.03,t0:0.1});break;
  case 'soak':noise(0.7,{v:0.18,f:320,f2:70});tone(62,0.7,{v:0.22,f2:40});break;
  case 'shout':tone(88,0.8,{type:'sawtooth',v:0.1,f2:58});noise(0.7,{v:0.14,f:520,f2:140});break;
  case 'boom':noise(0.45,{v:0.34,f:1000,f2:60});tone(72,0.45,{v:0.3,f2:34});break;
  case 'pop':tone(400,0.12,{type:'triangle',v:0.06,f2:200});break;
  case 'ult':arp([262,330,392,523],0.035,{type:'triangle',v:0.06,d:0.7});noise(0.6,{v:0.08,type:'bandpass',f:300,f2:3000,q:0.6});break;
  case 'heroism':arp([392,523,659,784,1047],0.05,{type:'sawtooth',v:0.035,d:0.6});tone(98,0.8,{v:0.2,f2:110});break;
  case 'death':tone(440,0.55,{type:'triangle',v:0.09,f2:110});break;
  case 'break':noise(0.35,{v:0.3,type:'highpass',f:1800,f2:500});arp([1568,1175,880],0.05,{type:'triangle',v:0.06,d:0.3});break;
  case 'room':arp([523,659,784],0.08,{type:'triangle',v:0.06,d:0.4});break;
  case 'win':arp([523,659,784,1047,1319],0.1,{type:'triangle',v:0.07,d:0.8});break;
  case 'fail':arp([392,330,262,196],0.14,{type:'triangle',v:0.06,d:0.6});break;
  case 'loot_g':tone(784,0.25,{type:'triangle',v:0.06});break;
  case 'loot_b':arp([659,988],0.07,{type:'triangle',v:0.06,d:0.3});break;
  case 'loot_p':arp([587,784,1175],0.07,{type:'triangle',v:0.06,d:0.35});break;
  case 'loot_l':arp([523,659,784,1047,1319],0.06,{type:'triangle',v:0.07,d:0.5});noise(0.6,{v:0.06,type:'highpass',f:6000});break;
  case 'loot_m':arp([392,523,659,784,1047,1319,1568],0.06,{type:'triangle',v:0.07,d:0.7});tone(2093,1.4,{v:0.05,t0:0.4});noise(0.9,{v:0.07,type:'highpass',f:5000,t0:0.3});break;
  case 'click':tone(1300,0.03,{type:'square',v:0.025});break;
  case 'equip':noise(0.08,{v:0.12,f:2500,f2:800});tone(520,0.1,{type:'triangle',v:0.05});break;
  case 'upgrade':arp([440,660,880],0.07,{type:'triangle',v:0.07,d:0.35});noise(0.1,{v:0.15,type:'highpass',f:3000});break;
  case 'reroll':noise(0.3,{v:0.12,type:'bandpass',f:500,f2:3000,q:1.5});tone(1047,0.3,{type:'triangle',v:0.05,t0:0.22});break;
  case 'imprint':arp([392,494,587,784,988],0.06,{type:'sine',v:0.07,d:0.6});tone(196,0.9,{type:'triangle',v:0.06});break;
  case 'salv':noise(0.18,{v:0.18,f:1800,f2:300});tone(300,0.12,{type:'triangle',v:0.05,f2:180});break;
  case 'tut':tone(880,0.15,{v:0.05});tone(1320,0.2,{v:0.04,t0:0.08});break;
  }}
export const PROG=[[220,261.6,329.6],[174.6,220,261.6],[146.8,174.6,220],[164.8,207.7,246.9]];
export function musicTick(){const c=SND.ctx;if(!c||!ENV.G().opts.music||ENV.mode()!=='fight'||!ENV.S())return;if(c.currentTime<SND.next-0.1)return;const ch=PROG[SND.ci++%4],t=Math.max(c.currentTime,SND.next)+0.02,boss=ENV.S().room===ENV.rooms();SND.next=t+4;
  for(const f of ch)for(const det of [-5,5]){const o=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter();o.type='sawtooth';o.frequency.value=f/2;o.detune.value=det;fl.type='lowpass';fl.frequency.value=boss?900:650;
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.045,t+1.3);g.gain.linearRampToValueAtTime(0.0001,t+4.3);o.connect(fl);fl.connect(g);g.connect(SND.mus);o.start(t);o.stop(t+4.4)}
  const n=boss?8:4;for(let i=0;i<n;i++){const f=ch[i%3]*(i>=3?4:2);const tt=t+i*(4/n)-c.currentTime;tone(f,0.4,{type:'triangle',v:0.03,t0:tt,dest:SND.mus})}
  if(boss)for(let i=0;i<8;i++)tone(58,0.2,{v:0.22,f2:38,t0:t+i*0.5-c.currentTime,dest:SND.mus})}

