// Diagnostic: one smart run, prints per-room time and death causes. usage: DUN=crypt node tests/diag.cjs L [policy]
const fs=require('fs');let code=fs.readFileSync(__dirname+'/../.test/game.js','utf8');globalThis.__ZTEST=true;
const ctx=new Proxy({measureText:()=>({width:40}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});
const els={};function el(id){if(!els[id])els[id]={id,listeners:{},disabled:false,classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)},contains(c){return this.s.has(c)}},_html:'',set innerHTML(v){this._html=v},get innerHTML(){return this._html},textContent:'',dataset:{},addEventListener(ev,f){(this.listeners[ev]=this.listeners[ev]||[]).push(f)},getContext:()=>ctx,setPointerCapture(){},width:0,height:0};return els[id]}
let raf=null;global.document={getElementById:el,addEventListener(){}};global.localStorage={getItem:()=>null,setItem:()=>{}};global.addEventListener=()=>{};
global.innerWidth=390;global.innerHeight=844;global.devicePixelRatio=1;global.requestAnimationFrame=f=>{raf=f};let T=0;global.performance={now:()=>T};global.setTimeout=()=>0;global.clearTimeout=()=>{};
eval(code);const X=globalThis.__T;X.getG().tut=true;if(process.env.DUN)X.setDun(process.env.DUN);
const L=+process.argv[2]||9,G=X.getG();for(const h of X.ORDER)for(const sl of X.SLOTS){let it;do{it=X.genItem(L,'mob',h)}while(it.slot!==sl||it.r!=='b');G.eq[h][sl]=it}
X.start(L);let room=-1,rt=0,lastSpike=null,lastMark=null,lastSoak=null,react=0;
for(let i=0;i<60*400;i++){T+=16.7;const S=X.getS();if(!S)break;
  if(S.room!==room){if(room>=0)console.log('room',room,S.rooms[room].n,(S.t-rt).toFixed(0)+'s');room=S.room;rt=S.t}
  if(S.enemies.some(e=>!e.dead&&e.cast&&e.cast.kick&&e.cast.t>0.5))X.kick();for(let k=0;k<5;k++)if(S.heroes[k].ult>=1)X.useUlt(k);if(S.room===2&&S.heroLeft>0)X.heroism();
  if(S.marks.length&&S.marks[0]!==lastMark){if((react+=1)>30){X.command('spread');lastMark=S.marks[0];react=0}}else if(S.soaks.length&&S.soaks[0]!==lastSoak){if((react+=1)>30){X.command('stack');lastSoak=S.soaks[0];react=0}}
  if(S.wave&&!S.wave.told&&!S.wave.hit&&S.wave.t>0.5)X.command('dodge');
  const sz=S.zones.find(z=>z.spike&&!z.boom);if(sz&&sz.t>0.5&&sz!==lastSpike){X.command('scatter');lastSpike=sz}
  const st=S.enemies.filter(e=>!e.dead&&e.d.static);if(st.length&&!st.some(e=>e.mark)){const b=st.find(e=>e.d.bubble&&e.life>0.5)||st.find(e=>e.d.orb&&e.life>0.6)||st.find(e=>e.d.phyl);if(b)X.mark(b)}
      for(const o of (S.objs||[])){if(o.used)continue;const foes=S.enemies.filter(e=>!e.dead&&!e.d.static&&!e.d.goblin),hs=S.heroes.filter(h=>!h.dead);
        if(o.k==='keg'&&foes.filter(e=>!e.d.boss&&Math.hypot(e.x-o.x,e.y-o.y)<95).length>=3&&!hs.some(h=>Math.hypot(h.x-o.x,h.y-o.y)<105))X.useObj(o);
        if(o.k==='fountain'&&hs.length&&hs.reduce((a,h)=>a+h.hp/h.max,0)/hs.length<0.6)X.useObj(o);
        if(o.k==='brazier'&&foes.filter(e=>Math.hypot(e.x-o.x,e.y-o.y)<140).length>=2)X.useObj(o);
        if(o.k==='shrine'&&(foes.some(e=>e.d.boss)||foes.length>=4))X.useObj(o)}
      const gb=S.enemies.find(e=>!e.dead&&e.d.goblin);if(gb&&!gb.mark&&(gb.life||0)>0.8)X.mark(gb);
  raf(T);const S2=X.getS();if(S2&&S2.over&&S2.result&&!S2.pr){S2.pr=1;console.log('room',room,(S2.t-rt).toFixed(0)+'s','RESULT',S2.result,'t',S2.t.toFixed(0),'deaths',S2.deaths,'wipes',S2.wipes,'missed',S2.missed,'kicks',S2.kicks);
    const c={};for(const d of S2.st.deaths)c[d.cause]=(c[d.cause]||0)+1;console.log('death causes',c);
    const tk={};for(const r in S2.st.tab)for(const [k,v] of Object.entries(S2.st.tab[r]))tk[k]=(tk[k]||0)+v;console.log('taken top',Object.entries(tk).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>k+':'+Math.round(v)).join(' | '));
    console.log('log tail',S2.log.slice(-12).map(l=>Math.round(l.t)+' '+l.txt).join('\n  '))}}
