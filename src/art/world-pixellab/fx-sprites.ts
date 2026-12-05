import { pixelFit } from '../pixel-scale';
import shield from './fx/shield.png';
import sun from './fx/sun.png';
import dagger from './fx/dagger.png';
import arrow from './fx/arrow.png';
import flightArrow from './fx/flight-arrow.png';
import fire from './fx/fire.png';
import rune from './fx/rune.png';
import hammer from './fx/hammer.png';
import breakFx from './fx/break.png';
import shadow from './fx/shadow.png';
import ice from './fx/ice.png';
import impact from './fx/impact.png';
import water from './fx/water.png';

const urls={shield,sun,dagger,arrow,flightArrow,fire,rune,hammer,break:breakFx,shadow,ice,impact,water};
export const effectArt=urls;
export type EffectSprite=keyof typeof urls;
const art:Partial<Record<EffectSprite,HTMLImageElement>>={};
if(typeof Image!=='undefined'){
  for(const name of Object.keys(urls) as EffectSprite[]){
    const im=new Image();im.src=urls[name];art[name]=im;
  }
}
export function spriteStamp(g:CanvasRenderingContext2D,name:EffectSprite,
  x:number,y:number,width:number,rotation=0,height=0){
  // x, y and the sizes are device pixels (battleGrid passes them after its own transform)
  const im=art[name];
  if(!im?.complete||!im.naturalWidth||!(width>0))return;
  const {src,w,h}=pixelFit(im,width,height||undefined);
  g.save();g.imageSmoothingEnabled=false;
  g.translate(Math.round(x),Math.round(y));
  if(rotation)g.rotate(rotation);
  g.drawImage(src,-Math.floor(w/2),-Math.floor(h/2),w,h);
  g.restore();
}
