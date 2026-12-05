// Fixed encounter identities, seeded variants inside each encounter.
// Tutorial and normal keys use the same order, but the tutorial has no elites
// or competing loot event and uses the existing gentler combat multipliers.
type Mob = [string,number,number,string[]?];
type ObjectSpawn = {k:string;x:number;y:number};
type Room = {
  n:string; goal:string; beat:'interrupt'|'flank'|'foreman'|'escape'|'boss';
  mobs:Mob[]; obj:ObjectSpawn[]; ev?:'ambush'|'cave'; ev2?:'runner'|'chest'|'goblin';
  wave?:string[]; flank?:number; raidRocks?:number;
};
type Config = {seed:number;level:number;tutorial:boolean;bf:{x:number;y:number;w:number;h:number};elite:string[]};

export function buildMinesRoute({seed,level,tutorial,bf,elite}:Config):Room[]{
  let q=(seed|0)||0x51c4b;
  function roll(){q^=q<<13;q^=q>>>17;q^=q<<5;return (q>>>0)/4294967296;}
  const side=roll()<.5?-1:1;
  const jitter=()=>tutorial?0:Math.round((roll()-.5)*12);
  const x=(a:number)=>270+(a-270)*side;
  const mob=(t:string,a:number,b:number):Mob=>[t,x(a)+jitter(),b+jitter()];
  const harder=!tutorial&&level>=5, veterans=!tutorial&&level>=8;
  const crate=(k:string,a:number,y:number):ObjectSpawn=>({k,x:x(a),y});
  const first:Room={
    n:'Рудний склад',goal:'ПЕРЕРВИ ШАМАНА',beat:'interrupt',
    mobs:[mob('brute',195,308),mob('brute',290,318),mob('brute',324,274),mob('caster',260,230)],
    obj:[],
  };
  if(harder)first.mobs.push(mob('stalker',385,299));
  const second:Room={
    n:'Вагонеткова колія',goal:'СТЕЖ ЗА ФЛАНГОМ',beat:'flank',
    mobs:[mob('stalker',170,288),mob('brute',294,304),mob('brute',249,280)],
    ev:'ambush',flank:-side,wave:veterans?['stalker','brute','brute']:['stalker','brute'],
    obj:[],
  };
  const third:Room={
    n:'Зміна бригадира',goal:'РОЗМАХ І КЛИЧ ПІДМОГИ',beat:'foreman',
    mobs:[mob('fore',272,300),mob('brute',179,293)],
    obj:!tutorial&&level>=3?[crate('shrine',410,bf.y+255)]:[],
  };
  if(veterans)third.mobs.push(mob('caster',385,220));
  const fourth:Room={
    n:'Обвалений хідник',goal:'ВИЙДИ З-ПІД УЛАМКІВ',beat:'escape',
    mobs:[mob('big',255,315),mob('brute',168,288),mob('brute',360,309),mob('stalker',385,255)],
    obj:[crate('keg',397,333)],ev:'cave',raidRocks:harder?3:2,
  };
  if(!tutorial&&level>=4){
    const opportunity=['chest','goblin','runner'] as const;
    fourth.ev2=opportunity[Math.floor(roll()*opportunity.length)];
  }
  if(harder&&elite.length&&roll()<.65){
    const firstTag=elite[Math.floor(roll()*elite.length)];
    const tags=[firstTag],rest=elite.filter(x=>x!==firstTag);
    if(level>=10&&rest.length)tags.push(rest[Math.floor(roll()*rest.length)]);
    fourth.mobs[1][3]=tags;
  }
  const boss:Room={
    n:'Серце копалень',goal:'ФІНАЛЬНИЙ БІЙ',beat:'boss',mobs:[['boss',270,260]],
    obj:!tutorial&&roll()<.45?[crate('shrine',125,bf.y+bf.h-170)]:[],
  };
  return [first,second,third,fourth,boss];
}
