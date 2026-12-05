type Actor={x:number;y:number;r:number};
type Wave={x0:number;x1:number;side:number};
type Bounds={x:number;y:number;w:number;h:number};
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
export const withinTide=(h:Actor,w:Wave)=>h.x>=w.x0-h.r*.5&&h.x<=w.x1+h.r*.5;
export function tideSteps<T extends Actor>(heroes:T[],w:Wave,bf:Bounds){
  const exposed=heroes.filter(h=>withinTide(h,w)).slice().sort((a,b)=>a.y-b.y);
  return exposed.map((h,i)=>{
    const dir=w.side<0?1:-1,edge=w.side<0?w.x1:w.x0;
    const x=clamp(edge+dir*(h.r*.5+26+i%2*17),bf.x+20,bf.x+bf.w-20);
    const y=clamp(h.y+(i%3-1)*13,bf.y+60,bf.y+bf.h-20);
    return [h,{x,y}] as [T,{x:number;y:number}];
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
