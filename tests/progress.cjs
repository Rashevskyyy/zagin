// Progression sim: a "smart" bot plays from a fresh save — pushes the key, equips best, upgrades, picks talents.
// usage: node tests/progress.cjs [runs=60] [seedTalent=0]
const fs=require('fs');let code=fs.readFileSync(__dirname+'/../.test/game.js','utf8');globalThis.__ZTEST=true;
const ctx=new Proxy({measureText:()=>({width:40}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});
const els={};function el(id){if(!els[id])els[id]={id,listeners:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},set innerHTML(v){},get innerHTML(){return ''},textContent:'',value:'',dataset:{},addEventListener(ev,f){(this.listeners[ev]=this.listeners[ev]||[]).push(f)},getContext:()=>ctx};return els[id]}
let raf=null;global.document={getElementById:el,addEventListener(){}};global.localStorage={getItem:()=>null,setItem:()=>{}};global.addEventListener=()=>{};
global.innerWidth=390;global.innerHeight=844;global.devicePixelRatio=1;global.requestAnimationFrame=f=>{raf=f};let T=0;global.performance={now:()=>T};global.setTimeout=()=>0;global.clearTimeout=()=>{};
eval(code);
function pickDraft(){const S=globalThis.__T.getS();if(S&&S.phase==='draft'&&S.pendingBoon&&S.pendingBoon.length)globalThis.__T.pickBoon(S.pendingBoon[0])}const X=globalThis.__T,G=X.getG();
const AFK=!!process.env.AFK,RUNS=+process.argv[2]||60,TP=+(process.argv[3]||0),DUNS=['mines','temple','crypt'];
function play(L){X.start(L);let lastSpike=null,lastMark=null,lastSoak=null,react=0;
  for(let i=0;i<60*900;i++){T+=16.7;const S=X.getS();if(!S)break;
    if(AFK){if(S.over&&S.result&&!S.rec)S.rec={r:S.result,t:S.t,d:S.deaths,n:S.loot.length};const rec=S.rec;pickDraft();raf(T);if(!X.getS())return rec;continue}
    if(S.enemies.some(e=>!e.dead&&e.cast&&e.cast.kick&&e.cast.t>0.5))X.kick();for(let k=0;k<5;k++)if(S.heroes[k].ult>=1)X.useUlt(k);if(S.room===4&&S.heroLeft>0)X.heroism();
    if(S.marks.length&&S.marks[0]!==lastMark){if((react+=1)>30){X.command('spread');lastMark=S.marks[0];react=0}}else if(S.soaks.length&&S.soaks[0]!==lastSoak){if((react+=1)>30){X.command('stack');lastSoak=S.soaks[0];react=0}}
    if(S.wave&&!S.wave.told&&!S.wave.hit&&S.wave.t>0.5)X.command('dodge');
    const sz=S.zones.find(z=>z.spike&&!z.boom);if(sz&&sz.t>0.5&&sz!==lastSpike){X.command('scatter');lastSpike=sz}
    const st=S.enemies.filter(e=>!e.dead&&e.d.static);if(st.length&&!st.some(e=>e.mark)){const b=st.find(e=>e.d.bubble&&e.life>0.5)||st.find(e=>e.d.orb&&e.life>0.6)||st.find(e=>e.d.phyl);if(b)X.mark(b)}
      for(const o of (S.objs||[])){if(o.used)continue;const foes=S.enemies.filter(e=>!e.dead&&!e.d.static&&!e.d.goblin),hs=S.heroes.filter(h=>!h.dead);
        if(o.k==='keg'&&foes.filter(e=>!e.d.boss&&Math.hypot(e.x-o.x,e.y-o.y)<95).length>=3&&!hs.some(h=>Math.hypot(h.x-o.x,h.y-o.y)<105))X.useObj(o);
        if(o.k==='fountain'&&hs.length&&hs.reduce((a,h)=>a+h.hp/h.max,0)/hs.length<0.6)X.useObj(o);
        if(o.k==='brazier'&&foes.filter(e=>Math.hypot(e.x-o.x,e.y-o.y)<140).length>=2)X.useObj(o);
        if(o.k==='shrine'&&(foes.some(e=>e.d.boss)||foes.length>=4))X.useObj(o);
        if(o.k==='chest'&&!o.claimed&&o.t>0.8)X.useObj(o)}
      const rn=S.enemies.find(e=>!e.dead&&e.runner);if(rn&&!rn.mark){rn._r=(rn._r||0)+1;if(rn._r>36)X.mark(rn)}
      const gb=S.enemies.find(e=>!e.dead&&e.d.goblin);if(!rn&&gb&&!gb.mark&&(gb.life||0)>0.8)X.mark(gb);
    if(S.over&&S.result&&!S.rec)S.rec={r:S.result,t:S.t,d:S.deaths,n:S.loot.length};const rec=S.rec;pickDraft();raf(T);if(!X.getS())return rec}
  {const S=X.getS();if(S)console.log('stuck at room',S.room,S.phase,'t',Math.round(S.t),'over',S.over,S.result,'paused',S.paused,'enemies',S.enemies.filter(e=>!e.dead).map(e=>e.t+(e.immune?'(imm)':'')).join(','),'heroes',S.heroes.map(h=>h.role+(h.dead?'✝':'')+(h.bub?'(bub)':'')).join(','))}
  return null}
function camp(){for(const r of X.ORDER)X.equipBest(r);
  // spend materials: upgrade equipped weapon/armor of party heroes, cheapest first
  for(let k=0;k<20;k++){let best=null;for(const r of G.party)for(const sl of ['weapon','armor','trinket']){const it=G.eq[r][sl];if(!it)continue;const c=X.upCost(it);if(c&&X.canPay(c)&&(!best||c.ore<best.c.ore))best={it,c}}if(!best)break;X.pay(best.c);best.it.up=(best.it.up||0)+1}
  G.tal=G.tal||{};for(const sp in X.TALENTS)G.tal[sp]=[TP,TP,TP];
  if(G.bag.length>60)G.bag.splice(0,G.bag.length-60)}
G.tut=true;let fails=0,runs=[],L=1;const marks={};
for(let n=0;n<RUNS;n++){G.dun=DUNS[n%3];L=fails>=2?Math.max(1,G.maxLvl-2):G.maxLvl;const r=play(L);if(!r){console.log('stuck');break}
  if(r.r==='fail')fails++;else fails=0;camp();runs.push({n,L,r:r.r,t:Math.round(r.t),d:r.d,max:G.maxLvl,pow:X.partyPow(),loot:r.n});
  for(const m of [5,8,10,12,15,18,20])if(G.maxLvl>=m&&marks[m]==null)marks[m]=n+1}
const rows=runs.filter((x,i)=>i%5===4||i===runs.length-1).map(x=>`#${x.n+1} L${x.L} ${x.r.padEnd(5)} ${String(x.t).padStart(3)}s ☠${x.d} → до ${x.max} · сила ${x.pow} · лут ${x.loot}`);
console.log(rows.join('\n'));console.log('забігів до рівня:',JSON.stringify(marks));
const fr=runs.filter(x=>x.r==='fail').length,tm=runs.filter(x=>x.r==='timed').length;console.log('предметів за забіг:',(runs.reduce((a,x)=>a+x.loot,0)/runs.length).toFixed(1));console.log(`вчасно ${tm}/${runs.length}, провалів ${fr}, середній час ${Math.round(runs.reduce((a,x)=>a+x.t,0)/runs.length)}с, матеріали ${JSON.stringify(G.mat)}`);
