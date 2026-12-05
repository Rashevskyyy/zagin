import type { battleGrid } from './battle-pixels';

type Grid = ReturnType<typeof battleGrid>;
import type { EffectSprite } from './world-pixellab/fx-sprites';
import type { CombatDetail } from './world-pixellab/combat-detail/render';
export const ULT_VFX = {
  wall:     {kind:'rampart', life:.68, color:'#a9c5ed'},
  berserk:  {kind:'rifts', life:.57, color:'#f19c83'},
  hymn:     {kind:'chimes', life:.84, color:'#ffe0a2'},
  sunflare: {kind:'sun', life:.62, color:'#ffce7f'},
  flurry:   {kind:'blades', life:.57, color:'#d5b9eb'},
  deathmark:{kind:'seal', life:.72, color:'#d9a3e6'},
  volley:   {kind:'arrows', life:.59, color:'#d7efae'},
  pack:     {kind:'tracks', life:.75, color:'#d5d9bb'},
  meteor:   {kind:'meteor', life:.69, color:'#ffb07b'},
  freeze:   {kind:'frost', life:.66, color:'#bdefff'},
  mountain: {kind:'monolith', life:.75, color:'#d9c49b'},
  downpour: {kind:'rain', life:.84, color:'#9ee9dc'},
} as const;
export type UltStamp = (typeof ULT_VFX)[keyof typeof ULT_VFX]['kind'];
type Beat={mark:CombatDetail; debris:EffectSprite; width:number; spread:number; rise:number; n:number};
const BEATS:Record<UltStamp,Beat>={
  rampart:{mark:'ward',debris:'shield',width:58,spread:34,rise:11,n:3},
  rifts:{mark:'cleave',debris:'break',width:65,spread:41,rise:14,n:4},
  chimes:{mark:'radiance',debris:'rune',width:52,spread:39,rise:42,n:4},
  sun:{mark:'radiance',debris:'sun',width:66,spread:48,rise:19,n:4},
  blades:{mark:'cleave',debris:'dagger',width:68,spread:49,rise:18,n:4},
  seal:{mark:'focus',debris:'shadow',width:44,spread:36,rise:23,n:3},
  arrows:{mark:'focus',debris:'flightArrow',width:36,spread:51,rise:15,n:5},
  tracks:{mark:'shards',debris:'impact',width:56,spread:57,rise:11,n:4},
  meteor:{mark:'floor-fire',debris:'fire',width:68,spread:65,rise:40,n:6},
  frost:{mark:'shards',debris:'ice',width:55,spread:44,rise:11,n:4},
  monolith:{mark:'boulder',debris:'break',width:57,spread:42,rise:21,n:4},
  rain:{mark:'cast-azure',debris:'water',width:55,spread:50,rise:34,n:4},
} as const;

// Presentation only. The native source images change roles between anticipation,
// contact, and recovery, rather than enlarging one icon over the whole effect.
export function paintUltimate(g:CanvasRenderingContext2D,p:Grid,kind:UltStamp,x:number,y:number,t:number,_c:string,warning=false){
  const k=Math.max(0,Math.min(1,t)),b=BEATS[kind],soft=warning?.59:1;
  if(k<.21){
    const pre=k/.21;
    g.globalAlpha=soft*(.47+.47*pre);
    if(kind!=='arrows')p.detail(b.mark,x,y+14-14*pre,b.width*.55,-.2*(1-pre));
    else for(let i=0;i<3;i++)p.sprite('flightArrow',x-24+i*24,y-49+21*pre,25,Math.PI*.56);
    return;
  }
  const impact=(k-.21)/.35;
  if(impact<1){
    const swing=kind==='rifts'||kind==='blades';
    g.globalAlpha=soft*Math.min(1,(1-impact)*2.2);
    if(kind!=='arrows')p.detail(b.mark,x+(swing?impact*15-9:0),y,b.width*(1-.17*impact),swing&&kind==='rifts'?Math.PI/2:0);
    else for(let i=0;i<3;i++)p.sprite('flightArrow',x-20+i*20,y-25+39*impact,31,Math.PI/2);
    if(impact<.38){g.globalAlpha=soft;p.sprite('impact',x,y,24+impact*9)}
  }
  if(k>.31){
    const rec=(k-.31)/.69;
    for(let i=0;i<b.n;i++){
      const a=i*2.399963+(kind==='rain'?Math.PI/2:.38),r=9+b.spread*rec;
      const d=(i%2?.75:1)*r;
      g.globalAlpha=soft*(1-rec)*(.62+i%3*.12);
      p.sprite(b.debris,x+Math.cos(a)*d,y+Math.sin(a)*d*.55-b.rise*rec,13+(i%3)*3,a);
    }
  }
}
