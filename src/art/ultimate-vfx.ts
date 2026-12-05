import type { battleGrid } from './battle-pixels';

type Grid = ReturnType<typeof battleGrid>;
type Point = [number, number];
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
const cream='#fff1d2', stone='#252534', tau=2*Math.PI;
const ease=(t:number)=>1-(1-t)**3;

// Local silhouettes and short trails, never a screen-space flash.
// Hostile telegraphs are drawn separately and retain their original hit regions.
export function paintUltimate(g:CanvasRenderingContext2D,p:Grid,kind:UltStamp,x:number,y:number,t:number,c:string){
  const k=Math.max(0,Math.min(1,t)), out=ease(k);
  g.globalAlpha=Math.min(1,(1-k)*2.7);
  const stroke=(v:Point[],ink:string,w=1)=>{
    for(let i=1;i<v.length;i++)p.line(x+v[i-1][0],y+v[i-1][1],x+v[i][0],y+v[i][1],ink,w);
  };
  switch(kind){
    case 'rampart': {
      const w=17+4*out,h=26*Math.min(1,.54+k*3);
      const plate:Point[]=[[-w,-h+6],[0,-h],[w,-h+6],[w-3,1],[0,11],[-w+3,1],[-w,-h+6]];
      stroke(plate,stone,4);stroke(plate,c,2);
      p.line(x,y-h+7,x,y+5,cream,1,1);
      p.dot(x,y-h*.3,c,5,1);p.dot(x,y-h*.3,cream);break;
    }
    case 'rifts': {
      for(let i=-1;i<=1;i++){
        const w=i*13,r=16+23*out;
        const cut:Point[]=[[w-14,-r*.6],[w-3,-r*.15],[w+3,-r*.08],[w+14,r*.6]];
        stroke(cut,stone,4);stroke(cut,c,3);stroke(cut,cream,1);
      }break;
    }
    case 'chimes': {
      for(let i=0;i<3;i++){const dx=(i-1)*15,dy=10+i*8+23*out;
        p.line(x+dx,y+9,x+dx,y-dy,c,1);p.gem(x+dx,y-dy,cream,i===1?2:1);
      }
      p.arc(x,y+9,12+17*out,5+7*out,c,1,Math.PI*.14,Math.PI*.86);break;
    }
    case 'sun': {
      const r=9+22*out;p.gem(x,y,stone,5);p.gem(x,y,c,4);p.gem(x,y,cream,2);
      for(let i=0;i<8;i++){const q=i*tau/8;p.line(x+Math.cos(q)*r*.63,y+Math.sin(q)*r*.63,x+Math.cos(q)*r*1.5,y+Math.sin(q)*r*1.5,i%2?c:cream,2)}
      break;
    }
    case 'blades': {
      for(let i=0;i<3;i++){const a=i*tau/3+out*2,r=14+17*out;
        const xx=x+Math.sin(a)*r,yy=y+Math.cos(a)*r*.65;
        p.arc(xx,yy,13,7,c,2,a,a+1.9);p.arc(xx,yy,9,4,cream,1,a+.2,a+1.5);
      }
      break;
    }
    case 'seal': {
      const r=13+10*(1-out);
      const oct:Point[]=[[-r,0],[-r*.67,-r*.67],[0,-r],[r*.67,-r*.67],[r,0],[r*.67,r*.67],[0,r],[-r*.67,r*.67],[-r,0]];
      stroke(oct,stone,4);stroke(oct,c,2);
      p.line(x-6,y-7,x+6,y+7,cream,2);p.line(x+6,y-7,x-6,y+7,cream,2);break;
    }
    case 'arrows': {
      for(let i=0;i<5;i++){
        const dx=(i-2)*12, py=y-36+(65*out)+(i%2)*12;
        p.line(x+dx-12,py-23,x+dx,py,stone,3);p.line(x+dx-12,py-23,x+dx,py,c,2);
        p.dot(x+dx,py,cream,1,2);
      }
      break;
    }
    case 'tracks': {
      for(let i=0;i<3;i++){
        const xx=x+(i-1)*(19+10*out),yy=y+5-(i%2)*14-9*out;
        p.gem(xx,yy,stone,4);p.gem(xx,yy,c,3);
        for(let j=-1;j<=1;j++)p.dot(xx+j*6,yy-10-Math.abs(j)*2,cream,1,2);
      }
      break;
    }
    case 'meteor': {
      const r=16+47*out;
      p.arc(x,y+6,r,r*.44,stone,3,.1,3.04);
      p.arc(x,y+6,r,r*.44,c,2,.1,3.04);
      for(let i=0;i<7;i++){
        const a=i*tau/7,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.53-24*Math.sin(Math.PI*k);
        p.gem(xx,yy,'#7c3e3a',3);p.gem(xx-2,yy-2,i%2?c:cream,1);
      }
      break;
    }
    case 'frost': {
      for(let i=-1;i<=1;i++){
        const xx=x+i*15,dy=11+(20-Math.abs(i)*10)*out;
        p.line(xx-5,y+14,xx-2+i*7,y-dy,stone,4);p.line(xx-5,y+14,xx-2+i*7,y-dy,c,2);
        p.gem(xx-2+i*7,y-dy,cream,1);
      }
      p.arc(x,y+13,18+6*out,7+2*out,c,1,0,Math.PI);break;
    }
    case 'monolith': {
      for(let i=-1;i<=1;i++){
        const x1=12*i,h=(i?18:33)*Math.min(1,.42+out);
        const rock:Point[]=[[x1-9,11],[x1-7,-h*.7],[x1,-h],[x1+8,-h*.52],[x1+10,11]];
        stroke(rock,stone,4);stroke(rock,c,2);
        p.line(x+x1-2,y-h*.6,x+x1-2,y+5,'#b59270',2);
        p.dot(x+x1-1,y-h*.69,cream); 
      }
      break;
    }
    case 'rain': {
      for(let i=-2;i<=2;i++){const xx=x+i*9,yy=y-42+58*((k*1.24+(i+2)*.13)%1);
        p.line(xx+4,yy-11,xx,yy,c,1,2);p.dot(xx,yy,cream);
      }
      const r=12+15*out;p.arc(x,y+10,r,r*.36,c,1);p.arc(x,y+10,r*.57,r*.2,c,1);break;
    }
  }
  g.globalAlpha=1;
}
