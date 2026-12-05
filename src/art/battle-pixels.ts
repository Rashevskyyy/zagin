import { paintDetail } from './world-pixellab/combat-detail/render';
import { spriteStamp, type EffectSprite } from './world-pixellab/fx-sprites';
import { paintUltimate, type UltStamp } from './ultimate-vfx';

// Combat effects are drawn procedurally on the same pixel grid as the character art: one effect
// pixel is one hero art pixel (1.45 world units, one pixel of the battle buffer). Colours step
// down a short ramp instead of fading with alpha, and animation advances at ~20 frames per
// second, so effects read as pixel art rather than scaled, semi-transparent stamps.
// Gameplay telegraphs stay independent of this presentation layer.
const GRID = 1.45;
const FPS = 20;
type Fx = {
  k:string; x:number; y:number; t:number; l:number; c:string;
  r:number; R:number; a:number; w:number; s:number; face:number; sz:number;
  n:number; rot:number; ang:number; x1:number;y1:number;x2:number;y2:number;
  stamp?:UltStamp; crys?:boolean; c1?:string; c2?:string; big?:boolean; proj?:number; hit?:boolean;
  launch?:unknown;
  b?:{x:number;dead:boolean;v?:{top:number}};
};
type Particle = {x:number;y:number;t:number;l:number;s:number;sh:string;c:string;r:number;vx?:number;vy?:number};
const eased = (k:number)=>1-(1-k)**2;
const clamp = (x:number)=>Math.max(0,Math.min(1,x));
const step = (f:{t:number;l:number})=>clamp(Math.floor(f.t*FPS)/Math.max(1,f.l*FPS));

