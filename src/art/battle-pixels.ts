import { spriteStamp, type EffectSprite } from './world-pixellab/fx-sprites';
import { paintUltimate, type UltStamp } from './ultimate-vfx';

// Combat accents occupy the same coarse grid as the character artwork.
// The gameplay telegraphs remain independent of this presentation layer.
type Point = [number,number];
const GRID = 3;
const pale = '#fff0d3';
const proj: Record<string,[string,string,string]> = {
  arrow: ['#536b58','#afdb9b','#f2fae6'], aimed:['#537961','#9aeba2','#e8ffea'],
  fire: ['#863943','#ff8a45','#fff0ad'], frost:['#41658e','#78cfe7','#e8fdff'],
  holy: ['#816049','#eebc63','#fff4be'], heal:['#36856b','#81deb1','#eaffdb'],
  shadow:['#493568','#ad77db','#f2caff'], fall:['#466a91','#6fdfdf','#e5fffa'],
};
type Fx = {
  k:string; x:number; y:number; t:number; l:number; c:string;
  r:number; R:number; a:number; w:number; s:number; face:number; sz:number;
  n:number; rot:number; ang:number; x1:number;y1:number;x2:number;y2:number;
  stamp?:UltStamp; crys?:boolean; c1?:string; c2?:string; big?:boolean; proj?:number; hit?:boolean;
  launch?:unknown;
  b?:{x:number;dead:boolean;v?:{top:number}};
};
type Particle = {x:number;y:number;t:number;l:number;s:number;sh:string;c:string;r:number};
const eased = (k:number)=>1-(1-k)**2;
const clamp = (x:number)=>Math.max(0,Math.min(1,x));

export function battleGrid(g:CanvasRenderingContext2D){
  const m=g.getTransform(), px=Math.max(1,Math.round(m.a*GRID));
  g.save();g.setTransform(1,0,0,1,0,0);
  const x=(a:number)=>Math.round((a*m.a+m.e)/px)*px;
  const y=(a:number)=>Math.round((a*m.d+m.f)/px)*px;
  function dot(a:number,b:number,c:string,w=1,h=w){
    g.fillStyle=c;g.fillRect(x(a)-Math.floor((w-1)/2)*px,y(b)-Math.floor((h-1)/2)*px,w*px,h*px);
  }
  function line(a:number,b:number,u:number,v:number,c:string,w=1,h=w){
    let xx=x(a), yy=y(b);const lastX=x(u), lastY=y(v);
    if(!Number.isFinite(xx+yy+lastX+lastY))return;
    const dx=Math.abs(lastX-xx), dy=-Math.abs(lastY-yy), sx=xx<lastX?px:-px, sy=yy<lastY?px:-px;
    let err=dx+dy;
    const rx=Math.floor((w-1)/2)*px,ry=Math.floor((h-1)/2)*px;
    g.fillStyle=c;
    for(;;){
      g.fillRect(xx-rx,yy-ry,w*px,h*px);if(xx===lastX&&yy===lastY)break;
      const e=2*err;if(e>=dy){err+=dy;xx+=sx}if(e<=dx){err+=dx;yy+=sy}
    }
  }
  function gem(a:number,b:number,c:string,half:number){
    for(let i=-half;i<=half;i++){
      const n=1+(half-Math.abs(i))*2;dot(a,b+i*GRID,c,n,1);
    }
  }
  function arc(a:number,b:number,r:number,ry:number,c:string,size=1,lo=0,hi=Math.PI*2){
    let lx=a+Math.cos(lo)*r,ly=b+Math.sin(lo)*ry;
    const n=Math.max(2,Math.min(72,Math.ceil(r*(hi-lo)/9)));
    for(let i=1;i<=n;i++){
      const ang=lo+(hi-lo)*i/n,xx=a+Math.cos(ang)*r,yy=b+Math.sin(ang)*ry;
      line(lx,ly,xx,yy,c,size);lx=xx;ly=yy;
    }
  }
  const sprite=(name:EffectSprite,a:number,b:number,w:number,r=0,h=0)=>
    spriteStamp(g,name,x(a),y(b),w*m.a,r,h*m.d);
  return {dot,line,gem,arc,sprite,end:()=>g.restore()};
}
function arrowTip(p:ReturnType<typeof battleGrid>,x:number,y:number,ang:number,big=false){
  const width=big?38:29;
  const offset=width*.46;
  p.sprite('flightArrow',x-Math.cos(ang)*offset,y-Math.sin(ang)*offset,width,ang);
}
export function crystalGround(g:CanvasRenderingContext2D, effects:Fx[]){
  const p=battleGrid(g);
  for(const f of effects){
    if(f.t<0)continue;const k=clamp(f.t/f.l),x=f.x,y=f.y;
    if(f.k==='scorch'){
      g.globalAlpha=.55*(1-k);
      for(let i=-3;i<=3;i++)p.line(x-f.r*(1-Math.abs(i)*.18),y+i*4,x+f.r*(1-Math.abs(i)*.18),y+i*4,'#271a29');
    }else if(f.k==='ring'||f.k==='wave'){
      const r=f.r+(f.R-f.r)*eased(k);
      g.globalAlpha=(1-k)*.7;
      p.arc(x,y,r,r*.44,f.c,Math.max(1,Math.round((f.w||4)*(1-k)/3)));
      g.globalAlpha=(1-k)*.6;
      p.arc(x,y,r,r*.44,pale,1,Math.PI*.2,Math.PI*.67);
    }else if(f.k==='stuck'){
      g.globalAlpha=Math.min(1,(1-k)*3);
      arrowTip(p,x,y,Math.PI*.40+(f.ang||0),false);
    }else if(f.k==='cleave'){
      const r=f.r*(.65+.35*k);g.globalAlpha=(1-k)*.38;
      p.arc(x,y,r,r,f.c||'#e3aa7e',2,f.a-f.w,f.a+f.w);
    }
  }
  p.end();
}

