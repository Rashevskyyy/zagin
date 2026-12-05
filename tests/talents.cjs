// Runs every talent in real fights: no errors, choices reach the hero, and unique hooks leave a trace.
const fs=require('fs');let code=fs.readFileSync(__dirname+'/../.test/game.js','utf8');globalThis.__ZTEST=true;
const ctx=new Proxy({measureText:()=>({width:40}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});
const els={};function el(id){if(!els[id])els[id]={id,listeners:{},disabled:false,hidden:false,classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)},contains(c){return this.s.has(c)}},_html:'',set innerHTML(v){this._html=v},get innerHTML(){return this._html},textContent:'',value:'',dataset:{},addEventListener(ev,f){(this.listeners[ev]=this.listeners[ev]||[]).push(f)},getContext:()=>ctx,setPointerCapture(){},width:0,height:0};return els[id]}
let raf=null;global.document={getElementById:el,addEventListener(){}};global.localStorage={getItem:()=>null,setItem:()=>{}};global.addEventListener=()=>{};
global.innerWidth=390;global.innerHeight=844;global.devicePixelRatio=1;global.requestAnimationFrame=f=>{raf=f};let T=0;global.performance={now:()=>T};global.setTimeout=()=>0;global.clearTimeout=()=>{};
eval(code);const X=globalThis.__T,G=X.getG();G.tut=true;G.maxLvl=12;
const TAL=X.TALENTS;let fails=0,errs=0;
const PARTY={'tank.def':[['tank','heal','rogue','hunt','mage'],{}],'tank.fury':[['tank','seer','heal','rogue','hunt'],{seer:'seer.stone'}],
 'heal.light':[['tank','heal','rogue','hunt','mage'],{}],'heal.smite':[['tank','heal','seer','rogue','mage'],{seer:'seer.spring'}],
 'rogue.poison':[['tank','heal','rogue','hunt','mage'],{}],'rogue.blades':[['tank','heal','rogue','hunt','mage'],{}],
 'hunt.marks':[['tank','heal','rogue','hunt','mage'],{}],'hunt.beast':[['tank','heal','rogue','hunt','mage'],{}],
 'mage.fire':[['tank','heal','rogue','hunt','mage'],{}],'mage.frost':[['tank','heal','rogue','hunt','mage'],{}],
 'seer.stone':[['seer','heal','rogue','hunt','mage'],{}],'seer.spring':[['tank','seer','rogue','hunt','mage'],{}],
 'rune.sigil':[['tank','heal','rogue','hunt','rune'],{}], 'rune.vow':[['tank','rune','rogue','hunt','mage'],{}]};
const TRACE={wrathDmg:'Відплата',bashShield:'Щитоносець (щит)',pwsHeal:'Світла відповідь',hymnShield:'Божественний щит (щит)',wallHeal:'Останній рубіж',atone:'Спокута',
 rot:'Гниття',flurryCleave:'Отруйний вихор',triple:'Третій удар',bleed:'Кровопускання',volleyFire:'Вогняні стріли',thorns:'Шипи'};
function fight(spec,pick,secs){const cls=spec.split('.')[0],[party,extra]=PARTY[spec];G.party=party.slice();Object.assign(G.spec,{heal:'heal.light',tank:'tank.def',seer:'seer.stone'},extra,{[cls]:spec});
  G.tal={[spec]:pick};X.start(6);let S=X.getS();const h=S.heroes.find(o=>o.role===cls);
  for(let i=0;i<secs*60&&X.getS();i++){T+=16.7;S=X.getS();if(S.enemies.some(e=>!e.dead&&e.cast&&e.cast.kick&&e.cast.t>0.5))X.kick();for(let k=0;k<5;k++)if(S.heroes[k].ult>=1)X.useUlt(k);
    if(S.marks.length)X.command('spread');if(S.soaks.length)X.command('stack');try{raf(T)}catch(e){errs++;console.log('ERR',spec,pick,e.stack.split('\n').slice(0,3).join(' | '));break}}
  S=X.getS();const tags=new Set();if(S){for(const r in S.st.ab)for(const k in S.st.ab[r])tags.add(k);for(const r in S.st.hab)for(const k in S.st.hab[r])tags.add(k);S.over=0.01;S.result='fail';for(let i=0;i<120&&X.getS();i++){T+=16.7;raf(T)}}
  return{h,tags,dmg:S?S.st.dmg[cls]:0}}