// ---------- colour ramps ----------
function rgb(c:string):[number,number,number]{
  if(c.startsWith('#')){const h=c.length===4?c.slice(1).split('').map(v=>v+v).join(''):c.slice(1,7);return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
  const m=c.match(/-?\d+(\.\d+)?/g);return m&&m.length>=3?[+m[0],+m[1],+m[2]]:[255,255,255];
}
const hex=(r:number,g:number,b:number)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const ramps=new Map<string,string[]>();
/** [highlight, base, shade, deep shadow] for any CSS colour. */
export function ramp(c:string){
  let r=ramps.get(c);if(r)return r;
  const [R,G,B]=rgb(c),mix=(t:number,to:[number,number,number])=>hex(R+(to[0]-R)*t,G+(to[1]-G)*t,B+(to[2]-B)*t);
  r=[mix(.62,[255,255,250]),hex(R,G,B),mix(.38,[26,18,40]),mix(.66,[18,12,30])];ramps.set(c,r);return r;
}

// ---------- pixel grid ----------
// Identity fallback for canvas stubs without getTransform (headless tests).
class DOMMatrixLike{a=1;b=0;c=0;d=1;e=0;f=0}
export function battleGrid(g:CanvasRenderingContext2D){
  const t=g.getTransform?.(),m=t&&typeof t.a==='number'?t:new DOMMatrixLike(), px=Math.max(1,Math.round(m.a*GRID));
  g.save();g.setTransform(1,0,0,1,0,0);
  const x=(a:number)=>Math.round((a*m.a+m.e)/px)*px;
  const y=(a:number)=>Math.round((a*m.d+m.f)/px)*px;
  const toPx=(len:number)=>len*m.a/px; // world length in grid cells
  function dot(a:number,b:number,c:string,w=1,h=w){
    g.fillStyle=c;g.fillRect(x(a)-Math.floor((w-1)/2)*px,y(b)-Math.floor((h-1)/2)*px,w*px,h*px);
  }
  function cell(cx:number,cy:number,c:string){g.fillStyle=c;g.fillRect(cx,cy,px,px);}
  function line(a:number,b:number,u:number,v:number,c:string,w=1,h=w){
    let xx=x(a), yy=y(b);const lastX=x(u), lastY=y(v);
    if(!Number.isFinite(xx+yy+lastX+lastY))return;
    const dx=Math.abs(lastX-xx), dy=-Math.abs(lastY-yy), sx=xx<lastX?px:-px, sy=yy<lastY?px:-px;
    let err=dx+dy;
    const rx=Math.floor((w-1)/2)*px,ry=Math.floor((h-1)/2)*px;
    g.fillStyle=c;
    for(;;){
      g.fillRect(xx-rx,yy-ry,w*px,h*px);if(xx===lastX&&yy===lastY)break;
      const e=2*err;if(e>=dy){err+=dy;xx+=sx}if(e<=dx){err+=dx;yy+=sy}
    }
  }
  function gem(a:number,b:number,c:string,half:number){
    for(let i=-half;i<=half;i++){
      const n=1+(half-Math.abs(i))*2;g.fillStyle=c;g.fillRect(x(a)-Math.floor((n-1)/2)*px,y(b)+i*px,n*px,px);
    }
  }
  /** Ellipse outline (or an arc of it) traced cell by cell; `dash` skips every other run. */
  function arc(a:number,b:number,r:number,ry:number,c:string,size=1,lo=0,hi=Math.PI*2,dash=0){
    const rr=Math.max(toPx(r),toPx(ry)),n=Math.max(8,Math.min(720,Math.ceil(rr*(hi-lo)*1.6)));
    const cx0=x(a),cy0=y(b),R=toPx(r)*px,RY=toPx(ry)*px,o=Math.floor((size-1)/2)*px;
    g.fillStyle=c;let last='';
    for(let i=0;i<=n;i++){
      if(dash&&Math.floor(i/dash)%2)continue;
      const t=lo+(hi-lo)*i/n,X=cx0+Math.round(Math.cos(t)*R/px)*px,Y=cy0+Math.round(Math.sin(t)*RY/px)*px,key=X+','+Y;
      if(key===last)continue;last=key;g.fillRect(X-o,Y-o,size*px,size*px);
    }
  }
  /** Ordered-dither fill of an ellipse: level 1..4 of 4 (Bayer 2x2). */
  function dither(a:number,b:number,r:number,ry:number,c:string,level:number){
    if(level<=0)return;const cx0=x(a),cy0=y(b),R=Math.max(1,Math.round(toPx(r))),RY=Math.max(1,Math.round(toPx(ry)));
    const B=[0,2,3,1];g.fillStyle=c;
    for(let j=-RY;j<=RY;j++){
      const half=Math.floor(R*Math.sqrt(Math.max(0,1-(j*j)/(RY*RY))));
      for(let i=-half;i<=half;i++){
        const gx=Math.round(cx0/px)+i,gy=Math.round(cy0/px)+j;
        if(B[(gx&1)+((gy&1)<<1)]<level)g.fillRect(gx*px,gy*px,px,px);
      }
    }
  }
  /** Burst of rays: 4 long axial rays and 4 short diagonals. */
  function rays(a:number,b:number,r0:number,r1:number,c:string,c2:string){
    const L0=Math.round(toPx(r0)),L1=Math.max(L0+1,Math.round(toPx(r1))),cx0=x(a),cy0=y(b);
    for(let i=L0;i<=L1;i++){
      g.fillStyle=i>L1-2?c2:c;
      g.fillRect(cx0+i*px,cy0,px,px);g.fillRect(cx0-i*px,cy0,px,px);g.fillRect(cx0,cy0+i*px,px,px);g.fillRect(cx0,cy0-i*px,px,px);
      const d=Math.round(i*.62);if(i<=Math.round(L1*.72)){g.fillStyle=c2;
        g.fillRect(cx0+d*px,cy0+d*px,px,px);g.fillRect(cx0-d*px,cy0+d*px,px,px);g.fillRect(cx0+d*px,cy0-d*px,px,px);g.fillRect(cx0-d*px,cy0-d*px,px,px);}
    }
  }
  function star(a:number,b:number,arm:number,c:string,c2:string){
    const cx0=x(a),cy0=y(b);g.fillStyle=c;g.fillRect(cx0,cy0,px,px);
    for(let i=1;i<=arm;i++){g.fillStyle=i===arm?c2:c;
      g.fillRect(cx0+i*px,cy0,px,px);g.fillRect(cx0-i*px,cy0,px,px);g.fillRect(cx0,cy0+i*px,px,px);g.fillRect(cx0,cy0-i*px,px,px);}
  }
  const sprite=(name:EffectSprite,a:number,b:number,w:number,r=0,h=0)=>
    spriteStamp(g,name,x(a),y(b),w*m.a,r,h*m.d);
  const detail=(name:Parameters<typeof paintDetail>[1],a:number,b:number,w:number,r=0,h?:number)=>
    paintDetail(g,name,x(a),y(b),w*m.a,h==null?undefined:h*m.d,r);
  return {px,x,y,toPx,cell,dot,line,gem,arc,dither,rays,star,sprite,detail,end:()=>g.restore()};
}
type Grid=ReturnType<typeof battleGrid>;

// ---------- reusable pixel pieces ----------
/** Crescent slash: a bright leading edge sweeping `sweep` radians, eroding from its tail. */
function crescent(p:Grid,x:number,y:number,r:number,a0:number,sweep:number,k:number,c:string,dir=1){
  const [hi,base,shade]=ramp(c),grow=Math.min(1,k*2.6),tail=Math.max(0,(k-.45)/.55);
  const lo=a0+dir*sweep*tail,top=a0+dir*sweep*grow;if(dir*(top-lo)<=0)return;
  const A=Math.min(lo,top),B=Math.max(lo,top);
  p.arc(x,y,r+GRID,r+GRID,shade,1,A,B);
  p.arc(x,y,r,r,base,1,A,B);
  p.arc(x,y,r-GRID,r-GRID,k<.5?hi:base,1,A,B);
  const tip=dir>0?B:A;p.dot(x+Math.cos(tip)*r,y+Math.sin(tip)*r,'#ffffff',2);
}
/** Lightning between two points, re-rolled every effect frame so it flickers. */
function bolt2(p:Grid,x1:number,y1:number,x2:number,y2:number,c:string,seed:number){
  const [hi,base]=ramp(c),dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),n=Math.max(2,Math.round(len/9)),nx=-dy/(len||1),ny=dx/(len||1);
  let px_=x1,py_=y1,s=seed*9301+49297;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280-.5;};
  for(let i=1;i<=n;i++){const t=i/n,j=i===n?0:rnd()*10,qx=x1+dx*t+nx*j,qy=y1+dy*t+ny*j;
    p.line(px_,py_,qx,qy,base,2);p.line(px_,py_,qx,qy,hi,1);px_=qx;py_=qy;}
}
/** Procedural projectile heads with short stepped trails. */
function missile(p:Grid,x:number,y:number,ang:number,kind:string,big:boolean,t:number){
  const ca=Math.cos(ang),sa=Math.sin(ang),G=GRID;
  if(kind==='arrow'||kind==='aimed'){
    const L=big?14:11;
    p.line(x-ca*L*G,y-sa*L*G,x,y,'#8a6a46');                       // shaft
    p.line(x-ca*L*G,y-sa*L*G,x-ca*(L-3)*G,y-sa*(L-3)*G,big?'#c9ffd2':'#8fd48a'); // fletching
    p.line(x,y,x+ca*2*G,y+sa*2*G,'#eef6ff');                        // head
    if(big){p.line(x-ca*(L+6)*G,y-sa*(L+6)*G,x-ca*(L+1)*G,y-sa*(L+1)*G,'#e8ffea');}
    return;
  }
  const col=kind==='fire'?'#ff8a45':kind==='frost'||kind==='fall'?'#78cfe7':kind==='shadow'?'#ad77db':kind==='heal'?'#81deb1':'#eebc63';
  const [hi,base,shade,deep]=ramp(col),r=big?3:2,fl=Math.floor(t*FPS)%2;
  for(let i=1;i<=(big?7:5);i++){ // trail: colour steps down, every other cell flickers
    const d=(r+i*1.6)*G,c=i<2?hi:i<4?base:i<6?shade:deep;
    if((i+fl)%3===0)continue;p.dot(x-ca*d+(-sa)*((i%2)*2-1)*G*.6,y-sa*d+ca*((i%2)*2-1)*G*.6,c,i<3&&big?2:1);
  }
  p.dot(x,y,deep,r*2+1);p.dot(x,y,base,r*2-1);p.dot(x,y,hi,Math.max(1,r*2-3));p.dot(x+ca*G,y+sa*G,'#ffffff',1);
  if(kind==='heal'||kind==='holy'){p.dot(x,y-r*G-G,hi);p.dot(x,y+r*G+G,hi);}
}
/** Danger zone on the floor: dithered fill, progress fill and a pixel rim that blinks at the end. */
export function pixelZone(g:CanvasRenderingContext2D,x:number,y:number,r:number,ry:number,c:string,f:number,o:{rim?:string;fill?:number;now?:number;dash?:boolean}={}){
  const p=battleGrid(g),[hi,base,shade]=ramp(c);
  p.dither(x,y,r,ry,shade,o.fill??1);
  if(f>0)p.dither(x,y,r*f,ry*f,base,2);
  const blink=f>.8&&Math.floor((o.now??0)*10)%2===0;
  p.arc(x,y,r,ry,o.rim||(blink?hi:base),1,0,Math.PI*2,o.dash?3:0);
  p.end();
}
/** Cone telegraph: dithered sector, progress sector and a pixel rim. */
export function pixelCone(g:CanvasRenderingContext2D,x:number,y:number,r:number,a:number,w:number,c:string,f:number,now=0){
  const p=battleGrid(g),[hi,base,shade]=ramp(c),R=Math.round(p.toPx(r)),cx0=p.x(x),cy0=p.y(y),px=p.px,B=[0,2,3,1];
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const d=Math.hypot(i,j);if(d>R||d<1)continue;
    let da=Math.atan2(j,i)-a;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;if(Math.abs(da)>w)continue;
    const gx=Math.round(cx0/px)+i,gy=Math.round(cy0/px)+j,lv=d<=R*f?2:1;
    if(B[(gx&1)+((gy&1)<<1)]<lv){g.fillStyle=d<=R*f?base:shade;g.fillRect(gx*px,gy*px,px,px);}}
  const blink=f>.8&&Math.floor(now*10)%2===0,rim=blink?hi:base;
  p.arc(x,y,r,r,rim,1,a-w,a+w);
  p.line(x,y,x+Math.cos(a-w)*r,y+Math.sin(a-w)*r,rim);p.line(x,y,x+Math.cos(a+w)*r,y+Math.sin(a+w)*r,rim);
  p.end();
}
/** Dashed pixel line (orders, tethers). */
export function pixelDash(g:CanvasRenderingContext2D,x1:number,y1:number,x2:number,y2:number,c:string,on=4,off=3,size=1,phase=0){
  const p=battleGrid(g),len=Math.hypot(x2-x1,y2-y1),n=Math.max(1,Math.round(p.toPx(len))),ux=(x2-x1)/n,uy=(y2-y1)/n;
  for(let i=0;i<n;i++)if((i+phase)%(on+off)<on)p.dot(x1+ux*i,y1+uy*i,c,size);
  p.end();
}
/** Pixel ellipse ring (selection, auras). */
export function pixelRing(g:CanvasRenderingContext2D,x:number,y:number,r:number,ry:number,c:string,size=1,dash=0){
  const p=battleGrid(g);p.arc(x,y,r,ry,c,size,0,Math.PI*2,dash);p.end();
}
// 5x7 digits for damage numbers, drawn on the same grid with a dark outline.
const FONT:Record<string,string[]>={
  '0':['01110','10001','10011','10101','11001','10001','01110'],'1':['00100','01100','00100','00100','00100','00100','01110'],
  '2':['01110','10001','00001','00010','00100','01000','11111'],'3':['11110','00001','00001','01110','00001','00001','11110'],
  '4':['00010','00110','01010','10010','11111','00010','00010'],'5':['11111','10000','11110','00001','00001','10001','01110'],
  '6':['00110','01000','10000','11110','10001','10001','01110'],'7':['11111','00001','00010','00100','01000','01000','01000'],
  '8':['01110','10001','10001','01110','10001','10001','01110'],'9':['01110','10001','10001','01111','00001','00010','01100'],
  '+':['00000','00100','00100','11111','00100','00100','00000'],'-':['00000','00000','00000','11111','00000','00000','00000'],
  '!':['00100','00100','00100','00100','00100','00000','00100'],'%':['11001','11010','00010','00100','01000','01011','10011'],
};
export const pixelText=(s:string)=>/^[0-9+\-!%]+$/.test(s);
export function pixelNumber(g:CanvasRenderingContext2D,s:string,x:number,y:number,c:string,scale=1){
  const p=battleGrid(g),px=p.px*scale,w=(s.length*6-1)*px,left=p.x(x)-Math.floor(w/2/px)*px,top=p.y(y)-7*px;
  const [hi,,,deep]=ramp(c);
  for(const pass of [0,1,2])for(let n=0;n<s.length;n++){const gl=FONT[s[n]];if(!gl)continue;
    for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(gl[j][i]==='1'){
      const X=left+(n*6+i)*px,Y=top+j*px;
      if(pass===0){g.fillStyle=deep;g.fillRect(X-px,Y-px,px*3,px*3);}
      else if(pass===1){g.fillStyle=c;g.fillRect(X,Y,px,px);}
      else if(j<2){g.fillStyle=hi;g.fillRect(X,Y,px,px);}
    }}
  p.end();
}

