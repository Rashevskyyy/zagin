import { battleGrid } from './battle-pixels';

type Bounds = { x:number; y:number; w:number; h:number };
type Wave = { x0:number; x1:number; side:number; t:number; tel:number; hit?:boolean; ht?:number; told?:boolean };
type Bubble = { x:number; cy:number; R:number };
type Cue = 'dodge'|'song'|'mend'|'shell'|'bubble'|'interrupt'|'phyl'|'scatter'|'raise'|'exec'|'nova';
type Ink = { text:string; verb:string; light:string; shadow:string; glyph:number[] };
const ink:Record<Cue,Ink> = {
  dodge:{text:'ПРИПЛИВ',verb:'Вийти із зони',light:'#a1f2ff',shadow:'#357fa5',glyph:[0,1,1,2,2,2,1,1,0]},
  song:{text:'ПІСНЯ СИРЕНИ',verb:'Перервати',light:'#ffcca0',shadow:'#ac6859',glyph:[0,1,5,4,0,1,4,4,0]},
  mend:{text:'ЦІЛЮЩА ХВИЛЯ',verb:'Перервати',light:'#c0efad',shadow:'#6b9b74',glyph:[0,2,0,2,5,2,0,2,0]},
  shell:{text:'ПАНЦИР',verb:'Перервати',light:'#ffd79a',shadow:'#a9825a',glyph:[0,3,0,3,5,3,4,3,4]},
  bubble:{text:'ПАСТКА',verb:'Націлити загін',light:'#bce9ff',shadow:'#6089c6',glyph:[0,3,0,3,0,3,0,3,0]},
  phyl:{text:'ФІЛАКТЕРІЯ',verb:'Націлити загін',light:'#e6c6ff',shadow:'#986acc',glyph:[0,2,0,2,5,2,0,2,0]},
  scatter:{text:'НЕБЕЗПЕЧНА ЗОНА',verb:'Вийти із зони',light:'#ffe0a6',shadow:'#ba8661',glyph:[0,2,0,2,2,2,2,0,2]},
  raise:{text:'ПІДНЯТТЯ МЕРТВИХ',verb:'Перервати',light:'#cbe9b4',shadow:'#6a9469',glyph:[0,2,0,2,5,2,4,0,4]},
  exec:{text:'СТРАТА',verb:'Перервати',light:'#ffbeac',shadow:'#ab6c70',glyph:[0,0,2,0,2,5,2,5,0]},
  nova:{text:'НОВА СМЕРТІ',verb:'Перервати',light:'#e0bdff',shadow:'#956bb6',glyph:[2,0,2,0,5,0,2,0,2]},
  interrupt:{text:'НЕБЕЗПЕЧНА АТАКА',verb:'Перервати',light:'#ffd79a',shadow:'#a9825a',glyph:[0,2,0,0,2,0,0,2,0]},
};
const frac=(v:number)=>Math.max(0,Math.min(1,v));
const foam='#e4fcff',cyan='#79cce2',deep='#245b87';
const waveCells=[0,3,6,6,3,-3,-9,-6,-3];

