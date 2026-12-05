/** Sunken Temple, painted at 1 logical pixel per 3 world units, no gameplay collision. */
type Bounds = { x: number; y: number; w: number; h: number };
type Paint = CanvasRenderingContext2D;
type Point = readonly [number, number];
type Room = 0 | 1 | 2 | 3 | 4;
const grid = 3;
const layers = new Map<string, HTMLCanvasElement>();
const ink = '#0a1720';
const shadow = '#14232a';
const masonry = ['#1e2f35', '#203339', '#20353c', '#24383e', '#243a40'];
const mortar = '#1a2c32';
const edge = '#526570';
const bronze = ['#3b3c37', '#575845', '#82795e', '#b69b6b'];
const shallow = ['#162c35', '#17343c', '#1b3c44', '#1d454b', '#28616a'];
const lamp = ['#24424c', '#387579', '#61a09a', '#b9cbb4'];
const beam = ['#193642', '#213e47', '#2f4d54'];

function rand(seed: number) {
  return () => {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
}

function paint(ctx: Paint) {
  const box = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const path = (pts: readonly Point[]) => {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      if (!i) ctx.moveTo(Math.round(x), Math.round(y));
      else ctx.lineTo(Math.round(x), Math.round(y));
    }
    ctx.closePath();
  };
  const shape = (pts: readonly Point[], c: string) => { path(pts); ctx.fillStyle = c; ctx.fill(); };
  const clip = (pts: readonly Point[], fn: () => void) => {
    ctx.save(); path(pts); ctx.clip(); fn(); ctx.restore();
  };
  const line = (x: number, y: number, xx: number, yy: number, c: string) => {
    const n = Math.ceil(Math.max(Math.abs(x - xx), Math.abs(y - yy)));
    for (let i = 0; i <= n; i++) {
      const f = n > 0 ? i / n : 0;
      box(x + (xx - x) * f, y + (yy - y) * f, 1, 1, c);
    }
  };
  return { box, shape, clip, line };
}
type Brush = ReturnType<typeof paint>;

function crest(b: Brush, x: number, y: number, tone = bronze[2]) {
  const { box, line } = b;
  line(x - 5, y - 2, x, y - 7, tone);
  line(x + 5, y - 2, x, y - 7, tone);
  line(x - 5, y - 2, x, y + 3, tone);
  line(x + 5, y - 2, x, y + 3, tone);
  box(x, y - 5, 1, 7, tone); box(x - 2, y - 2, 5, 1, tone);
}

function pillar(b: Brush, x: number, foot: number, tall = 29, broken = false) {
  const { box, shape, line } = b, y = foot - tall;
  box(x - 10, foot - 6, 21, 10, ink); box(x - 10, foot - 6, 21, 3, edge);
  box(x - 9, foot - 2, 19, 3, '#344851'); box(x - 8, foot + 1, 18, 2, '#1b343f');
  box(x - 7, y, 15, tall - 4, '#243741');
  box(x - 7, y, 2, tall - 4, '#4e6067'); box(x - 3, y, 2, tall - 4, '#3c5056');
  box(x + 2, y, 2, tall - 4, '#354850'); box(x + 6, y, 2, tall - 4, ink);
  if (!broken) {
    box(x - 9, y - 3, 19, 6, shadow); box(x - 10, y - 3, 21, 2, '#53656d');
    box(x - 6, y + 1, 12, 1, '#394b50');
    box(x - 7, foot - 13, 14, 3, bronze[0]);
    box(x - 6, foot - 13, 11, 1, bronze[2]);
    crest(b, x, y + 15, bronze[1]);
  } else {
    shape([[x-8,y+1],[x-8,y-4],[x-4,y-2],[x-1,y-4],[x+2,y],[x+5,y-2],[x+8,y+1],[x+8,y+4],[x-8,y+4]], '#52646a');
    line(x-1,y-4,x+2,y+2,shadow); line(x+2,y+2,x+7,y+3,shadow);
  }
  for (let i = 0; i < 4; i++) box(x - 6 + i * 4, foot + 5 + i % 2, 2 + i % 2, 1, shallow[3]);
}

