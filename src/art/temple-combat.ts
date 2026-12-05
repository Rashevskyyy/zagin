import { paintDetail,paintNotice, type CombatDetail } from './world-pixellab/combat-detail/render';
import { battleGrid } from './battle-pixels';

type Bounds = { x:number; y:number; w:number; h:number };
type Wave = { x0:number; x1:number; side:number; t:number; tel:number; hit?:boolean; ht?:number; told?:boolean };
type Cue = 'dodge'|'song'|'mend'|'shell'|'bubble'|'interrupt'|'phyl'|'scatter'|'raise'|'exec'|'nova';
type Ink = { text:string; verb:string; light:string; shadow:string; glyph:CombatDetail };
const ink:Record<Cue,Ink> = {
  dodge:{text:'ПРИПЛИВ',verb:'Вийти із зони',light:'#a1f2ff',shadow:'#357fa5',glyph:'warning'},
  song:{text:'ПІСНЯ СИРЕНИ',verb:'Перервати',light:'#ffcca0',shadow:'#ac6859',glyph:'cast-azure'},
  mend:{text:'ЦІЛЮЩА ХВИЛЯ',verb:'Перервати',light:'#c0efad',shadow:'#6b9b74',glyph:'radiance'},
  shell:{text:'ПАНЦИР',verb:'Перервати',light:'#ffd79a',shadow:'#a9825a',glyph:'ward'},
  bubble:{text:'ПАСТКА',verb:'Націлити загін',light:'#bce9ff',shadow:'#6089c6',glyph:'cast-azure'},
  phyl:{text:'ФІЛАКТЕРІЯ',verb:'Націлити загін',light:'#e6c6ff',shadow:'#986acc',glyph:'cast-violet'},
  scatter:{text:'НЕБЕЗПЕЧНА ЗОНА',verb:'Вийти із зони',light:'#ffe0a6',shadow:'#ba8661',glyph:'warning'},
  raise:{text:'ПІДНЯТТЯ МЕРТВИХ',verb:'Перервати',light:'#cbe9b4',shadow:'#6a9469',glyph:'skull'},
  exec:{text:'СТРАТА',verb:'Перервати',light:'#ffbeac',shadow:'#ab6c70',glyph:'warning'},
  nova:{text:'НОВА СМЕРТІ',verb:'Перервати',light:'#e0bdff',shadow:'#956bb6',glyph:'cast-violet'},
  interrupt:{text:'НЕБЕЗПЕЧНА АТАКА',verb:'Перервати',light:'#ffd79a',shadow:'#a9825a',glyph:'warning'},
};
const frac=(v:number)=>Math.max(0,Math.min(1,v));
const foam='#e4fcff',deep='#245b87';


export function paintTempleWave(g:CanvasRenderingContext2D,bf:Bounds,w:Wave,now:number) {
  const p=frac(w.t/w.tel), top=bf.y+47, bottom=bf.y+bf.h-3;
  const from=w.side<0?w.x0:w.x1, edge=w.side<0?w.x1:w.x0, dir=w.side<0?1:-1;
  const after=w.hit?frac((w.ht??0)/.6):0, lead=w.hit?edge:from+(edge-from)*(.09+.86*p);
  g.save();
  g.beginPath();g.rect(w.x0,top,w.x1-w.x0,bottom-top);g.clip();
  g.fillStyle=w.hit?'#478eaf':'#29547b';g.globalAlpha=w.hit?.26*(1-after):.21+.18*p;
  g.fillRect(w.x0,top,w.x1-w.x0,bottom-top);
  // The damage-strip fill and direction arrows are separate from the wave
  // illustration. Tiling, clipping, mirroring and motion never alter hit bounds.
  g.globalAlpha=1;
  const tile=81, phase=((now*19)%tile+tile)%tile;
  for(let y=top-tile+phase;y<bottom+tile;y+=tile){
    paintDetail(g,'wave-edge',lead-dir*4+Math.sin(y*.08-now*5)*3,y,32,tile+1,0,
      w.hit?(1-after)*.77:.84,dir<0);
  }
  g.restore();
  if(!w.hit) {
    const px=battleGrid(g);g.globalAlpha=.93;
    // Arrows on the boundary point out of the hit area, independent of color.
    for(let y=top+92;y<bottom-45;y+=128){
      px.line(edge-dir*16,y,edge+dir*11,y,deep,3);
      px.line(edge,y-9,edge+dir*13,y,deep,3);px.line(edge,y+9,edge+dir*13,y,deep,3);
      px.line(edge-dir*13,y,edge+dir*10,y,foam);
      px.line(edge+dir,y-6,edge+dir*10,y,foam);px.line(edge+dir,y+6,edge+dir*10,y,foam);
    }
    px.end();
  }
}

export function paintTempleCue(g:CanvasRenderingContext2D,r:Bounds,type:Cue,time:number,total:number,key:string,state:string,font:string){
  const c=ink[type],x=r.x,y=r.y,w=r.w;g.save();
  if(!paintNotice(g,x-2,y-2,w+4,r.h+4)){g.fillStyle='#1b3042';g.fillRect(x,y,w,r.h)}
  paintDetail(g,c.glyph,x+21,y+24,25);
  g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=c.light;g.font=`800 13px ${font}`;g.fillText(c.text,x+43,y+17,w-83);
  g.fillStyle='#f0f3f5';g.font=`700 15px ${font}`;g.fillText(state||c.verb,x+43,y+37,w-70);
  g.textAlign='right';g.font=`750 13px ${font}`;g.fillStyle=c.light;g.fillText(key||time.toFixed(1),x+w-9,y+19);
  g.fillStyle='#0f1926';g.fillRect(x+8,y+r.h-7,w-16,3);g.fillStyle=time<.55?'#ffae9f':c.light;g.fillRect(x+8,y+r.h-7,Math.round((w-16)*frac(time/total)),3);g.restore();
}

export type TempleHit={x:number;y:number;at:number;kind:'hit'|'crit'|'guard'|'break'|'kick';side:number};
const hitArt = {hit:'impact',crit:'sun',guard:'shield',break:'break',kick:'ice'} as const;
export function paintTempleHits(g:CanvasRenderingContext2D,hits:TempleHit[],now:number) {
  if(!hits.length)return;const px=battleGrid(g);
  for(const h of hits){
    const t=frac((now-h.at)/.35),heavy=h.kind==='crit'||h.kind==='break'||h.kind==='kick';
    if(t>=1)continue;
    g.globalAlpha=Math.min(1,(1-t)*1.5);
    px.sprite(hitArt[h.kind],h.x+h.side*t*7,h.y-t*8,(heavy?39:23)*(0.72+t*.60),h.side*.20);
  }
  px.end();
}
