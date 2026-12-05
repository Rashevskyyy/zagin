// Compact single-action party HUD. The charge preview and combat use one rate.
import frameArt from './ui-pixellab/frame.png';
import plateArt from './ui-pixellab/plate.png';
import socketArt from './ui-pixellab/socket.png';
import { paintSkillIcon } from './ui-pixellab/skill-icons';
export const ULT_CHARGE_SECONDS = 16;
export const PARTY_CARD_HEIGHT = 90;
const clamp = (x:number)=>Math.max(0,Math.min(1,x));

type Hero = {
  dead:boolean; ult:number; ultN:string; hp:number; max:number;
  bub?:unknown; stun:number; kickOrder?:unknown; kickCd:number; skFlash?:number[];
  st:{ult:number}; d:{n:string;c:string;l:string;kick?:string};pt?: HTMLImageElement; ultId?:string;
};
type Rect = {x:number;y:number;w:number;h:number};
type UltInput = Pick<Hero,'dead'|'ult'|'st'|'bub'|'stun'>;
type State = {kind:'ready'|'charging'|'blocked'|'dead'|'waiting';remaining:number|null;charge:number};
export function ultStatus(h:UltInput, actionWindow:boolean):State {
  const charge=clamp(h.ult);
  if(h.dead)return {kind:'dead',remaining:null,charge:0};
  if(h.bub||h.stun>0)return {kind:'blocked',remaining:null,charge};
  if(!actionWindow)return {kind:'waiting',remaining:null,charge};
  if(charge>=1)return {kind:'ready',remaining:0,charge};
  const rate=h.st.ult;
  return {kind:'charging',remaining:rate>0?Math.max(1,Math.ceil((1-charge)*ULT_CHARGE_SECONDS/rate-1e-8)):null,charge};
}

