import mines from './side-mines.png';
import temple from './side-temple.png';
import crypt from './side-crypt.png';
import { SIDE_BACKDROPS } from './side-backdrops';

// Side-on battle backdrops: one tall PixelLab column per dungeon (back wall, open floor,
// foreground lip; see tools/pack_side_backdrops.py), drawn with the hero's pixel size. Its wall
// base sits at the top of the walkable field; the floor runs below the lowest lane.
const urls={mines,temple,crypt};
type Dungeon=keyof typeof urls;
type Meta={w:number;h:number;seam:number;lip:number;fill:readonly [string,string]};
const META=SIDE_BACKDROPS as unknown as Record<Dungeon,Meta>;
const images:Partial<Record<Dungeon,HTMLImageElement>>={};
let revision=0;
function keyOf(k:string):Dungeon {return k==='temple'||k==='crypt'?k:'mines';}
export function arenaUrl(k:string){return urls[keyOf(k)];}
export function arenaMeta(k:string){return META[keyOf(k)];}
export function arenaAssetsRevision(){
  if(!images.mines&&typeof Image!=='undefined'){
    for(const k of Object.keys(urls) as Dungeon[]){
      const img=new Image();
      images[k]=img;
      img.addEventListener('load',()=>{revision++;},{once:true});
      img.src=urls[k];
    }
  }
  return revision;
}
const fallback=(k:Dungeon)=>k==='temple'?'#172e33':k==='crypt'?'#232333':'#1b2432';

// Draws the column at `scale` destination units per art pixel with its wall base at seamY,
// centred on centerX, mirrored past its sides on wide screens and flipped on odd rooms.
function paintColumn(g:CanvasRenderingContext2D,k:Dungeon,seamY:number,centerX:number,left:number,right:number,top:number,bottom:number,scale:number,room:number){
  const m=META[k],v=images[k];
  g.fillStyle=fallback(k);g.fillRect(left,top,right-left,bottom-top);
  if(!m||!v?.complete||!v.naturalWidth)return;
  const w=v.naturalWidth*scale,h=v.naturalHeight*scale,y0=Math.round(seamY-m.seam*scale);
  g.fillStyle=m.fill[0];g.fillRect(left,top,right-left,Math.max(0,y0-top));
  g.fillStyle=m.fill[1];g.fillRect(left,y0+h,right-left,Math.max(0,bottom-y0-h));
  g.save();g.imageSmoothingEnabled=false;
  if(room%2){g.translate(2*centerX,0);g.scale(-1,1);}
  const x0=Math.round(centerX-w/2);
  const strip=(xl:number,flip:boolean)=>{
    if(!flip){g.drawImage(v,xl,y0,w,h);return;}
    g.save();g.translate(xl+w,0);g.scale(-1,1);g.drawImage(v,0,y0,w,h);g.restore();
  };
  strip(x0,false);
  for(let i=1;i<=4&&(x0-(i-1)*w>left||x0+i*w<right);i++){strip(x0-i*w,i%2===1);strip(x0+i*w,i%2===1);}
  g.restore();
}

type Bounds={left:number;right:number;top:number;bottom:number;walkTop:number;width:number};
// World-space path (no pixel buffer): one art pixel is 1.45 world units.
export function drawArenaSprite(g:CanvasRenderingContext2D,id:string,b:Bounds,room=0){
  const k=keyOf(id),{left,right,top,bottom,walkTop,width}=b;
  g.save();
  paintColumn(g,k,walkTop,width/2,left,right,top,bottom,1.45,room);
  const shade=g.createLinearGradient(0,top,0,Math.max(top+10,75));
  shade.addColorStop(0,'rgba(9,12,17,.74)');shade.addColorStop(1,'rgba(9,12,17,0)');
  g.fillStyle=shade;g.fillRect(left,top,right-left,Math.max(1,75-top));
  g.restore();
}

// Pixel-grid path: buffer pixels are hero art pixels, so the backdrop is drawn 1:1.
export function drawArenaGrid(g:CanvasRenderingContext2D,id:string,bw:number,bh:number,seamY:number,centerX:number,shadeY:number,room=0){
  const k=keyOf(id);
  g.save();g.setTransform(1,0,0,1,0,0);
  paintColumn(g,k,seamY,centerX,0,bw,0,bh,1,room);
  g.setTransform(1,0,0,1,0,0);
  const shade=g.createLinearGradient(0,0,0,Math.max(10,shadeY));
  shade.addColorStop(0,'rgba(9,12,17,.74)');shade.addColorStop(1,'rgba(9,12,17,0)');
  g.fillStyle=shade;g.fillRect(0,0,bw,Math.max(1,shadeY));
  g.restore();
}
