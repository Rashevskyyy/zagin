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
  const sh=Math.max(246,Math.min(730,botY-topY+16));
  const sy=topY-18;
  const k=Math.max(.50,Math.min(1,sh/565));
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
  const w=Math.min(cv.width,Math.round(L.W*k)),h=Math.round(L.sh*k);
  const x=Math.floor((cv.width-w)/2),y=Math.round(L.sy*k);
  // Mobile uses one edge-to-edge scene. On wide screens the sides are filled with
  // mirrored copies of the scene's outer slice at the same pixel scale (stretching a
  // thin rim smeared it into streaks), then faded into the background colour.
  if(x>0) {
    const sw=Math.max(1,Math.floor(im.width*.3)),dw=Math.max(1,Math.round(sw*w/im.width));
    for(const side of [-1,1]){
      const sx=side<0?0:im.width-sw;
      for(let i=0;;i++){
        const edge=side<0?x-i*dw:x+w+i*dw;
        if(side<0?edge<=0:edge>=cv.width)break;
        g.save();
        if(i%2===0){ // mirrored: the scene's edge column meets itself at the seam
          g.translate(edge,0);g.scale(-1,1);g.drawImage(im,sx,0,sw,im.height,side<0?0:-dw,y,dw,h);
        }else g.drawImage(im,sx,0,sw,im.height,side<0?edge-dw:edge,y,dw,h);
        g.restore();
      }
      const fade=g.createLinearGradient(side<0?x:x+w,0,side<0?0:cv.width,0);
      fade.addColorStop(0,'rgba(20,27,34,.35)');fade.addColorStop(.6,'rgba(20,27,34,.85)');fade.addColorStop(1,'#141b22');
      g.fillStyle=fade;g.fillRect(side<0?0:x+w,y,side<0?x:cv.width-x-w,h);
    }
  }
  // Continue the dark foreground behind the travel controls on long phone screens.
  // Only the existing PixelLab pixels are sampled; the interactive scene stays unchanged.
  const pad=cv.height-y-h;
  if(pad>4){
    const row=Math.min(im.height,Math.max(1,Math.ceil(im.height*pad/h)));
    g.save();g.translate(x,y+h);g.scale(1,-1);
    g.drawImage(im,0,im.height-row,im.width,row,0,-pad,w,pad);g.restore();
    const dusk=g.createLinearGradient(0,y+h,0,cv.height);
    dusk.addColorStop(0,'rgba(20,27,34,.10)');dusk.addColorStop(.4,'rgba(20,27,34,.69)');dusk.addColorStop(1,'#141b22');
    g.fillStyle=dusk;g.fillRect(x,y+h,w,pad);
  }
  g.drawImage(im,x,y,w,h);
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