// ---------- effects on the floor ----------
export function crystalGround(g:CanvasRenderingContext2D, effects:Fx[]){
  const p=battleGrid(g);
  for(const f of effects){
    if(f.t<0)continue;const k=step(f),x=f.x,y=f.y;
    if(f.k==='scorch'){
      p.dither(x,y,f.r,f.r*.42,'#1a1420',k<.5?3:k<.8?2:1);
      if(k<.35)p.dither(x,y,f.r*.6,f.r*.25,'#3a2420',2);
    }else if(f.k==='ring'||f.k==='wave'){
      const r=f.r+(f.R-f.r)*eased(k),[hi,base,shade]=ramp(f.c||'#ffffff');
      const c=k<.3?hi:k<.7?base:shade;
      p.arc(x,y,r,r*.46,c,k<.5?2:1,0,Math.PI*2,k>.75?2:0);
      if(f.k==='wave'&&k<.6)p.arc(x,y,r*.72,r*.33,shade,1);
    }else if(f.k==='stuck'){
      if(k<.85)missile(p,x,y,Math.PI*.40+(f.ang||0),'arrow',false,0);
    }else if(f.k==='cleave'){
      const r=f.r*(.65+.35*k);crescent(p,x,y,r*.7,(f.a||0)-.9,1.8,k,'#ffd9a0');
    }
  }
  p.end();
}

