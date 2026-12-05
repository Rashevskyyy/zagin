import atlasArt from './skill-icons.png';
import { SKILL_ICONS } from './skill-icons-index';

// PixelLab skill emblems (tools/pack_skill_icons.py): 32 px originals and 16 px copies for small
// sockets. Icons are only ever drawn at whole device pixels per icon pixel, never resampled.
type Id=keyof typeof SKILL_ICONS;
let atlas:HTMLImageElement|null=null;
function img(){
  if(!atlas&&typeof Image!=='undefined'){atlas=new Image();atlas.src=atlasArt;}
  return atlas?.complete&&atlas.naturalWidth?atlas:null;
}
export function skillIconUrl(){return atlasArt;}
export function skillIconIndex(id:string){return id in SKILL_ICONS?SKILL_ICONS[id as Id]:-1;}
// Fits the emblem into a square of `size` device pixels at (X,Y): the largest whole scale of the
// 32 px icon, or of the 16 px copy when even one device pixel per icon pixel would not fit.
export function paintSkillIcon(g:CanvasRenderingContext2D,id:string,X:number,Y:number,size:number,alpha=1){
  const a=img(),i=skillIconIndex(id);
  if(!a||i<0||size<8)return false;
  const big=Math.floor(size/32),src=big>=1?32:16,s=big>=1?big:Math.max(1,Math.floor(size/16));
  const d=src*s,ox=X+Math.floor((size-d)/2),oy=Y+Math.floor((size-d)/2);
  g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=alpha;
  g.drawImage(a,src===32?i*32:i*16,src===32?0:32,src,src,ox,oy,d,d);
  g.restore();return true;
}
