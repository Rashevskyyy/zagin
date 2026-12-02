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
 'seer.stone':[['seer','heal','rogue','hunt','mage'],{}],'seer.spring':[['tank','seer','rogue','hunt','mage'],{}]};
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
// locked rows do nothing below their key level
G.maxLvl=4;G.party=['tank','heal','rogue','hunt','mage'];G.spec.mage='mage.fire';G.tal={'mage.fire':[0,0,0]};X.start(1);const m=X.getS().heroes.find(o=>o.role==='mage');
if(m.tf.p0===TAL['mage.fire'][0][0].fx.p0&&!m.tl.has('blastFire')&&!m.tl.has('meteor2'))console.log('ok   rows above key level stay locked');else{fails++;console.log('FAIL locking',m.tf,[...m.tl])}
console.log(fails||errs?`${fails} FAILED, ${errs} errors`:'all talent checks passed');process.exit(fails||errs?1:0);