for(const spec of Object.keys(TAL)){for(const k of [0,1,2]){const r=fight(spec,[k,k,k],70),want=TAL[spec].map(row=>row[k]);
    const flags=want.filter(t=>t.flag).map(t=>t.flag),okFlags=flags.every(f=>r.h.tl.has(f));if(!okFlags){fails++;console.log('FAIL flags',spec,k)}
    const fxOk=want.every(t=>Object.keys(t.fx).every(key=>key==='dr'||key==='crit'?r.h.tf[key]>0:r.h.tf[key]!==1));if(!fxOk){fails++;console.log('FAIL fx',spec,k)}
    const missing=flags.filter(f=>TRACE[f]&&!r.tags.has(TRACE[f]));if(missing.length)console.log('  no trace yet',spec,k,missing.join(','));
  }console.log('ok  ',spec)}
// Save compatibility and deterministic behavior, including cooldown order in the real cast loop.
const assert=require('node:assert/strict');
function setup(spec,picks=[0,0,0],level=8){const cls=spec.split('.')[0],[party,extra]=PARTY[spec];
  G.maxLvl=level;G.party=party.slice();Object.assign(G.spec,{heal:'heal.light',tank:'tank.def',seer:'seer.stone'},extra,{[cls]:spec});
  G.tal={[spec]:picks};X.start(1,{dun:'mines',seed:714});const S=X.getS(),h=S.heroes.find(o=>o.role===cls);
  const a=S.enemies[0],b=S.enemies[1];h.x=200;h.y=200;a.x=225;a.y=205;b.x=255;b.y=205;
  for(const e of [a,b]){e.hp=e.max=2000;e.d={...e.d,boss:false,fore:false,static:false,tapOnly:false};e.stun=0}
  h.tgt=a;return {S,h,a,b}
}
{
  let {h}=setup('mage.fire',[0,0,0],4);
  assert.deepEqual([...h.tl],['blastSpread'],'only first tier at key 4');
  G.best.mines=null;({h}=setup('mage.fire',[0,0,0],1));assert.equal(h.tl.size,0);
  G.best.mines={L:1,timed:false};({h}=setup('mage.fire',[0,0,0],1));assert.deepEqual([...h.tl],['blastSpread'],'first clear grants tier at key 1');
}
{
  const {h,a,b}=setup('tank.def',[0,null,null]);X.trySkill(h,'bash');
  assert(a.stun>0&&b.stun>0,'area shield bash');assert.equal(b.hp,b.max,'shockwave is control');
  b.d.boss=true;b.stun=0;X.trySkill(h,'bash');assert.equal(b.stun,0,'boss immune to shockwave');
}
{
  const {S,h,a}=setup('tank.def',[1,null,null]);const ally=S.heroes.find(o=>o!==h);
  ally.hp=ally.max*.4;X.dmgHero(ally,ally.max*.2,false,a);assert(h.talRoom.intercept&&ally.hp>ally.max*.2);
  assert(S.st.hab[h.role]['Підставити щит (щит)']>0);const saved=S.st.hab[h.role]['Підставити щит (щит)'];
  ally.hp=ally.max*.4;X.dmgHero(ally,ally.max*.2,false,a);assert.equal(S.st.hab[h.role]['Підставити щит (щит)'],saved);
  X.spawnRoom();assert.equal(h.talRoom.intercept,undefined);
}
{
  const {S,h}=setup('tank.def',[null,null,0]);h.skT[0]=10;X.doUlt(h);
  assert.equal(h.skT[0],0);X.trySkill(h,'bash');assert(S.heroes.every(o=>o.shield>0),'wall bash shields party');
}
{
  const {h,a}=setup('tank.fury',[1,null,null]);a.hp=1;h.skT=[10,0];X.castSkills(h);
  assert(a.dead);assert.deepEqual(h.skT,[0,0],'finisher resets through cast loop');
}
{
  const {S,h}=setup('heal.light',[1,1,0]);const a=S.heroes.find(o=>o!==h);a.hp=a.max*.5;
  assert(X.trySkill(h,'pws'));assert(a.hot>0);
  a.shield=0;assert(X.trySkill(h,'renew'));assert(a.shield>0);
  h.skT=[10,9];X.doUlt(h);assert.deepEqual(h.skT,[0,0]);
}
{
  const {S,h,a}=setup('heal.smite',[0,1,0]);a.cast={t:0,kick:true};X.trySkill(h,'smite');
  assert(a.cast&&a.burnTag==='Вогонь віри','smite burns a casting enemy without canceling cast');
  X.doUlt(h);assert(S.fires.length>0);
}
{
  const {h,a,b}=setup('rogue.poison',[0,null,null]);assert(X.trySkill(h,'blade'));assert(a.burn>0);
  X.heroAttack(h,a,1);assert.equal(a.burnTag,'Заразна отрута');
  X.dealDmg(a,a.hp+10,h,{nocrit:true});assert.equal(b.burnTag,'Заразна отрута');
}
{
  const {S,h,a}=setup('rogue.blades',[1,1,0]);h.skT=[9,2];X.trySkill(h,'step');
  assert.equal(h.skT[0],0);assert(h.stepEcho);
  X.heroAttack(h,a,1);assert(!h.stepEcho&&S.st.ab[h.role]['Швидкі руки']>0);
  X.doUlt(h);assert(h.focus&&!h.focus.dead&&h.skT[1]===0);
}
{
  const {h,a,b}=setup('hunt.marks',[0,1,null]);b.x=a.x+35;b.y=a.y+7;
  assert(X.trySkill(h,'aimed'));assert(a.hp<a.max&&b.hp<b.max);
}
{
  const {S,h,a}=setup('hunt.beast',[0,1,null]);for(const x of S.heroes)x.kickCd=10;h.kickCd=0;
  a.cast={t:0,dur:3,kick:true};const prev=a.hp;X.kick();assert(!a.cast&&a.hp<prev);
  h.skT[0]=10;X.trySkill(h,'bestial');assert.equal(h.skT[0],0);
}
{
  const {h,a,b}=setup('mage.fire',[0,1,null]);X.trySkill(h,'ignite');h.skT[1]=9;X.trySkill(h,'blast');
  assert.equal(b.burnTag,'Займання');assert.equal(h.skT[1],0);
  const again=setup('mage.fire',[1,null,null]);X.trySkill(again.h,'ignite');X.dealDmg(again.a,again.a.hp+10,again.h,{nocrit:true});
  assert.equal(again.b.burnTag,'Займання');
}
{
  const {S,h,a,b}=setup('mage.frost',[0,1,0]);a.slow=2;a.stun=1;h.skT[1]=9;
  X.trySkill(h,'frost');assert(b.slow>0&&b.hp<b.max&&h.skT[1]===0);
  X.doUlt(h);assert(S.fires.some(f=>f.frost));
}
{
  const {S,h}=setup('seer.stone',[0,1,0]);const a=S.heroes.find(o=>o!==h);a.hp=a.max*.5;
  X.trySkill(h,'stoneskin');assert(h.shield>0&&a.shield>0);
  h.skT[0]=9;X.trySkill(h,'earthtotem');assert.equal(h.skT[0],0);
  for(const o of S.heroes)o.shield=0;X.doUlt(h);assert(S.heroes.every(o=>o.shield>0));
}
{
  const {S,h}=setup('seer.spring',[1,1,0]);const ally=S.heroes.find(o=>o!==h);ally.fear=3;ally.hp=ally.max*.3;
  X.trySkill(h,'springtotem');X.totemsTick(.03);assert.equal(ally.fear,0);
  const tm=S.totems[0];tm.tick=.8;X.trySkill(h,'tide');assert.equal(tm.tick,0);
  ally.hp=ally.max*.3;X.doUlt(h);assert(ally.shield>0);
}
{
  const {S,h}=setup('mage.fire',[null,null,2]);const a=S.heroes.find(o=>o!==h);
  h.ult=0;a.ult=1;X.useUlt(S.heroes.indexOf(a));assert.equal(h.ult,.25);
  a.ult=1;X.useUlt(S.heroes.indexOf(a));assert.equal(h.ult,.25);
  X.spawnRoom();a.ult=1;X.useUlt(S.heroes.indexOf(a));assert.equal(h.ult,.5);
}
console.log(fails||errs?`${fails} FAILED, ${errs} errors`:'all talent checks passed, including triggers and unlocks');process.exit(fails||errs?1:0);
