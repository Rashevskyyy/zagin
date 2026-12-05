const fs=require('fs');
let code=fs.readFileSync(__dirname+'/../.test/game.js','utf8');globalThis.__ZTEST=true;
const ctx=new Proxy({measureText:t=>({width:String(t).length*8}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});
const els={};
function el(id){if(!els[id])els[id]={id,listeners:{},disabled:false,hidden:false,classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)},contains(c){return this.s.has(c)}},_html:'',set innerHTML(v){this._html=v},get innerHTML(){return this._html},textContent:'',dataset:{},addEventListener(ev,f){(this.listeners[ev]=this.listeners[ev]||[]).push(f)},getContext:()=>ctx,setPointerCapture(){},width:0,height:0};return els[id]}
let raf=null,T=0;const store={};
global.document={getElementById:el,addEventListener(){}};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v}};global.addEventListener=()=>{};
global.innerWidth=390;global.innerHeight=844;global.devicePixelRatio=1;global.requestAnimationFrame=f=>{raf=f};global.performance={now:()=>T};global.setTimeout=()=>0;global.clearTimeout=()=>{};
eval(code);const X=globalThis.__T;
const sc=390/540;
const pd=(x,y)=>el('game').listeners.pointerdown[0]({pointerId:1,clientX:x*sc,clientY:y*sc});
const pu=(x,y)=>el('game').listeners.pointerup[0]({pointerId:1,clientX:x*sc,clientY:y*sc});
const click=id=>el(id).listeners.click[0]({target:{closest:()=>null}});
console.log('fresh tut flag',X.getG().tut,'go label',el('go').textContent);
click('go');const seen=[];let frames=0,pausedFrames=0;
while(frames<60*400){T+=16.7;frames++;const f=raf;raf=null;f&&f(T);const S=X.getS();if(!S)break;
  if(S.tut&&S.tut.step){pausedFrames++;const st=S.tut.step;if(!seen.includes(st.id))seen.push(st.id);
    if(pausedFrames%30!==0)continue;// "read" for half a second
    let p;
    if(st.act==='drag'){ pd(st.spot.x,st.spot.y); pu(st.dest.x,st.dest.y); continue; }
    if(st.act==='any')p={x:270,y:400};
    else if(st.act==='kick')p={x:st.target.x,y:st.target.y};
    else if(st.act==='card')p={x:X.CARD.x0+st.card*(X.CARD.w+X.CARD.gap)+50,y:X.CARD.y+80};
    else if(st.act==='hero'){const b=X.HB();p={x:b.x+b.w/2,y:b.y+b.h/2}}
    else if(st.act==='mark'){const m=S.marks.find(m=>!m.h.dead);p=m?{x:m.h.x,y:m.h.y}:{x:1,y:1}}
    else if(st.act==='soak'){const s=S.soaks[0];p=s?{x:s.x,y:s.y}:{x:1,y:1}}
    pd(p.x,p.y);pu(p.x,p.y);
  }
  if(el('res').classList.contains('on'))break;
}
const S=X.getS();
console.log('steps seen:',seen.join(' → '));
console.log('result screen:',el('res').classList.contains('on'),'tut flag now',X.getG().tut,'rT',el('rT').textContent);
console.log('tut msg in loot:',/Навчання пройдено/.test(el('rLoot')._html),'reveal cards:',(el('rLoot')._html.match(/item rev/g)||[]).length,'chips:',/class="chips"/.test(el('rLoot')._html));
// hub after tutorial
click('toHub');console.log('go label after:',el('go').textContent,'bestAll hot:',el('bestAll').classList.contains('hot'),'codexBtn:',el('codexBtn').textContent);
// compare + equip best
const G=X.getG();for(let i=0;i<30;i++)G.bag.push(X.genItem(5,'boss'));
const it=G.bag.find(x=>G.eq[x.h][x.slot]);console.log('cmp sample:',X.cmpHtml(it).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,220));
const before=X.ORDER.map(h=>X.loadoutScore(h,G.eq[h]));
click('bestAll');const after=X.ORDER.map(h=>X.loadoutScore(h,G.eq[h]));
require('node:assert/strict').ok(after.every((v,i)=>v>=before[i]),'auto-equip must improve the current build');
console.log('score before',before.map(Math.round),'after',after.map(Math.round),'toast',el('toast').textContent);
const again=X.ORDER.map(h=>X.SLOTS.some(s=>X.bestFor(h,s)!==G.eq[h][s]));console.log('still upgrades after best?',again);
// codex: salvage a legendary with aspect
let leg;do{leg=X.genItem(6,'boss')}while(!(leg.r==='l'&&leg.asp));G.bag.push(leg);
G.mat={ore:200,cry:50,ess:10};
el('party').listeners.click[0]({target:{closest:()=>({dataset:{h:leg.h}})}});
X.showGearInfo(leg.id,'bag');
const salvBtn=el('peekBody')._html.includes('Розібрати й зберегти аспект');
el('shBag').listeners.click[0]({target:{closest:()=>({dataset:{act:'salv',id:leg.id}})}});
console.log('salv-keep btn:',salvBtn,'codex',G.codex,'toast',el('toast').textContent);
// imprint onto a blue/purple item of same hero
let tgt=G.bag.find(x=>x.h===leg.h&&['b','p'].includes(x.r)&&!x.myth);if(!tgt){do{tgt=X.genItem(6,'mob',leg.h)}while(!['b','p'].includes(tgt.r));G.bag.push(tgt)}
el('party').listeners.click[0]({target:{closest:()=>({dataset:{h:leg.h}})}});
X.showGearInfo(tgt.id,'bag');
console.log('imp btn on sheet:',el('peekBody')._html.includes('data-act="imp"'));
el('shBag').listeners.click[0]({target:{closest:()=>({dataset:{act:'imp',id:tgt.id}})}});
console.log('imp screen on:',el('imp').classList.contains('on'),'options:',(el('impList')._html.match(/data-asp=/g)||[]).length);
const oldName=tgt.name;el('impList').listeners.click[0]({target:{closest:()=>({dataset:{asp:leg.asp},disabled:false})}});
console.log('imprinted:',oldName,'→',tgt.name,tgt.r,tgt.asp,'mats',JSON.stringify(G.mat));
click('codexBtn');console.log('codex screen:',el('codex').classList.contains('on'),el('cxCount').textContent,'locked',(el('cxList')._html.match(/asp lock/g)||[]).length);
