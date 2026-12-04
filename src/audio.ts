// @ts-nocheck
// Synthesised sound effects and generative fight music (WebAudio, no assets).
export const ENV={G:()=>({opts:{sfx:false,music:false}}),mode:()=>"hub",S:()=>null,rooms:()=>4,camp:()=>false,dun:()=>'mines'};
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
export const LIM={hit:55,arrow:70,fire:80,zap:90,heal:110,crit:70,boom:120,pop:80,sword:55,heavy:70,slice:45,stoneHit:70,holy:80,water:90};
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
  case 'crystal_fall':tone(64,0.65,{type:'triangle',v:.21,f2:35});noise(.4,{v:.19,f:900,f2:210});arp([392,523,659],.11,{type:'sine',v:.064,d:.8,t0:.24});break;
  case 'crystal_gate':tone(55,1.05,{type:'triangle',v:0.19,f2:43,a:0.08});noise(0.57,{v:0.17,f:560,f2:100});arp([392,587,784],0.09,{type:'sine',v:0.048,d:0.64,t0:0.18});break;
  case 'crystal_phase':tone(72,0.82,{type:'triangle',v:0.18,f2:39});noise(0.55,{v:0.18,type:'bandpass',f:940,f2:200,q:1.1});arp([1318,1047,784],0.085,{type:'triangle',v:0.055,d:0.42});break;
  case 'crystal_spread':arp([330,494,740],0.105,{type:'triangle',v:0.07,d:0.32});break;
  case 'crystal_stack':arp([262,196,131],0.11,{type:'triangle',v:0.092,d:0.42});noise(0.32,{v:0.13,f:430,f2:100,t0:0.2});break;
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
  /* class attacks */
  case 'sword':tone(620*r,0.09,{type:'square',v:0.03,f2:470});tone(1460*r,0.13,{type:'triangle',v:0.028});noise(0.05,{v:0.12,type:'highpass',f:2600});break;
  case 'heavy':noise(0.2,{v:0.2,type:'bandpass',f:420,f2:160,q:0.9});tone(92*r,0.16,{v:0.22,f2:48});break;
  case 'slice':noise(0.07,{v:0.13,type:'highpass',f:3600,f2:7000});tone(1900*r,0.04,{type:'triangle',v:0.02});break;
  case 'stoneHit':tone(72*r,0.17,{v:0.26,f2:40});noise(0.12,{v:0.18,f:680,f2:140});break;
  case 'holy':tone(1180*r,0.15,{v:0.032,f2:1420});tone(1770*r,0.2,{v:0.018,t0:0.02});break;
  case 'water':tone(520*r,0.13,{v:0.05,f2:1150});tone(880*r,0.1,{v:0.02,t0:0.05,f2:1400});break;
  /* skills */
  case 'fan':for(let i=0;i<4;i++)noise(0.05,{v:0.1,type:'highpass',f:3200,f2:6200,t0:i*0.035});break;
  case 'cleave':noise(0.28,{v:0.24,type:'bandpass',f:300,f2:1400,q:0.8});tone(80,0.22,{v:0.22,f2:42,t0:0.08});break;
  case 'drain':tone(180,0.35,{type:'sawtooth',v:0.05,f2:90});arp([392,523],0.08,{v:0.05,d:0.3,t0:0.15});break;
  case 'smite':noise(0.12,{v:0.16,type:'highpass',f:2200});arp([784,1175,1568],0.03,{type:'triangle',v:0.05,d:0.45});break;
  case 'penance':arp([659,784,988],0.07,{type:'triangle',v:0.05,d:0.4});tone(1320,0.5,{v:0.025,t0:0.2});break;
  case 'twin':noise(0.06,{v:0.13,type:'highpass',f:3400,f2:6400});noise(0.06,{v:0.13,type:'highpass',f:3800,f2:7000,t0:0.12});break;
  case 'step':noise(0.25,{v:0.12,type:'bandpass',f:1800,f2:300,q:1.4});tone(240,0.2,{type:'triangle',v:0.05,f2:120});break;
  case 'growl':tone(95,0.4,{type:'sawtooth',v:0.07,f2:70});noise(0.35,{v:0.1,f:400,f2:150});break;
  case 'howl':tone(440,0.9,{type:'triangle',v:0.05,f2:660});tone(445,0.9,{v:0.03,f2:520,t0:0.1});break;
  case 'ignite':noise(0.4,{v:0.16,type:'bandpass',f:900,f2:2600,q:0.8});tone(140,0.3,{v:0.1,f2:70});break;
  case 'blizzard':noise(1.0,{v:0.13,type:'bandpass',f:1200,f2:3000,q:0.6});tone(2100,0.5,{v:0.02,f2:2600});break;
  case 'stone':noise(0.5,{v:0.22,f:420,f2:90});tone(58,0.5,{v:0.25,f2:36});break;
  case 'totem':tone(110,0.25,{v:0.22,f2:70});tone(110,0.25,{v:0.18,f2:70,t0:0.25});noise(0.1,{v:0.12,f:600,t0:0.5});break;
  case 'tide':noise(0.7,{v:0.14,type:'bandpass',f:500,f2:1400,q:0.7});arp([523,659,784],0.09,{v:0.04,d:0.5,t0:0.2});break;
  case 'totemW':arp([587,740,880,1175],0.07,{type:'triangle',v:0.04,d:0.5});break;
  /* ultimates */
  case 'u_wall':tone(220,0.8,{type:'square',v:0.035,f2:230});tone(330,0.8,{type:'triangle',v:0.04});noise(0.2,{v:0.2,type:'highpass',f:2400});break;
  case 'u_hymn':for(const f of [523,659,784,1047])tone(f,1.4,{v:0.035,a:0.25});break;
  case 'u_flurry':for(let i=0;i<6;i++)noise(0.05,{v:0.12,type:'highpass',f:3000+i*300,f2:7000,t0:i*0.06});break;
  case 'u_volley':for(let i=0;i<7;i++)noise(0.07,{v:0.1,type:'highpass',f:2600,t0:i*0.07});break;
  case 'u_meteor':tone(1600,0.8,{type:'triangle',v:0.04,f2:200});noise(0.9,{v:0.12,type:'bandpass',f:2500,f2:300,q:0.8});break;
  case 'u_berserk':tone(110,0.6,{type:'sawtooth',v:0.09,f2:160});noise(0.5,{v:0.16,f:900,f2:200});break;
  case 'u_sunflare':arp([523,784,1047,1568],0.05,{type:'triangle',v:0.06,d:0.8});noise(0.4,{v:0.12,type:'highpass',f:3000});break;
  case 'u_deathmark':tone(196,1.0,{type:'sawtooth',v:0.05,f2:98});tone(233,1.0,{v:0.04,f2:116});break;
  case 'u_pack':tone(440,0.9,{type:'triangle',v:0.05,f2:660});tone(392,1.0,{type:'triangle',v:0.04,f2:600,t0:0.25});tone(494,0.9,{v:0.03,f2:700,t0:0.45});break;
  case 'u_freeze':noise(0.6,{v:0.18,type:'highpass',f:4000,f2:1500});for(let i=0;i<5;i++)tone(2000+i*350,0.15,{type:'triangle',v:0.025,t0:i*0.05});break;
  case 'u_mountain':noise(1.1,{v:0.25,f:300,f2:60});tone(46,1.0,{v:0.3,f2:32});break;
  case 'u_downpour':noise(1.4,{v:0.14,type:'bandpass',f:2500,f2:1200,q:0.5});arp([523,659,784,1047],0.1,{v:0.04,d:0.6,t0:0.3});break;
  /* dungeon mechanics */
  case 'bubble':for(let i=0;i<3;i++)tone(300+i*90,0.18,{v:0.05,f2:600+i*120,t0:i*0.07});break;
  case 'wave':noise(1.6,{v:0.18,type:'bandpass',f:400,f2:1200,q:0.6});break;
  case 'spikes':noise(0.25,{v:0.2,type:'highpass',f:1500,f2:600});tone(160,0.3,{type:'square',v:0.03,f2:80});break;
  case 'ritual':for(const f of [98,116.5,146.8])tone(f,2.2,{type:'sawtooth',v:0.04,a:0.4});break;
  case 'orb':tone(900,0.25,{type:'triangle',v:0.04,f2:1500});noise(0.2,{v:0.06,type:'highpass',f:3000});break;
  case 'tut':tone(880,0.15,{v:0.05});tone(1320,0.2,{v:0.04,t0:0.08});break;
  }}
