import { paintDetail, type CombatDetail } from './world-pixellab/combat-detail/render';
import { paintActionPlate } from './hud-cards';
import { battleGrid } from './battle-pixels';

// The bottom command button: the one action the fight asks for right now, in the thumb zone.
// Tapping the threat itself on the field does the same; this is the always-reachable mirror.
export type CommandKind = 'interrupt'|'horn'|'spread'|'stack'|'evade'|'wave'|'spikes'|'bubble'|'phyl'|'hold';
type Look = {verb:string; sign:CombatDetail; ink:string; edge:string};
const LOOK:Record<CommandKind,Look> = {
  interrupt:{verb:'ПЕРЕРВАТИ',sign:'warning',ink:'#ffe2c4',edge:'#ff9469'},
  horn:{verb:'УХИЛИТИСЬ',sign:'warning',ink:'#ffd9c9',edge:'#ff8a6c'},
  spread:{verb:'РОЗІЙТИСЬ',sign:'cast-violet',ink:'#e8d0ff',edge:'#b888fa'},
  stack:{verb:'ЗІБРАТИСЬ',sign:'shards',ink:'#fff1bc',edge:'#f4c864'},
  evade:{verb:'ВІДІЙТИ',sign:'boulder',ink:'#fff1d2',edge:'#dfa565'},
  wave:{verb:'УХИЛИТИСЬ',sign:'wave-edge',ink:'#c4f5ff',edge:'#75cbe3'},
  spikes:{verb:'ВІДІЙТИ',sign:'bone',ink:'#eddbff',edge:'#ceb0f7'},
  bubble:{verb:'ЗВІЛЬНИТИ',sign:'cast-azure',ink:'#c8f6ff',edge:'#8adff2'},
  phyl:{verb:'ЗНИЩИТИ',sign:'cast-violet',ink:'#efddff',edge:'#c99dea'},
  hold:{verb:'ТРИМАТИ',sign:'ward',ink:'#fff1bc',edge:'#f4c864'},
};
export type CommandView = {
  kind:CommandKind; caption:string; verb?:string; state?:string;
  remaining:number; total:number; key?:string;
  face?:HTMLImageElement|null; faceInk?:string; pressed?:number; ready?:boolean; now?:number;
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

export function paintCommandButton(g:CanvasRenderingContext2D,r:Rect,v:CommandView,font:string){
  const L=LOOK[v.kind],f=Math.max(0,Math.min(1,v.remaining/Math.max(.01,v.total))),late=f<.22;
  const press=Math.max(0,Math.min(1,v.pressed??0)),dy=press>0?1.5:0;
  g.save();g.translate(0,dy);
  paintActionPlate(g,r,v.kind==='hold'&&!v.ready?'quiet':'primary');
  if(press>0){g.fillStyle=`rgba(255,240,210,${.14*press})`;g.fillRect(r.x+4,r.y+4,r.w-8,r.h-8);}
  // Icon socket: who acts, or what threatens.
  const s=r.h-18,ix=r.x+9,iy=r.y+(r.h-s)/2-2;
  g.fillStyle='#0b0e14';g.fillRect(ix-1,iy-1,s+2,s+2);g.fillStyle='#202733';g.fillRect(ix,iy,s,s);
  if(!(v.face&&paintFace(g,v.face,ix,iy,s)))paintDetail(g,L.sign,ix+s/2,iy+s/2,s*.82);
  if(v.face&&v.faceInk){g.fillStyle=v.faceInk;g.fillRect(ix,iy+s-2,s,2);}
  // Words: what is coming above, the action below, seconds on the right.
  const tx=ix+s+10,right=r.x+r.w-12,narrow=r.w<170;
  g.textBaseline='alphabetic';g.textAlign='left';
  g.font=`800 ${narrow?10.5:11.5}px ${font}`;g.fillStyle=L.ink;
  g.fillText(v.caption.toUpperCase(),tx,r.y+18,right-tx-(narrow?0:44));
  g.font=`850 ${v.state?14:narrow?16:19}px ${font}`;g.fillStyle=v.state?'#d8e3e2':'#fff3df';
  g.fillText(v.state||v.verb||L.verb,tx,r.y+(v.state?37:38),right-tx-(narrow?0:44));
  if(!narrow){
    g.textAlign='right';g.font=`800 15px ${font}`;g.fillStyle=late?'#ff9b89':L.ink;
    g.fillText(Math.max(0,v.remaining).toFixed(1)+' с',right,r.y+24);
    if(v.key){g.font=`750 10.5px ${font}`;g.fillStyle='#bfc6c9';g.fillText(v.key,right,r.y+39);}
  }
  // The time left drains along the bottom of the plate.
  const bx=r.x+10,bw=r.w-20,by=r.y+r.h-10;
  g.fillStyle='#21161c';g.fillRect(bx,by,bw,3);g.fillStyle=late?'#ff7d68':L.edge;g.fillRect(bx,by,Math.round(bw*f),3);
  g.restore();
  // A ready alternative pulses a gold rim so the choice is seen, not hunted for.
  if(v.ready&&v.kind==='hold'){
    const on=Math.floor((v.now??0)/.35)%2===0,c=on?'#ffe28a':'#c98f2e',e=3,p=battleGrid(g),x0=r.x-e,y0=r.y-e+dy,x1=r.x+r.w+e,y1=r.y+r.h+e+dy;
    p.line(x0,y0,x1,y0,c,1,2);p.line(x0,y1,x1,y1,c,1,2);p.line(x0,y0,x0,y1,c,2,1);p.line(x1,y0,x1,y1,c,2,1);
    if(on)for(const [x,y] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]])p.star(x,y,2,'#fff6d6','#ffcf4a');
    p.end();
  }
}
