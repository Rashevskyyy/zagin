import grounds from './camp-grounds.png';
import gate from './camp-gate.png';
import forge from './camp-forge.png';
import board from './camp-board.png';
import tents from './camp-tents.png';
import vault from './camp-vault.png';
import obelisk from './camp-obelisk.png';

const urls = {grounds,gate,forge,board,tents,vault,obelisk};
type Sprite = keyof typeof urls;
const images: Partial<Record<Sprite,HTMLImageElement>>={};
let revision=0;

export function campAssetsRevision() {
  if(typeof Image!=='undefined'&&!images.grounds) {
    for(const [name,url] of Object.entries(urls) as [Sprite,string][]) {
      const im=new Image();
      images[name]=im;
      im.addEventListener('load',()=>{revision++;},{once:true});
      im.src=url;
    }
  }
  return revision;
}

function asset(name:Sprite) {
  const img=images[name];
  return img?.complete&&img.naturalWidth?img:null;
}

export function paintCampGround(g:CanvasRenderingContext2D,w:number,h:number,groundY:number) {
  g.fillStyle='#19212e';
  g.fillRect(0,0,w,h);
  const img=asset('grounds');
  if(!img)return;
  // Anchor the forest/clearing seam to the gate at every aspect ratio.
  // The source is panoramic; portrait clips the wings but keeps the clearing.
  const sourceY=Math.round(img.height*.53);
  const seam=Math.round(Math.max(h*.13,Math.min(h*.37,groundY)));
  const sw=Math.min(img.width,Math.max(1,Math.round(img.height*w/h)));
  const sx=Math.floor((img.width-sw)/2);
  g.drawImage(img,sx,0,sw,sourceY,0,0,w,seam);
  g.drawImage(img,sx,sourceY,sw,img.height-sourceY,0,seam,w,h-seam);
}
export function paintCampProp(g:CanvasRenderingContext2D,name:Exclude<Sprite,'grounds'>,
    x:number,y:number,maxW:number,maxH:number) {
  const img=asset(name);
  if(!img)return;
  const scale=Math.min(maxW/img.width,maxH/img.height);
  const w=Math.round(img.width*scale),h=Math.round(img.height*scale);
  g.drawImage(img,Math.round(x-w/2),Math.round(y-h),w,h);
}
