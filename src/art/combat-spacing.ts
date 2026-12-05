/** Deterministic crowd steering and label layout. No new gameplay hitboxes. */
export type Body = {x:number;y:number;r:number};
type Bounds={x:number;y:number;w:number;h:number};
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(v,hi));
export function approachSlot(e:Body,target:Body,neighbors:readonly Body[],reach:number,bf:Bounds){
  const a=Math.atan2(e.y-target.y,e.x-target.x);
  const r=e.r+target.r+Math.max(1,reach-2.5);
  let cost=Infinity,pick={x:target.x+r*Math.cos(a),y:target.y+r*Math.sin(a)};
  for(const delta of [0,.48,-.48,.93,-.93,1.35,-1.35]){
    const x=target.x+r*Math.cos(a+delta),y=target.y+r*Math.sin(a+delta);
    if(x<bf.x+18||x>bf.x+bf.w-18||y<bf.y+56||y>bf.y+bf.h-16)continue;
    let c=Math.abs(delta)*12;
    for(const n of neighbors){
      if(n===e||n===target)continue;
      const gap=Math.min(20,Math.max(0,e.r+n.r+9-Math.hypot(n.x-x,n.y-y)));
      c+=gap*2.7;
    }
    if(c<cost){cost=c;pick={x,y};}
  }
  return pick;
}
type Box={x:number;y:number;w:number;h:number};
const intersects=(a:Box,b:Box)=>a.x<b.x+b.w+3&&a.x+a.w+3>b.x&&a.y<b.y+b.h+3&&a.y+a.h+3>b.y;
export function stackBar(boxes:Box[],x:number,y:number,w:number,h:number,bf:Bounds){
  const top=bf.y+58;
  for(let i=0;i<5;i++){
    const by=Math.max(top,y-i*(h+6));
    for(const dx of i<2?[0]:[0,-12,12,-24,24]){
      const b={x:clamp(x-w/2+dx,bf.x+7,bf.x+bf.w-w-7),y:by,w,h};
      if(boxes.every(o=>!intersects(b,o))){boxes.push(b);return b;}
    }
  }
  return null; // low-priority bars may yield; interrupt and boss HUD remain visible.
}
