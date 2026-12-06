import { paintDetail, type CombatDetail } from './world-pixellab/combat-detail/render';
import { battleGrid } from './battle-pixels';

// The threat panel above the cards: information only, never a button. Every answer is a tap on
// the threat itself on the field; the panel says what is coming, who acts, where to tap and how
// long is left. Its look is a dark glass slab, so it does not read as something to press.
export type CommandKind = 'interrupt'|'horn'|'spread'|'stack'|'evade'|'wave'|'spikes'|'bubble'|'phyl';
type Look = {how:string; sign:CombatDetail; ink:string; edge:string};
const LOOK:Record<CommandKind,Look> = {
  interrupt:{how:'Тапни по ворогу, що кастує',sign:'warning',ink:'#ffe2c4',edge:'#ff9469'},
  horn:{how:'Тапни по сектору — ухилитись',sign:'warning',ink:'#ffd9c9',edge:'#ff8a6c'},
  spread:{how:'Тапни по мітці — розійтись',sign:'cast-violet',ink:'#e8d0ff',edge:'#b888fa'},
  stack:{how:'Тапни по колу — зібратись',sign:'shards',ink:'#fff1bc',edge:'#f4c864'},
  evade:{how:'Тапни по зоні — відійти',sign:'boulder',ink:'#fff1d2',edge:'#dfa565'},
  wave:{how:'Тапни по хвилі — ухилитись',sign:'wave-edge',ink:'#c4f5ff',edge:'#75cbe3'},
  spikes:{how:'Тапни по зоні — відійти',sign:'bone',ink:'#eddbff',edge:'#ceb0f7'},
  bubble:{how:'Тапни по бульбашці — звільнити',sign:'cast-azure',ink:'#c8f6ff',edge:'#8adff2'},
  phyl:{how:'Тапни по філактерії — знищити',sign:'cast-violet',ink:'#efddff',edge:'#c99dea'},
};
export type CommandView = {
  kind:CommandKind; caption:string; state?:string; alt?:string;
  remaining:number; total:number;
  face?:HTMLImageElement|null; faceInk?:string; now?:number;
};
type Rect = {x:number;y:number;w:number;h:number};

// A hero's face at the battle's pixel size: native portrait pixels, k device pixels each, cropped.
function paintFace(g:CanvasRenderingContext2D,img:HTMLImageElement,x:number,y:number,size:number){
  if(!img.complete||!img.naturalWidth)return false;
  const t=g.getTransform?.(),m=t&&typeof t.a==='number'?t:{a:1,d:1,e:0,f:0};
  const k=Math.max(1,Math.round(1.45*m.a)),X=Math.round(x*m.a+m.e),Y=Math.round(y*m.d+m.f),S=Math.round(size*m.a);
  const n=img.naturalWidth,off=Math.round((S/k-n)/2)*k;
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  g.beginPath();g.rect(X,Y,S,S);g.clip();g.drawImage(img,X+off,Y-k,n*k,n*k);g.restore();
  return true;
}

export function commandPanelHeight(v:{alt?:string}){return v.alt?72:56;}

export function paintCommandPanel(g:CanvasRenderingContext2D,r:Rect,v:CommandView,font:string){
  const L=LOOK[v.kind],f=Math.max(0,Math.min(1,v.remaining/Math.max(.01,v.total))),late=f<.22;
  g.save();
  g.fillStyle='rgba(8,11,17,.84)';g.fillRect(r.x,r.y,r.w,r.h);
  const p=battleGrid(g),x1=r.x+r.w,y1=r.y+r.h;
  p.line(r.x,r.y,x1,r.y,L.edge,1,1);p.line(r.x,y1,x1,y1,L.edge,1,1);p.line(r.x,r.y,r.x,y1,L.edge,1,1);p.line(x1,r.y,x1,y1,L.edge,1,1);p.end();
  // Who acts, or what threatens.
  const s=40,ix=r.x+8,iy=r.y+8;
  g.fillStyle='#0b0e14';g.fillRect(ix-1,iy-1,s+2,s+2);g.fillStyle='#1d2430';g.fillRect(ix,iy,s,s);
  if(!(v.face&&paintFace(g,v.face,ix,iy,s)))paintDetail(g,L.sign,ix+s/2,iy+s/2,s*.82);
  if(v.face&&v.faceInk){g.fillStyle=v.faceInk;g.fillRect(ix,iy+s-2,s,2);}
  const tx=ix+s+10,right=r.x+r.w-10,room=right-tx-46;
  g.textBaseline='alphabetic';g.textAlign='left';
  g.font=`800 11.5px ${font}`;g.fillStyle=L.ink;g.fillText(v.caption.toUpperCase(),tx,r.y+19,room);
  g.font=`800 ${v.state?14:15}px ${font}`;g.fillStyle=v.state?'#cfe0dd':'#fff3df';g.fillText(v.state||L.how,tx,r.y+38,right-tx);
  if(v.alt){g.font=`750 12.5px ${font}`;g.fillStyle=Math.floor((v.now??0)/.35)%2===0?'#ffe28a':'#e2b45a';g.fillText(v.alt,tx,r.y+56,right-tx);}
  g.textAlign='right';g.font=`800 15px ${font}`;g.fillStyle=late?'#ff9b89':L.ink;
  g.fillText(Math.max(0,v.remaining).toFixed(1)+' с',right,r.y+19);
  // Time left drains along the bottom edge.
  const bx=r.x+8,bw=r.w-16,by=r.y+r.h-6;
  g.fillStyle='#1c1418';g.fillRect(bx,by,bw,3);g.fillStyle=late?'#ff7d68':L.edge;g.fillRect(bx,by,Math.round(bw*f),3);
  g.restore();
}
