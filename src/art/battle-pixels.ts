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
  return {dot,line,gem,arc,end:()=>g.restore()};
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
      p.line(x,y,x-9,y-14,'#dbc9ac');p.dot(x-9,y-14,'#92c79d',2,1);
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
    const pal=proj[kind]||proj.holy,tail=big?34:20;
    const back=ray(x,y,ang,-tail),tip=ray(x,y,ang,big?13:9);
    p.line(...back,...tip,pal[0],3);
    p.line(...ray(x,y,ang,-tail*.65),...tip,pal[1],2);
    p.line(...ray(x,y,ang,-tail*.25),...tip,pal[2]);
    p.gem(...tip,pal[2],kind==='arrow'||kind==='aimed'?1:big?3:2);
    p.dot(...back,pal[1],2,1);
    if(kind==='arrow'||kind==='aimed'){
      const f=ray(...back,ang+Math.PI*.5,4);p.dot(...f,pal[1],1);
    }
  }
  for(const f of effects){
    if(f.t<0)continue;const k=clamp(f.t/f.l), fade=1-k,x=f.x,y=f.y;
    g.globalAlpha=1;
    if(f.proj&&proj[f.k]){bolt(x,y,f.ang,f.k,f.big||f.k==='aimed');continue}
    switch(f.k){
    case 'ultimate': {
      const b=f.b;if(!f.stamp||b?.dead)break;
      paintUltimate(g,p,f.stamp,b?.x??x,b?foot(b)-(b.v?.top||64)*.34:y,k,f.c);
      break;
    }
    case 'slash': {
      const lo=f.rot-1.6+k*.9,hi=lo+1.9,rad=(18+9*k)*f.sz;
      let old=ray(x,y,lo,rad);
      for(let i=1;i<=8;i++){
        const a=lo+(hi-lo)*i/8, pt=ray(x,y,a,rad);
        const dir=(p:Point):Point=>[x+(p[0]-x)*f.face,p[1]];
        g.globalAlpha=fade*.88;
        p.line(...dir(old),...dir(pt),f.c,Math.max(1,Math.round(3*Math.sin(i/9*Math.PI))));
        if(i>2&&i<7)p.line(...dir(old),...dir(pt),pale);
        old=pt;
      }
      break;
    }
    case 'flash': {
      // Sparse highlights rather than an additive light over the entire actor.
      const color=`rgb(${f.c})`, r=Math.min(32,f.r)*(.38+.45*k);
      g.globalAlpha=fade*.7;
      for(let i=0;i<5;i++){
        const at=ray(x,y,i*1.257+f.r*.07,r*(i%2?.9:.7));
        p.gem(...at,color,k<.36?2:1);if(k<.37)p.dot(...at,pale);
      }
      if(k<.22)p.gem(x,y,color,2);
      break;
    }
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
      const ice=f.k==='ice',dag=f.k==='daggers',n=f.n||8;
      g.globalAlpha=fade;
      for(let i=0;i<n;i++){
        const angle=i*Math.PI*2/n+(ice?.45:.2),r=(f.R||f.r||(f.crys?38:29))*(.25+.75*eased(k));
        const start=ray(x,y,angle,r*.6),end=ray(x,y,angle,r*(i%2?.8:1));
        const color=ice?f.crys?(i%2?'#75e4e6':'#bb9de9'):'#a7e8f4':dag?'#f1e4ff':f.c;
        p.line(...start,...end,color,ice?2:1);p.dot(...end,pale);
      }
      break;
    }
    case 'wardCatch':{
      const b=f.b;if(!b||b.dead)break;
      const scale=1+(k<.2 ? k*1.1 : (1-k)*.24);
      const x=b.x+f.face*(23+4*eased(k)),y=foot(b)-(b.v?.top||64)*.57;
      const rim:Point[]=[[-15,-14],[0,-19],[15,-14],[12,7],[0,16],[-12,7],[-15,-14]];
      g.globalAlpha=Math.min(1,fade*2.7);
      for(let i=1;i<rim.length;i++){const [sx,sy]=rim[i-1],[tx,ty]=rim[i];p.line(x+sx*scale,y+sy*scale,x+tx*scale,y+ty*scale,'#203044',4)}
      for(let i=1;i<rim.length;i++){const [sx,sy]=rim[i-1],[tx,ty]=rim[i];p.line(x+sx*scale,y+sy*scale,x+tx*scale,y+ty*scale,i<4?'#bce3ff':'#76b7ec',2)}
      p.gem(x,y,'#bce3ff',2);p.dot(x,y,'#fff0c1');
      for(let i=0;i<5;i++){const q=ray(x,y,i*1.47,(8+27*k)*(i%2?.85:1));p.dot(...q,i%2?'#9cc8ff':'#ffe6ad',i%2?1:2,1)}
      break;
    }
    case 'emberLeap':{
      const fireAt=(t:number):Point=>[f.x1+(f.x2-f.x1)*t,f.y1+(f.y2-f.y1)*t-Math.sin(Math.PI*t)*28];
      const lead=Math.min(1,k*1.65);
      g.globalAlpha=Math.min(1,fade*3);
      for(let i=5;i>=0;i--){
        const v=lead-i*.065;if(v<0)continue;
        const q=fireAt(v);q[1]+=i%2?3:-3;
        p.gem(...q,i<2?'#7b373c':'#d96544',i<2?3:1);
        p.gem(...q,i<2?'#ff9b50':'#ffb76d',i===0?2:1);
        if(i<2)p.dot(...q,'#fff2ad');
      }
      if(lead===1)for(let i=0;i<5;i++){const q=ray(f.x2,f.y2,i*1.26,13+17*k);p.dot(...q,i%2?'#ff9551':'#fff2ad',1,2)}
      break;
    }
    case 'frostFork':{
      const dx=f.x2-f.x1,dy=f.y2-f.y1,norm=Math.max(1,Math.hypot(dx,dy)),nx=-dy/norm,ny=dx/norm;
      let a:Point=[f.x1,f.y1];
      g.globalAlpha=Math.min(1,fade*2.6);
      for(let i=1;i<=5;i++){
        const step=i/5,skew=i===5?0:(i%2?1:-1)*8;
        const q:Point=[f.x1+dx*step+nx*skew,f.y1+dy*step+ny*skew];
        p.line(...a,...q,'#355a87',3);p.line(...a,...q,i%2?'#c6f4ff':'#80d9f3');
        if(i%2===1&&i<5){const fork:Point=[q[0]+nx*13-dx*.09,q[1]+ny*13-dy*.09];p.line(...q,...fork,'#8de1f6');p.dot(...fork,'#e6fbff')}
        a=q;
      }
      for(let i=0;i<5;i++){
        const angle=i*1.257+Math.PI*.2;
        const a=ray(f.x2,f.y2,angle,4),b=ray(f.x2,f.y2,angle,10+19*eased(k));
        p.line(...a,...b,'#91d5f3');p.gem(...b,'#e6fbff',1);
      }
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
