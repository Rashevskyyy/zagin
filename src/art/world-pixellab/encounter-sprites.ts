import keg from './encounter/keg.png';
import crate from './encounter/crate.png';
import fountain from './encounter/fountain.png';
import brazier from './encounter/brazier.png';
import chest from './encounter/chest.png';
import phyl from './encounter/phyl.png';
import bubble from './encounter/bubble.png';
import orb from './encounter/orb.png';
import shrine from './encounter/shrine.png';
import spring from './encounter/spring.png';
import earth from './encounter/earth.png';
import crystal from './encounter/crystal.png';
import closedChest from './camp-vault.png';

const urls={keg,crate,fountain,brazier,chest,phyl,bubble,orb,shrine,spring,earth,crystal,closedChest};
export type EncounterSprite=keyof typeof urls;
const art:Partial<Record<EncounterSprite,HTMLImageElement>>={};
if(typeof Image!=='undefined'){
  for(const name of Object.keys(urls) as EncounterSprite[]){
    const im=new Image();im.src=urls[name];art[name]=im;
  }
}
export function paintEncounterSprite(ctx:CanvasRenderingContext2D,key:EncounterSprite,x:number,y:number,
    width:number,height:number,ground=false){
  const img=art[key];
  if(!img?.complete||!img.naturalWidth)return;
  const scale=Math.min(width/img.naturalWidth,height/img.naturalHeight);
  const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
  const transform=ctx.getTransform(),sx=transform.a||1,sy=transform.d||1;
  const align=(v:number,s:number,origin:number)=>(Math.round(v*s+origin)-origin)/s;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(img,align(x-w/2,sx,transform.e),align(y-(ground?h:h/2),sy,transform.f),w,h);
  ctx.restore();
}
