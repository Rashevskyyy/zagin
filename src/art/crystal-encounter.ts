/** Visual vocabulary for the Crystalhorn. These cues never modify encounter rules. */
type Ink = CanvasRenderingContext2D;
export type CrystalCue = 'spread' | 'stack' | 'interrupt' | 'evade';

const TAU=Math.PI*2;
const colors={
  spread:{ink:'#e3c2ff', edge:'#b888fa', fill:'184,123,238'},
  stack:{ink:'#fff1bc', edge:'#f4c864', fill:'250,195,82'},
  interrupt:{ink:'#ffeed7', edge:'#ff9469', fill:'248,124,80'},
  evade:{ink:'#fff1d2', edge:'#dfa565', fill:'223,165,101'},
};
const words={spread:'РОЗІЙТИСЬ',stack:'ЗІБРАТИСЬ',interrupt:'ПЕРЕРВАТИ',evade:'ВІДІЙТИ'};
const ring=(g:Ink,x:number,y:number,r:number,a=0,b=TAU)=>{g.beginPath();g.arc(x,y,r,a,b)};

export function drawCrystalZone(g:Ink,kind:'spread'|'stack',x:number,y:number,r:number,progress:number,occupancy?:string){
  const c=colors[kind], f=Math.min(1,Math.max(0,progress));
  g.save();
  ring(g,x,y,r);g.fillStyle=`rgba(${c.fill},${.12 + f*.13})`;g.fill();
  g.lineWidth=2;g.strokeStyle=c.edge;
  if(kind==='spread')g.setLineDash([6,7]);g.stroke();g.setLineDash([]);
  g.lineWidth=4;g.strokeStyle=c.ink;ring(g,x,y,r-4,-Math.PI/2,-Math.PI/2+TAU*f);g.stroke();
  const arrowR=kind==='spread'?r*.66:r*.8;
  g.strokeStyle=c.ink;g.lineWidth=3;g.globalAlpha=.72+.27*f;
  const dir=kind==='spread'?1:-1;
  for(let i=0;i<4;i++){
    const a=TAU*i/4+Math.PI/4, cos=Math.cos(a),sin=Math.sin(a);
    const arrow=arrowR + dir*(f*6-3);
    const qx=x+cos*arrow,qy=y+sin*arrow, dx=cos*dir,dy=sin*dir;
    g.beginPath();g.moveTo(qx-dx*10-dy*7,qy-dy*10+dx*7);g.lineTo(qx,qy);g.lineTo(qx-dx*10+dy*7,qy-dy*10-dx*7);g.stroke();
  }
  g.globalAlpha=1;
  if(occupancy){g.textAlign='center';g.textBaseline='middle';g.font='800 16px system-ui';g.fillStyle='#171323';
    g.fillRect(x-23,y-11,46,22);g.fillStyle=c.ink;g.fillText(occupancy,x,y+1);}
  g.restore();
}

export function drawCrystalCall(g:Ink,cue:CrystalCue,remaining:number,total:number,x:number,y:number,key='',state=''){
  const c=colors[cue], f=Math.max(0,Math.min(1,remaining/total));
  g.save();g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='rgba(15,13,22,.94)';g.fillRect(x-112,y,224,51);
  g.strokeStyle=c.edge;g.lineWidth=1.5;g.strokeRect(x-112,y,224,51);
  g.font='800 15px system-ui';g.fillStyle=c.ink;g.fillText(state||words[cue],x-10,y+21,145);
  if(key&&!state){g.fillStyle='#332732';g.fillRect(x-101,y+11,21,21);g.fillStyle=c.ink;g.font='750 12px system-ui';g.fillText(key,x-90,y+22);}
  g.font='800 13px system-ui';g.fillText(Math.max(0,remaining).toFixed(1),x+84,y+22);
  g.fillStyle='#352634';g.fillRect(x-102,y+41,204,3);g.fillStyle=c.edge;g.fillRect(x-102,y+41,204*f,3);
  g.restore();
}

export function crystalFracture(g:Ink,x:number,y:number,r:number,t:number,phase:boolean){
  if(t<0||t>=1.15)return;
  g.save();
  g.strokeStyle=phase?'#dbb1fc':'#adefeb';g.fillStyle='#ecfff7';
  const f=t/1.15,q=r*(.45+f*1.35);
  g.globalAlpha=(1-f)*.78;g.lineWidth=2;
  for(const z of [.68,1]){g.beginPath();g.ellipse(x,y,q*z,q*z*.42,0,0,TAU);g.stroke();}
  for(let i=0;i<12;i++){
    const a=i/12*TAU,r0=q*(.45+(i%3)*.14);
    const px=x+Math.sin(a)*r0,py=y+Math.cos(a)*r0*.5-Math.sin(Math.PI*f)*32;
    const j=i%3+2;
    g.fillRect(Math.round(px/3)*3,Math.round(py/3)*3,j,j);
  }
  g.restore();
}
