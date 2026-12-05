import courtyard from './world-pixellab/courtyard.png';
import flameA from './world-pixellab/fire/flame-a.png';
import flameB from './world-pixellab/fire/flame-b.png';
import smoke from './world-pixellab/fire/smoke.png';
import embers from './world-pixellab/fire/embers.png';

// The image contains the complete courtyard and its landmarks. These
// coordinates map its existing art to the live interaction targets.
const urls={courtyard,flameA,flameB,smoke,embers};
type Art=keyof typeof urls;
const images:Partial<Record<Art,HTMLImageElement>>={};
let revision=0;
export function campAssetsRevision(){
  if(!images.courtyard&&typeof Image!=='undefined'){
    for(const n of Object.keys(urls) as Art[]){
      const im=new Image();images[n]=im;
      im.onload=()=>{revision++;};
      im.src=urls[n];
    }
  }
  return revision;
}
function art(n:Art){const im=images[n];return im?.complete&&im.naturalWidth?im:null;}

export function campLayout(H:number,topY=118,botY=H-214){
  const W=540;
  const sh=Math.max(356,Math.min(730,botY-topY+16));
  const sy=topY-18;
  const k=Math.max(.65,Math.min(1,sh/565));
  const B=(x:number,y:number,w:number,h:number)=>({x:x*W,y:sy+y*sh,w:w*W,h:h*sh});
  const fire={x:W*.509,y:sy+sh*.685};
  return {
    W,H,k,sy,sh,fire,
    gate:B(.504,.475,.385,.405),
    obelisk:B(.723,.91,.145,.135),
    board:B(.829,.620,.303,.295),
    forge:B(.234,.565,.265,.255),
    vault:B(.835,.810,.141,.131),
    tents:B(.194,.904,.280,.295),
    seats:[[-105,-40],[109,-29],[-57,-63],[62,-63],[-96,36]]
      .map(([dx,dy])=>({x:fire.x+dx*k,y:fire.y+dy*k})),
  };
}
type Camp=ReturnType<typeof campLayout>;
function stamp(g:CanvasRenderingContext2D,n:Art,x:number,y:number,w:number,bottom=false){
  const im=art(n);if(!im||!(w>0))return;
  const h=w*im.naturalHeight/im.naturalWidth;
  g.imageSmoothingEnabled=false;
  g.drawImage(im,Math.round(x-w/2),Math.round(y-(bottom?h:h/2)),Math.round(w),Math.round(h));
}
export function paintCamp(L:Camp,k:number,_col:string,viewport=L.W,_journey=0){
  campAssetsRevision();
  const cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(viewport*k));cv.height=Math.max(1,Math.round(L.H*k));
  const g=cv.getContext('2d')!;
  const im=art('courtyard');
  g.fillStyle='#141b22';g.fillRect(0,0,cv.width,cv.height);
  if(!im)return cv;
  g.imageSmoothingEnabled=false;
  // Continue the scene edges on very wide displays. The native courtyard stays
  // centred and intact, even when the controls have a different aspect ratio.
  const scale=Math.max(cv.width/im.width,cv.height/im.height);
  g.globalAlpha=.42;
  g.drawImage(im,Math.round((cv.width-im.width*scale)/2),Math.round((cv.height-im.height*scale)/2),Math.ceil(im.width*scale),Math.ceil(im.height*scale));
  g.globalAlpha=1;
  const w=Math.round(L.W*k),h=Math.round(L.sh*k);
  g.drawImage(im,Math.floor((cv.width-w)/2),Math.round(L.sy*k),w,h);
  return cv;
}
export function drawFlames(g:CanvasRenderingContext2D,L:Camp,t:number,sparks:Array<{x:number;y:number;t:number;l:number}>){
  g.save();
  stamp(g,Math.floor(t*5)%2?'flameA':'flameB',L.fire.x,L.fire.y-1*L.k,23*L.k,true);
  for(const s of sparks){
    g.globalAlpha=Math.max(0,.35*(1-s.t/s.l));
    stamp(g,'embers',s.x,s.y,6*L.k);
  }
  g.restore();
}
export function drawSmoke(g:CanvasRenderingContext2D,_L:Camp,puffs:Array<{x:number;y:number;r:number;t:number;l:number}>){
  g.save();
  for(const p of puffs){
    g.globalAlpha=Math.max(0,.3*(1-p.t/p.l));
    stamp(g,'smoke',p.x,p.y,Math.max(4,p.r*1.35));
  }
  g.restore();
}