export const PROG=[[220,261.6,329.6],[174.6,220,261.6],[146.8,174.6,220],[164.8,207.7,246.9]];
// per-dungeon colour: chord progression, pad wave, filter and tempo of the plucked line
const MUS={mines:{p:PROG,w:'sawtooth',f:650,bar:4},
 temple:{p:[[174.6,220,261.6,329.6],[146.8,185,220,277.2],[164.8,207.7,246.9,311.1],[130.8,164.8,196,246.9]],w:'triangle',f:1100,bar:5},
 crypt:{p:[[146.8,174.6,220],[155.6,185,233.1],[130.8,155.6,196],[146.8,174.6,207.7]],w:'sawtooth',f:480,bar:5}};
const CAMP=[[196,246.9,293.7],[164.8,196,246.9],[174.6,220,261.6],[146.8,185,220]];
function campTick(c){const ch=CAMP[SND.ci++%4],t=Math.max(c.currentTime,SND.next)+0.02;SND.next=t+5;
  for(const f of ch){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f/2;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.03,t+1.5);g.gain.linearRampToValueAtTime(0.0001,t+5.2);o.connect(g);g.connect(SND.mus);o.start(t);o.stop(t+5.3)}
  const pat=[0,1,2,1,0,2,1,2];for(let i=0;i<8;i++){const f=ch[pat[i]]*2,tt=t+i*0.6-c.currentTime;tone(f,0.9,{type:'triangle',v:0.026,t0:tt,dest:SND.mus,a:0.004})}
  for(let i=0;i<6;i++)noise(0.05,{v:0.03+Math.random()*0.03,type:'highpass',f:1800+Math.random()*1500,t0:t+Math.random()*5-c.currentTime,dest:SND.mus})}
