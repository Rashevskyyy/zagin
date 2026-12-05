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

// Pixel-grid mode: the room is drawn with square pixels at an integer scale straight into the
// low-res battle buffer (identity transform, buffer pixels). The floor is extended by repeating
// whole rows of tiles instead of stretching the 256px room to the screen, which made its pixels
// two to four times taller than wide.
const TILE_BAND:Record<Dungeon,[number,number]>={mines:[128,192],temple:[127,191],crypt:[127,191]};
export function drawArenaGrid(g:CanvasRenderingContext2D,id:string,bw:number,bh:number,seamY:number,centerX:number,shadeY:number,room=0,scale=2){
  const k=keyOf(id),v=images[k];
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  g.fillStyle=k==='temple'?'#172e33':k==='crypt'?'#232333':'#1b2432';
  g.fillRect(0,0,bw,bh);
  if(!v?.complete||!v.naturalWidth){g.restore();return;}
  const wallY=Math.round(v.height*(k==='crypt'?.34:k==='temple'?.32:.30));
  const [b0,b1]=TILE_BAND[k],w=v.width*scale,x0=Math.round(centerX-w/2);
  if(room%2){g.translate(2*centerX,0);g.scale(-1,1);}
  const strip=(sy:number,sh:number,dy:number,xl:number,flip:boolean)=>{
    if(!flip){g.drawImage(v,0,sy,v.width,sh,xl,dy,w,sh*scale);return;}
    g.save();g.translate(xl+w,0);g.scale(-1,1);g.drawImage(v,0,sy,v.width,sh,0,dy,w,sh*scale);g.restore();
  };
  const rows=(sy:number,sh:number,dy:number)=>{ // mirrored copies continue the room past its side walls
    strip(sy,sh,dy,x0,false);
    for(let i=1;i<=4&&(x0-(i-1)*w>0||x0+i*w<bw);i++){strip(sy,sh,dy,x0-i*w,i%2===1);strip(sy,sh,dy,x0+i*w,i%2===1);}
  };
  let y=seamY-wallY*scale;
  rows(0,b1,y);y+=b1*scale;
  const tail=(v.height-b1)*scale;
  while(y<bh-tail){rows(b0,b1-b0,y);y+=(b1-b0)*scale;}
  rows(b1,v.height-b1,y);
  g.setTransform(1,0,0,1,0,0);
  const shade=g.createLinearGradient(0,0,0,Math.max(10,shadeY));
  shade.addColorStop(0,'rgba(9,12,17,.74)');shade.addColorStop(1,'rgba(9,12,17,0)');
  g.fillStyle=shade;g.fillRect(0,0,bw,Math.max(1,shadeY));
  g.restore();
}