function sconce(b: Brush, x: number, y: number) {
  const { box } = b;
  box(x - 7,y - 14,15,20,lamp[0]);
  box(x - 4,y - 11,9,15,'#2b5056');
  box(x - 3,y - 8,7,9,shadow);
  box(x - 2,y - 6,5,7,lamp[1]); box(x-1,y-7,3,7,lamp[2]); box(x,y-6,1,4,lamp[3]);
  box(x - 4,y + 1,9,2,bronze[2]); box(x-2,y+3,5,2,bronze[0]); box(x-1,y+5,3,3,shadow);
}

function barnacles(b: Brush, x: number, y: number, mirror: number) {
  const { box, line } = b;
  for (let i = 0; i < 3; i++) {
    const xx = x + mirror * i * 3, yy = y + (i % 2 ? 2 : 0);
    box(xx - 2, yy, 5, 2, '#34595c'); box(xx - 1, yy - 1, 3, 4, '#426466');
    box(xx, yy, 2, 1, '#6d7f77');
  }
  line(x + mirror*5,y+5,x + mirror*11,y+4,shallow[3]);
}

function rearGate(b: Brush, x: number, y: number, room: Room) {
  const { box, shape, line } = b;
  const w = room === 4 ? 58 : room === 2 ? 44 : 39;
  const l = x - w / 2, r = x + w / 2;
  const tier = (f: number, c: string) => shape([
    [l+f,y],[l+f,y-26],[l+f+5,y-26],[l+f+5,y-33+f],
    [l+f+12,y-33+f],[l+f+12,y-39+f],[r-f-12,y-39+f],
    [r-f-12,y-33+f],[r-f-5,y-33+f],[r-f-5,y-26],[r-f,y-26],[r-f,y],
  ], c);
  tier(-4,ink); tier(-2,'#445760'); tier(1,shadow); tier(4,ink);
  for (const s of [-1,1]) {
    const j = s < 0 ? l : r;
    box(j-2,y-25,5,24, '#4a5e65');
    box(j-1,y-25,1,24, '#697a7a');
    box(j-4,y-21,8,2, '#2f424a');
    box(j-4,y-5,8,4, '#293d46');
  }
  box(l - 5,y + 1,w + 10,3,'#334951');
  box(l - 7,y + 5,w + 14,2,'#293e47');
  box(l - 9,y + 8,w + 18,2,'#293d45');
  box(l - 7,y + 5,w + 14,1,'#4e6467');
  for(const s of [-1,1]){
    const j=x+s*(w/2+6);
    box(j-1,y-22,3,18,'#435f63');
    box(j,y-21,1,16,'#597571');
    box(j-1,y-16,3,2,bronze[1]);
  }

  if (room === 0) {
    line(x,y-34,x,y-25,bronze[2]);
    shape([[x-3,y-26],[x+3,y-26],[x+5,y-23],[x+5,y-18],[x+8,y-15],[x+8,y-13],[x-8,y-13],[x-8,y-15],[x-5,y-18],[x-5,y-23]],bronze[1]);
    box(x-3,y-23,2,8,bronze[2]); box(x-7,y-14,15,1,bronze[3]);
    box(x-1,y-12,3,3,bronze[2]);
    for(const s of [-1,1]){
      const j=x+s*13;
      line(j,y-25,j,y-17,bronze[1]); box(j-1,y-16,3,2,bronze[2]);
      box(j-2,y-14,5,1,bronze[1]);
    }
  } else if (room === 1) {
    for (let k = -10; k <= 10; k += 5) box(x+k,y-28,2,25,'#36545b');
    box(x-13,y-17,26,2,shadow); box(x-13,y-16,26,1,'#52706c');
  } else if (room === 2) {
    box(x-10,y-4,20,7,'#354d55'); box(x-10,y-5,20,2,'#64776f');
    box(x-9,y-7,18,3,'#375f61'); box(x-7,y-7,14,1,'#71a09a');
    crest(b, x,y-19,lamp[2]); sconce(b,x-17,y-14); sconce(b,x+17,y-14);
  } else if (room === 3) {
    for (let k = -2; k <= 2; k++) { box(x+k*5-1,y-22,2,21,beam[1]); box(x+k*5,y-22,1,21,beam[2]); }
    box(x-13,y-12,27,3,shadow); box(x-12,y-12,25,1,edge);
  } else {
    // Giant shell silhouette with a drowned bronze throne at its base.
    shape([[x-24,y-6],[x-24,y-16],[x-20,y-16],[x-20,y-22],[x-15,y-22],[x-15,y-28],[x-7,y-28],[x-7,y-32],[x+7,y-32],[x+7,y-28],[x+15,y-28],[x+15,y-22],[x+20,y-22],[x+20,y-16],[x+24,y-16],[x+24,y-6],[x+13,y],[x-13,y]], '#34505c');
    for (let k = -3; k <= 3; k++) {
      line(x+k*7,y-22+Math.abs(k)*2,x+k*3,y-6,'#4f6e70');
      line(x+k*7+1,y-21+Math.abs(k)*2,x+k*3+1,y-5,'#263843');
    }
    box(x-2,y-27,5,6,bronze[2]); box(x-1,y-26,3,5,bronze[3]); crest(b,x,y-17,lamp[2]);
    box(x-14,y-6,28,8,shadow); box(x-13,y-5,26,6,bronze[0]);
    box(x-12,y-6,24,2,bronze[1]); box(x-9,y-13,18,3,bronze[2]);
    box(x-8,y-13,16,1,bronze[3]);
  }
}

