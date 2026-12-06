// Compact single-action party HUD. The charge preview and combat use one rate.
import frameArt from './ui-pixellab/frame.png';
import plateArt from './ui-pixellab/plate.png';
import socketArt from './ui-pixellab/socket.png';
export const ULT_CHARGE_SECONDS = 16;
export const PARTY_CARD_HEIGHT = 90;
const clamp = (x:number)=>Math.max(0,Math.min(1,x));

type Hero = {
  dead:boolean; ult:number; ultN:string; hp:number; max:number;
  bub?:unknown; stun:number; kickOrder?:unknown; kickCd:number; skFlash?:number[];
  st:{ult:number}; d:{n:string;c:string;l:string;kick?:string};pt?: HTMLImageElement;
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
// The largest size from 14 down to 11.5 that keeps the name on one line inside the plate.
function abilityFit(g:CanvasRenderingContext2D,s:string,max:number,font:string){
  for(let size=14;size>=11.5;size-=.5){g.font=`750 ${size}px ${font}`;if(g.measureText(s).width<=max)return size;}
  return 11.5;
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
export function paintPartyCard(g:CanvasRenderingContext2D,b:Rect,h:Hero,index:number,actionWindow:boolean,
  deadText:string,font:string,showKeys:boolean){
  const {x,y,w}=b,state=ultStatus(h,actionWindow),ready=state.kind==='ready', dead=state.kind==='dead';
  const bt={x:x+2,y:y+39,w:w-4,h:b.h-42};
  g.save();
  // Portrait: keep its pixels sharp and give the hero a colored strip, not a second border.
  g.fillStyle=dead?'#24232b':'#242934';g.fillRect(x+4,y+4,30,30);
  g.fillStyle=dead?'#756779':h.d.c;g.fillRect(x+4,y+4,2,30);
  if(h.pt?.complete&&h.pt.naturalWidth){
    g.imageSmoothingEnabled=false;g.globalAlpha=dead?.44:1;
    g.drawImage(h.pt,x+6,y+4,29,30);g.globalAlpha=1;
  }else label(g,h.d.l,x+20,y+26,dead?'#8f8790':'#e9dcc6',13,font,23);
  label(g,h.d.n,x+40,y+16,dead?'#a29a9c':'#f1e7d6',13,font,w-(showKeys?56:44),'left');
  if(showKeys)label(g,''+(index+1),x+w-5,y+13,ready?'#edca82':'#92999e',10,font,9,'right');
  const hp=dead?0:clamp(h.hp/h.max), hw=w-(h.d.kick&&!dead?62:46);
  g.fillStyle='#080e17';g.fillRect(x+40,y+24,hw,6);
  g.fillStyle=hp<.30?'#ff8b79':'#78ceaa';g.fillRect(x+40,y+24,Math.round(hw*hp),6);
  if(h.d.kick&&!dead){
    const kickReady=h.kickCd<=0, mark=h.kickOrder?'↗':kickReady?'!':''+Math.ceil(h.kickCd);
    g.fillStyle=h.kickOrder?'#72512e':kickReady?'#234b53':'#222832';g.fillRect(x+w-16,y+19,13,14);
    label(g,mark,x+w-9.5,y+30,h.kickOrder?'#ffcf84':kickReady?'#a0e9e9':'#bfc4cd',10,font,12);
  }
  g.fillStyle=(h.skFlash?.some(t=>t>0)&&!dead)?h.d.c:'#35363d';g.fillRect(x+3,y+36,w-6,1);
  const border=ready?'#f3d09a':dead?'#3c313a':state.kind==='blocked'?'#6c5960':'#4d5366';
  surface(g,bt,4,ready?'#dfb369':dead?'#242029':'#202633',border);
  if(!dead){
    g.globalAlpha=ready?1:state.kind==='blocked'?.46:.66;
    sliceArt(g,uiPlate,bt,10,7,false);
    g.globalAlpha=1;
  }
  if(!ready&&!dead&&state.charge>0){
    g.fillStyle=state.kind==='blocked'?'#7b6770':'#88babd';
    g.fillRect(bt.x+4,bt.y+bt.h-4,Math.round((bt.w-8)*state.charge),2);
  }
  // The plate's carved border takes ~10 units a side: long names shrink before they touch it.
  // A ready plate is gold and carved deeper: the name alone, centred, says it can be pressed.
  const inner=bt.w-(ready?30:24);
  label(g,h.ultN,x+w/2,bt.y+(ready?bt.h/2+5:20),ready?'#231924':dead?'#a399a4':'#efe6db',abilityFit(g,h.ultN,inner,font),font,inner);
  const tag=ready?'':dead?deadText.toUpperCase():state.kind==='blocked'?'ЗАБЛОКОВАНО':
    state.kind==='waiting'?'ОЧІКУЄ':state.remaining==null?'ЗАРЯД':state.remaining+' с';
  if(tag)label(g,tag,x+w/2,bt.y+bt.h-9,ready?'#4c352a':dead?'#ff9b94':state.kind==='blocked'?'#ffb8a4':'#b6dce1',12,font,inner);
  g.restore();
}