export function paintTempleWave(g:CanvasRenderingContext2D,bf:Bounds,w:Wave,now:number) {
  const p=frac(w.t/w.tel), top=bf.y+47, bottom=bf.y+bf.h-3;
  const from=w.side<0?w.x0:w.x1, edge=w.side<0?w.x1:w.x0, dir=w.side<0?1:-1;
  const after=w.hit?frac((w.ht??0)/.6):0, lead=w.hit?edge:from+(edge-from)*(.09+.86*p);
  g.save();
  g.beginPath();g.rect(w.x0,top,w.x1-w.x0,bottom-top);g.clip();
  g.fillStyle=w.hit?'#478eaf':'#29547b';g.globalAlpha=w.hit?.26*(1-after):.21+.18*p;
  g.fillRect(w.x0,top,w.x1-w.x0,bottom-top);
  const px=battleGrid(g);
  g.globalAlpha=w.hit?1-after:1;
  for(let y=top+3,i=0;y<bottom;y+=9,i++){
    const step=waveCells[(i+Math.floor(now*11))%waveCells.length]*dir;
    px.dot(lead+step-dir*3,y,deep,5,3);
    px.dot(lead+step,y,cyan,2,3);
    if(i%4!==2)px.dot(lead+step-dir*3,y,foam,1,2);
  }
  if(!w.hit){
    for(let i=0;i<28;i++){
      const span=Math.abs(lead-from);if(span<18)break;
      const x=from+dir*(6+(i*53+Math.floor(now*13)*3)%Math.max(6,span-8));
      const y=top+12+(i*37)%(bottom-top-20);
      g.globalAlpha=.22+(i%3)*.10;px.dot(x,y,i%3?cyan:foam,i%5===0?4:2,1);
    }
    g.globalAlpha=.85;
    for(let y=top+12;y<bottom-14;y+=43)px.dot(edge-dir*4,y,foam,1,6);
  }else{
    for(let i=0;i<35;i++){
      const y=top+9+(i*59)%(bottom-top-18),x=edge-dir*(8+(i*19)%39+after*(14+i%4*10));
      g.globalAlpha=(1-after)*(.55+i%3*.13);px.dot(x,y,i%3===0?foam:cyan,1+i%3,1+i%2);
    }
  }
  px.end();g.restore();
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

export function paintTempleBubble(g:CanvasRenderingContext2D,b:Bubble,remaining:number,selected:boolean,flash:boolean) {
  const {x,cy,R}=b,r=R*.92,f=frac(remaining),px=battleGrid(g);
  g.globalAlpha=.19;px.gem(x,cy,'#5eacdd',Math.max(2,Math.floor(r/3.7)));
  g.globalAlpha=1;
  px.arc(x,cy,r,r,'#101d35',3);px.arc(x,cy,r,r,flash?foam:selected?'#baf4ff':'#83c8eb');
  px.arc(x,cy,r-4,r-4,foam,1,3.8,4.7);
  px.dot(x-r*.43,cy-r*.4,foam,2,1);px.dot(x+r*.36,cy+r*.32,cyan,2,1);
  px.arc(x,cy,r+6,r+6,'#281f39',2);
  px.arc(x,cy,r+6,r+6,f<.28?'#ffae9f':'#9ae8ff',1,-Math.PI/2,-Math.PI/2+Math.PI*2*f);
  px.end();
}

export function paintTempleCue(g:CanvasRenderingContext2D,r:Bounds,type:Cue,time:number,total:number,key:string,state:string,font:string){
  const c=ink[type],x=r.x,y=r.y,w=r.w;g.save();
  g.fillStyle='#0f1c2a';g.fillRect(x-2,y-2,w+4,r.h+4);g.fillStyle='#1b3042';g.fillRect(x,y,w,r.h);
  g.fillStyle=c.shadow;g.fillRect(x,y,3,r.h);g.fillRect(x+w-2,y,2,r.h);
  g.fillStyle='#102236';g.fillRect(x+8,y+7,27,28);
  c.glyph.forEach((v,i)=>{if(v){g.fillStyle=c.light;g.fillRect(x+12+(i%3)*6,y+11+Math.floor(i/3)*6,5,5)}});
  g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=c.light;g.font=`800 13px ${font}`;g.fillText(c.text,x+43,y+17,w-83);
  g.fillStyle='#f0f3f5';g.font=`700 15px ${font}`;g.fillText(state||c.verb,x+43,y+37,w-70);
  g.textAlign='right';g.font=`750 13px ${font}`;g.fillStyle=c.light;g.fillText(key||time.toFixed(1),x+w-9,y+19);
  g.fillStyle='#0f1926';g.fillRect(x+8,y+r.h-7,w-16,3);g.fillStyle=time<.55?'#ffae9f':c.light;g.fillRect(x+8,y+r.h-7,Math.round((w-16)*frac(time/total)),3);g.restore();
}

export type TempleHit={x:number;y:number;at:number;kind:'hit'|'crit'|'guard'|'break'|'kick';side:number};
const HIT:{[K in TempleHit['kind']]:[string,string,string]}={
  hit:['#44789c','#bbddec','#fff2d6'],crit:['#a35b52','#ffab76','#fff2d6'],guard:['#2c5069','#76b2c1','#b5edf0'],
  break:['#306c9c','#7bd8e8','#e7fff8'],kick:['#378374','#a2ecbb','#eff6b2'],
};
export function paintTempleHits(g:CanvasRenderingContext2D,hits:TempleHit[],now:number) {
  if(!hits.length)return;const px=battleGrid(g);
  for(const h of hits){
    const t=frac((now-h.at)/.35),s=HIT[h.kind],heavy=h.kind==='crit'||h.kind==='break'||h.kind==='kick';
    if(t>=1)continue;
    g.globalAlpha=(1-t)*.94;
    const spread=(heavy?15:7)+t*(heavy?40:19),x=h.x,y=h.y;
    if(t<.27){px.gem(x,y,s[0],heavy?4:2);px.gem(x,y,s[2],heavy?2:1);}
    for(let i=0;i<(heavy?11:5);i++){
      const a=i*2.3999,dx=Math.cos(a)*spread*.76+h.side*spread*.24,dy=Math.sin(a)*spread*.54-t*12;
      px.dot(x+dx,y+dy,s[i%3],heavy&&i%3===0?2:1,1);
    }
  }
  px.end();
}