function label(g:CanvasRenderingContext2D,s:string,x:number,y:number,color:string,size:number,font:string,max:number,
  align:CanvasTextAlign='center'){
  g.font=`750 ${size}px ${font}`;g.textAlign=align;g.fillStyle=color;
  g.fillText(s,x,y,max);
}
function surface(g:CanvasRenderingContext2D,b:Rect,r:number,color:string,line:string){
  const {x,y,w,h}=b;
  g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);
  g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
  g.fillStyle=color;g.fill();g.strokeStyle=line;g.lineWidth=1;g.stroke();
}
const loadPlate=(src:string)=>{
  if(typeof Image==='undefined')return null;
  const pic=new Image();pic.src=src;return pic;
};
const uiFrame=loadPlate(frameArt),uiPlate=loadPlate(plateArt),uiSocket=loadPlate(socketArt);
// 9-slice drawn in device pixels at a whole number of device pixels per art pixel (the battle's
// pixel size), so HUD frames share the battle grid. `s` is the slice in art pixels; `d` (world
// units) is only an upper bound for small rectangles.
function sliceArt(g:CanvasRenderingContext2D,img:HTMLImageElement|null,b:Rect,s:number,d:number,fill=true){
  if(!img?.complete||!img.naturalWidth)return false;
  const t=g.getTransform?.(),m=t&&typeof t.a==='number'?t:{a:1,b:0,c:0,d:1,e:0,f:0},sw=img.naturalWidth,sh=img.naturalHeight;
  if(s*2>=Math.min(sw,sh))return false;
  const X0=Math.round(b.x*m.a+m.e),Y0=Math.round(b.y*m.d+m.f),X1=Math.round((b.x+b.w)*m.a+m.e),Y1=Math.round((b.y+b.h)*m.d+m.f);
  let k=Math.max(1,Math.round(1.45*m.a));
  while(k>1&&s*k*2>Math.min(X1-X0,Y1-Y0)-2)k--;
  const dw=s*k;if(dw*2>Math.min(X1-X0,Y1-Y0)||d<=0)return false;
  const col=[0,s,sw-s,sw],row=[0,s,sh-s,sh],dx=[X0,X0+dw,X1-dw,X1],dy=[Y0,Y0+dw,Y1-dw,Y1];
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  for(let y=0;y<3;y++)for(let x=0;x<3;x++)if(fill||x!==1||y!==1)g.drawImage(img,col[x],row[y],col[x+1]-col[x],row[y+1]-row[y],dx[x],dy[y],dx[x+1]-dx[x],dy[y+1]-dy[y]);
  g.restore();return true;
}
// Keep the same native plate on Canvas and the DOM; this does not change hit areas.
export function paintActionPlate(g:CanvasRenderingContext2D,b:Rect,tone:'primary'|'quiet'|'off'='primary'){
  g.save();
  g.fillStyle=tone==='primary'?'#64482c':tone==='quiet'?'#1a2a34':'#1c2430';
  g.fillRect(b.x,b.y,b.w,b.h);
  if(tone==='off')g.globalAlpha=.5;
  if(!sliceArt(g,tone==='primary'?uiPlate:uiSocket,b,tone==='primary'?10:9,7,false)){
    g.strokeStyle=tone==='primary'?'#d4aa70':'#596778';g.strokeRect(b.x,b.y,b.w,b.h);
  }
  g.restore();
}
export function paintCardsBase(g:CanvasRenderingContext2D,b:Rect){
  g.save();g.fillStyle='#17222c';g.fillRect(b.x,b.y,b.w,b.h);g.restore();
  if(sliceArt(g,uiFrame,b,15,12,false))return;
  // A single shared frame; five cards do not each need a heavy bevel.
  surface(g,b,6,'#151921','#514a49');
  g.fillStyle='#25262e';g.fillRect(b.x+5,b.y+1,b.w-10,1);
}
// HUD details are laid out in art pixels of the battle grid: k device pixels each, snapped to
// whole device pixels, so portraits, bars and icons share one pixel size with the battlefield.
type Pen={k:number;a:number;X:(x:number)=>number;Y:(y:number)=>number};
function pen(g:CanvasRenderingContext2D):Pen{
  const t=g.getTransform?.(),m=t&&typeof t.a==='number'?t:{a:1,d:1,e:0,f:0};
  return {k:Math.max(1,Math.round(1.45*m.a)),a:m.a,X:x=>Math.round(x*m.a+m.e),Y:y=>Math.round(y*m.d+m.f)};
}
const hex=(c:string)=>{const v=c.replace('#','');const n=parseInt(v.length===3?v.split('').map(q=>q+q).join(''):v,16);return [n>>16&255,n>>8&255,n&255];};
export function mixHex(a:string,b:string,t:number){const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');}
function hpColor(f:number){return f>.6?'#6fd08c':f>.3?'#e8c35a':'#ff7a66';}

export function paintPartyCard(g:CanvasRenderingContext2D,b:Rect,h:Hero,index:number,actionWindow:boolean,
  deadText:string,font:string,showKeys:boolean,now=0){
  const {x,y,w}=b,state=ultStatus(h,actionWindow),ready=state.kind==='ready',dead=state.kind==='dead';
  const P=pen(g),k=P.k,X0=P.X(x),Y0=P.Y(y),X1=P.X(x+w),Y1=P.Y(y+b.h);
  const AW=Math.floor((X1-X0)/k),AH=Math.floor((Y1-Y0)/k),wu=k/P.a; // wu: world units per art pixel
  const R=(ax:number,ay:number,aw:number,ah:number,c:string)=>{g.fillStyle=c;g.fillRect(X0+ax*k,Y0+ay*k,aw*k,ah*k);};
  const pulse=Math.floor(now/.35)%2===0,hp=dead?0:clamp(h.hp/h.max);
  // Recent damage lingers as a pale segment that drains toward the current health.
  const lag=h as Hero&{_lag?:number;_lagT?:number};
  if(lag._lag==null||hp>lag._lag||dead)lag._lag=hp;
  else lag._lag=Math.max(hp,lag._lag-Math.max(0,Math.min(.1,now-(lag._lagT??now)))*.55);
  lag._lagT=now;
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  // Portrait socket: the face at its native pixel size, cropped to the window.
  const PB=AW>=62?24:21,px0=2,py0=2;
  R(px0,py0,PB,PB,hp<.3&&!dead&&pulse?'#ff5b4a':'#090c12');
  R(px0+1,py0+1,PB-2,PB-2,dead?'#1d1b22':'#232a35');
  if(h.pt?.complete&&h.pt.naturalWidth){
    const n=h.pt.naturalWidth,wx=X0+(px0+1)*k,wy=Y0+(py0+1)*k,ws=(PB-2)*k;
    g.save();g.beginPath();g.rect(wx,wy,ws,ws);g.clip();
    g.globalAlpha=dead?.38:1;
    g.drawImage(h.pt,wx+Math.round((PB-2-n)/2)*k,wy-1*k,n*k,n*k);
    g.restore();
  }
  R(px0+1,py0+1,PB-2,1,'rgba(255,255,255,.10)');
  R(px0+1,py0+PB-3,PB-2,2,dead?'#4a4350':h.d.c);
  // Name, health and the interrupt socket.
  const right=AW-2,kick=!!h.d.kick&&!dead,bx=px0+PB+3,bw=right-bx-(kick?11:0),by=13;
  R(bx,by,bw,7,'#070a10');R(bx+1,by+1,bw-2,5,'#1b212b');
  const fill=Math.round((bw-2)*hp),ghost=Math.round((bw-2)*(lag._lag??hp));
  if(ghost>fill)R(bx+1+fill,by+1,ghost-fill,5,'#f1dcc0');
  if(fill>0){const c=hpColor(hp);R(bx+1,by+1,fill,5,c);R(bx+1,by+1,fill,1,mixHex(c,'#ffffff',.35));R(bx+1,by+5,fill,1,mixHex(c,'#000000',.28));}
  for(let q=1;q<4;q++)R(bx+1+Math.round((bw-2)*q/4),by+1,1,5,'rgba(7,10,16,.55)');
  if(kick){
    const kx=right-9,ky=by-1,kr=h.kickCd<=0,ord=!!h.kickOrder;
    R(kx,ky,9,9,ord?'#ffcf4a':kr?'#7fe0e0':'#090c12');R(kx+1,ky+1,7,7,ord?'#5b3f1d':kr?'#16353c':'#1b212b');
    paintSkillIcon(g,h.d.kick==='ranged'?'kick.ranged':'kick.melee',X0+(kx+1)*k,Y0+(ky+1)*k,7*k,kr||ord?1:.4);
  }
  R(1,PB+3,AW-2,1,(h.skFlash?.some(t=>t>0)&&!dead)?h.d.c:'#2b3039');
  // Ultimate button: icon, charge filling from below, gold when ready.
  const ux=1,uy=PB+5,uw=AW-2,uh=AH-uy-1;
  const base=dead?'#1b1a20':ready?'#d6a65a':state.kind==='blocked'?'#2b2328':'#1a212c';
  R(ux,uy,uw,uh,base);
  if(!ready&&!dead&&state.charge>0){
    const ch=Math.round((uh-2)*state.charge);
    R(ux+1,uy+uh-1-ch,uw-2,ch,mixHex(base,state.kind==='blocked'?'#7b6770':h.d.c,.26));
  }
  if(ready){R(ux+1,uy+1,uw-2,1,'#ffe7a8');R(ux+1,uy+uh-2,uw-2,1,'#9c6f33');}
  g.restore();
  g.save();
  if(!dead){g.globalAlpha=ready?1:state.kind==='blocked'?.5:.72;sliceArt(g,uiPlate,{x:x+ux*wu,y:y+uy*wu,w:uw*wu,h:uh*wu},10,7,false);g.globalAlpha=1;}
  g.restore();
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  const IS=Math.min(24,uh-6),ix=ux+4,iy=uy+Math.floor((uh-IS)/2),id=h.ultId||'';
  R(ix-1,iy-1,IS+2,IS+2,'#090c12');R(ix,iy,IS,IS,ready?'#3a2814':'#121821');
  paintSkillIcon(g,id,X0+ix*k,Y0+iy*k,IS*k,dead?.3:1);
  if(!ready&&!dead){const dim=Math.round(IS*(1-state.charge));if(dim>0)R(ix,iy,IS,dim,state.kind==='blocked'?'rgba(70,20,26,.62)':'rgba(6,9,14,.62)');}
  if(ready){
    const c=pulse?'#ffe28a':'#c98f2e';
    R(ux-1,uy-1,uw+2,1,c);R(ux-1,uy+uh,uw+2,1,c);R(ux-1,uy-1,1,uh+2,c);R(ux+uw,uy-1,1,uh+2,c);
    if(pulse)for(const [sx,sy] of [[ux-1,uy-1],[ux+uw,uy-1],[ux-1,uy+uh],[ux+uw,uy+uh]]){R(sx-1,sy,3,1,'#fff6d6');R(sx,sy-1,1,3,'#fff6d6');}
  }
  g.restore();
  // Text stays in world units at full resolution.
  g.save();
  label(g,h.d.n,x+bx*wu,y+10*wu,dead?'#a29a9c':'#f1e7d6',13,font,(right-bx)*wu,'left');
  if(showKeys)label(g,''+(index+1),x+w-3,y+9,ready?'#edca82':'#92999e',10,font,9,'right');
  const tx=x+(ix+IS+3)*wu,tw=(ux+uw-3-(ix+IS+3))*wu,tc=ready?'#2a1a10':dead?'#8d8590':'#efe6db';
  const name=dead?deadText:h.ultN,lines=fitLines(g,name,tw,font);
  const lh=lines.size+1,top=y+uy*wu+(uh*wu-lh*lines.rows.length)/2+lines.size*.82;
  lines.rows.forEach((s,i)=>label(g,s,tx+tw/2,top+i*lh,tc,lines.size,font,tw));
  if(!ready&&!dead&&state.remaining!=null){
    const cxw=x+(ix+IS/2)*wu,cyw=y+(iy+IS/2)*wu+5.5;
    g.font=`800 15px ${font}`;g.textAlign='center';g.lineJoin='round';g.lineWidth=3.5;g.strokeStyle='rgba(6,8,12,.92)';
    g.strokeText(''+state.remaining,cxw,cyw);g.fillStyle='#fff3dc';g.fillText(''+state.remaining,cxw,cyw);
  }else if(state.kind==='blocked'||state.kind==='waiting'){
    label(g,state.kind==='blocked'?'✕':'…',x+(ix+IS/2)*wu,y+(iy+IS/2)*wu+5,state.kind==='blocked'?'#ffb8a4':'#b6dce1',14,font,IS*wu);
  }
  g.restore();
}
// One or two lines at the largest size from 13 down to 10.5 that fit the width.
function fitLines(g:CanvasRenderingContext2D,s:string,max:number,font:string){
  for(let size=13;size>=10.5;size-=.5){
    g.font=`750 ${size}px ${font}`;
    if(g.measureText(s).width<=max)return {size,rows:[s]};
    const words=s.split(' ');
    if(words.length>1){
      let best:[string,string]|null=null,bw=Infinity;
      for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),m=Math.max(g.measureText(a).width,g.measureText(b).width);if(m<bw){bw=m;best=[a,b];}}
      if(best&&bw<=max)return {size,rows:best};
    }
  }
  return {size:10.5,rows:[s]};
}
