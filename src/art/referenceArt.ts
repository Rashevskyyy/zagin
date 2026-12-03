import { artwork } from './referencePixels';
type Key = keyof typeof artwork;
const tiles = new Map<Key, HTMLCanvasElement>();
export function pixelTile(key: Key) {
  let tile = tiles.get(key);
  if (tile) return tile;
  const {palette,rows} = artwork[key];
  tile=document.createElement('canvas');
  tile.width=rows[0].length; tile.height=rows.length;
  const ink=tile.getContext('2d')!;
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  rows.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]!=='.'){
    ink.fillStyle=palette[alphabet.indexOf(row[x])];ink.fillRect(x,y,1,1);
  }});
  tiles.set(key,tile);
  return tile;
}
export function drawReferenceHero(ctx:CanvasRenderingContext2D,key:Exclude<Key,'camp'>,x:number,y:number,face:number,height:number,state:string,now:number,age:number,alpha:number,flash:number){
  const tile=pixelTile(key), unit=height/tile.height;
  const step=Math.floor(now/(state==='run'?105:470))%2;
  const lean=age<75?-1:age<160?2:0;
  ctx.save();ctx.translate(x,y);ctx.scale(face*unit,unit);ctx.imageSmoothingEnabled=false;
  if(state==='death')ctx.rotate(-1.15);
  ctx.globalAlpha*=alpha;
  const left=-Math.floor(tile.width/2)+lean,top=-tile.height-step;
  ctx.drawImage(tile,left,top);
  if(flash>.05){ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=Math.min(.6,flash*.6);ctx.drawImage(tile,left,top)}
  ctx.restore();
}
