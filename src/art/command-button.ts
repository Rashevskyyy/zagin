import { paintDetail, type CombatDetail } from './world-pixellab/combat-detail/render';
import { battleGrid } from './battle-pixels';

// The threat panel above the cards: information only, never a button, and only the threat's name
// and the seconds left. Every answer is a tap on the threat itself on the field.
export type CommandKind = 'interrupt'|'horn'|'spread'|'stack'|'evade'|'wave'|'spikes'|'bubble'|'phyl';
type Look = {sign:CombatDetail; ink:string; edge:string};
const LOOK:Record<CommandKind,Look> = {
  interrupt:{sign:'warning',ink:'#ffe2c4',edge:'#ff9469'},
  horn:{sign:'warning',ink:'#ffd9c9',edge:'#ff8a6c'},
  spread:{sign:'cast-violet',ink:'#e8d0ff',edge:'#b888fa'},
  stack:{sign:'shards',ink:'#fff1bc',edge:'#f4c864'},
  evade:{sign:'boulder',ink:'#fff1d2',edge:'#dfa565'},
  wave:{sign:'wave-edge',ink:'#c4f5ff',edge:'#75cbe3'},
  spikes:{sign:'bone',ink:'#eddbff',edge:'#ceb0f7'},
  bubble:{sign:'cast-azure',ink:'#c8f6ff',edge:'#8adff2'},
  phyl:{sign:'cast-violet',ink:'#efddff',edge:'#c99dea'},
};
export type CommandView = {kind:CommandKind; name:string; remaining:number; total:number};
type Rect = {x:number;y:number;w:number;h:number};

export const COMMAND_PANEL_H=34;
// Width that fits the threat's name and its seconds, never wider than the space over the cards.
export function commandPanelWidth(g:CanvasRenderingContext2D,v:CommandView,font:string,max:number){
  g.font=`800 15px ${font}`;return Math.min(max,Math.max(180,Math.ceil(g.measureText(v.name).width)+112));
}

// One line: the threat's sign, its name, the seconds left; the time also drains along the bottom.
export function paintCommandPanel(g:CanvasRenderingContext2D,r:Rect,v:CommandView,font:string){
  const L=LOOK[v.kind],f=Math.max(0,Math.min(1,v.remaining/Math.max(.01,v.total))),late=f<.22;
  g.save();
  g.fillStyle='rgba(8,11,17,.84)';g.fillRect(r.x,r.y,r.w,r.h);
  const p=battleGrid(g),x1=r.x+r.w,y1=r.y+r.h;
  p.line(r.x,r.y,x1,r.y,L.edge,1,1);p.line(r.x,y1,x1,y1,L.edge,1,1);p.line(r.x,r.y,r.x,y1,L.edge,1,1);p.line(x1,r.y,x1,y1,L.edge,1,1);p.end();
  paintDetail(g,L.sign,r.x+19,r.y+r.h/2-1,24);
  g.textBaseline='alphabetic';g.textAlign='left';g.font=`800 15px ${font}`;g.fillStyle='#fff3df';
  g.fillText(v.name,r.x+38,r.y+22,r.w-38-58);
  g.textAlign='right';g.fillStyle=late?'#ff9b89':L.ink;g.fillText(Math.max(0,v.remaining).toFixed(1)+' с',r.x+r.w-10,r.y+22);
  g.fillStyle='#1c1418';g.fillRect(r.x+6,r.y+r.h-5,r.w-12,2);g.fillStyle=late?'#ff7d68':L.edge;g.fillRect(r.x+6,r.y+r.h-5,Math.round((r.w-12)*f),2);
  g.restore();
}
