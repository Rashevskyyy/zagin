/* Crystal Mines terrain. Painted once on a logical pixel grid, then composited at viewport scale. */
type Bounds = { x: number; y: number; w: number; h: number };
type Point = readonly [number, number];
type Paint = CanvasRenderingContext2D;

const layers = new Map<string, HTMLCanvasElement>();
const tile = 4;
const rockFace = ['#221d31', '#292238', '#2f2941', '#322b46', '#39314d'];
const shadow = '#100f1a';

function poly(ctx: Paint, points: readonly Point[], color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    x = Math.round(x); y = Math.round(y);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
}
function rect(ctx: Paint, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function rng(seed: number) {
  return () => {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
}
function crystal(ctx: Paint, x: number, y: number, size: number, flip: number, boss: boolean) {
  const shape = (pts: readonly Point[], c: string) =>
    poly(ctx, pts.map(([a, b]) => [x + a * size * flip, y + b * size]), c);
  const p = boss ? ['#4b365f', '#78568d', '#aa79b9', '#edb4dc'] : ['#224457', '#36697a', '#60a5a9', '#a8e1cf'];
  shape([[-5, 1], [-4, -5], [0, -17], [4, -20], [7, -13], [5, -4], [2, 1]], shadow);
  shape([[-3, 0], [-3, -5], [1, -16], [4, -18], [6, -13], [4, -5], [1, 0]], p[0]);
  shape([[-3, -4], [1, -16], [4, -18], [2, -10], [-1, -1]], p[2]);
  shape([[2, -10], [4, -18], [6, -13], [4, -5], [0, 0]], p[1]);
  shape([[1, -15], [4, -18], [3, -14], [1, -12], [0, -10]], p[3]);
  shape([[-5, -4], [-8, -9], [-7, -12], [-4, -10], [-2, -5], [-2, -1]], '#151421');
  shape([[-6, -10], [-4, -8], [-3, -5], [-3, -2], [-5, -5]], p[1]);
  shape([[3, 0], [5, -5], [8, -8], [11, -9], [10, -5], [7, -1]], p[0]);
  shape([[5, -4], [8, -7], [10, -8], [8, -5], [6, -3]], p[2]);
}
function slab(ctx: Paint, x: number, y: number, w: number, h: number, tone: string, light: string) {
  poly(ctx, [[x+2,y], [x+w-3,y], [x+w,y+2], [x+w,y+h-3], [x+w-3,y+h], [x+2,y+h], [x,y+h-2], [x,y+2]], tone);
  rect(ctx,x+3,y,w-7,1,light);
}
function wall(ctx: Paint, w: number, y: number, h: number, random: () => number) {
  rect(ctx,0,y,w,h,shadow);
  for (let row=0; row<Math.ceil(h/8); row++) {
    for(let x=-(row%2)*10; x<w; ) {
      const width=15+Math.floor(random()*13), sy=y+row*8;
      const index=Math.min(rockFace.length-1,Math.floor(random()*3)+Math.floor(row/3));
      slab(ctx,x+1,sy+1,width-2,7,rockFace[index],row>0?'#423751':'#332b42');
      if (random()>.55) {
        rect(ctx,x+4,sy+4,Math.floor(width*.42),1,'#1b1828');
        rect(ctx,x+7,sy+5,Math.floor(width*.30),1,'#332b41');
      }
      x+=width;
    }
  }
  rect(ctx,0,y+h-2,w,2,'#191523');
}

function support(ctx: Paint, x: number, y: number, direction: number, boss: boolean) {
  const c = boss ? ['#191421','#382d44','#483a51','#5a485e'] : ['#17131d','#382b32','#4b3739','#69504a'];
  const r = (a:number,b:number,w:number,h:number,tone:string) => rect(ctx,x+(direction>0?a:-a-w),y+b,w,h,tone);
  r(0,-29,8,32,c[0]); r(1,-28,6,29,c[1]); r(1,-28,2,27,c[2]);
  r(-2,-30,24,5,c[0]); r(-1,-30,22,3,c[2]); r(0,-30,20,1,c[3]);
  for(let i=0;i<8;i++){ r(7+i,-21-i,3,3,c[1]); r(7+i,-22-i,3,1,c[2]); }
  r(0,-15,8,3,'#222031'); r(2,-14,1,1,'#898092');
  r(1,-5,2,6,c[2]); r(-1,0,10,2,c[0]);
}

// First-room art has a clearly framed combat rectangle and recognisable set
// dressing. These marks are scenery only and do not alter paths or collision.
function oreStorage(ctx: Paint,left:number,right:number,bottom:number,floorY:number,random:()=>number){
  const center=(left+right)/2,depth=bottom-floorY;
  const r=(x:number,y:number,w:number,h:number,c:string)=>rect(ctx,x,y,w,h,c);
  const p=(s:readonly Point[],c:string)=>poly(ctx,s,c);
  r(left,floorY,right-left,depth,'#222938');
  for(const s of [-1,1]){
    const x=s<0?left:right;
    p([[x,floorY],[x+19*s*-1,floorY+3],[x+16*s*-1,floorY+depth*.23],
      [x+29*s*-1,floorY+depth*.42],[x+21*s*-1,floorY+depth*.70],[x+30*s*-1,bottom],[x,bottom]],'#182330');
  }
  const standY=floorY+Math.round(depth*.17);
  const endY=floorY+Math.round(depth*.71);
  const leftInner=left+25,rightInner=right-25;
  p([[leftInner+11,standY-14],[rightInner-11,standY-14],[rightInner,standY-3],
    [rightInner,endY],[rightInner-12,endY+10],[leftInner+12,endY+10],[leftInner,endY],[leftInner,standY-3]],'#454552');
  p([[leftInner+12,standY-12],[rightInner-12,standY-12],[rightInner-2,standY-2],
    [rightInner-2,endY-1],[rightInner-13,endY+8],[leftInner+13,endY+8],[leftInner+2,endY-1],[leftInner+2,standY-2]],'#2f3544');
  r(leftInner+15,standY-12,rightInner-leftInner-30,1,'#646473');
  r(leftInner+17,endY+8,rightInner-leftInner-34,2,'#252938');
  for(let row=0; row<Math.floor((endY-standY)/19); row++){
    const y=standY+10+row*19;
    const seam=leftInner+5+Math.floor(random()*13);
    const seam2=rightInner-5-Math.floor(random()*10);
    r(seam,y,Math.round((seam2-seam)*(.24+random()*.34)),1,'#282f3e');
    r(seam2-15,y,15,1,'#282f3e');
    for(let i=0;i<5;i++){
      const x=leftInner+7+Math.floor(random()*(rightInner-leftInner-15));
      r(x,y-2,4+Math.floor(random()*7),1,'#394052');
    }
  }
  // Shallow charcoal panels and occlusion around the walls avoid a flat,
  // repeating checkerboard while leaving the center open for targeting.
  const floorShards: [number,number,number,number][] = [
    [leftInner+12,standY+10,19,21],[rightInner-19,standY+42,13,16],
    [center-22,standY+depth*.28,24,20],[rightInner-24,endY-11,23,11],
    [leftInner+5,endY-34,16,24],
  ];
  for(const [x,y,w,h] of floorShards){
    p([[x,y+3],[x+4,y],[x+w-5,y],[x+w,y+5],[x+w-1,y+h-5],[x+w-7,y+h],[x+2,y+h]],'#353a49');
    r(x+4,y,w*.55,1,'#424554');
  }
  // Old rail tracks mostly stay outside the active floor.
  for(let y=floorY+3;y<bottom-14;y+=6){
    r(left+7,y,12,2,'#4e4143');r(left+9,y,1,6,'#83818a');r(left+16,y,1,6,'#676e7c');
    if(y%12===1)r(left+7,y,2,1,'#726058');
  }
  function cart(x:number,y:number,loaded:boolean) {
    p([[x-12,y+6],[x-11,y-6],[x+12,y-6],[x+12,y+4],[x+8,y+7],[x-7,y+7]],'#101722');
    r(x-10,y-4,21,6,'#625051');r(x-9,y-4,18,1,'#9b795e');r(x-10,y+2,21,2,'#3a3541');
    for(const dx of [-8,6]){r(x+dx,y+4,4,4,'#101722');r(x+dx+1,y+5,2,2,'#68727f')}
    if(loaded){crystal(ctx,x-4,y-4,.47,1,false);crystal(ctx,x+3,y-4,.66,-1,false);}
  }
  cart(left+13,floorY+37,true);cart(left+14,floorY+Math.round(depth*.57),false);
  function bin(x:number,y:number) {
    p([[x-9,y-6],[x+9,y-6],[x+11,y+1],[x+9,y+8],[x-9,y+8],[x-11,y+1]],'#171b27');
    r(x-9,y-4,18,9,'#51424a');r(x-8,y-4,16,2,'#97816c');r(x+4,y-3,2,8,'#785f59');
    crystal(ctx,x-4,y-5,.38,1,false);crystal(ctx,x+2,y-5,.44,-1,false);
  }
  bin(right-13,floorY+31);bin(right-13,floorY+Math.round(depth*.43));
  bin(right-17,floorY+Math.round(depth*.47));
  // Layered warm inspection lamps and cold crystal edges anchor both sides.
  for(const [x,y,t] of [[left+18,floorY+66,0],[right-16,floorY+55,0],[right-14,endY,1]] as const){
    const glow=t?['#263449','#305364','#71a5a9']:['#332d3a','#4e3b40','#d59660'];
    p([[x-10,y],[x-6,y-4],[x+7,y-4],[x+11,y],[x+5,y+7],[x-4,y+7]],glow[0]);
    r(x-4,y,9,3,glow[1]);r(x-1,y-7,3,9,'#1a1d2b');r(x,y-5,1,3,glow[2]);r(x,y-5,1,1,'#eaddb5');
  }
  r(center-21,floorY+3,42,3,'#151c2a');
  r(center-17,floorY+2,34,1,'#7d777a');
  for(let i=0;i<80;i++){
    const side=i%2===0,x=side?left+Math.floor(random()*22):right-22+Math.floor(random()*22),y=floorY+2+Math.floor(random()*(depth-5));
    r(x,y,1+Math.floor(random()*3),1,i%7?'#30394a':'#474758');
  }
}

function createLayer(w: number, h: number, bounds: Bounds, boss: boolean, room: number) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext('2d');
  if (!ctx) return canvas;
  const left=Math.max(0,Math.round(bounds.x)), right=Math.min(w,Math.round(bounds.x+bounds.w));
  const top=Math.max(0,Math.round(bounds.y)), bottom=Math.min(h,Math.round(bounds.y+bounds.h));
  const span=right-left;
  const style=boss?3:room===3?4:room%3,storage=!boss&&room===0;
  const random=rng(0x28b4573+style*0x831641);
  const wallY=Math.min(Math.max(8,Math.round((bottom-top)*.105)),36);
  const floorY=top+wallY;
  const floorTones=[['#201d2b','#252131','#2a2639','#342e42'],['#182629','#202c33','#283540','#314552'],['#251e29','#2d2632','#362e3a','#483749'],['#241b30','#2a1f37','#30233e','#422b4a'],['#211e2b','#292433','#322a3b','#49363d']][style];
  const rough=[floorTones[1],floorTones[2],floorTones[3]];
  rect(ctx,0,0,w,h,'#15141e');
  rect(ctx,left,floorY,span,bottom-floorY,floorTones[0]);
  // Opposing banks are dark. Operational cues and silhouettes own the combat interior.
  for(let y=floorY+2,row=0; y<bottom; y+=10,row++) {
    for(let x=left-8-(row%2)*9; x<right; ) {
      const width=12+Math.floor(random()*12), inset=Math.floor(random()*2);
      const edge=x<left+22||x+width>right-22;
      const color=edge?rough[Math.floor(random()*rough.length)]:floorTones[1+Math.floor(random()*2)];
      slab(ctx,x+2,y+inset,width-3,8-inset,color,edge?floorTones[3]:floorTones[2]);
      if(edge&&random()>.5) rect(ctx,x+2+Math.floor(random()*6),y+5,3+Math.floor(random()*4),1,floorTones[0]);
      x+=width;
    }
  }
  for(let i=0;i<Math.floor(h*.55);i++) {
    const x=left+Math.floor(random()*span), y=floorY+Math.floor(random()*Math.max(1,bottom-floorY));
    const edge=x<left+25||x>right-25;
    rect(ctx,x,y,1+Math.floor(random()*3),1,edge?floorTones[3]:floorTones[0]);
  }
  if(storage)oreStorage(ctx,left,right,bottom,floorY,random);
  wall(ctx,w,top,wallY,random);
  for(let x=left;x<right;x+=12) {
    const d=2+Math.floor(random()*5);
    poly(ctx,[[x,floorY-2],[x+11,floorY-2],[x+10,floorY+d],[x+5,floorY+d+1],[x+1,floorY+d]],'#201a2a');
    rect(ctx,x+1,floorY+d,4,1,'#181521');
  }
  // Strong silhouette around the entrance; stronger violet masonry frames the boss version.
  support(ctx,left+6,floorY+2,1,boss);
  support(ctx,right-6,floorY+2,-1,boss);
  const mid=(left+right)/2;
  const gateW=boss?42:28, gateH=boss?28:20, gateX=mid-gateW/2, gateY=floorY-gateH;
  poly(ctx,[[gateX-4,floorY+2],[gateX-4,gateY+10],[gateX+6,gateY+1],[gateX+12,gateY-2],
    [gateX+gateW-12,gateY-2],[gateX+gateW-6,gateY+1],[gateX+gateW+4,gateY+10],[gateX+gateW+4,floorY+2]],'#14121e');
  poly(ctx,[[gateX-2,floorY],[gateX-2,gateY+10],[gateX+7,gateY+2],[gateX+13,gateY],
    [gateX+gateW-13,gateY],[gateX+gateW-7,gateY+2],[gateX+gateW+2,gateY+10],[gateX+gateW+2,floorY]],boss?'#59415f':'#40394f');
  poly(ctx,[[gateX+3,floorY],[gateX+3,gateY+11],[gateX+11,gateY+5],[gateX+gateW-11,gateY+5],
    [gateX+gateW-3,gateY+11],[gateX+gateW-3,floorY]],'#131321');
  for(let i=5;i<gateW-3;i+=4) rect(ctx,gateX+i,gateY+11,2,gateH-11,boss?'#352438':'#2c2a3d');
  rect(ctx,gateX+3,floorY-5,gateW-6,2,boss?'#48334c':'#353146');
  slab(ctx,gateX-3,floorY+1,gateW+6,4,boss?'#3e2d43':'#352c3f',boss?'#654763':'#474056');
  // Two warm safety lanterns announce the route without tinting combat rings.
  for(const x of [gateX-9,gateX+gateW+7]){
    const ly=floorY-8;
    rect(ctx,x-4,ly-2,10,9,boss?'#352838':'#39303a');
    rect(ctx,x-2,ly-3,6,9,boss?'#513645':'#584047');
    rect(ctx,x,ly-3,3,7,'#1c1624');
    rect(ctx,x+1,ly-2,1,1,'#9b795a');
    rect(ctx,x+1,ly,1,3,'#eaa053');
    rect(ctx,x+1,ly+2,1,1,'#fff0a0');
  }
  // Crystal seams fall around the chamber, not under actors or combat indicators.
  crystal(ctx,left+24,floorY+7,boss?1.05:.76,1,boss);
  crystal(ctx,right-25,floorY+7,boss?1.25:.88,-1,boss);
  const depth=bottom-floorY;
  for(let i=0;i<3;i++) {
    const y=floorY+depth*(.18+i*.22)+Math.floor(random()*7);
    const side=i%2===0;
    crystal(ctx,side?left+4:right-4,y,boss?.75:.62,side?1:-1,boss);
    for(let k=0;k<6;k++){
      const rx=side?left+1+Math.floor(random()*9):right-12+Math.floor(random()*9);
      const ry=y+Math.floor(random()*12);
      rect(ctx,rx,ry,1+Math.floor(random()*3),1,i%2?'#3f3048':'#30374b');
    }
  }
  // The left bank has rails at the entrance, ore bins in the gallery, and
  // a timber hoist at the forge. Nothing decorative occupies the combat center.
  if(storage){
    // The ore carts and rails above replace the repeating tunnel dressing.
  } else if(style===0||boss){
    const railX=left+11, end=floorY+depth*.64;
    for(let y=floorY+20;y<end;y+=6) {
      const x=railX+Math.floor((y-floorY)/30);
      rect(ctx,x-4,y,12,2,'#2b2532');rect(ctx,x-3,y,10,1,'#594841');
      rect(ctx,x-1,y,1,6,'#665a60');rect(ctx,x+5,y,1,6,'#665a60');
    }
    const cy=floorY+depth*.36;
    poly(ctx,[[left+3,cy],[left+18,cy],[left+16,cy+8],[left+6,cy+8]],'#181621');
    rect(ctx,left+4,cy+1,13,4,'#423743');rect(ctx,left+5,cy+1,12,1,'#766375');
    rect(ctx,left+7,cy+7,3,3,'#15141e');rect(ctx,left+13,cy+7,3,3,'#15141e');
  } else if(style===1) {
    for(let j=0;j<3;j++){
      const side=j%2===0, x=side?left+6:right-18, y=floorY+depth*(.18+.23*j);
      slab(ctx,x-2,y-2,17,12,'#201e29','#413c46');rect(ctx,x,y,12,7,'#3f3644');
      rect(ctx,x+1,y+1,10,2,'#61706d');rect(ctx,x+2,y,4,2,'#8bad9d');
      rect(ctx,x+7,y-1,4,3,'#4e8b8b');rect(ctx,x+1,y+5,10,1,'#211d28');
    }
  } else {
    for(let j=0;j<2;j++){
      const x=j===0?left+7:right-20, y=floorY+depth*(.29+.28*j);
      support(ctx,x,y,1,false);rect(ctx,x+10,y-19,1,11,'#817071');
      slab(ctx,x+7,y-9,9,7,'#432d35','#906650');rect(ctx,x+10,y-6,3,2,'#db9057');
    }
  }
  if(style===4){
    // Broken safety supports bracket the rockfall room without obscuring its warnings.
    for(const flip of [-1,1]){
      const x=flip<0?left+12:right-12;
      for(let i=0;i<3;i++){
        const y=floorY+depth*(.18+i*.25);
        poly(ctx,[[x-9,y+7],[x-7,y+1],[x-3,y-2],[x+10,y-2],[x+13,y+2],[x+9,y+7]],'#1c1725');
        slab(ctx,x-8,y+1,19,6,'#423449','#5d4c55');
        rect(ctx,x-3,y+1,3,2,'#766067');rect(ctx,x+5,y+5,3,2,'#594655');
      }
    }
  }
  // Step soft light on the same pixel grid; only the edges get saturated tint.
  const pools: [number,number,number][] = [[left+24,floorY+2,29],[right-24,floorY+3,33],
    [left+5,floorY+depth*.19,16],[right-6,floorY+depth*.41,17],[left+5,floorY+depth*.63,16]];
  ctx.save();ctx.globalCompositeOperation='screen';
  for(const [x,y,r] of pools){
    const glow=ctx.createRadialGradient(x,y,1,x,y,r);
    glow.addColorStop(0,boss?'rgba(152,72,172,.38)':style===2?'rgba(196,102,62,.30)':'rgba(51,146,153,.37)');
    glow.addColorStop(.38,boss?'rgba(128,49,157,.20)':'rgba(46,111,135,.19)');glow.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  ctx.restore();
  return canvas;
}

/** Draw the mines in the caller's coordinate space. Never mutates the caller's paint settings. */
export function drawMinesPixel(ctx: Paint, width: number, height: number, bounds: Bounds, boss=false, room=0) {
  const w=Math.max(1,Math.round(width/tile)), h=Math.max(1,Math.round(height/tile));
  // The caller supplies viewport-local bounds, not combat collision geometry.
  const b={x:bounds.x/tile,y:bounds.y/tile,w:bounds.w/tile,h:bounds.h/tile};
  const key=[w,h,b.x,b.y,b.w,b.h,boss,room===0,room===3,room%3].join('/');
  let layer=layers.get(key);
  if (!layer) {
    layer=createLayer(w,h,b,boss,room);
    if (layers.size>=4) layers.delete(layers.keys().next().value!);
    layers.set(key,layer);
  }
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(layer,0,0,width,height);
  ctx.restore();
}

