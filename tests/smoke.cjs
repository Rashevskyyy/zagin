const fs=require('fs');
const code=fs.readFileSync(__dirname+'/../.test/game.js','utf8');globalThis.__ZTEST=true;
const ctx=new Proxy({measureText:()=>({width:40}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});
const els={};
function el(id){if(!els[id])els[id]={id,listeners:{},disabled:false,classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)},contains(c){return this.s.has(c)}},
  _html:'',set innerHTML(v){this._html=v},get innerHTML(){return this._html},textContent:'',dataset:{},
  addEventListener(ev,f){(this.listeners[ev]=this.listeners[ev]||[]).push(f)},getContext:()=>ctx,setPointerCapture(){},width:0,height:0};return els[id]}
const winL={};let raf=null;const store={};
global.document={getElementById:el,addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v}};
global.addEventListener=(ev,f)=>{(winL[ev]=winL[ev]||[]).push(f)};
global.innerWidth=390;global.innerHeight=844;global.devicePixelRatio=1;
global.requestAnimationFrame=f=>{raf=f};global.performance={now:()=>T};
global.setTimeout=(f,ms)=>0;global.clearTimeout=()=>{};
let T=0;eval(code);
const key=c=>(winL.keydown||[]).forEach(f=>f({code:c,preventDefault(){}}));
const sc=390/540,H=Math.max(900,540*844/390);
const pd=(x,y)=>el('game').listeners.pointerdown[0]({pointerId:1,clientX:x*sc,clientY:y*sc});
const skipTut=()=>pd(540-80,116+15);
const pm=(x,y)=>el('game').listeners.pointermove[0]({pointerId:1,clientX:x*sc,clientY:y*sc});
const pu=()=>el('game').listeners.pointerup[0]({pointerId:1});
const click=(id,target)=>el(id).listeners.click[0](target||{target:{closest:()=>null}});
let runs=0,errors=0,equips=0,ups=0,rrs=0,salvs=0;
function campActions(){
  // open each hero sheet and equip best item per slot shown first
  for(const h of ['tank','heal','rogue','hunt','mage']){
    click('party',{target:{closest:()=>({dataset:{h}})}});
    const m=[...el('shBag')._html.matchAll(/data-act="eq" data-id="(i\d+)"/g)].map(x=>x[1]);
    if(m.length){click('shBag',{target:{closest:()=>({dataset:{act:'eq',id:m[0]}})}});equips++}
    const up=[...el('shEq')._html.matchAll(/data-act="up" data-id="(i\d+)"(?! disabled)/g)].map(x=>x[1]);
    if(up.length){el('shEq').listeners.click[0]({target:{closest:()=>({dataset:{act:'up',id:up[0]}})}});ups++}
    const rr=[...el('shEq')._html.matchAll(/data-act="rr" data-id="(i\d+)" data-i="(\d)"/g)];
    if(rr.length){el('shEq').listeners.click[0]({target:{closest:()=>({dataset:{act:'rr',id:rr[0][1],i:rr[0][2]}})}});rrs++}
    const sv=[...el('shBag')._html.matchAll(/data-act="salv" data-id="(i\d+)"/g)].map(x=>x[1]);
    if(sv.length>3){click('shBag',{target:{closest:()=>({dataset:{act:'salv',id:sv[sv.length-1]}})}});salvs++}
  }
  click('back');click('clean');
}
click('go');
for(let i=0;i<60*60*40&&runs<12;i++){T+=16.7;
  if(i%25===0)key('KeyQ');if(i%30===5)skipTut();
  if(i%60===0)for(let k=1;k<=5;k++)key('Digit'+k);
  if(i%700===300)key('KeyE');
  if(i%200===100){pd(215,H-148);pm(265,330);pu()} // drag rogue toward casters area
  try{raf(T)}catch(e){errors++;console.error('ERR',e.stack);break}
  if(el('res').classList.contains('on')){runs++;console.log('run',runs,'|',el('rT').textContent,'|',el('rS').textContent.slice(0,90),'| loot',(el('rLoot')._html.match(/class="item"/g)||[]).length,'| power',el('power').textContent);
    try{click('toHub');campActions();click('lvP');click('go')}catch(e){errors++;console.error('ERR camp',e.stack);break}}
}
const save=JSON.parse(store['zagin-alpha-save']||'{}');
const rar={};for(const it of save.bag||[])rar[it.r]=(rar[it.r]||0)+1;
fs.writeFileSync("save.json",store["zagin-alpha-save"]||"{}");console.log({ups,rrs,salvs,mat:save.mat,runs,errors,equips,maxLvl:save.maxLvl,bag:(save.bag||[]).length,rar});
