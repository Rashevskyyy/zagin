import { mk } from './paint';

export function campLayout(H, topY = 118, botY = H - 214) {
  // k shrinks every building on short screens so nothing overlaps; buildings are scaled about their base point
  const k = Math.max(0.68, Math.min(1, (botY - topY - 300) / 540));
  const gy = topY + 268 * k, v = f => gy + (botY - gy) * f;
  const fire = { x: 290, y: v(0.6) };
  const B = (x, y, w, h) => ({ x, y, w: w * k, h: h * k });
  return {
    W: 540, H, k, fire,
    gate: B(270, gy, 210, 250),
    obelisk: B(70, Math.max(topY + 210 * k, v(0.1)), 74, 200),
    board: B(466, v(0.2), 124, 150),
    forge: B(98, v(0.5), 176, 170),
    vault: B(456, v(0.8), 112, 96),
    tents: B(130, v(1.0), 230, 130),
    seats: [[-119, 3], [112, 1], [-74, -56], [72, -55], [-4, -99]].map(([dx, dy]) => ({ x: fire.x + dx * k, y: fire.y + dy * k })),
  };
}
// Buildings and scenery are painted on the same logical three-unit grid as
// the heroes, then copied to the physical canvas once with nearest sampling.
const PX=3;
const C={
  sky:'#101723', mist:'#202f42', far:'#223744', pine:'#162b33', bark:'#1b2428',
  ground:'#202a2d', turf:'#2b3839', path:'#38363b', slate:'#485466', high:'#738698',
  ink:'#111722', deep:'#252e3d', lip:'#313e50', gold:'#dfa369', flame:'#ffbf73',
  cream:'#ead7a6', fabric:'#b9a184', shade:'#796962', red:'#754c50', hot:'#8fdeda',
};
type XY=[number,number];
type Pen=ReturnType<typeof pen>;
type Camp=ReturnType<typeof campLayout>;
function pen(g:CanvasRenderingContext2D,x=0,y=0,k=1){
  const pt=([a,b]:XY):XY=>[Math.round(x+a*k),Math.round(y+b*k)];
  function rect(s:string,a:number,b:number,w:number,h:number){
    const [l,t]=pt([a,b]),[r,d]=pt([a+w,b+h]);g.fillStyle=s;g.fillRect(l,t,r-l,d-t);
  }
  function poly(s:string,...p:XY[]){
    // Rasterize each span instead of asking canvas for antialiased vector edges.
    const ps=p.map(pt);g.fillStyle=s;
    const min=Math.min(...ps.map(a=>a[1])),max=Math.max(...ps.map(a=>a[1]));
    for(let y=min;y<max;y++){
      const tx:number[]=[];for(let i=0;i<ps.length;i++){
        const [ax,ay]=ps[i], [bx,by]=ps[(i+1)%ps.length], ry=y+.5;
        if((ay>ry)!==(by>ry))tx.push(ax+(bx-ax)*(ry-ay)/(by-ay));
      }
      tx.sort((a,b)=>a-b);
      for(let j=0;j+1<tx.length;j+=2){
        const l=Math.ceil(tx[j]-.5),r=Math.ceil(tx[j+1]-.5);g.fillRect(l,y,r-l,1);
      }
    }
  }
  return {rect,poly,at:(a:number,b:number,s=1)=>pen(g,x+a*k,y+b*k,k*s)};
}
function noise(x:number,y:number){
  const n=Math.imul(x+457,374761393)+Math.imul(y+613,668265263);
  return (Math.imul(n^n>>>13,1274126177)>>>0)/4294967296;
}
function blend(a:string,b:string,t:number){
  const rgb=(s:string)=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
  const other=rgb(b);return 'rgb('+rgb(a).map((v,i)=>Math.round(v+(other[i]-v)*t)).join(',')+')';
}
function pine(p:Pen,lit:string,dark:string){
  p.rect(C.bark,-2,-35,4,43);
  p.poly(dark,[0,-53],[6,-40],[4,-40],[10,-30],[7,-30],[15,-18],[11,-19],[19,-5],[11,-6],[14,0],[1,-3],[-13,0],[-10,-6],[-19,-4],[-14,-13],[-9,-17],[-14,-17],[-5,-29],[-9,-28],[-3,-41]);
  p.poly(lit,[0,-51],[3,-39],[-1,-40],[-3,-33],[4,-34],[2,-29],[-6,-24],[-1,-25],[2,-20],[-11,-14],[-6,-15],[-5,-11],[-15,-6],[-9,-14],[-12,-14],[-5,-26],[-7,-26]);
}
function slab(p:Pen,w:number,h:number,col:string){
  p.poly(C.ink,[-w,-h+2],[-w+3,-h],[w-3,-h],[w,-h+2],[w,1],[-w,1]);
  p.poly(col,[-w+1,-h+2],[-w+4,-h+1],[w-4,-h+1],[w-1,-h+3],[w-1,-2],[-w+1,-2]);
  p.rect(C.high,-w+4,-h+1,Math.max(1,w-3),1);
  if(w>12)p.rect('#566478',-w+3,-2,w*.77,1);
}
function crystal(p:Pen,col:string){
  p.poly(C.ink,[-5,1],[-7,-7],[-2,-16],[2,-15],[6,-9],[6,-1],[2,2]);
  p.poly(col,[-5,-7],[-2,-15],[1,-14],[4,-8],[3,-1],[-3,0]);
  p.poly(C.cream,[-2,-14],[-1,-13],[-2,-5],[-4,-7]);
  p.poly(C.deep,[2,-11],[5,-7],[4,-2],[1,0]);
}
function lantern(p:Pen){
  p.rect(C.ink,-3,-9,6,9);p.rect(C.ink,-1,-11,2,2);
  p.rect('#a96142',-2,-7,4,5);p.rect(C.flame,-1,-6,2,3);p.rect(C.cream,0,-6,1,1);
}
function ruins(p:Pen, col:string){
  // Dark rock masses ground the arch; only edges facing the crystal get picked out.
  p.poly('#14222d',[-58,3],[-59,-11],[-53,-16],[-50,-35],[-41,-51],[-31,-58],[-30,-63],[-21,-71],[8,-65],[23,-69],[40,-55],[48,-42],[51,-26],[58,-17],[61,2]);
  p.poly('#2b3a47',[-55,-9],[-52,-23],[-47,-28],[-45,-40],[-38,-50],[-30,-52],[-29,-43],[-38,-39],[-43,-24],[-42,-15],[-47,-7]);
  p.poly('#364955',[25,-59],[37,-52],[40,-41],[46,-36],[48,-25],[43,-22],[38,-37],[33,-40]);
  p.poly('#273743',[39,-20],[45,-21],[51,-11],[51,-5],[59,0],[52,2],[43,-3]);
  p.poly('#425363',[-48,-30],[-45,-40],[-39,-50],[-35,-50],[-38,-46],[-40,-40]);
  crystal(p.at(-48,-6,.62),blend('#395566',col,.43));
  crystal(p.at(43,-8,.85),blend('#395566',col,.48));
}
function platform(p:Pen){
  p.poly('#1e212a',[-34,8],[-34,-3],[-19,-15],[17,-16],[32,-8],[36,4],[22,14],[-18,15]);
  p.poly('#493b3b',[-31,6],[-29,-4],[-14,-13],[17,-13],[28,-7],[33,2],[19,12],[-17,12]);
  // Broken ochre mortar and a tiny bench on either side of the fire.
  for(const [x,y,w] of [[-25,2,9],[-20,8,7],[-8,10,12],[12,9,10],[21,4,8],[21,-7,7],[-15,-8,8]])
    p.rect('#765851',x,y,w,1);
  for(const side of [-1,1]){
    const q=p.at(side*23,3);
    q.rect('#27242b',-5,0,9,3);q.rect('#201d25',-5,-3,10,3);q.rect('#8c634b',-4,-3,8,1);
  }
}
function trail(p:Pen,a:{x:number,y:number},b:{x:number,y:number},width:number){
  const n=20;
  for(let i=0;i<n;i++){
    const t=i/n,q=t*t*(3-2*t);
    const x=(a.x+(b.x-a.x)*q)/PX,y=(a.y+(b.y-a.y)*t)/PX;
    const w=width*(.7+.3*Math.sin(t*Math.PI));
    p.rect('#302d33',x-w,y-1,w*2,4);
    if(i%3===0)p.rect('#55464a',x-w+2+noise(i,9)*w,y,2+i%4,1);
  }
}
function gate(p:Pen,col:string){
  // Jagged outer stones and a stepped arch frame a distinctly darker aperture.
  slab(p,39,7,C.lip);slab(p.at(0,-5),34,7,C.slate);
  p.poly(C.ink,[-32,-11],[-33,-55],[-31,-64],[-26,-71],[-20,-76],[-12,-80],[0,-83],[13,-80],[24,-75],[30,-68],[33,-55],[32,-11]);
  p.poly(C.lip,[-29,-11],[-30,-53],[-29,-63],[-24,-69],[-17,-75],[-9,-77],[0,-80],[12,-78],[22,-73],[27,-66],[30,-54],[29,-11]);
  p.poly(C.ink,[-20,-12],[-20,-56],[-17,-65],[-10,-70],[0,-74],[10,-70],[17,-64],[20,-55],[20,-12]);
  p.poly(blend(C.ink,col,.16),[-18,-13],[-18,-56],[-15,-63],[-9,-69],[0,-72],[9,-68],[15,-62],[18,-54],[18,-13]);
  // An uneven turquoise reflection inside the aperture, brighter near its base.
  p.poly(blend(C.ink,col,.23),[-17,-18],[-13,-31],[-5,-42],[1,-56],[6,-58],[3,-47],[8,-41],[4,-30],[12,-25],[16,-18]);
  p.rect(blend(C.ink,col,.30),-16,-18,32,1);
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*25, y=-13-i*11;slab(p.at(x,y),5,10,i%2?C.slate:C.lip);
      p.rect(C.lip,x-3,y-3,6,2);
    }
    for(const [x,y,w] of [[27,-56,6],[24,-63,6],[19,-69,5],[12,-74,5]])slab(p.at(s*x,y),w,7,C.slate);
    p.rect(C.ink,s*33-3,-39,6,19);
    p.rect(blend(C.ink,col,.45),s*33-2,-38,4,14);
    p.rect(col,s*33-1,-35,2,5);
    lantern(p.at(s*29,-13));
  }
  slab(p.at(0,-71),7,8,C.high);
  crystal(p.at(0,-77,.58),col);
  for(const [x,y,s] of [[-45,-1,.6],[-40,3,.38],[41,2,.8],[50,4,.43]])crystal(p.at(x,y,s),col);
}
function monument(p:Pen){
  slab(p,13,7,C.lip);slab(p.at(0,-5),10,6,C.slate);
  p.poly(C.ink,[-9,-10],[-8,-52],[0,-66],[8,-54],[9,-10]);
  p.poly(C.slate,[-7,-11],[-6,-51],[0,-63],[5,-52],[7,-12]);
  p.poly(C.lip,[0,-62],[6,-54],[7,-13],[1,-14]);
  p.rect(C.high,-5,-49,2,29);
  for(let i=0;i<3;i++){p.rect(C.gold,-2,-43+i*7,4,1);p.rect(C.gold,0,-45+i*7,1,3);}
}
function board(p:Pen){
  for(const x of [-15,15]){p.rect(C.ink,x-2,-36,5,39);p.rect('#815e52',x-1,-34,2,35);}
  p.rect(C.ink,-18,-37,37,29);p.rect('#624a48',-16,-36,33,25);
  for(let y=-34;y<-12;y+=6)p.rect('#8b6957',-16,y,33,2);
  p.poly(C.ink,[-23,-37],[-18,-42],[-6,-48],[7,-48],[18,-42],[23,-37],[21,-34],[-21,-34]);
  p.poly(C.red,[-20,-38],[-7,-46],[6,-46],[19,-38]);
  p.rect('#b27771',-8,-46,15,2);
  for(let i=0;i<3;i++){
    const x=-13+i*10,y=-32+(i%2)*2;p.rect(C.cream,x,y,8,11);p.rect(C.gold,x,y+9,8,2);
    p.rect(C.red,x+3,y,2,2);p.rect(C.shade,x+2,y+5,4,1);p.rect(C.shade,x+2,y+7,3,1);
  }
  lantern(p.at(20,-19));
}
function forge(p:Pen){
  slab(p,29,39,C.lip);
  p.rect(C.ink,9,-59,13,22);p.rect(C.slate,11,-57,8,19);p.rect(C.high,11,-57,8,2);
  for(let row=0;row<4;row++)for(let x=-25+row%2*4;x<27;x+=8)p.rect(C.slate,x,-33+row*8,6,2);
  p.poly(C.ink,[-33,-36],[-23,-48],[-10,-54],[11,-54],[23,-48],[32,-36],[30,-32],[-30,-32]);
  p.poly(C.red,[-30,-36],[-22,-46],[-9,-52],[10,-52],[22,-45],[29,-36]);
  for(let y=-49,row=0;y<-36;y+=5,row++){
    const width=11+row*6;
    for(let x=-width;x<width;x+=6)p.rect(x%3?'#8a5857':'#9f665d',x,y,4,1);
  }
  p.poly(C.ink,[-21,-6],[-21,-20],[-17,-26],[-4,-26],[1,-20],[1,-6]);
  p.rect('#973f36',-19,-12,18,4);p.rect('#db7747',-18,-11,13,2);p.rect(C.flame,-17,-10,8,1);
  p.rect('#725349',13,-12,11,13);
  p.poly(C.ink,[6,-19],[25,-19],[29,-17],[24,-13],[17,-12],[10,-14]);
  p.rect(C.high,7,-18,18,2);p.rect(C.slate,13,-16,10,3);lantern(p.at(-24,-14,.72));
}
function vault(p:Pen){
  slab(p,20,7,C.lip);
  p.poly(C.ink,[-16,-24],[-11,-31],[11,-31],[16,-24],[16,-7],[-16,-7]);
  p.poly('#815649',[-14,-24],[-10,-29],[10,-29],[14,-24],[14,-9],[-14,-9]);
  p.rect('#ab7357',-12,-26,24,3);p.rect('#49343a',-14,-20,28,2);
  for(const x of [-11,9]){p.rect(C.gold,x,-27,3,17);p.rect(C.cream,x,-26,1,6);}
  p.rect(C.ink,-3,-21,6,8);p.rect(C.gold,-2,-20,4,6);p.rect(C.ink,0,-17,1,2);
}
function tent(p:Pen,flag:string){
  p.poly(C.ink,[-27,1],[-22,-9],[-13,-19],[-5,-30],[0,-36],[6,-30],[12,-20],[23,-6],[29,1]);
  p.poly(C.fabric,[-25,0],[-20,-9],[-11,-21],[0,-34],[8,-24],[17,-11],[26,0]);
  p.poly(C.shade,[0,-33],[8,-23],[17,-11],[26,0],[11,0],[4,-10]);
  p.poly(C.cream,[-22,-3],[-15,-12],[-11,-19],[-2,-31],[-5,-21],[-10,-13],[-16,-3]);
  p.poly(C.ink,[-7,0],[-5,-8],[0,-20],[3,-10],[8,0]);
  p.rect(C.bark,0,-43,1,11);
  p.poly(flag,[1,-43],[12,-41],[9,-39],[1,-38]);
  lantern(p.at(-18,-1,.75));
}
function firePit(p:Pen){
  p.poly('#131e24',[-18,4],[-15,-3],[0,-7],[14,-3],[18,4],[12,7],[-11,7]);
  for(let i=0;i<12;i++){
    const a=i/12*Math.PI*2;const q=p.at(Math.cos(a)*14,Math.sin(a)*5);
    q.rect(C.deep,-3,-2,6,4);q.rect(i%3===0?C.high:C.slate,-2,-2,4,1);
  }
  p.poly('#94644a',[-8,-1],[-5,-4],[7,1],[9,3],[5,4]);
  p.poly('#ab7450',[-8,2],[5,-4],[8,-3],[7,-1],[-5,4]);
}
export function paintCamp(L:Camp, k:number, col:string, viewport=L.W,journey=0){
  const w=Math.ceil(viewport/PX),h=Math.ceil(L.H/PX),mid=(w-L.W/PX)/2;
  const left=-mid,right=w-mid;
  const [canvas,g]=mk(w,h),p=pen(g,mid),at=(b:{x:number,y:number})=>p.at(b.x/PX,b.y/PX,L.k);
  const horizon=Math.round(L.gate.y/PX)-10;
  for(let y=0;y<h;y++){
    const bg=y<horizon?blend(C.sky,C.mist,Math.floor(y/5)*5/Math.max(1,horizon)):
      blend(C.ground,'#172227',Math.min(1,Math.floor((y-horizon)/9)*9/(h*.68)));
    p.rect(bg,left,y,w,1);
  }
  for(let i=0;i<Math.round(67*w/180);i++){
    const x=Math.floor(noise(i,6)*w+left),y=Math.floor(noise(i,3)*Math.max(1,horizon-12));
    p.rect(i%13===0?'#889aa9':'#435466',x,y,i%13===0?2:1,1);
  }
  const moon=p.at(38,Math.round(horizon*.22)+11);
  moon.poly('#536778',[-5,-6],[2,-7],[6,-4],[7,2],[4,6],[-3,7],[-7,3],[-7,-2]);
  moon.poly('#b6c4c6',[-4,-4],[0,-5],[4,-3],[5,1],[3,4],[-1,5],[-5,2],[-5,-1]);
  moon.poly('#3e5062',[1,-5],[5,-5],[7,-2],[6,2],[3,3],[0,2],[-1,-1]);
  const ridge=(x:number,offset:number)=>{
    const segment=Math.floor(x/27),pos=x/27-segment;
    const a=offset+Math.round(4+noise(segment,offset)*22), b=offset+Math.round(4+noise(segment+1,offset)*22);
    return horizon-Math.round(a+(b-a)*pos);
  };
  for(let i=0;i<2;i++)for(let x=Math.floor(left);x<right;x++){
    const r=ridge(x,22-i*10);
    p.rect(i?'#253848':'#293d50',x,r,1,horizon-r+2);
  }
  for(let i=Math.floor(left/6);i*6<right+14;i++){
    const x=i*6, y=horizon+Math.floor(noise(i,51)*13);
    pine(p.at(x,y,.23+noise(i,13)*.38),'#30454d','#283c45');
  }
  for(let i=Math.floor(left/11);i*11<right+14;i++){
    const x=i*11+Math.round(noise(i,46)*4),y=horizon+9+noise(i,62)*18;
    pine(p.at(x,y,.39+noise(i,14)*.45),'#263d42','#1a3038');
  }
  for(let y=horizon+5;y<h;y++){
    const t=(y-horizon)/(h-horizon), d=Math.round(17+t*21), cx=Math.round(90+5*Math.sin(t*5));
    p.rect('#2c2d34',cx-d-2,y,d*2+4,1);p.rect(C.path,cx-d,y,d*2,1);
  }
  for(let i=0;i<Math.round(430*w/180);i++){
    const x=Math.floor(noise(i,7)*w+left),y=horizon+6+Math.floor(noise(i,17)*(h-horizon-6));
    const t=(y-horizon)/(h-horizon),dx=Math.abs(x-Math.round(90+5*Math.sin(t*5))),path=dx<17+t*21;
    const s=i%12===0?3:i%3===0?2:1;
    p.rect(path?(i%4?'#49454b':'#5a5050'):(i%4?'#354643':'#415149'),x,y,s,1);
    if(i%12===0)p.rect(path?'#27262f':'#18282c',x+1,y+1,s,1);
  }
  trail(p,{x:L.forge.x,y:L.forge.y+9},{x:L.fire.x,y:L.fire.y+6},8);
  trail(p,{x:L.vault.x,y:L.vault.y+1},{x:L.fire.x,y:L.fire.y+16},7);
  trail(p,{x:L.tents.x,y:L.tents.y+4},{x:L.fire.x-12,y:L.fire.y+24},7);
  // Firelight is a few clustered colors in the paving, not a filter over the art.
  const fx=L.fire.x/PX,fy=L.fire.y/PX;
  for(let i=0;i<155;i++){
    const x=Math.round(fx-31+noise(i,11)*62),y=Math.round(fy-12+noise(i,23)*29);
    const d=((x-fx)/34)**2+((y-fy)/17)**2;if(d<.98)
      p.rect(d<.32?'#6a4c42':d<.65?'#4c3b39':'#433638',x,y,1+i%3,1);
  }
  for(const [x,y,s] of [[3,horizon+44,1],[174,horizon+47,1.12],[3,L.forge.y/PX+20,1.06],[178,L.vault.y/PX+25,1.18]])
    pine(p.at(x,y,s),'#284146','#14282f');
  // Desktop reveals forest wings instead of stretching or letterboxing the camp.
  for(let i=0;i<Math.ceil((right-180)/17);i++)for(const side of [-1,1]){
    const x=90+side*(104+i*17),y=horizon+46+noise(i,side)*43+(i%3)*3;
    pine(p.at(x,y,1+noise(i,67)*.56),'#253b40','#12262e');
    pine(p.at(x+side*7,y+Math.round(h*.29),1.2+noise(i,81)*.56),'#23363d','#13272e');
    if(i%3===0)crystal(p.at(x-side*9,y+Math.round(h*.28),.38),'#4c747d');
  }
  ruins(at(L.gate),col);gate(at(L.gate),col);
  for(let i=0;i<Math.min(3,journey);i++){
    const q=at(L.gate).at([-45,45,0][i],i===2?-86:7,i===2?.75:1);
    q.rect('#362a35',-5,0,10,2);q.rect('#77554a',-3,-1,6,2);lantern(q);
    q.rect('#ffcf89',-1,-5,2,2);
  }
  monument(at(L.obelisk));board(at(L.board));
  forge(at(L.forge));platform(at(L.fire));firePit(at(L.fire));vault(at(L.vault));
  tent(at(L.tents).at(-14,-4,.79),'#709cbe');
  tent(at(L.tents).at(17,0,.92),'#b77664');
  for(const [x,y,s] of [[14,L.tents.y/PX+18,.65],[165,L.vault.y/PX+31,.54]])crystal(p.at(x,y,s),'#547e8e');
  const [out,o]=mk(viewport*k,L.H*k);o.imageSmoothingEnabled=false;
  o.drawImage(canvas,0,0,out.width,out.height);
  return out;
}