function wreckNet(b: Brush, x: number, y: number, side: number) {
  const { box,line,shape } = b;
  const L = (a:number,v:number,c:number,d:number,t:string) => line(x+side*a,y+v,x+side*c,y+d,t);
  const B = (a:number,v:number,w:number,h:number,t:string) => box(x+side*a-(side<0?w-1:0),y+v,w,h,t);
  B(-2,-24,4,28,ink); B(-1,-23,2,28,bronze[1]);
  B(15,-21,4,29,ink); B(16,-20,2,28,bronze[1]);
  B(-3,-25,23,3,bronze[0]); B(-2,-25,21,1,bronze[2]);
  shape([[x,y-22],[x+side*17,y-19],[x+side*15,y+1],[x+side*8,y+2],[x+side*3,y-2]], '#263b3b');
  for(let i=0;i<5;i++){
    L(i*4,-22,3+i*3,-4+i,bronze[1]);
    L(i*.5,-20+i*4,17-i*.5,-17+i*4,'#586454');
  }
  for(const [a,yy] of [[5,5],[11,7],[15,5]]) B(a,yy,2,2,bronze[2]);
}

function makeLayer(w: number, h: number, bounds: Bounds, room: Room) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  const b = paint(ctx), { box, shape, clip, line } = b;
  const r = rand(0x5d1d734 + room * 2713);
  const L = Math.max(0, Math.round(bounds.x)), R = Math.min(w, Math.round(bounds.x + bounds.w));
  const top = Math.max(0, Math.round(bounds.y)), base = Math.min(h, Math.round(bounds.y + bounds.h));
  const mid = Math.floor((L+R)/2), f = top+51, span = base-f;

  box(0,0,w,h,ink);
  box(L,top,R-L,base-top,shallow[0]);

  // A low rear retaining wall with damp courses; the throne/arch only sits above the playfield.
  for(let row=0; row<7; row++){
    const y=f-50+row*7;
    for(let x=L-(row%2)*12; x<R; ){
      const n=19+Math.floor(r()*11);
      box(x+1,y,n-1,6,beam[Math.floor(r()*3)]);
      box(x+2,y,n-4,1,'#334c58');
      if(r()>.35){ box(x+3,y+4,n*.3,1,shadow); box(x+4,y+2,2,2,'#3b535b'); }
      x+=n;
    }
  }
  box(L,f-9,R-L,3,'#324b56');
  box(L,f-6,R-L,5,ink);
  box(L,f-3,R-L,2,'#38555f');
  box(L,f-1,R-L,4,'#263c44');
  const corner = (x:number,s:number) => shape([[x,f-1],[x+s*14,f-1],[x+s*10,f+16],[x+s*15,f+43],[x+s*7,f+66],[x,f+80]],'#243a43');
  corner(L,1); corner(R,-1);

  // The main fighting ground is the center of the actual walkable region: low contrast stone.
  // Water stays visually outside the broad causeway so wave telegraphs remain independently legible.
  const inset = room===3 ? 35 : room===1 ? 18 : room===4 ? 24 : 27;
  const left = L+inset, right=R-inset, deep=f+span*.85;
  const floorPts: Point[] = [
    [L+13,f+2],[R-13,f+2],[right+9,f+15],[right,f+27],
    [right-4,f+span*.46],[right+2,deep-16],[right-8,deep],[mid+27,deep],
    [mid+23,base],[mid-24,base],[mid-28,deep],[left+8,deep],
    [left-2,deep-17],[left+4,f+span*.46],[left,f+27],[left-9,f+15],
  ];
  for (const side of [-1,1]) {
    const sx=side<0?L:R;
    shape([[sx,f],[sx+side*-25,f],[sx+side*-34,f+span*.26],[sx+side*-27,f+span*.50],
      [sx+side*-38,f+span*.71],[sx+side*-30,base],[sx,base]], shallow[1]);
    shape([[sx,f+7],[sx-side*9,f+13],[sx-side*17,f+span*.29],[sx-side*9,f+span*.39],
      [sx-side*20,f+span*.68],[sx-side*8,base],[sx,base]], shallow[2]);
    for(let i=0;i<110;i++){
      const xx=sx-side*(1+Math.floor(r()*32)), yy=f+3+Math.floor(r()*(span-4)), n=1+Math.floor(r()*12);
      if(xx+n > R || xx < L)continue;
      box(xx,yy,n,1,shallow[2+Math.floor(r()*2)]);
      if(i%6===0)box(xx-1,yy+1,2+Math.floor(r()*4),1,shallow[3]);
    }
    for(let i=0;i<14;i++){
      const xx=sx-side*(8+Math.round(r()*14)), yy=f+Math.floor(span*(.2+i*.05));
      box(xx-3,yy,7,1,'#27606a'); box(xx-8,yy+1,3,1,'#2d6871');
      box(xx+4,yy-2,3+i%3,1,'#28525c'); box(xx,yy+3,4,1,'#193b46');
    }
  }

  shape(floorPts,'#40595e');
  clip(floorPts,() => {
    box(L+2,f+4,R-L-4,base-f,'#263d42');
    for(let row=0,y=f+6; y<base; row++,y+=12){
      for(let x=L-(row%2)*11;x<R;){
        const n=14+Math.floor(r()*14), tone=Math.floor(r()*masonry.length);
        box(x+1,y,n-1,11,masonry[tone]);
        box(x+1,y,n-1,1,'#293f45');
        box(x+1,y+10,n-1,1,mortar);
        if(r()>.4)box(x+3,y+4,n*.31,1,'#294045');
        if(r()>.66){ box(x+n-5,y+8,4,1,'#1b3037'); box(x+n-7,y+7,2,1,'#1b3037'); }
        x+=n;
      }
    }
    // Old mosaic tracks; broad faded field contains no white edges or artificial glow.
    for(const s of [-1,1]){
      const x=mid+s*(room===4?33:14);
      box(x-2,f+15,4,span*.7,'#213941');
      box(x,f+17,1,span*.68,room===4?'#424a48':'#32464a');
      for(let y=f+18;y<f+span*.7;y+=24)box(x-1,y,3,2,room===4?'#46514b':'#354c50');
    }
    if (room === 3) {
      // Submerged conduit courses don't imply walls or change walkability.
      for(let y=f+49; y<f+span*.71; y+=23)
        for(const s of [-1,1]){
          const x=mid+s*30;
          box(x-11,y,22,6,'#223b42'); box(x-8,y+1,16,1,'#385359');
          box(x-5,y+5,10,1,'#476061');
        }
    }
    if (room === 2 || room === 4) {
      const centerY = f + Math.min(93,span*.33);
      const n = room === 4 ? 44 : 28;
      shape([[mid,centerY-n*.57],[mid+n,centerY],[mid,centerY+n*.57],[mid-n,centerY]],'#3b4947');
      shape([[mid,centerY-n*.57+2],[mid+n-3,centerY],[mid,centerY+n*.57-2],[mid-n+3,centerY]],'#213541');
      for(let i=0;i<5;i++){
        const d=10+i*4;
        line(mid-d,centerY+i-1,mid+d,centerY+i-1,i%2?'#304650':'#374950');
      }
    }
  });
  box(L+17,f+5,R-L-34,2,'#4a6467');
  for(let i=0;i<3;i++){
    box(mid-29-i*2,f+9+i*3,58+i*4,1,'#506467');
    box(mid-30-i*2,f+10+i*3,60+i*4,2,'#1b3039');
  }

  rearGate(b,mid,f-4,room);
  for (const side of [-1,1]) {
    const sx=side<0?L:R,v=-side;
    pillar(b,sx+v*22,f+2,32,room===3);
    if(room!==2)sconce(b,sx+v*(room===4?51:38),f-13);
    const y=f+span*(room===3?.46:room===1?.36:.52);
    if (room === 1){
      wreckNet(b,sx+v*10,f+42,v); wreckNet(b,sx+v*6,y+26,v);
      box(sx+v*8-4,y+4,9,5,bronze[0]); box(sx+v*8-4,y+4,9,1,bronze[1]);
    } else if (room===3) {
      // Split stone piers and submerged edge masonry make the channel narrower by eye only.
      pillar(b,sx+v*13,f+68,12,true); pillar(b,sx+v*18,y,9,true);
      box(sx+v*11-6,y+7,13,16,'#2c4951');
      box(sx+v*11-5,y+7,10,2,'#51676d');
      for(let i=0;i<7;i++)box(sx+v*(6+i)-2,y+22+i*3,4+i%3,1,shallow[4]);
    } else if(room===4) {
      pillar(b,sx+v*14,f+77,28);
      crest(b,sx+v*14,f+60,lamp[2]);
      for(let i=0;i<3;i++)barnacles(b,sx+v*(7+i*2),y+i*16,v);
    } else {
      pillar(b,sx+v*12,f+65,10,true); barnacles(b,sx+v*17,y-31,v);
      barnacles(b,sx+v*13,y+15,v);
      if(room===2){
        // Low offering trays and water spilling from the altar wings.
        const x=sx+v*19,q=f+96;
        box(x-9,q-3,18,8,'#223940'); box(x-8,q-3,16,2,'#51676d');
        box(x-7,q-1,14,3,'#417069'); box(x-5,q,8,1,'#6a8f85');
        line(x,q+3,x+v*4,q+14,'#335962'); line(x+v*4,q+14,x+v*3,q+19,'#335962');
      }else{
        const x=sx+v*9,q=f+86;
        box(x-4,q,9,10,'#2f4246'); box(x-4,q,9,2,bronze[1]);
        box(x-3,q+5,7,2,bronze[0]); box(x-3,q+9,7,1,'#46717a');
      }
    }
  }
  // Dark entry and repeat stripe gather the low screen without adding a fake collidable barrier.
  const entryY=base-18;
  box(mid-24,entryY,48,18,'#152c35');
  box(mid-23,entryY,46,2,'#41585e'); box(mid-22,entryY+5,44,2,'#314a52');
  box(mid-20,entryY+10,40,1,'#3d5158');
  return c;
}

/** Draw the complete Temple floor/backdrop. Room 4 is also its card art. */
export function drawTemplePixel(ctx: Paint, width: number, height: number, bounds: Bounds, room = 0) {
  const w = Math.max(1, Math.round(width / grid)), h = Math.max(1, Math.round(height / grid));
  const style = Math.max(0,Math.min(4,Math.floor(room))) as Room;
  const b = { x:bounds.x/grid, y:bounds.y/grid, w:bounds.w/grid, h:bounds.h/grid };
  const key = [w,h,b.x,b.y,b.w,b.h,style].join('/');
  let layer = layers.get(key);
  if (!layer) {
    layer = makeLayer(w,h,b,style);
    if(layers.size>=6) layers.delete(layers.keys().next().value!);
    layers.set(key,layer);
  }
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(layer,0,0,width,height);
  ctx.restore();
}
