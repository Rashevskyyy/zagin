// A fixed skill curve for the Sunken Temple, with seed-specific side and spawn positions.
type Bounds={x:number;y:number;w:number;h:number};
type Mob=['deep'|'siren'|'netter'|'priest'|'turtle'|'naga',number,number];
type Room={
  n:string;
  goal:string;
  beat:'temple-song'|'temple-net'|'temple-mend'|'temple-shell'|'temple-throne';
  mobs:Mob[];
  obj:{k:'fountain';x:number;y:number}[];
  ev?:'ambush'|'runner';
  wave?:Mob[0][];
  flank?:number;
  scriptedAmbush?:boolean;
};

export function buildTempleRoute({seed,level,bf}:{seed:number;level:number;bf:Bounds}):Room[]{
  let r=(seed|0)^0x4c0a1831;
  if(!r)r=1;
  const roll=()=>{r^=r<<13;r^=r>>>17;r^=r<<5;return (r>>>0)/4294967296};
  const sign=roll()<.5?-1:1, deep=level>=5, veteran=level>=9;
  const reflect=(x:number)=>270+(x-270)*sign;
  const jitter=()=>Math.round((roll()-.5)*12);
  const mob=(kind:Mob[0],x:number,y:number):Mob=>[kind,reflect(x)+jitter(),y+jitter()];
  const spring=(x:number,y:number)=>({k:'fountain' as const,x:reflect(x),y});

  const song:Room={
    n:'Дзвін затопленої брами',goal:'ПЕРЕРВИ ПІСНЮ СИРЕНИ',beat:'temple-song',
    mobs:[mob('deep',216,312),mob('deep',293,304),mob('siren',350,231)],obj:[],
  };
  if(deep)song.mobs.push(mob('deep',390,289));
  const net:Room={
    n:'Галерея мокрих сіток',goal:'ЗНІМИ СІТКАРЯ, ПЕРЕЖИВИ ДРУГУ ХВИЛЮ',beat:'temple-net',
    mobs:[mob('netter',186,311),mob('deep',290,285)],obj:[spring(410,bf.y+302)],
    ev:'ambush',scriptedAmbush:true,flank:-sign,
    wave:veteran?['netter','deep','deep']:['netter','deep'],
  };
  const mend:Room={
    n:'Вівтар приливу',goal:'РОЗБИЙ БУЛЬБАШКУ, ПЕРЕРВИ ЗЦІЛЕННЯ',beat:'temple-mend',
    mobs:[mob('priest',271,280),mob('deep',201,324)],obj:[],
  };
  if(veteran)mend.mobs.push(mob('siren',393,222));
  const shell:Room={
    n:'Панцирна протока',
    goal:level>=4?'ПЕРЕРВИ ПАНЦИР АБО ЗУПИНИ ГОНЦЯ':'ПЕРЕРВИ, ПОКИ ПАНЦИР ЩЕ ВІДКРИТИЙ',
    beat:'temple-shell',
    mobs:[mob('turtle',251,297),mob('deep',194,289),mob('siren',359,222)],obj:[],
    ...(level>=4?{ev:'runner' as const}:{}),
  };
  if(deep)shell.mobs.push(mob('netter',405,260));
  const throne:Room={
    n:'Трон глибин',goal:'БУЛЬБАШКА · ПРИПЛИВ · ПЕРЕРВИ ПІСНЮ',beat:'temple-throne',
    mobs:[['naga',270,260]],obj:[],
  };
  return [song,net,mend,shell,throne];
}
