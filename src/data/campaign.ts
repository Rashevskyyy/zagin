/** Ordered single-player story. Key records and weekly rewards are a separate layer. */
export const STORY=[
  {id:'mines',n:'Кристалічні копальні',level:1,tag:'І · КРИСТАЛ',task:'Поверни серце Брами',copy:'Кристалоріг тримає серце Брами під землею. Без нього поселення залишиться в темряві.',win:'Серце повернулося. На ньому проступив знак затопленої брами.'},
  {id:'temple',n:'Затоплений храм',level:2,tag:'ІІ · ПРИПЛИВ',task:'Забери печатку глибин',copy:'Печать Наґи стримує приплив. Відбий її й відкрий шлях під старі мури.',win:'Приплив відступив. Печатка відкрила вхід до Склепу.'},
  {id:'crypt',n:'Склеп Забутих',level:3,tag:'ІІІ · ОСТАННЯ ПЕЧАТКА',task:'Зупини Кістяного Владику',copy:'Розбий філактерії Владики, поки він не повернув загиблих до строю.',win:'Філактерії розбиті. Загін повернув світло Брамі.'},
] as const;
export type StoryId=(typeof STORY)[number]['id'];
export const FINALE_REWARD={ore:60,cry:5,ess:2} as const;
export function storyCount(value:unknown,legacyMines=false):number {
  return typeof value==='number'&&Number.isInteger(value)?Math.min(STORY.length,Math.max(0,value)):legacyMines?1:0;
}
export function storyAdvance(value:unknown,run:{dun:string;level:number;result:string}):number{
  const current=storyCount(value),target=STORY[current];
  if(!target||target.id!==run.dun||run.level<target.level||!['timed','done'].includes(run.result))return current;
  return current+1;
}
