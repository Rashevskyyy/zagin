import mines from './mines-room.png';
import temple from './temple-room.png';
import crypt from './crypt-room.png';

const urls={mines,temple,crypt};
type Dungeon=keyof typeof urls;
const images:Partial<Record<Dungeon,HTMLImageElement>>={};
let revision=0;
function keyOf(k:string):Dungeon {return k==='temple'||k==='crypt'?k:'mines';}
export function arenaUrl(k:string){return urls[keyOf(k)];}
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
type Bounds={left:number;right:number;top:number;bottom:number;walkTop:number;width:number};
export function drawArenaSprite(g:CanvasRenderingContext2D,id:string,b:Bounds,room=0){
  const k=keyOf(id),v=images[k],{left,right,top,bottom,walkTop,width}=b;
  g.save();
  g.fillStyle=k==='temple'?'#172e33':k==='crypt'?'#232333':'#1b2432';
  g.fillRect(left,top,right-left,bottom-top);
  if(!v?.complete||!v.naturalWidth){g.restore();return;}
  g.imageSmoothingEnabled=false;
  const seam=Math.round(Math.max(top+40,Math.min(bottom-40,walkTop)));
  const wallY=Math.round(v.height*(k==='crypt'?.34:k==='temple'?.32:.30));
  const draw=()=>{
    g.drawImage(v,0,0,v.width,wallY,0,top,width,seam-top);
    g.drawImage(v,0,wallY,v.width,v.height-wallY,0,seam,width,bottom-seam);
  };
  if(room%2){g.translate(width,0);g.scale(-1,1);draw();g.scale(-1,1);g.translate(-width,0);}
  else draw();
  // Outside the actual battlefield, continue the original art by reflecting
  // its edges; wide monitors don't stretch the playable area or make fake walls.
  const extent=Math.max(-left,right-width);
  for(let offset=0;offset<extent;offset+=width){
    g.save();
    g.translate(-offset,0);g.scale(-1,1);draw();g.restore();
    g.save();
    g.translate(width*2+offset,0);g.scale(-1,1);draw();g.restore();
  }
  const shade=g.createLinearGradient(0,top,0,Math.max(top+10,75));
  shade.addColorStop(0,'rgba(9,12,17,.74)');shade.addColorStop(1,'rgba(9,12,17,0)');
  g.fillStyle=shade;g.fillRect(left,top,right-left,Math.max(1,75-top));
  g.restore();
}
