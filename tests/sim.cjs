const fs=require('fs');
let code=fs.readFileSync(__dirname+'/../.test/game.js','utf8');globalThis.__ZTEST=true;
const ctx=new Proxy({measureText:()=>({width:40}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});
const els={};function el(id){if(!els[id])els[id]={id,listeners:{},disabled:false,classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)},contains(c){return this.s.has(c)}},_html:'',set innerHTML(v){this._html=v},get innerHTML(){return this._html},textContent:'',dataset:{},addEventListener(ev,f){(this.listeners[ev]=this.listeners[ev]||[]).push(f)},getContext:()=>ctx,setPointerCapture(){},width:0,height:0};return els[id]}
let raf=null;global.document={getElementById:el,addEventListener(){}};global.localStorage={getItem:()=>null,setItem:()=>{}};global.addEventListener=()=>{};
global.innerWidth=390;global.innerHeight=844;global.devicePixelRatio=1;global.requestAnimationFrame=f=>{raf=f};let T=0;global.performance={now:()=>T};global.setTimeout=()=>0;global.clearTimeout=()=>{};
eval(code);
function pickDraft(){const S=globalThis.__T.getS();if(S&&S.phase==='draft'&&S.pendingBoon&&S.pendingBoon.length)globalThis.__T.pickBoon(S.pendingBoon[0])}const X=globalThis.__T;X.getG().tut=true;
for(const k of (process.env.SPECS||'').split(',').filter(Boolean))X.getG().spec[k.split('.')[0]]=k;
if(process.env.PARTY)X.getG().party=process.env.PARTY.split(',');
if(process.env.DUN)X.setDun(process.env.DUN);
if(process.env.TAL!=null){const G=X.getG(),T=X.TALENTS;G.maxLvl=99;G.tal={};for(const sp in T)G.tal[sp]=[0,1,2].map(()=>process.env.TAL==='r'?Math.floor(Math.random()*3):+process.env.TAL)}
function gear(L,r){const G=X.getG();if(r==='w'){for(const h of X.ORDER){G.eq[h]={weapon:X.starter(h,'weapon'),armor:X.starter(h,'armor'),trinket:null}}return}for(const h of X.ORDER)for(const sl of X.SLOTS){let it;do{it=X.genItem(Math.max(1,L),'mob',h)}while(it.slot!==sl||it.r!==r);G.eq[h][sl]=it}}
function run(L,policy){X.start(L);let res=null,lastMark=null,lastSoak=null,lastSpike=null,react=0;
  for(let i=0;i<60*400;i++){T+=16.7;const S=X.getS();if(!S)break;
    if(policy!=='afk'){if(S.enemies.some(e=>!e.dead&&e.cast&&e.cast.kick&&e.cast.t>0.5))X.kick();
      // A smart leader keeps the tank's defensive ultimate for the Crystalhorn's ram and holds it.
      const keep=policy==='smart'&&S.dun==='mines'&&S.room===S.rooms.length-1;
      for(let k=0;k<5;k++){const h=S.heroes[k];if(h.ult>=1&&!(keep&&h.R==='tank'&&(h.ultId==='wall'||h.ultId==='mountain')))X.useUlt(k)}
      if(keep){const hc=X.hornCue();if(hc&&X.holdOption(hc))X.holdRam()}
      if(S.room===2&&S.heroLeft>0)X.heroism()}
    if(policy==='smart'){ // human-like 0.5s reaction
      if(S.marks.length&&S.marks[0]!==lastMark){if((react+=1)>30){X.command('spread');lastMark=S.marks[0];react=0}}
      else if(S.soaks.length&&S.soaks[0]!==lastSoak){if((react+=1)>30){X.command('stack');lastSoak=S.soaks[0];react=0}}
      const sh=S.enemies.find(e=>!e.dead&&e.d.caster);const rg=S.heroes[2];if(sh&&!rg.dead&&(!rg.focus||rg.focus.dead))rg.focus=sh;
      if(S.wave&&!S.wave.told&&!S.wave.hit&&S.wave.t>0.5)X.command('dodge');
      const sz=S.zones.find(z=>z.spike&&!z.boom);if(sz&&sz.t>0.5&&sz!==lastSpike){X.command('scatter');lastSpike=sz}
      const st=S.enemies.filter(e=>!e.dead&&e.d.static);
      if(st.length&&!st.some(e=>e.mark)){const b=st.find(e=>e.d.bubble&&e.life>0.5)||st.find(e=>e.d.orb&&e.life>0.6)||st.find(e=>e.d.phyl);if(b&&(b.d.phyl||b.life>0.5))X.mark(b)}
      for(const o of (S.objs||[])){if(o.used)continue;const foes=S.enemies.filter(e=>!e.dead&&!e.d.static&&!e.d.goblin),hs=S.heroes.filter(h=>!h.dead);
        if(o.k==='keg'&&foes.filter(e=>!e.d.boss&&Math.hypot(e.x-o.x,e.y-o.y)<95).length>=3&&!hs.some(h=>Math.hypot(h.x-o.x,h.y-o.y)<105))X.useObj(o);
        if(o.k==='fountain'&&hs.length&&hs.reduce((a,h)=>a+h.hp/h.max,0)/hs.length<0.6)X.useObj(o);
        if(o.k==='brazier'&&foes.filter(e=>Math.hypot(e.x-o.x,e.y-o.y)<140).length>=2)X.useObj(o);
        if(o.k==='shrine'&&(foes.some(e=>e.d.boss)||foes.length>=4))X.useObj(o);
        if(o.k==='chest'&&!o.claimed&&o.t>0.8)X.useObj(o)}
      const rn=S.enemies.find(e=>!e.dead&&e.runner);if(rn&&!rn.mark){rn._r=(rn._r||0)+1;if(rn._r>36)X.mark(rn)}
      const gb=S.enemies.find(e=>!e.dead&&e.d.goblin);if(!rn&&gb&&!gb.mark&&(gb.life||0)>0.8)X.mark(gb);}
    pickDraft();raf(T);const S2=X.getS();if(S2&&S2.over&&S2.result)res={r:S2.result,t:S2.t,d:S2.deaths,w:S2.wipes};if(!X.getS())break}
  return res}
const N=+process.argv[2]||6, off=+process.argv[3]||0, levels=(process.argv[4]||'1,3,5,7,9,12,15').split(',').map(Number);
for(const L of levels){const row=[];for(const p of ['afk','reactive','smart']){let win=0,timed=0,tt=0,deaths=0;for(let n=0;n<N;n++){gear(L-off,process.argv[5]||'b');const r=run(L,p);if(r&&r.r!=='fail'){win++;tt+=r.t}if(r&&r.r==='timed')timed++;deaths+=r?r.d:0}
  row.push(`${p}: ${win}/${N} (${timed} вчасно) ~${win?Math.round(tt/win):'-'}с ☠${(deaths/N).toFixed(1)}`)}console.log('L'+L+(off?` (шмот L${L-off})`:''),'|',row.join(' | '))}