export function crystalFX(g:CanvasRenderingContext2D,effects:Fx[],particles:Particle[],foot:(e:NonNullable<Fx['b']>)=>number, meteor?:{t:number,x:number,y:number}){
  const p=battleGrid(g);
  const ray=(x:number,y:number,ang:number,r:number):Point=>[x+Math.cos(ang)*r,y+Math.sin(ang)*r];
  function bolt(x:number,y:number,ang:number,kind:string,big=false){
    if(kind==='arrow'||kind==='aimed'){arrowTip(p,x,y,ang,big||kind==='aimed');return;}
    const motif:EffectSprite=kind==='frost'||kind==='fall'?'ice':
      kind==='fire'?'fire':kind==='shadow'?'shadow':kind==='heal'?'rune':'sun';
    p.sprite(motif,x,y,big?34:23,ang+(motif==='shadow'?-.68:0),big?22:14);
  }
  for(const f of effects){
    if(f.t<0||f.launch)continue;const k=clamp(f.t/f.l), fade=1-k,x=f.x,y=f.y;
    g.globalAlpha=1;
    if(f.proj&&proj[f.k]){bolt(x,y,f.ang,f.k,f.big||f.k==='aimed');continue}
    switch(f.k){
    case 'ultimate': {
      const b=f.b;if(!f.stamp||b?.dead)break;
      paintUltimate(g,p,f.stamp,b?.x??x,b?foot(b)-(b.v?.top||64)*.34:y,k,f.c);
      break;
    }
    case 'slash':
      g.globalAlpha=Math.min(1,fade*2.7);p.sprite('dagger',x,y,(31+18*k)*f.sz,f.rot*f.face);
      break;
    case 'flash':
      g.globalAlpha=Math.min(1,fade*2.6);p.sprite('impact',x,y,Math.max(14,Math.min(54,f.r*1.35))*(.55+.45*k));
      break;
    case 'beam':case 'kick':case 'zap':{
      const base=f.k==='kick'?'#65d7d0':f.k==='zap'?'#9eb2ff':'#8de6bd';
      let a:Point=[f.x1,f.y1];
      for(let i=1;i<=6;i++){
        const t=i/6,b:Point=[f.x1+(f.x2-f.x1)*t,f.y1+(f.y2-f.y1)*t+(i===6?0:Math.sin(i*2.7+Math.floor(k*3))*9)];
        g.globalAlpha=fade*.32;p.line(...a,...b,base,3);
        g.globalAlpha=fade*.88;p.line(...a,...b,i%2?base:pale);
        a=b;
      }
      g.globalAlpha=fade;p.gem(f.x2,f.y2,pale,2);
      break;
    }
    case 'stars': case 'ice': case 'daggers': {
      g.globalAlpha=Math.min(1,fade*2.7);
      const motif:EffectSprite=f.k==='ice'?'ice':f.k==='daggers'?'dagger':'impact';
      p.sprite(motif,x,y,(f.R||f.r||(f.crys?38:29))*(.7+1.05*eased(k)));
      break;
    }
    case 'wardCatch':{
      const b=f.b;if(!b||b.dead)break;
      g.globalAlpha=Math.min(1,fade*2.7);p.sprite('shield',b.x+f.face*(23+4*eased(k)),
        foot(b)-(b.v?.top||64)*.57,38+14*eased(k),f.face===-1?Math.PI:0);
      break;
    }
    case 'emberLeap':{
      const lead=Math.min(1,k*1.65);g.globalAlpha=Math.min(1,fade*3);
      for(let i=3;i>=0;i--){
        const v=lead-i*.09;if(v<0)continue;
        p.sprite('fire',f.x1+(f.x2-f.x1)*v,f.y1+(f.y2-f.y1)*v-Math.sin(Math.PI*v)*28,33-i*5);
      }
      break;
    }
    case 'frostFork':{
      g.globalAlpha=Math.min(1,fade*2.6);
      const dx=f.x2-f.x1,dy=f.y2-f.y1;
      for(let i=1;i<=5;i++)p.sprite('ice',f.x1+dx*i/5,f.y1+dy*i/5,i===5?38:17);
      break;
    }
    case 'shieldup':case 'bubble':case 'pillar':{
      const b=f.b;if(!b||b.dead)break;
      const by=foot(b),top=by-(b.v?.top||64);
      g.globalAlpha=fade*.78;
      if(f.k==='shieldup'){
        const cy=top-10-19*k;
        const shape:Point[]=[[-11,-8],[0,-12],[11,-8],[9,4],[0,11],[-9,4],[-11,-8]];
        for(let i=1;i<shape.length;i++)p.line(b.x+shape[i-1][0],cy+shape[i-1][1],b.x+shape[i][0],cy+shape[i][1],'#9fbdf8',2);
        p.dot(b.x,cy,'#e5f1ff',1,3);
      }else if(f.k==='bubble'){
        p.arc(b.x,by-(by-top)*.47,23,29,'#99cce8',1,.2,2);
        p.arc(b.x,by-(by-top)*.47,23,29,'#d4f8ff',1,3.3,5);
      }else{
        const h=12+70*eased(k);
        for(let i=0;i<5;i++){const dx=(i-2)*6;p.line(b.x+dx,by-3,b.x+dx,by-h*(i%2?.5:1),i===2?pale:'#dbb96c');}
      }
      break;
    }
    case 'drop':case 'fall':
      if(!f.hit)bolt(x+(1-k)*16,y-(f.k==='fall'?300:260)*(1-k),Math.PI*.5,f.k==='fall'?'fall':'arrow',f.k==='fall');
      break;
    case 'spike':{
      const h=35*f.s*Math.min(1,k*6);
      g.globalAlpha=Math.min(1,fade*3);
      for(let i=0;i<=6;i++){
        const cy=y-h*(1-i/7),w=1+Math.floor(i*.65);
        p.dot(x,cy,'#203748',w+2,2);p.dot(x,cy,f.c1||'#73cec9',w,1);p.dot(x-2,cy,f.c2||'#d7fff1');
      }break;
    }
    }
  }
  for(const q of particles){
    const a=clamp(1-q.t/q.l);if(a<.14)continue;
    const w=Math.min(5,Math.max(1,Math.round(q.s/GRID)));
    g.globalAlpha=a*.85;
    if(q.sh==='smoke'){
      g.globalAlpha=a*.22;p.dot(q.x,q.y,`rgb(${q.c})`,w+2,2);
      p.dot(q.x+GRID,q.y-GRID,`rgb(${q.c})`,w,1);
    } else if(q.sh==='plus'||q.sh==='spark'||q.sh==='flake'){
      p.dot(q.x,q.y,q.c,w+2,1);p.dot(q.x,q.y,q.c,1,w+2);
    } else if(q.sh==='shard'){
      p.line(...ray(q.x,q.y,q.r,-w*2),...ray(q.x,q.y,q.r,w*2),q.c,2,1);
    } else p.dot(q.x,q.y,q.c,w);
  }
  if(meteor){
    g.globalAlpha=1;const k=clamp(1-meteor.t/.8);
    bolt(meteor.x+(1-k)*170,meteor.y-(1-k)*330,2.05,'fire',true);
  }
  p.end();
}
