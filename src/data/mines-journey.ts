// This journal needs no loot roll, new currency, or daily reset.
export const TRAIL = [
  { title:"Перший ліхтар", goal:"Пройди Кришталеві копальні до кінця.", reward:"Нова тактика: Запас сил." },
  { title:"Уламок Кристалорога", goal:"Зламай ріг або спину Кристалорога і переможи його на ключі 3 або вище.", reward:"Нова тактика: Останній натиск." },
  { title:"Варта Копалень", goal:"Пройди ключ 5 або вище вчасно, обравши обидва підсилення в тому самому забігу.", reward:"Золоті ліхтарі біля брами й звання Варти Копалень." },
];
export const PERKS = {
  watch:{name:"Пильна варта",trait:"ПЕРЕРИВАННЯ",text:"Успішне переривання дає цьому герою +22% заряду ульти.",symbol:"watch"},
  breath:{name:"Друге дихання",trait:"ВІДНОВЛЕННЯ",text:"Між кімнатами живі герої відновлюють додаткові 15% свого максимального HP.",symbol:"breath"},
  reserve:{name:"Запас сил",trait:"ОДНОРАЗОВО",text:"Одразу додає живим героям по 28% заряду ульти.",symbol:"reserve"},
  shell:{name:"Світло під бронею",trait:"ПЕРЕД БОСОМ",text:"На вході до Кристалорога живі герої отримають щит на 26% свого максимального HP.",symbol:"shell"},
  echo:{name:"Відлуння ульти",trait:"ЗАРЯД",text:"Перша ульта кожного героя після вибору повертає 22% заряду.",symbol:"echo"},
  climax:{name:"Останній натиск",trait:"ГЕРОЇЗМ",text:"Якщо ще не використав Героїзм, він триватиме 26 секунд замість 20.",symbol:"climax"},
};
export type Perk = keyof typeof PERKS;
export function journeyRank(n:unknown,legacyFirstClear=false):number {
  const valid=typeof n==='number'&&Number.isInteger(n)?Math.min(TRAIL.length,Math.max(0,n)):0;
  return Math.max(valid,legacyFirstClear?1:0);
}
export function perkOffer(room:number,rank:number,heroismLeft:number):Perk[]{
  if(room===0)return rank>=1?['watch','breath','reserve']:['watch','breath'];
  if(room===2)return rank>=2&&heroismLeft>0?['shell','echo','climax']:['shell','echo'];
  return [];
}
export function advanceJourney(rank:number,run:{
  dun:string;result:string;L:number;broken:boolean;drafts:number;
}):number{
  if(run.dun!=='mines'||(run.result!=='timed'&&run.result!=='done'))return rank;
  let next=rank;
  if(next===0)next=1;
  if(next===1&&run.L>=3&&run.broken)next=2;
  if(next===2&&run.L>=5&&run.result==='timed'&&run.drafts===2)next=3;
  return next;
}