export function musicTick(){const c=SND.ctx;if(!c||!ENV.G().opts.music)return;if(c.currentTime<SND.next-0.1)return;
  if(ENV.mode()!=='fight'||!ENV.S()){if(ENV.camp())campTick(c);return}
  const M=MUS[ENV.dun()]||MUS.mines,ch=M.p[SND.ci++%4],t=Math.max(c.currentTime,SND.next)+0.02,boss=ENV.S().room===ENV.rooms(),B=M.bar;SND.next=t+B;
  for(const f of ch)for(const det of [-5,5]){const o=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter();o.type=M.w;o.frequency.value=f/2;o.detune.value=det;fl.type='lowpass';fl.frequency.value=boss?M.f*1.4:M.f;
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.045,t+1.3);g.gain.linearRampToValueAtTime(0.0001,t+B+0.3);o.connect(fl);fl.connect(g);g.connect(SND.mus);o.start(t);o.stop(t+B+0.4)}
  const n=boss?8:4;for(let i=0;i<n;i++){const f=ch[i%ch.length]*(i>=3?4:2);const tt=t+i*(B/n)-c.currentTime;tone(f,0.4,{type:'triangle',v:0.03,t0:tt,dest:SND.mus})}
  if(boss)for(let i=0;i<8;i++)tone(ENV.dun()==='crypt'?49:58,0.2,{v:0.22,f2:38,t0:t+i*(B/8)-c.currentTime,dest:SND.mus})}

