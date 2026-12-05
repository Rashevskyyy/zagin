import { drawTemplePixel } from './art/temple-pixel';
import { drawCryptPixel } from './art/crypt-pixel';
import { buildCryptRoute } from './data/crypt-route';
import { STORY, FINALE_REWARD, storyCount, storyAdvance } from './data/campaign';
import { paintTempleWave,paintTempleBubble,paintTempleCue,paintTempleHits } from './art/temple-combat';
import { buildTempleRoute } from './data/temple-route';
import { TRAIL, PERKS, journeyRank, advanceJourney, perkOffer } from './data/mines-journey';
import { buildMinesRoute,MINES_EXPANSION_LEVEL,MINES_EXPANSION_TIME } from './data/mines-route';
import { ULT_CHARGE_SECONDS, PARTY_CARD_HEIGHT, paintCardsBase, paintPartyCard, ultStatus } from './art/hud-cards';
import { battleGrid, crystalFX, crystalGround } from './art/battle-pixels';
import { ULT_VFX } from './art/ultimate-vfx';
import { drawCrystalZone, drawCrystalCall, crystalFracture } from './art/crystal-encounter';
import { drawMinesPixel } from './art/mines-pixel';
// @ts-nocheck
// Game: items, save, camp UI, combat simulation, rendering, input.
import { drawMotes, spellLight } from './art/lighting';
import { paintLedge, paintWings } from './art/arena';
import * as ZC from './art/visuals';
import {campLayout,paintCamp,campAssetsRevision,drawCampFx,drawFlames,drawSmoke} from './art/camp';
import {CLASS_SPECS,SKILL_D,CLASS_IDS,CLS,ROLE_N,ROLE_RANK,SKILLS,ULTS,SPECS,DEF_SPEC,ROLE_POS,HDEF,ORDER,HOFF,ULT_N,SK,EDEF,ROOMS,DUNGEONS,THREAT,ELITE,OBJS,EVENTS,AFX,AFX_SLOTS,AFX_POOL,AFX_TOP,VAULT_T,DAILY,recPow,RAR,RX,RC,SLOTS,SLOT_N,NOUN,TRK,ADJ,GI,AFF,ASP,MYTH,EV_THREAT,EV_OPP} from './data';
import {TALENTS,TAL_LV} from './data/talents';
import {MASTERIES,masteryEligible,masteryFor} from './data/masteries';
import {SND,audioInit,applyVol,tone,noise,arp,LIM,sfx,PROG,musicTick,bindAudio} from './audio';
export function boot(){
const $=id=>document.getElementById(id);
const cv=$('game'),cx=cv.getContext('2d');
const W=540,BF={x:12,y:116,w:516,h:632};let H=960;
const rand=(a,b)=>a+Math.random()*(b-a),ri=n=>Math.floor(Math.random()*n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const adiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FONT='system-ui,sans-serif';
const DISPLAY_FONT='ZaginIron,DungeonSerif,Georgia,serif';
if(document.fonts){document.fonts.load('800 24px DungeonSerif').catch(()=>{});document.fonts.load('700 24px ZaginIron','ZAGIN 0123456789').catch(()=>{})}
const home=h=>{const P=ROLE_POS[h.R],p=P[h.ri]||P[0];return[p[0],BF.y+BF.h-p[1]]};

function rollRarity(L,src){const w={g:src==='mob'?18:50,b:30,p:13+L,l:5+L*0.8,m:0.5+L*0.15};if(src==='boss')w.g=0;if(src==='chest'){w.g=0;w.l*=2;w.m*=2}if(src==='vault'){w.g=0;w.b=0;w.l*=2.5;w.m*=2}
  let tot=0;for(const k in w)tot+=w[k];let x=Math.random()*tot;for(const k in w){x-=w[k];if(x<=0)return k}return 'g'}
// item level is capped (WoW-style): past the cap, power comes from rarity, upgrades, rerolls, aspects and talents
const LOOT_CAP={mob:10,boss:10,chest:11,vault:12};
const keyLimit=L=>Math.min(150,126+3*(L-1)); // compact route baseline
const routeLimit=(L,dun,training=false)=>training?150:keyLimit(L)+(dun==='mines'&&L>=MINES_EXPANSION_LEVEL?MINES_EXPANSION_TIME:0);
const died=h=>['Жриця','Лучниця','Тінь'].includes(h.d.n)?'загинула':'загинув';
const DEATH_PEN=5;
// progressive hints: instructions show the first few times, then only the short name
const fresh=k=>!G.seen||(G.seen[k]||0)<3;
function seen(k){G.seen=G.seen||{};G.seen[k]=(G.seen[k]||0)+1}
const newbie=()=>!G.seen||(G.seen.runs||0)<3;
const IG=()=>S&&S.tut?0.55:1; // ignored mechanics hit softer during the tutorial run // M+ rule: every death costs 5 seconds off the timer
function genItem(L0,src,hero){
  const L=Math.min(L0,LOOT_CAP[src]||10),RL=Math.min(L0,15);
  const cpool=S&&S.heroes?S.heroes.map(o=>o.role):G.party,h=hero||cpool[ri(cpool.length)],r=rollRarity(RL,src);let slot=SLOTS[ri(3)],myth=null,asp=null;
  if(r==='m'){const ms=MYTH.filter(m=>m.h===h||m.h==='all');myth=ms[ri(ms.length)];slot=myth.slot}
  if(r==='l'){const as=ASP.filter(a=>a.h===h||a.h==='all');asp=as[ri(as.length)]}
  const nAff=Math.min(4,{g:1,b:2,p:3,l:3,m:4}[r]+(slot==='trinket'?1:0));
  const pool=AFF.filter(a=>!a.only||a.only.includes(h)).sort(()=>Math.random()-0.5).slice(0,nAff);
  const f=1+(L-1)*0.03;
  const aff=pool.map(a=>{const g=r==='m'||(r==='l'&&Math.random()<0.25);let v=rand(a.a,a.b)*f*(g?1.5:1);v=a.k==='leech'?Math.round(v*10)/10:Math.round(v);return{k:a.k,v,g}});
  const ip=Math.round(100*Math.pow(1.1,L-1)*(1+0.04*RX(r))*rand(0.97,1.03));
  let noun=slot==='trinket'?TRK[ri(TRK.length)]:NOUN[slot][h],name;const nounS=noun[0];
  if(myth)name=myth.n;else if(asp)name=noun[0]+' '+asp.g;else name=ADJ[ri(ADJ.length)][GI[noun[1]]]+' '+noun[0].toLowerCase();
  return{id:'i'+(G.seq++),L,h,slot,r,ip,name,noun:nounS,aff,asp:asp&&asp.id,myth:myth&&myth.id};
}
function starter(h,slot){const nn=NOUN[slot][h];return{id:'i'+(G.seq++),h,slot,r:'w',ip:90,name:['Старий','Стара','Старі'][GI[nn[1]]]+' '+nn[0].toLowerCase(),aff:[]}}
const eip=it=>it.ip*(1+0.05*(it.up||0));
const affVal=(it,a)=>{const v=a.v*(1+0.08*(it.up||0));return a.k==='leech'?Math.round(v*10)/10:Math.round(v)};
const affText=(it,a)=>{const d=AFF.find(x=>x.k===a.k);return d.t.replace('{v}',affVal(it,a))};
const itemL=it=>it.L||Math.max(1,Math.round(Math.log(it.ip/(100*(1+0.04*RX(it.r))))/Math.log(1.1)+1));
const RM={w:0.5,g:0.5,b:1,p:1.5,l:2,m:2.5};
function upCost(it){const r=(it.up||0)+1;if(r>5||it.r==='w')return null;const m=RM[it.r];return{ore:Math.round(10*r*m),cry:r>=3?Math.ceil(2*(r-2)*m):0,ess:r===5?1:0}}
function rrCost(it){return{ore:4,cry:2+(it.rr||0),ess:0}}
function salv(it){return({w:{ore:1},g:{ore:2},b:{ore:4},p:{ore:4,cry:3},l:{ore:4,cry:3,ess:1},m:{cry:3,ess:3}})[it.r]}
const canPay=c=>!!c&&G.mat.ore>=(c.ore||0)&&G.mat.cry>=(c.cry||0)&&G.mat.ess>=(c.ess||0);
function pay(c){G.mat.ore-=c.ore||0;G.mat.cry-=c.cry||0;G.mat.ess-=c.ess||0}
function gain(c){G.mat.ore+=c.ore||0;G.mat.cry+=c.cry||0;G.mat.ess+=c.ess||0}
const costTxt=c=>[c.ore?c.ore+' руди':'',c.cry?c.cry+' крист.':'',c.ess?c.ess+' есенц.':''].filter(Boolean).join(' + ');
// Recommend based on the whole build, including capped stats and duplicate aspects.
const GEAR_W={tank:[.24,.63,0,.07,.06],heal:[.08,.24,.58,.1,0],mdps:[.66,.22,0,.07,.05],rdps:[.72,.17,0,.08,.03]};
function loadoutScore(role,gear){
  const d=SPECS[G.spec[role]],{st}=heroStats(role,gear),weights=GEAR_W[d.R];
  const attack=st.dmgMul*st.aspd*(1+Math.min(1,st.crit)*st.critd)*(1+.4*(st.boss-1))*(1+.25*(st.exec-1));
  const durable=st.hpMul/(1-st.dr)*(1+2*st.leech);
  const metrics=[attack,durable,st.heal*st.aspd,st.ult,d.kick?1/st.kick:1];
  return 100*metrics.reduce((sum,n,i)=>sum+weights[i]*Math.log(Math.max(.01,n)),0)+9*st.asp.size+17*st.myth.size;
}
function itemScore(it){return it?loadoutScore(it.h,{...G.eq[it.h],[it.slot]:it}):0}
function cmpHtml(it,full){
  const eq=G.eq[it.h][it.slot],score=itemScore(it)-loadoutScore(it.h,G.eq[it.h]);
  if(it===eq)return '<span class="cmp">На герої</span>';
  const badge=eq&&score>1?'<span class="cmp pos">Рекомендовано для цього стилю</span>':!eq?'<span class="cmp pos">Заповнює порожній слот</span>':'';
  if(!full)return badge;
  const sp=SPECS[G.spec[it.h]],a=heroStats(it.h).st,b=heroStats(it.h,{...G.eq[it.h],[it.slot]:it}).st;
  const before=coreStats(sp,a),after=coreStats(sp,b),lines=[];
  const delta=(old,next,label,unit='',places=0,less=false)=>{
    const d=Number((next-old).toFixed(places));if(!d)return;
    const good=less?d<0:d>0;
    lines.push([good,label+': '+(d>0?'+':'−')+fmtStat(Math.abs(d),places)+unit]);
  };
  for(let i=0;i<before.length;i++){
    const x=before[i],y=after[i];delta(x.v,y.v,x.n,x.unit?' '+x.unit:'',x.unit?1:0,!!x.unit);
  }
  delta(sp.cd/a.aspd,sp.cd/b.aspd,'Інтервал атак',' с',2,true);
  delta(Math.min(1,a.crit)*100,Math.min(1,b.crit)*100,'Шанс криту',' в.п.',1);
  delta(a.critd*100,b.critd*100,'Шкода криту',' в.п.',1);
  delta(a.dr*100,b.dr*100,'Зменшення шкоди',' в.п.',1);
  if(sp.kick)delta(sp.kcd*a.kick,sp.kcd*b.kick,'Переривання',' с',1,true);
  delta(a.leech*100,b.leech*100,'Вампіризм',' в.п.',1);
  delta(a.boss*100,b.boss*100,'Бонус по босах',' в.п.',1);
  delta(a.exec*100,b.exec*100,'Бонус добивання',' в.п.',1);
  const old=eq?.asp,newAsp=it.asp;const nm=id=>ASP.find(x=>x.id===id)?.g;
  if(old!==newAsp){if(newAsp&&!a.asp.has(newAsp))lines.push([true,'Новий аспект: '+nm(newAsp)]);if(old&&!b.asp.has(old))lines.push([false,'Втрата аспекту: '+nm(old)])}
  if((eq?.myth||null)!==(it.myth||null)){if(it.myth&&!a.myth.has(it.myth))lines.push([true,'Нова міфічна сила']);if(eq?.myth&&!b.myth.has(eq.myth))lines.push([false,'Втрата міфічної сили'])}
  return badge+(lines.length?`<span class="diff">${lines.map(([g,t])=>`<i class="${g?'pos':'neg'}">${g?'▲':'▼'} ${esc(t)}</i>`).join('')}</span>`:'<small class="mt">Без помітних змін у бою</small>');
}
function bestFor(role,slot){const cur=G.eq[role][slot];let best=cur,bs=loadoutScore(role,G.eq[role]);for(const it of G.bag)if(it.h===role&&it.slot===slot){const sc=itemScore(it);if(sc>bs+0.5){best=it;bs=sc}}return best}
function equipBest(role){let n=0;for(const sl of SLOTS){const b=bestFor(role,sl),cur=G.eq[role][sl];if(b&&b!==cur){G.bag=G.bag.filter(x=>x!==b);G.eq[role][sl]=b;if(cur&&cur.r!=='w')G.bag.push(cur);n++}}return n}
const canImprint=it=>['b','p','l'].includes(it.r)&&!it.myth&&ASP.some(a=>(a.h===it.h||a.h==='all')&&G.codex.includes(a.id));
const IMP={ore:15,cry:4,ess:1};
function nounOf(it){if(it.noun)return it.noun;if(it.slot!=='trinket')return NOUN[it.slot][it.h][0];const w=it.name.split(' ');return it.r==='l'?w[0]:w[w.length-1].charAt(0).toUpperCase()+w[w.length-1].slice(1)}
let toastT=0;function toast(t){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2600)}
const matsTxt=()=>`<span class="mq" title="руда"><i class="mi ore"></i><b>${G.mat.ore}</b></span><span class="mq" title="кристали"><i class="mi cry"></i><b>${G.mat.cry}</b></span><span class="mq" title="есенції"><i class="mi ess"></i><b>${G.mat.ess}</b></span>`;
function rerollAffix(it,i){const L=itemL(it),have=new Set(it.aff.map(a=>a.k));const pool=AFF.filter(a=>(!a.only||a.only.includes(it.h))&&!have.has(a.k));if(!pool.length)return;
  const a=pool[ri(pool.length)],g=it.r==='m',f=1+(L-1)*0.03;let v=rand(a.a,a.b)*f*(g?1.5:1);v=a.k==='leech'?Math.round(v*10)/10:Math.round(v);it.aff[i]={k:a.k,v,g};it.rr=(it.rr||0)+1}

/* ================= save ================= */
let G={v:1,maxLvl:1,sel:1,seq:1,eq:{},bag:[],t:0};
function freshSave(){G={v:1,maxLvl:1,sel:1,seq:1,eq:{},bag:[],t:0,mat:{ore:0,cry:0,ess:0},codex:[],opts:{sfx:true,music:true},tut:false};G.spec={...DEF_SPEC};G.party=CLASS_IDS.slice(0,5);for(const h of CLASS_IDS)G.eq[h]={weapon:starter(h,'weapon'),armor:starter(h,'armor'),trinket:null}}
freshSave();
const LS='zagin-alpha-save';
try{const s=JSON.parse(localStorage.getItem(LS)||'null');if(s&&s.v===1&&s.eq)G=s}catch(_){}
function norm(){if(!G.mat)G.mat={ore:0,cry:0,ess:0};if(!G.spec)G.spec={};for(const c of CLASS_IDS){if(SPECS[G.spec[c]]?.cls!==c)G.spec[c]=DEF_SPEC[c];if(!G.eq[c])G.eq[c]={weapon:starter(c,'weapon'),armor:starter(c,'armor'),trinket:null}}if(!G.party||G.party.length!==5)G.party=CLASS_IDS.slice(0,5);if(!G.codex)G.codex=[];if(!G.opts)G.opts={sfx:true,music:true};if(G.tut===undefined)G.tut=G.maxLvl>1||G.bag.length>0;if(!G.dun||!DUNGEONS.some(d=>d.id===G.dun))G.dun='mines';if(!G.best)G.best={};G.story=storyCount(G.story,!!G.best.mines?.L);G.minesJourney=journeyRank(G.minesJourney,!!G.best.mines?.L);if(!G.dev)G.dev={off:0};if(G.tag===undefined)G.tag=''}norm();
/* ================= weekly & daily meta ================= */
const DAY_MS=864e5;
function dayId(){const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY_MS)+((G.dev&&G.dev.off)||0)}
const weekId=()=>Math.floor((dayId()-4)/7); // weeks start on Monday (day 4 = Mon 1970-01-05)
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function weekAfx(w){const r=rng(w*7919+13),pool=AFX_POOL.slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  return AFX_SLOTS.map((lv,i)=>({...AFX.find(a=>a.id===pool[i]),lv})).concat([{...AFX.find(a=>a.id===AFX_TOP[((w%2)+2)%2]),lv:9}])}
const afxFor=L=>weekAfx(weekId()).filter(a=>L>=a.lv);
function newDailies(d){const r=rng(d*104729+7),pool=DAILY.slice(),out=[];let dun=false;
  while(out.length<3&&pool.length){const t=pool.splice(Math.floor(r()*pool.length),1)[0];if(t.k.startsWith('dun:')){if(dun)continue;dun=true}out.push({k:t.k,got:0,claimed:false})}
  return{id:d,tasks:out,bonus:false}}
function rollTime(){const w=weekId(),d=dayId();
  if(!G.wk)G.wk={id:w,runs:[]};
  if(G.wk.id!==w){const runs=G.wk.runs.slice().sort((a,b)=>b.L-a.L);
    if(runs.length){if(G.vault&&!G.vault.claimed&&G.vault.opts.length){const best=G.vault.opts.slice().sort((a,b)=>eip(b)-eip(a))[0];G.bag.push(best)}
      G.vault={wk:G.wk.id,opts:VAULT_T.filter(t=>runs.length>=t).map(t=>genItem(runs[t-1].L,'vault')),claimed:false}}
    G.wk={id:w,runs:[]}}
  if(!G.daily||G.daily.id!==d)G.daily=newDailies(d)}
function dprog(k,n){if(!G.daily||!n)return;for(const t of G.daily.tasks){const def=DAILY.find(x=>x.k===t.k);if(def&&t.k===k&&t.got<def.need)t.got=Math.min(def.need,t.got+n)}}
const dReady=()=>G.daily?G.daily.tasks.filter(t=>!t.claimed&&t.got>=DAILY.find(x=>x.k===t.k).need).length+(G.daily.tasks.every(t=>t.claimed)&&!G.daily.bonus?1:0):0;
const vaultReady=()=>!!(G.vault&&!G.vault.claimed&&G.vault.opts.length);
function dScore(b){return b?b.L*10+(b.timed?15:0):0}
const totalScore=()=>DUNGEONS.reduce((a,d)=>a+dScore(G.best[d.id]),0);
function wkBest(){const r=(G.wk&&G.wk.runs)||[];return r.length?r.slice().sort((a,b)=>b.L-a.L||(b.timed?1:0)-(a.timed?1:0))[0]:null}
let dbRef=null,writing=false,dirty=false,saveTimer=null,dbApi=null,myId=null;
function save(){G.t=Date.now();try{localStorage.setItem(LS,JSON.stringify(G))}catch(_){}dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(flush,900)}
async function flush(){if(!dbRef||writing||!dirty)return;writing=true;dirty=false;try{await dbRef.set(JSON.parse(JSON.stringify(G)))}catch(e){dirty=true}writing=false;if(dirty)saveTimer=setTimeout(flush,1500)}
(async()=>{try{
  if(typeof claude==='undefined'||!claude.use){$('saveNote').textContent='Прогрес зберігається лише в цьому браузері.';return}
  const db=await claude.use('db'),user=await claude.use('user');const uid=user&&await user.id();
  if(!db||!uid){$('saveNote').textContent='Прогрес зберігається лише в цьому браузері.';return}
  dbApi=db;myId=uid;dbRef=db.doc('data/users/'+uid+'/save');
  const timer=setTimeout(()=>{$('saveNote').textContent='Хмарне збереження поки недоступне — граємо з локальним.'},10000);
  const snap=await dbRef.get();clearTimeout(timer);
  if(snap.exists){const d=snap.data();if(d&&d.v===1&&d.eq&&(d.t||0)>(G.t||0)&&mode!=='fight'){G=JSON.parse(JSON.stringify(d));norm();rollTime();renderHub()}}
  $('saveNote').textContent='Прогрес зберігається у твоєму акаунті.';if((G.t||0)>0){dirty=true;flush()}pushBoard();
}catch(e){$('saveNote').textContent='Прогрес зберігається лише в цьому браузері.'}})();

/* ================= stats ================= */
function statsFor(role,eq=G.eq[role]){
  const s={dmg:0,aspd:0,crit:0,critd:0,hp:0,dr:0,heal:0,ult:0,kick:0,boss:0,exec:0,leech:0},asp=new Set(),myth=new Set();
  for(const sl of SLOTS){const it=eq[sl];if(!it)continue;for(const a of it.aff)s[a.k]+=affVal(it,a);if(it.asp)asp.add(it.asp);if(it.myth)myth.add(it.myth)}
  const w=eq.weapon?eip(eq.weapon)/100:0.85,ar=eq.armor?eip(eq.armor)/100:0.85;
  return{dmgMul:w*(1+s.dmg/100),hpMul:ar*(1+s.hp/100)*(asp.has('giant')?1.25:1),aspd:(1+s.aspd/100)*(asp.has('giant')?0.9:1),
    crit:0.05+s.crit/100,critd:0.5+s.critd/100,dr:Math.min(0.6,s.dr/100+(asp.has('stone')?0.2:0)),heal:1+s.heal/100,
    ult:(1+s.ult/100)*(asp.has('core')?2:1),kick:Math.max(0.35,1-s.kick/100)*(asp.has('silence')?0.5:1)*(asp.has('sniper')?0.7:1),
    boss:1+s.boss/100,exec:1+s.exec/100,leech:s.leech/100+(asp.has('vamp')?0.04:0),asp,myth}
}
/* ================= talents ================= */
const talOpen=i=>G.maxLvl>=TAL_LV[i]||(i===0&&!!G.best?.mines);
function talPick(spec){const a=(G.tal&&G.tal[spec])||[];return [0,1,2].map(i=>talOpen(i)&&a[i]!=null&&TALENTS[spec]&&TALENTS[spec][i][a[i]]?TALENTS[spec][i][a[i]]:null).filter(Boolean)}
function talFx(spec){const fx={p0:1,p1:1,cd0:1,cd1:1,ultc:1,ultd:1,dmg:1,hp:1,heal:1,aspd:1,dr:0,crit:0,kick:1},flags=new Set();
  for(const t of talPick(spec)){for(const k in t.fx){if(k==='dr'||k==='crit')fx[k]+=t.fx[k];else fx[k]*=t.fx[k]}if(t.flag)flags.add(t.flag)}return{fx,flags}}
const talFree=role=>TAL_LV.filter((_,i)=>talOpen(i)&&!TALENTS[G.spec[role]][i][G.tal?.[G.spec[role]]?.[i]]).length;
const talentLabel=Object.fromEntries(Object.values(TALENTS).flat(2).filter(t=>t.flag).map(t=>[t.flag,t.n]));
const masteryOptions=spec=>MASTERIES[spec]||[];
const chosenMastery=spec=>masteryFor(spec,G.masteries?.[spec],G.maxLvl,talPick(spec).map(t=>t.id));
const talentById=id=>Object.values(TALENTS).flat(2).find(t=>t.id===id);
function wardFrom(src,t,pct,label){
  if(!t||t.dead)return false;
  const n=Math.round(t.max*pct),gain=Math.max(0,n-t.shield);
  if(!gain)return false;
  t.shield=n;addH(src.role,label,gain,true);
  if(ZV)vxImpact('bubble',t.x,bodyY(t),{b:t});
  return true;
}
const masteryWardValue=h=>(h.masterWard?.until||0)>S.t?h.masterWard.n:0;
function tempMasterWard(src,t,pct,duration,name){
  if(!duration)return wardFrom(src,t,pct,name);
  const old=masteryWardValue(t),v=Math.round(t.max*pct);
  if(old>v)return false;
  if(old===v){if(t.masterWard.until>=S.t+duration)return false;t.masterWard.until=S.t+duration;return true}
  t.masterWard={n:v,until:S.t+duration};addH(src.role,name,v-old,true);
  if(ZV)vxImpact('bubble',t.x,bodyY(t),{b:t});return true;
}
function fireMastery(h,event,target=null,skill=null){
  const node=h?.mastery;if(!node||!S||S.training||S.over||S.phase!=='fight'||h.dead||node.event!==event||(node.skill&&node.skill!==skill))return;
  if((h.masteryNext||0)>S.t||(event==='room'&&h.masteryRoom===S.room))return;
  const f=node.effect,pct=Number(f.amount)||0,other=target&&!target.dead&&!target.role&&targetable(target)&&!target.d.static?target:
    nearest(h,alive(S.enemies).filter(e=>!e.d.static&&targetable(e)));
  let did=false;
  switch(f.kind){
    case 'teamWard':
      for(const o of alive(S.heroes))did=tempMasterWard(h,o,pct,f.duration,node.name)||did;break;
    case 'selfWard':did=tempMasterWard(h,h,pct,f.duration,node.name);break;
    case 'strike':
      if(other){
        for(const e of alive(S.enemies).filter(e=>!e.d.static&&targetable(e)&&dist(e,other)<=107).slice(0,4))
          dealDmg(e,h.d.dmg*h.st.dmgMul*pct,h,{tag:node.name,nocrit:true,quiet:true});
        if(ZV)vxWave(other.x,footY(other),h.d.c,2,96);did=true;
      }
      break;
    case 'recharge':if(h.ult<1){h.ult=Math.min(1,h.ult+pct);did=true}break;
    case 'skillReady':{
      const k=h.sk.findIndex(s=>s.id===f.skill);
      if(k>=0&&h.skT[k]>0){h.skT[k]=0;did=true}break;
    }
    case 'healWeak':{
      const o=weakest(null,true);
      if(o){healHero(h,o,o.max*pct,node.name);did=true}break;
    }
    case 'fray':
      if(other){other.masterFrayUntil=S.t+(f.duration||4);other.masterFrayAbs=pct;did=true}
      break;
  }
  if(!did)return;
  h.masteryNext=S.t+node.cooldown;
  if(event==='room')h.masteryRoom=S.room;
  lg(h.d.n+' · '+node.name,h.d.c);num(h.x,bodyY(h)-18,node.name,'#f1cb92');
}
function setRune(h,e){
  if(!e||!targetable(e)||e.d.static)return false;
  e.rune={owner:h,left:h.tl.has('stampEcho')?2:1,until:S.t+7};
  if(ZV)vxAdd({k:'stars',x:e.x,y:bodyY(e),n:4,R:20,l:.23,c:'#8cf4dc'});
  return true;
}
const activeRune=(e,h=null)=>e?.rune&&e.rune.until>S.t&&!e.rune.owner.dead&&(!h||e.rune.owner===h)?e.rune:null;
function runeBurst(h,e,amount,tag){
  if(!e||!targetable(e)||e.d.static)return false;
  if(ZV){vxImpact('zap',e.x,bodyY(e));vxWave(e.x,footY(e),'#87ead4',1,59)}
  dealDmg(e,amount,h,{tag,noRune:true});return true;
}
function runeLink(a,b){if(ZV)vxAdd({k:'beam',x1:a.x,y1:bodyY(a),x2:b.x,y2:bodyY(b),l:.24})}
function procTalent(h,flag,at=h){const name=(h.tn&&h.tn[flag])||talentLabel[flag];if(!name)return;lg(h.d.n+' · '+name,h.d.c);
  if(S.t>=(h.nextTalentCue||0)){h.nextTalentCue=S.t+1;num(at.x,at.y-at.r-18,name,h.d.c);if(ZV)vxAdd({k:'stars',x:at.x,y:bodyY(at),n:5,R:16,l:.29,c:h.d.c})}}
function talentWard(src,t,pct,flag){if(!t||t.dead)return false;const v=Math.round(t.max*pct);if(t.shield>=v)return false;
  addH(src.role,src.tn[flag],v-t.shield,true);t.shield=v;procTalent(src,flag,t);if(ZV)vxImpact('bubble',t.x,bodyY(t),{b:t});return true}
const weakest=(exclude=null,injured=false)=>alive(S.heroes).filter(h=>h!==exclude&&(!injured||h.hp<h.max)).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
const nearbyFoe=(e,r=125)=>nearest(e,S.enemies.filter(o=>o!==e&&!o.d.static&&targetable(o)&&dist(o,e)<r));
const resetSkills=h=>{h.skT[0]=0;h.skT[1]=0};
let SP=1;
const heroPow=role=>Math.round(SLOTS.reduce((a,sl)=>a+(G.eq[role][sl]?eip(G.eq[role][sl]):85),0)/3);
const partyPow=()=>Math.round(G.party.reduce((a,h)=>a+heroPow(h),0)/G.party.length);

/* ================= camp UI ================= */
let curHero='tank';
const heroUnlocked=r=>r!=='rune'||!!G.best?.mines?.L||G.maxLvl>=2;
const SCREENS=['camp','hub','heroes','forge','tasks','vault','board','opts','sheet','res','codex','imp','journey','story'];let panel='camp';
function show(id){for(const s of SCREENS)$(s).classList.toggle('on',s===id);campOn=id==='camp';if(campOn)campResize()}
function openPanel(id){panel=id;sfx('click');renderHub();if(id==='board')loadBoard()}
function upgradeFor(role){return SLOTS.some(sl=>bestFor(role,sl)!==G.eq[role][sl])}
function renderHub(){
  G.spec=G.spec||{};for(const r of CLASS_IDS)if(SPECS[G.spec[r]]?.cls!==r)G.spec[r]=DEF_SPEC[r];
  G.sel=clamp(G.sel,1,G.maxLvl);const L=G.sel;
  renderDuns();
  rollTime();
  $('power').textContent='Сила '+partyPow();$('power2').textContent='Сила загону '+partyPow();$('lvN').textContent=L;$('lvM').disabled=L<=1;$('lvP').disabled=L>=G.maxLvl;
  const af=afxFor(L);
  {const pw=partyPow(),rp=recPow(L);$('lvInfo').innerHTML=`<span class="kv">⏱ ${mmss(routeLimit(L,G.dun,!G.tut))}</span>${G.dun==='mines'&&G.tut&&L>=MINES_EXPANSION_LEVEL?'<span class="kv">7 кімнат</span>':''}<span class="kv${pw<rp?' low':''}">сила ${pw} / ${rp}</span>`+af.map(a=>`<button class="afx" type="button" data-afx="${a.id}" style="color:${a.c}">${a.n}</button>`).join('')}
  $('party').innerHTML=CLASS_IDS.map(r=>{const d=CLS[r];return`<button class="hero" type="button" data-h="${r}">${ZV?`<img class="pt" alt="" src="${ptFor(r,Math.round(42*Math.min(3,devicePixelRatio||1)))}">`:`<span class="chip" style="background:${d.c}">${d.l}</span>`}<span class="hn"><b>${d.n} <em class="rl r-${SPECS[G.spec[r]].R}">${ROLE_N[SPECS[G.spec[r]].R]}</em></b><small>${!heroUnlocked(r)?'<span class="bench">Після Копалень</span>':SPECS[G.spec[r]].n+' · '+heroPow(r)+(G.party.includes(r)?'':' · <span class="bench">у запасі</span>')}</small></span>${talFree(r)?`<span class="tf" title="Вільні таланти">${talFree(r)}</span>`:''}${upgradeFor(r)?'<span class="up" title="Є краща річ у сумці">▲</span>':''}<span class="slots">${SLOTS.map(sl=>{const it=G.eq[r][sl],ic=iconFor(it,64);return`<i style="background-color:${it?RC(it.r):'#2b2442'}${ic?`;background-image:url(${ic})`:''}"></i>`}).join('')}</span></button>`}).join('');
  {const iss=partyIssue();$('comp').innerHTML=iss?`<span class="warn">⚠ ${iss}</span>`:'';$('go').classList.toggle('dim',!!iss&&G.tut)}
  $('bagInfo').textContent='Сумка: '+G.bag.length+' / 80';$('mats').innerHTML=matsTxt();
  const any=CLASS_IDS.some(upgradeFor);$('bestAll').classList.toggle('hot',any);$('bestAll').classList.toggle('pri',any);$('bestAll').disabled=!any;
  $('go').textContent=G.tut?'В данж':'Почати навчальний забіг';$('tutBtn').hidden=!G.tut;
  $('sfxBtn').textContent='Звук: '+(G.opts.sfx?'увімк.':'вимк.');$('musBtn').textContent='Музика: '+(G.opts.music?'увімк.':'вимк.');$('meterBtn').textContent='Лічильник шкоди: '+(G.opts.meter?'увімк.':'вимк.');
  renderForge();renderTasks();renderVault();renderBoardHead();renderCamp();renderStory();
  show(panel);
}
/* ---------- camp panels ---------- */
function renderStory(){
  const n=storyCount(G.story),next=STORY[n],done=!next;
  $('storyOpen').textContent=done?'Кампанію завершено · 3/3':'Кампанія · '+n+'/3'+(n?' · '+next.n:'');
  $('storySummary').textContent=done?'Брама знову світиться. Тепер випробуй загін на вищих ключах і збери інший білд.':'Збери три печатки. Наступний розділ відкриється після перемоги над босом.';
  $('storyStages').innerHTML=STORY.map((a,i)=>'<article class="story-stage" data-state="'+(i<n?'done':i===n?'active':'locked')+'"><small>'+a.tag+(i<n?' · ПРОЙДЕНО':i===n?' · КЛЮЧ '+a.level:' · ЗАЧИНЕНО')+'</small><b>'+a.n+'</b>'+(i===n?'<p>'+a.copy+'</p>':'')+'</article>').join('');
  $('storyGo').textContent=done?'До брами ключів':!G.tut?'Почати навчальний забіг':next.task;
}
$('storyOpen').addEventListener('click',()=>openPanel('story'));
$('rStoryNext').addEventListener('click',()=>openPanel(storyCount(G.story)>=STORY.length?'hub':'story'));
$('storyGo').addEventListener('click',()=>{
  const next=STORY[storyCount(G.story)];if(!next){openPanel('hub');return}
  if(!G.tut){start(1);return}
  const iss=partyIssue();if(iss){toast(iss);sfx('warn');return}
  G.dun=next.id;save();start(next.level);
});
function renderForge(){$('fgMats').innerHTML=matsTxt();$('fgCodex').textContent='Відкрито '+G.codex.length+' з '+ASP.length;
  const weak=G.bag.filter(isWeak);$('fgBag').textContent=weak.length?weak.length+' слабких речей у сумці':'Слабких речей немає';$('clean2').disabled=!weak.length}
const isWeak=it=>{const eq=G.eq[it.h][it.slot];return RX(it.r)<=2&&!it.up&&eq&&eip(it)<=eip(eq)};
function cleanBag(){const got={ore:0,cry:0,ess:0};let n=0;G.bag=G.bag.filter(it=>{if(isWeak(it)){const c=salv(it);for(const k in c)got[k]+=c[k];n++;return false}return true});gain(got);dprog('salv',n);save();if(n)sfx('salv');toast(n?`Розібрано ${n}: +${costTxt(got)}`:'Слабких речей немає');renderHub()}
const untilTxt=ms=>{const h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);return h>=24?Math.floor(h/24)+' д '+(h%24)+' год':h+' год '+m+' хв'};
function msToDay(off){const d=new Date(),n=new Date(d.getFullYear(),d.getMonth(),d.getDate()+off);return n-d}
function renderTasks(){if(!G.daily)return;$('tkTime').textContent='Нові завдання через '+untilTxt(msToDay(1));
  $('tkList').innerHTML=G.daily.tasks.map((t,i)=>{const d=DAILY.find(x=>x.k===t.k),ok=t.got>=d.need;return`<div class="task${t.claimed?' claimed':ok?' done':''}"><div class="tx"><b>${esc(d.n)}</b><small>${t.got} / ${d.need} · ${costTxt(d.rw)}</small><div class="pb"><i style="width:${Math.round(t.got/d.need*100)}%"></i></div></div>${t.claimed?'<span class="rec">✓</span>':`<button class="sm${ok?' pri':''}" type="button" data-tk="${i}"${ok?'':' disabled'}>Забрати</button>`}</div>`}).join('')
   +(()=>{const all=G.daily.tasks.every(t=>t.claimed);return`<div class="task${G.daily.bonus?' claimed':all?' done':''}"><div class="tx"><b>Скриня дня</b><small>Усі три завдання → річ рівня ${Math.max(1,G.maxLvl-1)} + есенція</small></div>${G.daily.bonus?'<span class="rec">✓</span>':`<button class="sm${all?' pri':''}" type="button" data-tk="bonus"${all?'':' disabled'}>Відкрити</button>`}</div>`})()}
$('tkList').addEventListener('click',e=>{const b=e.target.closest('[data-tk]');if(!b||b.disabled)return;const k=b.dataset.tk;
  if(k==='bonus'){if(G.daily.bonus||!G.daily.tasks.every(t=>t.claimed))return;G.daily.bonus=true;const it=genItem(Math.max(1,G.maxLvl-1),'chest');G.bag.push(it);gain({ess:1});sfx('loot_'+it.r);toast('Скриня дня: '+it.name+' · +1 есенція')}
  else{const t=G.daily.tasks[+k],d=DAILY.find(x=>x.k===t.k);if(t.claimed||t.got<d.need)return;t.claimed=true;gain(d.rw);sfx('upgrade');toast('+'+costTxt(d.rw))}
  save();renderHub()});
function renderVault(){const runs=(G.wk&&G.wk.runs||[]).slice().sort((a,b)=>b.L-a.L);
  $('vtTime').textContent='Тижневе скидання через '+untilTxt(msToDay(((8-new Date(Date.UTC(1970,0,1+dayId())).getUTCDay())%7)||7));
  $('vtSlots').innerHTML=VAULT_T.map((t,i)=>{const on=runs.length>=t;return`<div class="vslot${on?' on':''}"><b>${on?runs[t-1].L:'—'}</b><div><div>${on?'Річ рівня '+runs[t-1].L:'Ще '+(t-runs.length)+' '+((t-runs.length)===1?'данж':(t-runs.length)<5?'данжі':'данжів')}</div></div></div>`}).join('');
  const v=G.vault;
  $('vtClaim').innerHTML=v&&!v.claimed&&v.opts.length?`<div class="dcard"><b>Нагорода минулого тижня — обери одну річ</b><div class="loot">${v.opts.map((it,i)=>itemCard(it,'view','')+`<button class="sm pri" type="button" data-vt="${i}">Взяти: ${esc(it.name)}</button>`).join('')}</div></div>`:v&&v.claimed?'<p>Нагороду минулого тижня вже забрано.</p>':''}
$('vtClaim').addEventListener('click',e=>{const b=e.target.closest('[data-vt]');if(!b)return;const v=G.vault;if(!v||v.claimed)return;const it=v.opts[+b.dataset.vt];if(!it)return;v.claimed=true;G.bag.push(it);sfx('loot_'+it.r);toast('Зі скарбниці: '+it.name);save();renderHub()});
/* ---------- leaderboard ---------- */
let boardRows=null,boardTab='all',boardW=false,boardLast='';
function myBoardDoc(){const wb=wkBest(),best={};for(const d of DUNGEONS){const b=G.best[d.id];best[d.id]=b?{L:b.L,timed:!!b.timed}:null}
  return{tag:String(G.tag||'').slice(0,18),score:totalScore(),best,wk:weekId(),wkL:wb?wb.L:0,wkT:!!(wb&&wb.timed),pow:partyPow(),party:G.party.slice()}}
async function pushBoard(){if(!dbApi||!myId||boardW)return;const doc=myBoardDoc(),key=JSON.stringify(doc);if(key===boardLast)return;boardW=true;
  try{await dbApi.doc('board/'+myId).set({...doc,t:Date.now()});boardLast=key;if(boardRows){const i=boardRows.findIndex(r=>r.id===myId);const row={id:myId,...doc};if(i>=0)boardRows[i]=row;else boardRows.push(row)}}catch(e){}boardW=false}
function renderBoardHead(){$('bdScore').textContent='Рейтинг '+totalScore();if(document.activeElement!==$('tagIn'))$('tagIn').value=G.tag||'';$('bdAll').classList.toggle('pri',boardTab==='all');$('bdWeek').classList.toggle('pri',boardTab==='week')}
function rowHtml(r,i,me,wk){const tag=String(r.tag||'').trim()||'Загін без назви',party=Array.isArray(r.party)?r.party.filter(c=>CLS[c]):[];
  const sub=wk?'ключ '+(Number(r.wkL)||0)+(r.wkT?' вчасно':''):DUNGEONS.map(d=>{const b=r.best&&r.best[d.id];return b?esc(d.n.split(' ')[0])+' '+(Number(b.L)||0)+(b.timed?'✓':''):null}).filter(Boolean).join(' · ')||'ще без забігів';
  return`<div class="brow${me?' me':''}"><span class="rk">${i+1}</span><span class="nm"><b>${esc(tag)}${me?' (ти)':''}</b><small>${party.map(c=>`<i class="dot" style="background:${CLS[c].c}"></i>`).join('')} ${sub}</small></span><span class="sc">${wk?(Number(r.wkL)||0):(Number(r.score)||0)}</span></div>`}
function renderBoard(){renderBoardHead();const wk=boardTab==='week',mine={id:myId||'me',...myBoardDoc()};
  let rows=(boardRows||[]).filter(r=>r.id!==mine.id).concat([mine]);
  if(wk)rows=rows.filter(r=>r.wk===weekId()&&(Number(r.wkL)||0)>0||r.id===mine.id).sort((a,b)=>(Number(b.wkL)||0)-(Number(a.wkL)||0)||(b.wkT?1:0)-(a.wkT?1:0));
  else rows=rows.sort((a,b)=>(Number(b.score)||0)-(Number(a.score)||0));
  $('bdList').innerHTML=rows.slice(0,100).map((r,i)=>rowHtml(r,i,r.id===mine.id,wk)).join('');
  $('bdNote').textContent=!dbApi?'Спільний рейтинг працює, коли гра відкрита в Claude під акаунтом. Зараз видно лише тебе.':boardRows===null?'Завантажую рейтинг…':rows.length<=1?'Поки в рейтингу лише твій загін. Поділись грою — і тут з\'являться інші.':'Рейтинг = сума найкращих результатів у кожному данжі: рівень × 10, +15 якщо вчасно.'}
async function loadBoard(){renderBoard();if(!dbApi)return;const tm=setTimeout(()=>{if(boardRows===null){$('bdNote').textContent='Рейтинг поки не відповідає — спробуй пізніше.'}},10000);
  try{const qs=await dbApi.collection('board').orderBy('score','desc').limit(100).get();clearTimeout(tm);boardRows=qs.docs.map(d=>({id:d.id,...(d.data()||{})}));pushBoard();renderBoard()}catch(e){clearTimeout(tm);boardRows=boardRows||[];$('bdNote').textContent='Не вдалося завантажити рейтинг.'}}
$('bdAll').addEventListener('click',()=>{boardTab='all';renderBoard()});$('bdWeek').addEventListener('click',()=>{boardTab='week';renderBoard()});
$('tagSave').addEventListener('click',()=>{const v=$('tagIn').value.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,18);G.tag=v;save();sfx('click');toast(v?'Загін тепер зветься «'+v+'»':'Назву прибрано');pushBoard();renderBoard()});
/* ---------- camp scene ---------- */
const SPOTS=[
  ['gate','hub','Данжі','Брама данжів','M2 14V6h1V4h2V2h6v2h2v2h1v8h-3V6H5v8z'],
  ['heroes','heroes','Загін','Намети героїв','M2 13h2v-3h2V7h1V4h2v3h1v3h2v3h2v1H9v-3H7v3H2z'],
  ['forge','forge','Кузня','Кузня','M2 4h12v3h-3v2H9v2h3v3H4v-3h3V9H5V7H2z'],
  ['board','tasks','Завдання','Дошка завдань','M4 13V2h8v3h2v9H4zm2-8v2h5V5zm0 4v2h5V9z'],
  ['vault','vault','Скарби','Скарбниця','M2 5h1V3h10v2h1v8H2zm1 2v2h4v2h2V9h4V7z'],
  ['obelisk','board','Рекорди','Обеліск слави','M3 14v-2h2V5l3-4 3 4v7h2v2zm4-8v3h2V6z'],
];
let campOn=true,campL=null,campBg=null,campKey='',campSc=1,campOx=0,campHeroes=[],campT=0,campSparks=[],campSmoke=[],campHK='';
const ccv=$('campCv'),ccx=ccv.getContext('2d');
const renderDensity=(w,h)=>Math.max(1,Math.min(3,devicePixelRatio||1,Math.sqrt(6500000/(w*h))));
function campResize(){if(!ccv)return;const w=innerWidth,h=innerHeight,d=renderDensity(w,h);
  const tb=$('camp').querySelector?.('.ctop'),bb=$('camp').querySelector?.('.cbot');
  const topPx=tb?.offsetHeight||84, bottomPx=bb?.offsetHeight||170;
  campSc=Math.min(w/540,Math.max(150,h-topPx-bottomPx-16)/540);campOx=(w-540*campSc)/2;
  const LH=h/campSc;
  if(ccv.width!==Math.round(w*d)||ccv.height!==Math.round(h*d)){ccv.width=Math.round(w*d);ccv.height=Math.round(h*d)}
  campL=campLayout(LH,topPx/campSc+3,(h-bottomPx)/campSc+7)}
function refreshCampNav(){
  const badge={board:dReady(),vault:vaultReady()?'!':0,heroes:G.party.reduce((a,r)=>a+talFree(r),0)||(CLASS_IDS.some(upgradeFor)?'▲':0),gate:0,forge:G.bag.filter(isWeak).length>=10?1:0,obelisk:0};
  const key=JSON.stringify(badge);
  if($('spots').dataset?.key===key)return;
  if($('spots').dataset)$('spots').dataset.key=key;
  $('spots').innerHTML=SPOTS.map(([k,id,n,full])=>`<button class="spot${badge[k]?' hot':''}" type="button" data-p="${id}" title="${full}"${badge[k]?` aria-label="${full} (є оновлення)"`:''}><i class="zpl-spot" data-icon="${k}" aria-hidden="true"></i><span>${n}</span>${badge[k]?'<i class="bd" aria-hidden="true"></i>':''}</button>`).join('');
}
const JOURNEY_LAMP='<span class="goal-lamp" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M6 1h4v2h2v3h1v7h-2v2H5v-2H3V6h1V3h2zm1 2v2h2V3zM6 7v5h4V7z" fill-rule="evenodd"/></svg></span>';
const BOON_SHAPES={
  watch:'M8 1l6 3v6l-6 5-6-5V4zm1 3H7v5h2zm0 6H7v2h2z',
  breath:'M7 1h2v5h5v2H9v6H7V8H2V6h5z',
  reserve:'M7 1h4L9 6h4l-7 9 1-6H3z',
  shell:'M3 4l5-3 5 3v7l-5 4-5-4zm3 1v5l2 2 2-2V5L8 4z',
  echo:'M2 5l5-4 5 4H9v2h4v5l-4 3-4-3h3v-2H4V5z',
  climax:'M8 1l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z',
};
function getJourneyRank(){return journeyRank(G.minesJourney,!!G.best?.mines?.L)}
function renderJourney(){
  const rank=getJourneyRank(),next=TRAIL[rank];
  const camp=$('campGoal');
  const label=next?next.title:'Варта Копалень';
  const sub=next?['Пройди Копальні','Зламай частину боса · ключ 3+','Пройди ключ 5+ вчасно з двома підсиленнями'][rank]:'Світло Брами відновлено';
  camp.innerHTML=JOURNEY_LAMP+`<span class="goal-copy"><b>Світло Брами · ${rank}/3</b><small>${sub}</small></span><span class="goal-lights" aria-hidden="true">${TRAIL.map((_,i)=>`<i class="${i<rank?'lit':''}"></i>`).join('')}</span>`;
  camp.setAttribute?.('aria-label',`Світло Брами, ${rank} з 3. ${label}. ${sub}. Відкрити шлях.`);
  $('journeySteps').innerHTML=TRAIL.map((stage,i)=>`<article class="journey-row ${i<rank?'done':i===rank?'current':''}"><small>${i<rank?'ЗАПАЛЕНО':i===rank?'НАСТУПНА МЕТА':'ПОПЕРЕДУ'} · ${i+1}/3</small><b>${stage.title}</b><p>${stage.goal}</p><em>${stage.reward}</em></article>`).join('');
}
function hasBoon(id){return !!S?.boons?.includes(id)}
function offerBoon(){
  if(!S||S.dun!=='mines'||S.training||S.over||!S.boons)return false;
  const options=perkOffer(S.room,S.journeyStart,S.heroLeft);
  if(!options.length||S.chosenRooms.includes(S.room))return false;
  S.pendingBoon=options;S.phase='draft';drag=null;
  $('draftStep').textContent=S.room===0?'БІЛЯ ПЕРШОГО ЛІХТАРЯ · 1/2':'ПЕРЕД ГЛИБИНАМИ · 2/2';
  $('draftOptions').innerHTML=options.map((id,i)=>{
    const p=PERKS[id];
    return `<button type="button" class="boon" data-boon="${id}"><i aria-hidden="true"><svg viewBox="0 0 16 16"><path fill-rule="evenodd" d="${BOON_SHAPES[p.symbol]}"/></svg></i><span><b>${p.name}</b><small>${p.text}</small></span><span class="boon-k" aria-hidden="true">${i+1}</span></button>`;
  }).join('');
  $('draftOverlay').hidden=false;
  $('draftOptions').querySelector?.('button')?.focus?.({preventScroll:true});
  sfx('room');return true;
}
function pickBoon(id){
  if(!S?.pendingBoon?.includes(id))return false;
  S.pendingBoon=null;S.chosenRooms.push(S.room);S.boons.push(id);S.phase='clear';S.pt=.75;
  $('draftOverlay').hidden=true;
  if(id==='reserve')for(const h of alive(S.heroes))h.ult=Math.min(1,h.ult+.28);
  lg('Тактика: '+PERKS[id].name,'#e9bf7c');say(PERKS[id].name,'#e9bf7c');sfx('heroism');
  return true;
}
$('campGoal').addEventListener('click',()=>openPanel('journey'));
$('draftOptions').addEventListener('click',e=>{const b=e.target.closest('[data-boon]');if(b)pickBoon(b.dataset.boon)});

function renderCamp(){if(!$('camp'))return;$('mats').innerHTML=matsTxt();
  const d=DUNGEONS.find(x=>x.id===G.dun)||DUNGEONS[0];
  $('goQuick').textContent=G.tut?d.n+' · '+G.sel:'Почати навчальний забіг';
  $('gateBtn').hidden=!G.tut;

  refreshCampNav();renderJourney();campResize()}
function campHeroList(){const key=G.party.map(r=>r+tierOf((G.eq[r]||{}).armor)+tierOf((G.eq[r]||{}).weapon)+G.spec[r]).join('|')+'/'+(campL?campL.k.toFixed(2):1);if(key===campHK||!ZV)return;campHK=key;
  campHeroes=G.party.map((r,i)=>{const q=G.eq[r]||{},v=ZV.hero(r,tierOf(q.armor),tierOf(q.weapon),0.39*(campL?campL.k:1),(SPECS[G.spec[r]]||{}).wv||null);if(v.st)v.st.setAnimation(0,'idle',true).trackTime=Math.random()*2;else v.t=Math.random()*2;return{r,v,i}})}
function drawCamp(dt){if(!campOn||!campL||!ZV)return;campT+=dt;const L=campL,d=renderDensity(innerWidth,innerHeight),dun=DUNGEONS.find(x=>x.id===G.dun)||DUNGEONS[0];
  const key=[L.H.toFixed(2),L.gate.y.toFixed(2),L.tents.y.toFixed(2),campSc.toFixed(3),innerWidth,d,getJourneyRank(),campAssetsRevision()].join('/')+'/'+(G.tut?dun.c:'#5fe0e0');if(key!==campKey){campKey=key;campBg=paintCamp(L,campSc*d,G.tut?dun.c:'#5fe0e0',innerWidth/campSc,getJourneyRank())}
  campHeroList();
  ccx.setTransform(1,0,0,1,0,0);ccx.drawImage(campBg,0,0);ccx.setTransform(campSc*d,0,0,campSc*d,campOx*d,0);ZV.pxUnit(campSc*d);
  const hx=(dun.c.match(/\w\w/g)||['5f','e0','e0']).map(h=>parseInt(h,16)).join(',');
  drawCampFx(ccx,L,campT,{portal:G.tut?hx:'95,224,224',vault:vaultReady()});
  // sparks and chimney smoke
  if(Math.random()<dt*14)campSparks.push({x:L.fire.x+rand(-14,14),y:L.fire.y-30*L.k,vx:rand(-12,12),vy:rand(-90,-50),t:0,l:rand(0.6,1.2)});
  if(Math.random()<dt*2.2)campSmoke.push({x:L.forge.x+46*L.k,y:L.forge.y-176*L.k,r:rand(6,10),t:0,l:rand(2.5,3.5)});
  for(const p of campSparks){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}campSparks=campSparks.filter(p=>p.t<p.l);
  for(const p of campSmoke){p.t+=dt;p.y-=18*dt;p.x+=6*dt;p.r+=5*dt}campSmoke=campSmoke.filter(p=>p.t<p.l);
  drawSmoke(ccx,L,campSmoke);
  const seats=L.seats,order=campHeroes.map((h,i)=>({h,s:seats[i%seats.length]})).sort((a,b)=>a.s.y-b.s.y);let flames=false;
  for(const o of order){if(!flames&&o.s.y>L.fire.y-6){drawFlames(ccx,L,campT,campSparks);flames=true}
    const h=o.h;ZV.tick(h.v,dt);
    ccx.fillStyle='rgba(0,0,0,.28)';ccx.fillRect(o.s.x-23*L.k,o.s.y,46*L.k,6*L.k);ccx.fillRect(o.s.x-16*L.k,o.s.y+6*L.k,32*L.k,3*L.k);
    ZV.draw(ccx,h.v,o.s.x,o.s.y,o.s.x<L.fire.x?1:-1)}
  if(!flames)drawFlames(ccx,L,campT,campSparks)}
ccv.addEventListener('pointerdown',e=>{if(!campL)return;const x=(e.clientX-campOx)/campSc,y=e.clientY/campSc,L=campL;
  const hit=campHeroes.map((h,i)=>({h,s:L.seats[i%L.seats.length]})).find(o=>Math.abs(x-o.s.x)<30*L.k&&y<o.s.y+6&&y>o.s.y-o.h.v.top-6);if(hit){curHero=hit.h.r;shPage='talents';shTier=0;gearTab='eq';gearPage=0;$('sheet').scrollTop=0;sfx('click');renderSheet();return}
  const B=[['gate','hub'],['forge','forge'],['board','tasks'],['vault','vault'],['obelisk','board'],['tents','heroes']].find(([k])=>{const b=L[k];return x>b.x-b.w/2&&x<b.x+b.w/2&&y>b.y-b.h&&y<b.y+10});if(B)openPanel(B[1])});
$('spots').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)openPanel(b.dataset.p)});
for(const b of (document.querySelectorAll?Array.from(document.querySelectorAll('[data-back]')):[]))b.addEventListener('click',()=>{panel='camp';sfx('click');renderHub()});
$('optBtn').addEventListener('click',()=>openPanel('opts'));$('gateBtn').addEventListener('click',()=>openPanel('hub'));
$('goQuick').addEventListener('click',()=>$('go').click());
$('clean2').addEventListener('click',cleanBag);
$('devDay').addEventListener('click',()=>{G.dev.off=(G.dev.off||0)+1;save();renderHub();toast('Календар гри: +1 день')});
$('devWeek').addEventListener('click',()=>{G.dev.off=(G.dev.off||0)+7;save();renderHub();toast('Календар гри: +1 тиждень')});
$('devReset').addEventListener('click',()=>{G.dev.off=0;save();renderHub();toast('Календар гри: справжня дата')});
const dunArt={};
function dunBg(id){if(!ZV)return'';if(dunArt[id])return dunArt[id];try{
  const area={x:0,y:0,w:W,h:1000};
  let c;
  c=document.createElement('canvas');c.width=Math.ceil(W*.25);c.height=250;
  const g=c.getContext('2d');g.scale(.25,.25);
  if(id==='mines')drawMinesPixel(g,W,1000,area,true,4);
  else if(id==='temple')drawTemplePixel(g,W,1000,area,4);
  else drawCryptPixel(g,W,1000,area,true,4);
  dunArt[id]=c.toDataURL('image/jpeg',.84);
}catch(_){dunArt[id]=''}return dunArt[id]}
function renderDuns(){const d0=DUNGEONS.find(d=>d.id===G.dun)||DUNGEONS[0];
  $('duns').innerHTML=DUNGEONS.map(d=>{const b=G.best[d.id],lock=!G.tut&&d.id!=='mines',on=(G.tut?d.id===G.dun:d.id==='mines'),bg=dunBg(d.id);
    return`<button class="dun" type="button" role="radio" aria-checked="${on}" data-d="${d.id}" style="--dc:${d.c};${bg?`background-image:url(${bg})`:''}"${lock?' disabled':''}><i></i><b>${d.n}</b><small>${EDEF[d.boss].n}</small>${lock?'<span class="rec">після навчання</span>':b?'<span class="rec">★ '+b.L+(b.timed?' ✓':'')+'</span>':''}</button>`}).join('');
  $('dunTip').textContent=(G.tut?d0:DUNGEONS[0]).tip}
$('duns').addEventListener('click',e=>{const b=e.target.closest('.dun');if(!b||b.disabled)return;G.dun=b.dataset.d;sfx('click');save();renderHub()});
$('lvM').addEventListener('click',()=>{G.sel--;save();renderHub()});
$('lvP').addEventListener('click',()=>{G.sel++;save();renderHub()});
$('lvInfo').addEventListener('click',e=>{const b=e.target.closest('[data-afx]');if(!b)return;const a=AFX.find(x=>x.id===b.dataset.afx);if(a)toast(a.n+': '+a.d)});
$('party').addEventListener('click',e=>{const b=e.target.closest('.hero');if(b){curHero=b.dataset.h;shPage='talents';shTier=0;gearTab='eq';gearPage=0;$('sheet').scrollTop=0;renderSheet()}});
$('clean').addEventListener('click',cleanBag);
$('back').addEventListener('click',()=>openPanel('heroes'));
const trkNoun=it=>it.noun||(TRK.find(([n])=>String(it.name).includes(n))||['Оберіг'])[0];
function iconFor(it,size){if(!ZV||!it)return'';try{return ZV.itemIcon(it.slot,it.h==='rune'?'seer':it.h,tierOf(it),it.slot==='trinket'?trkNoun(it):null,(SPECS[G.spec[it.h]]||{}).wv||null,size||112)}catch(_){return''}}
function itemCard(it,mode,cls,delay){
  const R=RAR[RX(it.r)],ei=Math.round(eip(it)),base=it.slot==='weapon'?`Шкода зброї ×${fmtStat(eip(it)/100,2)}`:it.slot==='armor'?`Запас здоров’я ×${fmtStat(eip(it)/100,2)}`:'';
  const cmp=mode==='bag'||mode==='view'?cmpHtml(it,mode==='bag'):'';
  const as=it.asp?ASP.find(a=>a.id===it.asp):null,my=it.myth?MYTH.find(m=>m.id===it.myth):null,act=mode==='bag'||mode==='eq';
  const rc=rrCost(it),uc=upCost(it);
  const affs=it.aff.map((a,i)=>`<span class="afr"><span class="af${a.g?' gr':''}">${a.g?'★ ':''}${esc(affText(it,a))}</span>${act?`<button class="rr" type="button" data-act="rr" data-id="${it.id}" data-i="${i}" aria-label="Перекувати: ${costTxt(rc)}"${canPay(rc)?'':' disabled'}>↻</button>`:''}</span>`).join('');
  let btns='';if(act){if(mode==='bag')btns+=`<button class="sm pri" type="button" data-act="eq" data-id="${it.id}">Вдягнути</button>`;
    if(uc)btns+=`<button class="sm" type="button" data-act="up" data-id="${it.id}"${canPay(uc)?'':' disabled'}>Покращити до +${(it.up||0)+1}: ${costTxt(uc)}</button>`;
    if(canImprint(it))btns+=`<button class="sm" type="button" data-act="imp" data-id="${it.id}">Накласти аспект</button>`;
    if(mode==='bag')btns+=`<button class="sm" type="button" data-act="salv" data-id="${it.id}">${it.asp&&!G.codex.includes(it.asp)?'Розібрати й зберегти аспект':'Розібрати: +'+costTxt(salv(it))}</button>`}
  const ic=iconFor(it);
  return`<div class="item${cls?' '+cls:''}${ic?' hasic':''}" style="--rc:${R.c}${delay!=null?';animation-delay:'+delay+'ms':''}">${ic?`<img class="iic" src="${ic}" alt="">`:''}<span class="nm">${esc(it.name)}${it.up?' +'+it.up:''}</span><span class="mt">${SLOT_N[it.slot]}${mode==='view'?' · '+CLS[it.h].n:''} · рівень речі ${ei}</span>${base?`<span class="af">${base}</span>`:''}${affs}${as?`<span class="as">Аспект ${esc(as.g)}: ${esc(as.d)}</span>`:''}${my?`<span class="my">${esc(my.d)}</span>`:''}${cmp}${btns?`<div class="acts">${btns}${it.aff.length?'<span class="rrc">↻ '+costTxt(rc)+'</span>':''}</div>`:''}</div>`;
}
const SPEC_NOTE={
  'tank.def':'Тримає ворогів і прикриває загін','tank.fury':'Вривається в натовп і лікується ударами',
  'heal.light':'Рятує союзників щитами та лікуванням','heal.smite':'Атакує світлом і підліковує загін',
  'rogue.poison':'Отруює ворогів та атакує групи','rogue.blades':'Стрибає за спину й добиває цілі',
  'hunt.marks':'Точні постріли й залпи по групах','hunt.beast':'Полює разом із вовком',
  'mage.fire':'Підпалює цілі й накриває групи','mage.frost':'Сповільнює й заморожує ворогів',
  'seer.stone':'Прикриває загін каменем і тотемом','seer.spring':'Лікує хвилями та тотемами',
  'rune.sigil':'Мітить ворогів для ударів союзників','rune.vow':'Підсилює лікування щитами'
};
const SHEET_ICONS={
  shield:['#8cb9f0','M2 2h12v8h-2v3h-2v1H6v-1H4v-3H2z','M7 4h2v3h3v2H9v3H7V9H4V7h3z'],
  blade:['#d4abed','M12 1h3v4l-2 2h-2l-5 5 1 1-2 2-1-1-2 2-2-2 2-2-1-1 2-2 1 1 5-5V3z','M11 3h2v2l-8 8-1-1 7-7z'],
  arrow:['#9bd8a5','M12 1h3v5h-2V4l-7 7v3H3v2H1v-5h3l8-8h-2V1z','M10 7h2v2h-2z'],
  flame:['#f5a46f','M8 1h2v4h2v2h2v6h-2v2H4v-2H2V7h2V5h2V3h2z','M7 8h2v2h2v3H5v-2h2z'],
  frost:['#a8defa','M7 0h2v5h2V3h2v2h-2v2h5v2h-5v2h2v2h-2v-2H9v5H7v-5H5v2H3v-2h2V9H0V7h5V5H3V3h2v2h2z','M7 7h2v2H7z'],
  heart:['#8edbba','M3 3h4v2h2V3h4v2h2v5h-2v2h-2v2H9v1H7v-1H5v-2H3v-2H1V5h2z','M4 5h3v2H4z'],
  wave:['#95c9d6','M1 8h3V6h3V4h5v2h3v2h-4V6H8v2H5v2H1zm0 5h3v-2h3V9h5v2h3v2h-4v-2H8v2H5v2H1z','M7 5h4v1H7z'],
  spark:['#f4cb82','M8 0h2v5h2v2h4v2h-4v2h-2v5H8v-5H6V9H1V7h5V5h2z','M8 7h2v2H8z']
};
function sheetIcon(key){const [c,p,q]=SHEET_ICONS[key]||SHEET_ICONS.spark;
  return `<span class="sheet-ico" style="--stamp:${c}" aria-hidden="true"><svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="currentColor" d="${p}"/><path fill="#fff2db" d="${q}"/></svg></span>`}
const TIER_N=['Тактика','Комбінація','Ульта','Зв’язки'];
const fmtStat=(n,d=0)=>n.toLocaleString('uk-UA',{maximumFractionDigits:d});
const secStat=n=>fmtStat(n,1)+' с';
function coreStats(d,st){
  return [{kind:'heart',key:'hp',n:'Здоров’я',v:Math.round(d.hp*st.hpMul),unit:''},
    {...(d.R==='heal'?{kind:'wave',key:'heal',n:'Базове лікування',v:Math.round(d.heal*st.heal),unit:''}:{kind:'blade',key:'damage',n:'Удар без криту',v:Math.round(d.dmg*st.dmgMul),unit:''})},
    {kind:'spark',key:'ult',n:'Заряд ульти з нуля',v:ULT_CHARGE_SECONDS/st.ult,unit:'с'}];
}
function renderSheet(){
  const r=curHero,spec=G.spec[r],d=SPECS[spec],st=heroStats(r).st,inP=G.party.includes(r);
  $('sheet').style?.setProperty('--hero-ink',CLS[r].c);
  if(ZV){$('shPt').src=ptFor(r);$('shPt').hidden=false}
  $('shName').textContent=CLS[r].n;
  $('shRole').textContent=ROLE_N[d.R];
  $('shPow').textContent=!heroUnlocked(r)?'Після Копалень':inP?'У загоні':'У запасі';
  $('shMats').innerHTML=matsTxt();
  $('shSpec').innerHTML=`<div class="hs-specs" aria-label="Стиль бою">${CLASS_SPECS[r].map(id=>{
    const sp=SPECS[id];return `<button class="hs-spec" type="button" aria-pressed="${spec===id}" data-spec="${id}" aria-label="${esc(sp.n)}: ${SPEC_NOTE[id]}"><b>${esc(sp.n)}</b><small class="spec-role">${({tank:"Захист",heal:"Лікування",mdps:"Ближній бій",rdps:"Дальній бій"})[sp.R]}</small><span>${SPEC_NOTE[id]}</span></button>`}).join('')}</div>`;
  $('shParty').disabled=!heroUnlocked(r);$('shParty').textContent=!heroUnlocked(r)?'Закрито':inP?'У запас':'У загін';
  $('shStats').innerHTML=coreStats(d,st).map(({kind,n,v,unit})=>`<div class="hs-metric">${sheetIcon(kind)}<b>${unit?secStat(v):fmtStat(v)}</b><span>${n}</span></div>`).join('');
  const stats=[['Інтервал між атаками',secStat(d.cd/st.aspd)],['Шанс криту',fmtStat(Math.min(1,st.crit)*100,1)+'%'],['Шкода криту',fmtStat((1+st.critd)*100,1)+'% від удару'],['Зменшення шкоди',fmtStat(st.dr*100,1)+'%']];
  if(d.kick)stats.push(['Відновлення переривання',secStat(d.kcd*st.kick)]);
  if(st.boss!==1)stats.push(['Бонус шкоди по босах',fmtStat((st.boss-1)*100,1)+'%']);
  if(st.exec!==1)stats.push(['Бонус проти цілі з <35% здоров’я',fmtStat((st.exec-1)*100,1)+'%']);
  if(st.leech)stats.push(['Вампіризм',fmtStat(st.leech*100,1)+'%']);
  $('shDetail').innerHTML=stats.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${b}</dd></div>`).join('');
  $('shSkills').innerHTML=[...d.sk.map(k=>[SKILLS[k].n,SKILL_D[k],k]),[ULTS[d.ult].n,ULTS[d.ult].d,'ult']].map(([n,ds,id])=>`<li>${sheetIcon(id==='ult'?'spark':r==='tank'?'shield':r==='heal'?'heart':r==='hunt'?'arrow':r==='rogue'?'blade':spec==='mage.frost'?'frost':r==='mage'?'flame':'wave')}<span><b>${esc(n)}</b><small>${esc(ds.replace(/урону/g,'шкоди').replace(/урон/g,'шкода'))}</small></span>${id==='ult'?'<em>УЛЬТА</em>':''}</li>`).join('');
  renderGear();
  show('sheet');renderSheetPanel();
}
let shPage='talents',shTier=0;
function renderSheetPanel(){
  $('shStats').hidden=shPage!=='skills';
  for(const name of ['talents','skills','gear']){
    const b=$('shTab-'+name);b.setAttribute?.('aria-pressed',String(name===shPage));
    $('shPanel-'+name).hidden=name!==shPage;
  }
  $('shTab-talents').textContent='Таланти'+(talFree(curHero)?' · '+talFree(curHero):'');renderTal(curHero);
}
function talentIcon(t,i){if(t.icon)return t.icon;if(i===2)return 'spark';return ({tank:'shield',heal:'heart',rogue:'blade',hunt:'arrow',mage:curHero&&G.spec[curHero]==='mage.frost'?'frost':'flame',seer:'wave'})[curHero]}
function renderTal(r){
  const spec=G.spec[r],row=TALENTS[spec][shTier],pick=G.tal?.[spec]||[],open=shTier<3&&talOpen(shTier),current=open&&row[pick[shTier]];
  const ids=new Set(talPick(spec).map(t=>t.id)),master=chosenMastery(spec);
  $('shTiers').innerHTML=TIER_N.map((n,i)=>`<button class="hs-tier" type="button" data-tier="${i}" aria-pressed="${i===shTier}"><b>${n}</b><small>${i===3?(master?'✓ Активна':masteryOptions(spec).some(o=>masteryEligible(o,G.maxLvl,ids))?'Є вибір':'Умови'):talOpen(i)?TALENTS[spec][i][pick[i]]?'✓ Обрано':'Є вибір':i===0?'Після перемоги':`Ключ ${TAL_LV[i]}`}</small></button>`).join('');
  if(shTier===3){renderMasteries(r);return}
  $('shTal').innerHTML=`<div class="hs-tier-intro">${open?(current?'Можна змінити в таборі':'Обери один ефект для наступного забігу'):shTier===0?'Переможи в Копальнях, щоб обрати перший талант.':`Відкрий ключ ${TAL_LV[shTier]}, щоб обрати талант.`}</div>`+row.map((t,j)=>{
    const on=!!current&&t===current;
    return `<button class="tal" type="button" aria-pressed="${on}" data-ti="${shTier}" data-tj="${j}"${open?'':' disabled'}>${sheetIcon(talentIcon(t,shTier))}<span><b>${esc(t.n)}</b><small>${esc(t.d)}</small></span><i aria-hidden="true">${on?'✓':''}</i></button>`;
  }).join('');
}
const MASTERY_ICON={teamWard:'shield',selfWard:'shield',strike:'blade',recharge:'spark',skillReady:'spark',healWeak:'heart',fray:'wave'};
function renderMasteries(r){
  const spec=G.spec[r],masteries=masteryOptions(spec),ids=new Set(talPick(spec).map(t=>t.id)),current=chosenMastery(spec);
  $('shTal').innerHTML=masteries.length?'<div class="hs-tier-intro">Одна зв’язка на спеціалізацію. Вона працює, коли обрані її таланти.</div>'+
    masteries.map(n=>{
      const active=current?.id===n.id,ready=masteryEligible(n,G.maxLvl,ids);
      const names=n.requires.filter(id=>!ids.has(id)).map(id=>talentById(id)?.n||id);
      return `<button class="tal mastery-card" type="button" aria-pressed="${active}" data-mastery="${esc(n.id)}"${ready?'':' disabled'}>${sheetIcon(MASTERY_ICON[n.effect.kind])}<span><b>${esc(n.name)}</b><small>${esc(n.text)}</small>${ready?'':`<small class="mastery-req">${G.maxLvl<n.level?`Ключ ${n.level}${names.length?' · ':''}`:''}${names.length?'Потрібно: '+esc(names.join(' + ')):''}</small>`}</span><i aria-hidden="true">${active?'✓':''}</i></button>`;
    }).join(''):'<div class="empty">Ця спеціалізація ще не має окремих зв’язок.</div>';
}
$('shTabs').addEventListener('click',e=>{const b=e.target.closest('[data-sh-page]');if(!b)return;shPage=b.dataset.shPage;$('sheet').scrollTop=0;renderSheetPanel()});
$('shTiers').addEventListener('click',e=>{const b=e.target.closest('[data-tier]');if(!b)return;shTier=Number(b.dataset.tier);renderTal(curHero);$('shTiers').querySelector?.(`[data-tier="${shTier}"]`)?.focus()});
$('shTal').addEventListener('click',e=>{
  const mb=e.target.closest('[data-mastery]');
  if(mb?.dataset?.mastery){
    if(mb.disabled)return;
    const sp=G.spec[curHero],id=mb.dataset.mastery,m=masteryFor(sp,id,G.maxLvl,talPick(sp).map(t=>t.id));
    if(!m)return;
    if(!G.masteries||typeof G.masteries!=='object'||Array.isArray(G.masteries))G.masteries={};
    if(G.masteries[sp]===id)delete G.masteries[sp];else G.masteries[sp]=id;
    save();sfx('equip');renderSheetPanel();$('shTal').querySelector?.(`[data-mastery="${id}"]`)?.focus({preventScroll:true});return
  }
  const b=e.target.closest('[data-ti]');if(!b||b.disabled)return;const spec=G.spec[curHero],i=+b.dataset.ti,j=+b.dataset.tj;if(!talOpen(i)||!TALENTS[spec][i]?.[j])return;
  G.tal=G.tal||{};const a=(G.tal[spec]=(G.tal[spec]||[null,null,null]).slice());if(a[i]===j)return;a[i]=j;sfx('equip');save();renderSheetPanel();$('shTal').querySelector?.(`[data-tj="${j}"]`)?.focus({preventScroll:true})});
const GEAR_PAGE=6;
let gearTab='eq',gearPage=0,lootPage=0,resultLoot=[],peekItem=null;
function gearTile(it,mode){
  const r=RAR[RX(it.r)],pic=iconFor(it,Math.round(38*Math.min(3,devicePixelRatio||1)));
  return `<button class="gear-card" type="button" data-peek="${esc(it.id)}" data-mode="${mode}" style="--rc:${r.c}" aria-label="${esc(it.name)}">${pic?`<img alt="" src="${pic}">`:sheetIcon(it.slot==='weapon'?'blade':it.slot==='armor'?'shield':'spark')}<small>${SLOT_N[it.slot]}</small><small class="gear-level">${Math.round(eip(it))}${it.up?' · +'+it.up:''}</small></button>`;
}
const pageNav=(page,total)=>total<=1?'':`<button class="sm" type="button" data-page="-1" aria-label="Попередня сторінка"${page===0?' disabled':''}>←</button><span>${page+1} / ${total}</span><button class="sm" type="button" data-page="1" aria-label="Наступна сторінка"${page+1>=total?' disabled':''}>→</button>`;
function renderGear(){
  const r=curHero,bag=G.bag.filter(it=>it.h===r).sort((a,b)=>SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot)||eip(b)-eip(a));
  const pages=Math.max(1,Math.ceil(bag.length/GEAR_PAGE));
  gearPage=clamp(gearPage,0,pages-1);
  $('shEq').innerHTML=SLOTS.map(sl=>G.eq[r][sl]?gearTile(G.eq[r][sl],'eq'):`<div class="gear-card empty-slot"><b>+</b><small>${SLOT_N[sl]}</small></div>`).join('');
  $('shBag').innerHTML=bag.length?bag.slice(gearPage*GEAR_PAGE,(gearPage+1)*GEAR_PAGE).map(it=>gearTile(it,'bag')).join(''):'<div class="empty">Сумка цього героя порожня.</div>';
  $('shEq').hidden=gearTab!=='eq';$('shBag').hidden=gearTab!=='bag';
  $('shPager').innerHTML=gearTab==='bag'?pageNav(gearPage,pages):'';
  for(const b of Array.from($('shGearTabs').querySelectorAll?.('button')||[])){
    b.setAttribute('aria-pressed',String(b.dataset.gear===gearTab));
    if(b.dataset.gear==='bag')b.textContent='Сумка · '+bag.length;
  }
}
function renderLoot(){
  const pages=Math.max(1,Math.ceil(resultLoot.length/GEAR_PAGE));lootPage=clamp(lootPage,0,pages-1);
  $('rLoot').innerHTML=resultLoot.length?resultLoot.slice(lootPage*GEAR_PAGE,(lootPage+1)*GEAR_PAGE).map(it=>gearTile(it,'view')).join(''):'<div class="empty">Цього разу без спорядження.</div>';
  $('rPager').innerHTML=pageNav(lootPage,pages);
}
function openPeek(title,html){
  const d=$('peek');$('peekTitle').textContent=title;$('peekBody').innerHTML=html;
  if(!d.open)d.showModal?.();
}
function closePeek(){peekItem=null;$('peek').close?.()}
function showGearInfo(id,mode){
  const f=mode==='view'?{it:resultLoot.find(it=>it.id===id)}:findItem(id);
  if(!f?.it)return;
  peekItem={id,mode};
  openPeek(SLOT_N[f.it.slot],itemCard(f.it,mode==='view'?'view':f.inBag?'bag':'eq'));
}
function onGearClick(e){
  const tile=e.target.closest('button[data-peek]');
  if(tile?.dataset?.peek){showGearInfo(tile.dataset.peek,tile.dataset.mode);return}
  onItemAct(e);
}
$('peekClose').addEventListener('click',closePeek);
$('peek').addEventListener('close',()=>{if(!$('peek').open)peekItem=null});
$('shMore').addEventListener('click',()=>{peekItem=null;openPeek('Характеристики',`<div class="hs-details"><dl>${$('shDetail').innerHTML}</dl></div>`)});
$('shGearTabs').addEventListener('click',e=>{const b=e.target.closest('[data-gear]');if(!b)return;gearTab=b.dataset.gear;renderGear()});
$('shPager').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(!b||b.disabled)return;gearPage+=Number(b.dataset.page);renderGear()});
$('rPager').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(!b||b.disabled)return;lootPage+=Number(b.dataset.page);renderLoot()});
$('peekBody').addEventListener('click',onItemAct);
$('rLoot').addEventListener('click',onGearClick);
function findItem(id){const b=G.bag.find(x=>x.id===id);if(b)return{it:b,inBag:true};for(const h of CLASS_IDS)for(const sl of SLOTS){const it=G.eq[h][sl];if(it&&it.id===id)return{it,inBag:false}}return null}
function swapCandidates(r){
  const rr=SPECS[G.spec[r]].R;
  return G.party.filter(old=>{
    const comp=G.party.map(h=>h===old?rr:SPECS[G.spec[h]].R);
    return comp.filter(x=>x==='tank').length===1&&comp.filter(x=>x==='heal').length===1
  });
}
function offerSwap(r){
  const roles=swapCandidates(r);
  if(!roles.length){toast('Для цього стилю зміни роль у загоні або звільни місце');return}
  peekItem=null;
  openPeek('Кого замінити на '+CLS[r].n+'?',`<div class="swap-heroes">${roles.map(o=>`<button class="sm" type="button" data-swap="${o}">${CLS[o].n} <small>${SPECS[G.spec[o]].n}</small></button>`).join('')}</div>`);
}
$('peekBody').addEventListener('click',e=>{
  const b=e.target.closest('button[data-swap]');
  if(!b?.dataset?.swap||G.party.includes(curHero)||!heroUnlocked(curHero)||!swapCandidates(curHero).includes(b.dataset.swap))return;
  G.party=G.party.map(h=>h===b.dataset.swap?curHero:h);closePeek();save();sfx('equip');renderSheet();
});
function onSpec(e){const b=e.target.closest('button');if(!b)return;
  if(b.dataset.spec&&CLASS_SPECS[curHero].includes(b.dataset.spec)){G.spec[curHero]=b.dataset.spec;save();sfx('equip');renderSheet();const iss=partyIssue();toast(iss&&G.party.includes(curHero)?iss:'Стиль: '+SPECS[b.dataset.spec].n);return}
  if(b.id==='shParty'){if(!heroUnlocked(curHero))return;const i=G.party.indexOf(curHero);if(i>=0)G.party.splice(i,1);else{if(G.party.length>=5){offerSwap(curHero);return}G.party.push(curHero)}save();sfx('click');renderSheet();const iss=partyIssue();if(iss)toast(iss)}}
function onItemAct(e){const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;const f=findItem(b.dataset.id);if(!f)return;const it=f.it,act=b.dataset.act,sy=$('sheet').scrollTop;
  if(act==='imp'){closePeek();renderImp(it.id);return}
  if(act==='eq'&&f.inBag){G.bag=G.bag.filter(x=>x!==it);const old=G.eq[it.h][it.slot];G.eq[it.h][it.slot]=it;if(old&&old.r!=='w')G.bag.push(old);sfx('equip')}
  if(act==='salv'&&f.inBag){G.bag=G.bag.filter(x=>x!==it);gain(salv(it));dprog('salv',1);sfx('salv');if(it.asp&&!G.codex.includes(it.asp)){G.codex.push(it.asp);const a=ASP.find(x=>x.id===it.asp);toast('Новий аспект у кодексі: '+a.g);sfx('imprint')}}
  if(act==='up'){const c=upCost(it);if(!canPay(c))return;pay(c);it.up=(it.up||0)+1;dprog('up',1);sfx('upgrade');toast(it.name+' +'+it.up)}
  if(act==='rr'){const c=rrCost(it);if(!canPay(c))return;pay(c);rerollAffix(it,+b.dataset.i);sfx('reroll')}
  const detail=peekItem;save();renderSheet();$('sheet').scrollTop=sy;
  if(detail){if(act==='salv'||act==='eq')closePeek();else showGearInfo(detail.id,detail.mode)}}
$('shBag').addEventListener('click',onGearClick);$('shSpec').addEventListener('click',onSpec);$('shParty').addEventListener('click',onSpec);$('shEq').addEventListener('click',onGearClick);
$('talUnlock').addEventListener('click',()=>openPanel('heroes'));
$('toHub').addEventListener('click',()=>{panel='camp';renderHub()});
let lastRun=null;
$('revBtn').addEventListener('click',()=>{if(!lastRun)return;const r=lastRun;G.dun=r.dun;start(r.L,r)});
$('nextBtn').addEventListener('click',()=>{const iss=partyIssue();if(iss){toast(iss);sfx('warn');return}start(G.sel)});
$('go').addEventListener('click',()=>{const iss=G.tut?partyIssue():null;if(iss){toast(iss);sfx('warn');return}start(G.tut?G.sel:1)});
$('tutBtn').addEventListener('click',()=>{G.tut=false;save();start(1)});
$('bestAll').addEventListener('click',()=>{let n=0;for(const r of CLASS_IDS)n+=equipBest(r);save();renderHub();sfx('equip');toast(n?'Вдягнуто кращих речей: '+n:'Усе найкраще вже вдягнуто')});
$('shBest').addEventListener('click',()=>{const n=equipBest(curHero);save();renderSheet();sfx('equip');toast(n?'Вдягнуто: '+n:'Усе найкраще вже вдягнуто')});
$('sfxBtn').addEventListener('click',()=>{G.opts.sfx=!G.opts.sfx;applyVol();save();renderHub()});
$('musBtn').addEventListener('click',()=>{G.opts.music=!G.opts.music;applyVol();save();renderHub()});
$('meterBtn').addEventListener('click',()=>{G.opts.meter=!G.opts.meter;save();renderHub()});
$('codexBtn').addEventListener('click',()=>{sfx('click');renderCodex()});$('cxBack').addEventListener('click',renderHub);
document.addEventListener('click',e=>{if(e.target.closest('button'))sfx('click')});
function renderCodex(){$('cxCount').textContent=G.codex.length+' / '+ASP.length;
  const groups=[...CLASS_IDS.map(r=>[r,CLS[r].n]),['all','Для всіх героїв']];
  $('cxList').innerHTML=groups.map(([h,n])=>{const list=ASP.filter(a=>a.h===h),got=list.filter(a=>G.codex.includes(a.id));
    return`<div class="cxh"><h3>${n}</h3><span class="bar"><i style="width:${100*got.length/list.length}%"></i></span><small>${got.length}/${list.length}</small></div>`+
    got.concat(list.filter(a=>!got.includes(a))).map(a=>G.codex.includes(a.id)?`<div class="asp"><b>Аспект ${esc(a.g)}</b><span>${esc(a.d)}</span></div>`:`<div class="asp lock"><em>ще не знайдено</em><b>Аспект ${esc(a.g)}</b><span>${esc(a.d)}</span></div>`).join('')}).join('');
  show('codex')}
let impId=null;
function renderImp(id){impId=id;const f=findItem(id);if(!f)return renderSheet();const it=f.it;$('impMats').innerHTML=matsTxt();$('impItem').innerHTML=itemCard(it,'plain');
  const ok=canPay(IMP);
  const all=ASP.filter(a=>a.h===it.h||a.h==='all'),got=all.filter(a=>G.codex.includes(a.id)),miss=all.length-got.length;
  $('impList').innerHTML=(ok?'':'<p style="color:#ff8a8a;margin:0">Не вистачає матеріалів.</p>')+got.map(a=>`<button class="asp${it.asp===a.id?' cur':''}" type="button" data-asp="${a.id}"${!ok||it.asp===a.id?' disabled':''}><b>Аспект ${esc(a.g)}${it.asp===a.id?' · уже на речі':''}</b><span>${esc(a.d)}</span></button>`).join('')+(miss?`<p class="note" style="margin:4px 0 0">Ще ${miss} аспект${miss===1?'':miss<5?'и':'ів'} для цієї речі не знайдено — дивись кодекс.</p>`:'');
  show('imp')}
$('impBack').addEventListener('click',()=>renderSheet());
$('impList').addEventListener('click',e=>{const b=e.target.closest('button[data-asp]');if(!b||b.disabled)return;const f=findItem(impId);if(!f||!canPay(IMP))return;const it=f.it,a=ASP.find(x=>x.id===b.dataset.asp);
  pay(IMP);it.asp=a.id;if(it.r!=='l')it.r='l';it.name=nounOf(it)+' '+a.g;save();sfx('imprint');toast('Накладено Аспект '+a.g);renderSheet()});

/* ================= fight ================= */
let S=null,mode='hub',drag=null,banner=null,last=0,curTag=null;
rollTime();
/* ---------- Spine visuals ---------- */
let ZV=null;try{if(typeof document!=='undefined'&&document.createElement&&ZC.init())ZV=ZC}catch(err){ZV=null}
if(ZV)ZV.pxPreload();
const tierOf=it=>it?(it.myth?5:Math.max(0,'wgbplm'.indexOf(it.r))):0;
const EVIS={goblin:['gob',0.28],brute:['gob',0.32],caster:['sham',0.34],stalker:['stalk',0.31],big:['big',0.44],crys:['mini',0.17],fore:['fore',0.48],boss:['boss',0.46],
  deep:['deep',0.32],siren:['siren',0.33],netter:['netter',0.31],turtle:['turtle',0.44],priest:['priest',0.47],naga:['naga',0.6],
  skel:['skel',0.32],necro:['necro',0.34],ghost:['ghost',0.31],ghoul:['ghoul',0.44],exec:['exec',0.48],lord:['lord',0.6]};
const ATK={tank:'attack',rogue:'attack',hunt:'shoot',mage:'cast',heal:'cast'};
const PJO=ZV?-32:0;
function va(o,n,target=null){if(ZV&&o.v){const dx=target?target.x-o.x:0;ZV.act(o.v,n==='roar'&&o.v.kind==='hum'?'cast':n,Math.abs(dx)>3?Math.sign(dx):null)}}
function footY(o){return o.k&&!o.d?o.y:o.y+(o.d&&o.d.boss?26:o.r*0.75)}
function bodyY(o){return ZV&&o.v?footY(o)-o.v.top*0.45:o.y}
function ptFor(r,size=Math.round(48*Math.min(3,devicePixelRatio||1))){const q=G.eq[r]||{};return ZV?ZV.portrait(r,tierOf(q.armor),tierOf(q.weapon),size,(SPECS[G.spec[r]]||{}).wv||null):''}
let floorCv=null,floorKey='';
function visMove(o,dt){const v=o.v;if(v.px==null){v.px=o.x;v.py=o.y}const dx=o.x-v.px,dy=o.y-v.py,sp=dt>0?Math.hypot(dx,dy)/dt:0;v.spd=v.spd*0.75+sp*0.25;v.px=o.x;v.py=o.y;
  const boss=o.d&&o.d.boss;let tx=0;
  if(v.spd>22&&Math.abs(dx)>0.05)tx=dx;else if(boss)tx=Math.cos(o.a);else{const t=o.faceT&&!o.faceT.dead?o.faceT:o.tgt&&!o.tgt.dead?o.tgt:null;if(t)tx=t.x-o.x}
  if(Math.abs(tx)>(boss?0.2:3))v.face=tx>0?1:-1}
function visTick(dt){if(!ZV||!S)return;
  for(const h of S.heroes){if(!h.v){const q=G.eq[h.role]||{};h.v=ZV.hero(h.role,tierOf(q.armor),tierOf(q.weapon),0.36,h.sp.wv||null);h.pt=new Image();h.pt.src=ptFor(h.role,0)}
    const v=h.v;visMove(h,dt);
    if(h.dead){if(v.base!=='death')ZV.die(v)}else{if(v.base==='death')ZV.revive(v);ZV.setBase(v,h.bub||h.stun>0?'stun':v.spd>22?'run':'idle')}
    ZV.tick(v,dt)}
  for(const q of S.pets||[]){if(!q.v)q.v=ZV.enemy('wolf',0.15,'wolf',S.dun);visMove(q,dt);ZV.setBase(q.v,q.v.spd>18?'walk':'idle');ZV.tick(q.v,dt)}
  for(const e of S.enemies){if(e.d.static)continue;if(!e.v){const k=EVIS[e.t]||['gob',0.32];e.v=ZV.enemy(k[0],k[1]*(e.elite?1.18:1),e.t,S.dun)}const v=e.v;
    if(e.dead){if(v.base!=='death'){ZV.die(v);e.deadAt=S.t}if(S.t-e.deadAt<1.7)ZV.tick(v,dt);continue}
    visMove(e,dt);
    if(e.stun>0){if(v.kind==='boss'){if(!v.stunned){v.stunned=true;ZV.act(v,'stagger')}ZV.setBase(v,'idle')}else ZV.setBase(v,'stun')}
    else{v.stunned=false;if(e.cast)ZV.setBase(v,v.kind==='boss'?'roar':'cast');else ZV.setBase(v,v.spd>18?(v.kind==='boss'?'walk':'run'):'idle');
      if(e.ab&&!e.ab.vis&&e.ab.t>e.ab.tel-0.42){e.ab.vis=1;ZV.act(v,'attack')}}
    if(e.parts){v.br=v.br||{};for(const k of ['horn','back'])if(e.parts[k].broken&&!v.br[k]){v.br[k]=1;ZV.breakPart(v,k)}}
    ZV.tick(v,dt)}}
function spHero(h){if(!h.v)return;const fl=h.bub&&!h.dead?14+4*Math.sin(S.t*3):0;ZV.drawBattle(cx,h.v,h.x,footY(h)-fl,h.v.face,h.flash>0?h.flash/0.12:0,h.dead?0.55:1,S.dun==='mines')}
function groundHero(h){if(h.dead)return;const fy=footY(h);cx.globalAlpha=0.6;cx.strokeStyle=h.d.c;cx.lineWidth=2;cx.beginPath();cx.ellipse(h.x,fy,16,6,0,0,6.283);cx.stroke();cx.globalAlpha=1;
  if(h.mv||h.hold>0){const fx=h.mv?h.mv.x:h.x,fyy=h.mv?h.mv.y+12:fy;cx.strokeStyle='rgba(95,224,224,.85)';cx.lineWidth=2;cx.beginPath();cx.ellipse(fx,fyy,15,6,0,0,6.283);cx.stroke()}
  if(S.wall>0){cx.strokeStyle='#8fb0ff';cx.lineWidth=3;cx.beginPath();cx.ellipse(h.x,fy,24,8,0,0,6.283);cx.stroke()}
  if(h.castFx>0){const f=h.castFx/0.45,g=1-Math.min(1,f);cx.globalAlpha=Math.min(1,f);cx.strokeStyle=h.d.c;cx.lineWidth=3;cx.beginPath();cx.ellipse(h.x,fy,20+18*g,7+6*g,0,0,6.283);cx.stroke();cx.globalAlpha=1}
  if(S.hero>0){cx.strokeStyle='rgba(255,207,74,.75)';cx.lineWidth=2;cx.beginPath();cx.ellipse(h.x,fy,27,9,0,0,6.283);cx.stroke()}
  if(drag&&drag.h===h){cx.strokeStyle='#fff';cx.lineWidth=2.5;cx.beginPath();cx.ellipse(h.x,fy,25,9,0,0,6.283);cx.stroke()}}
const barsAt=[];
function ovHero(h){if(h.dead||!h.v)return;const fy=footY(h);let top=fy-h.v.top;for(let k=0;k<4&&barsAt.some(b=>Math.abs(b[0]-h.x)<38&&Math.abs(b[1]-top)<7);k++)top-=8;barsAt.push([h.x,top]);
  if(h.shield>0||masteryWardValue(h)>0){cx.fillStyle='rgba(143,216,255,.12)';cx.strokeStyle='rgba(143,216,255,.75)';cx.lineWidth=2;cx.beginPath();cx.ellipse(h.x,fy-h.v.top*0.47,32,h.v.top*0.6,0,0,6.283);cx.fill();cx.stroke()}
  bar(h.x-18,top-6,36,5,h.hp/h.max,h.hp<h.max*0.3?'#ff5a5a':'#5ad37e');
  if(h.netV>0&&h.stun>0){const cy=fy-h.v.top*0.45,rx=24,ry=h.v.top*0.5;cx.save();cx.beginPath();cx.ellipse(h.x,cy,rx,ry,0,0,6.283);cx.clip();cx.strokeStyle='rgba(220,235,200,.85)';cx.lineWidth=1.6;for(let k=-60;k<=60;k+=9){cx.beginPath();cx.moveTo(h.x+k-40,cy-ry);cx.lineTo(h.x+k+40,cy+ry);cx.stroke();cx.beginPath();cx.moveTo(h.x+k+40,cy-ry);cx.lineTo(h.x+k-40,cy+ry);cx.stroke()}cx.restore();cx.strokeStyle='rgba(120,140,100,.9)';cx.lineWidth=2;cx.beginPath();cx.ellipse(h.x,cy,rx,ry,0,0,6.283);cx.stroke()}
  if(h.fear>0)txt(h.charm?'♪':'?',h.x+16,top+8,18,h.charm?'#8fd8ff':'#ff8a96','left',800)}
function spEnemy(e){if(e.d.static){if(!e.dead)drawStatic(e);return}const v=e.v;if(!v)return;const fy=footY(e),al=(e.dead?clamp(1-(S.t-e.deadAt-0.9)/0.7,0,1):1)*(e.t==='ghost'?0.78:1);if(al<=0)return;
  if(!e.dead&&e.frz){cx.save();cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(e.x,fy-v.top*0.4,0,e.x,fy-v.top*0.4,v.top*0.7);g.addColorStop(0,'rgba(255,60,60,.35)');g.addColorStop(1,'rgba(255,60,60,0)');cx.fillStyle=g;cx.beginPath();cx.arc(e.x,fy-v.top*0.4,v.top*0.7,0,6.283);cx.fill();cx.restore()}
  if(!e.dead&&(e.elite||e.d.goblin)){const col=e.d.goblin?'#ffcf4a':e.ec,pl=0.6+0.4*Math.sin(S.t*5);cx.save();cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(e.x,fy-v.top*0.4,0,e.x,fy-v.top*0.4,v.top*0.75);g.addColorStop(0,col+'55');g.addColorStop(1,col+'00');cx.fillStyle=g;cx.beginPath();cx.arc(e.x,fy-v.top*0.4,v.top*0.75,0,6.283);cx.fill();cx.restore();cx.strokeStyle=col;cx.globalAlpha=.75+.25*pl;cx.lineWidth=e.elite?4:3;cx.beginPath();cx.ellipse(e.x,fy,e.r+12,(e.r+12)*0.38,0,0,6.283);cx.stroke();cx.globalAlpha=1}
  if(!e.dead&&e.t==='ghost'){cx.save();cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(e.x,fy-v.top*0.45,0,e.x,fy-v.top*0.45,v.top*0.6);g.addColorStop(0,'rgba(150,230,255,.28)');g.addColorStop(1,'rgba(150,230,255,0)');cx.fillStyle=g;cx.beginPath();cx.arc(e.x,fy-v.top*0.45,v.top*0.6,0,6.283);cx.fill();cx.restore()}
  if(!e.dead&&e.slow>0&&!e.d.boss){cx.strokeStyle='#9fd8ff';cx.lineWidth=2;cx.beginPath();cx.ellipse(e.x,fy,e.r+8,(e.r+8)*0.38,0,0,6.283);cx.stroke()}
  ZV.drawBattle(cx,v,e.x,fy-(e.t==='ghost'?6+3*Math.sin(S.t*2.4+e.x):0),v.face,e.flash>0?e.flash/0.07:0,al,v.isPx||S.dun==='mines');
  if(!e.dead&&e.shellUp>0){const cyy=fy-v.top*0.42,rx=v.top*0.55,ry=v.top*0.6,pl=0.5+0.5*Math.sin(S.t*6);cx.save();cx.fillStyle=`rgba(120,220,200,${0.14+0.06*pl})`;cx.strokeStyle='rgba(170,255,230,.85)';cx.lineWidth=2.5;cx.beginPath();cx.ellipse(e.x,cyy,rx,ry,0,0,6.283);cx.fill();cx.stroke();cx.globalAlpha=0.5;cx.beginPath();cx.ellipse(e.x-rx*0.3,cyy-ry*0.45,rx*0.25,ry*0.12,-0.5,0,6.283);cx.fillStyle='#fff';cx.fill();cx.restore()}
  if(!e.dead&&e.cast&&e.d.caster){const tp=ZV.tip(v),k=clamp(e.cast.t/e.cast.dur,0,1),big=e.cast.kick,r=(big?7:4)+k*(big?14:6);
    if(v.isPx&&big){const p=battleGrid(cx);const size=2+Math.floor(k*3);p.gem(tp.x,tp.y,'#23344b',size+2);p.gem(tp.x,tp.y,S.dun==='crypt'?'#d8aafe':'#8bd7ee',size);p.gem(tp.x,tp.y-2,'#edffff',2);p.end();return}
    cx.save();cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(tp.x,tp.y,0,tp.x,tp.y,r*2.4);const oc=e.t==='siren'?['150,220,255','40,120,220']:e.t==='necro'?['170,255,170','60,160,90']:['210,150,255','120,40,200'];g.addColorStop(0,`rgba(${oc[0]},${big?0.95:0.8})`);g.addColorStop(1,`rgba(${oc[1]},0)`);cx.fillStyle=g;cx.beginPath();cx.arc(tp.x,tp.y,r*2.4,0,6.283);cx.fill();cx.restore();
    cx.fillStyle='#2a1640';cx.beginPath();cx.arc(tp.x,tp.y,r*0.6,0,6.283);cx.fill();cx.lineWidth=2;cx.strokeStyle='#e6c8ff';cx.stroke()}}
function ovEnemy(e){if(e.d.static&&!e.dead){const g=staticG(e),top=g.cy-g.R-12;bar(e.x-22,top,44,5,e.hp/e.max,e.d.bubble?'#8fd8ff':'#c99bff');if(e.mark)skull(e.x,top-14);else if(e.d.tapOnly&&!S.tut&&fresh(e.d.bubble?'bubble':e.d.orb?'orb':'ritual'))txt('ТАП',e.x,top-6,11,e.d.orb?'#ffd29a':'#bfe9ff','center',800);return}const v=e.v;if(!v||e.dead)return;const fy=footY(e),top=fy-v.top,boss=e.d.boss;
  if(activeRune(e)){const x=e.x+24;cx.fillStyle='#153238';cx.fillRect(x-5,top-9,11,11);cx.fillStyle='#9eebd4';cx.fillRect(x-1,top-7,3,7);cx.fillRect(x-3,top-5,7,3)}
  if(!boss&&!e.d.fore)bar(e.x-(e.elite?24:18),top-6,e.elite?48:36,e.elite?6:4,e.hp/e.max,e.elite?'#ffb347':e.d.goblin?'#ffcf4a':'#e8465f');
  if(e.runner){const sl=Math.max(0,Math.ceil(Math.abs(e.x-e.runner.x1)/e.runner.spd));cx.fillStyle='#ff6b6b';cx.strokeStyle='#2b1f36';cx.lineWidth=2;cx.beginPath();cx.moveTo(e.x-2,top-36);cx.lineTo(e.x-2,top-12);cx.stroke();cx.beginPath();cx.moveTo(e.x-1,top-36);cx.lineTo(e.x+16,top-30);cx.lineTo(e.x-1,top-24);cx.closePath();cx.fill();cx.stroke();txt(sl+'с',e.x+22,top-14,12,'#ff8a8a','left',800);if(!e.mark&&fresh('runner'))txt('ТАП',e.x,top-42,11,'#ffb0b0','center',800)}
  if(e.d.goblin){txt(Math.max(0,Math.ceil(12-(e.life||0)))+'с',e.x,top-12,12,'#ffcf4a','center',800);if(!e.mark&&fresh('goblin'))txt('ТАП',e.x,top-26,11,'#ffe9a0','center',800)}
  if(e.elite&&e.elite.includes('ward'))for(const o of alive(S.enemies))if(o!==e&&!o.d.static&&!o.d.boss&&dist(o,e)<150){cx.strokeStyle='rgba(143,176,255,.45)';cx.lineWidth=2;cx.setLineDash([3,5]);cx.beginPath();cx.moveTo(e.x,bodyY(e));cx.lineTo(o.x,bodyY(o));cx.stroke();cx.setLineDash([])}
  if(e.mark)skull(e.x,top-(boss?8:18));
  if(e.cast&&e.cast.kick&&S.dun!=='mines'){const p=battleGrid(cx),y=top-(boss?14:34);p.gem(e.x,y,'#2c2435',6);p.gem(e.x,y,'#cc7a57',4);p.dot(e.x,y-3,'#fff0c8',1,3);p.dot(e.x,y+6,'#fff0c8');p.end()}
  else if(e.cast&&e.cast.kick){const yy=top-(boss?14:34),pz=1+0.12*Math.sin(performance.now()/80);cx.fillStyle='#ff9b2e';cx.beginPath();cx.arc(e.x,yy,15*pz,0,6.283);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=2;cx.stroke();txt('!',e.x,yy+7,20,'#fff','center',800)}
  const tags=S.heroes.filter(h=>!h.dead&&h.focus===e);tags.forEach((h,i)=>{cx.fillStyle=h.d.c;cx.fillRect(e.x+18,top+4+i*12,10,10)});
  if(e.stun>0){const tt=performance.now()/1000;for(let i=0;i<3;i++){const a=tt*5+i*2.09;txt('★',e.x+Math.cos(a)*16,top+2+Math.sin(a)*5,13,'#ffe066','center',800)}}
  if(e.cast&&e.cast.kick){const c=e.cast,f=clamp(c.t/c.dur,0,1),w=boss?120:76,x=e.x-w/2,y=fy+10;
    cx.fillStyle='#0b0914';cx.fillRect(x-2,y-2,w+4,14);cx.fillStyle='#ff9b2e';cx.fillRect(x,y,w*f,10);
    cx.strokeStyle=Math.sin(performance.now()/70)>0?'#fff':'#ff9b2e';cx.lineWidth=2;cx.strokeRect(x-2,y-2,w+4,14);
    const q=S.heroes.some(h=>h.kickOrder===e);txt(newbie()&&e.kf?(e.kf.state==='ok'?'ТАП — перерив':q?'у черзі':'ТАП — у чергу'):q?c.n+' · у черзі':c.n,e.x,y+26,12,e.kf&&e.kf.state==='ok'?'#ffd29a':'#ff8a8a','center',800)}}
/* ---------- VFX (spell effects, projectiles, impacts) ---------- */
const PK={'#9dffb5':'arrow','#ffb36b':'fire','#f2dc8a':'holy','#7dffa0':'heal','#8fd8ff':'beam','#d8ffe0':'aimed','#bfe9ff':'frost','#b48cff':'shadow','#d8f6ff':'zap','#5fe0e0':'kick'};
const PSPD={arrow:950,fire:600,frost:760,holy:720,heal:640,aimed:1300,shadow:460};
function srcPt(a,k){if(ZV&&a.v&&!a.dead&&(a.role||(a.d&&a.d.caster))&&k!=='zap'){try{return ZV.tip(a.v)}catch(_){}}return{x:a.x,y:bodyY(a)}}
function tgtPt(b){return{x:b.x,y:bodyY(b)-(b.d&&b.d.boss?10:0)}}
function vxAdd(o){if(!S||!S.vx)return null;const f=Object.assign({t:0},o);S.vx.push(f);return f}
function vpart(x,y,vx_,vy,l,c,s,o){if(!S||!S.vxp||S.vxp.length>520)return;S.vxp.push(Object.assign({x,y,vx:vx_,vy,l,t:0,c,s,g:0,add:true,sh:'dot',r:rand(0,6.28),vr:0,drag:0,grow:0},o||{}))}
function vxBurst(x,y,cols,n,sp,o){for(let i=0;i<n;i++){const a=rand(0,6.283),v=rand(sp*0.3,sp);vpart(x,y,Math.cos(a)*v,Math.sin(a)*v-(o&&o.up||0),rand(0.25,0.55)*(o&&o.life||1),cols[i%cols.length],rand(1.6,3.6)*(o&&o.size||1),Object.assign({drag:3},o&&o.p||{}))}}
function shot(a,b,c,w,k){k=k||PK[c];
  if(!ZV||!k||!S.vx){S.proj.push({x1:a.x,y1:a.y,x2:b.x,y2:b.y,t:0,l:0.16,c,w:w||3});return null}
  const p=srcPt(a,k),q=tgtPt(b);
  if(k==='zap'||k==='beam'||k==='kick'){vxAdd({k,x1:p.x,y1:p.y,x2:q.x,y2:q.y,l:k==='zap'?0.18:0.28});if(k==='kick')vxImpact('kick',q.x,q.y);if(k==='beam')vxImpact('bubble',q.x,q.y,{b});if(k==='zap')vxImpact('zap',q.x,q.y);return null}
  const d=Math.hypot(q.x-p.x,q.y-p.y),l=clamp(d/(PSPD[k]||700),0.07,0.5);
  return vxAdd({k,x:p.x,y:p.y,x0:p.x,y0:p.y,b,tx:q.x,ty:q.y,l,ang:Math.atan2(q.y-p.y,q.x-p.x),big:(w||3)>=6,proj:1})}
function vxSlash(src,t,c,sz,dbl){const p=tgtPt(t),f=t.x>=src.x?1:-1;vxAdd({k:'slash',x:p.x-f*6,y:p.y,face:f,c,sz,rot:rand(-0.5,0.3),l:0.2});if(dbl)vxAdd({k:'slash',x:p.x-f*4,y:p.y+4,face:f,c,sz:sz*0.9,rot:rand(0.6,1.1),l:0.2,t:-0.08});
  vxBurst(p.x,p.y,['#ffffff',c],5,170)}
function vxImpact(k,x,y,o){o=o||{};
  if(k==='arrow'){vxBurst(x,y,['#fff6dc','#c9f7d2'],5,140);vxAdd({k:'flash',x,y,r:12,l:0.12,c:'220,255,230'})}
  else if(k==='fire'){if(o.boom)return vxImpact('boomBig',x,y);vxAdd({k:'flash',x,y,r:24,l:0.22,c:'255,170,80'});vxBurst(x,y,['#ffb36b','#ffe08a','#ff7a3a'],12,210,{up:30});vxAdd({k:'ring',x,y:y+16,r:8,R:34,l:0.25,c:'#ffb36b'})}
  else if(k==='boomBig'){vxAdd({k:'flash',x,y,r:70,l:0.35,c:'255,160,70'});vxAdd({k:'flash',x,y,r:34,l:0.2,c:'255,250,220'});vxBurst(x,y,['#ffb36b','#ffe08a','#ff6a2a','#fff3c4'],32,330,{up:60,size:1.3});
    for(let i=0;i<8;i++){const a=rand(0,6.283),v=rand(20,70);vpart(x+Math.cos(a)*14,y+Math.sin(a)*10,Math.cos(a)*v,Math.sin(a)*v-30,rand(0.7,1.2),'60,50,70',rand(9,15),{add:false,sh:'smoke',grow:22,drag:1.5})}
    vxAdd({k:'ring',x,y:y+20,r:14,R:82,l:0.4,c:'#ffb36b',w:5});vxAdd({k:'scorch',x,y:y+22,r:44,l:3.2})}
  else if(k==='frost'){vxAdd({k:'ice',x,y,l:0.55,n:7,s:1});vxAdd({k:'flash',x,y,r:20,l:0.2,c:'190,235,255'});vxBurst(x,y,['#e8f8ff','#9fd8ff'],10,160,{p:{sh:'flake',vr:6}})}
  else if(k==='holy'){vxAdd({k:'flash',x,y,r:16,l:0.18,c:'255,230,150'});vxBurst(x,y,['#fff3c4','#ffd76a'],7,140,{p:{sh:'spark'}})}
  else if(k==='heal'){const b=o.b,fy=b?footY(b):y+30;vxAdd({k:'ring',x,y:fy,r:8,R:30,l:0.35,c:'#7dffa0'});for(let i=0;i<7;i++)vpart(x+rand(-16,16),y+rand(-10,26),rand(-8,8),-rand(40,85),rand(0.5,0.8),i%2?'#9dffb0':'#e6ffe9',rand(3,4.5),{sh:'plus'})}
  else if(k==='shadow'){vxAdd({k:'flash',x,y,r:22,l:0.22,c:'170,110,255'});vxBurst(x,y,['#b48cff','#6b3fb0'],10,170);for(let i=0;i<4;i++)vpart(x,y,rand(-30,30),rand(-30,10),rand(0.5,0.8),'40,20,60',rand(6,10),{add:false,sh:'smoke',grow:14})}
  else if(k==='aimed'){vxAdd({k:'flash',x,y,r:30,l:0.25,c:'210,255,220'});vxAdd({k:'stars',x,y,l:0.25,c:'#e8ffe9',n:10,R:46});vxBurst(x,y,['#ffffff','#9dffb5'],14,260)}
  else if(k==='kick'){vxAdd({k:'stars',x,y,l:0.32,c:'#ffe066',n:12,R:52});vxAdd({k:'flash',x,y,r:30,l:0.25,c:'120,240,240'});vxBurst(x,y,['#5fe0e0','#ffffff','#ffe066'],14,260);S.nums.push({x,y:y-34,txt:'ПЕРЕРВАНО',c:'#5fe0e0',t:0,lbl:true})}
  else if(k==='bash'){vxAdd({k:'stars',x,y,l:0.28,c:'#cfe0ff',n:10,R:44});vxAdd({k:'ring',x,y:y+24,r:10,R:50,l:0.3,c:'#8fb0ff',w:4});vxBurst(x,y,['#ffffff','#8fb0ff'],10,220)}
  else if(k==='bubble'){vxAdd({k:'bubble',b:o.b,l:0.7})}
  else if(k==='zap'){vxBurst(x,y,['#ffffff','#bfeaff'],8,200)}
  else if(k==='crystal'){vxAdd({k:'ice',x,y,l:0.7,n:9,s:1.4,crys:1});vxAdd({k:'flash',x,y,r:40,l:0.3,c:'190,140,255'});vxBurst(x,y,['#c99bff','#7ff3ee','#ffffff'],18,300,{p:{sh:'shard',vr:10}})}
  else if(k==='crystalBig'){vxAdd({k:'flash',x,y,r:80,l:0.4,c:'127,243,238'});vxAdd({k:'ice',x,y,l:0.9,n:12,s:2,crys:1});vxBurst(x,y,['#7ff3ee','#e8fffd','#2fb0c2'],36,420,{p:{sh:'shard',vr:12,g:500}})}
}
function vxRain(e,i){const x=e.x+rand(-16,16),y=footY(e)-rand(4,30);vxAdd({k:'drop',x,y,l:0.32,t:-i*0.07,done0:0})}
function talentTrace(k,from,to){
  if(!ZV)return;
  if(k==='wardCatch'){vxAdd({k,b:to,face:from.x>=to.x?1:-1,l:.54});return}
  const a=tgtPt(from),b=tgtPt(to);
  vxAdd({k,x1:a.x,y1:a.y,x2:b.x,y2:b.y,l:k==='emberLeap'?.42:.28});
}
function vxWave(x,y,c,n,R){for(let i=0;i<n;i++)vxAdd({k:'wave',x,y,r:20,R,l:0.6,t:-i*0.14,c})}
function vxTick(dt){if(!ZV||!S||!S.vx)return;
  for(const f of S.vx){f.t+=dt;if(f.t<0)continue;
    if(f.proj){if(f.b&&!f.b.dead){const q=tgtPt(f.b);f.tx=q.x;f.ty=q.y}
      const k=Math.min(1,f.t/f.l),arc=f.k==='arrow'?Math.sin(k*Math.PI)*Math.min(26,Math.hypot(f.tx-f.x0,f.ty-f.y0)*0.07):0,nx=f.x0+(f.tx-f.x0)*k,ny=f.y0+(f.ty-f.y0)*k-arc;
      if(Math.hypot(nx-f.x,ny-f.y)>0.5)f.ang=Math.atan2(ny-f.y,nx-f.x);f.x=nx;f.y=ny;
      if(f.k==='fire'){for(let i=0;i<(f.big?3:2);i++)vpart(f.x+rand(-3,3),f.y+rand(-3,3),rand(-25,25),rand(-55,-10),rand(0.22,0.42),Math.random()<0.5?'#ffb36b':'#ffe08a',rand(2.5,4.5)*(f.big?1.4:1),{grow:-7})}
      else if(f.k==='frost')vpart(f.x,f.y,rand(-20,20),rand(-20,20),0.35,'#dff4ff',rand(1.5,2.8),{sh:'flake',vr:5});
      else if(f.k==='holy')vpart(f.x,f.y,rand(-15,15),rand(-15,15),0.3,'#ffe9a8',rand(1.5,2.5),{sh:'spark'});
      else if(f.k==='heal')vpart(f.x+Math.cos(f.t*30)*6,f.y+Math.sin(f.t*30)*6,0,-10,0.35,'#9dffb0',2.4);
      else if(f.k==='shadow'){vpart(f.x,f.y,rand(-20,20),rand(-20,20),0.4,'#a070ff',rand(2,3.5));if(Math.random()<0.4)vpart(f.x,f.y,0,0,0.45,'35,15,55',rand(5,8),{add:false,sh:'smoke',grow:8})}
      else if(f.k==='aimed')vpart(f.x,f.y,rand(-10,10),rand(-10,10),0.3,'#d8ffe0',2.2);
      if(k>=1){f.done=1;vxImpact(f.k,f.tx,f.ty,{boom:f.boom,b:f.b})}}
    else if(f.k==='drop'&&!f.hit&&f.t>=f.l){f.hit=1;vxImpact('arrow',f.x,f.y);vxAdd({k:'stuck',x:f.x,y:f.y+6,l:0.8,ang:rand(-0.2,0.2)})}
    else if(f.k==='fall'&&!f.hit&&f.t>=f.l){f.hit=1;vxImpact('crystalBig',f.x,f.y);S.shake=Math.max(S.shake,10)}
    if(!f.proj&&f.t>=f.l)f.done=1}
  S.vx=S.vx.filter(f=>!f.done);
  // ambient: hymn sparkles, rogue flurry wisps, wall shimmer
  if(S.hymn>0)for(const h of alive(S.heroes))if(Math.random()<0.35)vpart(h.x+rand(-14,14),footY(h)-rand(0,60),0,-rand(30,60),0.7,Math.random()<0.5?'#ffe9a8':'#fff6dc',rand(2,3.2),{sh:'spark'});
  for(const h of alive(S.heroes))if(h.ultT>0&&Math.random()<0.6)vpart(h.x+rand(-12,12),bodyY(h)+rand(-20,20),rand(-40,40),rand(-30,10),0.4,Math.random()<0.5?'#c99bff':'#6b3fb0',rand(2,4));
  for(const p of S.vxp){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;if(p.drag){const q=Math.max(0,1-p.drag*dt);p.vx*=q;p.vy*=q}p.r+=p.vr*dt;if(p.grow)p.s=Math.max(0.3,p.s+p.grow*dt)}
  S.vxp=S.vxp.filter(p=>p.t<p.l)}
function glowDot(x,y,r,rgb,a){const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,6.283);cx.fill()}
function drawVXGround(){if(!S.vx)return;if(S.dun==='mines'){crystalGround(cx,S.vx);return}
  for(const f of S.vx){if(f.t<0)continue;const k=f.t/f.l;
    if(f.k==='scorch'){cx.globalAlpha=0.55*(1-k*k);cx.fillStyle='#120a10';cx.beginPath();cx.ellipse(f.x,f.y,f.r,f.r*0.42,0,0,6.283);cx.fill();cx.globalAlpha=1}
    else if(f.k==='ring'){cx.globalAlpha=1-k;cx.strokeStyle=f.c;cx.lineWidth=f.w||3;const r=f.r+(f.R-f.r)*(1-(1-k)*(1-k));cx.beginPath();cx.ellipse(f.x,f.y,r,r*0.42,0,0,6.283);cx.stroke();cx.globalAlpha=1}
    else if(f.k==='wave'){const e=1-(1-k)*(1-k),r=f.r+(f.R-f.r)*e;cx.globalAlpha=(1-k)*0.8;cx.strokeStyle=f.c;cx.lineWidth=6*(1-k)+1;cx.beginPath();cx.ellipse(f.x,f.y,r,r*0.45,0,0,6.283);cx.stroke();cx.globalAlpha=1}
    else if(f.k==='stuck'){cx.globalAlpha=Math.min(1,(1-k)*3);cx.save();cx.translate(f.x,f.y);cx.rotate(f.ang-1.2);cx.strokeStyle='#2b1f36';cx.lineWidth=4;cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,-14);cx.stroke();cx.strokeStyle='#e8d6b0';cx.lineWidth=2;cx.stroke();cx.fillStyle='#62d26f';cx.fillRect(-3,-16,6,4);cx.restore();cx.globalAlpha=1}
    else if(f.k==='cleave'){cx.save();cx.globalAlpha=0.6*(1-k);cx.fillStyle='rgba(230,210,190,.5)';cx.beginPath();cx.moveTo(f.x,f.y);cx.arc(f.x,f.y,f.r*(0.5+0.5*k),f.a-f.w,f.a+f.w);cx.closePath();cx.fill();cx.restore()}
  }}
function drawArrow(x,y,ang,s){cx.save();cx.translate(x,y);cx.rotate(ang);cx.scale(s,s);cx.lineCap='round';cx.strokeStyle='#2b1f36';cx.lineWidth=4.5;cx.beginPath();cx.moveTo(-20,0);cx.lineTo(8,0);cx.stroke();cx.strokeStyle='#ecdcb8';cx.lineWidth=2.2;cx.stroke();
  cx.beginPath();cx.moveTo(15,0);cx.lineTo(5,-4.5);cx.lineTo(5,4.5);cx.closePath();cx.fillStyle='#e8eef8';cx.fill();cx.lineWidth=1.8;cx.strokeStyle='#2b1f36';cx.stroke();
  cx.fillStyle='#62d26f';cx.beginPath();cx.moveTo(-20,0);cx.lineTo(-25,-5);cx.lineTo(-15,-1);cx.closePath();cx.fill();cx.beginPath();cx.moveTo(-20,0);cx.lineTo(-25,5);cx.lineTo(-15,1);cx.closePath();cx.fill();cx.restore()}
function drawVX(){if(!S.vx)return;if(S.dun==='mines'){crystalFX(cx,S.vx,S.vxp,footY,S.meteor);return}const now=performance.now();
  for(const f of S.vx){if(f.t<0)continue;const k=Math.min(1,f.t/f.l);
    if(f.proj){
      const dx=Math.cos(f.ang),dy=Math.sin(f.ang),length=f.big?37:22;
      const tail=cx.createLinearGradient(f.x-dx*length,f.y-dy*length,f.x,f.y);
      tail.addColorStop(0,'transparent');tail.addColorStop(1,'rgba(249,231,192,.65)');
      cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle=tail;cx.lineWidth=f.big?5:3;
      cx.beginPath();cx.moveTo(f.x-dx*length,f.y-dy*length);cx.lineTo(f.x,f.y);cx.stroke();
      glowDot(f.x,f.y,f.big?9:5,'255,244,215',.58);cx.restore();
    }
    switch(f.k){
    case 'ultimate':case 'wardCatch':case 'emberLeap':case 'frostFork':crystalFX(cx,[f],[],footY);break;
    case 'arrow':cx.globalAlpha=0.35;cx.strokeStyle='#e6ffe9';cx.lineWidth=2;cx.beginPath();cx.moveTo(f.x-Math.cos(f.ang)*34,f.y-Math.sin(f.ang)*34);cx.lineTo(f.x,f.y);cx.stroke();cx.globalAlpha=1;drawArrow(f.x,f.y,f.ang,f.big?1.2:1);break;
    case 'aimed':{cx.save();cx.globalCompositeOperation='lighter';const g=cx.createLinearGradient(f.x-Math.cos(f.ang)*90,f.y-Math.sin(f.ang)*90,f.x,f.y);g.addColorStop(0,'rgba(160,255,190,0)');g.addColorStop(1,'rgba(220,255,230,.9)');cx.strokeStyle=g;cx.lineWidth=7;cx.lineCap='round';cx.beginPath();cx.moveTo(f.x-Math.cos(f.ang)*90,f.y-Math.sin(f.ang)*90);cx.lineTo(f.x,f.y);cx.stroke();cx.restore();drawArrow(f.x,f.y,f.ang,1.35);break}
    case 'fire':{cx.save();cx.globalCompositeOperation='lighter';const s=(f.big?1.5:1)*(1+0.12*Math.sin(now/40));glowDot(f.x,f.y,22*s,'255,140,50',0.9);glowDot(f.x,f.y,10*s,'255,230,160',1);cx.restore();cx.fillStyle='#fff6dc';cx.beginPath();cx.arc(f.x,f.y,4*s,0,6.283);cx.fill();break}
    case 'frost':{cx.save();cx.globalCompositeOperation='lighter';glowDot(f.x,f.y,18,'150,210,255',0.8);cx.restore();cx.save();cx.translate(f.x,f.y);cx.rotate(f.ang);cx.beginPath();cx.moveTo(14,0);cx.lineTo(0,-5);cx.lineTo(-12,0);cx.lineTo(0,5);cx.closePath();cx.fillStyle='#e8f8ff';cx.fill();cx.lineWidth=2;cx.strokeStyle='#2b1f36';cx.stroke();cx.fillStyle='#9fd8ff';cx.beginPath();cx.moveTo(14,0);cx.lineTo(0,-5);cx.lineTo(0,0);cx.closePath();cx.fill();cx.restore();break}
    case 'holy':cx.save();cx.globalCompositeOperation='lighter';glowDot(f.x,f.y,15,'255,220,120',0.9);glowDot(f.x,f.y,6,'255,255,230',1);cx.restore();break;
    case 'heal':cx.save();cx.globalCompositeOperation='lighter';glowDot(f.x,f.y,15,'110,255,150',0.85);glowDot(f.x,f.y,6,'230,255,235',1);cx.restore();break;
    case 'shadow':cx.save();cx.globalCompositeOperation='lighter';glowDot(f.x,f.y,20,'150,90,255',0.85);cx.restore();cx.fillStyle='#1d0f30';cx.beginPath();cx.arc(f.x,f.y,5.5,0,6.283);cx.fill();cx.strokeStyle='#d9c2ff';cx.lineWidth=1.5;cx.stroke();break;
    case 'beam':case 'kick':{const a=1-k;cx.save();cx.globalCompositeOperation='lighter';cx.lineCap='round';cx.strokeStyle=f.k==='kick'?`rgba(95,224,224,${a})`:`rgba(143,216,255,${a})`;cx.lineWidth=8*a+1;cx.beginPath();cx.moveTo(f.x1,f.y1);cx.lineTo(f.x2,f.y2);cx.stroke();cx.strokeStyle=`rgba(255,255,255,${a})`;cx.lineWidth=2.5*a;cx.stroke();cx.restore();break}
    case 'zap':{cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle=`rgba(210,240,255,${1-k})`;cx.lineWidth=3;cx.beginPath();cx.moveTo(f.x1,f.y1);const n=7;for(let i=1;i<n;i++){const q=i/n;cx.lineTo(f.x1+(f.x2-f.x1)*q+rand(-9,9),f.y1+(f.y2-f.y1)*q+rand(-9,9))}cx.lineTo(f.x2,f.y2);cx.stroke();cx.restore();break}
    case 'flash':cx.save();cx.globalCompositeOperation='lighter';glowDot(f.x,f.y,f.r*(0.6+0.7*k),f.c,1-k);cx.restore();break;
    case 'slash':{cx.save();cx.translate(f.x,f.y);cx.scale(f.face*f.sz,f.sz);cx.rotate(f.rot);cx.globalAlpha=1-k;const a0=-2.2+k*0.9,a1=0.4+k*0.9;cx.beginPath();cx.arc(0,0,26,a0,a1);cx.arc(5,4,19,a1,a0,true);cx.closePath();cx.fillStyle=f.c;cx.fill();cx.globalCompositeOperation='lighter';cx.globalAlpha=(1-k)*0.6;cx.beginPath();cx.arc(0,0,26,a0,a1);cx.lineWidth=3;cx.strokeStyle='#fff';cx.stroke();cx.restore();break}
    case 'stars':{cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle=f.c;cx.globalAlpha=1-k;cx.lineCap='round';for(let i=0;i<f.n;i++){const a=i/f.n*6.283+0.3,r0=f.R*0.25*(0.4+k),r1=f.R*(0.35+0.65*k)*(i%2?0.7:1);cx.lineWidth=4*(1-k)+1;cx.beginPath();cx.moveTo(f.x+Math.cos(a)*r0,f.y+Math.sin(a)*r0);cx.lineTo(f.x+Math.cos(a)*r1,f.y+Math.sin(a)*r1);cx.stroke()}cx.restore();break}
    case 'ice':{const g=k<0.25?k/0.25:1,fade=k<0.6?1:1-(k-0.6)/0.4;cx.globalAlpha=fade;for(let i=0;i<f.n;i++){const a=i/f.n*6.283+(f.seed=f.seed||rand(0,1)),L=(f.crys?26:18)*f.s*g*(0.7+0.3*((i*37)%5)/5);cx.save();cx.translate(f.x,f.y);cx.rotate(a);cx.beginPath();cx.moveTo(L,0);cx.lineTo(L*0.35,-5*f.s);cx.lineTo(4,0);cx.lineTo(L*0.35,5*f.s);cx.closePath();cx.fillStyle=f.crys?(i%2?'#7ff3ee':'#c99bff'):'#e8f8ff';cx.fill();cx.lineWidth=1.6;cx.strokeStyle='#2b1f36';cx.stroke();cx.restore()}cx.globalAlpha=1;break}
    case 'bubble':{const b=f.b;if(!b||b.dead||!b.v)break;const fy=footY(b),cy=fy-b.v.top*0.47;cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=(1-k)*0.9;cx.strokeStyle='#bfe9ff';cx.lineWidth=3;for(let i=0;i<6;i++){const a=i/6*6.283+k*2;cx.beginPath();cx.arc(b.x+Math.cos(a)*24,cy+Math.sin(a)*34,7+8*k,0,6.283);cx.stroke()}glowDot(b.x,cy,40,'143,216,255',0.35*(1-k));cx.restore();break}
    case 'daggers':{for(let i=0;i<8;i++){const a=i/8*6.283,r=10+f.r*k,x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r*0.6;cx.save();cx.globalAlpha=1-k*k;cx.translate(x,y);cx.rotate(a+k*10);cx.beginPath();cx.moveTo(10,0);cx.lineTo(-2,-3);cx.lineTo(-6,0);cx.lineTo(-2,3);cx.closePath();cx.fillStyle='#e6dcff';cx.fill();cx.lineWidth=1.5;cx.strokeStyle='#2b1f36';cx.stroke();cx.restore()}cx.globalAlpha=1;break}
    case 'pillar':{const b=f.b;if(!b||b.dead)break;const fy=footY(b),a=Math.sin(k*Math.PI);cx.save();cx.globalCompositeOperation='lighter';const g=cx.createLinearGradient(0,fy-150,0,fy);g.addColorStop(0,'rgba(255,230,150,0)');g.addColorStop(0.7,`rgba(255,230,150,${0.45*a})`);g.addColorStop(1,`rgba(255,250,220,${0.7*a})`);cx.fillStyle=g;cx.fillRect(b.x-20,fy-150,40,150);glowDot(b.x,fy,34,'255,230,150',0.6*a);cx.restore();break}
    case 'shieldup':{const b=f.b;if(!b||b.dead||!b.v)break;const y=footY(b)-b.v.top-14-k*26;cx.globalAlpha=Math.min(1,(1-k)*2.5);cx.save();cx.translate(b.x,y);cx.beginPath();cx.moveTo(0,-11);cx.lineTo(10,-7);cx.lineTo(8,5);cx.lineTo(0,12);cx.lineTo(-8,5);cx.lineTo(-10,-7);cx.closePath();cx.fillStyle='#8fb0ff';cx.fill();cx.lineWidth=2.5;cx.strokeStyle='#2b1f36';cx.stroke();cx.fillStyle='#e6eeff';cx.fillRect(-2,-6,4,12);cx.restore();cx.globalAlpha=1;break}
    case 'drop':{const y0=f.y-260,y=y0+(f.y-y0)*k;if(!f.hit)drawArrow(f.x+(1-k)*30,y,1.45,1.1);break}
    case 'fall':{const y0=f.y-300,y=y0+(f.y-y0)*k*k;cx.save();cx.globalCompositeOperation='lighter';glowDot(f.x,y,40,'127,243,238',0.7);cx.restore();cx.save();cx.translate(f.x,y);cx.beginPath();cx.moveTo(0,22);cx.lineTo(-12,-6);cx.lineTo(0,-30);cx.lineTo(12,-6);cx.closePath();cx.fillStyle='#80f2ec';cx.fill();cx.lineWidth=3;cx.strokeStyle='#2b1f36';cx.stroke();cx.fillStyle='#e8fffd';cx.fillRect(-5,-18,4,22);cx.restore();break}
    case 'spike':{const g=k<0.18?k/0.18:1,fade=k<0.65?1:1-(k-0.65)/0.35,h=34*f.s*g;cx.globalAlpha=fade;cx.save();cx.translate(f.x,f.y);cx.fillStyle='rgba(10,6,20,.35)';cx.beginPath();cx.ellipse(0,0,10*f.s,4*f.s,0,0,6.283);cx.fill();cx.beginPath();cx.moveTo(-9*f.s,0);cx.lineTo(-3*f.s,-h);cx.lineTo(4*f.s,-h*0.8);cx.lineTo(9*f.s,0);cx.closePath();cx.fillStyle=f.c1||'#80f2ec';cx.fill();cx.lineWidth=2.2;cx.strokeStyle='#2b1f36';cx.stroke();cx.fillStyle=f.c2||'#e8fffd';cx.globalAlpha=fade*0.8;cx.fillRect(-4*f.s,-h*0.8,2.5*f.s,h*0.7);cx.restore();cx.globalAlpha=1;break}
    }}
  for(const p of S.vxp){const a=Math.max(0,1-p.t/p.l);cx.globalAlpha=a;if(p.add)cx.globalCompositeOperation='lighter';
    if(p.sh==='smoke'){cx.globalAlpha=a*0.45;glowDot(p.x,p.y,p.s,p.c,0.9)}
    else if(p.sh==='plus'){cx.fillStyle=p.c;cx.fillRect(p.x-p.s,p.y-p.s*0.3,p.s*2,p.s*0.6);cx.fillRect(p.x-p.s*0.3,p.y-p.s,p.s*0.6,p.s*2)}
    else if(p.sh==='flake'||p.sh==='spark'){cx.strokeStyle=p.c;cx.lineWidth=1.5;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.beginPath();cx.moveTo(-p.s*1.6,0);cx.lineTo(p.s*1.6,0);cx.moveTo(0,-p.s*1.6);cx.lineTo(0,p.s*1.6);cx.stroke();cx.restore()}
    else if(p.sh==='shard'){cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.beginPath();cx.moveTo(0,-p.s*1.8);cx.lineTo(p.s*0.8,0);cx.lineTo(0,p.s*1.8);cx.lineTo(-p.s*0.8,0);cx.closePath();cx.fillStyle=p.c;cx.fill();cx.restore()}
    else{cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s,0,6.283);cx.fill()}
    cx.globalCompositeOperation='source-over'}
  cx.globalAlpha=1;
  // incoming meteor
  if(S.meteor){const m=S.meteor,k=clamp(1-m.t/0.8,0,1),x=m.x+(1-k)*170,y=m.y-(1-k)*330;
    for(let i=1;i<6;i++){const q=Math.max(0,k-i*0.05),tx=m.x+(1-q)*170,ty=m.y-(1-q)*330;cx.save();cx.globalCompositeOperation='lighter';glowDot(tx,ty,26-i*3,'255,120,40',0.35);cx.restore()}
    cx.save();cx.globalCompositeOperation='lighter';glowDot(x,y,46,'255,140,50',0.9);glowDot(x,y,20,'255,240,190',1);cx.restore();cx.fillStyle='#5a3a2a';cx.beginPath();cx.arc(x,y,11,0,6.283);cx.fill();cx.lineWidth=2.5;cx.strokeStyle='#2b1f36';cx.stroke()}
}
function heroStats(role,eq=G.eq[role]){const TL=talFx(G.spec[role]),s0=statsFor(role,eq);return{TL,st:{...s0,dmgMul:s0.dmgMul*TL.fx.dmg,hpMul:s0.hpMul*TL.fx.hp,heal:s0.heal*TL.fx.heal,aspd:s0.aspd*TL.fx.aspd,dr:Math.min(0.6,s0.dr+TL.fx.dr),crit:s0.crit+TL.fx.crit,ult:s0.ult*TL.fx.ultc,kick:s0.kick*TL.fx.kick}}}
function mkHero(role){const sp=SPECS[G.spec[role]]||SPECS[DEF_SPEC[role]],c=CLS[role],d=Object.assign({},sp,{n:c.n,l:c.l,c:c.c}),{TL,st}=heroStats(role),max=Math.round(d.hp*st.hpMul);
  return{role,R:sp.R,spec:sp,sp,mastery:chosenMastery(G.spec[role]),tf:TL.fx,tl:TL.flags,tn:Object.fromEntries(talPick(G.spec[role]).map(t=>[t.flag,t.n])),talRoom:{},frenzyT:0,sk:sp.sk.map(id=>SKILLS[id]),ultId:sp.ult,ultN:ULTS[sp.ult].n,d,st,x:0,y:0,hp:max,max,r:17,cd:rand(0,0.5),tgt:null,focus:null,ult:0.35,ultT:0,kickCd:0,dead:false,hold:0,mv:null,fear:0,fdx:0,fdy:0,shield:0,flash:0,swing:0,kickBuff:false,hits:0,heals:0,inv:0,heart:false,skT:[rand(1,3),rand(2,4)],hot:0,hotR:0,kickOrder:null,dashA:null,castFx:0,skFlash:[0,0]}}
function mkEnemy(t,x,y,hpK){const d=EDEF[t],max=Math.round(d.hp*S.hpMul*(d.boss&&S.afx.includes('tyr')?1.3:1)*(!d.boss&&!d.fore&&!d.static&&S.afx.includes('fort')?1.2:1)*(hpK||1));
  return{t,d,x,y,hp:max,max,r:d.r,cd:rand(0.4,1.1),tgt:null,cast:null,castCd:rand(0.6,1.6),bolts:0,taunted:false,flash:0,bol:1,abil:3.5,ab:null,clv:4.5,last:'',split:[0.6,0.3],a:Math.PI/2,burn:0,burnD:0,dead:false,stun:0,
    parts:d.parts?{horn:{n:'Ріг',hp:max*0.18,max:max*0.18,broken:false},back:{n:'Спина',hp:max*0.18,max:max*0.18,broken:false}}:null}}
function mkPet(owner,temp){return{owner,x:owner.x+24,y:owner.y+8,r:11,cd:0.6,temp:temp||0,frenzy:0,face:1,tgt:null,pet:true,d:{n:'Вовк',c:'#a89a8c'}}}
function petUpdate(p,dt){const o=p.owner;if(p.temp){p.temp-=dt;if(p.temp<=0){p.gone=true;if(ZV)vxImpact('shadow',p.x,p.y-10);return}}
  if(o.dead){p.tgt=null;return}p.frenzy-=dt;p.cd-=dt;const foes=alive(S.enemies).filter(targetable);
  if(S.phase!=='fight'||!foes.length){moveTo(p,o.x+24,o.y+10,190,dt);p.tgt=null;return}
  let t=o.tgt&&targetable(o.tgt)?o.tgt:o.focus&&targetable(o.focus)?o.focus:null;if(!t)t=nearest(p,foes);p.tgt=t;
  if(dist(p,t)>t.r+p.r+6){moveTo(p,t.x+(p.x<t.x?-1:1)*(t.r+p.r+2),t.y+6,185,dt);return}
  if(p.cd<=0){p.cd=p.frenzy>0?0.45:0.95;dealDmg(t,o.d.dmg*o.st.dmgMul*(p.temp?0.5:0.75)*(o.tl&&o.tl.has('petDmg')?1.4:1),o,{tag:p.temp?'Зграя':'Вовк',px:p.x,py:p.y,quiet:p.temp>0});if(ZV&&p.v){ZV.act(p.v,'attack');vxSlash(p,t,'#e8e0d8',0.7)}}}
function chainHeal(h,first){let cur=first,done=[first];healHero(h,first,h.d.heal,'Ланцюгове лікування');
  for(const k of (h.tl&&h.tl.has('chain4')?[0.6,0.4,0.3]:[0.6,0.4])){const nx=alive(S.heroes).filter(o=>!done.includes(o)&&o.hp<o.max*0.97).sort((a,b)=>dist(a,cur)-dist(b,cur))[0];if(!nx)break;
    if(ZV)vxAdd({k:'beam',x1:cur.x,y1:bodyY(cur),x2:nx.x,y2:bodyY(nx),l:0.25});healHero(h,nx,h.d.heal*k,'Ланцюгове лікування');done.push(nx);cur=nx}}
function totemsTick(dt){for(const tm of S.totems){tm.t-=dt;tm.tick-=dt;const o=tm.owner;if(tm.k==='earth'||(tm.k==='spring'&&o.tl&&o.tl.has('springDR')))S.partyDR=Math.max(S.partyDR,0.05);
    if(tm.tick<=0){tm.tick=1;if(tm.k==='earth'){for(const e of alive(S.enemies))if(!e.d.caster&&Math.hypot(e.x-tm.x,e.y-tm.y)<170){e.taunted=true;e.tgt=o.dead?e.tgt:o}}
      else for(const h of alive(S.heroes)){if(!tm.cleansed&&o.tl.has('totemCleanse')&&(h.fear>0||h.charm)){h.fear=0;h.charm=null;procTalent(o,'totemCleanse',h)}healHero(o,h,h.max*0.022*(tm.pow||1)*(o.st.asp.has('rain')?1.5:1),'Тотем джерела');if(ZV&&Math.random()<0.6)vpart(h.x+rand(-10,10),footY(h)-rand(10,50),0,-40,0.6,'#9dffe0',3,{sh:'plus'})}tm.cleansed=true}}
  S.totems=S.totems.filter(t=>t.t>0)}
function drawTotems(){for(const tm of S.totems){const a=Math.min(1,tm.t*2),pu=0.5+0.5*Math.sin(performance.now()/200);cx.globalAlpha=a;
  cx.strokeStyle=tm.k==='earth'?`rgba(201,164,106,${0.35+0.2*pu})`:`rgba(125,255,208,${0.35+0.2*pu})`;cx.lineWidth=2;cx.setLineDash([6,6]);cx.beginPath();cx.ellipse(tm.x,tm.y,tm.k==='earth'?170:120,(tm.k==='earth'?170:120)*0.42,0,0,6.283);cx.stroke();cx.setLineDash([]);
  cx.fillStyle='rgba(10,6,20,.35)';cx.beginPath();cx.ellipse(tm.x,tm.y,12,4,0,0,6.283);cx.fill();
  cx.fillStyle='#7a5434';cx.strokeStyle='#2b1f36';cx.lineWidth=2.5;rr(tm.x-5,tm.y-38,10,38,3);cx.fill();cx.stroke();
  cx.fillStyle=tm.k==='earth'?'#9a8f86':'#5fd0b4';cx.beginPath();cx.moveTo(tm.x-10,tm.y-36);cx.lineTo(tm.x-7,tm.y-52);cx.lineTo(tm.x+7,tm.y-52);cx.lineTo(tm.x+10,tm.y-36);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle=tm.k==='earth'?'#ffcf4a':'#e8fffd';cx.fillRect(tm.x-5,tm.y-47,3,3);cx.fillRect(tm.x+2,tm.y-47,3,3);
  if(ZV){cx.save();cx.globalCompositeOperation='lighter';glowDot(tm.x,tm.y-44,22,tm.k==='earth'?'255,190,90':'110,255,210',0.4+0.2*pu);cx.restore()}cx.globalAlpha=1}}
function partyIssue(){const P=G.party,R=P.map(c=>SPECS[G.spec[c]].R);if(P.length!==5)return'У загоні має бути 5 героїв (зараз '+P.length+')';
  const t=R.filter(r=>r==='tank').length,hl=R.filter(r=>r==='heal').length;if(t!==1)return t?'У загоні два танки — потрібен рівно один':'У загоні немає танка';if(hl!==1)return hl?'У загоні два хіли — потрібен рівно один':'У загоні немає хіла';return null}
function partyHeroes(){const hs=G.party.slice().sort((a,b)=>ROLE_RANK[(SPECS[G.spec[a]]).R]-ROLE_RANK[(SPECS[G.spec[b]]).R]).map(r=>mkHero(r)),cnt={};for(const h of hs){h.ri=cnt[h.R]=(cnt[h.R]===undefined?0:cnt[h.R]+1);[h.x,h.y]=home(h)}return hs}
const tankH=()=>S.heroes.find(h=>h.R==='tank')||S.heroes[0];
const ATKA=h=>h.sp.atk==='melee'?'attack':h.sp.atk==='arrow'?'shoot':'cast';
function mkStats(){const o={dmg:{},ab:{},heal:{},hab:{},shield:{},taken:{},tab:{},kicks:{},deaths:[]};for(const r of CLASS_IDS){o.dmg[r]=0;o.ab[r]={};o.heal[r]=0;o.hab[r]={};o.shield[r]=0;o.taken[r]=0;o.tab[r]={};o.kicks[r]=0}return o}
function curDun(){const id=S&&S.dun||G.dun;return DUNGEONS.find(d=>d.id===id)||DUNGEONS[0]}
function start(L,rv){
  const dun=rv?DUNGEONS.find(d=>d.id===rv.dun):G.tut?(DUNGEONS.find(d=>d.id===G.dun)||DUNGEONS[0]):DUNGEONS[0],seed=rv?rv.seed:(Math.random()*2147483647)|0;
  if(G.tut)seen('runs');
  S={L,dun:dun.id,seed,rooms:dun.id==='mines'?genRun(dun,L,seed,!G.tut):G.tut?genRun(dun,L,seed):dun.rooms,objs:[],ev:null,buff:{},wave:null,wither:0,t:0,limit:routeLimit(L,dun.id,!G.tut),roomChoices:{},pen:0,penT:0,log:[],rings:[],vx:[],vxp:[],pets:[],totems:[],st:mkStats(),paused:false,userPaused:false,tut:G.tut?null:{done:{},step:null},marks:[],soaks:[],cmdCd:0,taps:[],slowT:0,fires:[],tankDR:0,partyDR:0,deaths:0,wipes:0,roomWipes:0,kicks:0,missed:0,over:0,result:null,shake:0,stop:0,
    hpMul:Math.pow(1.15,L-1)*(G.tut?1:0.8),dmgMul:Math.pow(1.1,L-1)*(G.tut?1:0.6),afx:afxFor(L).map(a=>a.id),mechOk:0,explT:5,rev:rv&&rv.prev?rv.prev:null,splits:[],reinf:{},
    room:0,phase:'fight',pt:0,heroes:partyHeroes(),enemies:[],zones:[],pud:[],proj:[],fx:[],nums:[],drops:[],later:[],loot:[],
    wall:0,hymn:0,hero:0,heroLeft:1,meteor:null};
  S.training=!G.tut;S.journeyStart=getJourneyRank();S.boons=[];S.chosenRooms=[];S.echoUsed=new Set();
  $('draftOverlay').hidden=true;
  for(const h of S.heroes)if(h.sp.pet)S.pets.push(mkPet(h));
  spawnRoom();mode='fight';drag=null;panel='camp';for(const s of SCREENS)$(s).classList.remove('on');campOn=false;
}
/* ---------- run generator: every key is a new set of packs, elites, objects and events ---------- */
function shuf(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function packList(dun,budget,r){const g=dun.gen,out=[];let b=budget;
  if(budget>=6&&r()<0.55){out.push(g.big);b-=THREAT.big}
  const nc=Math.min(budget>=6&&r()<0.5?2:1,Math.floor(b/THREAT.caster));for(let i=0;i<nc;i++){out.push(g.caster);b-=THREAT.caster}
  const ns=Math.floor(r()*3);for(let i=0;i<ns&&b>=THREAT.stalker+THREAT.melee;i++){out.push(g.stalker);b-=THREAT.stalker}
  while(b>=0.9){out.push(g.melee);b-=THREAT.melee}
  if(!out.some(t=>t===g.melee||t===g.big))out.push(g.melee);
  return out}
const FORMS=['wedge','line','split','scatter'];
function formation(dun,list,r,cy=0){const g=dun.gen,front=list.filter(t=>t!==g.caster),back=list.filter(t=>t===g.caster),f=FORMS[Math.floor(r()*FORMS.length)],out=[];
  const jit=()=>(r()-0.5)*22;
  front.sort((a,b)=>(b===g.big?1:0)-(a===g.big?1:0));
  front.forEach((t,i)=>{let x,y;const n=front.length,k=i-(n-1)/2;
    if(f==='wedge'){x=270+k*58;y=300-Math.abs(k)*26}
    else if(f==='line'){x=270+k*64;y=292}
    else if(f==='split'){const side=i%2?1:-1,j=Math.floor(i/2);x=270+side*(95+j*42);y=285+j*18}
    else{x=150+r()*240;y=245+r()*70}
    out.push([t,Math.round(x+jit()),Math.round(y+jit()+cy)])});
  back.forEach((t,i)=>{const n=back.length,x=n===1?(f==='split'?270:150+r()*240):(i?390:150);out.push([t,Math.round(x+jit()),Math.round(212+jit()*0.5+cy)])});
  return out}
function genRun(dun,L,seed,tutorial=false){if(dun.id==='mines')return buildMinesRoute({seed,level:L,tutorial,bf:BF,elite:ELITE.map(e=>e.id)});if(dun.id==='temple')return buildTempleRoute({seed,level:L,bf:BF});if(dun.id==='crypt')return buildCryptRoute({seed,level:L,bf:BF});const r=rng(seed),names=shuf(dun.names.slice(),r),miniAt=r()<0.5?1:2,budgets=[4.5,6,8],rooms=[];let bi=0,evs=shuf(['ambush','goblin','cave','runner','chest'],r),evN=0;const evMax=L>=5?3:2;
  const objKinds=()=>r()<0.3?'shrine':dun.obj;
  for(let i=0;i<5;i++){
    if(i===4){rooms.push({n:dun.bossRoom,mobs:[[dun.boss,270,260]],obj:r()<0.5?[{k:'shrine',x:BF.x+70+r()*80,y:BF.y+BF.h-170}]:[],ev:L>=6&&r()<Math.min(0.45,0.05*L)?EV_OPP[Math.floor(r()*2)]:null});continue}
    if(i===miniAt){const g=dun.gen;rooms.push({n:EDEF[g.mini].n,mobs:[[g.mini,270,290],[g.caster,r()<0.5?160:380,215]],obj:r()<0.5?[{k:objKinds(),x:r()<0.5?BF.x+70:BF.x+BF.w-70,y:BF.y+260+r()*120}]:[]});continue}
    const budget=budgets[bi++]*(0.92+r()*0.16),room={n:names[i],obj:[]};
    const ev=evN<evMax&&r()<0.5?evs[evN++]:null;room.ev=ev;
    // dilemma: a threat and an opportunity in the same room
    if(ev&&L>=4&&r()<0.35){const pool=(EV_OPP.includes(ev)?['runner','ambush']:EV_OPP).filter(k=>k!==ev);room.ev2=pool[Math.floor(r()*pool.length)]}
    const amb=ev==='ambush'||room.ev2==='ambush';
    const list=packList(dun,amb?budget*0.62:budget,r);room.mobs=formation(dun,list,r);
    if(amb)room.wave=packList(dun,budget*0.5,r);
    if(r()<Math.min(0.7,0.3+0.03*L)){const cand=room.mobs.filter(m=>m[0]!==dun.gen.caster);const m=cand[Math.floor(r()*cand.length)];if(m){const n=L>=10?2:1,ids=shuf(ELITE.map(e=>e.id),r).slice(0,n);m[3]=ids}}
    if(r()<0.55)room.obj.push({k:objKinds(),x:r()<0.5?BF.x+64+r()*60:BF.x+BF.w-64-r()*60,y:BF.y+230+r()*160});
    rooms.push(room)}
  return rooms}
function makeElite(e,ids){e.elite=ids;e.max=Math.round(e.max*2);e.hp=e.max;e.r=Math.round(e.r*1.15);e.title=ids.map(id=>ELITE.find(a=>a.id===id).n).join(' ')+' '+e.d.n.toLowerCase();e.ec=ELITE.find(a=>a.id===ids[0]).c}
function spawnRoom(){const R=S.rooms[S.room];S.wave=null;S.templeHits=[];S.templeNotice=null;S.crystalBeat=null;S.soloT=0;S.ultBeat=null;S.commandCue=null;S.enemies=R.mobs.map(([t,x,y,el])=>{const e=mkEnemy(t,x,y);if(el)makeElite(e,el);return e});S.phase='fight';
  if(R.beat==='interrupt'){const c=S.enemies.find(e=>e.d.caster);if(c){c.bolts=2;c.castCd=3.25}}
  if(R.beat==='temple-song'){const e=S.enemies.find(e=>e.t==='siren');if(e){e.bolts=2;e.castCd=3.5}}
  if(R.beat==='temple-mend'){const e=S.enemies.find(e=>e.t==='priest');if(e){e.bubT=5;e.mendT=7}}
  if(R.beat==='temple-shell'){const e=S.enemies.find(e=>e.t==='turtle');if(e)e.shT=5}
  if(R.beat==='temple-throne'){const e=S.enemies.find(e=>e.t==='naga');if(e){e.abil=4;e.opening='wave'}}
  if(R.beat==='crypt-raise'){const e=S.enemies.find(e=>e.t==='necro');if(e){e.bolts=2;e.castCd=3.4}}
  if(R.beat==='crypt-execution'){const e=S.enemies.find(e=>e.t==='exec');if(e)e.exT=5.8}
  if(R.beat==='crypt-throne'){const e=S.enemies.find(e=>e.t==='lord');if(e){e.abil=4;e.opening='spikes'}}
  if(R.beat==='foreman'){const f=S.enemies.find(e=>e.d.fore);if(f){f.clv=4.5;f.callT=7}}
  S.zones=[];S.marks=[];S.soaks=[];S.objs=(R.obj||[]).map(o=>{const spent=o.choice&&!!S.roomChoices[S.room+':'+o.choice];return {...o,used:!!spent,gone:!!spent,t:0}});S.ev=null;
  for(const h of S.heroes){h.heart=false;h.focus=null;h.kickOrder=null;h.talRoom={};h.stepEcho=false;h.lastVenomTarget=null}
  S.ev=mkEv(R.ev,R);S.ev2=mkEv(R.ev2,R);
  if(S.reinf&&S.reinf[S.room]){const ids=S.reinf[S.room],boss=S.enemies.find(e=>e.d.boss),e=mkEnemy(curDun().gen.melee,boss?boss.x+(Math.random()<0.5?-90:90):270,boss?boss.y+70:300);makeElite(e,ids);e.reinf=true;S.enemies.push(e);S.later.push({t:0.8,f:()=>{if(!e.dead)say('Підмога від гонця: '+e.title,'#ff6b6b')}})}
  if(S.room===S.rooms.length-1&&hasBoon('shell'))for(const h of alive(S.heroes)){
    const v=h.max*.26;h.shield=Math.max(h.shield,v);addH(h.role,'Світло під бронею',v);
    if(ZV)vxImpact('bubble',h.x,bodyY(h),{b:h});
  }
  splitStart(R);
  for(const h of alive(S.heroes))fireMastery(h,'room');
  const el=S.enemies.find(e=>e.elite&&!e.reinf),evn=k=>k==='cave'?curDun().cave:EVENTS[k].n,evs=[R.ev,R.ev2].filter(Boolean);
  if(R.beat){S.roomIntro={at:S.t,name:R.n,boss:S.room===S.rooms.length-1,events:R.goal&&R.beat!=='boss'?R.goal:evs.map(evn).join(' + ')};banner=null;if(S.roomIntro.boss&&S.dun==='mines')sfx('crystal_gate')}
  else say(R.n+(evs.length?' · '+evs.map(evn).join(' + '):''),R.ev?EVENTS[R.ev].c:'#f3f0fa');lg('Кімната '+(S.room+1)+': '+R.n+(evs.length?' ('+evs.map(evn).join(', ')+')':''),'#f3f0fa');
  if(el)S.later.push({t:1.6,f:()=>{if(!el.dead){say('Еліта: '+el.title,el.ec);lg('Еліта: '+el.title+' — '+el.elite.map(id=>ELITE.find(a=>a.id===id).d).join(', '),el.ec)}}})}

function num(x,y,txt,c,big){S.nums.push({x,y,txt:String(txt),c,t:0,big:!!big})}
function burst(x,y,c,k,sp){for(let i=0;i<k;i++){const a=rand(0,6.283),v=rand(sp*0.3,sp);S.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:rand(0.25,0.55),c,s:rand(2,5)})}}
function say(txt,c){banner={txt,c:c||'#f3f0fa',t:0}}
function lg(txt,c){if(S)S.log.push({t:S.t,txt,c:c||'#c2bbdb'})}
function addD(role,tag,v){if(!S||!role||!(v>0))return;S.st.dmg[role]+=v;S.st.ab[role][tag]=(S.st.ab[role][tag]||0)+v}
function addH(role,tag,v,sh){if(!S||!role||!(v>0))return;(sh?S.st.shield:S.st.heal)[role]+=v;const k=sh?tag+' (щит)':tag;S.st.hab[role][k]=(S.st.hab[role][k]||0)+v}
function ring(x,y,r,c){S.rings.push({x,y,r,c,t:0})}
const alive=a=>a.filter(o=>!o.dead);
function moveTo(o,x,y,sp,dt){const dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy);if(d<2)return true;const s=Math.min(d,sp*dt);o.x+=dx/d*s;o.y+=dy/d*s;return d-s<3}
const inBF=o=>{o.x=clamp(o.x,BF.x+18,BF.x+BF.w-18);o.y=clamp(o.y,BF.y+56,BF.y+BF.h-16)};
function puddle(x,y){if(S.afx.includes('corr'))S.pud.push({x:clamp(x,BF.x+30,BF.x+BF.w-30),y:clamp(y,BF.y+70,BF.y+BF.h-30),r:38,t:9})}

function dmgHero(h,d,dot,src,cause){
  if(!h||h.dead||S.over||h.inv>0)return;if(h.bub&&cause!=='Бульбашка (лопнула)')return;let m=Math.max(0.2,1-h.st.dr-(h.R==='tank'&&S.tankDR>0?0.2:0)-(S.partyDR>0?0.2:0));if(h.stoneT>0)m*=0.3;if(S.wall>0)m*=0.5;if(S.buff.dr>0)m*=0.7;d*=m;
  if(h.tl&&h.tl.has('thorns')&&h.shield>0&&src&&!dot&&!src.dead&&src.d&&!src.role&&!src.pet)dealDmg(src,h.d.dmg*h.st.dmgMul*1.5,h,{tag:'Шипи',quiet:true});
  if(!dot&&h.hp-Math.max(0,d-h.shield-masteryWardValue(h))<h.max*.35){
    const guard=S.heroes.find(o=>o!==h&&!o.dead&&!o.bub&&o.tl.has('intercept')&&!o.talRoom.intercept);
    if(guard){const absorbed=Math.min(d*.55,h.max*.24);guard.talRoom.intercept=true;d-=absorbed;addH(guard.role,guard.tn.intercept,absorbed,true);procTalent(guard,'intercept',h);talentTrace('wardCatch',src||guard,h)}
    if(h.tl.has('guardBreak')&&!h.talRoom.guardBreak&&talentWard(h,h,.24,'guardBreak'))h.talRoom.guardBreak=true;
    const rune=S.heroes.find(o=>o!==h&&!o.dead&&!o.bub&&o.tl.has('wardRescue')&&!o.talRoom.wardRescue);
    if(rune&&wardFrom(rune,h,.17,rune.tn.wardRescue)){rune.talRoom.wardRescue=true;procTalent(rune,'wardRescue',h)}
  }
  const cap=masteryWardValue(h);if(cap>0){const a=Math.min(cap,d);h.masterWard.n-=a;d-=a}
  const oldShield=h.shield;
  if(h.shield>0){const a=Math.min(h.shield,d);h.shield-=a;d-=a}
  h.hp-=d;
  const beacon=h.beaconWard;
  if(oldShield>0&&!h.shield&&beacon){h.beaconWard=null;if(beacon.until>S.t&&h.hp>0&&!beacon.by.dead){healHero(beacon.by,h,h.max*.10,beacon.by.tn.beaconPulse);procTalent(beacon.by,'beaconPulse',h)}}const cs=cause||(src?'Удар · '+src.d.n:'Невідомо');if(d>0){S.st.taken[h.role]+=d;S.st.tab[h.role][cs]=(S.st.tab[h.role][cs]||0)+d}
  if(!dot&&d>0){h.flash=0.12;if(d>=h.max*0.2)num(h.x,h.y-26,'-'+Math.round(d),'#ff6b6b')}
  if(src&&!dot&&h.st.asp.has('retal')&&Math.random()<0.15&&!src.dead){shot(h,src,'#8fb0ff',3);dealDmg(src,h.d.dmg*h.st.dmgMul,h,{tag:'Відплата'})}
  if(h.hp<=0){
    if(h.st.myth.has('heart')&&!h.heart){h.heart=true;h.hp=1;h.inv=4;say('Серце гори: Страж невразливий 4 с','#ff7aa8');lg('Серце гори врятувало Стража від: '+cs,'#ff7aa8');burst(h.x,h.y,'#ff7aa8',20,240);return}
    sfx('death');h.hp=0;h.dead=true;h.mv=null;h.hold=0;h.focus=null;S.deaths++;if(h.job){const o=h.job.o;o.claimed=null;o.used=false;h.job=null}{const sp=curSp();if(sp){sp.deaths++;sp.cause[cs]=(sp.cause[cs]||0)+1;if(!S.tut)sp.pen+=DEATH_PEN}}if(!S.tut){S.limit-=DEATH_PEN;S.pen+=DEATH_PEN;S.penT=1.6}S.st.deaths.push({t:S.t,role:h.role,cause:cs});lg(h.d.n+' '+died(h)+' — '+cs,'#ff6b6b');say(h.d.n+' '+died(h),'#ff6b6b');burst(h.x,h.y,h.d.c,22,260);S.shake=Math.max(S.shake,8)}
}
function healHero(src,t,a,tag){if(!t||t.dead)return;sfx('heal');a*=src.st.heal*(S.wither>0?0.5:1);const miss=t.max-t.hp,over=Math.max(0,a-miss);if(a>0&&t.hp<t.max*.35&&tag!=='Тотем джерела'&&src.tl.has('rescueWard')&&!src.talRoom.rescueWard&&talentWard(src,t,.18,'rescueWard'))src.talRoom.rescueWard=true;t.hp=Math.min(t.max,t.hp+a);addH(src.role,tag||'Лікування',Math.min(a,miss));
  if(src.st.asp.has('chalice')&&over>0){const sh=Math.min(t.max*0.25-t.shield,over);if(sh>0){t.shield+=sh;addH(src.role,'Чаша надлишку',sh,true)}}num(t.x,t.y-26,'+'+Math.round(a),'#7dffa0');
  if(src.st.myth.has('tear')){const e=alive(S.enemies).find(o=>o.tgt===t);if(e){shot(t,e,'#ffd6e8',3);dealDmg(e,a*0.5,src,{tag:'Сльоза світанку'})}}
  src.heals++;if(src.st.asp.has('dawn')&&src.heals%4===0){for(const o of alive(S.heroes))if(o!==t){const v=Math.min(o.max-o.hp,a*0.4);o.hp+=v;addH(src.role,'Аспект Світанку',v)}burst(src.x,src.y,'#fff3b0',16,220)}}
function impactPose(target, duration, tint){
  if(!ZV||!target.v)return;
  target.v.poseHoldUntil=performance.now()+duration;
  const x=target.x,y=bodyY(target);
  vxAdd({k:'flash',x,y,r:15,l:.11,c:tint});
  vxAdd({k:'stars',x,y,n:6,R:22,l:.15,c:'rgb('+tint+')'});
}
function checkCrystalPhase(e){
  if(S.dun==='mines'&&e.d.boss&&e.hp>0&&e.hp<=e.max*.5&&!e.crystalAwake){
    e.crystalAwake=true;S.crystalBeat={x:e.x,y:e.y,t:S.t,phase:true};
    lg('Серце Кристалорога прокинулося','#d6a5ff');sfx('crystal_phase');
    S.shake=Math.max(S.shake,5);
  }
}
function templeHit(e,kind,src=null,y=bodyY(e)){
  if(S.dun!=='temple')return;
  if(kind==='hit'||kind==='guard'){if((e.templeHitAt??-1)+.14>S.t)return;e.templeHitAt=S.t}
  S.templeHits=S.templeHits.filter(h=>S.t-h.at<.35);
  if(S.templeHits.length>=24)S.templeHits.shift();
  S.templeHits.push({x:e.x,y,at:S.t,kind,side:src&&src.x>e.x?-1:1});
}
function templeNotice(text,good=true){if(S.dun==='temple')S.templeNotice={text,good,at:S.t}}
function dealDmg(e,d,src,o){
  if(!e||e.dead)return 0;o=o||{};let crit=false;
  if(e.immune){if(!o.quiet&&Math.random()<0.25)num(e.x+rand(-12,12),e.y-e.r-10,'імун','#c2bbdb');return 0}
  if(e.shellUp>0)d*=0.2;
  if(e.vuln>0||e.masterFrayUntil>S.t)d*=1+Math.max(e.vuln>0?(e.vulnK||.5):0,e.masterFrayUntil>S.t?(e.masterFrayAbs||0):0);
  if(!src||!src.st){}else if(S.buff.dmg>0)d*=1.3;
  if(e.elite===undefined&&!e.d.boss&&S.enemies.some(o=>o!==e&&!o.dead&&o.elite&&o.elite.includes('ward')&&dist(o,e)<150))d*=0.5;
  if(src&&src.st){d*=S.hero>0?1.3:1;if(src.tl&&src.tl.has('enrage')&&src.hp<src.max*0.5)d*=1.25;if(src.ultT>0&&src.ultId==='berserk')d*=1.6;if(e.d.boss)d*=src.st.boss;if(e.hp<e.max*0.35)d*=src.st.exec;
    if(!o.nocrit&&(o.crit||Math.random()<src.st.crit)){crit=true;d*=1+src.st.critd;sfx('crit')}}
  d=Math.round(d);const hb=e.hp;e.hp-=d;if(src&&src.role)addD(src.role,o.tag||curTag||'Автоатака',Math.min(d,Math.max(0,hb)));e.flash=0.07;if(!o.quiet&&crit)num(e.x+rand(-10,10),e.y-e.r-10,d,'#ffb347');
  if(S.dun==='temple'&&src?.role&&d>0&&!e.d.static){templeHit(e,e.shellUp>0?'guard':crit?'crit':'hit',src);if(crit&&e.v)e.v.poseHoldUntil=performance.now()+45}
  else if(crit)impactPose(e,45,'255,197,107');
  if(src&&src.st&&src.st.leech>0&&!src.dead){const v=Math.min(src.max-src.hp,d*src.st.leech);src.hp+=v;addH(src.role,'Вампіризм',v)}
  if(crit&&src&&src.st.myth.has('nameless'))src.kickCd=0;
  if(src&&src.tl&&src.tl.has('atone')&&d>0&&!src.dead){const o=alive(S.heroes).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(o&&o.hp<o.max){const v=Math.min(o.max-o.hp,d*0.2);o.hp+=v;addH(src.role,'Спокута',v)}}
  if(e.parts&&src){const rel=Math.abs(adiff(Math.atan2((o.py??src.y)-e.y,(o.px??src.x)-e.x),e.a)),p=rel<1.0?e.parts.horn:rel>2.15?e.parts.back:null;
    if(p&&!p.broken){p.hp-=d;if(p.hp<=0){p.broken=true;S.mechOk++;const bonus=Math.round(e.max*0.05);e.hp-=bonus;if(src.role)addD(src.role,'Злам частини',bonus);sfx('break');lg('Злам: '+p.n.toLowerCase()+' ('+(src.d?src.d.n:'')+')','#5fe0e0');e.stun=2.5;e.ab=null;e.cast=null;
      if(S.dun==='mines'&&e.d.boss)S.crystalBeat={x:e.x,y:e.y,t:S.t,phase:false};
      num(e.x,e.y-70,'ЗЛАМ +'+bonus,'#5fe0e0',true);if(ZV)vxImpact('crystalBig',e.x,bodyY(e)-20);S.stop=0.12;S.shake=13;burst(e.x,e.y,'#5fe0e0',36,380);say('Злам: '+p.n.toLowerCase()+' · бос оглушений','#5fe0e0')}}}
  const stamp=src?.role&&!o.noRune&&d>0&&e.hp>0&&activeRune(e);
  if(stamp&&(src!==stamp.owner||stamp.owner.tl.has('sharedInk'))){
    if(--stamp.left<=0)e.rune=null;
    const owner=stamp.owner;
    runeBurst(owner,e,owner.d.dmg*owner.st.dmgMul*.68,'Спалах печатки');
    if(e.dead)return d;
  }
  checkCrystalPhase(e);
  if(e.hp<=0)kill(e,src);return d;
}
function dropLoot(x,y,src){const it=genItem(S.L,src);if(it.r!=='w')sfx('loot_'+it.r);S.loot.push(it);S.drops.push({x,y,c:RC(it.r),r:it.r,t:0});
  if(it.r==='l'||it.r==='m'){lg((it.r==='m'?'Міфічна: ':'Легендарна: ')+it.name,RC(it.r));say((it.r==='m'?'МІФІЧНА: ':'Легендарна: ')+it.name,RC(it.r));S.shake=Math.max(S.shake,5)}}
function kill(e,src=null){
  if(!e.d.static&&src&&!src.dead){
    if(src.tl.has('killReset')&&!src.talRoom.killReset){src.talRoom.killReset=true;resetSkills(src);src.refreshCast=true;procTalent(src,'killReset')}
    if(src.tl.has('rageChain')&&src.ultT>0&&(src.rageChain||0)<3){src.rageChain=(src.rageChain||0)+1;src.ultT+=2;procTalent(src,'rageChain')}
    if(src.tl.has('flurryReset')&&src.ultT>0){src.skT[1]=0;procTalent(src,'flurryReset')}
  }
  if(e.burnSrc&&!e.burnSrc.dead&&e.burn>0){
    const from=e.burnSrc,flag=e.burnTag==='Займання'&&from.tl.has('igniteJump')?'igniteJump':e.burnTag==='Заразна отрута'?'venomJump':null;
    const nx=flag&&nearbyFoe(e);
    if(nx&&nx.burnD*nx.burn<e.burnD*e.burn){copyBurn(e,nx);if(flag==='igniteJump')talentTrace('emberLeap',e,nx);else shot(e,nx,'#9dda72',3);procTalent(from,flag,nx)}
  }
  if(e.elite)impactPose(e,85,'255,214,124');
  e.dead=true;e.hp=0;burst(e.x,e.y,e.d.c,18,240);e.mark=false;
  if(e.d.bubble){S.mechOk++;const h=e.h;if(S.dun==='temple'){templeHit(e,'break',null,staticG(e).cy);templeNotice('БУЛЬБАШКУ РОЗБИТО')}freeStatic(e);if(h&&!h.dead)num(h.x,h.y-48,'ВІЛЬНИЙ','#8fd8ff',true);sfx('pop');lg('Бульбашку розбито','#7dffa0');if(ZV&&S.dun!=='temple')vxImpact('frost',e.x,e.y-34);return}
  if(e.d.orb){S.mechOk++;sfx('pop');if(ZV)vxImpact('fire',e.x,e.y-26);return}
  if(e.runner){S.mechOk++;const n=4+S.L;gain({ore:n});S.ore=(S.ore||0)+n;num(e.x,e.y-e.r-26,'+'+n+' руди','#e0c28f',true);say('Гонця перехоплено','#7dffa0');lg('Гонця перехоплено','#7dffa0')}
  if(e.markBy&&e.vuln>0&&e.markBy.tl&&e.markBy.tl.has('markJump')){const nx=alive(S.enemies).filter(o=>!o.d.static&&!o.immune).sort((a,b)=>dist(a,e)-dist(b,e))[0];if(nx){nx.vuln=Math.max(e.vuln,3);nx.vulnK=e.vulnK;nx.markBy=e.markBy;say('Мітка смерті переходить: '+nx.d.n,'#c99bff');if(ZV)vxImpact('shadow',nx.x,bodyY(nx))}}
  if(e.d.phyl){S.mechOk++;sfx('break');const n=alive(S.enemies).filter(o=>o.d.phyl).length;if(n)say(fresh('ritual')?'Філактерій лишилось: '+n+' — тапни наступну':'Ще '+n,'#c99bff');if(ZV)vxImpact('crystal',e.x,e.y-30);return}
  if(e.d.boss||e.d.fore){for(const o of S.enemies)if(o.d.static&&!o.dead)freeStatic(o);if(e.d.boss){S.wave=null;S.zones=S.zones.filter(z=>!z.spike)}}
  if(e.d.drop&&!S.roomWipes&&Math.random()<e.d.drop*0.13)dropLoot(e.x,e.y,'mob'); // after a wipe the room's trash gives nothing (no farming by wiping)
  if(e.elite){if(S.roomWipes){}else if(Math.random()<0.35)dropLoot(e.x,e.y,'boss');else{const o=3+Math.ceil(S.L/2);gain({ore:o});S.ore=(S.ore||0)+o;num(e.x,e.y-e.r-26,'+'+o+' руди','#e0c28f',true)}S.mechOk++;if(e.elite.includes('bomb')){S.zones.push({x:e.x,y:e.y,r:100,t:0,tel:1.8,pct:0.3+0.01*(S.L-1),nm:'Вибух · '+e.title,dodge:true,bomb:true});say('Еліта вибухне — відійдіть!','#ffcf4a')}}
  if(e.d.goblin){S.mechOk+=2;dropLoot(e.x,e.y,'chest');{const o=15+S.L*3;gain({ore:o,cry:2});S.ore=(S.ore||0)+o}sfx('loot_l');say('Гоблін упіймано! Скарб наш','#ffcf4a');lg('Скарбовий гоблін: річ і матеріали','#ffcf4a');S.shake=6}
  if(e.d.fore)dropLoot(e.x,e.y,'boss');
  if(e.d.boss){dropLoot(e.x,e.y,'boss');
    if(S.dun==='mines'){S.marks=[];S.soaks=[];S.crystalBeat={x:e.x,y:e.y,t:S.t,phase:false,victory:true};
      lg('Кристалоріг повалений','#ffdd8f');sfx('crystal_fall');S.shake=Math.max(S.shake,8);}}
  if(S.afx.includes('bolster')){const rest=alive(S.enemies).filter(o=>!o.d.static);if(rest.length){for(const o of rest){o.max*=1.2;o.hp*=1.2;o.bol*=1.2}if(fresh('bolster')){say('Підсилення: вороги сильнішають','#ffd166');seen('bolster')}}}
}

/* ---------- calls ---------- */
function copyBurn(from,to){to.burn=from.burn;to.burnD=from.burnD;to.burnTag=from.burnTag;to.burnSrc=from.burnSrc}
function layTalentZone(h,t,flag,frost=false){S.fires.push({x:t.x,y:t.y,r:72,t:4,dps:h.d.dmg*h.st.dmgMul*.42,src:h,frost,tag:h.tn[flag]});if(ZV)vxImpact(frost?'frost':'fire',t.x,bodyY(t));procTalent(h,flag,t)}
function ultStamp(h,o,track=false,delay=0){
  if(!ZV||!o)return;
  const a=ULT_VFX[h.ultId];if(!a)return;
  vxAdd({k:'ultimate',stamp:a.kind,x:o.x,y:o.role?bodyY(o):bodyY(o)+8,b:track?o:null,c:a.color,l:a.life,t:-delay});
}
function markUltimate(h,ut,foes){
  S.ultBeat={name:h.ultN,at:S.t,color:ULT_VFX[h.ultId]?.color||h.d.c};
  const u=h.ultId;
  if(u==='meteor')return; // Paint where the meteor actually lands.
  if(u==='wall'||u==='hymn'||u==='downpour')alive(S.heroes).forEach((o,i)=>ultStamp(h,o,true,i*.03));
  else if(u==='freeze')foes.filter(e=>!e.d.static).slice(0,10).forEach((e,i)=>ultStamp(h,e,false,i*.02));
  else if(u==='sunflare'||u==='deathmark'||u==='volley')ultStamp(h,ut||h,u==='deathmark');
  else ultStamp(h,h,u!=='pack');
}
function doUlt(h){sfx('ult');sfx('u_'+h.ultId);va(h,h.v?.isPx?'cast':ATKA(h));const foes=alive(S.enemies);curTag=h.ultN;h.castFx=0.6;if(!ZV)ring(h.x,h.y,70,'#ffcf4a');lg('Ульта: '+h.ultN+' ('+h.d.n+')',h.d.c);
    const ut=h.tgt&&!h.tgt.dead?h.tgt:foes.find(e=>e.d.boss)||foes[0];
  markUltimate(h,ut,foes);
  if(h.ultId==='runenova'){
    const marked=foes.filter(e=>activeRune(e,h)&&!e.d.static&&targetable(e)).slice(0,5);
    for(const e of marked.length?marked:ut?[ut]:[]){
      e.rune=null;
      if(runeBurst(h,e,h.d.dmg*h.st.dmgMul*(marked.length?4.8:4.15),ULTS.runenova.n)){
        for(const n of foes.filter(o=>o!==e&&!o.d.static&&targetable(o)&&dist(o,e)<73).slice(0,3))
          dealDmg(n,h.d.dmg*h.st.dmgMul*.65,h,{tag:ULTS.runenova.n,noRune:true,nocrit:true,quiet:true});
        if(h.tl.has('novaRestamp'))setRune(h,e);
      }
    }
    if(h.tl.has('novaRecall'))resetSkills(h);
  }
  if(h.ultId==='runebeacon'){
    for(const o of alive(S.heroes)){
      healHero(h,o,o.max*.19,ULTS.runebeacon.n);
      if(wardFrom(h,o,.14,ULTS.runebeacon.n)&&h.tl.has('beaconPulse'))o.beaconWard={by:h,until:S.t+5};
      if(ZV)vxAdd({k:'ultimate',stamp:'chimes',b:o,c:'#92e8dd',l:.64});
    }
    if(h.tl.has('beaconReset'))resetSkills(h);
  }

  if(h.ultId==='wall'){S.wall=6*h.tf.ultd;if(h.tl.has('wallBash'))h.skT[0]=0;if(h.tl.has('wallHeal'))for(const o of alive(S.heroes))healHero(h,o,o.max*0.2,'Останній рубіж');}
  if(h.ultId==='hymn'){S.hymn=3*h.tf.ultd;if(h.tl.has('ultReset')){resetSkills(h);procTalent(h,'ultReset')}if(h.tl.has('hymnShield'))for(const o of alive(S.heroes)){const nv=o.max*0.15;if(nv>o.shield){addH(h.role,'Божественний щит',nv-o.shield,true);o.shield=nv}}}
  if(h.ultId==='flurry'){h.ultT=5*h.tf.ultd;}
  if(h.ultId==='volley'){for(let k=0;k<(h.tl.has('volley12')?12:7);k++){const e=foes[ri(foes.length)];if(e){if(ZV)vxRain(e,k);else shot(h,e,'#9dffb5',2);dealDmg(e,40*h.st.dmgMul,h);if(h.tl.has('volleyFire')&&!e.dead){e.burn=3;e.burnD=40*h.st.dmgMul*0.6/3;e.burnSrc=h;e.burnTag='Вогняні стріли'}}}}

  if(h.ultId==='berserk'){h.ultT=8*h.tf.ultd;h.rageChain=0;}
  if(h.ultId==='sunflare'&&ut){if(h.tl.has('sunFire'))layTalentZone(h,ut,'sunFire');for(const e of foes)if(dist(e,ut)<170)dealDmg(e,90*h.st.dmgMul*(h.tl.has('sunDmg')?1.6:1),h,{tag:'Сонячний спалах'});for(const o of alive(S.heroes)){healHero(h,o,o.max*.15,'Сонячний спалах');if(h.tl.has('sunCleanse')&&(o.fear>0||o.charm)){o.fear=0;o.charm=null;procTalent(h,'sunCleanse',o)}}}
  if(h.ultId==='deathmark'&&ut){ut.vuln=6;ut.vulnK=.5;ut.markBy=h;if(h.tl.has('markStep')){h.skT[1]=0;h.focus=ut;procTalent(h,'markStep',ut)}say('Мітка смерті: '+ut.d.n+' +'+Math.round(ut.vulnK*100)+'% урону','#c99bff');}
  if(h.ultId==='pack'){for(const s2 of (h.tl.has('bigPack')?[-1,0,1]:[-1,1])){const q=mkPet(h,h.tl.has('bigPack')?10:8);q.x=h.x+s2*30;q.y=h.y+10+(s2?0:24);S.pets.push(q)}if(h.tl.has('alpha')){const m=S.pets.find(q=>q.owner===h&&!q.temp);if(m)m.frenzy=8}}
  if(h.ultId==='freeze'){const chilled=foes.filter(e=>!e.d.static&&e.slow>0);
    if(ut&&h.tl.has('freezeStorm'))layTalentZone(h,ut,'freezeStorm',true);
    for(const e of foes){if(e.d.boss||e.d.fore)e.slow=Math.max(e.slow||0,6);else if(!e.d.static)e.stun=Math.max(e.stun||0,3);dealDmg(e,60*h.st.dmgMul,h,{tag:'Заморожування',quiet:true});}
    if(h.tl.has('freezeShards'))for(const e of chilled){const nx=nearbyFoe(e,135);if(nx){talentTrace('frostFork',e,nx);dealDmg(nx,h.d.dmg*h.st.dmgMul,h,{tag:h.tn.freezeShards});procTalent(h,'freezeShards',nx)}}}
  if(h.ultId==='mountain'){h.stoneT=6*h.tf.ultd;if(h.tl.has('mountainWard'))for(const o of alive(S.heroes))talentWard(h,o,.16,'mountainWard');for(const e of foes){if(!e.d.caster){e.taunted=true;e.tgt=h}if(h.tl.has('quake')&&!e.d.boss&&!e.d.fore&&!e.d.static&&dist(e,h)<170)e.stun=Math.max(e.stun||0,2)}if(ZV){vxWave(h.x,footY(h),'#c9a46a',3,190);vxBurst(h.x,bodyY(h),['#b8a58a','#8a7a64'],20,260,{p:{sh:'shard',vr:8}})}}
  if(h.ultId==='downpour'){for(const o of alive(S.heroes)){if(h.tl.has('downWard')&&o.hp<o.max*.5)talentWard(h,o,.16,'downWard');healHero(h,o,o.max*.35,'Злива');o.fear=0;o.charm=null;o.hot=h.tl.has('downHot')?8:4;o.hotFrom=h.role;o.hotTag='Злива';o.hotR=(h.tl.has('downHot')?0.03:0.02)*h.st.heal;}}
  if(h.ultId==='meteor'&&foes.length){let best=foes[0],bc=-1;for(const e of foes){const c=foes.filter(o=>dist(o,e)<85).length;if(c>bc){bc=c;best=e}}S.meteor={x:best.x,y:best.y,t:0.8,src:h,crater:h.tl.has('crater')};if(h.tl.has('meteor2'))S.later.push({t:1.5,f:()=>{const fs=alive(S.enemies).filter(e=>!e.d.static);if(!fs.length||h.dead)return;let b2=fs[0],c2=-1;for(const e of fs){const c=fs.filter(o=>dist(o,e)<85).length;if(c>c2){c2=c;b2=e}}S.meteor={x:b2.x,y:b2.y,t:0.8,src:h};}});}
  if(!ZV)burst(h.x,h.y,'#ffcf4a',14,200);curTag=null}
function useUlt(i){const h=S&&S.heroes[i];if(!h||h.dead||h.ult<1||S.phase!=='fight'||S.over)return;{const sp=curSp();if(sp&&!(h.bub||h.stun>0||h.fear>0))sp.ults++}if(h.bub||h.stun>0||h.fear>0){say(h.d.n+' під контролем — ульта пізніше','#8fd8ff');return}h.ult=0;doUlt(h);fireMastery(h,'ultimate',h.tgt);
  for(const o of alive(S.heroes))if(o!==h&&o.tl.has('unison')&&!o.talRoom.unison&&o.ult<1){o.talRoom.unison=true;o.ult=Math.min(1,o.ult+.25);procTalent(o,'unison')}
  if(hasBoon('echo')&&!S.echoUsed.has(h.role)){S.echoUsed.add(h.role);h.ult=Math.min(1,h.ult+.22);num(h.x,bodyY(h)-16,'+22% ульти','#a7dfe0',true)}if(h.st.myth.has('crown'))S.later.push({t:1,f:()=>{if(!h.dead)doUlt(h)}})}
const canKick=(h,e)=>h.d.kick==='melee'?dist(h,e)-e.r-h.r<=280:dist(h,e)<=(h.st.asp.has('sniper')?420:320);
function kickerFor(e){const ready=alive(S.heroes).filter(h=>h.d.kick&&h.kickCd<=0&&h.fear<=0&&!h.bub&&!(h.stun>0));
  if(!ready.length)return{state:'cd'};
  const k=ready.filter(h=>canKick(h,e)).sort((a,b)=>(a.d.kick==='melee'?0:1)-(b.d.kick==='melee'?0:1)||dist(a,e)-dist(b,e))[0];
  return k?{state:'ok',k}:{state:'far'}}
function doKick(k,e){if(S.dun==='temple'){templeHit(e,'kick',k);templeNotice('ПЕРЕРВАНО: '+e.cast.n.toUpperCase());if(e.v)e.v.poseHoldUntil=performance.now()+65}
  else impactPose(e,65,'139,241,231');sfx('kick');va(k,k.v?.isPx&&k.sk.some(sk=>sk.id==='bash')?'bash':k.d.kick==='melee'?'attack':'shoot',e);k.faceT=e;
  if(k.d.kick==='melee'){const a=Math.atan2(k.y-e.y,k.x-e.x),tx=e.x+Math.cos(a)*(e.r+k.r+4),ty=e.y+Math.sin(a)*(e.r+k.r+4);k.dashA={x0:k.x,y0:k.y,x1:tx,y1:ty,t:0};k.mv=null;k.hold=0;if(k.role==='rogue')k.focus=e}
  shot(k,e,'#5fe0e0',4);e.cast=null;e.castCd=2;if(e.d.boss)e.abil=Math.max(e.abil,2.5);
  k.kickCd=k.d.kcd*k.st.kick;k.kickOrder=null;if(k.st.asp.has('silence')||k.tl.has('punish'))k.kickBuff=true;
  for(const o of S.heroes)if(o.kickOrder===e)o.kickOrder=null;
  if(k.tl.has('sigilKick'))setRune(k,e);
  if(k.tl.has('kickReset')){resetSkills(k);procTalent(k,'kickReset')}
  if(k.tl.has('kickPet')&&targetable(e)){const old=k.tgt;k.tgt=e;if(trySkill(k,'sic')){k.skT[0]=k.sk[0].cd;procTalent(k,'kickPet',e)}k.tgt=old}
  fireMastery(k,'interrupt',e);
  if(hasBoon('watch')){k.ult=Math.min(1,k.ult+.22);num(k.x,bodyY(k)-12,'+22% ульти','#a7dfe0',true)}
  S.kicks++;S.st.kicks[k.role]++;num(e.x,e.y-e.r-26,'ПЕРЕРВАНО','#5fe0e0',true);S.stop=0.06;burst(e.x,e.y,'#5fe0e0',12,220);ring(e.x,e.y,e.r+20,'#5fe0e0');
}
function interrupt(e){
  if(!S||S.phase!=='fight'||S.over||!e||e.dead||!e.cast||!e.cast.kick)return;
  const r=kickerFor(e);if(r.state==='ok'){doKick(r.k,e);return}
  if(S.heroes.some(h=>h.kickOrder===e))return;
  const ks=alive(S.heroes).filter(h=>h.d.kick&&h.fear<=0&&!h.bub&&!(h.stun>0)&&!h.kickOrder);
  if(!ks.length){say('Немає вільних перериваючих','#ff9b4a');return}
  const eta=h=>Math.max(h.kickCd,h.d.kick==='melee'?Math.max(0,dist(h,e)-e.r-h.r-280)/(h.d.speed*1.3):Math.max(0,dist(h,e)-320)/(h.d.speed*1.2));
  const k=ks.sort((a,b)=>eta(a)-eta(b))[0];k.kickOrder=e;
  say(eta(k)<e.cast.dur-e.cast.t?k.d.n+' переб\'є, щойно зможе':k.d.n+' може не встигнути','#ffb35a');
}
function kick(){if(!S)return;const c=alive(S.enemies).filter(e=>e.cast&&e.cast.kick).sort((a,b)=>(a.cast.dur-a.cast.t)-(b.cast.dur-b.cast.t));
  const e=c.find(o=>kickerFor(o).state==='ok')||c[0];if(e)interrupt(e)}
function tapAt(x,y){
  S.taps.push({x,y,t:0});const foes=alive(S.enemies);
  const mkY=e=>ZV&&e.v?footY(e)-e.v.top-(e.d.boss?14:34):e.y-e.r-(e.d.boss?78:34);
  const caster=foes.filter(e=>e.cast&&e.cast.kick&&(Math.min(Math.hypot(e.x-x,e.y-y),Math.hypot(e.x-x,mkY(e)-y),Math.hypot(e.x-x,bodyY(e)-y))<e.r+50||(Math.abs(x-e.x)<(e.d.boss?80:60)&&y>mkY(e)-26&&y<e.y+e.r+50))).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
  if(caster){interrupt(caster);return}
  const st=foes.filter(e=>e.d.static).find(e=>{const g=staticG(e);return Math.hypot(g.x-x,g.cy-y)<g.R+14});if(st){toggleMark(st);return}
  const ob=(S.objs||[]).find(o=>!o.used&&!o.gone&&Math.hypot(o.x-x,o.y-26-y)<38);if(ob){useObj(ob);return}
  if(S.soaks.find(s=>Math.hypot(s.x-x,s.y-y)<s.r+12)){command('stack');return}
  if(S.marks.find(m=>!m.h.dead&&Math.hypot(m.h.x-x,m.h.y-y)<124)){command('spread');return}
  if(S.zones.some(z=>(z.spike||z.raidRock)&&!z.boom&&Math.hypot(z.x-x,z.y-y)<z.r+26)){command('scatter');return}
  if(S.wave&&!S.wave.hit&&x>=S.wave.x0&&x<=S.wave.x1&&y>BF.y+40){command('dodge');return}
  const en=foes.find(o=>Math.min(Math.hypot(o.x-x,o.y-y),Math.hypot(o.x-x,bodyY(o)-y))<o.r+(ZV?22:16));if(en)toggleMark(en);
}
function command(k){if(!S||S.phase!=='fight'||S.over||S.cmdCd>0||k==='dodge'&&(!S.wave||S.wave.hit))return;S.cmdCd=0.8;const hs=alive(S.heroes).filter(h=>h.fear<=0&&!h.bub&&!(h.stun>0));
  if(k==='dodge'&&S.wave){const w=S.wave,cxm=BF.x+BF.w/2;for(const h of hs){let x=2*cxm-h.x;x=w.side<0?Math.max(x,w.x1+30):Math.min(x,w.x0-30);h.mv={x:clamp(x+rand(-14,14),BF.x+20,BF.x+BF.w-20),y:clamp(h.y+rand(-18,18),BF.y+60,BF.y+BF.h-20)};h.hold=0;h.kickOrder=null}w.told=true;return}
  if(k==='scatter'){const zs=S.zones.filter(z=>(z.spike||z.raidRock)&&!z.boom),boss=alive(S.enemies).find(e=>e.d.boss);let n=0;
    for(const h of hs){const z=zs.find(z=>Math.hypot(h.x-z.x,h.y-z.y)<z.r+h.r);if(!z)continue;let best=null,bs=-1e9;for(let i=0;i<10;i++){const a=i/10*6.283,r=z.r+h.r+26,x=clamp(h.x+Math.cos(a)*r,BF.x+24,BF.x+BF.w-24),y=clamp(h.y+Math.sin(a)*r,BF.y+64,BF.y+BF.h-24);
      if(zs.some(q=>Math.hypot(x-q.x,y-q.y)<q.r+h.r))continue;const hm=home(h),sc_=-Math.hypot(x-hm[0],y-hm[1])*0.3+(boss&&h.R!=='tank'?Math.hypot(x-boss.x,y-boss.y)*0.2:0);if(sc_>bs){bs=sc_;best={x,y}}}
      if(best){h.mv=best;h.hold=0;h.kickOrder=null;n++}}if(n&&zs.some(z=>z.raidRock))say('Загін відходить','#ffd491');return}
  if(k==='spread'){const plan=spreadPlan(hs),left=Math.max(0,...S.marks.filter(m=>!m.done).map(m=>m.tel-m.t));
    for(const [h,p] of plan){h.mv={x:p.x,y:p.y};h.hold=0;h.holdMin=left+0.4;h.kickOrder=null}}
  if(k==='stack'){const s=S.soaks[0],tank=tankH(),p=s?{x:s.x,y:s.y}:(!tank.dead?{x:tank.x,y:tank.y}:partyC());
    for(const h of hs){h.mv={x:clamp(p.x+rand(-22,22),BF.x+20,BF.x+BF.w-20),y:clamp(p.y+rand(-22,22),BF.y+60,BF.y+BF.h-20)};h.hold=0}say(s?'Збір в уламок!':'Збір на танку!','#ffcf4a')}}
/* spread: every hero ends at least SPREAD_R from every other, the tank keeps the boss, nobody crosses paths.
   Slots are rings around the boss (or the party), outside hazards; assignment is the cheapest over all hero orders. */
const SPREAD_R=150;
function perms(a){if(a.length<=1)return [a.slice()];const out=[];a.forEach((x,i)=>{for(const p of perms(a.slice(0,i).concat(a.slice(i+1))))out.push([x,...p])});return out}
function spreadPlan(hs){const boss=alive(S.enemies).find(e=>e.d.boss),tank=tankH(),stay=boss&&!tank.dead&&hs.includes(tank)?tank:null,mv=hs.filter(h=>h!==stay),c0=boss||partyC();
  const cand=[];for(const rad of [150,195,240,290,340])for(let k=0;k<28;k++){const a=k/28*6.283,x=c0.x+Math.cos(a)*rad,y=c0.y+Math.sin(a)*rad;
    if(x<BF.x+28||x>BF.x+BF.w-28||y<BF.y+78||y>BF.y+BF.h-26)continue;if(S.zones.some(z=>Math.hypot(x-z.x,y-z.y)<z.r+28))continue;
    if(stay&&Math.hypot(x-stay.x,y-stay.y)<SPREAD_R)continue;cand.push({x,y,rad})}
  const pref=h=>h.R==='mdps'?150:h.R==='tank'?150:240;let best=null,bc=1e18;
  for(const ord of perms(mv)){const used=[];let cost=0;const out=[];
    for(const h of ord){let b=null,bs=1e18;for(const c of cand){if(used.some(u=>Math.hypot(u.x-c.x,u.y-c.y)<SPREAD_R))continue;const sc=Math.hypot(h.x-c.x,h.y-c.y)+Math.abs(c.rad-pref(h))*0.4;if(sc<bs){bs=sc;b=c}}
      if(!b){cost+=1e6;continue}used.push(b);out.push([h,b]);cost+=bs}
    // penalise crossing paths: two straight moves that intersect look like heroes running into each other
    for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++)if(segX(out[i][0],out[i][1],out[j][0],out[j][1]))cost+=120;
    if(cost<bc){bc=cost;best=out}}
  return best||[]}
function segX(a,b,c,d){const o=(p,q,r)=>Math.sign((q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x));return o(a,b,c)!==o(a,b,d)&&o(c,d,a)!==o(c,d,b)}
// ranged heroes step away from melee mobs that reach them, toward the tank so it can pick the mob up
const KEEP=110; // ranged keep this gap to the nearest melee enemy
function kiteStep(h,dt){if(h.d.range<150||S.soaks.some(s=>!s.done))return false;const th=alive(S.enemies).filter(e=>!e.d.static&&!e.d.caster&&!e.runner&&!e.d.goblin&&!(e.stun>0)&&Math.hypot(e.x-h.x,e.y-h.y)<e.r+h.r+KEEP);if(!th.length)return false;
  let ax=0,ay=0;for(const e of th){const dx=h.x-e.x,dy=h.y-e.y,l=Math.hypot(dx,dy)||1;ax+=dx/l;ay+=dy/l}
  const tk=tankH();if(!tk.dead&&tk!==h){const dx=tk.x-h.x,dy=tk.y-h.y,l=Math.hypot(dx,dy)||1;if(l>60){ax+=dx/l*0.55;ay+=dy/l*0.55}}
  let l=Math.hypot(ax,ay)||1,ux=ax/l,uy=ay/l,best=null;
  for(const rot of [0,0.6,-0.6,1.2,-1.2,1.8,-1.8]){const c=Math.cos(rot),s_=Math.sin(rot),vx=ux*c-uy*s_,vy=ux*s_+uy*c,x=h.x+vx*70,y=h.y+vy*70;
    if(x<BF.x+24||x>BF.x+BF.w-24||y<BF.y+70||y>BF.y+BF.h-22)continue;if(S.zones.some(z=>Math.hypot(x-z.x,y-z.y)<z.r+h.r))continue;best={x,y};break}
  if(!best)return false;moveTo(h,best.x,best.y,h.d.speed,dt);return true}
function heroism(){if(!S||S.phase!=='fight'||S.over||S.hero>0||S.heroLeft<=0)return;S.heroLeft--;S.hero=hasBoon('climax')?26:20;sfx('heroism');lg('Героїзм','#ffcf4a');S.shake=6;for(const h of alive(S.heroes))burst(h.x,h.y,'#ffcf4a',10,180)}
function toggleMark(e){const was=e.mark;for(const o of S.enemies)o.mark=false;e.mark=!was}

/* ---------- AI ---------- */
function partyC(){const a=alive(S.heroes);let x=0,y=0;for(const h of a){x+=h.x;y+=h.y}return a.length?{x:x/a.length,y:y/a.length}:{x:270,y:600}}
function nearest(o,list){let b=null,bd=1e9;for(const e of list){const d=dist(o,e);if(d<bd){bd=d;b=e}}return b}
const targetable=e=>!e.dead&&!e.immune&&(!(e.d.tapOnly||e.tapOnly)||e.mark);
function heroTarget(h){
  const foes=alive(S.enemies).filter(targetable);if(!foes.length)return null;const tank=tankH();
  if(h.focus&&targetable(h.focus))return h.focus;h.focus=null;
  if(h.R==='tank'){const loose=foes.filter(e=>!e.d.caster&&!e.d.static&&e.tgt&&e.tgt!==h);if(loose.length)return nearest(h,loose);
    if(h.tgt&&targetable(h.tgt)&&!h.tgt.d.caster&&!h.tgt.d.static)return h.tgt;const melee=foes.filter(e=>!e.d.caster);return nearest(h,melee.length?melee:foes)}
  const m=foes.find(e=>e.mark);if(m)return m;
  if(!tank.dead&&tank.tgt&&targetable(tank.tgt))return tank.tgt;return nearest(h,foes);
}
function castSkills(h){if(!alive(S.enemies).length)return;
  for(let i=0;i<2;i++){if(h.skT[i]>0)continue;const sk=h.sk[i];h.refreshCast=false;curTag=sk.n;SP=h.tf['p'+i]||1;const ok=trySkill(h,sk.id);SP=1;curTag=null;if(ok){if(sk.id!=='bash'||!h.v?.isPx)va(h,h.v?.isPx&&!['cleave','blade','twin','sic'].includes(sk.id)?'cast':ATKA(h),h.tgt);sfx({bash:'bash',wrath:'shoutS',pws:'shield',renew:'heal2',blade:'crit',fan:'fan',aimed:'aimed',multi:'arrow3',frost:'frost',blast:'boom2',cleave:'cleave',thirst:'drain',smite:'smite',penance:'penance',twin:'twin',step:'step',sic:'growl',bestial:'howl',ignite:'ignite',blizzard:'blizzard',stoneskin:'stone',earthtotem:'totem',tide:'tide',springtotem:'totemW'}[sk.id]||'skill');h.skT[i]=h.refreshCast?0:sk.cd*(sk.id==='fan'&&h.st.asp.has('fanA')?0.5:1)*(h.tf['cd'+i]||1)*(i===0&&h.tl.has('bloodstorm')&&h.ultT>0?0.5:1);h.castFx=0.45;h.skFlash[i]=0.8;fireMastery(h,'skill',h.tgt,sk.id)}}}
function renewOn(h,o){o.hot=6;o.hotR=.02*h.st.heal*(h.st.asp.has('spring')&&o.hp/o.max<.5?2:1);o.hotFrom=h.role;o.hotTag='Оновлення'}
function trySkill(h,id){const foes=alive(S.enemies),t=h.tgt&&!h.tgt.dead?h.tgt:null,base=h.d.dmg*h.st.dmgMul*SP,big=e=>e.d.boss||e.d.fore,TL=h.tl;
  switch(id){
  case 'runestamp':{
    if(!t||dist(h,t)>h.d.range+t.r||!setRune(h,t))return false;
    shot(h,t,'#c7ffed',3,'holy');
    if(TL.has('stampSpread')){const nx=nearbyFoe(t,150);if(setRune(h,nx))runeLink(t,nx)}
    return true;
  }
  case 'runebreak':{
    if(!t||!targetable(t)||t.d.static||dist(h,t)>h.d.range+t.r)return false;
    const tagged=!!activeRune(t,h);
    if(tagged)t.rune=null;
    runeBurst(h,t,base*(tagged?3.15:1.75),SKILLS.runebreak.n);
    if(tagged&&TL.has('breakSilence')&&!t.dead&&!big(t))t.stun=Math.max(t.stun||0,1);
    if(tagged&&t.dead&&TL.has('breakRefund')){h.skT[0]=0;procTalent(h,'breakRefund')}
    return true;
  }
  case 'runeward':{
    const targets=alive(S.heroes).sort((a,b)=>a.hp/a.max-b.hp/b.max),first=targets[0];
    if(!first||first.hp>first.max*.95&&first.shield>=first.max*.11)return false;
    wardFrom(h,first,.21,SKILLS.runeward.n);runeLink(h,first);
    if(TL.has('wardTwin')&&targets[1]){wardFrom(h,targets[1],.105,h.tn.wardTwin);runeLink(h,targets[1])}
    if(TL.has('wardCleanse')&&(first.fear>0||first.charm)){first.fear=0;first.charm=null;procTalent(h,'wardCleanse',first)}
    return true;
  }
  case 'runemend':{
    const targets=alive(S.heroes).filter(o=>o.hp<o.max*.92).sort((a,b)=>a.hp/a.max-b.hp/b.max),first=targets[0];
    if(!first)return false;
    const guarded=first.shield+masteryWardValue(first)>0;
    healHero(h,first,first.max*.27,SKILLS.runemend.n);runeLink(h,first);
    if(guarded){
      for(const o of targets.slice(1,TL.has('mendLink')?3:2)){healHero(h,o,o.max*.13,SKILLS.runemend.n);runeLink(first,o)}
      if(TL.has('wardRefresh')&&h.skT[0]>0){h.skT[0]=0;procTalent(h,'wardRefresh')}
    }else if(TL.has('mendWard'))wardFrom(h,first,.13,h.tn.mendWard);
    return true;
  }
  case 'bash':{if(!t||dist(h,t)-t.r-h.r>h.d.range+12)return false;const tg=h.st.asp.has('bashA')?foes.filter(e=>dist(e,h)-e.r<70):[t];for(const e of tg){dealDmg(e,base*2,h);if(!big(e)&&!e.dead)e.stun=Math.max(e.stun||0,h.st.asp.has('bashA')?2:1.2)}
    if(TL.has('bashPulse')){const group=foes.filter(e=>!e.dead&&!big(e)&&!e.d.static&&!tg.includes(e)&&dist(e,t)<83);for(const e of group)e.stun=Math.max(e.stun||0,1.2);if(group.length){procTalent(h,'bashPulse',t);if(ZV)vxWave(t.x,footY(t),'#8fb0ff',2,83)}}
    if(TL.has('wallBash')&&S.wall>0)for(const o of alive(S.heroes))talentWard(h,o,.09,'wallBash');
    if(TL.has('bashShield')){const a=h.max*0.08;h.shield+=a;addH(h.role,'Щитоносець',a,true)}burst(t.x,t.y,'#8fb0ff',10,200);if(ZV)vxImpact('bash',t.x,bodyY(t));if(h.v?.isPx)va(h,'bash',t);return true}
  case 'wrath':{const near=foes.filter(e=>!e.d.caster&&dist(e,h)<150);if(!near.length)return false;for(const e of near){e.taunted=true;e.tgt=h;if(TL.has('wrathDmg'))dealDmg(e,base*1.2,h,{tag:'Відплата'})}if(TL.has('wrathParty'))S.partyDR=4;ring(h.x,h.y,150,'#8fb0ff');if(ZV)vxWave(h.x,footY(h),'#ff9a6a',2,150);S.tankDR=4;if(h.st.asp.has('bulwark'))S.partyDR=4;burst(h.x,h.y,'#8fb0ff',16,240);return true}
  case 'pws':{const al=alive(S.heroes).filter(o=>o.hp/o.max<0.9).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,1+(h.st.asp.has('aegis')?1:0)+(TL.has('pws2')?1:0));if(!al.length)return false;for(const o of al){if(TL.has('pwsHeal'))healHero(h,o,o.max*0.1,'Світла відповідь');if(TL.has('wardRenew')){renewOn(h,o);procTalent(h,'wardRenew',o)}const nv=o.max*0.25*h.st.heal*SP;if(nv>o.shield){addH('heal','Щит віри',nv-o.shield,true);o.shield=nv}shot(h,o,'#8fd8ff',3);ring(o.x,o.y,34,'#8fd8ff')}return true}
  case 'renew':{const al=alive(S.heroes);if(!al.some(o=>o.hp/o.max<0.85))return false;if(TL.has('renewShield'))talentWard(h,weakest(),.14,'renewShield');for(const o of al){renewOn(h,o);if(TL.has('cleanse')){o.fear=0;o.charm=null}burst(o.x,o.y,'#7dffa0',6,90)}ring(h.x,h.y,60,'#7dffa0');if(ZV)for(const o of al)for(let i=0;i<6;i++)vpart(o.x+rand(-14,14),footY(o)-rand(0,24),rand(-10,10),-rand(40,80),rand(0.6,0.9),i%2?'#7dffa0':'#c6ffd2',rand(2.5,4),{sh:'plus'});return true}
  case 'blade':{if(!t||dist(h,t)-t.r-h.r>h.d.range+12)return false;if(ZV)vxSlash(h,t,'#8dff8a',1.15,true);dealDmg(t,base*2.5,h);if(TL.has('venomJump')&&!t.dead){t.burn=5;t.burnD=base*.26;t.burnSrc=h;t.burnTag='Заразна отрута';procTalent(h,'venomJump',t)}return true}
  case 'fan':{const FR=TL.has('fanWide')?120:90,tg=foes.filter(e=>dist(e,h)-e.r<FR);if(!tg.length)return false;for(const e of tg){dealDmg(e,base*1.2,h);if(h.st.asp.has('fanA')&&!e.dead){e.burn=4;e.burnD=base*0.5/4;e.burnSrc=h;e.burnTag='Отрута віяла'}}ring(h.x,h.y,FR,'#c99bff');burst(h.x,h.y,'#c99bff',14,240);if(ZV)vxAdd({k:'daggers',x:h.x,y:bodyY(h),r:FR,l:0.32});return true}
  case 'aimed':{if(!t||dist(h,t)>h.d.range+t.r)return false;if(h.st.asp.has('pierce')||TL.has('aimPierce')){const a=Math.atan2(t.y-h.y,t.x-h.x);for(const e of foes){const dx=e.x-h.x,dy=e.y-h.y,al=dx*Math.cos(a)+dy*Math.sin(a),pp=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));if(al>0&&al<520&&pp<e.r+14)dealDmg(e,base*3,h)}S.proj.push({x1:h.x,y1:h.y,x2:h.x+Math.cos(a)*520,y2:h.y+Math.sin(a)*520,t:0,l:0.2,c:'#d8ffe0',w:4})}else{shot(h,t,'#d8ffe0',4);dealDmg(t,base*3,h)}return true}
  case 'multi':{const tg=foes.filter(e=>dist(e,h)<300).slice(0,TL.has('multi6')?6:4);if(!tg.length)return false;for(const e of tg){shot(h,e,'#9dffb5',2);dealDmg(e,base,h)}if(tg.length>=3&&TL.has('volleyAim')){h.skT[0]=0;procTalent(h,'volleyAim')}return true}
  case 'frost':{if(!t||dist(h,t)>h.d.range+t.r)return false;const chilled=t.slow>0,frozen=t.stun>0;shot(h,t,'#bfe9ff',4);dealDmg(t,base*1.8,h);
    if(chilled&&TL.has('frostJump')){const nx=nearbyFoe(t);if(nx){talentTrace('frostFork',t,nx);dealDmg(nx,base*.9,h,{tag:h.tn.frostJump});nx.slow=Math.max(nx.slow||0,3);procTalent(h,'frostJump',nx)}}
    if(frozen&&TL.has('frozenStorm')){h.skT[1]=0;procTalent(h,'frozenStorm')}if(!t.dead){t.slow=3;if((h.st.asp.has('frostA')||TL.has('frostFreeze'))&&!big(t))t.stun=Math.max(t.stun||0,1.5)}return true}
  case 'blast':{if(!t||dist(h,t)>h.d.range+t.r)return false;const cx0=t.x,cy0=t.y,ignited=t.burn>0&&t.burnTag==='Займання'&&t.burnSrc===h;
    if(ignited&&TL.has('blastIgnite')){h.skT[1]=0;procTalent(h,'blastIgnite')}
    for(const e of foes)if(Math.hypot(e.x-cx0,e.y-cy0)<70){if(ignited&&TL.has('blastSpread')&&e!==t&&targetable(e)&&!(e.burnD*e.burn>t.burnD*t.burn)){copyBurn(t,e);talentTrace('emberLeap',t,e);procTalent(h,'blastSpread',e)}dealDmg(e,base*2,h)}burst(cx0,cy0,'#ff8a3a',24,300);if(h.st.asp.has('flame')||TL.has('blastFire'))S.fires.push({x:cx0,y:cy0,r:65,t:4,dps:base*0.3*(h.st.asp.has('flame')&&TL.has('blastFire')?2:1),src:h});ring(cx0,cy0,70,'#ff8a3a');if(ZV){const pj=shot(h,t,'#ffb36b',7);if(pj)pj.boom=1}return true}
  case 'cleave':{if(!t||dist(h,t)-t.r-h.r>h.d.range+12)return false;for(const e of foes)if(dist(e,t)<(TL.has('cleaveWide')?100:75))dealDmg(e,base*1.6,h);if(ZV){vxSlash(h,t,'#ffb08a',1.6,true);vxWave(t.x,footY(t),'#ff8a6a',1,80)}burst(t.x,t.y,'#ff8a6a',12,220);return true}
  case 'thirst':{if(!t||dist(h,t)-t.r-h.r>h.d.range+12)return false;const v=dealDmg(t,base*2.6,h),hv=Math.min(h.max-h.hp,v*.35);if(t.dead&&TL.has('thirstKill')&&!t.d.static){resetSkills(h);h.refreshCast=true;procTalent(h,'thirstKill')}h.hp+=hv;addH(h.role,'Кровожерність',hv);if(ZV){vxSlash(h,t,'#ff6a6a',1.4);vxImpact('heal',h.x,bodyY(h),{b:h})}return true}
  case 'smite':{if(!t||dist(h,t)>h.d.range+t.r)return false;const casting=!!t.cast;shot(h,t,'#f2dc8a',6);dealDmg(t,base*2.8,h);
    if(casting&&!t.dead&&TL.has('smiteBurn')){t.burn=4;t.burnD=base*.35;t.burnSrc=h;t.burnTag=h.tn.smiteBurn;procTalent(h,'smiteBurn',t)}
    if(t.dead&&!t.d.static&&TL.has('smiteReset')){h.skT[1]=0;procTalent(h,'smiteReset')}if(TL.has('smiteStun')&&!big(t)&&!t.dead)t.stun=Math.max(t.stun||0,1);if(ZV)vxImpact('aimed',t.x,bodyY(t));return true}
  case 'penance':{if(!t||dist(h,t)>h.d.range+t.r)return false;shot(h,t,'#f2dc8a',4);dealDmg(t,base*1.8,h);if(TL.has('penWard'))talentWard(h,weakest(),.14,'penWard');for(const o of alive(S.heroes)){healHero(h,o,o.max*.06,'Покаяння');if(ZV)vxImpact('heal',o.x,bodyY(o),{b:o})}return true}
  case 'twin':{if(!t||dist(h,t)-t.r-h.r>h.d.range+12)return false;dealDmg(t,base*1.5,h);if(TL.has('triple'))S.later.push({t:0.28,f:()=>{if(!t.dead&&!h.dead){dealDmg(t,base*1.5,h,{tag:'Третій удар'});if(ZV)vxSlash(h,t,'#e6d6ff',1.05)}}});S.later.push({t:0.14,f:()=>{if(!t.dead&&!h.dead){dealDmg(t,base*1.5,h,{tag:'Подвійний удар'});if(ZV)vxSlash(h,t,'#e6d6ff',0.95)}}});if(ZV)vxSlash(h,t,'#e6d6ff',0.95);return true}
  case 'step':{if(!t||dist(h,t)>170)return false;const tk=tankH(),ox=tk&&!tk.dead&&tk!==h?tk.x:h.x,oy=tk&&!tk.dead&&tk!==h?tk.y:h.y,a=Math.atan2(t.y-oy,t.x-ox);if(ZV)vxImpact('shadow',h.x,bodyY(h));h.x=t.x+Math.cos(a)*(t.r+h.r+4);h.y=t.y+Math.sin(a)*(t.r+h.r+4);inBF(h);h.mv=null;h.hold=0;dealDmg(t,base*2.5,h,{crit:true});if(TL.has('stepTwin')){h.skT[0]=0;procTalent(h,'stepTwin')}if(TL.has('stepEcho')){h.stepEcho=true;procTalent(h,'stepEcho')}if(TL.has('bleed')&&!t.dead){t.burn=6;t.burnD=base*1.5/6;t.burnSrc=h;t.burnTag='Кровопускання'}if(ZV){vxImpact('shadow',h.x,bodyY(h));vxSlash(h,t,'#b48cff',1.2,true)}return true}
  case 'sic':{const pet=S.pets.find(q=>q.owner===h&&!q.temp);if(!pet||!t)return false;pet.x=t.x+(pet.x<t.x?-1:1)*(t.r+12);pet.y=t.y+4;dealDmg(t,base*3,h,{tag:'Фас',px:pet.x,py:pet.y});if(!big(t)&&!t.dead)t.stun=Math.max(t.stun||0,TL.has('sicStun')?2:1);if(ZV){vxImpact('bash',t.x,bodyY(t));if(pet.v)ZV.act(pet.v,'attack')}return true}
  case 'bestial':{const pet=S.pets.find(q=>q.owner===h&&!q.temp);if(!pet||!foes.length)return false;pet.frenzy=6;if(TL.has('sharedFrenzy'))h.frenzyT=6;if(TL.has('frenzySic')){h.skT[0]=0;procTalent(h,'frenzySic')}if(ZV)vxWave(pet.x,pet.y+8,'#ff9a6a',2,60);return true}
  case 'ignite':{if(!t||dist(h,t)>h.d.range+t.r)return false;shot(h,t,'#ffb36b',4);t.burn=6;t.burnD=base*2.4/6;t.burnSrc=h;t.burnTag='Займання';return true}
  case 'blizzard':{if(!t||dist(h,t)>h.d.range+t.r)return false;S.fires.push({x:t.x,y:t.y,r:TL.has('blizzBig')?95:72,t:4,dps:base*0.55,src:h,frost:true});if(ZV)vxImpact('frost',t.x,bodyY(t));return true}
  case 'stoneskin':{if(!foes.length)return false;const nv=h.max*0.3*SP*(h.st.asp.has('bedrock')?1.5:1);if(nv>h.shield){addH(h.role,'Кам\'яна шкіра',nv-h.shield,true);h.shield=nv}if(TL.has('stoneWard'))talentWard(h,weakest(h),.18,'stoneWard');for(const e of foes)if(!e.d.caster&&dist(e,h)<140){e.taunted=true;e.tgt=h}if(ZV){vxImpact('bubble',h.x,bodyY(h),{b:h});vxBurst(h.x,bodyY(h),['#b8a58a','#8a7a64','#e6dccb'],14,200,{p:{sh:'shard',vr:8}})}return true}
  case 'earthtotem':{if(!foes.length)return false;S.totems.push({k:'earth',x:clamp(h.x+(h.v?h.v.face:1)*22,BF.x+20,BF.x+BF.w-20),y:h.y+14,t:TL.has('totemLong')?12:8,owner:h,tick:0});if(TL.has('totemSkin')){h.skT[0]=0;procTalent(h,'totemSkin')}if(ZV)vxWave(h.x,footY(h),'#c9a46a',2,170);return true}
  case 'tide':{const o=alive(S.heroes).filter(x=>x.hp<x.max*0.92).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(!o)return false;shot(h,o,'#7dffa0',5);const nx=TL.has('tideJump')&&weakest(o,true);healHero(h,o,o.max*.45*SP,'Приплив');
    if(nx){shot(o,nx,'#7dffd0',3);healHero(h,nx,nx.max*.22,'Повінь');procTalent(h,'tideJump',nx)}
    const tm=TL.has('tidePulse')&&S.totems.find(x=>x.owner===h&&x.k==='spring'&&x.t>0);if(tm){tm.tick=0;procTalent(h,'tidePulse')}if(ZV)vxAdd({k:'pillar',b:o,l:0.7});return true}
  case 'springtotem':{if(!alive(S.heroes).some(o=>o.hp<o.max*0.9))return false;const c=partyC();S.totems.push({k:'spring',x:c.x,y:c.y+10,t:8,owner:h,tick:0,pow:SP});if(ZV)vxWave(c.x,c.y+10,'#7dffd0',2,120);return true}
  }return false}
function escapePoint(h){
  if(!h.mv&&h.hold<=0)for(const z of S.zones)if(z.dodge&&!z.boom&&z.t>0.25){const d=Math.hypot(h.x-z.x,h.y-z.y);if(d<z.r+h.r){const a=d>1?Math.atan2(h.y-z.y,h.x-z.x):rand(0,6.283);return{x:z.x+Math.cos(a)*(z.r+h.r+14),y:z.y+Math.sin(a)*(z.r+h.r+14)}}}
  if(h.R!=='tank')for(const e of alive(S.enemies))if(e.ab&&e.ab.t>0.2&&e.ab.w>=3){const a=e.ab,d=dist(h,e);if(d<=a.r+h.r+6){const g=d>1?Math.atan2(h.y-e.y,h.x-e.x):rand(0,6.283);return{x:e.x+Math.cos(g)*(a.r+h.r+20),y:e.y+Math.sin(g)*(a.r+h.r+20)}}}
  if(h.R!=='tank')for(const e of alive(S.enemies))if(e.ab&&e.ab.t>0.2&&e.ab.w<3){const a=e.ab,d=dist(h,e);if(d<=a.r+h.r+6){const ang=Math.atan2(h.y-e.y,h.x-e.x),df=adiff(ang,a.a);
    if(Math.abs(df)<=a.w+0.25){const side=df>=0?1:-1,na=a.a+side*(a.w+0.45),r=Math.max(d,e.r+50);return{x:e.x+Math.cos(na)*r,y:e.y+Math.sin(na)*r}}}}
  if(!h.mv&&h.hold<=0)for(const q of S.pud){const d=Math.hypot(h.x-q.x,h.y-q.y);if(d<q.r+4){const a=d>1?Math.atan2(h.y-q.y,h.x-q.x):rand(0,6.283);return{x:q.x+Math.cos(a)*(q.r+18),y:q.y+Math.sin(a)*(q.r+18)}}}
  return null}
function heroUpdate(h,dt){
  h.flash-=dt;h.swing-=dt;h.kickCd-=dt;h.ultT-=dt;if(h.stoneT>0)h.stoneT-=dt;h.inv-=dt;h.ult=Math.min(1,h.ult+dt/ULT_CHARGE_SECONDS*h.st.ult);
  for(const q of S.pud)if(Math.hypot(h.x-q.x,h.y-q.y)<q.r)dmgHero(h,0.08*h.max*dt,true,null,q.fire?'Вогняний слід':'Калюжа корозії');
  if(h.dead)return;
  h.skT[0]-=dt;h.skT[1]-=dt;h.castFx-=dt;h.skFlash[0]-=dt;h.skFlash[1]-=dt;if(h.hot>0){h.hot-=dt;const v=Math.min(h.max-h.hp,h.max*h.hotR*dt);h.hp+=v;addH(h.hotFrom||'heal',h.hotTag||'Оновлення',v);if(Math.random()<0.08)S.fx.push({x:h.x+rand(-12,12),y:h.y,vx:0,vy:-40,t:0,l:0.5,c:'#7dffa0',s:4})}
  if(h.dashA){const a=h.dashA;a.t+=dt;const f=Math.min(1,a.t/0.12);h.x=a.x0+(a.x1-a.x0)*f;h.y=a.y0+(a.y1-a.y0)*f;S.fx.push({x:h.x,y:h.y,vx:0,vy:0,t:0,l:0.25,c:h.d.c,s:10});if(f>=1){h.dashA=null;inBF(h)}return}
  if(S.phase!=='fight'){const hm=home(h);moveTo(h,hm[0],hm[1],h.d.speed*1.4,dt);return}
  if(h.bub)return;
  if(h.stun>0){h.stun-=dt;h.netV=Math.max(0,(h.netV||0)-dt);return}
  if(h.fear>0){h.fear-=dt;if(h.charm&&!h.charm.dead){const dx=h.charm.x-h.x,dy=h.charm.y-h.y,l=Math.hypot(dx,dy)||1;if(l>h.charm.r+h.r+8){h.x+=dx/l*80*dt;h.y+=dy/l*80*dt}}else{h.x+=h.fdx*90*dt;h.y+=h.fdy*90*dt}inBF(h);if(h.fear<=0)h.charm=null;return}
  if(h.frenzyT>0)h.frenzyT-=dt;
  if(h.chill>0)h.chill-=dt;
  const haste=(h.chill>0?1.3:1)*(S.buff.aspd>0?0.77:1)*(h.frenzyT>0?0.75:1)*(S.hero>0?0.77:1)*(h.ultT>0?(h.ultId==='flurry'?0.4:h.ultId==='berserk'?0.62:1):1)/h.st.aspd;h.cd-=dt;
  const esc=escapePoint(h);if(esc){moveTo(h,clamp(esc.x,BF.x+18,BF.x+BF.w-18),clamp(esc.y,BF.y+56,BF.y+BF.h-16),h.d.speed*1.35,dt);h.dodge=0.3;
    if(h.R!=='heal'){const t=heroTarget(h);if(t&&dist(h,t)-t.r-h.r<=h.d.range&&h.cd<=0)heroAttack(h,t,haste)}castSkills(h);return}
  castSkills(h);
  if(h.kickOrder){const e=h.kickOrder;if(e.dead||!e.cast||!e.cast.kick)h.kickOrder=null;
    else if(h.kickCd<=0&&canKick(h,e)){doKick(h,e);return}
    else{if(!canKick(h,e))moveTo(h,e.x,e.y,h.d.speed*1.3,dt);const t=heroTarget(h);h.tgt=t;if(t&&h.R!=='heal'&&dist(h,t)-t.r-h.r<=h.d.range&&h.cd<=0)heroAttack(h,t,haste);return}}
  if(h.job){const o=h.job.o;if(o.gone||o.opened)h.job=null;else{if(Math.hypot(h.x-o.x,h.y-(o.y+16))>22)moveTo(h,o.x,o.y+16,h.d.speed*1.5,dt);else{h.job.t+=dt;if(h.job.t>=2.5){h.job=null;openChest(o)}}return}}
  if(h.mv){if(moveTo(h,h.mv.x,h.mv.y,h.d.speed*1.5,dt)){h.hold=Math.max(h.mv.hold??2.5,h.holdMin||0);h.holdMin=0;h.mv=null}}else if(h.hold>0)h.hold-=dt;
  const pinned=!!h.mv||h.hold>0,kited=!pinned&&!S.marks.some(m=>!m.done)&&kiteStep(h,dt);
  if(h.R==='heal'){
    const hurtA=alive(S.heroes).filter(o=>o.hp/o.max<0.93).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
    if(hurtA){const d=dist(h,hurtA);if(d<=h.d.range){if(h.cd<=0){h.cd=h.d.cd*haste;va(h,'cast');h.faceT=hurtA;shot(h,hurtA,'#7dffa0',3);if(h.sp.chain)chainHeal(h,hurtA);else healHero(h,hurtA,h.d.heal)}}else if(!pinned&&!kited)moveTo(h,hurtA.x,hurtA.y,h.d.speed,dt);return}
  }
  const t=heroTarget(h);h.tgt=t;if(!t)return;
  const d=dist(h,t)-t.r-h.r;
  if(d<=h.d.range){if(h.cd<=0)heroAttack(h,t,haste)}
  if(pinned||kited)return;
  const tank=tankH();
  if(h.R==='tank'){const pc=partyC(),dx=pc.x-t.x,dy=pc.y-t.y,l=Math.hypot(dx,dy)||1;if(d>h.d.range)moveTo(h,t.x+dx/l*(t.r+18),t.y+dy/l*(t.r+18),h.d.speed,dt);
    if(t.tgt&&t.tgt!==h&&!t.d.caster&&d<60){t.taunted=true;t.tgt=h}}
  else if(h.R==='mdps'){let dx=t.x-(tank.dead?h.x:tank.x),dy=t.y-(tank.dead?h.y:tank.y);const l=Math.hypot(dx,dy)||1;moveTo(h,t.x+dx/l*(t.r+20),t.y+dy/l*(t.r+20),h.d.speed,dt)}
  else if(d>h.d.range*0.92)moveTo(h,t.x,t.y,h.d.speed,dt);
}
function heroAttack(h,t,haste){
  h.cd=h.d.cd*haste;h.swing=0.14;h.hits++;va(h,ATKA(h),t);h.faceT=t;const AK=h.sp.atk;if(ZV&&AK==='melee')vxSlash(h,t,h.role==='rogue'?'#dcc4ff':h.sp.wv==='fury'?'#ffb08a':'#e4ecff',h.role==='rogue'?0.85:h.sp.wv==='fury'?1.3:1.15,h.role==='rogue');sfx(AK==='arrow'?'arrow':AK==='fire'?'fire':AK==='frost'?'frost':AK==='melee'?(h.role==='rogue'?'slice':h.sp.wv==='fury'?'heavy':h.role==='seer'?'stoneHit':'sword'):h.sp.chain?'water':'holy');let d=h.d.dmg*h.st.dmgMul;
  if(h.st.asp.has('echo')&&h.hits%3===0)d*=2;
  if(h.tl.has('rhythm')&&h.hits%4===0)d*=2;
  if(h.tl.has('rampage')&&Math.random()<0.15)h.skT[0]=0;
  if(h.tl.has('flurryCleave')&&h.ultT>0&&h.ultId==='flurry'){const o=alive(S.enemies).filter(e=>e!==t&&!e.d.static&&dist(e,t)<90).sort((a,b)=>dist(a,t)-dist(b,t))[0];if(o){dealDmg(o,d*0.7,h,{tag:'Отруйний вихор'});if(ZV)vxSlash(h,o,'#dcc4ff',0.8,true)}}
  if(h.kickBuff){d*=3;h.kickBuff=false}
  if(AK==='arrow'){shot(h,t,'#9dffb5',2);dealDmg(t,d,h,{tag:'Постріл'});
    if(h.st.asp.has('ricochet')){const o=alive(S.enemies).filter(e=>e!==t)[0];if(o){shot(t,o,'#9dffb5',2);dealDmg(o,d*0.7,h,{tag:'Рикошет'})}}
    if(h.st.myth.has('storm')&&h.hits%5===0){let prev=t;for(const e of alive(S.enemies).sort((a,b)=>dist(a,t)-dist(b,t)).slice(0,4)){shot(prev,e,'#d8f6ff',4);dealDmg(e,d,h,{tag:'Буревісник'});prev=e}}return}
  if(AK==='fire'){shot(h,t,'#ffb36b',5);dealDmg(t,d,h,{tag:'Фаєрбол'});for(const e of alive(S.enemies))if(e!==t&&dist(e,t)<50)dealDmg(e,d*0.4,h,{quiet:true,nocrit:true,tag:'Фаєрбол (сплеш)'});
    if(h.st.asp.has('ember')){t.burn=3;t.burnD=d*0.6/3;t.burnSrc=h;t.burnTag='Підпал'}
    if(h.st.myth.has('eye')){let prev=t;for(const e of alive(S.enemies).filter(o=>o!==t).sort((a,b)=>dist(a,t)-dist(b,t)).slice(0,2)){shot(prev,e,'#ffb36b',4);dealDmg(e,d*0.6,h,{tag:'Око бурі'});prev=e}}return}
  if(AK==='frost'){const chilled=t.slow>0;shot(h,t,'#bfe9ff',3);dealDmg(t,d,h,{tag:'Крижана стріла'});
    if(chilled&&h.tl.has('chillProc')&&!t.dead&&!t.d.boss&&!t.d.fore&&!t.d.static&&h.hits%3===0){t.stun=Math.max(t.stun||0,1.3);procTalent(h,'chillProc',t)}if(!t.dead)t.slow=Math.max(t.slow||0,1.5);return}
  if(AK==='holy')shot(h,t,'#f2dc8a',2);
  const firstVenom=h.tl.has('venomCrit')&&h.lastVenomTarget!==t&&t.burn>0&&t.burnSrc?.role==='rogue';
  if(h.tl.has('venomCrit'))h.lastVenomTarget=t;
  dealDmg(t,d,h,firstVenom?{crit:true,tag:h.tn.venomCrit}:undefined);
  if(firstVenom)procTalent(h,'venomCrit',t);
  if(h.stepEcho){h.stepEcho=false;if(!t.dead){dealDmg(t,d,h,{tag:h.tn.stepEcho});if(ZV)vxSlash(h,t,'#b48cff',.8)}}
  if(h.role==='rogue'&&(h.st.asp.has('venom')||h.tl.has('rot'))&&!t.dead&&!(t.burn>0&&t.burnTag==='Заразна отрута')){t.burn=4;t.burnD=d*0.4/4*(h.st.asp.has('venom')&&h.tl.has('rot')?1.6:1);t.burnSrc=h;t.burnTag=h.tl.has('rot')?'Гниття':'Отрута'}
}
function coneHit(e,ab,mul){sfx('boom');if(ZV){if(e.d.boss&&e.t!=='boss'){vxAdd({k:'cleave',x:e.x,y:e.y,a:ab.a,w:ab.w,r:ab.r,l:0.4});const wc=e.t==='naga'?['#bfe9ff','#ffffff','#4fb8ff']:['#e6d6ff','#b48cff','#9dffb5'];for(let i=0;i<22;i++){const a=ab.a+rand(-ab.w,ab.w),r=rand(e.r,ab.r);vpart(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,Math.cos(a)*rand(40,120),-rand(30,110),rand(0.4,0.8),wc[i%3],rand(2,4),{drag:2})}}else if(e.d.boss){for(let i=0;i<16;i++){const a=ab.a+rand(-ab.w,ab.w),r=rand(e.r+10,ab.r);vxAdd({k:'spike',x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r+8,l:0.95,t:-(r/ab.r)*0.12,s:rand(0.7,1.25)})}}else vxAdd({k:'cleave',x:e.x,y:e.y,a:ab.a,w:ab.w,r:ab.r,l:0.3})}const hit=alive(S.heroes).filter(h=>dist(h,e)<=ab.r+h.r&&Math.abs(adiff(Math.atan2(h.y-e.y,h.x-e.x),ab.a))<=ab.w+0.1);
  for(const h of hit){dmgHero(h,(h.R==='tank'?ab.tpct:ab.pct)*h.max,false,e,ab.nm||'Конус');if(ab.frost)h.chill=3}
  puddle(e.x+Math.cos(ab.a)*ab.r*0.6,e.y+Math.sin(ab.a)*ab.r*0.6);burst(e.x+Math.cos(ab.a)*ab.r*0.6,e.y+Math.sin(ab.a)*ab.r*0.6,'#ff4d5e',16,220);S.shake=Math.max(S.shake,7)}
function enemyUpdate(e,dt){
  if(e.d.static){staticTick(e,dt);return}
  e.flash-=dt;if(e.vuln>0)e.vuln-=dt;if(e.slow>0)e.slow-=dt;const sl=e.slow>0?0.6:1;if(e.burn>0&&!e.immune){e.burn-=dt;const v=Math.min(e.hp,e.burnD*dt);e.hp-=e.burnD*dt;if(e.burnSrc)addD(e.burnSrc.role,e.burnTag||'Горіння',v);if(Math.random()<0.12)S.fx.push({x:e.x+rand(-e.r,e.r),y:e.y,vx:0,vy:-50,t:0,l:0.4,c:'#ff9b3a',s:4});if(e.hp<=0){kill(e,e.burnSrc);return}}
  if(S.phase!=='fight')return;
  const heroes=alive(S.heroes).filter(h=>!h.bub);if(!heroes.length)return;
  const mul=S.dmgMul*e.bol*(S.t>S.limit+60?1+0.03*(S.t-S.limit-60):1)*(S.afx.includes('rage')&&e.hp<e.max*0.3?1.4:1)*(!e.d.boss&&!e.d.fore&&S.afx.includes('fort')?1.2:1);
  if(e.shellUp>0){e.shellUp-=dt;e.hp=Math.min(e.max,e.hp+e.max*0.03*dt)}
  if(e.stun>0){e.stun-=dt;return}
  if(e.ritual){ritualTick(e,dt);return}
  if(e.cast){e.cast.t+=dt*sl;if(e.cast.t>=e.cast.dur){const c=e.cast;e.cast=null;e.castCd=1.1;castDone(e,c,mul)}
    if(e.d.caster||e.cast)return}
  if(e.d.caster){e.castCd-=dt*sl;if(e.castCd<=0){if(e.bolts>=2){const B={shadow:['big','Тіньовий вибух'],song:['song','Пісня сирени'],raise:['raise','Підняти мертвих']}[e.d.big||'shadow'];e.cast={k:B[0],n:B[1],t:0,dur:2.6,kick:true};e.bolts=0;sfx('warn')}
      else{e.cast={k:'bolt',n:e.d.bolt?e.d.bolt.n:'Стріла тіні',t:0,dur:1.0,kick:false,tgt:heroes[ri(heroes.length)]};e.bolts++}}return}
  if(e.d.goblin){goblinTick(e,dt,heroes);return}
  if(e.runner){runnerTick(e,dt);return}
  if(e.elite)eliteTick(e,dt,heroes);
  const tank=tankH();
  if(e.d.stalker&&!e.taunted){const soft=heroes.filter(h=>h!==tank).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];e.tgt=soft||heroes[0]}
  else e.tgt=!tank.dead&&!tank.bub?tank:nearest(e,heroes);
  const t=e.tgt;
  if(e.d.boss&&bossTick(e,dt,t,heroes,mul))return;
  if(!e.ab){
    if(e.d.call){e.callT=(e.callT===undefined?6:e.callT)-dt;if(e.callT<=0){e.callT=10;e.cast={k:'call',n:'Клич підмоги',t:0,dur:2.8,kick:true};sfx('warn');return}}
    if(e.d.mend){e.mendT=(e.mendT===undefined?8:e.mendT)-dt;if(e.mendT<=0){e.mendT=12;e.cast={k:'mend',n:'Цілюща хвиля',t:0,dur:2.6,kick:true};sfx('warn');return}}
    if(e.d.exec){e.exT=(e.exT===undefined?7:e.exT)-dt;if(e.exT<=0){const pool=heroes.filter(h=>h.R!=='tank').sort((a,b)=>a.hp/a.max-b.hp/b.max);if(pool.length){e.exT=11;const tg=pool[0];e.cast={k:'exec',n:'Страта',t:0,dur:2.8,kick:true,tgt:tg};sfx('warn');say('Кат готує страту: '+tg.d.n,'#ff8a96');return}}}
    if(e.d.shell&&!(e.shellUp>0)){e.shT=(e.shT===undefined?6:e.shT)-dt;if(e.shT<=0){e.shT=12;e.cast={k:'shell',n:'Сховатися в панцир',t:0,dur:2.4,kick:true};sfx('warn');return}}}
  if(e.d.bubbles){e.bubT=(e.bubT===undefined?5:e.bubT)-dt;if(e.bubT<=0){e.bubT=13;trapBubble(1,e)}}
  if(e.d.net&&t&&!t.bub){e.netT=(e.netT===undefined?3.5:e.netT)-dt;if(e.netT<=0&&dist(e,t)<260){e.netT=8;t.stun=Math.max(t.stun||0,2);t.netV=2;t.mv=null;t.hold=0;t.kickOrder=null;num(t.x,t.y-44,'СІТКА','#d8ffe0',true);lg('Сітка на '+t.d.n+' ('+e.d.n+')','#d8ffe0');shot(e,t,'#cfe8d8',2);va(e,'attack')}}
  if(e.d.blink&&t){e.blT=(e.blT===undefined?3:e.blT)-dt;if(e.blT<=0&&dist(e,t)>90){e.blT=7;if(ZV)vxImpact('shadow',e.x,bodyY(e));burst(e.x,e.y,'#a8e6ff',10,180);const a=rand(0,6.283);e.x=t.x+Math.cos(a)*(t.r+e.r+6);e.y=t.y+Math.sin(a)*(t.r+e.r+6);inBF(e);if(e.v){e.v.px=e.x;e.v.py=e.y}if(ZV)vxImpact('frost',e.x,bodyY(e));e.cd=0.4}}
  if(e.d.frenzy&&!e.frz&&e.hp<e.max*0.4){e.frz=true;say(e.d.n+' у шаленстві!','#ff8a96');lg(e.d.n+': шаленство (атаки швидші)','#ffb35a')}
  if(e.d.cleave){if(e.ab){e.ab.t+=dt;if(e.ab.t>=e.ab.tel){coneHit(e,e.ab,mul);e.ab=null}return}
    e.clv-=dt;if(e.clv<=0){e.clv=7;e.a=Math.atan2(t.y-e.y,t.x-e.x);e.ab={k:'cone',t:0,tel:1.3,a:e.a,r:115,w:0.75,pct:Math.min(1.1,0.6+0.03*(S.L-1)),tpct:0.2,nm:'Розмах · '+e.d.n};return}}
  const d=dist(e,t)-e.r-t.r;
  const fast=e.elite&&e.elite.includes('fast')?1.35:1;
  if(d>e.d.range)moveTo(e,t.x,t.y,e.d.speed*sl*fast*(S.afx.includes('rage')&&e.hp<e.max*0.3?1.3:1),dt);
  else{e.cd-=dt*sl*fast;if(e.cd<=0){e.cd=e.d.cd*(e.frz?0.6:1);va(e,'attack');if(ZV)vxSlash(e,t,e.d.boss?'#9ff3f0':e.ec||'#ffb0a0',e.d.boss?1.4:e.elite?0.95:0.75);const dd=e.d.dmg*mul*(e.elite?1.25:1);dmgHero(t,dd,false,e);if(e.elite&&e.elite.includes('vamp')){const v=Math.min(e.max-e.hp,dd*0.6);e.hp+=v;if(v>1)num(e.x,e.y-e.r-12,'+'+Math.round(v),'#ff5a7a')}}}
  if(!e.d.boss)e.a=Math.atan2(t.y-e.y,t.x-e.x);
}
function eliteTick(e,dt,heroes){
  if(e.elite.includes('fire')){e.fireT=(e.fireT||0)-dt;const v=e.v?e.v.spd:20;if(e.fireT<=0&&v>12){e.fireT=1.1;if(S.pud.length<26)S.pud.push({x:e.x,y:e.y+6,r:30,t:5,fire:true})}}
  if(e.elite.includes('frost')&&!e.ab){e.novaT=(e.novaT===undefined?4:e.novaT)-dt;if(e.novaT<=0){e.novaT=7;e.ab={k:'nova',t:0,tel:1.5,a:0,w:Math.PI,r:115,pct:0.14+0.01*(S.L-1),tpct:0.08,nm:'Морозна нова · '+e.title,frost:true};sfx('frost')}}
  if(e.ab&&e.ab.k==='nova'&&!e.d.cleave){e.ab.t+=dt;if(e.ab.t>=e.ab.tel){coneHit(e,e.ab,S.dmgMul);e.ab=null}}}
function spawnRunner(){const side=Math.random()<0.5?-1:1,y=BF.y+rand(330,400),x=side<0?BF.x+34:BF.x+BF.w-34,e=mkEnemy(curDun().gen.stalker,x,y);
  e.max=e.hp=Math.round(e.max*1.3);e.tapOnly=true;e.runner={x1:side<0?BF.x+BF.w-26:BF.x+26,y,spd:50};S.enemies.push(e);seen('runner');sfx('warn');
  say(fresh('runner')?'Гонець біжить по підмогу! Тапни його':'Гонець!','#ff6b6b');lg('Гонець біжить по підмогу','#ff6b6b')}
function runnerTick(e,dt){const R_=e.runner;if(e.stun>0){e.stun-=dt;return}
  moveTo(e,R_.x1,R_.y+Math.sin(S.t*5)*6,R_.spd*(e.slow>0?0.55:1)*(e.d.speed?1:1),dt);
  if(Math.abs(e.x-R_.x1)<8){e.dead=true;e.hp=0;e.mark=false;e.escaped=true;S.reinf=S.reinf||{};const nx=S.room+1;if(nx<S.rooms.length)S.reinf[nx]=[ELITE[ri(ELITE.length)].id];
    sfx('pop');say('Гонець утік — у наступній кімнаті підмога','#ff6b6b');lg('Гонець утік: наступна кімната отримає еліту','#ff6b6b');spFail('Гонець утік')}}
function spawnChest(){const pk=alive(S.enemies).filter(e=>!e.d.static),cxp=pk.length?pk.reduce((a,e)=>a+e.x,0)/pk.length:270,x=cxp<270?BF.x+BF.w-62:BF.x+62;
  S.objs.push({k:'chest',x,y:BF.y+rand(200,250),used:false,t:0,life:10,claimed:null});seen('chest');sfx('loot_b');
  say(fresh('chest')?'Загублена скриня! Тапни — боєць піде відкрити':'Скриня!','#7dffa0');lg('З\'явилася загублена скриня','#7dffa0')}
function openChest(o){o.opened=true;o.t=0;sfx('loot_p');S.mechOk++;burst(o.x,o.y-20,'#ffcf4a',24,260);dropLoot(o.x,o.y,'chest');const n=6+S.L;gain({ore:n});S.ore=(S.ore||0)+n;num(o.x,o.y-50,'+'+n+' руди','#e0c28f',true);lg('Скриню відкрито','#7dffa0')}
function chestTick(o,dt){if(o.opened||o.gone)return;o.life-=dt;const pack=alive(S.enemies).some(e=>!e.d.static&&!e.d.goblin&&!e.runner);
  if(o.life<=0||(!pack&&!o.claimed)){o.gone=true;o.t=0;if(o.claimed&&o.claimed.job){o.claimed.job=null}sfx('pop');lg('Загублена скриня зникла','#c2bbdb');spMissed('скриня')}}
function goblinTick(e,dt,heroes){e.life=(e.life||0)+dt;
  const c=partyC(),a=Math.atan2(e.y-c.y,e.x-c.x)+Math.sin(e.life*1.7)*0.9,tx=e.x+Math.cos(a)*80,ty=e.y+Math.sin(a)*80;
  moveTo(e,clamp(tx,BF.x+30,BF.x+BF.w-30),clamp(ty,BF.y+80,BF.y+BF.h-30),e.d.speed*(e.slow>0?0.6:1),dt);inBF(e);
  if(Math.random()<dt*3)S.fx.push({x:e.x+rand(-8,8),y:e.y,vx:0,vy:-30,t:0,l:0.5,c:'#ffcf4a',s:4});
  if(e.life>=12||!alive(S.enemies).some(o=>!o.d.static&&!o.d.goblin)){e.dead=true;e.hp=0;e.mark=false;e.escaped=true;if(ZV)vxImpact('shadow',e.x,bodyY(e));sfx('pop');say('Гоблін утік зі скарбом','#c2bbdb');lg('Скарбовий гоблін утік','#c2bbdb');spMissed('гоблін')}}
function castDone(e,c,mul){const L=S.L,heroes=alive(S.heroes).filter(h=>!h.bub);
  if(c.k==='bolt'){if(!c.tgt.dead){const b=e.d.bolt;shot(e,c.tgt,b?b.c:'#b48cff',3);dmgHero(c.tgt,22*mul,false,e,b?b.n:'Стріла тіні')}return}
  S.missed++;{const sp=curSp();if(sp)sp.miss[c.n]=(sp.miss[c.n]||0)+1}lg('Пропущено: '+c.n+' ('+e.d.n+')','#ffb35a');
  if(c.k==='big'){if(ZV){vxWave(e.x,footY(e),'#b48cff',3,260);for(const h of heroes)vxImpact('shadow',h.x,bodyY(h))}sfx('boom');for(const h of heroes)dmgHero(h,(0.34+0.015*(L-1))*IG()*h.max,false,e,'Тіньовий вибух');S.shake=12;say('Тіньовий вибух по всіх!','#c99bff');burst(e.x,e.y,'#8a5cd6',30,380)}
  if(c.k==='shout'){if(ZV)vxWave(e.x,footY(e),'#7ff3ee',4,300);sfx('boom');for(const h of heroes){dmgHero(h,(0.45+0.015*(L-1))*IG()*h.max,false,e,'Кришталевий рев');const a=rand(0,6.283);h.fear=2;h.fdx=Math.cos(a);h.fdy=Math.sin(a);h.mv=null;h.hold=0}S.shake=12;say('Рев! Загін у страху','#ff8a96')}
  if(c.k==='song'){const boss=!!e.d.boss;if(ZV)vxWave(e.x,footY(e),'#8fd8ff',4,320);sfx('shout');for(const h of heroes){dmgHero(h,((boss?0.35:0.2)+0.012*(L-1))*h.max,false,e,c.n);h.fear=boss?2.2:1.6;h.charm=e;h.mv=null;h.hold=0;h.kickOrder=null}S.shake=8;say('Пісня! Загін зачарований','#8fd8ff')}
  if(c.k==='raise'){for(const s of [-1,1]){const o=mkEnemy('skel',e.x+s*52,e.y+24,0.7);S.enemies.push(o);if(ZV){vxImpact('shadow',o.x,o.y-10);vxAdd({k:'ring',x:o.x,y:o.y+10,r:6,R:40,l:0.4,c:'#b48cff'})}}sfx('warn');say('Некромант підняв мертвих!','#c99bff')}
  if(c.k==='call'){for(const s of [-1,1])S.enemies.push(mkEnemy(e.d.call||'brute',e.x+s*55,e.y+25));say(e.d.n+' покликав підмогу!','#ff8a96')}
  if(c.k==='mend'){for(const o of alive(S.enemies))if(!o.d.static){o.hp=Math.min(o.max,o.hp+o.max*0.3);num(o.x,o.y-o.r-14,'+30%','#7dffa0');if(ZV)vxImpact('heal',o.x,bodyY(o),{b:o})}if(ZV)vxWave(e.x,footY(e),'#7dffa0',3,240);sfx('heal2');say(e.d.n+' зцілила союзників!','#ff8a96')}
  if(c.k==='exec'){const h=c.tgt;if(h&&!h.dead&&!h.bub){va(e,'attack');shot(e,h,'#ff5a5a',4);if(ZV){vxSlash(h,h,'#ff8080',1.4);vxImpact('shadow',h.x,bodyY(h))}dmgHero(h,(0.85+0.02*(L-1))*h.max,false,e,'Страта');S.shake=10;sfx('boom')}}
  if(c.k==='shell'){e.shellUp=5;sfx('shield');say('Панцир!','#8fe8c8')}
  if(c.k==='nova'){if(ZV){vxWave(e.x,footY(e),'#9dffb5',3,330);vxWave(e.x,footY(e),'#b48cff',3,300);for(const h of heroes)vxImpact('shadow',h.x,bodyY(h))}sfx('boom');for(const h of heroes)dmgHero(h,(0.48+0.015*(L-1))*h.max,false,e,'Нова смерті');S.wither=6;S.shake=12;say('Нова смерті! Лікування −50%','#c99bff')}
}
function bossTick(e,dt,t,heroes,mul){const L=S.L,d=e.d;
  if(d.ritual&&!e.ritDone&&!e.ab&&e.hp<=e.max*d.ritual){startRitual(e);return true}
  if(d.split&&e.split.length&&e.hp/e.max<=e.split[0]){e.split.shift();for(const s of [-1,1])S.enemies.push(mkEnemy(d.split,e.x+s*70,e.y-30,d.split==='crys'?1:0.8));say(d.split==='crys'?'Уламки! Тягни бійців на них або став череп':'Глибинники випливають!','#5fe0e0')}
  if(e.ab){e.ab.t+=dt;if(e.ab.t>=e.ab.tel){coneHit(e,e.ab,mul);e.ab=null}return true}
  e.abil-=dt;
  if(e.abil<=0){let o=d.abil.filter(k=>k!==e.last);
    if(S.wave)o=o.filter(k=>k!=='wave');if(S.zones.some(z=>z.spike))o=o.filter(k=>k!=='spikes');
    if(alive(S.enemies).filter(x=>x.t==='skel').length>=3)o=o.filter(k=>k!=='raise');
    if(heroes.filter(h=>h.R!=='tank').length<2)o=o.filter(k=>k!=='bubble');
    if(!o.length)o=['cone'];
    if(!S.tut&&(!e.last||e.last==='cone'||e.last==='raise')&&o.some(k=>k!=='cone'&&k!=='raise'))o=o.filter(k=>k!=='cone'&&k!=='raise');
    let k=e.opening&&o.includes(e.opening)?e.opening:o[ri(o.length)];e.opening=null;if(S.tut&&!S.tut.done.mark&&o.includes('marks'))k='marks';else if(S.tut&&!S.tut.done.soak&&o.includes('soak'))k='soak';
    e.last=k;e.abil=rand(3.8,4.6);
    if(k==='cone'){const C=d.cone;e.a=Math.atan2(t.y-e.y,t.x-e.x);e.ab={k,t:0,tel:1.3,a:e.a,r:e.parts&&e.parts.horn.broken?115:C.r,w:C.w,pct:Math.min(1.2,0.7+0.03*(L-1)),tpct:0.25+0.01*(L-1),nm:C.n};say(C.n+'!','#ff8a96');return true}
    if(k==='marks'){va(e,'roar');const cnt=(L>=6?3:2)-(e.parts&&e.parts.back.broken?1:0),pool=heroes.slice().sort(()=>Math.random()-0.5).slice(0,cnt);for(const h of pool)S.marks.push({h,t:0,tel:2.4});say(fresh('mark')?'Мітки! Тапни мітку — розійтись':'Мітки!','#c99bff');seen('mark');S.slowT=0.8;sfx(S.dun==='mines'?'crystal_spread':'mark')}
    if(k==='soak'){va(e,'roar');const c=partyC();let x=c.x,y=c.y,tries=0;do{const a=rand(0,6.283),r=rand(110,170);x=clamp(c.x+Math.cos(a)*r,BF.x+90,BF.x+BF.w-90);y=clamp(c.y+Math.sin(a)*r,BF.y+120,BF.y+BF.h-90);tries++}while(tries<8&&Math.hypot(x-e.x,y-e.y)<120);S.soaks.push({x,y,r:78,t:0,tel:3.0});say(fresh('soak')?'Уламок! Тапни його — збір':'Уламок!','#ffcf4a');seen('soak');S.slowT=0.8;sfx(S.dun==='mines'?'crystal_stack':'soak')}
    if(k==='shout'){e.cast={k:'shout',n:'Кришталевий рев',t:0,dur:3.0,kick:true};S.slowT=0.8;sfx('shout');return true}
    if(k==='song'){e.cast={k:'song',n:'Пісня глибин',t:0,dur:3.0,kick:true};S.slowT=0.8;sfx('shout');return true}
    if(k==='nova'){e.cast={k:'nova',n:'Нова смерті',t:0,dur:3.0,kick:true};S.slowT=0.8;sfx('shout');return true}
    if(k==='bubble'){va(e,'roar');trapBubble(L>=6?2:1,e)}
    if(k==='wave'){va(e,'roar');startWave(e)}
    if(k==='spikes'){va(e,'roar');startSpikes(e)}
    if(k==='raise'){va(e,'roar');raiseDead(2)}}
  const want=Math.atan2(t.y-e.y,t.x-e.x);e.a+=clamp(adiff(want,e.a),-1.6*dt,1.6*dt);
  return false}
/* dungeon mechanics: bubbles, tide, bone spikes, raised dead, phylactery ritual */
function trapBubble(n,src){const pool=alive(S.heroes).filter(h=>h.R!=='tank'&&!h.bub).sort(()=>Math.random()-0.5).slice(0,n);
  for(const h of pool){const b=mkEnemy('bubble',h.x,h.y,src.d.boss?1:0.8);b.h=h;b.life=0;b.dur=8;h.bub=b;h.mv=null;h.hold=0;h.kickOrder=null;h.fear=0;h.charm=null;h.stun=0;S.enemies.push(b);if(ZV&&S.dun!=='temple')vxImpact('frost',h.x,bodyY(h));burst(h.x,h.y,'#9fe8ff',14,200)}
  if(pool.length){sfx('bubble');S.slowT=0.6;say(fresh('bubble')?(pool.length>1?'Бульбашки! Тапни — загін розіб\'є':'Бульбашка на '+pool[0].d.n+'! Тапни її'):(pool.length>1?'Бульбашки!':'Бульбашка: '+pool[0].d.n),'#8fd8ff');seen('bubble');lg('Бульбашка: '+pool.map(h=>h.d.n).join(', '),'#8fd8ff')}}
function freeStatic(o){o.dead=true;o.hp=0;o.mark=false;if(o.h){o.h.bub=null;o.h=null}}
function staticTick(e,dt){e.flash-=dt;if(e.d.orb){if(S.phase!=='fight')return;e.life+=dt;if(e.life>=e.dur){freeStatic(e);sfx('boom');S.shake=Math.max(S.shake,9);if(ZV)vxImpact('boomBig',e.x,e.y-28);for(const h of alive(S.heroes))dmgHero(h,(0.2+0.01*(S.L-1))*h.max,false,null,'Вибухова сфера');lg('Сфера вибухнула','#ffb35a')}return}
  if(!e.d.bubble)return;const h=e.h;if(!h||h.dead){freeStatic(e);return}e.x=h.x;e.y=h.y;if(S.phase!=='fight')return;e.life+=dt;
  if(e.life>=e.dur){if(S.dun==='temple'){templeHit(e,'break',null,staticG(e).cy);templeNotice('ПАСТКА ЛОПНУЛА',false)}freeStatic(e);S.missed++;spFail('Бульбашка лопнула');dmgHero(h,(0.85+0.02*(S.L-1))*h.max,false,null,'Бульбашка (лопнула)');lg('Бульбашка лопнула на '+h.d.n,'#ff6b6b');burst(h.x,h.y,'#9fe8ff',26,300);sfx('pop');if(ZV)vxImpact('frost',h.x,bodyY(h))}}
function startWave(e){const cxm=BF.x+BF.w/2,hs=alive(S.heroes),lc=hs.filter(h=>h.x<cxm).length,side=lc>=hs.length-lc?-1:1;
  S.wave={side,x0:side<0?BF.x:cxm-34,x1:side<0?cxm+34:BF.x+BF.w,t:0,tel:3.4};sfx('wave');S.slowT=0.8;say(fresh('wave')?'Приплив! Тапни хвилю — ухилитись':'Приплив!','#8fd8ff');seen('wave');lg('Приплив з '+(side<0?'лівого':'правого')+' боку','#8fd8ff')}
/* ---------- room splits: where the time went ---------- */
const curSp=()=>S&&S.splits?S.splits[S.room]:null;
function splitStart(R){S.splits=S.splits||[];if(S.splits[S.room])return;S.splits[S.room]={i:S.room,n:R.n,ev:R.ev||null,ev2:R.ev2||null,t0:S.t,t1:null,deaths:0,wipes:0,pen:0,miss:{},fail:{},cause:{},ults:0,reinf:!!(S.reinf&&S.reinf[S.room])}}
function spFail(t){const sp=curSp();if(sp)sp.fail[t]=(sp.fail[t]||0)+1}
function spMissed(t){const sp=curSp();if(sp){sp.opp=sp.opp||[];sp.opp.push(t)}}
// expected share of the timer for a room: enemy HP from the room definition (boss and mini-boss take longer per HP)
const PAR_BOSS=1.0,PAR_MINI=0.7,PAR_FIX=0; // fitted to smart-bot room times (tests/sim.cjs)
function roomW(R,i){let hp=0;for(const [t,,,el] of R.mobs){const d=EDEF[t];hp+=d.hp*(el?2:1)*(d.boss?PAR_BOSS:d.fore?PAR_MINI:1)}if(R.wave)for(const t of R.wave)hp+=EDEF[t].hp;return hp+PAR_FIX}
function splitReport(){const sp=S.splits||[],lim=routeLimit(S.L,S.dun,S.training),act=[],W=S.rooms.map(roomW),sw=W.reduce((a,b)=>a+b,0);let inRooms=0;
  for(const x of sp){if(!x)continue;const d=(x.t1??S.t)-x.t0;inRooms+=d;act[x.i]=d+x.pen}
  const transit=S.t-inRooms,avail=lim-transit,par=W.map(w=>avail*w/sw);
  return {act,par,delta:act.map((a,i)=>a==null?null:a-par[i]),lim}}
const plur=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c;
function whyRoom(x){const out=[],top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
  if(x.wipes)out.push('вайп'+(x.wipes>1?' ×'+x.wipes:''));
  if(x.deaths){const c=top(x.cause)[0];out.push(x.deaths+' '+plur(x.deaths,'смерть','смерті','смертей')+(c?' ('+c[0]+')':''))}
  for(const [k,n] of top(x.fail).slice(0,2))out.push(k[0].toLowerCase()+k.slice(1)+(n>1?' ×'+n:''));
  const m=top(x.miss);if(m.length)out.push('не перервано: '+m.slice(0,2).map(([k,n])=>k+(n>1?' ×'+n:'')).join(', '));
  if(x.reinf)out.push('підмога від гонця');
  if(!out.length&&!x.ults)out.push('жодної ульти в цій кімнаті');
  return out.join(', ')}
function mkEv(k,R){if(!k)return null;if(EV_OPP.includes(k)&&S.roomWipes)return null; // opportunities don't come back after a wipe
  if(k==='ambush')return {k,t:0,at:R.beat==='flank'?6:7,wave:R.wave,warn:false,scripted:R.beat==='flank'||!!R.scriptedAmbush,preferredSide:R.flank};
  if(k==='cave')return {k,t:0,next:R.raidRocks?3.5:3,raidRocks:R.raidRocks};
  return {k,t:0,at:k==='runner'?3.5:k==='goblin'?5:4.5}}
// the director: opportunities and the runner show up right when a kick is needed (or a boss mechanic is up)
const pressure=()=>alive(S.enemies).some(e=>e.cast&&e.cast.kick&&e.cast.t<0.35)||S.soaks.some(s=>!s.done)||S.marks.some(m=>!m.done);
function evTick(dt){for(const v of [S.ev,S.ev2])if(v)evStep(v,dt)}
function evStep(v,dt){if(S.phase!=='fight'||S.over)return;v.t+=dt;
  if(!v.done&&(v.k==='runner'||v.k==='chest'||v.k==='goblin')&&v.t>=1.2&&v.t<v.at&&pressure())v.t=v.at;
  if(v.k==='runner'&&!v.done&&v.t>=v.at){v.done=true;spawnRunner()}
  if(v.k==='chest'&&!v.done&&v.t>=v.at){v.done=true;spawnChest()}
  if(v.k==='ambush'&&!v.done){const rest=alive(S.enemies).filter(e=>!e.d.static).length,start=S.rooms[S.room].mobs.length;
    if(!v.warn&&(v.t>=v.at-1.4||rest<=Math.ceil(start/2))){v.warn=true;v.wt=0;v.side=v.preferredSide??(Math.random()<0.5?-1:1);say('Засідка! Друга хвиля з '+(v.side<0?'лівого':'правого')+' боку','#ff8a96');sfx('warn')}
    if(v.warn){v.wt+=dt;if(v.wt>=1.4){v.done=true;const x0=v.side<0?BF.x+40:BF.x+BF.w-40;
          if(v.scripted)lg('Друга хвиля увійшла з флангу','#ffb35a');
          v.wave.forEach((t,i)=>{const e=mkEnemy(t,x0+rand(-10,10),BF.y+(v.scripted?254:200)+i*48);S.enemies.push(e);if(ZV)vxImpact('shadow',e.x,e.y-10)});S.shake=5}}}
  if(v.k==='goblin'&&!v.done&&v.t>=v.at){v.done=true;const side=Math.random()<0.5?-1:1,e=mkEnemy('goblin',side<0?BF.x+60:BF.x+BF.w-60,BF.y+260);e.life=0;S.enemies.push(e);sfx('loot_b');say(fresh('goblin')?'Скарбовий гоблін! Тапни його, щоб наздогнати':'Гоблін!','#ffcf4a');seen('goblin');lg('З\'явився скарбовий гоблін','#ffcf4a')}
  if(v.k==='cave'){
    v.next-=dt;
    if(v.next<=0&&alive(S.enemies).some(e=>!e.d.static)){
      v.next=v.raidRocks?rand(5,6.1):rand(3.8,5);
      const hs=alive(S.heroes);
      const targets=v.raidRocks?hs.slice().sort((a,b)=>a.y-b.y).filter((h,i,list)=>i===0||list.slice(0,i).every(o=>dist(o,h)>76)).slice(0,v.raidRocks):Array.from({length:3},()=>hs[ri(hs.length)]);
      for(const h of targets){
        const x=clamp((h?h.x:270)+(v.raidRocks?0:rand(-60,60)),BF.x+40,BF.x+BF.w-40);
        const y=clamp((h?h.y:500)+(v.raidRocks?0:rand(-50,50)),BF.y+120,BF.y+BF.h-30);
        S.zones.push({x,y,r:v.raidRocks?46:40,t:0,tel:v.raidRocks?2:1.6,pct:0.18+0.01*(S.L-1),nm:curDun().cave,dodge:true,rock:true,raidRock:!!v.raidRocks});
      }
      if(v.raidRocks&&!v.told&&targets.length){v.told=true;say('Обвал! Тапни кільце, щоб відійти','#ffd491')}
      sfx('soak');
    }
  }
}

function useObj(o){if(!o||o.used||o.gone||S.phase!=='fight')return;
  if(o.choice){
    const key=S.room+':'+o.choice;if(S.roomChoices[key])return;
    S.roomChoices[key]=o.k;
    for(const a of S.objs)if(a!==o&&a.choice===o.choice){a.used=true;a.gone=true}
    lg('Водовідлив: '+(o.choiceLabel||OBJS[o.k].n),'#f2cd88');
  }
  if(o.k==='chest'){if(o.gone||o.opened)return;const hs=alive(S.heroes).filter(h=>!h.bub&&!(h.stun>0)&&h.fear<=0),pool=hs.filter(h=>h.R!=='tank'&&h.R!=='heal'),h=nearest(o,pool.length?pool:hs);if(!h)return;
    o.used=true;o.claimed=h;h.job={o,t:0};h.mv=null;h.kickOrder=null;sfx('click');return}o.used=true;o.t=0;const L=S.L;sfx('click');
  if(o.k==='keg'){o.fuse=0.7;sfx('ignite');return}
  if(o.k==='fountain'){for(const h of alive(S.heroes)){const v=Math.min(h.max-h.hp,h.max*0.3);h.hp+=v;h.hot=3;h.hotR=0.03;h.fear=0;h.charm=null;num(h.x,h.y-30,'+'+Math.round(v),'#7dffa0');if(ZV)vxAdd({k:'pillar',b:h,l:0.9})}sfx('tide');S.mechOk++;return}
  if(o.k==='brazier'){for(const e of alive(S.enemies))if(!e.d.static&&Math.hypot(e.x-o.x,e.y-o.y)<140){dealDmg(e,e.max*(e.d.boss||e.d.fore?0.04:0.15),null,{tag:'Свята жаровня'});e.slow=Math.max(e.slow||0,4);if(!e.d.boss&&!e.d.fore&&S.dun==='crypt')e.stun=Math.max(e.stun||0,2)}if(ZV){vxAdd({k:'flash',x:o.x,y:o.y-20,r:140,l:0.5,c:'255,230,150'});vxWave(o.x,o.y,'#ffe08a',3,140)}sfx('smite');S.mechOk++;return}
  if(o.k==='shrine'){const k=o.shrineBuff||['dmg','aspd','dr'][ri(3)];S.buff[k]=12;say({dmg:'Святилище люті: +30% урону',aspd:'Святилище швидкості: +30% швидкості атаки',dr:'Святилище захисту: −30% урону по загону'}[k]+' на 12 с','#ffcf4a');sfx('heroism');if(ZV)for(const h of alive(S.heroes))vxAdd({k:'pillar',b:h,l:0.8});return}}
function objTick(dt){for(const o of S.objs){o.t+=dt;if(o.k==='chest'){chestTick(o,dt);continue}if(o.k==='keg'&&o.fuse>0){o.fuse-=dt;if(o.fuse<=0){o.fuse=0;o.gone=true;sfx('boom2');S.shake=12;if(ZV)vxImpact('boomBig',o.x,o.y-16);let n=0;
    for(const e of alive(S.enemies))if(!e.d.static&&Math.hypot(e.x-o.x,e.y-o.y)<100){dealDmg(e,e.max*(e.d.boss||e.d.fore?0.05:0.22),null,{tag:'Бочка з порохом'});if(!e.d.boss&&!e.d.fore&&!e.dead)e.stun=Math.max(e.stun||0,2);n++}
    for(const h of alive(S.heroes))if(Math.hypot(h.x-o.x,h.y-o.y)<100)dmgHero(h,h.max*0.15,false,null,'Бочка з порохом');if(n>=3)S.mechOk++;lg('Бочка вибухнула: '+n+' ворогів','#ffb35a')}}}}
function explTick(dt){if(!S.afx.includes('expl')||S.phase!=='fight'||S.over)return;S.explT-=dt;if(S.explT>0)return;S.explT=rand(8,11);if(alive(S.enemies).filter(e=>e.d.orb).length>=3||!alive(S.enemies).some(e=>!e.d.static))return;
  const c=partyC(),a=rand(0,6.283),r=rand(70,150),o=mkEnemy('orb',clamp(c.x+Math.cos(a)*r,BF.x+40,BF.x+BF.w-40),clamp(c.y+Math.sin(a)*r,BF.y+120,BF.y+BF.h-40));o.life=0;o.dur=6;S.enemies.push(o);seen('orb');sfx('orb');if(ZV)vxAdd({k:'ring',x:o.x,y:o.y+6,r:4,R:34,l:0.35,c:'#ffb35a'})}
function waveTick(dt){const w=S.wave;if(!w)return;w.t+=dt;
  if(!w.hit&&w.t>=w.tel){w.hit=true;w.ht=0;let n=0;for(const h of alive(S.heroes))if(!h.bub&&h.x>=w.x0-h.r*0.5&&h.x<=w.x1+h.r*0.5){dmgHero(h,(0.7+0.02*(S.L-1))*h.max,false,null,'Приплив');h.x+=(w.side<0?1:-1)*60;inBF(h);n++}if(n)spFail('Приплив накрив загін');
    S.shake=Math.max(S.shake,S.dun==='temple'?(n?7:0):10);sfx(S.dun==='temple'&&!n?'wave':'boom');templeNotice(n?'ПРИПЛИВ ЗАЧЕПИВ: '+n:'ВІД ПРИПЛИВУ УХИЛИЛИСЬ',!n);lg(n?'Приплив зачепив: '+n:'Від припливу ухилились',n?'#ffb35a':'#7dffa0');if(!n)S.mechOk++;
    if(ZV&&S.dun!=='temple'){const ex=w.side<0?w.x1:w.x0;for(let i=0;i<26;i++){const y=rand(BF.y+60,BF.y+BF.h-10);vpart(ex+rand(-10,10),y,(w.side<0?1:-1)*rand(60,180),-rand(20,90),rand(0.4,0.8),i%2?'#bfe9ff':'#ffffff',rand(2,4),{drag:2})}}}
  if(w.hit){w.ht+=dt;if(w.ht>0.6)S.wave=null}}
function startSpikes(e){for(const h of alive(S.heroes))if(!h.bub)S.zones.push({x:h.x,y:h.y,r:46,t:0,tel:2.6,spike:true,pct:0.6+0.02*(S.L-1),nm:'Кістяні шипи'});sfx('spikes');S.slowT=0.8;say(fresh('spikes')?'Кістяні шипи! Тапни — зійти':'Шипи!','#e6d6ff');seen('spikes')}
function raiseDead(n){const P=[[BF.x+60,BF.y+150],[BF.x+BF.w-60,BF.y+150],[BF.x+60,BF.y+BF.h-60],[BF.x+BF.w-60,BF.y+BF.h-60]].sort(()=>Math.random()-0.5).slice(0,n);
  for(const [x,y] of P){const o=mkEnemy('skel',x,y,0.5);S.enemies.push(o);if(ZV){vxImpact('shadow',x,y-10);vxAdd({k:'ring',x,y:y+10,r:6,R:40,l:0.4,c:'#b48cff'})}burst(x,y,'#b48cff',14,200)}
  sfx('warn');say('Мертві повстають!','#c99bff');lg('Владика підняв кістяків: '+n,'#c99bff')}
function startRitual(e){e.ritDone=true;e.immune=true;e.ab=null;e.cast={k:'ritual',n:'Ритуал філактерій',t:0,dur:18,kick:false};e.ritual=true;S.zones=S.zones.filter(z=>!z.spike);
  for(const [x,y] of [[BF.x+86,BF.y+176],[BF.x+BF.w-86,BF.y+176],[BF.x+BF.w/2,BF.y+BF.h-70]]){const o=mkEnemy('phyl',x,y);S.enemies.push(o);if(ZV)vxImpact('shadow',x,y-30)}
  say(fresh('ritual')?'Ритуал! Розбий філактерії — тапай їх по черзі':'Ритуал!','#c99bff');seen('ritual');lg('Кістяний Владика почав ритуал','#c99bff');sfx('ritual');S.slowT=0.8;S.shake=8;if(ZV)vxWave(e.x,footY(e),'#b48cff',4,320)}
function ritualTick(e,dt){const c=e.cast;if(!c||c.k!=='ritual'){e.ritual=false;e.immune=false;return}c.t+=dt;
  const left=alive(S.enemies).filter(o=>o.d.phyl);
  if(!left.length){S.mechOk+=2;e.cast=null;e.ritual=false;e.immune=false;e.stun=4;e.vuln=8;e.vulnK=0.25;e.abil=Math.max(e.abil,2);sfx('break');S.shake=12;S.stop=0.1;say('Ритуал зірвано! Владика вразливий','#7dffa0');lg('Ритуал зірвано','#7dffa0');if(ZV)vxImpact('crystalBig',e.x,bodyY(e));return}
  if(c.t>=c.dur){e.cast=null;e.ritual=false;e.immune=false;S.missed++;spFail('Ритуал не зірвано');for(const o of left){freeStatic(o);burst(o.x,o.y,'#b48cff',20,260)}
    e.hp=Math.min(e.max,e.hp+e.max*0.2);for(const h of alive(S.heroes))dmgHero(h,(0.75+0.02*(S.L-1))*h.max,false,e,'Ритуал філактерій');S.shake=14;sfx('boom');say('Ритуал завершено! Удар по всіх','#ff6b6b');lg('Пропущено: Ритуал філактерій','#ffb35a');if(ZV)vxWave(e.x,footY(e),'#b48cff',5,360)}}

function separate(){const all=alive(S.heroes).filter(h=>!h.bub).concat(alive(S.enemies).filter(e=>!e.d.static));
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||0.01,m=a.r+b.r-2+(ZV&&a.role&&b.role?14:0);
    if(d<m){const p=(m-d)/2,ux=dx/d,uy=dy/d,wa=a.d.boss?0:b.d.boss?1:0.5,wb=1-wa;a.x-=ux*p*2*wa;a.y-=uy*p*2*wa;b.x+=ux*p*2*wb;b.y+=uy*p*2*wb}}
  for(const o of all)inBF(o)}

function update(dt){
  if(S.stop>0){S.stop-=dt;return}
  for(const tp of S.taps)tp.t+=dt;S.taps=S.taps.filter(tp=>tp.t<0.35);for(const r of S.rings)r.t+=dt;S.rings=S.rings.filter(r=>r.t<0.45);
  if(S.slowT>0){S.slowT-=dt;dt*=0.35}
  if(S.over){S.over-=dt;dt*=0.3;if(S.over<=0){showResult();return}}
  else S.t+=dt;
  visTick(dt);vxTick(dt);
  S.shake=Math.max(0,S.shake-40*dt);S.wall-=dt;S.hero-=dt;if(S.wither>0)S.wither-=dt;waveTick(dt);explTick(dt);evTick(dt);objTick(dt);for(const k in S.buff)if(S.buff[k]>0)S.buff[k]-=dt;
  if(S.hymn>0){S.hymn-=dt;for(const h of alive(S.heroes)){const v=Math.min(h.max-h.hp,h.max*0.15*dt);h.hp+=v;addH('heal','Гімн',v)}}
  if(S.meteor){S.meteor.t-=dt;if(S.meteor.t<=0){const m=S.meteor;S.meteor=null;if(ZV){ultStamp(m.src,m);vxImpact('fire',m.x,m.y-16);vxBurst(m.x,m.y-12,['#eca471','#ffcf90','#ac6654'],13,200,{p:{sh:'shard'}})}for(const e of alive(S.enemies))if(Math.hypot(e.x-m.x,e.y-m.y)<85)dealDmg(e,160*m.src.st.dmgMul,m.src,{tag:'Метеор'});if(m.crater)S.fires.push({x:m.x,y:m.y,r:100,t:5,dps:m.src.d.dmg*m.src.st.dmgMul*0.6,src:m.src});ring(m.x,m.y,85,'#ffb36b');S.shake=14;burst(m.x,m.y,'#ffb36b',40,420)}}
  for(const l of S.later)l.t-=dt;for(const l of S.later.filter(l=>l.t<=0))l.f();S.later=S.later.filter(l=>l.t>0);
  for(const h of S.heroes)heroUpdate(h,dt);
  for(const q of S.pets)petUpdate(q,dt);S.pets=S.pets.filter(q=>!q.gone);
  totemsTick(dt);
  for(const e of S.enemies)if(!e.dead)enemyUpdate(e,dt);
  if(S.phase==='fight')separate();
  for(const z of S.zones){z.t+=dt;if(!z.boom&&z.t>=z.tel){z.boom=true;burst(z.x,z.y,'#5fe0e0',12,200);S.shake=Math.max(S.shake,4);let hitN=0;for(const h of alive(S.heroes))if(Math.hypot(h.x-z.x,h.y-z.y)<z.r+h.r*0.6){dmgHero(h,z.pct?z.pct*h.max:50*S.dmgMul,false,null,z.nm||'Кристалічний дощ');hitN++}
    if(z.rock||z.bomb){if(!hitN)S.mechOk++;else if(z.raidRock)spFail('Обвал зачепив загін');if(ZV){if(z.bomb)vxImpact('boomBig',z.x,z.y-10);else{vxAdd({k:'ring',x:z.x,y:z.y,r:6,R:z.r,l:0.35,c:'#c9a46a'});vxBurst(z.x,z.y,['#8a7a64','#c9a46a','#5f5574'],14,220,{p:{sh:'shard',vr:8,g:400}})}}S.shake=Math.max(S.shake,z.bomb?9:4)}
    else if(z.spike){if(!hitN)S.mechOk++;else spFail('Шипи зачепили загін');if(ZV)for(let i=0;i<7;i++){const a=rand(0,6.283),r=rand(0,z.r*0.8);vxAdd({k:'spike',x:z.x+Math.cos(a)*r,y:z.y+Math.sin(a)*r*0.6,l:0.9,t:-rand(0,0.08),s:rand(0.8,1.3),c1:'#e9e2cf',c2:'#ffffff'})}if(hitN){S.shake=Math.max(S.shake,6);sfx('hit')}}else puddle(z.x,z.y)}}
  S.zones=S.zones.filter(z=>!z.boom||z.t<z.tel+0.25);
  for(const m of S.marks){m.t+=dt;if(!m.done&&m.t>=m.tel){m.done=true;const h=m.h;if(!h.dead){const p=Math.min(1.05,0.62+0.02*(S.L-1))*IG();let hitN=0;
    for(const o of alive(S.heroes))if(o!==h&&dist(o,h)<120){dmgHero(o,p*o.max,false,null,'Мітка (стояв поруч)');hitN++}dmgHero(h,0.15*h.max,false,null,'Кришталева мітка');if(!hitN)S.mechOk++;sfx(hitN?'boom':'pop');if(hitN){lg('Мітка на '+h.d.n+' зачепила '+hitN,'#c99bff');spFail('Мітка зачепила союзників')}burst(h.x,h.y,'#c99bff',18,260);if(ZV){vxImpact('crystal',h.x,bodyY(h));vxAdd({k:'ring',x:h.x,y:footY(h),r:20,R:120,l:0.4,c:'#c99bff',w:4})}if(hitN){S.shake=Math.max(S.shake,8);say('Мітка зачепила '+hitN+' союзн.','#c99bff')}}}}
  S.marks=S.marks.filter(m=>!m.done);
  for(const s of S.soaks){s.t+=dt;if(ZV&&!s.fx&&s.t>=s.tel-0.3){s.fx=1;vxAdd({k:'fall',x:s.x,y:s.y,l:0.3})}if(!s.done&&s.t>=s.tel){s.done=true;const ins=alive(S.heroes).filter(h=>Math.hypot(h.x-s.x,h.y-s.y)<s.r+h.r*0.5),tot=1.8+0.05*(S.L-1);
    if(!ins.length){lg('Уламок ніхто не прийняв','#ff6b6b');spFail('Уламок ніхто не прийняв');for(const h of alive(S.heroes))dmgHero(h,(1.15+0.02*(S.L-1))*IG()*h.max,false,null,'Уламок (ніхто не прийняв)');say('Уламок ніхто не прийняв','#ff6b6b')}
    else{if(ins.length>=3)S.mechOk++;lg('Уламок прийняли: '+ins.length,ins.length>=4?'#7dffa0':'#ffb35a');for(const h of ins)dmgHero(h,tot/ins.length*h.max,false,null,'Уламок ('+ins.length+' в колі)')}
    burst(s.x,s.y,'#ffcf4a',30,320);S.shake=Math.max(S.shake,10);sfx('boom')}}
  S.soaks=S.soaks.filter(s=>!s.done);if(S.cmdCd>0)S.cmdCd-=dt;if(S.penT>0)S.penT-=dt;if(S.splitPop&&S.splitPop.t>0)S.splitPop.t-=dt;S.tankDR-=dt;S.partyDR-=dt;
  for(const f of S.fires){f.t-=dt;for(const e of alive(S.enemies))if(!e.immune&&Math.hypot(e.x-f.x,e.y-f.y)<f.r){const v=Math.min(e.hp,f.dps*dt);e.hp-=f.dps*dt;if(f.frost)e.slow=Math.max(e.slow||0,0.4);if(f.src)addD(f.src.role,f.tag||(f.frost?'Буран':'Вогонь'),v);checkCrystalPhase(e);if(e.hp<=0)kill(e,f.src)}}S.fires=S.fires.filter(f=>f.t>0);
  for(const q of S.pud)q.t-=dt;S.pud=S.pud.filter(q=>q.t>0);
  for(const p of S.proj)p.t+=dt;S.proj=S.proj.filter(p=>p.t<p.l);
  for(const d of S.drops)d.t+=dt;S.drops=S.drops.filter(d=>d.t<1.6);
  for(const f of S.fx){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=0.92;f.vy*=0.92}S.fx=S.fx.filter(f=>f.t<f.l);
  for(const m of S.nums)m.t+=dt;S.nums=S.nums.filter(m=>m.t<0.9);
  if(banner&&(banner.t+=dt)>2.4)banner=null;
  tutCheck();
  if(S.over)return;
  if(S.phase==='fight'){
    if(S.enemies.some(o=>o.d.static&&!o.dead)&&!alive(S.enemies).some(o=>!o.d.static))for(const o of S.enemies)if(o.d.static&&!o.dead)freeStatic(o);
    if(!alive(S.enemies).length&&![S.ev,S.ev2].some(v=>v?.scripted&&!v.done)&&!S.objs.some(o=>o.k==='chest'&&o.claimed&&!o.opened&&!o.gone)){if(S.room>=S.rooms.length-1){finish(S.t<=S.limit?'timed':'done');return}S.phase='clear';S.pt=1.8;{const sp=curSp();if(sp){sp.t1=S.t;if(S.rev&&S.rev.act[sp.i]!=null)S.splitPop={d:sp.t1-sp.t0+sp.pen-S.rev.act[sp.i],t:2.6}}}S.zones=[];S.roomWipes=0;lg('Кімнату зачищено','#7dffa0');if(!offerBoon())sfx('room');}
    else if(alive(S.heroes).length&&alive(S.heroes).every(h=>h.R==='heal')&&(S.soloT=(S.soloT||0)+dt)>8){S.soloT=0;for(const h of alive(S.heroes)){h.hp=0;h.dead=true;h.bub=null}say('Цілитель сам не витягне — вайп','#ff6b6b');lg('Лишився тільки цілитель — вайп','#ff6b6b')}
    else if(!alive(S.heroes).length){S.soloT=0;S.wipes++;S.roomWipes++;{const sp=curSp();if(sp)sp.wipes++}if(S.roomWipes>=3){finish('fail');return}S.phase='wipe';S.pt=2.5;lg('Вайп','#ff6b6b');say('Вайп! Кімната з початку ('+S.roomWipes+'/3)','#ff6b6b')}
  }else{S.pt-=dt;if(S.pt<=0){
    for(const h of S.heroes){if(h.dead){h.dead=false;h.hp=h.max*(S.phase==='wipe'?0.5:0.3)}else h.hp=Math.min(h.max,h.hp+h.max*(S.phase==='clear'&&hasBoon('breath') ? .45 : .30));h.fear=0;h.charm=null;h.stun=0;h.netV=0;h.bub=null;h.mv=null;h.hold=0;h.shield=0;if(S.phase==='wipe'){[h.x,h.y]=home(h)}}
    if(S.phase==='clear')S.room++;S.pud=[];S.wither=0;spawnRoom()}}
}
function tutShow(st){S.tut.step=st;S.paused=true;sfx('tut')}
function tutDone(){S.tut.done[S.tut.step.id]=true;S.tut.step=null;S.paused=false}
function tutCheck(){const T=S.tut;if(!T||T.step||S.over||S.phase!=='fight')return;const D=T.done,foes=alive(S.enemies);
  if(!D.intro&&S.t>0.4)return tutShow({id:'intro',act:'any',text:'Це твій загін: Страж (танк), Жриця (лікує), Тінь, Лучниця й Маг. Вони б\'ються самі. Ти — рейд-лідер: робиш тільки ключові рішення.'});
  const c=foes.find(e=>e.cast&&e.cast.kick);if(!D.kick&&c)return tutShow({id:'kick',act:'kick',target:c,text:'Шаман кастує «Тіньовий вибух» — удар по всьому загону. Тапни його: Страж чи Тінь стрибнуть і переб\'ють каст.'});
  const ui=S.heroes.findIndex(h=>!h.dead&&h.ult>=1);if(!D.ult&&D.kick&&ui>=0)return tutShow({id:'ult',act:'card',card:ui,text:'Ульта «'+S.heroes[ui].ultN+'» заряджена. Тапни картку героя, щоб застосувати її.'});
  if(!D.drag&&S.room===1&&D.intro){const h=alive(S.heroes).find(h=>h.R==='mdps')||alive(S.heroes)[0];
    if(h){const tx=clamp(h.x+(h.x<W/2?84:-84),BF.x+24,BF.x+BF.w-24),ty=clamp(h.y-55,BF.y+70,BF.y+BF.h-22);
      return tutShow({id:'drag',act:'drag',target:h,spot:{x:h.x,y:bodyY(h),r:ZV?54:46},dest:{x:tx,y:ty},text:'Візьми підсвіченого героя й перетягни до мітки. Так можна вивести героя з небезпеки або навести його на ворога.'});}}
  const boss=foes.find(e=>e.d.boss);
  if(boss&&!D.hero&&S.heroLeft>0)return tutShow({id:'hero',act:'hero',text:'Бос! Тапни «Героїзм»: 20 секунд більше шкоди й швидші атаки. Один раз за забіг.'});
  if(!D.mark&&S.marks.length)return tutShow({id:'mark',act:'mark',text:'Кришталева мітка вибухне й зачепить усіх поруч. Тапни мітку — загін розбіжиться.'});
  if(!D.soak&&S.soaks.length)return tutShow({id:'soak',act:'soak',text:'Уламок треба прийняти разом: урон ділиться на всіх у колі. Тапни його — загін збереться всередині.'});
  if(!D.part&&boss&&boss.parts&&(boss.parts.horn.broken||boss.parts.back.broken))return tutShow({id:'part',act:'any',spot:{x:boss.x,y:bodyY(boss),r:boss.r+(ZV?70:40)},text:'Злам! Страж б\'є ріг спереду, Тінь — кристали ззаду. Зламана частина послаблює атаку боса й оглушує його.'});
}
function tutTap(p){const st=S.tut.step;
  if(hitRect(p,tutSkipRect(),7)){G.tut=true;save();S.tut=null;S.paused=false;say('Навчання пропущено','#c2bbdb');return}
  if(st.act==='any'){tutDone();return}
  if(st.act==='kick'){const e=st.target;if(e.dead||!e.cast){tutDone();return}const spot=tutCasterSpot(e);if(Math.hypot(p.x-spot.x,p.y-spot.y)<=spot.r+8||actorHit(e,p,16)){tutDone();interrupt(e)}return}
  if(st.act==='card'){const i=Math.floor((p.x-CARD.x0)/(CARD.w+CARD.gap));if(i===st.card&&hitRect(p,cardRect(i))){tutDone();useUlt(i)}return}
  if(st.act==='hero'){const b=HB();if(p.x>=b.x-14&&p.x<=b.x+b.w+14&&p.y>=b.y-14&&p.y<=b.y+b.h+14){tutDone();heroism()}return}
  if(st.act==='mark'){if(S.marks.some(m=>!m.h.dead&&Math.hypot(m.h.x-p.x,m.h.y-p.y)<135)){tutDone();command('spread')}else if(!S.marks.length)tutDone();return}
  if(st.act==='soak'){const s=S.soaks[0];if(!s){tutDone();return}if(Math.hypot(s.x-p.x,s.y-p.y)<s.r+24){tutDone();command('stack')}return}}
function wrap(t,maxW,size){cx.font=`600 ${size}px ${FONT}`;const words=t.split(' '),lines=[];let cur='';for(const w of words){const tr=cur?cur+' '+w:w;if(cx.measureText(tr).width>maxW&&cur){lines.push(cur);cur=w}else cur=tr}if(cur)lines.push(cur);return lines}
function drawTut(){const st=S.tut&&S.tut.step;if(!st)return;
  let sp=null,rc=null;
  if(st.act==='kick'&&!st.target.dead)sp=tutCasterSpot(st.target);
  else if(st.act==='mark'){const m=S.marks.find(m=>!m.h.dead);if(m)sp={x:m.h.x,y:m.h.y,r:128}}
  else if(st.act==='soak'&&S.soaks[0])sp={x:S.soaks[0].x,y:S.soaks[0].y,r:S.soaks[0].r+16};
  else if(st.spot)sp=st.spot;
  if(st.act==='card')rc={x:CARD.x0+st.card*(CARD.w+CARD.gap)-5,y:CARD.y-5,w:CARD.w+10,h:CARD.h+10};
  if(st.act==='hero'){const b=HB();rc={x:b.x-8,y:b.y-8,w:b.w+16,h:b.h+16}}
  cx.save();cx.beginPath();cx.rect(-ox/sc-2,-oy/sc-2,innerWidth/sc+4,innerHeight/sc+4);
  if(sp){cx.moveTo(sp.x+sp.r,sp.y);cx.arc(sp.x,sp.y,sp.r,0,6.283)}if(rc){cx.rect(rc.x,rc.y,rc.w,rc.h)}
  cx.fillStyle='rgba(6,4,12,.76)';cx.fill('evenodd');
  const pu=1+0.05*Math.sin(performance.now()/170);cx.strokeStyle='#ffcf4a';cx.lineWidth=3;
  if(sp){cx.beginPath();cx.arc(sp.x,sp.y,sp.r*pu,0,6.283);cx.stroke()}if(rc){rr(rc.x-2*pu,rc.y-2*pu,rc.w+4*pu,rc.h+4*pu,14);cx.stroke()}
  if(st.act==='drag'){
    const a=drag?.lesson?{x:drag.x,y:drag.y}:st.spot;cx.strokeStyle='#5fe0e0';cx.lineWidth=2;cx.setLineDash([6,5]);
    cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(st.dest.x,st.dest.y);cx.stroke();cx.setLineDash([]);
    cx.beginPath();cx.arc(st.dest.x,st.dest.y,18,0,6.283);cx.stroke();
  }
  const lines=wrap(st.text,430,17),hint=st.act==='drag'?'Перетягни до бірюзового кола':st.act==='any'?'Тапни будь-де або натисни Enter':st.act==='card'?'Тапни підсвічену картку':st.act==='hero'?'Тапни «Героїзм»':'Тапни підсвічене';
  const ph=lines.length*24+58,top=sp?sp.y-sp.r:rc?rc.y:H/2,bot=sp?sp.y+sp.r:rc?rc.y+rc.h:H/2,mid=(top+bot)/2;
  let py=mid>BF.y+BF.h*0.5?top-ph-22:bot+22;py=clamp(py,BF.y+44,CARD.y-ph-14);
  rr(40,py,460,ph,16);cx.fillStyle='#211b38';cx.fill();cx.strokeStyle='#ffcf4a';cx.lineWidth=2;cx.stroke();
  lines.forEach((l,i)=>txt(l,60,py+32+i*24,17,'#f3f0fa','left',600));txt(hint,60,py+ph-16,13,'#ffcf4a','left',700);
  {const b=tutSkipRect();rr(b.x,b.y,b.w,b.h,10)}cx.fillStyle='rgba(33,27,56,.95)';cx.fill();cx.strokeStyle='#3a3358';cx.stroke();txt('Пропустити навчання',W-85,BF.y+24,12,'#c2bbdb','center',700);
  cx.restore()}
function runClock(run){const penalty=run.pen||0;return {elapsed:run.t+penalty,limit:run.limit+penalty}}
function fastFinish(run){const c=runClock(run);return c.elapsed<=c.limit*.8}
function finish(res){
  if(S.over)return;S.result=res;S.over=1.0;{const sp=curSp();if(sp&&sp.t1==null)sp.t1=S.t}sfx(res==='fail'?'fail':'win');
  if(res==='timed')for(let i=0,n=fastFinish(S)?2:1;i<n;i++)S.loot.push(genItem(S.L,'chest'));
  say(res==='timed'?'Вчасно! Бонусна скриня':res==='done'?'Данж пройдено, але без скрині':'Загін здався',res==='fail'?'#ff6b6b':'#ffcf4a');
  if(res!=='fail')burst(270,400,'#ffcf4a',50,420);
}
function fmtN(v){return v>=10000?(v/1000).toFixed(1)+'k':String(Math.round(v))}
function tmS(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function meterHtml(title,vals,brk,dur){const rows=CLASS_IDS.map(r=>({r,v:vals[r]||0})).filter(o=>o.v>0).sort((a,b)=>b.v-a.v);if(!rows.length)return'';const mx=rows[0].v,tot=rows.reduce((a,o)=>a+o.v,0);
  return `<h3>${title} · ${fmtN(tot)}</h3>`+rows.map(o=>{const ab=Object.entries(brk[o.r]||{}).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]);return `<details class="mrow"><summary><span class="mb" style="width:${(o.v/mx*100).toFixed(1)}%;background:${CLS[o.r].c}"></span><span class="ml">${CLS[o.r].n}</span><span class="mv">${fmtN(o.v)} · ${fmtN(o.v/dur)}/с · ${Math.round(o.v/tot*100)}%</span></summary><div class="mbd">${ab.map(([k,v])=>`<div><span>${esc(k)}</span><b>${fmtN(v)} · ${Math.round(v/o.v*100)}%</b></div>`).join('')}</div></details>`}).join('')}
function renderLog(R){const st=R.st,dur=Math.max(1,R.t),heal={};for(const r of CLASS_IDS)heal[r]=(st.heal[r]||0)+(st.shield[r]||0);
  return '<p>Тапни героя, щоб побачити розбивку за вміннями чи причинами.</p>'+meterHtml('Урон',st.dmg,st.ab,dur)+meterHtml('Лікування і щити',heal,st.hab,dur)+meterHtml('Отриманий урон',st.taken,st.tab,dur)
   +`<h3>Перериви</h3><p>${R.heroes.filter(h=>h.d.kick).map(h=>h.d.n+' '+(st.kicks[h.role]||0)).join(' · ')} · пропущено ${R.missed}</p>`
   +`<h3>Смерті · ${st.deaths.length}</h3>`+(st.deaths.length?st.deaths.map(d=>`<p><b style="color:${CLS[d.role].c}">${tmS(d.t)} ${CLS[d.role].n}</b> — ${esc(d.cause)}</p>`).join(''):'<p>Без смертей.</p>')
   +'<h3>Хронологія</h3>'+R.log.slice(-90).map(l=>`<p><b style="color:#8a83a6">${tmS(l.t)}</b> <span style="color:${l.c}">${esc(l.txt)}</span></p>`).join('')}
function tab(w){$('pLoot').hidden=w!=='loot';$('pLog').hidden=w!=='log';$('rOverview').hidden=w!=='summary';
  for(const [id,n] of [['tbSummary','summary'],['tbLoot','loot'],['tbLog','log']])$(id).setAttribute?.('aria-pressed',String(w===n));
  $('res').scrollTop=0;}
$('tbSummary').addEventListener('click',()=>tab('summary'));
$('tbLoot').addEventListener('click',()=>tab('loot'));$('tbLog').addEventListener('click',()=>tab('log'));
$('lastRun').addEventListener('click',()=>{tab('log');show('res')});
function renderHook(res,step){const rep=splitReport(),sp=S.splits,prev=S.rev;let wi=-1,wd=-1e9;
  const deltas=rep.act.map((time,i)=>prev?(prev.act[i]==null?null:time-prev.act[i]):rep.delta[i]);
  deltas.forEach((d,i)=>{if(d!=null&&d>wd){wd=d;wi=i}});
  const cells=S.rooms.map((R,i)=>{const a=rep.act[i];if(a==null)return `<div class="spc off"><i></i><b>—</b></div>`;
    if(deltas[i]==null)return '<div class="spc off"><i></i><b>—</b></div>';
    const d=deltas[i],cls=d>2?'bad':d<-2?'good':'',ec=R.ev?EVENTS[R.ev].c:i===S.rooms.length-1?'#ffcf4a':'#f3f0fa';
    return `<div class="spc ${cls}${i===wi&&wd>2?' worst':''}"><i style="background:${ec}"></i><b>${Math.abs(d)<1?'0:00':(d<0?'−':'+')+mmss(Math.abs(d))}</b></div>`}).join('');
  const x=wi>=0?sp[wi]:null, clock=runClock(S);
  let why='';
  if(res==='fail'){
    const last=sp.filter(Boolean).pop(),reason=last?whyRoom(last):'';
    why=last?`Забіг завершено в кімнаті ${last.i+1} «${esc(last.n)}»${reason?' · '+esc(reason):''}.`:'Забіг завершився до першої кімнати.';
  }else{
    if(res==='done')why=`Не вистачило <em>${mmss(Math.ceil(clock.elapsed-clock.limit))}</em>.`;
    else if(step===1)why=`До +2 бракувало <em>${mmss(Math.ceil(clock.elapsed-clock.limit*.8))}</em>.`;
    else why=`Запас <span class="gd">${mmss(S.limit-S.t)}</span>.`;
    if(x&&wd>2){
      const reason=whyRoom(x);
      why+=` Кімната ${wi+1} «${esc(x.n)}» · +${mmss(wd)} ${prev?'до минулої спроби':'до орієнтира'}${reason?' · '+esc(reason):''}.`;
    }
  }
  {const op=sp.filter(Boolean).flatMap(x=>(x.opp||[]).map(k=>k+' (кімната '+(x.i+1)+')'));if(op.length)why+=` <span style="color:#ffcf4a">Упущено: ${esc(op.join(', '))}.</span>`}
  if(prev){const tot=S.t+S.pen-prev.total;why=`<span class="${tot<=0?'gd':''}">${tot<=0?'Швидше':'Повільніше'} за минулу спробу на ${mmss(Math.abs(tot))}.</span> `+why}
  $('rHook').innerHTML=`<small>${prev?'кімнати проти минулої спроби':'кімнати проти норми таймера'}</small><div class="splits">${cells}</div><p class="why">${why}</p>`;
  return rep}
function resultRune(state){
  const paths=state==='fail'?['M7 2h10v2h3v14h-3v3H7v-3H4V4h3z','M9 5h6v4h-3v5h-2V9H9zM10 16h2v2h-2z']:
    ['M3 8h3V5h3V3h6v2h3v3h3v7h-3v3h-3v3H9v-3H6v-3H3z','M9 5h6v2h3v3h2v4h-4v4h-2v2h-4v-2H8v-4H4v-4h2V7h3zM6 10v3h4v-3zM14 10v3h4v-3zM11 14v3h2v-3z'];
  return `<svg viewBox="0 0 24 24" shape-rendering="crispEdges"><path fill="#43565c" d="${paths[0]}"/><path fill="currentColor" fill-rule="evenodd" d="${paths[1]}"/></svg>`;
}
function resultTip(run,dun,wasTut,res,newTalent,step){
  if(wasTut&&res==='fail')return 'Повтори навчання. Помаранчева смуга над ворогом означає, що закляття можна перервати.';
  if(res==='fail'){
    const room=run.splits.filter(Boolean).at(-1),reason=room?whyRoom(room):'';
    const match=reason.toLowerCase();
    if(/обвал|приплив|шип/.test(match))return dun.id==='mines'?'Тисни «ВІДІЙТИ», щойно з’явиться попередження, щоб зберегти загін.':'Тапни зону небезпеки, щоб загін відійшов.';
    if(/мітк|улам|перерив|рев|вибух/.test(match))return dun.id==='mines'?'Стеж за командою під полем бою: на ній видно, що натиснути й скільки лишилося часу.':'Стеж за мітками й переривай небезпечні закляття.';
    const slow=run.splits.filter(Boolean).at(-1);
    return slow?`Повтори «${slow.n}»: та сама розстановка ворогів, але можна змінити таланти або спорядження.`:'Перед повтором переглянь, чого бракує загону.';
  }
  if(newTalent)return 'Обери талант у меню загону перед наступним забігом.';
  if(res==='done')return 'Бос повалений. Зіграй ті самі кімнати ще раз, якщо хочеш узяти ключ вчасно.';
  if(dun.id==='mines')return step?'Спробуй новий ключ або повтори цей з іншою парою тактик.':'Спробуй іншу пару тактик у наступному забігу.';
  return 'Повернись до табору, щоб спорядити загін перед наступним ключем.';
}
function showResult(){
  mode='hub';const L=S.L,res=S.result,clock=runClock(S),dun=curDun(),wasTut=!!S.tut,tutWon=wasTut&&res!=='fail';
  const oldKey=G.maxLvl,hadRune=heroUnlocked('rune'),hadTalents=TAL_LV.map((_,i)=>talOpen(i));const step=res==='timed'?(fastFinish(S)?2:1):0;if(step)G.maxLvl=Math.max(G.maxLvl,L+step);
  if(res!=='fail')G.sel=Math.min(G.maxLvl,L+1);
  if(res!=='fail'){G.wk.runs.push({L,d:S.dun,timed:res==='timed'});if(G.wk.runs.length>40)G.wk.runs.sort((a,b)=>b.L-a.L).splice(40);dprog('run',1);dprog('boss',1);dprog('dun:'+S.dun,1);if(res==='timed')dprog('timed',1);if(S.deaths===0)dprog('clean',1)}
  dprog('kicks',S.kicks);dprog('mech',S.mechOk);dprog('epic',S.loot.filter(it=>RX(it.r)>=3).length);
  const rankBefore=getJourneyRank(), broken=S.enemies.some(e=>e.d.boss&&Object.values(e.parts||{}).some(p=>p.broken));
  G.minesJourney=advanceJourney(rankBefore,{dun:S.dun,result:res,L,broken,drafts:S.chosenRooms?.length||0});
  const gained=TRAIL.slice(rankBefore,G.minesJourney);
  const journeyBox=$('rJourney'), next=TRAIL[G.minesJourney];
  journeyBox.hidden=S.dun!=='mines';
  journeyBox.innerHTML=S.dun!=='mines'?'':`<div class="rx-track-head"><small>СВІТЛО БРАМИ · ${G.minesJourney}/3</small><span class="rx-dots" aria-hidden="true">${TRAIL.map((_,i)=>`<i class="${i<G.minesJourney?'on':''}"></i>`).join('')}</span></div>`+
    gained.map(t=>`<p class="rx-earned"><strong>${t.title}.</strong> ${t.reward}</p>`).join('')+
    `<p>${next?next.goal:'<strong>Ти у Варті Копалень.</strong> Біля брами горять три ліхтарі.'}</p>`+
    (S.boons.length?`<small>Твої тактики: ${S.boons.map(id=>PERKS[id].name).join(' · ')}</small>`:'');
  if(res!=='fail'){const b=G.best[S.dun]||{L:0,timed:false};if(L>b.L||(L===b.L&&res==='timed'&&!b.timed))G.best[S.dun]={L,timed:res==='timed'}}
  const talNew=TAL_LV.some((_,i)=>!hadTalents[i]&&talOpen(i));
  const loot=S.loot.slice().sort((a,b)=>RX(b.r)-RX(a.r)||b.ip-a.ip);
  const rw=res==='fail'?{ore:3+L,cry:Math.floor(L/6),ess:0}:{ore:8+3*L,cry:Math.floor(L/3)+(res==='timed'?1:0),ess:L>=8&&res==='timed'?1:0};gain(rw);
  const before=storyCount(G.story),after=storyAdvance(before,{dun:S.dun,level:L,result:res}),chapter=STORY[before];
  const storyWin=after>before,finale=storyWin&&after===STORY.length;
  G.story=after;if(finale)gain(FINALE_REWARD);
  const storyBox=$('rStory');storyBox.hidden=!storyWin;
  storyBox.classList.toggle('story-mines',S.dun==='mines');
  storyBox.innerHTML=storyWin?'<strong>'+(finale?'КАМПАНІЮ ЗАВЕРШЕНО':'РОЗДІЛ '+after+' / '+STORY.length)+'</strong>'+(S.dun==='mines'?' · Далі: '+STORY[after].n:'<br>'+chapter.win)+(finale?'<br>Нагорода: '+costTxt(FINALE_REWARD)+'.':''):'';
  $('rStoryNext').hidden=!storyWin;$('rStoryNext').textContent=finale?'До ключів і нових білдів':'Наступний розділ';
  G.bag.push(...loot);
  if(G.bag.length>80){G.bag.sort((a,b)=>RX(b.r)-RX(a.r)||eip(b)-eip(a));for(const it of G.bag.splice(80)){gain(salv(it));if(it.asp&&!G.codex.includes(it.asp))G.codex.push(it.asp)}}
  save();
  const last=S.rooms[S.room],bossName=EDEF[dun.boss].n;
  $('rHead').className='rx-banner '+(res==='timed'?'ok':res==='done'?'mid':'bad');
  $('rBadge').textContent=res==='timed'?'Вчасно! +'+step:res==='done'?'Після ліміту':'Поразка';
  $('rKey').textContent='Ключ '+L+(G.maxLvl>oldKey?' · відкрито '+G.maxLvl:'');
  $('rT').textContent=res==='fail'?'Загін відступив':dun.id==='mines'?'Кристалоріг повалений':'Підземелля пройдено';
  $('rPlace').textContent=res==='fail'?(last?.n||dun.n):dun.id==='mines'?dun.n:bossName;
  $('rRune').innerHTML=resultRune(res);
  $('rScore').innerHTML=`<div><b>${mmss(clock.elapsed)} / ${mmss(clock.limit)}</b><small>Час забігу</small></div><div><b>${res==='fail'?S.room:S.rooms.length}/${S.rooms.length}</b><small>Кімнат пройдено</small></div><div><b>${S.kicks}</b><small>Перервано заклять</small></div>`;
  $('rS').textContent=[S.deaths?`Смертей: ${S.deaths}`:'Без смертей',S.pen?`Штраф +${S.pen} с`:'',loot.length?`Речей: ${loot.length}`:'','+'+costTxt({...rw,ore:rw.ore+(S.ore||0)})].filter(Boolean).join(' · ');
  const newRune=!hadRune&&heroUnlocked('rune');
  $('rTip').textContent=newRune?'Рунар доступний у загоні: мітки й переривання або щити для союзників.':resultTip(S,dun,wasTut,res,talNew,step);
  $('rTip').setAttribute?.('data-important',String(newRune||res==='fail'));
  if(tutWon){G.tut=true;save()}
  const rev=loot.slice().reverse();
  resultLoot=loot;lootPage=0;renderLoot();
  $('talUnlock').hidden=!(talNew||newRune);
  $('talUnlock').textContent=newRune?'Відкрити загін →':'Обрати таланти →';
  $('rLog').innerHTML=renderLog(S);tab('summary');$('lastRun').hidden=false;
  if(!wasTut){const rep=renderHook(res,step);lastRun={dun:S.dun,L,seed:S.seed,prev:{act:rep.act,total:S.t+S.pen}}}else{$('rHook').innerHTML='';lastRun=null}
  $('rDetail').hidden=wasTut;
  $('rDetail').open=false;
  $('revBtn').hidden=!lastRun;$('nextBtn').hidden=storyWin||(wasTut?res!=='fail':res!=='timed');$('nextBtn').textContent=wasTut?'Повторити навчання':'До ключа '+G.sel;
  $('revBtn').innerHTML='Повторити забіг<small>ті самі кімнати</small>';
  const main=talNew||newRune?'talUnlock':storyWin?'rStoryNext':!$('nextBtn').hidden?'nextBtn':lastRun?'revBtn':'toHub';
  for(const id of ['rStoryNext','nextBtn','revBtn','toHub','talUnlock'])$(id).setAttribute?.('data-primary',String(id===main));
  $('res').scrollTop=0;
  rev.slice(0,14).forEach((it,i)=>setTimeout(()=>{if(it.r!=='w')sfx('loot_'+it.r)},260+i*160));
  show('res');S=null;pushBoard();
}

/* ================= input ================= */
let sc=1,ox=0,oy=0,dpr=1;
const keyHints=globalThis.matchMedia?.('(pointer:fine)').matches??false;
const CARD={y:780,h:PARTY_CARD_HEIGHT,w:100,gap:6,x0:8};
const HB=()=>({x:W-147,y:CARD.y-44,w:137,h:37});
const pauseRect=()=>({x:W-191,y:11,w:64,h:43});
const tutSkipRect=()=>({x:W-158,y:BF.y+4,w:146,h:30});
const cardRect=i=>({x:CARD.x0+i*(CARD.w+CARD.gap),y:CARD.y,w:CARD.w,h:CARD.h});
const hitRect=(p,b,pad=0)=>p.x>=b.x-pad&&p.x<=b.x+b.w+pad&&p.y>=b.y-pad&&p.y<=b.y+b.h+pad;
const toL=e=>({x:(e.clientX-ox)/sc,y:(e.clientY-oy)/sc});
const tutCasterSpot=e=>ZV&&e.v?{x:e.x,y:footY(e)-e.v.top*.62,r:e.v.top*.82+8}:{x:e.x,y:e.y,r:e.r+46};
const actorDistance=(o,p)=>{
  const bottom=ZV&&o.v?footY(o):o.y, top=ZV&&o.v?bottom-o.v.top*.83:o.y-o.r;
  return Math.hypot(p.x-o.x,p.y-clamp(p.y,top,bottom+5));
};
const actorHit=(o,p,pad=0)=>actorDistance(o,p)<o.r+pad;
function pauseGame(){if(!S||S.over||S.tut?.step)return;S.userPaused=!S.userPaused;drag=null}
function onGameBackground(){
  drag=null;
  if(mode==='fight'&&S&&!S.over&&!S.pendingBoon&&!S.tut?.step)S.userPaused=true;
  if(SND.ctx?.state==='running')SND.ctx.suspend().catch(()=>{});
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)onGameBackground()});
addEventListener('pagehide',onGameBackground);
const beginDrag=(e,p,h,lesson=false)=>{drag={id:e.pointerId,h,x:p.x,y:p.y,sx:p.x,sy:p.y,lesson};try{cv.setPointerCapture(e.pointerId)}catch(_){}};
cv.addEventListener('pointerdown',e=>{
  if(mode!=='fight'||!S||S.over||S.pendingBoon||drag||e.button>0)return;
  const p=toL(e),st=S.tut?.step;
  if(S.userPaused){if(hitRect(p,{x:W/2-105,y:H/2+40,w:210,h:54},12)||hitRect(p,pauseRect(),8))pauseGame();return}
  if(st){
    if(st.act==='drag'&&!hitRect(p,tutSkipRect(),7)){
      if(actorHit(st.target,p,24)||Math.hypot(p.x-st.spot.x,p.y-st.spot.y)<=st.spot.r)beginDrag(e,p,st.target,true);
      return;
    }
    tutTap(p);return;
  }
  if(hitRect(p,pauseRect(),7)){pauseGame();return}
  if(p.y>=CARD.y&&p.y<=CARD.y+CARD.h){const i=Math.floor((p.x-CARD.x0)/(CARD.w+CARD.gap));if(i>=0&&i<5&&hitRect(p,cardRect(i)))useUlt(i);return}
  if(hitRect(p,HB(),5)){heroism();return}
  const cue=combatUrgency();if(cue&&hitRect(p,urgentRect(),11)){actOnCue(cue);return}
  if(p.y<BF.y||p.y>BF.y+BF.h)return;
  const h=alive(S.heroes).filter(o=>actorHit(o,p,16)).sort((a,b)=>actorDistance(a,p)-actorDistance(b,p))[0]||null;
  beginDrag(e,p,h)
});
cv.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){const p=toL(e);drag.x=p.x;drag.y=p.y}});
const endDrag=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!S||S.over||S.userPaused)return;
  if(Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)){const p=toL(e);d.x=p.x;d.y=p.y}
  const moved=Math.hypot(d.x-d.sx,d.y-d.sy)>12,h=d.h;
  if(d.lesson){const st=S.tut?.step;if(st?.act==='drag'&&moved&&Math.hypot(st.dest.x-d.x,st.dest.y-d.y)<34){h.focus=null;h.mv={...st.dest};h.hold=0;tutDone()}return}
  if(moved&&h&&!h.dead&&h.fear<=0){
    const en=alive(S.enemies).filter(o=>actorHit(o,d,24)).sort((a,b)=>actorDistance(a,d)-actorDistance(b,d))[0];
    if(en&&h.R!=='heal'){h.focus=en;h.mv=null;h.hold=0;num(en.x,en.y-en.r-30,h.d.n+' → '+en.d.n,h.d.c)}
    else{h.focus=null;h.mv={x:clamp(d.x,BF.x+18,BF.x+BF.w-18),y:clamp(d.y,BF.y+56,BF.y+BF.h-16)};h.hold=0}}
  else if(!moved)tapAt(d.sx,d.sy)};
cv.addEventListener('pointerup',endDrag);
const cancelDrag=e=>{if(drag?.id===e.pointerId)drag=null};
cv.addEventListener('pointercancel',cancelDrag);cv.addEventListener('lostpointercapture',cancelDrag);
addEventListener('keydown',e=>{
  if(mode!=='fight'||!S||S.over||e.repeat)return;
  if(S.pendingBoon){
    const choices=S.pendingBoon, m=/^(?:Digit|Numpad)([1-3])$/.exec(e.code);
    if(m&&choices[+m[1]-1]){e.preventDefault?.();pickBoon(choices[+m[1]-1]);return}
    if(e.code==='Tab'){
      const buttons=Array.from($('draftOptions').querySelectorAll('button')),i=buttons.indexOf(document.activeElement);
      if(buttons.length){e.preventDefault?.();buttons[i<0?0:(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()}
    }
    return;
  }
  const st=S.tut?.step, key=e.code, m=/^Digit([1-5])$/.exec(key), herokey=['KeyE','KeyH','Digit6'].includes(key);
  if(st){
    if(st.act==='any'&&['Enter','Space'].includes(key)){e.preventDefault?.();tutDone()}
    else if(st.act==='kick'&&key==='KeyQ'){const p=tutCasterSpot(st.target);tutTap(p)}
    else if(st.act==='card'&&m&&+m[1]-1===st.card){tutDone();useUlt(st.card)}
    else if(st.act==='hero'&&herokey){tutDone();heroism()}
    else if(st.act==='mark'&&key==='KeyZ'){tutDone();command('spread')}
    else if(st.act==='soak'&&key==='KeyX'){tutDone();command('stack')}
    return
  }
  if(key==='Escape'||key==='KeyP'){e.preventDefault?.();pauseGame();return}
  if(S.userPaused)return;
  if(m)useUlt(+m[1]-1);if(key==='KeyQ')kick();if(key==='KeyZ')command('spread');if(key==='KeyX')command('stack');if(key==='KeyR'){const cue=urgentActions().find(a=>a.cue==='evade');actOnCue(cue)}if(key==='KeyF')actOnCue(urgentActions().find(a=>a.cue==='bubble'||a.cue==='phyl'));if(herokey)heroism()
});

/* ================= drawing ================= */
function resize(){if(typeof campResize==='function')try{campResize()}catch(_){}H=clamp(W*innerHeight/Math.max(1,innerWidth),900,1200);BF.h=H-306;CARD.y=H-CARD.h-12;dpr=renderDensity(innerWidth,innerHeight);cv.width=Math.round(innerWidth*dpr);cv.height=Math.round(innerHeight*dpr);sc=Math.min(innerWidth/W,innerHeight/H);ox=(innerWidth-W*sc)/2;oy=(innerHeight-H*sc)/2;if(ZV)ZV.pxUnit(dpr*sc)}
addEventListener('resize',resize);resize();
function txt(s,x,y,size,c,al,w){cx.font=`${w||700} ${size}px ${FONT}`;cx.textAlign=al||'left';cx.lineJoin='round';cx.lineWidth=Math.max(3,size/4.5);cx.strokeStyle='rgba(10,8,18,.92)';cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)}
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function bar(x,y,w,h,f,c,bg){cx.fillStyle='#0b0914';cx.fillRect(x-1,y-1,w+2,h+2);cx.fillStyle=bg||'#2b2442';cx.fillRect(x,y,w,h);cx.fillStyle=c;cx.fillRect(x,y,w*clamp(f,0,1),h)}
function mmss(s){const neg=s<0;s=Math.abs(s);return(neg?'+':'')+Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')}
const tele=f=>`rgba(255,77,94,${0.14+0.12*f})`;
function drawField(){
  const left=-ox/sc-10, right=W+ox/sc+10, top=-oy/sc-10, bottom=H+oy/sc+10;
  const height=bottom-top;
  if(ZV){
    const minesBoss=S.dun==='mines'&&S.room===S.rooms.length-1;
    const key=[H,left,right,top,bottom,sc,dpr,S.dun,minesBoss,S.room,S.rooms[S.room]?.beat].join('/');
    if(!floorCv||floorKey!==key){
      const scale=Math.min(sc*dpr,2);
      const canvas=document.createElement('canvas');
      canvas.width=Math.ceil((right-left)*scale);canvas.height=Math.ceil(height*scale);
      const field=canvas.getContext('2d');
      field.setTransform(scale,0,0,scale,-left*scale,-top*scale);
      field.save();field.translate(0,top);
      const area={x:-4,y:-4,w:W+8,h:height+8};
      if(S.dun==='mines')drawMinesPixel(field,W,height,area,minesBoss,S.room,S.rooms[S.room]?.beat);
      else if(S.dun==='temple')drawTemplePixel(field,W,height,area,S.room);
      else drawCryptPixel(field,W,height,area,S.room===S.rooms.length-1,S.room);
      field.restore();
      paintWings(field,left,right,top,bottom,W);
      paintLedge(field,left,right,CARD.y-12,bottom);
      const shade=field.createLinearGradient(0,top,0,100);
      shade.addColorStop(0,'rgba(9,12,17,.85)');shade.addColorStop(1,'rgba(9,12,17,0)');
      field.fillStyle=shade;field.fillRect(left,top,right-left,100-top);
      floorCv=canvas;floorKey=key;
    }
    cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(floorCv,left,top,right-left,height);cx.restore();
  }else{
    cx.fillStyle=S.dun==='temple'?'#213944':S.dun==='crypt'?'#302b39':'#31283d';
    cx.fillRect(0,top,W,height);
    cx.fillStyle='rgba(0,0,0,.10)';
    for(let y=BF.y;y<bottom;y+=42)for(let x=(Math.floor(y/42)%2)*38;x<W;x+=76)cx.fillRect(x,y,74,40);
    paintWings(cx,left,right,top,bottom,W);
    paintLedge(cx,left,right,CARD.y-12,bottom);
  }
  drawMotes(cx,S.dun,top,height,S.t);
  for(const fire of S.fires)if(!fire.frost)spellLight(cx,fire.x,fire.y,fire.r*1.35,.20);
  for(const light of S.vx){
    if(light.k==='fireball'||light.k==='fire')spellLight(cx,light.x,light.y+24,60,.18);
    if(light.k==='flash'&&light.r>=24)spellLight(cx,light.x,light.y+20,light.r+48,.18*Math.max(0,1-light.t/light.l));
  }

}
function drawWave(w){if(ZV&&S.dun==='temple'){paintTempleWave(cx,BF,w,S.t);return}const f=clamp(w.t/w.tel,0,1),y0=BF.y+46,y1=BF.y+BF.h,outer=w.side<0?w.x0:w.x1,inner=w.side<0?w.x1:w.x0;cx.save();
  if(!w.hit){cx.fillStyle=`rgba(70,160,255,${0.08+0.1*f})`;cx.fillRect(w.x0,y0,w.x1-w.x0,y1-y0);
    const front=outer+(inner-outer)*f*0.92;const gr=cx.createLinearGradient(outer,0,front,0);gr.addColorStop(0,'rgba(60,150,240,.45)');gr.addColorStop(1,'rgba(140,210,255,.25)');cx.fillStyle=gr;cx.fillRect(Math.min(outer,front),y0,Math.abs(front-outer),y1-y0);
    cx.strokeStyle='#d6f0ff';cx.lineWidth=3;cx.beginPath();for(let y=y0;y<=y1;y+=6){const xx=front+Math.sin(y/16+S.t*7)*5*(w.side<0?1:-1);if(y===y0)cx.moveTo(xx,y);else cx.lineTo(xx,y)}cx.stroke();
    cx.setLineDash([9,7]);cx.strokeStyle='rgba(143,216,255,.85)';cx.lineWidth=2;cx.strokeRect(w.x0+2,y0+2,w.x1-w.x0-4,y1-y0-4);cx.setLineDash([]);
    if(!w.told){const mx=(w.x0+w.x1)/2,my=BF.y+BF.h*0.72,pz=1+0.06*Math.sin(S.t*8);rr(mx-78,my-20,156,30,10);cx.fillStyle='rgba(12,30,60,.8)';cx.fill();cx.strokeStyle='#8fd8ff';cx.lineWidth=2;cx.stroke();txt('ТАП — ухилитись',mx,my+1,14*pz,'#e6f6ff','center',800)}}
  else{const k=Math.min(1,w.ht/0.6);cx.globalAlpha=1-k;const gr=cx.createLinearGradient(outer,0,inner,0);gr.addColorStop(0,'rgba(80,170,255,.6)');gr.addColorStop(1,'rgba(220,245,255,.7)');cx.fillStyle=gr;cx.fillRect(w.x0,y0,w.x1-w.x0,y1-y0)}
  cx.restore()}
function drawChest(o){const x=o.x,y=o.y,T=S.t;if(o.gone&&!o.opened){if(o.t>0.5)return;cx.globalAlpha=1-o.t/0.5}if(o.opened&&o.t>1.2)return;
  if(!o.opened){cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(x,y-18,0,x,y-18,46);g.addColorStop(0,`rgba(125,255,160,${0.22+0.14*Math.sin(T*6)})`);g.addColorStop(1,'rgba(125,255,160,0)');cx.fillStyle=g;cx.beginPath();cx.arc(x,y-18,46,0,6.283);cx.fill();cx.globalCompositeOperation='source-over'}
  cx.fillStyle='rgba(10,6,20,.4)';cx.beginPath();cx.ellipse(x,y+2,24,8,0,0,6.283);cx.fill();
  const O='#2b1f36';cx.lineWidth=2.5;cx.strokeStyle=O;cx.fillStyle='#8a5a36';cx.fillRect(x-20,y-22,40,22);cx.strokeRect(x-20,y-22,40,22);
  const lid=o.opened?-0.9:0;cx.save();cx.translate(x-20,y-22);cx.rotate(lid);cx.fillStyle='#9c6a40';cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,-8);cx.quadraticCurveTo(20,-18,40,-8);cx.lineTo(40,0);cx.closePath();cx.fill();cx.stroke();cx.restore();
  cx.fillStyle='#ffcf4a';cx.fillRect(x-22,y-14,44,4);cx.fillRect(x-3,y-18,6,9);
  if(o.opened){cx.globalCompositeOperation='lighter';cx.fillStyle=`rgba(255,207,74,${0.6*(1-o.t/1.2)})`;cx.beginPath();cx.arc(x,y-26,26,0,6.283);cx.fill();cx.globalCompositeOperation='source-over'}
  else{const f=Math.max(0,o.life/10);cx.lineWidth=4;cx.strokeStyle='rgba(20,14,34,.8)';cx.beginPath();cx.arc(x,y-14,32,0,6.283);cx.stroke();cx.strokeStyle=f<0.3?'#ff8a8a':'#7dffa0';cx.beginPath();cx.arc(x,y-14,32,-Math.PI/2,-Math.PI/2+f*6.283);cx.stroke();
    const h=o.claimed;if(h&&h.job&&h.job.t>0){cx.strokeStyle='#ffcf4a';cx.lineWidth=5;cx.beginPath();cx.arc(x,y-14,24,-Math.PI/2,-Math.PI/2+Math.min(1,h.job.t/2.5)*6.283);cx.stroke()}
    if(!o.claimed&&!S.tut&&fresh('chest'))txt('ТАП',x,y-52,11,'#c9ffd6','center',800)}
  cx.globalAlpha=1}
function drawRunnerExit(){for(const e of S.enemies){if(e.dead||!e.runner)continue;const R_=e.runner,a=0.5+0.5*Math.sin(S.t*8),L0=R_.x1<270;
  cx.save();cx.setLineDash([8,10]);cx.strokeStyle=`rgba(255,107,107,${0.35+0.25*a})`;cx.lineWidth=3;cx.beginPath();cx.moveTo(e.x,R_.y);cx.lineTo(R_.x1,R_.y);cx.stroke();cx.setLineDash([]);
  const gx=L0?BF.x:BF.x+BF.w,g=cx.createLinearGradient(gx,0,gx+(L0?70:-70),0);g.addColorStop(0,`rgba(255,70,90,${0.3+0.3*a})`);g.addColorStop(1,'rgba(255,70,90,0)');cx.fillStyle=g;cx.fillRect(L0?BF.x:BF.x+BF.w-70,R_.y-60,70,90);cx.restore()}}
function drawObj(o){if(o.k==='chest'){cx.save();drawChest(o);cx.restore();return}const x=o.x,y=o.y,T=S.t,pl=0.5+0.5*Math.sin(T*4+x);cx.save();
  cx.fillStyle='rgba(10,6,20,.4)';cx.beginPath();cx.ellipse(x,y+2,24,8,0,0,6.283);cx.fill();
  if(!o.used){cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(x,y-24,0,x,y-24,44);const col=o.k==='keg'?'255,170,80':o.k==='fountain'?'120,230,255':o.k==='brazier'?'255,220,120':'255,207,74';g.addColorStop(0,`rgba(${col},${0.25+0.2*pl})`);g.addColorStop(1,`rgba(${col},0)`);cx.fillStyle=g;cx.beginPath();cx.arc(x,y-24,44,0,6.283);cx.fill();cx.globalCompositeOperation='source-over'}
  const O='#2b1f36';cx.lineWidth=2.5;cx.strokeStyle=O;
  if(o.k==='keg'){if(o.gone){cx.restore();return}cx.fillStyle='#8a5a36';cx.beginPath();cx.moveTo(x-15,y);cx.quadraticCurveTo(x-19,y-20,x-15,y-40);cx.lineTo(x+15,y-40);cx.quadraticCurveTo(x+19,y-20,x+15,y);cx.closePath();cx.fill();cx.stroke();
    cx.fillStyle='#5f6470';for(const yy of [-9,-31]){cx.fillRect(x-17,y+yy,34,4)}cx.fillStyle='#d64545';cx.fillRect(x-6,y-26,12,9);cx.strokeRect(x-6,y-26,12,9);
    cx.strokeStyle='#d9c9a8';cx.lineWidth=2;cx.beginPath();cx.moveTo(x+2,y-40);cx.quadraticCurveTo(x+8,y-50,x+4,y-56);cx.stroke();if(o.fuse>0){cx.fillStyle='#ffe08a';cx.beginPath();cx.arc(x+4,y-56,3+2*Math.random(),0,6.283);cx.fill()}}
  else if(o.k==='fountain'){cx.fillStyle='#5a7f8a';cx.beginPath();cx.ellipse(x,y-8,26,10,0,0,6.283);cx.fill();cx.stroke();cx.fillStyle=o.used?'#3a5560':'#6fc9e8';cx.beginPath();cx.ellipse(x,y-11,20,6,0,0,6.283);cx.fill();
    cx.fillStyle='#6b8f9a';cx.fillRect(x-4,y-34,8,22);cx.strokeRect(x-4,y-34,8,22);if(!o.used){cx.strokeStyle='rgba(200,245,255,.9)';cx.lineWidth=2;for(const s_ of [-1,1]){cx.beginPath();cx.moveTo(x,y-34);cx.quadraticCurveTo(x+s_*12,y-44,x+s_*16,y-14);cx.stroke()}}}
  else if(o.k==='brazier'){cx.strokeStyle=O;cx.fillStyle='#4a4558';for(const s_ of [-1,1]){cx.beginPath();cx.moveTo(x+s_*4,y-16);cx.lineTo(x+s_*14,y);cx.stroke()}cx.beginPath();cx.moveTo(x-16,y-26);cx.lineTo(x+16,y-26);cx.lineTo(x+10,y-14);cx.lineTo(x-10,y-14);cx.closePath();cx.fill();cx.stroke();
    if(!o.used){for(const [c,s_] of [['#ffb347',1],['#fff1b0',0.55]]){cx.fillStyle=c;cx.beginPath();cx.moveTo(x-11*s_,y-26);cx.quadraticCurveTo(x-6*s_,y-40*s_-8,x+Math.sin(T*7)*3,y-26-30*s_);cx.quadraticCurveTo(x+7*s_,y-40*s_-8,x+11*s_,y-26);cx.closePath();cx.fill()}}}
  else{cx.fillStyle='#6b6380';cx.beginPath();cx.moveTo(x-12,y);cx.lineTo(x-8,y-44);cx.lineTo(x,y-52);cx.lineTo(x+8,y-44);cx.lineTo(x+12,y);cx.closePath();cx.fill();cx.stroke();cx.fillStyle=o.used?'#5a5376':'#ffcf4a';cx.beginPath();cx.moveTo(x,y-38);cx.lineTo(x+5,y-28);cx.lineTo(x,y-18);cx.lineTo(x-5,y-28);cx.closePath();cx.fill()}
  if(!o.used&&!S.tut&&(o.choiceLabel||newbie()))txt(o.choiceLabel||OBJS[o.k].n,x,y+18,o.choiceLabel?13:10,o.k==='fountain'?'#9ae8ff':'#efd4a3','center',700);
  cx.restore()}
function staticG(e){if(e.d.orb)return ZV?{x:e.x,cy:e.y-26,R:20}:{x:e.x,cy:e.y,R:e.r+4};if(e.d.bubble){const h=e.h,hv=h&&h.v;return hv&&ZV?{x:e.x,cy:footY(h)-hv.top*0.5-14,R:hv.top*0.64}:{x:e.x,cy:e.y,R:e.r+8}}return ZV?{x:e.x,cy:e.y-30,R:28}:{x:e.x,cy:e.y,R:e.r+4}}
function drawStatic(e){const g=staticG(e),T=S.t;cx.save();
  if(e.d.bubble){const left=clamp(1-e.life/e.dur,0,1);
    if(S.dun==='temple'){cx.restore();paintTempleBubble(cx,g,left,e.mark,e.flash>0);return}
    const gr=cx.createRadialGradient(g.x-g.R*0.3,g.cy-g.R*0.35,g.R*0.1,g.x,g.cy,g.R);gr.addColorStop(0,'rgba(225,250,255,.30)');gr.addColorStop(0.7,'rgba(110,200,255,.14)');gr.addColorStop(1,'rgba(90,180,255,.45)');cx.fillStyle=gr;cx.beginPath();cx.arc(g.x,g.cy,g.R,0,6.283);cx.fill();
    cx.strokeStyle=e.flash>0?'#ffffff':'rgba(190,240,255,.95)';cx.lineWidth=3;cx.stroke();
    cx.globalAlpha=0.85;cx.fillStyle='#ffffff';cx.beginPath();cx.ellipse(g.x-g.R*0.4,g.cy-g.R*0.45,g.R*0.22,g.R*0.09,-0.65,0,6.283);cx.fill();
    for(let i=0;i<4;i++){const k=(T*0.55+i*0.25)%1,bx=g.x+Math.sin(i*2.1+T*2)*g.R*0.45,by=g.cy+g.R*0.6-k*g.R*1.25;cx.globalAlpha=0.7*(1-k);cx.strokeStyle='#e8fbff';cx.lineWidth=1.5;cx.beginPath();cx.arc(bx,by,2+(i%2)*1.6,0,6.283);cx.stroke()}
    cx.globalAlpha=1;cx.strokeStyle=left<0.3?'#ff6b6b':'#8fd8ff';cx.lineWidth=4;cx.beginPath();cx.arc(g.x,g.cy,g.R+6,-Math.PI/2,-Math.PI/2+6.283*left);cx.stroke()}
  else if(e.d.orb){const left=clamp(1-e.life/e.dur,0,1),pz=1+0.08*Math.sin(T*(8+10*(1-left))),R=g.R*0.75*pz;
    cx.fillStyle='rgba(10,6,20,.4)';cx.beginPath();cx.ellipse(e.x,e.y+6,16,6,0,0,6.283);cx.fill();
    cx.globalCompositeOperation='lighter';const gl=cx.createRadialGradient(g.x,g.cy,0,g.x,g.cy,R*2.6);gl.addColorStop(0,`rgba(255,170,80,${0.5+0.3*(1-left)})`);gl.addColorStop(1,'rgba(255,120,40,0)');cx.fillStyle=gl;cx.beginPath();cx.arc(g.x,g.cy,R*2.6,0,6.283);cx.fill();cx.globalCompositeOperation='source-over';
    for(let i=0;i<8;i++){const a=i/8*6.283+T*1.5;cx.beginPath();cx.moveTo(g.x+Math.cos(a-0.25)*R*0.8,g.cy+Math.sin(a-0.25)*R*0.8);cx.lineTo(g.x+Math.cos(a)*R*1.45,g.cy+Math.sin(a)*R*1.45);cx.lineTo(g.x+Math.cos(a+0.25)*R*0.8,g.cy+Math.sin(a+0.25)*R*0.8);cx.closePath();cx.fillStyle='#c8582a';cx.fill();cx.lineWidth=2;cx.strokeStyle='#2b1f36';cx.stroke()}
    cx.beginPath();cx.arc(g.x,g.cy,R,0,6.283);cx.fillStyle=e.flash>0?'#ffffff':'#ff9b3a';cx.fill();cx.lineWidth=3;cx.strokeStyle='#2b1f36';cx.stroke();cx.beginPath();cx.arc(g.x-R*0.3,g.cy-R*0.3,R*0.35,0,6.283);cx.fillStyle='#ffe2a8';cx.fill();
    cx.strokeStyle=left<0.35?'#ff6b6b':'#ffcf4a';cx.lineWidth=3.5;cx.beginPath();cx.arc(g.x,g.cy,g.R+9,-Math.PI/2,-Math.PI/2+6.283*left);cx.stroke()}
  else if(e.d.phyl){const bob=Math.sin(T*2.2+e.x)*4,x=e.x,y=e.y-30+bob;
    cx.fillStyle='rgba(10,6,20,.45)';cx.beginPath();cx.ellipse(x,e.y+8,22,8,0,0,6.283);cx.fill();
    const boss=alive(S.enemies).find(o=>o.ritual);if(boss){cx.strokeStyle='rgba(180,140,255,.6)';cx.lineWidth=2;cx.setLineDash([5,7]);cx.lineDashOffset=-T*40;cx.beginPath();cx.moveTo(x,y);cx.lineTo(boss.x,bodyY(boss));cx.stroke();cx.setLineDash([]);cx.lineDashOffset=0}
    cx.globalCompositeOperation='lighter';const gl=cx.createRadialGradient(x,y,0,x,y,48);gl.addColorStop(0,'rgba(180,120,255,.55)');gl.addColorStop(1,'rgba(180,120,255,0)');cx.fillStyle=gl;cx.beginPath();cx.arc(x,y,48,0,6.283);cx.fill();cx.globalCompositeOperation='source-over';
    cx.fillStyle='#3a2f55';cx.beginPath();cx.moveTo(x-14,e.y+6);cx.lineTo(x-9,e.y-4);cx.lineTo(x+9,e.y-4);cx.lineTo(x+14,e.y+6);cx.closePath();cx.fill();cx.lineWidth=2.5;cx.strokeStyle='#2b1f36';cx.stroke();
    cx.beginPath();cx.moveTo(x,y-30);cx.lineTo(x+16,y-4);cx.lineTo(x,y+22);cx.lineTo(x-16,y-4);cx.closePath();cx.fillStyle=e.flash>0?'#ffffff':'#7a4fc9';cx.fill();cx.lineWidth=3;cx.strokeStyle='#2b1f36';cx.stroke();
    cx.beginPath();cx.moveTo(x,y-30);cx.lineTo(x+16,y-4);cx.lineTo(x,y-2);cx.closePath();cx.fillStyle='#b48cff';cx.fill();
    cx.fillStyle='#efe6ff';cx.beginPath();cx.arc(x,y-5,6.5,0,6.283);cx.fill();cx.fillRect(x-4,y-1,8,5);cx.fillStyle='#2b1f36';cx.fillRect(x-4,y-7,3,3);cx.fillRect(x+1,y-7,3,3);
    for(let i=0;i<3;i++){const a=T*1.6+i*2.094;cx.fillStyle='rgba(225,200,255,.95)';cx.fillRect(x+Math.cos(a)*26-2,y+Math.sin(a)*9-2,4,4)}}
  cx.restore()}
function isCrystalEncounter(){return S.dun==='mines'&&S.room===S.rooms.length-1}
function urgentActions(bossOnly=false){
  const best=[];
  for(const m of S.marks)if(!m.h.dead&&!m.done)best.push({cue:'spread',time:m.tel-m.t,total:m.tel,action:'spread',key:'Z'});
  for(const zone of S.soaks)best.push({cue:'stack',time:zone.tel-zone.t,total:zone.tel,action:'stack',key:'X'});
  for(const e of alive(S.enemies))if(e.cast?.kick&&(!bossOnly||e.d.boss))
    best.push({cue:'interrupt',time:e.cast.dur-e.cast.t,total:e.cast.dur,actor:e,key:'Q'});
  if(!bossOnly){
    for(const z of S.zones)if((z.raidRock||z.spike&&S.dun==='crypt')&&!z.boom)best.push({cue:'evade',time:z.tel-z.t,total:z.tel,action:'scatter',key:'R'});
    if(S.wave&&S.wave.tel>S.wave.t)best.push({cue:'evade',time:S.wave.tel-S.wave.t,total:S.wave.tel,action:'dodge',key:'R'});
    if(S.dun==='crypt'){const boss=S.enemies.find(e=>e.ritual),target=alive(S.enemies).find(e=>e.d.phyl);if(boss&&target&&!S.enemies.some(e=>e.d.phyl&&!e.dead&&e.mark))best.push({cue:'phyl',time:boss.cast.dur-boss.cast.t,total:boss.cast.dur,actor:target,key:'F'})}
    if(S.dun==='temple')for(const e of alive(S.enemies))if(e.d.bubble&&e.h&&!e.mark)
      best.push({cue:'bubble',time:e.dur-e.life,total:e.dur,actor:e,key:'F'});
  }
  return best.filter(x=>x.time>0).sort((a,b)=>a.time-b.time);
}
function crystalUrgency(){return urgentActions(true)[0]}
function combatUrgency(){return S&&S.phase==='fight'&&!S.over&&urgentActions()[0]||null}
const urgentRect=()=>({x:74,y:CARD.y-66,w:224,h:51});
function actOnCue(cue){if(!cue||!S||S.userPaused||S.tut?.step||S.pendingBoon)return;
  if(cue.cue==='bubble'||cue.cue==='phyl'){if(cue.actor&&!cue.actor.dead&&!cue.actor.mark)toggleMark(cue.actor)}
  else if(cue.actor)interrupt(cue.actor);
  else if(S.cmdCd<=0){command(cue.action);S.commandCue={id:cue.action,at:S.t}}
}
function drawZones(){
  const crystalFight=isCrystalEncounter(), beat=S.crystalBeat;
  if(beat)crystalFracture(cx,beat.x,beat.y,beat.victory?134:90,S.t-beat.t+(beat.victory&&S.over?1-S.over:0),beat.phase);
  for(const q of S.pud){const a=Math.min(1,q.t);if(q.fire){cx.fillStyle=`rgba(255,110,40,${(0.3+0.1*Math.sin(S.t*9+q.x))*a})`;cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*0.7,0,0,6.283);cx.fill();cx.strokeStyle=`rgba(255,190,90,${0.7*a})`;cx.lineWidth=2;cx.stroke();continue}cx.fillStyle=`rgba(176,58,152,${0.38*a})`;cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*0.8,0,0,6.283);cx.fill();cx.strokeStyle=`rgba(239,106,196,${0.7*a})`;cx.lineWidth=2;cx.stroke()}
  if(S.wave)drawWave(S.wave);
  const AV=[S.ev,S.ev2].find(v=>v&&v.k==='ambush');drawRunnerExit();if(AV&&AV.warn&&!AV.done){const a=0.5+0.5*Math.sin(S.t*12),L0=AV.side<0,gx=L0?BF.x:BF.x+BF.w,g=cx.createLinearGradient(gx,0,gx+(L0?110:-110),0);g.addColorStop(0,`rgba(255,70,90,${0.25+0.3*a})`);g.addColorStop(1,'rgba(255,70,90,0)');cx.fillStyle=g;cx.fillRect(L0?BF.x:BF.x+BF.w-110,BF.y+120,110,320);cx.fillStyle='#ff8a96';for(let i=0;i<3;i++){const yy=BF.y+200+i*70,xx=L0?BF.x+22+a*8:BF.x+BF.w-22-a*8;cx.beginPath();cx.moveTo(xx,yy-12);cx.lineTo(xx+(L0?14:-14),yy);cx.lineTo(xx,yy+12);cx.closePath();cx.fill()}}
  let spikeTold=false;
  for(const z of S.zones){const f=clamp(z.t/z.tel,0,1);if(z.boom){cx.fillStyle=z.spike?'rgba(240,232,210,.45)':'rgba(210,255,250,.5)';cx.beginPath();cx.arc(z.x,z.y,z.r,0,6.283);cx.fill();continue}
    if(z.raidRock&&ZV){
      // A true circle matches the hit region; the falling stone is a separate cue.
      const p=battleGrid(cx),r=z.r;
      cx.globalAlpha=.72;p.arc(z.x,z.y,r,r,'#ba814f',2);
      cx.globalAlpha=.93;p.arc(z.x,z.y,r-4,r-4,'#ffd899',1,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(.055,f));
      const y=z.y-141*(1-f);
      cx.globalAlpha=1;p.gem(z.x,y,'#432f3e',4);p.gem(z.x,y-3,'#997369',3);p.dot(z.x-4,y-8,'#efd2aa',2,1);
      if(z.t<.26){cx.globalAlpha=.7;p.dot(z.x,z.y,'#eec180',1,5);p.dot(z.x,z.y,'#eec180',5,1)}
      p.end();continue;
    }
    if(z.rock||z.bomb){const col=z.bomb?'255,207,74':'201,164,106';cx.fillStyle=`rgba(${col},${0.12+0.18*f})`;cx.beginPath();cx.ellipse(z.x,z.y,z.r,z.r*0.62,0,0,6.283);cx.fill();cx.strokeStyle=`rgba(${col},.9)`;cx.lineWidth=2.5;cx.beginPath();cx.ellipse(z.x,z.y,z.r,z.r*0.62,0,0,6.283);cx.stroke();cx.fillStyle=`rgba(${col},.35)`;cx.beginPath();cx.ellipse(z.x,z.y,z.r*f,z.r*0.62*f,0,0,6.283);cx.fill();
      if(z.rock){const yy=z.y-160*(1-f);cx.fillStyle='#6b6380';cx.beginPath();cx.moveTo(z.x-10,yy);cx.lineTo(z.x,yy-14);cx.lineTo(z.x+12,yy-4);cx.lineTo(z.x+6,yy+10);cx.closePath();cx.fill();cx.lineWidth=2;cx.strokeStyle='#2b1f36';cx.stroke()}continue}
    if(z.spike){cx.fillStyle=`rgba(40,20,60,${0.35+0.15*f})`;cx.beginPath();cx.ellipse(z.x,z.y,z.r+3,z.r*0.62+3,0,0,6.283);cx.fill();cx.fillStyle=`rgba(220,200,255,${0.16+0.2*f})`;cx.beginPath();cx.ellipse(z.x,z.y,z.r,z.r*0.62,0,0,6.283);cx.fill();cx.fillStyle='rgba(235,225,200,.35)';cx.beginPath();cx.ellipse(z.x,z.y,z.r*f,z.r*0.62*f,0,0,6.283);cx.fill();cx.strokeStyle='#e6d6ff';cx.lineWidth=2.5;cx.beginPath();cx.ellipse(z.x,z.y,z.r,z.r*0.62,0,0,6.283);cx.stroke();
      cx.fillStyle='#efe6d2';for(let i=0;i<8;i++){const a=i/8*6.283,px=z.x+Math.cos(a)*z.r,py=z.y+Math.sin(a)*z.r*0.62;cx.beginPath();cx.moveTo(px-3,py+2);cx.lineTo(px,py-5-5*f);cx.lineTo(px+3,py+2);cx.closePath();cx.fill()}
      cx.strokeStyle='rgba(40,25,60,.6)';cx.lineWidth=1.5;for(let i=0;i<5;i++){const a=i*1.256+z.x*0.01;cx.beginPath();cx.moveTo(z.x,z.y);cx.lineTo(z.x+Math.cos(a)*z.r*0.8*f,z.y+Math.sin(a)*z.r*0.5*f);cx.stroke()}
      if(!spikeTold&&fresh('spikes')){spikeTold=true;txt('ТАП — зійти',z.x,z.y-z.r-58,13,'#e6d6ff','center',800)}continue}
    cx.fillStyle=tele(f);cx.beginPath();cx.arc(z.x,z.y,z.r,0,6.283);cx.fill();cx.fillStyle='rgba(255,77,94,.35)';cx.beginPath();cx.arc(z.x,z.y,z.r*f,0,6.283);cx.fill();cx.strokeStyle='#ff4d5e';cx.lineWidth=2;cx.beginPath();cx.arc(z.x,z.y,z.r,0,6.283);cx.stroke()}
  for(const e of alive(S.enemies))if(e.ab){const a=e.ab,f=clamp(a.t/a.tel,0,1);
    cx.fillStyle=tele(f);cx.beginPath();cx.moveTo(e.x,e.y);cx.arc(e.x,e.y,a.r,a.a-a.w,a.a+a.w);cx.closePath();cx.fill();
    cx.fillStyle='rgba(255,77,94,.35)';cx.beginPath();cx.moveTo(e.x,e.y);cx.arc(e.x,e.y,a.r*f,a.a-a.w,a.a+a.w);cx.closePath();cx.fill();
    cx.strokeStyle='#ff4d5e';cx.lineWidth=2;cx.beginPath();cx.moveTo(e.x,e.y);cx.arc(e.x,e.y,a.r,a.a-a.w,a.a+a.w);cx.closePath();cx.stroke()}
  for(const s of S.soaks){const f=clamp(s.t/s.tel,0,1),total=alive(S.heroes),n=total.filter(h=>Math.hypot(h.x-s.x,h.y-s.y)<s.r+h.r*0.5).length;
    if(crystalFight){drawCrystalZone(cx,'stack',s.x,s.y,s.r,f,n+'/'+total.length);continue}
    cx.fillStyle=`rgba(255,207,74,${0.12+0.1*f})`;cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.283);cx.fill();cx.fillStyle='rgba(255,207,74,.3)';cx.beginPath();cx.arc(s.x,s.y,s.r*f,0,6.283);cx.fill();cx.strokeStyle='#ffcf4a';cx.lineWidth=3;cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.283);cx.stroke();txt((fresh('soak')?'ТАП · ЗБІР ':'')+n+'/'+alive(S.heroes).length,s.x,s.y+6,15,'#ffcf4a','center',800)}
  for(const m of S.marks){const h=m.h;if(h.dead||m.done)continue;const f=clamp(m.t/m.tel,0,1);
    if(crystalFight){drawCrystalZone(cx,'spread',h.x,h.y,120,f);continue}
    cx.fillStyle=`rgba(138,92,214,${0.12+0.12*f})`;cx.beginPath();cx.arc(h.x,h.y,120,0,6.283);cx.fill();cx.strokeStyle='#c99bff';cx.lineWidth=2;cx.stroke();cx.fillStyle='rgba(173,112,245,.22)';cx.beginPath();cx.arc(h.x,h.y,120*f,0,6.283);cx.fill();cx.strokeStyle='#e6d6ff';cx.lineWidth=4;cx.beginPath();cx.arc(h.x,h.y,27,-Math.PI/2,-Math.PI/2+6.283*f);cx.stroke()}
  if(!crystalFight&&S.marks.length&&fresh('mark')){const m=S.marks.find(m=>!m.h.dead);if(m)txt('ТАП — розійтись',m.h.x,m.h.y-90,14,'#e6d6ff','center',800)}
  for(const e of alive(S.enemies))if(e.cast&&e.cast.k==='exec'&&e.cast.tgt&&!e.cast.tgt.dead){const h=e.cast.tgt,f=clamp(e.cast.t/e.cast.dur,0,1),fy=ZV?footY(h):h.y;cx.strokeStyle='rgba(255,80,80,.7)';cx.lineWidth=2;cx.setLineDash([6,6]);cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(h.x,fy);cx.stroke();cx.setLineDash([]);cx.fillStyle=`rgba(255,60,60,${0.15+0.2*f})`;cx.beginPath();cx.ellipse(h.x,fy,30,12,0,0,6.283);cx.fill();cx.strokeStyle='#ff5a5a';cx.lineWidth=3;cx.beginPath();cx.ellipse(h.x,fy,30,12,-Math.PI/2,0,6.283*f);cx.stroke()}
  if(S.meteor){const m=S.meteor,f=clamp(1-m.t/.8,0,1);cx.strokeStyle='#ffb36b';cx.lineWidth=2;cx.beginPath();cx.arc(m.x,m.y,85,0,6.283);cx.fillStyle='rgba(255,136,59,.12)';cx.fill();cx.stroke();cx.beginPath();cx.arc(m.x,m.y,85*f,0,6.283);cx.fillStyle='rgba(255,169,66,.28)';cx.fill()}
}
function crystal(x,y,h,w,c1,c2){cx.fillStyle=c1;cx.beginPath();cx.moveTo(x-w,y);cx.lineTo(x,y-h);cx.lineTo(x,y);cx.fill();cx.fillStyle=c2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x,y-h);cx.lineTo(x+w,y);cx.fill()}
function skull(x,y){cx.fillStyle='#f3f0fa';cx.beginPath();cx.arc(x,y,8,0,6.283);cx.fill();cx.fillRect(x-5,y+4,10,6);cx.fillStyle='#0b0914';cx.fillRect(x-5,y-3,4,4);cx.fillRect(x+1,y-3,4,4);cx.fillRect(x-1,y+6,2,4)}
function drawEnemy(e){
  cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(e.x,e.y+e.r,e.r*1.1,e.r*0.35,0,0,6.283);cx.fill();
  if(e.d.boss&&e.parts){const hb=e.parts.horn.broken,bb=e.parts.back.broken;cx.save();cx.translate(e.x,e.y);cx.rotate(e.a);
    for(const yy of [-24,0,24]){cx.save();cx.translate(-e.r,yy);cx.rotate(-Math.PI/2);bb?crystal(0,0,9,6,'#4a4f63','#2e3242'):crystal(0,0,22,8,'#5fe0e0','#22a6b5');cx.restore()}
    cx.fillStyle=e.flash>0?'#fff':e.stun>0?'#6a6a40':'#3e4a66';cx.fillRect(-e.r,-e.r,e.r*2,e.r*2);cx.fillStyle=e.flash>0?'#fff':'#4f5e80';cx.fillRect(-e.r,-e.r,e.r*2,9);
    cx.save();cx.translate(e.r,0);cx.rotate(Math.PI/2);hb?crystal(0,0,10,10,'#4a4f63','#2e3242'):crystal(0,0,38,13,'#9ff3f0','#2bb3c0');cx.restore();
    cx.fillStyle='#ffe066';cx.fillRect(e.r-20,-20,7,7);cx.fillRect(e.r-20,13,7,7);cx.restore()}
  else{const s=e.r*2;cx.fillStyle=e.flash>0?'#fff':e.d.c;cx.fillRect(e.x-e.r,e.y-e.r,s,s);cx.fillStyle='rgba(255,255,255,.18)';cx.fillRect(e.x-e.r,e.y-e.r,s,4);
    if(e.d.caster){cx.fillStyle='#d8c2ff';cx.fillRect(e.x-3,e.y-e.r-6,6,6)}
    if(e.d.stalker){cx.fillStyle='#0b0914';cx.fillRect(e.x-6,e.y-3,4,3);cx.fillRect(e.x+2,e.y-3,4,3)}
    bar(e.x-18,e.y-e.r-9,36,4,e.hp/e.max,'#e8465f')}
  if(e.slow>0&&!e.d.boss){cx.strokeStyle='#9fd8ff';cx.lineWidth=2;cx.strokeRect(e.x-e.r-3,e.y-e.r-3,e.r*2+6,e.r*2+6)}
  if(e.mark)skull(e.x,e.y-e.r-(e.d.boss?62:22));
  if(e.cast&&e.cast.kick){const yy=e.y-e.r-(e.d.boss?78:34),pz=1+0.12*Math.sin(performance.now()/80);cx.fillStyle='#ff9b2e';cx.beginPath();cx.arc(e.x,yy,15*pz,0,6.283);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=2;cx.stroke();txt('!',e.x,yy+7,20,'#fff','center',800)}
  const tags=S.heroes.filter(h=>!h.dead&&h.focus===e);tags.forEach((h,i)=>{cx.fillStyle=h.d.c;cx.fillRect(e.x+e.r+3,e.y-e.r+i*12,10,10)});
  if(e.stun>0)txt('оглушений',e.x,e.y-e.r-10,13,'#ffe066','center');
  if(e.cast&&e.cast.kick){const c=e.cast,f=clamp(c.t/c.dur,0,1),w=e.d.boss?120:76,x=e.x-w/2,y=e.y+e.r+8;
    cx.fillStyle='#0b0914';cx.fillRect(x-2,y-2,w+4,14);cx.fillStyle=c.kick?'#ff9b2e':'#6b6390';cx.fillRect(x,y,w*f,10);
    if(c.kick){cx.strokeStyle=Math.sin(performance.now()/70)>0?'#fff':'#ff9b2e';cx.lineWidth=2;cx.strokeRect(x-2,y-2,w+4,14)}
    txt(c.kick&&e.kf?(e.kf.state==='ok'?'ТАП — перерив ('+e.kf.k.d.n+')':S.heroes.some(h=>h.kickOrder===e)?c.n+' · перерив у черзі':'ТАП — поставити в чергу'):c.n,e.x,y+26,12,c.kick?(e.kf&&e.kf.state==='ok'?'#ffd29a':'#ff8a8a'):'#c2bbdb','center',c.kick?800:700)}
}
function drawHero(h){
  if(h.dead){cx.fillStyle='#3a3550';cx.fillRect(h.x-14,h.y-14,28,28);cx.strokeStyle='#8a83a6';cx.lineWidth=3;cx.beginPath();cx.moveTo(h.x-8,h.y-8);cx.lineTo(h.x+8,h.y+8);cx.moveTo(h.x+8,h.y-8);cx.lineTo(h.x-8,h.y+8);cx.stroke();return}
  if(h.mv||h.hold>0){const fx=h.mv?h.mv.x:h.x,fy=h.mv?h.mv.y:h.y;cx.strokeStyle='rgba(95,224,224,.8)';cx.lineWidth=2;cx.beginPath();cx.arc(fx,fy+16,12,0,6.283);cx.stroke()}
  cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(h.x,h.y+h.r,h.r,h.r*0.35,0,0,6.283);cx.fill();
  const s=h.r*2;cx.fillStyle=h.flash>0?'#fff':h.inv>0?'#ffb3cf':h.d.c;cx.fillRect(h.x-h.r,h.y-h.r,s,s);cx.fillStyle='rgba(255,255,255,.25)';cx.fillRect(h.x-h.r,h.y-h.r,s,5);
  if(h.shield>0){cx.fillStyle='rgba(143,216,255,.14)';cx.strokeStyle='rgba(143,216,255,.8)';cx.lineWidth=2;cx.beginPath();cx.arc(h.x,h.y,h.r+11,0,6.283);cx.fill();cx.stroke()}
  if(S.wall>0){cx.strokeStyle='#8fb0ff';cx.lineWidth=2;cx.strokeRect(h.x-h.r-3,h.y-h.r-3,s+6,s+6)}
  if(h.castFx>0){const f=h.castFx/0.45;cx.globalAlpha=Math.min(1,f);cx.strokeStyle=h.d.c;cx.lineWidth=4;const g=6+10*(1-Math.min(1,f));cx.strokeRect(h.x-h.r-g,h.y-h.r-g,s+g*2,s+g*2);cx.globalAlpha=1}
  if(S.hero>0){cx.strokeStyle='rgba(255,207,74,.8)';cx.lineWidth=2;cx.strokeRect(h.x-h.r-6,h.y-h.r-6,s+12,s+12)}
  txt(h.d.l,h.x,h.y+7,18,'#0b0914','center',800);
  bar(h.x-18,h.y-h.r-9,36,5,h.hp/h.max,h.hp<h.max*0.3?'#ff5a5a':'#5ad37e');
  if(h.fear>0)txt('?',h.x+h.r+4,h.y-h.r,18,'#ff8a96','left',800);
  if(drag&&drag.h===h){cx.strokeStyle='#fff';cx.lineWidth=2;cx.strokeRect(h.x-h.r-4,h.y-h.r-4,s+8,s+8)}
}
function drawPause(){
  cx.fillStyle='rgba(10,9,18,.82)';cx.fillRect(-ox/sc,-oy/sc,innerWidth/sc,innerHeight/sc);
  rr(W/2-172,H/2-116,344,230,18);cx.fillStyle='#242133';cx.fill();cx.lineWidth=2;cx.strokeStyle='#bba074';cx.stroke();
  txt('На паузі',W/2,H/2-52,30,'#f3e7d4','center',800);
  txt('Бій і таймер зупинені',W/2,H/2-10,17,'#bdb1c5','center',600);
  rr(W/2-105,H/2+40,210,54,10);cx.fillStyle='#e8bd73';cx.fill();
  cx.textAlign='center';cx.font=`800 17px ${FONT}`;cx.fillStyle='#251829';cx.fillText('Продовжити',W/2,H/2+73);
}
function drawHUD(){
  const L=S.L;
  cx.beginPath();cx.moveTo(9,10);cx.lineTo(63,10);cx.lineTo(60,48);cx.quadraticCurveTo(51,60,36,68);cx.quadraticCurveTo(20,60,12,48);cx.closePath();
  const metal=cx.createLinearGradient(0,10,0,68);metal.addColorStop(0,'#614a36');metal.addColorStop(1,'#2a2527');cx.fillStyle=metal;cx.fill();cx.strokeStyle='#c19c6e';cx.lineWidth=2;cx.stroke();
  cx.font=`800 27px ${DISPLAY_FONT}`;cx.textAlign='center';cx.fillStyle='#ffebba';cx.fillText(L,36,41);txt('ключ',36,55,11,'#edd3ab','center',700);
  rr(W-117,11,109,43,7);cx.fillStyle='#252329';cx.fill();cx.lineWidth=1.5;cx.strokeStyle='#aa8965';cx.stroke();
  // room progress: one pip per room, boss room is a skull, event rooms take the event colour
  for(let i=0;i<S.rooms.length;i++){const R=S.rooms[i],px=84+i*26,py=30,ec=R.ev?EVENTS[R.ev].c:null,cur=i===S.room,last=i===S.rooms.length-1;
    if(last){cx.globalAlpha=i<S.room||cur?1:0.45;skull(px,py);cx.globalAlpha=1;if(cur){cx.strokeStyle='#ffcf4a';cx.lineWidth=2;cx.beginPath();cx.arc(px,py+1,12,0,6.283);cx.stroke()}continue}
    cx.beginPath();cx.arc(px,py,cur?8:6,0,6.283);cx.fillStyle=i<S.room?'#7dffa0':cur?(ec||'#f3f0fa'):'#3a3358';cx.fill();
    if(cur){cx.strokeStyle='#ffcf4a';cx.lineWidth=2;cx.beginPath();cx.arc(px,py,11,0,6.283);cx.stroke()}else if(ec&&i>S.room){cx.strokeStyle=ec;cx.lineWidth=2;cx.stroke()}}
  {let ax=76;for(const a of AFX)if(S.afx.includes(a.id)){txt(a.n,ax,62,12,a.c,'left',700);cx.font=`700 12px ${FONT}`;ax+=cx.measureText(a.n).width+12}}
  if(!S.tut?.step&&!S.over){const b=pauseRect();rr(b.x,b.y,b.w,b.h,7);
    cx.fillStyle='#23212b';cx.fill();cx.strokeStyle='#7d6a64';cx.lineWidth=1.5;cx.stroke();
    cx.fillStyle='#ead9c5';cx.fillRect(b.x+24,b.y+12,5,19);cx.fillRect(b.x+35,b.y+12,5,19)}
  const rem=S.limit-S.t;
  cx.font=`800 28px ${DISPLAY_FONT}`;cx.textAlign='right';cx.fillStyle=rem<0?'#ff8e86':rem<15?'#ffcd90':'#fff0d6';cx.fillText(mmss(rem),W-17,43);
  if(S.penT>0){cx.save();cx.globalAlpha=Math.min(1,S.penT/0.5);txt('−'+DEATH_PEN+'с',W-10,70-(1.6-S.penT)*8,16,'#ff6b6b','right',800);cx.restore()}
  else if(S.splitPop&&S.splitPop.t>0){const d=S.splitPop.d;cx.save();cx.globalAlpha=Math.min(1,S.splitPop.t/0.6);txt((d<=0?'−':'+')+mmss(Math.abs(d)),W-10,70,16,d<=0?'#7dffa0':'#ff8a8a','right',800);cx.restore()}
  if(S.rev)txt('реванш',W-10,92,11,'#c2bbdb','right',700);
  {let ax=8;const st=[];if(S.wither>0)st.push(['Тлін '+Math.ceil(S.wither)+'с','#9dffb5']);for(const [k,n] of [['dmg','Лють'],['aspd','Швидкість'],['dr','Захист']])if(S.buff[k]>0)st.push([n+' '+Math.ceil(S.buff[k])+'с','#ffcf4a']);
    for(const [t,c] of st){txt(t,ax,96,12,c,'left',700);cx.font=`700 12px ${FONT}`;ax+=cx.measureText(t).width+12}}
  const boss=S.enemies.find(e=>(e.d.boss||e.d.fore)&&!e.dead);
  if(boss){cx.font=`800 15px ${FONT}`;const nw=Math.max(108,cx.measureText(boss.d.n).width+12);if(boss.ritual||boss.shellUp>0||boss.parts){cx.fillStyle='rgba(12,9,20,.55)';cx.fillRect(BF.x+4,BF.y+4,BF.w-8,50)}txt(boss.d.n,BF.x+12,BF.y+22,15,'#f3f0fa','left',800);bar(BF.x+nw+12,BF.y+11,BF.w-nw-24,12,boss.hp/boss.max,boss.stun>0?'#ffe066':'#e8465f');
    if(boss.ritual){const n=alive(S.enemies).filter(o=>o.d.phyl).length;txt('Ритуал · '+n,BF.x+12,BF.y+44,12,'#c99bff','left',700)}
    if(boss.shellUp>0)txt('Панцир',BF.x+12,BF.y+44,12,'#8fe8c8','left',700);
    let px=BF.x+12;if(boss.parts)for(const k of ['horn','back']){const q=boss.parts[k];txt(q.n,px,BF.y+44,12,q.broken?'#5fe0e0':'#f3f0fa','left',700);if(q.broken)txt('зламано',px+46,BF.y+44,12,'#5fe0e0');else bar(px+46,BF.y+36,70,5,q.hp/q.max,'#f3f0fa');px+=150}}
  const last=cardRect(S.heroes.length-1);
  paintCardsBase(cx,{x:CARD.x0-3,y:CARD.y-2,w:last.x+last.w-CARD.x0+6,h:CARD.h+4});
  for(let i=0;i<S.heroes.length;i++){
    const h=S.heroes[i];
    paintPartyCard(cx,cardRect(i),h,i,S.phase==='fight'&&!S.over&&!S.userPaused,died(h),FONT,keyHints);
  }
  if(G.opts.meter&&S.t>2){const rows=S.heroes.map(h=>({r:h.role,v:S.st.dmg[h.role]})).sort((a,b)=>b.v-a.v),mx=Math.max(1,rows[0].v),x=BF.x+8,y0=BF.y+BF.h-8-rows.length*11;
    cx.fillStyle='rgba(15,12,24,.72)';cx.fillRect(x-4,y0-16,118,rows.length*11+20);txt('урон за сек',x,y0-4,9,'#8a83a6','left',600);
    rows.forEach((o,i)=>{const yy=y0+i*11;cx.fillStyle=CLS[o.r].c;cx.fillRect(x,yy+1,78*o.v/mx,8);txt(String(Math.round(o.v/Math.max(1,S.t))),x+108,yy+9,9,'#f3f0fa','right',700)})}
  if(S.boons?.length&&!S.tut?.step&&!combatUrgency()){
    cx.save();cx.font=`750 12px ${FONT}`;cx.textAlign='left';
    const build=S.boons.map(id=>PERKS[id].name).join('  ·  ');
    const wide=Math.min(360,cx.measureText(build).width+29);
    cx.fillStyle='rgba(20,25,32,.90)';cx.fillRect(10,CARD.y-32,wide,24);
    cx.fillStyle='#edbd80';cx.fillRect(17,CARD.y-23,5,5);
    cx.fillStyle='#d5dfdd';cx.fillText(build,28,CARD.y-16,wide-23);cx.restore();
  }
  {const b=HB(),hr=S.hero>0,ha=S.heroLeft>0;rr(b.x,b.y,b.w,b.h,12);cx.fillStyle=hr?'#ffcf4a':ha?'rgba(58,48,21,.92)':'rgba(30,25,50,.85)';cx.fill();cx.lineWidth=2;cx.strokeStyle=ha||hr?'#ffcf4a':'#3a3358';cx.stroke();
    txt(hr?'ГЕРОЇЗМ '+Math.ceil(S.hero)+'с':ha?'ГЕРОЇЗМ':'витрачено',b.x+b.w/2,b.y+26,hr||ha?15:12,hr?'#2a1a00':ha?'#ffcf4a':'#8a83a6','center',800)}
  const cue=combatUrgency(),beat=S.crystalBeat;
  if(beat?.victory&&!S.tut?.step&&!S.userPaused&&S.t-beat.t<1.6){
    const y=BF.y+250;cx.save();cx.globalAlpha=S.over?Math.min(1,S.over/.32):Math.min(1,(1.6-S.t+beat.t)/.3);
    rr(W/2-160,y,320,58,8);cx.fillStyle='rgba(20,15,26,.93)';cx.fill();cx.strokeStyle='#cfa975';cx.stroke();
    txt('Кристалоріг повалений',W/2,y+36,21,'#ffe4ad','center',800);cx.restore();
  }else if(cue&&!S.tut?.step&&!S.userPaused&&!S.over){
    const r=urgentRect(),queued=cue.actor&&S.heroes.some(h=>h.kickOrder===cue.actor),order=S.commandCue;
    const state=queued?'У ЧЕРЗІ':order&&order.id===cue.action&&S.t-order.at<.5?'НАКАЗ ПОДАНО':'';
    if(S.dun==='temple'||S.dun==='crypt'){
      const id=cue.cue==='bubble'||cue.cue==='phyl'?cue.cue:cue.action==='dodge'?'dodge':cue.action==='scatter'?'scatter':cue.actor?.cast?.k;
      const t=['bubble','phyl','dodge','scatter','song','mend','shell','raise','exec','nova'].includes(id)?id:'interrupt';
      const dstate=cue.action==='dodge'&&S.wave?.told?'Загін рухається':state;
      paintTempleCue(cx,r,t,cue.time,cue.total,keyHints?cue.key:'',dstate,FONT);
    }else drawCrystalCall(cx,cue.cue,cue.time,cue.total,r.x+r.w/2,r.y,keyHints?cue.key:'',state);
  }
  else if(S.dun==='temple'&&S.templeNotice&&!S.over&&!S.userPaused&&!S.tut?.step&&S.t-S.templeNotice.at<1.38){
    const n=S.templeNotice,x=W/2,y=CARD.y-69,t=S.t-n.at;
    cx.save();cx.globalAlpha=Math.min(1,(1.38-t)/.29);
    cx.fillStyle='#192330';cx.fillRect(x-157,y,314,26);
    cx.fillStyle=n.good?'#a1e6ce':'#ffb3a5';cx.fillRect(x-157,y,3,26);
    txt(n.text,x,y+18,13,cx.fillStyle,'center',800);cx.restore();
  }
  else if(boss?.crystalAwake&&beat?.phase&&S.t-beat.t<1.13&&!S.tut?.step&&!S.userPaused&&!S.over){
    cx.save();cx.globalAlpha=Math.min(1,(1.13-S.t+beat.t)/.25);
    txt('СЕРЦЕ ПРОКИНУЛОСЯ',W/2,BF.y+77,16,'#e2b9fb','center',800);cx.restore();
  }
  if(S.roomIntro&&!beat?.victory&&!cue&&!S.tut?.step&&!S.userPaused&&!S.over&&S.t-S.roomIntro.at<1.6){
    const room=S.roomIntro,t=S.t-room.at,alpha=Math.min(1,t/.18,(1.6-t)/.4),y=room.boss?BF.y+255:BF.y-17;
    const c=room.boss?'#e4b7f5':'#e7c889';
    cx.save();cx.globalAlpha=clamp(alpha,0,1);
    const bg=cx.createLinearGradient(W/2-175,0,W/2+175,0);
    bg.addColorStop(0,'rgba(16,12,24,0)');bg.addColorStop(.17,'rgba(16,12,24,.94)');bg.addColorStop(.83,'rgba(16,12,24,.94)');bg.addColorStop(1,'rgba(16,12,24,0)');
    cx.fillStyle=bg;cx.fillRect(W/2-175,y,350,room.events?64:49);
    const label=room.boss?'ФІНАЛЬНИЙ БІЙ':'КІМНАТА '+(S.room+1)+' / '+S.rooms.length;
    txt(label,W/2,y+14,11,c,'center',800);
    cx.font=`800 22px ${DISPLAY_FONT}`;cx.textAlign='center';cx.fillStyle='#fff0da';cx.fillText(room.name,W/2,y+37,300);
    cx.fillStyle=c;cx.fillRect(W/2-55,y+44,110,1);
    if(room.events)txt(room.events,W/2,y+58,11,'#c8bacf','center',650);
    cx.restore();
  }
  if(S.ultBeat&&!banner&&!cue&&!S.over&&!S.userPaused&&!S.tut?.step){
    const age=S.t-S.ultBeat.at;if(age<.86){const y=BF.y+66;
      cx.save();cx.globalAlpha=clamp(Math.min(age/.09,(.86-age)/.19),0,1);
      txt(S.ultBeat.name,W/2,y,16,S.ultBeat.color,'center',800);cx.restore()}
  }
  if(banner&&!cue&&!(beat?.victory&&S.t-beat.t<1.6)&&!(beat?.phase&&S.t-beat.t<1.13)){const a=banner.t<0.15?banner.t/0.15:banner.t>2?(2.4-banner.t)/0.4:1;cx.globalAlpha=clamp(a,0,1);txt(banner.txt,W/2,BF.y+76,18,banner.c,'center',800);cx.globalAlpha=1}
}
function draw(){
  cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#0f0c18';cx.fillRect(0,0,innerWidth,innerHeight);
  if(!S||mode!=='fight')return;
  cx.setTransform(dpr*sc,0,0,dpr*sc,dpr*ox,dpr*oy);
  if(ZV)ZV.pxUnit(dpr*sc);
  cx.save();if(S.shake>0)cx.translate(rand(-1,1)*S.shake*0.6,rand(-1,1)*S.shake*0.6);
  drawField();drawZones();
  if(S.totems)drawTotems();
  for(const f of S.fires){if(f.frost&&ZV&&Math.random()<0.5)vpart(f.x+rand(-f.r,f.r),f.y-rand(0,60),rand(-30,-10),rand(20,60),0.6,'#e8f8ff',rand(1.5,2.5),{sh:'flake',vr:4});cx.fillStyle=f.frost?`rgba(150,210,255,${0.16+0.06*Math.sin(performance.now()/120)})`:`rgba(255,120,40,${0.18+0.1*Math.sin(performance.now()/90)})`;cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill()}
  for(const h of S.heroes)if(h.kickOrder&&!h.dead){const e=h.kickOrder;cx.strokeStyle='rgba(255,155,46,.8)';cx.lineWidth=2;cx.setLineDash([4,6]);cx.beginPath();cx.moveTo(h.x,h.y);cx.lineTo(e.x,e.y);cx.stroke();cx.setLineDash([])}
  for(const e of alive(S.enemies))if(e.cast&&e.cast.kick){const kf=kickerFor(e);e.kf=kf;if(kf.state==='ok'){cx.strokeStyle='rgba(95,224,224,.85)';cx.lineWidth=3;cx.setLineDash([7,6]);cx.beginPath();cx.moveTo(kf.k.x,kf.k.y);cx.lineTo(e.x,e.y);cx.stroke();cx.setLineDash([])}}
  for(const r of S.rings){const f=r.t/0.45;cx.globalAlpha=1-f;cx.strokeStyle=r.c;cx.lineWidth=4;cx.beginPath();cx.arc(r.x,r.y,r.r*(0.35+0.65*f),0,6.283);cx.stroke()}cx.globalAlpha=1;
  if(ZV){for(const h of S.heroes)groundHero(h);drawVXGround();
    const list=S.heroes.concat(S.pets||[],S.enemies.filter(e=>!e.dead||(e.v&&e.deadAt!=null&&S.t-e.deadAt<1.6)),(S.objs||[]).filter(o=>!o.gone));list.sort((a,b)=>footY(a)-footY(b));
    for(const o of list)o.k?drawObj(o):o.role?spHero(o):o.pet?(o.v&&ZV.drawBattle(cx,o.v,o.x,footY(o),o.v.face,0,o.temp?Math.min(1,o.temp)*0.8:1,S.dun==='mines')):spEnemy(o);
    drawVX();if(S.dun==='temple')paintTempleHits(cx,S.templeHits,S.t);barsAt.length=0;
    for(const e of S.enemies)ovEnemy(e);for(const h of S.heroes)ovHero(h)}
  else{for(const e of S.enemies)if(!e.dead)drawEnemy(e);
  for(const h of S.heroes)drawHero(h)}
  for(const p of S.proj){const f=p.t/p.l,x=p.x1+(p.x2-p.x1)*f,y=p.y1+(p.y2-p.y1)*f+PJO,bx=p.x1+(p.x2-p.x1)*Math.max(0,f-0.3),by=p.y1+(p.y2-p.y1)*Math.max(0,f-0.3)+PJO;cx.strokeStyle=p.c;cx.lineWidth=p.w;cx.beginPath();cx.moveTo(bx,by);cx.lineTo(x,y);cx.stroke()}
  for(const d of S.drops){const f=Math.min(1,d.t/0.4),big=d.r==='l'||d.r==='m';if(big){cx.globalAlpha=0.35*(1-d.t/1.6);cx.fillStyle=d.c;cx.fillRect(d.x-4,d.y-120*f,8,120*f);cx.globalAlpha=1}
    cx.save();cx.translate(d.x,d.y-10*f);cx.rotate(Math.PI/4);cx.fillStyle=d.c;cx.fillRect(-6,-6,12,12);cx.strokeStyle='#0b0914';cx.lineWidth=2;cx.strokeRect(-6,-6,12,12);cx.restore()}
  if(ZV&&['mines','temple','crypt'].includes(S.dun)){const p=battleGrid(cx);for(const f of S.fx){cx.globalAlpha=(1-f.t/f.l)*.77;p.dot(f.x,f.y-16,f.c,f.s>9?2:1)}p.end()}else if(ZV){cx.globalCompositeOperation='lighter';for(const f of S.fx){cx.globalAlpha=(1-f.t/f.l)*0.9;cx.fillStyle=f.c;cx.beginPath();cx.arc(f.x,f.y-16,Math.max(1.2,f.s*0.32),0,6.283);cx.fill()}cx.globalCompositeOperation='source-over'}else for(const f of S.fx){cx.globalAlpha=1-f.t/f.l;cx.fillStyle=f.c;cx.fillRect(f.x-f.s/2,f.y-f.s/2,f.s,f.s)}cx.globalAlpha=1;
  for(const m of S.nums){cx.globalAlpha=1-m.t/0.9;if(ZV&&!m.vo){m.vo=1;m.y-=24}if(m.lbl){txt(m.txt,m.x,m.y-m.t*20,14,m.c,'center',800)}else txt(m.txt,m.x,m.y-m.t*36,m.big?19:14,m.c,'center',800)}cx.globalAlpha=1;
  for(const tp of S.taps){const f=tp.t/0.35;cx.strokeStyle=`rgba(243,240,250,${0.8*(1-f)})`;cx.lineWidth=3;cx.beginPath();cx.arc(tp.x,tp.y,10+30*f,0,6.283);cx.stroke()}
  if(drag&&drag.h&&Math.hypot(drag.x-drag.sx,drag.y-drag.sy)>12){cx.strokeStyle='rgba(95,224,224,.9)';cx.lineWidth=2;cx.setLineDash([6,5]);cx.beginPath();cx.moveTo(drag.h.x,drag.h.y);cx.lineTo(drag.x,drag.y);cx.stroke();cx.setLineDash([]);cx.beginPath();cx.arc(drag.x,drag.y,12,0,6.283);cx.stroke()}
  cx.restore();drawHUD();
  if(S.slowT>0){cx.setTransform(dpr,0,0,dpr,0,0);const g=cx.createRadialGradient(innerWidth/2,innerHeight/2,innerHeight*0.25,innerWidth/2,innerHeight/2,innerHeight*0.7);g.addColorStop(0,'rgba(60,30,90,0)');g.addColorStop(1,'rgba(60,30,90,.45)');cx.fillStyle=g;cx.fillRect(0,0,innerWidth,innerHeight)}
  if(S.userPaused){cx.setTransform(dpr*sc,0,0,dpr*sc,dpr*ox,dpr*oy);drawPause()}
  else if(S.tut&&S.tut.step){cx.setTransform(dpr*sc,0,0,dpr*sc,dpr*ox,dpr*oy);drawTut()}
}
function loop(ts){const dt=Math.min(0.05,(ts-last)/1000||0);last=ts;if(document.hidden){requestAnimationFrame(loop);return}if(mode==='fight'&&S&&!S.paused&&!S.userPaused&&!S.pendingBoon)update(dt);musicTick();if(mode==='fight')draw();else if(campOn)drawCamp(dt);requestAnimationFrame(loop)}
bindAudio({G:()=>G,mode:()=>mode,S:()=>S,rooms:()=>S?S.rooms.length-1:4,camp:()=>campOn,dun:()=>S?S.dun:G.dun});
if(globalThis.__ZTEST)$('testTools').hidden=false;
renderHub();requestAnimationFrame(loop);
if(globalThis.__ZTEST)globalThis.__T={EDEF,routeLimit,fireMastery,chosenMastery,crystalFX,useObj,genRun,runClock,fastFinish,ultStatus,crystalUrgency,combatUrgency,urgentRect,actOnCue,pickBoon,journeyRank,perkOffer,advanceJourney,vxImpact,vxAdd,dealDmg,sfx,TALENTS,activeRune,showGearInfo,loadoutScore,trySkill,castSkills,dmgHero,healHero,doUlt,heroAttack,totemsTick,upCost,canPay,pay,eip,partyPow,mark:toggleMark,DUNGEONS,setDun:id=>{G.dun=id},start,genItem,getG:()=>G,getS:()=>S,kick,useUlt,heroism,command,ORDER:CLASS_IDS,SLOTS,starter,spawnRoom,HB,CARD,BF,itemScore,cmpHtml,equipBest,bestFor,toC:(x,y)=>({x:x*sc+ox,y:y*sc+oy}),ZV:()=>ZV,footY,bodyY,save};
}
