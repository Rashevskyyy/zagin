import { paintDetail } from './world-pixellab/combat-detail/render';
import { spriteStamp, type EffectSprite } from './world-pixellab/fx-sprites';
import { paintUltimate, type UltStamp } from './ultimate-vfx';

// Combat accents occupy the same coarse grid as the character artwork.
// The gameplay telegraphs remain independent of this presentation layer.
const GRID = 3;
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
  const detail=(name:Parameters<typeof paintDetail>[1],a:number,b:number,w:number,r=0,h?:number)=>
    paintDetail(g,name,x(a),y(b),w*m.a,h==null?undefined:h*m.d,r);
  return {dot,line,gem,arc,sprite,detail,end:()=>g.restore()};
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
      g.globalAlpha=.45*(1-k);
      p.sprite('break',x,y,f.r*2.15,0,f.r*.78);
    }else if(f.k==='ring'||f.k==='wave'){
      const r=f.r+(f.R-f.r)*eased(k);
      g.globalAlpha=(1-k)*.64;
      p.sprite(f.k==='wave'?'water':'rune',x,y,Math.max(4,r*2),0,Math.max(4,r*.96));
    }else if(f.k==='stuck'){
      g.globalAlpha=Math.min(1,(1-k)*3);
      arrowTip(p,x,y,Math.PI*.40+(f.ang||0),false);
    }else if(f.k==='cleave'){
      const r=f.r*(.65+.35*k);g.globalAlpha=(1-k)*.62;
      p.detail('cleave',x+Math.cos(f.a)*r*.63,y+Math.sin(f.a)*r*.63,r*.9,f.a);

    }
  }
  p.end();
}

export function crystalFX(g:CanvasRenderingContext2D,effects:Fx[],particles:Particle[],foot:(e:NonNullable<Fx['b']>)=>number, meteor?:{t:number,x:number,y:number},warning=false){
  const p=battleGrid(g);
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
      paintUltimate(g,p,f.stamp,b?.x??x,b?foot(b)-(b.v?.top||64)*.34:y,k,f.c,warning);
      break;
    }
    case 'bladeContact':{
      const a=f.ang||0,A=Math.cos(a),B=Math.sin(a);
      if(k<.56){
        const swing=k/.56;
        g.globalAlpha=warning?.69:1;
        p.detail('cleave',x+A*(swing*17-9),y+B*(swing*17-9),(31+9*swing)*f.sz,a-.78+swing*1.35);
      }
      g.globalAlpha=(warning?.61:1)*Math.max(0,1-k*1.8);
      p.sprite('impact',x,y,Math.max(12,21*f.sz)*(1-k*.27),a);
      if((f as Fx & {dbl?:boolean}).dbl&&k>.33&&k<.78){
        g.globalAlpha=(warning?.51:.85)*(1-(k-.33)*1.3);
        p.detail('cleave',x-A*7,y+B*3,26*f.sz,a+.8);
      }
      break;
    }
    case 'slash':
      g.globalAlpha=(warning?.56:.87)*Math.min(1,fade*2.7);p.detail('cleave',x,y,(26+8*k)*f.sz,f.rot*f.face);
      break;
    case 'flash':
      g.globalAlpha=(warning?.55:.91)*Math.min(1,fade*2.6);p.sprite('impact',x,y,Math.max(14,Math.min(46,f.r*1.2))*(1-.18*k));
      break;
    case 'beam':case 'kick':case 'zap':{
      const dx=f.x2-f.x1,dy=f.y2-f.y1,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
      g.globalAlpha=fade*.88;
      p.detail('lightning',f.x1+dx/2,f.y1+dy/2,Math.max(3,len),ang,Math.min(24,7+len*.067));
      g.globalAlpha=fade;p.sprite('impact',f.x2,f.y2,22);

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
        p.detail('ward',b.x,top-10-19*k,26+7*k);
      }else if(f.k==='bubble'){
        p.detail('ward',b.x,by-(by-top)*.47,36,0,46);
      }else{
        const h=12+70*eased(k);
        p.sprite('rune',b.x,by-h/2,36,0,h);
      }

      break;
    }
    case 'drop':case 'fall':
      if(!f.hit)bolt(x+(1-k)*16,y-(f.k==='fall'?300:260)*(1-k),Math.PI*.5,f.k==='fall'?'fall':'arrow',f.k==='fall');
      break;
    case 'spike':{
      const h=35*f.s*Math.min(1,k*6);
      g.globalAlpha=Math.min(1,fade*3);
      p.detail('bone',x,y-h*.50,Math.max(4,h*.38),0,h);
      break;

    }
    }
  }
  for(const q of particles){
    const a=clamp(1-q.t/q.l);if(a<.14)continue;
    const w=Math.min(5,Math.max(1,Math.round(q.s/GRID)));
    g.globalAlpha=a*(warning?.38:.73);
    const name:EffectSprite=q.sh==='flake'||q.sh==='shard'?'ice':q.sh==='smoke'?'shadow':
      q.sh==='plus'?'rune':'impact';
    if(q.sh==='smoke')g.globalAlpha=a*(warning?.11:.22);
    p.sprite(name,q.x,q.y,(w+(q.sh==='smoke'?3:1))*3,q.r||0);

  }
  if(meteor){
    g.globalAlpha=1;const k=clamp(1-meteor.t/.8);
    bolt(meteor.x+(1-k)*170,meteor.y-(1-k)*330,2.05,'fire',true);
  }
  p.end();
}
