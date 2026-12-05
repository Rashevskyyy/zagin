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
  const w=Math.max(1,Math.round(width)),h=Math.max(1,Math.round(height??width*im.naturalHeight/im.naturalWidth));
  const m=g.getTransform(),px=m.a||1,py=m.d||1;
  g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=Math.min(1,opacity);
  g.translate((Math.round(x*px+m.e)-m.e)/px,(Math.round(y*py+m.f)-m.f)/py);
  if(angle)g.rotate(angle);if(mirror)g.scale(-1,1);
  g.drawImage(im,-Math.floor(w/2),-Math.floor(h/2),w,h);g.restore();return true;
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
