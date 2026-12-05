/** The horn warning, command plan and actual hit share one predicate. */
type Point={x:number;y:number};
type Bounds=Point&{w:number;h:number};
export type Horn={a:number;r:number;w:number;t:number;tel:number};
type Actor=Point&{r:number};
const TAU=Math.PI*2;
const wrap=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v));
export function hornContains(p:Point,center:Point,cone:Horn,padding=0){
  const dx=p.x-center.x,dy=p.y-center.y;
  return Math.hypot(dx,dy)<=cone.r+padding&&Math.abs(wrap(Math.atan2(dy,dx)-cone.a))<=cone.w+.1;
}
export function sidestepHorn<T extends Actor>(actors:T[],center:Point,cone:Horn,field:Bounds,blocked:(p:Point,r:number)=>boolean){
  const plans:Array<[T,Point]>=[];
  for(const h of actors){
    if(!hornContains(h,center,cone,h.r))continue;
    const bearing=Math.atan2(h.y-center.y,h.x-center.x),r0=Math.hypot(h.x-center.x,h.y-center.y);
    const candidates:Point[]=[];
    for(const delta of [.25,.42,.7,1.08,1.44]){
      for(const side of [-1,1]){
        const a=cone.a+side*(cone.w+delta);
        for(const r of [Math.max(58,r0),Math.max(66,r0+29),Math.max(65,r0-30)]){
          candidates.push({x:center.x+Math.cos(a)*r,y:center.y+Math.sin(a)*r});
        }
      }
    }
    const edge=cone.r+h.r+27;
    candidates.push({x:center.x+Math.cos(bearing)*edge,y:center.y+Math.sin(bearing)*edge});
    // A unit in a corner can leave using the other edge of the cone.
    for(let i=0;i<16;i++){
      const a=i/16*TAU;
      candidates.push({x:h.x+Math.cos(a)*96,y:h.y+Math.sin(a)*96});
    }
    const safe=candidates.filter(p=>p.x>=field.x+20&&p.y>=field.y+60&&p.x<=field.x+field.w-20&&p.y<=field.y+field.h-20
      &&!hornContains(p,center,cone,h.r)&&!blocked(p,h.r));
    const score=(p:Point)=>Math.hypot(p.x-h.x,p.y-h.y)+
      plans.reduce((sum,[o,q])=>sum+Math.max(0,o.r+h.r+10-Math.hypot(p.x-q.x,p.y-q.y))*2,0);
    safe.sort((a,b)=>score(a)-score(b));
    if(safe.length)plans.push([h,safe[0]]);
  }
  return plans;
}