// Square-edged animated accents. Map block bounds to exact backing pixels.
function pixelBlocks(g:CanvasRenderingContext2D){
  const m=g.getTransform();
  return (s:string,x:number,y:number,w:number,h:number)=>{
    const l=Math.round(x/PX)*PX,t=Math.round(y/PX)*PX;
    const sx=(v:number)=>(Math.round(v*m.a+m.e)-m.e)/m.a;
    const sy=(v:number)=>(Math.round(v*m.d+m.f)-m.f)/m.d;
    g.fillStyle=s;g.fillRect(sx(l),sy(t),sx(l+w*PX)-sx(l),sy(t+h*PX)-sy(t));
  };
}
export function drawCampFx(g:CanvasRenderingContext2D,L:Camp,t:number,st:{portal?:string,vault:boolean}){
  const K=L.k,G=L.gate,block=pixelBlocks(g);
  const col=st.portal||'95,224,224';
  for(let i=0;i<33;i++){
    const u=(noise(i,25)+t*(.09+noise(i,38)*.06))%1;
    const x=(noise(i,31)*2-1)*(u<.22?25+u*100:49)*K;
    const y=(-206+166*u)*K;
    block(`rgba(${col},${.17+(i%5)*.11})`,G.x+x+Math.sin(t*2+i)*3,G.y+y,1+i%4,i%9===0?2:1);
  }
  for(let i=0;i<9;i++){
    const f=(t*1.7+i*.23)%1;
    block(i%3?'#d87b4a':'#ffe19a',L.forge.x+(-47+18*noise(i,71))*K,L.forge.y+(-32-f*20)*K,1,f>.64?1:2);
  }
  if(st.vault)for(let i=0;i<6;i++){
    const p=(t*.9+i*.27)%1;if(p>.58)continue;
    block('#ffe0a2',L.vault.x+(noise(i,25)*65-32)*K,L.vault.y-(30+p*66)*K,1,1);
  }
}
export function drawFlames(g:CanvasRenderingContext2D,L:Camp,t:number,sparks:Array<{x:number,y:number,t:number,l:number}>){
  const F=L.fire,K=L.k,frame=Math.floor(t*13),block=pixelBlocks(g);
  const cx=Math.round(F.x/PX)*PX,cy=Math.round(F.y/PX)*PX;
  block("#793d34",cx-9*PX,cy,18,1);
  for(let y=1;y<=17;y++){
    const q=y/17,w=Math.max(1,Math.round(K*(8-7*q)+noise(frame%7,y)*2-.7)),dx=Math.round(Math.sin(y*.28+frame*.63)*q*2);
    block(y>13?'#df713e':'#f78449',cx+(dx-w)*PX,cy-y*PX,2*w,1);
    if(y<15)block(y<8?'#ffd27a':'#ffb25d',cx+(dx-Math.ceil(w*.62))*PX,cy-y*PX,Math.ceil(w*1.24),1);
    if(y<8)block('#fff0b0',cx-Math.max(1,3-Math.floor(y*.33))*PX,cy-y*PX,Math.max(2,7-y),1);
  }
  for(const p of sparks)block(p.t/p.l<.44?'#ffe5a0':'#b7664a',p.x,p.y,1,1);
}
export function drawSmoke(g:CanvasRenderingContext2D,_L:Camp,puffs:Array<{x:number,y:number,r:number,t:number,l:number}>){
  const block=pixelBlocks(g);
  for(const p of puffs){
    const a=(1-p.t/p.l)*.3,w=Math.max(1,Math.round(p.r/PX));
    block(`rgba(123,143,147,${a})`,p.x-p.r,p.y,w*2,2);
    block(`rgba(112,129,147,${a})`,p.x-p.r+PX,p.y-PX,w*2-1,1);
  }
}
