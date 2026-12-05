type Actor={x:number;y:number;r:number};
// A tide covers a band [x0,x1] along its axis: 'x' (the band runs top to bottom) or, in the side-on
// battle, 'y' (the band runs left to right and the party steps up or down out of it).
type Wave={x0:number;x1:number;side:number;ax?:'x'|'y'};
type Bounds={x:number;y:number;w:number;h:number};
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
export const withinTide=(h:Actor,w:Wave)=>{const v=w.ax==='y'?h.y:h.x;return v>=w.x0-h.r*.5&&v<=w.x1+h.r*.5};
export function tideSteps<T extends Actor>(heroes:T[],w:Wave,bf:Bounds){
  const ay=w.ax==='y',along=(h:Actor)=>ay?h.y:h.x,across=(h:Actor)=>ay?h.x:h.y;
  const lo=ay?bf.y+60:bf.x+20,hi=ay?bf.y+bf.h-20:bf.x+bf.w-20,clo=ay?bf.x+20:bf.y+60,chi=ay?bf.x+bf.w-20:bf.y+bf.h-20;
  const exposed=heroes.filter(h=>withinTide(h,w)).slice().sort((a,b)=>across(a)-across(b));
  return exposed.map((h,i)=>{
    const dir=w.side<0?1:-1,edge=w.side<0?w.x1:w.x0;
    const a=clamp(edge+dir*(h.r*.5+26+i%2*17),lo,hi);
    const c=clamp(across(h)+(i%3-1)*13,clo,chi);
    return [h,ay?{x:c,y:a}:{x:a,y:c}] as [T,{x:number;y:number}];
  });
}
export const FINAL_TACTICS={
  horn:{title:'Удар рогом',tip:'Вийди вбік із сектора.'},
  interrupt:{title:'Кришталевий рев',tip:'Перерви рев, поки триває відлік.'},
  spread:{title:'Кришталеві мітки',tip:'Відведи позначених героїв від союзників.'},
  stack:{title:'Уламок',tip:'Збери щонайменше трьох героїв у колі.'},
  tide:{title:'Приплив',tip:'Тапни «Ухилитись», щоб вивести героїв зі смуги.'},
  bubble:{title:'Водяні пастки',tip:'Націль загін на бульбашку, перш ніж вона лопне.'},
  song:{title:'Пісня глибин',tip:'Перерви пісню, щоб уникнути зачарування.'},
  tail:{title:'Удар хвостом',tip:'Вийди вбік із сектора.'},
  spikes:{title:'Кістяні шипи',tip:'Виведи загін із кіл до завершення відліку.'},
  ritual:{title:'Ритуал філактерій',tip:'Розбий усі три філактерії, поки Владика невразливий.'},
  nova:{title:'Нова смерті',tip:'Перерви Нову, щоб не втратити силу лікування.'},
  scythe:{title:'Мертвий розтин',tip:'Виведи героїв із сектора удару.'},
} as const;
