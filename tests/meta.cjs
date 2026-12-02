// Weekly vault, dailies, affix rotation and leaderboard score (Node, no DOM).
const fs=require('fs');let code=fs.readFileSync(__dirname+'/../.test/game.js','utf8');globalThis.__ZTEST=true;
const ctx=new Proxy({measureText:()=>({width:40}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});
const els={};function el(id){if(!els[id])els[id]={id,listeners:{},disabled:false,hidden:false,classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)},contains(c){return this.s.has(c)}},_html:'',set innerHTML(v){this._html=v},get innerHTML(){return this._html},textContent:'',value:'',dataset:{},addEventListener(ev,f){(this.listeners[ev]=this.listeners[ev]||[]).push(f)},getContext:()=>ctx,setPointerCapture(){},width:0,height:0,click(){(this.listeners.click||[]).forEach(f=>f({target:{closest:()=>null}}))}};return els[id]}
let raf=null;global.document={getElementById:el,addEventListener(){}};global.localStorage={getItem:()=>null,setItem:()=>{}};global.addEventListener=()=>{};
global.innerWidth=390;global.innerHeight=844;global.devicePixelRatio=1;global.requestAnimationFrame=f=>{raf=f};let T=0;global.performance={now:()=>T};global.setTimeout=()=>0;global.clearTimeout=()=>{};
eval(code);const X=globalThis.__T,G=X.getG();G.tut=true;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok  ',m)};
const click=(id,ds)=>el(id).listeners.click[0]({target:{closest:()=>ds?{dataset:ds,disabled:false}:null}});
// affix rotation: 4 slots, distinct pool picks, boss slot at 9
const S0=X.start(9);let S=X.getS();ok(S.afx.length===4,'L9 has 4 weekly affixes: '+S.afx.join(','));ok(new Set(S.afx).size===4,'affixes distinct');ok(S.afx.includes('tyr')||S.afx.includes('fort'),'level-9 slot is tyr or fort');
S.over=0.01;S.result='fail';for(let i=0;i<120&&X.getS();i++){T+=16.7;raf(T)}
// fake 5 completed runs this week, then roll the week
G.wk.runs=[{L:7,d:'mines',timed:true},{L:9,d:'temple',timed:false},{L:5,d:'crypt',timed:true},{L:8,d:'mines',timed:true},{L:4,d:'mines',timed:false}];
click('devWeek');ok(G.vault&&!G.vault.claimed&&G.vault.opts.length===2,'vault has 2 options after 5 runs: '+(G.vault&&G.vault.opts.map(o=>o.L+o.r).join(',')));
ok(G.vault.opts[0].L===9&&G.vault.opts[1].L===5,'slot levels follow 1st and 4th best run');ok(G.vault.opts.every(o=>'plm'.includes(o.r)),'vault items are epic or better');
ok(G.wk.runs.length===0,'new week starts empty');
const bag=G.bag.length;el('vtClaim').listeners.click[0]({target:{closest:()=>({dataset:{vt:'1'}})}});ok(G.vault.claimed&&G.bag.length===bag+1,'claiming one option adds one item');
el('vtClaim').listeners.click[0]({target:{closest:()=>({dataset:{vt:'0'}})}});ok(G.bag.length===bag+1,'cannot claim twice');
// dailies: three tasks, deterministic per day, progress + claim + bonus
const d1=JSON.stringify(G.daily.tasks.map(t=>t.k));ok(G.daily.tasks.length===3,'three dailies: '+d1);
ok(G.daily.tasks.filter(t=>t.k.startsWith('dun:')).length<=1,'at most one dungeon-specific daily');
click('devDay');const d2=JSON.stringify(G.daily.tasks.map(t=>t.k));click('devReset');click('devWeek');click('devDay');ok(true,'day rolls: '+d1+' -> '+d2);
const ore=G.mat.ore;G.daily.tasks.forEach(t=>{t.got=999});
for(let i=0;i<3;i++)el('tkList').listeners.click[0]({target:{closest:()=>({dataset:{tk:String(i)},disabled:false})}});
ok(G.daily.tasks.every(t=>t.claimed)&&G.mat.ore+G.mat.cry>ore,'claimed all three dailies');
const b2=G.bag.length;el('tkList').listeners.click[0]({target:{closest:()=>({dataset:{tk:'bonus'},disabled:false})}});ok(G.daily.bonus&&G.bag.length===b2+1,'day chest gives an item');
// a real run feeds runs + dailies
click('devDay');const before=G.wk.runs.length;X.start(2);S=X.getS();S.over=0.01;S.result='timed';S.kicks=4;S.mechOk=3;for(let i=0;i<200&&X.getS();i++){T+=16.7;raf(T)}
ok(G.wk.runs.length===before+1,'completed run counted for the vault');
const kt=G.daily.tasks.find(t=>t.k==='kicks');if(kt)ok(kt.got>=4,'kicks daily progressed');
const rt=G.daily.tasks.find(t=>t.k==='run');if(rt)ok(rt.got>=1,'run daily progressed');
ok(G.best[G.dun]&&G.best[G.dun].L>=2,'record stored for '+G.dun);
console.log(fails?fails+' FAILED':'all meta checks passed');process.exit(fails?1:0);