// ---------- effects in the air, projectiles and particles ----------
export function crystalFX(g:CanvasRenderingContext2D,effects:Fx[],particles:Particle[],foot:(e:NonNullable<Fx['b']>)=>number, meteor?:{t:number,x:number,y:number},warning=false){
  const p=battleGrid(g);
  const base=warning?.62:1; // effects step back while a telegraph needs the player's attention
  for(const f of effects){
    if(f.t<0||f.launch)continue;const k=step(f),x=f.x,y=f.y;
    g.globalAlpha=base;
    if(f.proj&&(f.k in PROJ)){missile(p,x,y,f.ang,f.k,!!(f.big||f.k==='aimed'),f.t);continue}
    switch(f.k){
    case 'ultimate': {
      const b=f.b;if(!f.stamp||b?.dead)break;
      paintUltimate(g,p,f.stamp,b?.x??x,b?foot(b)-(b.v?.top||64)*.34:y,clamp(f.t/f.l),f.c,warning);
      break;
    }
    case 'bladeContact':{
      const a=f.ang||0;
      crescent(p,x-Math.cos(a)*6,y-Math.sin(a)*6,13*f.sz,a-1.9,2.4,k,'#fff2d8');
      if(k<.4){const [hi,b2]=ramp('#ffe7a8');p.rays(x,y,1.5,(5+9*k/.4)*f.sz,hi,b2);}
      if((f as Fx & {dbl?:boolean}).dbl&&k>.25)crescent(p,x,y+3,11*f.sz,a+1.1,2.2,Math.min(1,(k-.25)/.75),'#e8f2ff',-1);
      break;
    }
    case 'slash':
      crescent(p,x,y,(12+3*k)*f.sz,(f.rot||0)*f.face+(f.face>0?-2.2:-0.9),2.2,k,f.c||'#ffffff',f.face>0?1:-1);
      break;
    case 'flash':{
      const R=Math.max(8,Math.min(60,f.r||16)),[hi,b2,sh]=ramp(rgbToHex(f.c));
      if(k<.18){p.dot(x,y,'#ffffff',Math.max(3,Math.round(p.toPx(R*.5))));p.arc(x,y,R*.42,R*.42,hi,2);}
      else if(k<.6){const q=(k-.18)/.42;p.rays(x,y,R*(.2+.25*q),R*(.45+.5*q),hi,b2);p.dot(x,y,b2,3);}
      else{const q=(k-.6)/.4;for(let i=0;i<8;i++){const a=i*Math.PI/4,d=R*(.95+.25*q);if((i+Math.floor(f.t*FPS))%3)p.dot(x+Math.cos(a)*d,y+Math.sin(a)*d,sh);}}
      break;
    }
    case 'beam':case 'kick':case 'zap':{
      const col=f.k==='kick'?'#5fe0e0':f.k==='zap'?'#bfeaff':'#9dffb5';
      if(k<.85)bolt2(p,f.x1,f.y1,f.x2,f.y2,col,Math.floor(f.t*FPS));
      const [hi,b2]=ramp(col);p.rays(f.x2,f.y2,1.5,4+6*(1-k),hi,b2);
      break;
    }
    case 'stars':{
      const [hi,b2,sh]=ramp(f.c||'#ffe066'),n=Math.min(8,Math.max(3,Math.round((f.n||8)/1.6))),R=(f.R||36)*(.45+.55*eased(k));
      for(let i=0;i<n;i++){const a=i/n*Math.PI*2+f.t*5,arm=k<.6?2:1;p.star(x+Math.cos(a)*R,y+Math.sin(a)*R*.55,arm,k<.6?hi:b2,k<.6?b2:sh);}
      break;
    }
    case 'ice':{
      const col=f.crys?'#7ff3ee':'#9fd8ff',[hi,b2,sh]=ramp(col),n=Math.min(10,f.n||7),R=(f.crys?20:15)*(f.s||1);
      for(let i=0;i<n;i++){const a=i/n*Math.PI*2+i*.7,d=R*(.3+.7*eased(Math.min(1,k*1.6))),h=Math.max(1,Math.round((2+(i%3))*(1-k*.6)));
        const sx=x+Math.cos(a)*d,sy=y+Math.sin(a)*d*.6;p.gem(sx,sy,k<.7?b2:sh,h);p.dot(sx,sy-GRID*h,hi);}
      break;
    }
    case 'daggers':{
      for(let i=0;i<3;i++){const a=(f.ang||0)+(i-1)*.5,d=(8+18*eased(k));const sx=x+Math.cos(a)*d,sy=y+Math.sin(a)*d;
        p.line(sx,sy,sx+Math.cos(a)*7,sy+Math.sin(a)*7,'#e8eef8');p.dot(sx,sy,'#6b5a4a');}
      break;
    }
    case 'wardCatch':{
      const b=f.b;if(!b||b.dead)break;
      if(k<.9)p.sprite('shield',b.x+f.face*(23+4*eased(k)),foot(b)-(b.v?.top||64)*.57,38+14*eased(k),f.face===-1?Math.PI:0);
      break;
    }
    case 'emberLeap':{
      const lead=Math.min(1,k*1.65),[hi,b2,sh]=ramp('#ff8a45');
      for(let i=4;i>=0;i--){const v=lead-i*.08;if(v<0)continue;
        const sx=f.x1+(f.x2-f.x1)*v,sy=f.y1+(f.y2-f.y1)*v-Math.sin(Math.PI*v)*28,r=Math.max(1,3-i*.6);
        p.dot(sx,sy,i<1?hi:i<3?b2:sh,Math.round(r*2));}
      break;
    }
    case 'frostFork':{
      const [hi,b2,sh]=ramp('#9fd8ff'),dx=f.x2-f.x1,dy=f.y2-f.y1,lead=Math.min(1,.2+k*1.6);
      p.line(f.x1,f.y1,f.x1+dx*lead,f.y1+dy*lead,sh,2);p.line(f.x1,f.y1,f.x1+dx*lead,f.y1+dy*lead,hi,1); // frost trail
      for(let i=1;i<=5;i++){if(i/5>lead)break;const sx=f.x1+dx*i/5,sy=f.y1+dy*i/5;p.gem(sx,sy,b2,i===5?4:3);p.dot(sx,sy-GRID*3,hi);}
      break;
    }
    case 'shieldup':case 'bubble':case 'pillar':{
      const b=f.b;if(!b||b.dead)break;
      const by=foot(b),top=by-(b.v?.top||64);
      if(f.k==='shieldup'){if(k<.92)p.sprite('shield',b.x,top-10-19*k,26+7*k);}
      else if(f.k==='bubble'){
        const cy=by-(by-top)*.47,rx=(b.v?.top||64)*.34,ry=(by-top)*.58,[hi,b2,sh]=ramp('#8fd8ff');
        if(!(k>.8&&Math.floor(f.t*FPS)%2)){p.arc(b.x,cy,rx,ry,sh,1);p.arc(b.x,cy,rx-GRID,ry-GRID,b2,1,Math.PI*1.1,Math.PI*1.6);p.dot(b.x-rx*.45,cy-ry*.55,hi,2);}
      }else{
        const h=12+70*eased(k),[hi,b2,sh]=ramp('#9dffb5'),w=Math.max(2,Math.round(p.toPx(14)));
        for(let j=0;j<Math.round(p.toPx(h));j++){const yy=by-j*GRID;if((j+Math.floor(f.t*FPS))%4===0)continue;
          p.dot(b.x,yy,j%3?b2:hi,1);if(j%2===0){p.dot(b.x-w*GRID*.5,yy,sh,1);p.dot(b.x+w*GRID*.5,yy,sh,1);}}
      }
      break;
    }
    case 'drop':case 'fall':
      if(!f.hit)missile(p,x+(1-k)*16,y-(f.k==='fall'?300:260)*(1-k),Math.PI*.5,f.k==='fall'?'fall':'arrow',f.k==='fall',f.t);
      break;
    case 'spike':{
      const h=35*f.s*Math.min(1,k*6);
      if(k<.9)p.detail('bone',x,y-h*.50,Math.max(4,h*.38),0,h);
      break;
    }
    }
  }
  g.globalAlpha=base;
  for(const q of particles){
    const k=clamp(q.t/q.l);if(k>=1)continue;
    const [hi,b2,sh,dp]=ramp(q.c),c=k<.12?hi:k<.55?b2:k<.82?sh:dp,s=Math.max(1,Math.min(3,Math.round(p.toPx(q.s)*.85*(k<.6?1:.6))));
    switch(q.sh){
    case 'smoke':{if(k>.85)break;const r=q.s*(.55+.35*k)*(1-k*.5);p.dither(q.x,q.y,r,r*.85,k<.45?sh:dp,4);if(k<.4)p.dither(q.x-r*.25,q.y-r*.3,r*.4,r*.35,b2,4);break;}
    case 'plus':p.dot(q.x,q.y,c,1,3);p.dot(q.x,q.y,c,3,1);break;
    case 'flake':if(k<.7){p.dot(q.x-GRID,q.y,c);p.dot(q.x+GRID,q.y,c);p.dot(q.x,q.y-GRID,c);p.dot(q.x,q.y+GRID,c);}else p.dot(q.x,q.y,c);break;
    case 'shard':p.line(q.x,q.y,q.x+Math.cos(q.r)*GRID*(s+1),q.y+Math.sin(q.r)*GRID*(s+1),c);break;
    case 'spark':{const vx=q.vx||0,vy=q.vy||0,v=Math.hypot(vx,vy)||1;p.line(q.x,q.y,q.x-vx/v*GRID*2,q.y-vy/v*GRID*2,c);break;}
    default:{
      const vx=q.vx||0,vy=q.vy||0,v=Math.hypot(vx,vy);
      if(v>120&&k<.5)p.line(q.x,q.y,q.x-vx/v*GRID*2,q.y-vy/v*GRID*2,c); // fast sparks streak
      else p.dot(q.x,q.y,c,s);
    }
    }
  }
  if(meteor){
    g.globalAlpha=1;const k=clamp(1-meteor.t/.8);
    missile(p,meteor.x+(1-k)*170,meteor.y-(1-k)*330,2.05,'fire',true,meteor.t);
  }
  g.globalAlpha=1;
  p.end();
}
const PROJ:Record<string,1>={arrow:1,aimed:1,fire:1,frost:1,holy:1,heal:1,shadow:1,fall:1};
function rgbToHex(c:string){return c&&!c.startsWith('#')?hex(...rgb(c)):c||'#ffffff';}
