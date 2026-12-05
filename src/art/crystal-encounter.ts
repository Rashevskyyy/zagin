import { paintDetail,paintNotice } from './world-pixellab/combat-detail/render';

/** Visual vocabulary for the Crystalhorn. These cues never modify encounter rules. */
type Ink = CanvasRenderingContext2D;
export type CrystalCue = 'spread' | 'stack' | 'interrupt' | 'evade' | 'horn' | 'wave' | 'spikes' | 'bubble' | 'phyl';

const TAU=Math.PI*2;
const colors={
  spread:{ink:'#e3c2ff', edge:'#b888fa', fill:'184,123,238'},
  stack:{ink:'#fff1bc', edge:'#f4c864', fill:'250,195,82'},
  interrupt:{ink:'#ffeed7', edge:'#ff9469', fill:'248,124,80'},
  evade:{ink:'#fff1d2', edge:'#dfa565', fill:'223,165,101'},
  horn:{ink:'#ffe7d6', edge:'#ff9476', fill:'243,100,77'},
  wave:{ink:'#b7f4ff', edge:'#75cbe3', fill:'94,190,224'},
  spikes:{ink:'#eddbff', edge:'#ceb0f7', fill:'181,141,235'},
  bubble:{ink:'#c8f6ff', edge:'#8adff2', fill:'112,205,234'},
  phyl:{ink:'#efddff', edge:'#c99dea', fill:'172,119,221'},
};
const words={spread:'РОЗІЙТИСЬ',stack:'ЗІБРАТИСЬ',interrupt:'ПЕРЕРВАТИ',evade:'ВІДІЙТИ',horn:'УХИЛИТИСЬ',wave:'УХИЛИТИСЬ',spikes:'ВІДІЙТИ',bubble:'ОБРАТИ ЦІЛЬ',phyl:'ОБРАТИ ЦІЛЬ'};
const ring=(g:Ink,x:number,y:number,r:number,a=0,b=TAU)=>{g.beginPath();g.arc(x,y,r,a,b)};

export function drawCrystalZone(g:Ink,kind:'spread'|'stack',x:number,y:number,r:number,progress:number,occupancy?:string){
  const c=colors[kind], f=Math.min(1,Math.max(0,progress));
  g.save();
  ring(g,x,y,r);g.fillStyle=`rgba(${c.fill},${.12 + f*.13})`;g.fill();
  g.lineWidth=2;g.strokeStyle=c.edge;
  if(kind==='spread')g.setLineDash([6,7]);g.stroke();g.setLineDash([]);
  g.lineWidth=4;g.strokeStyle=c.ink;ring(g,x,y,r-4,-Math.PI/2,-Math.PI/2+TAU*f);g.stroke();
  const arrowR=kind==='spread'?r*.66:r*.8;
  g.strokeStyle=c.ink;g.lineWidth=3;g.globalAlpha=.72+.27*f;
  const dir=kind==='spread'?1:-1;
  for(let i=0;i<4;i++){
    const a=TAU*i/4+Math.PI/4, cos=Math.cos(a),sin=Math.sin(a);
    const arrow=arrowR + dir*(f*6-3);
    const qx=x+cos*arrow,qy=y+sin*arrow, dx=cos*dir,dy=sin*dir;
    g.beginPath();g.moveTo(qx-dx*10-dy*7,qy-dy*10+dx*7);g.lineTo(qx,qy);g.lineTo(qx-dx*10+dy*7,qy-dy*10-dx*7);g.stroke();
  }
  g.globalAlpha=1;
  if(occupancy){g.textAlign='center';g.textBaseline='middle';g.font='800 16px system-ui';g.fillStyle='#171323';
    g.fillRect(x-23,y-11,46,22);g.fillStyle=c.ink;g.fillText(occupancy,x,y+1);}
  g.restore();
}

export function drawCrystalCall(g:Ink,cue:CrystalCue,remaining:number,total:number,x:number,y:number,key='',state=''){
  const c=colors[cue], f=Math.max(0,Math.min(1,remaining/total));
  g.save();g.textAlign='center';g.textBaseline='middle';
  if(!paintNotice(g,x-112,y,224,51)){g.fillStyle='rgba(15,13,22,.94)';g.fillRect(x-112,y,224,51)}
  g.font='800 15px system-ui';g.fillStyle=c.ink;g.fillText(state||words[cue],x-10,y+21,145);
  if(key&&!state){g.fillStyle='#332732';g.fillRect(x-101,y+11,21,21);g.fillStyle=c.ink;g.font='750 12px system-ui';g.fillText(key,x-90,y+22);}
  g.font='800 13px system-ui';g.fillText(Math.max(0,remaining).toFixed(1),x+84,y+22);
  g.fillStyle='#352634';g.fillRect(x-102,y+41,204,3);g.fillStyle=c.edge;g.fillRect(x-102,y+41,204*f,3);
  g.restore();
}

