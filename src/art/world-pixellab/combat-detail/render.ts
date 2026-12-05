import { pixelFit } from '../../pixel-scale';
import { COMBAT_DETAIL } from './sprites';
export type CombatDetail = keyof typeof COMBAT_DETAIL;

const art:Partial<Record<CombatDetail,HTMLImageElement>>={};
if(typeof Image!=='undefined'){
  for(const key of Object.keys(COMBAT_DETAIL) as CombatDetail[]){
    const im=new Image();im.src=COMBAT_DETAIL[key];art[key]=im;
  }
}
function sprite(key:CombatDetail){
  const im=art[key];return im?.complete&&im.naturalWidth?im:null;
}
export function paintDetail(g:CanvasRenderingContext2D,key:CombatDetail,x:number,y:number,
    width:number,height?:number,angle=0,opacity=1,mirror=false){
  const im=sprite(key);
  if(!im||!(width>0)||!(opacity>0))return false;
  // Drawn in device pixels at whole multiples of the art's own pixels (see pixel-scale).
  const m=g.getTransform(),sx=Math.hypot(m.a,m.b)||1,sy=Math.hypot(m.c,m.d)||1;
  const {src,w,h}=pixelFit(im,width*sx,height==null?undefined:height*sy);
  g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=Math.min(1,opacity);
  g.setTransform(1,0,0,1,Math.round(x*m.a+y*m.c+m.e),Math.round(x*m.b+y*m.d+m.f));
  if(angle)g.rotate(angle);if(mirror)g.scale(-1,1);
  g.drawImage(src,-Math.floor(w/2),-Math.floor(h/2),w,h);g.restore();return true;
}
export function paintNotice(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number){
  const im=sprite('notice');if(!im||w<=0||h<=0)return false;
  // Preserve the artist's corners; only stretch the interior to fit live text.
  const sourceCap=20,sw=im.naturalWidth,sh=im.naturalHeight;
  const cap=Math.min(Math.round(h*sourceCap/sh),Math.floor((w-1)/2));
  g.save();g.imageSmoothingEnabled=false;
  g.drawImage(im,0,0,sourceCap,sh,x,y,cap,h);
  g.drawImage(im,sourceCap,0,sw-2*sourceCap,sh,x+cap,y,w-2*cap,h);
  g.drawImage(im,sw-sourceCap,0,sourceCap,sh,x+w-cap,y,cap,h);
  g.restore();return true;
}
