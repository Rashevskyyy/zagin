// The Crypt advances from interrupt timing to a ritual that cannot be interrupted directly.
type Bounds={x:number;y:number;w:number;h:number};
type Mob=['skel'|'necro'|'ghost'|'ghoul'|'exec'|'lord',number,number];
type Room={
  n:string;
  goal:string;
  beat:'crypt-raise'|'crypt-ghosts'|'crypt-execution'|'crypt-brazier'|'crypt-throne';
  mobs:Mob[];
  obj:{k:'brazier';x:number;y:number}[];
  ev?:'cave'|'chest';
  raidRocks?:number;
};

export function buildCryptRoute({seed,level,bf}:{seed:number;level:number;bf:Bounds}):Room[]{
  let state=(seed|0)^0x43a1596b;
  if(!state)state=1;
  const roll=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296};
  const side=roll()<.5?-1:1, seasoned=level>=5, veteran=level>=9;
  const reflect=(x:number)=>270+(x-270)*side;
  const jitter=()=>Math.round((roll()-.5)*12);
  const mob=(kind:Mob[0],x:number,y:number):Mob=>[kind,reflect(x)+jitter(),y+jitter()];

  const raise:Room={
    n:'Брама тихих дзвонів', goal:'ПЕРЕРВИ ПІДНЯТТЯ МЕРТВИХ', beat:'crypt-raise',
    mobs:[mob('skel',205,304),mob('skel',294,325),mob('necro',352,226)], obj:[],
  };
  if(seasoned)raise.mobs.push(mob('skel',385,287));
  const ghosts:Room={
    n:'Галерея безіменних', goal:'СТЕЖ ЗА ПРИВИДАМИ Й УЛАМКАМИ', beat:'crypt-ghosts',
    mobs:[mob('ghost',155,276),mob('skel',253,303),mob('ghost',381,271)], obj:[],
    ev:'cave',raidRocks:seasoned?2:1,
  };
  if(veteran)ghosts.mobs.push(mob('skel',322,334));
  const execution:Room={
    n:'Каплиця вироку', goal:'ПЕРЕРВИ СТРАТУ', beat:'crypt-execution',
    mobs:[mob('exec',270,292),mob('skel',177,291)], obj:[],
  };
  if(veteran)execution.mobs.push(mob('necro',383,229));
  const brazier:Room={
    n:'Жаровня останньої варти',
    goal:level>=4?'СТРИМАЙ ВАРТУ ЖАРОВНЕЮ АБО ЗАБЕРИ СКАРБ':'ЗАПАЛИ ЖАРОВНЮ БІЛЯ ВОРОГІВ',
    beat:'crypt-brazier',
    mobs:[mob('ghoul',234,302),mob('skel',317,287),mob('ghost',375,322)],
    obj:[{k:'brazier',x:reflect(253),y:bf.y+284}],
    ...(level>=4?{ev:'chest' as const}:{}),
  };
  if(seasoned)brazier.mobs.push(mob('necro',153,226));
  const throne:Room={
    n:'Престол Владики',goal:'ВІДІЙДИ ВІД ШИПІВ · РОЗБИЙ ФІЛАКТЕРІЇ',beat:'crypt-throne',
    mobs:[['lord',270,260]],obj:[],
  };
  return [raise,ghosts,execution,brazier,throne];
}