const captions={spread:'КРИШТАЛЕВІ МІТКИ',stack:'ПАДІННЯ УЛАМКА',interrupt:'КРИШТАЛЕВИЙ РЕВ',evade:'НЕБЕЗПЕКА',horn:'УДАР РОГОМ',wave:'ПРИПЛИВ',spikes:'КІСТЯНІ ШИПИ',bubble:'ВОДЯНА ПАСТКА',phyl:'РИТУАЛ ФІЛАКТЕРІЙ'};
const signs={spread:'cast-violet',stack:'shards',interrupt:'warning',evade:'boulder',horn:'warning',wave:'wave-edge',spikes:'bone',bubble:'cast-azure',phyl:'cast-violet'} as const;
type Bounds={x:number;y:number;w:number;h:number};
export function drawCrystalCommand(g:Ink,r:Bounds,cue:CrystalCue,remaining:number,total:number,sub:string,key:string,state:string,face?:string){
  const c=colors[cue],f=Math.max(0,Math.min(1,remaining/total));
  g.save();
  if(!paintNotice(g,r.x,r.y,r.w,r.h)){g.fillStyle='#192330';g.fillRect(r.x,r.y,r.w,r.h)}
  paintDetail(g,signs[cue],r.x+28,r.y+r.h*.5,29);
  g.textAlign='left';g.textBaseline='middle';
  g.font='800 12px system-ui';g.fillStyle=c.ink;g.fillText(face||captions[cue],r.x+53,r.y+16,r.w-122);
  g.font='850 20px system-ui';g.fillStyle='#fff0db';g.fillText(words[cue],r.x+53,r.y+35,r.w-122);
  g.font='650 12px system-ui';g.fillStyle='#d3dedf';g.fillText(state||sub,r.x+53,r.y+52,r.w-85);
  g.textAlign='right';g.font='800 17px system-ui';g.fillStyle=f<.2?'#ff9b89':c.ink;
  g.fillText(Math.max(0,remaining).toFixed(1)+' с',r.x+r.w-13,r.y+24);
  g.font='750 11px system-ui';g.fillText(key||'ТАП',r.x+r.w-13,r.y+42);
  g.fillStyle='#332938';g.fillRect(r.x+12,r.y+r.h-8,r.w-24,3);
  g.fillStyle=f<.2?'#f98b77':c.edge;g.fillRect(r.x+12,r.y+r.h-8,(r.w-24)*f,3);
  g.restore();
}

export function paintHornZone(g:Ink,x:number,y:number,a:number,r:number,w:number,progress:number,tone:'horn'|'wave'|'spikes'='horn'){
  const f=Math.max(0,Math.min(1,progress)),{edge,fill}=colors[tone];
  g.save();
  g.beginPath();g.moveTo(x,y);g.arc(x,y,r,a-w,a+w);g.closePath();
  g.fillStyle=`rgba(${fill},${.16+.2*f})`;g.fill();g.lineWidth=f>.78?4:2.5;
  g.strokeStyle=edge;g.stroke();g.clip();
  const reach=r*(.18+.82*f);
  g.beginPath();g.moveTo(x,y);g.arc(x,y,reach,a-w,a+w);g.closePath();
  g.fillStyle=`rgba(${fill},${f>.78?.39:.22})`;g.fill();
  paintDetail(g,'warning',x+Math.cos(a)*r*.69,y+Math.sin(a)*r*.69,25,undefined,0,.60+f*.28);
  g.restore();
}

export function drawCrystalOutcome(g:Ink,x:number,y:number,w:number,line:string,good:boolean,opacity:number){
  g.save();g.globalAlpha=Math.max(0,Math.min(1,opacity));
  if(!paintNotice(g,x,y,w,36)){g.fillStyle='#192330';g.fillRect(x,y,w,36)}
  paintDetail(g,good?'objective':'warning',x+20,y+18,17);
  g.fillStyle=good?'#baf3ce':'#ffb8a5';g.font='800 14px system-ui';g.textAlign='left';g.textBaseline='middle';
  g.fillText(line,x+36,y+18,w-46);g.restore();
}

export function crystalFracture(g:Ink,x:number,y:number,r:number,t:number,phase:boolean){
  if(t<0||t>=1.15)return;
  g.save();
  const f=t/1.15,q=r*(.45+f*1.35);
  g.globalAlpha=(1-f)*.70;
  paintDetail(g,phase?'cast-violet':'shards',x,y,q*1.2,q*.61);
  for(let i=0;i<8;i++){
    const a=TAU*i/8,r0=q*(.45+(i%3)*.14);
    const px=x+Math.sin(a)*r0,py=y+Math.cos(a)*r0*.5-Math.sin(Math.PI*f)*32;
    paintDetail(g,'shards',px,py,(5+i%3*3)*(1+f),undefined,a);
  }
  g.restore();
}
