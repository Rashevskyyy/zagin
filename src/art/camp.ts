import { pixelTile } from './referenceArt';

export function campLayout(H:number,topY=118,botY=H-214){
  const sceneHeight=Math.min(740,Math.max(360,botY-topY-65));
  const top=topY+Math.max(0,(botY-topY-sceneHeight-45)/2);
  const k=Math.min(1,sceneHeight/650);
  const point=(x:number,y:number)=>({x:x*540,y:top+y*sceneHeight});
  const building=(x:number,y:number,w:number,h:number)=>({...point(x,y),w:w*540,h:h*sceneHeight});
  return {W:540,H,k,top,sceneHeight,fire:point(.48,.62),
    gate:building(.5,.31,.36,.25),forge:building(.20,.56,.20,.12),tents:building(.78,.59,.31,.22),
    board:building(.18,.98,.28,.05),vault:building(.5,.98,.26,.05),obelisk:building(.82,.98,.26,.05),
    seats:[.14,.32,.50,.68,.86].map(x=>point(x,.83))};
}
export function paintCamp(L:ReturnType<typeof campLayout>,scale:number){
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(540*scale);canvas.height=Math.ceil(L.H*scale);
  const ctx=canvas.getContext('2d')!,tile=pixelTile('camp');
  ctx.scale(scale,scale);ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#213e31';ctx.fillRect(0,0,540,L.top);
  for(let y=-72;y<L.top;y+=70)for(let x=-35;x<540;x+=86){
    ctx.drawImage(tile,1,1,18,14,x+(Math.floor(y/70)%2)*24,y,88,72);
  }
  ctx.drawImage(tile,0,L.top,540,L.sceneHeight);
  const end=L.top+L.sceneHeight;
  if(end<L.H){const h=Math.min(tile.height,(L.H-end)/5);ctx.save();ctx.translate(0,L.H);ctx.scale(1,-1);ctx.drawImage(tile,0,tile.height-h,tile.width,h,0,0,540,L.H-end);ctx.restore()}
  return canvas;
}
export function drawFlames(ctx:CanvasRenderingContext2D,L:ReturnType<typeof campLayout>,time:number){
  const x=L.fire.x,y=L.top+.56*L.sceneHeight,frame=Math.floor(time*5)%3;
  ctx.fillStyle='#ffae40';ctx.fillRect(x-9,y-frame*2,5,8);
  ctx.fillStyle='#ffde71';ctx.fillRect(x+4,y+2-frame*3,5,7);
}
