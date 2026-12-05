/* Crypt of the Forgotten: steel, stone and ember. The baked 4:1 pixel canvas
   keeps silhouettes crisp across viewport sizes; battle read stays in the nave. */
type Bounds = { x: number; y: number; w: number; h: number };
type Ctx = CanvasRenderingContext2D;
type Palette = Readonly<{
  floor: readonly [string, string, string, string];
  dark: string; seam: string; stone: string; light: string;
  metal: string; lit: string; flame: string; core: string; cast: string;
}>;
const palettes: readonly Palette[] = [
  { floor: ['#302d39','#34313d','#373441','#3a3644'], dark:'#14141f', seam:'#272431', stone:'#443b4d', light:'#665566', metal:'#7b5b54', lit:'#bb7652', flame:'#eea76a', core:'#ffe1a3', cast:'#85634c' },
  { floor: ['#292f3b','#2d3340','#303643','#343a47'], dark:'#121821', seam:'#232a35', stone:'#3f4655', light:'#596477', metal:'#537580', lit:'#69a8a4', flame:'#94cbc2', core:'#d9eee0', cast:'#587f79' },
  { floor: ['#302b3e','#342e42','#373146','#3b3449'], dark:'#171222', seam:'#282539', stone:'#483957', light:'#675172', metal:'#795c8e', lit:'#aa76bc', flame:'#c896df', core:'#f4d0f0', cast:'#806391' },
  { floor: ['#322b38','#362f3c','#39323f','#3d3543'], dark:'#19151d', seam:'#2a2533', stone:'#534350', light:'#715c68', metal:'#916858', lit:'#bf8757', flame:'#ecab67', core:'#ffe4ad', cast:'#896453' },
  { floor: ['#292633','#2e2a38','#322d3c','#363040'], dark:'#130f19', seam:'#241f2b', stone:'#4c394e', light:'#6e4b62', metal:'#895568', lit:'#bb698c', flame:'#ed91aa', core:'#ffd2c9', cast:'#885367' },
];
const layers = new Map<string, HTMLCanvasElement>();
const UNIT = 4;
const px = Math.round;
function makeRng(seed: number) {
  return () => {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
}

function bake(w: number, h: number, b: Bounds, scene: number): HTMLCanvasElement | undefined {
  const panel = document.createElement('canvas');
  panel.width=w; panel.height=h;
  const paint=panel.getContext('2d');
  if(!paint)return;
  const g:Ctx=paint;
  g.imageSmoothingEnabled=false;
  const p=palettes[scene], random=makeRng(0xc02a36 + scene*2039);
  const c=Math.floor(w/2), crown=42;
  const left=Math.max(0,px(b.x)), right=Math.min(w,px(b.x+b.w));
  const top=Math.max(0,px(b.y)), bottom=Math.min(h,px(b.y+b.h));
  const playEnd=Math.max(crown+62,bottom-54);
  const r=(x:number,y:number,ww:number,hh:number,ink:string) => {
    if(ww<=0 || hh<=0) return;
    g.fillStyle=ink;
    g.fillRect(px(x),px(y),px(ww),px(hh));
  };

  function octagon(x:number, y:number, hw:number, hh:number, ink:string) {
    for(let i=-hh;i<=hh;i++){
      const cut=Math.max(0,Math.abs(i)-Math.floor(hh*.52));
      r(x-hw+cut,y+i,(hw-cut)*2+1,1,ink);
    }
  }
  function block(x:number,y:number,ww:number,hh:number,tone:string,highlight:string) {
    r(x+1,y,ww-2,hh,tone);
    r(x,y+1,ww,hh-2,tone);
    r(x+2,y,ww-4,1,highlight);
    r(x+1,y+hh-1,ww-2,1,p.seam);
  }

  // Battered slabwork: longer than wide enough to read as laid stone, not checkerboard.
  r(left,top,right-left,bottom-top,p.seam);
  for(let row=0,y=crown-5;y<bottom;y+=11,row++){
    for(let x=left-14-(row%2)*12;x<right;){
      const size=19+Math.floor(random()*12);
      const tone=p.floor[Math.floor(random()*p.floor.length)];
      r(x+1,y,size-1,10,tone);
      r(x+3,y+1,size-6,1,p.floor[3]);
      if(random()<.63){
        const fx=x+5+Math.floor(random()*Math.max(1,size-10));
        r(fx,y+6,3,1,p.seam);
        r(fx+2,y+7,2,1,p.seam);
        if(random()<.52) r(fx+2,y+8,5,1,p.floor[3]);
      }
      x+=size;
    }
  }
  // Worn axial flagstones, giving each room a common architectural language.
  const pathHalf=scene===1?19:scene===4?30:24;
  r(c-pathHalf,crown,pathHalf*2+1,playEnd-crown,p.floor[0]);
  for(let y=crown;y<playEnd;y+=15){
    r(c-pathHalf+2,y+1,pathHalf*2-3,13,p.floor[1]);
    r(c-pathHalf+3,y+1,pathHalf*2-5,1,p.floor[2]);
    for(const s of [-1,1]){
      const x=c+s*pathHalf;
      r(x-1,y,3,12,p.floor[3]);r(x,y+1,1,13,p.seam);
    }
  }
  // Each nave has bespoke masonry: keep all of the inlay below actor contrast.
  if(scene===0){
    for(let i=0;i<5;i++){
      const y=crown+17+i*8, hw=18+i;
      r(c-hw,y,hw*2+1,1,p.seam);
      r(c-hw+2,y+1,hw*2-3,1,p.floor[3]);
    }
  } else if (scene===1){
    for(const s of [-1,1]){
      const x=c+s*29;
      r(x-3,crown,7,playEnd-crown,p.seam);
      r(x-1,crown,3,playEnd-crown,p.floor[0]);
      for(let y=crown+7;y<playEnd;y+=13){
        r(x-2,y,5,1,p.floor[3]);r(x,y+1,1,3,p.floor[2]);
      }
    }
  } else if(scene===2){
    for(const s of [-1,1]){
      for(let k=0;k<14;k++){
        r(c+s*(12+k),crown+18+k,5,1,p.floor[3]);
        r(c+s*(14+k),crown+20+k,4,1,p.seam);
      }
    }
  } else if(scene===3){
    for(const s of [-1,1]){
      const x=c+s*34,y=crown+25;
      block(x-5,y,11,45,p.floor[0],p.stone);
      for(let j=0;j<7;j++){
        r(x-4,y+3+j*6,9,2,p.seam);r(x-3,y+5+j*6,7,1,p.floor[3]);
      }
    }
  } else {
    for(let line=0;line<2;line++){
      const edge=pathHalf-4+line*4;
      for(let j=0;j<17;j++){
        const x=edge+j%3, y=crown+11+j*5;
        r(c-x,y,3,3,p.floor[3]);r(c+x-2,y,3,3,p.floor[3]);
        r(c-x+1,y+1,1,1,p.seam);r(c+x-1,y+1,1,1,p.seam);
      }
    }
  }

  // A low-contrast inlay at room depth; no strong rings that look like telegraphs.
  const fy=crown+Math.round((playEnd-crown)*.64);
  if(scene===1){
    for(let i=-1;i<=1;i++) {
      octagon(c+i*11,fy,5,5,p.floor[3]);
      octagon(c+i*11,fy,3,3,p.floor[1]);
    }
  } else {
    octagon(c,fy,scene===4?18:13,7,p.floor[3]);
    octagon(c,fy,scene===4?16:11,6,p.floor[1]);
    for(let q=0;q<7;q++){
      r(c-q,fy+q-3,1,1,p.floor[3]);r(c+q,fy+q-3,1,1,p.floor[3]);
    }
    r(c-5,fy+4,11,1,p.floor[2]);
  }

  // Recesses have contact shadows, dry reflected light and all silhouettes aligned to the grid.
  r(left,top,right-left,crown-top,p.dark);
  for(let row=0,y=4;y<crown;y+=7,row++){
    for(let x=left-7-(row%2)*6;x<right;){
      const size=12+Math.floor(random()*8);
      block(x+1,y,size-1,6,p.floor[0],p.floor[row<3?2:3]);
      if(random()<.7)r(x+3,y+4,Math.floor(size/3),1,p.seam);
      x+=size;
    }
  }

  function arch(x:number, centerY:number, hw:number, length:number, gate=false) {
    for(let yy=-length; yy<=3; yy++){
      const edge=yy<-length+hw?Math.ceil((-yy-length+hw)*.82):0;
      r(x-hw+edge-3,centerY+yy,(hw-edge)*2+7,1,p.dark);
      r(x-hw+edge-2,centerY+yy,(hw-edge)*2+5,1,p.stone);
      if(yy>-length+2)r(x-hw+edge-1,centerY+yy,(hw-edge)*2+3,1,p.light);
      if(yy>-length+3)r(x-hw+edge+1,centerY+yy,(hw-edge)*2-1,1,p.dark);
    }
    for(const s of [-1,1]){
      r(x+s*(hw+1)-1,centerY-3,3,8,p.stone);
      r(x+s*(hw+1)-2,centerY+3,5,2,p.seam);
    }
    if(!gate){
      r(x-4,centerY-15,8,13,p.floor[0]);r(x-3,centerY-17,6,2,p.floor[2]);
      r(x-1,centerY-16,2,12,p.stone);r(x-3,centerY-11,6,2,p.stone);
      r(x-4,centerY,8,2,p.seam);
    }else{
      for(let xx=-hw+4;xx<hw-3;xx+=4) {
        const rise=Math.floor(Math.abs(xx)*.4);
        r(x+xx,centerY-18+rise,2,18-rise,p.floor[0]);
        r(x+xx,centerY-17+rise,1,18-rise,p.stone);
      }
      r(x-hw+3,centerY-11,hw*2-5,2,p.floor[1]);
    }
  }

  const spread=scene===4?23:scene===0?27:29;
  arch(c-spread,crown-4,7,20);
  arch(c+spread,crown-4,7,20);
  arch(c,crown-5,scene===0?19:scene===4?17:13,scene===0||scene===4?32:27,scene===0);
  r(left,crown-2,right-left,2,p.floor[3]);
  r(left,crown,right-left,3,p.dark);
  r(left,crown+3,right-left,1,p.stone);

  function cast(x:number,y:number,s:number) {
    // Orthogonal cone, no transparent-gradient edges anywhere in the floor art.
    g.globalAlpha=.12;
    for(let j=0;j<20;j++){
      const width=5+Math.floor(j*.53);
      r(x-width+s*Math.floor(j*.38),y+j,width*2+1,1,p.cast);
    }
    g.globalAlpha=.16;
    octagon(x+s*3,y+7,7,5,p.cast);
    g.globalAlpha=1;
  }
  function sconce(x:number,y:number,s:number) {
    cast(x,y+8,s);
    r(x-3,y+2,7,6,p.dark);r(x-2,y+2,5,4,p.metal);
    r(x-3,y+2,7,1,p.light);r(x,y+7,1,4,p.metal);
    r(x-1,y-4,3,6,p.lit);r(x-2,y-2,5,3,p.lit);
    r(x,y-5,1,6,p.flame);r(x-1,y-1,2,2,p.core);
  }
  function skull(x:number,y:number,bright=false) {
    r(x-3,y-3,7,5,p.dark);r(x-2,y-4,5,5,bright?'#b8a189':'#807483');
    r(x-1,y-4,3,1,bright?'#d4b8a0':'#a398a1');r(x-2,y-1,5,1,p.seam);
    r(x-1,y+1,3,2,p.stone);r(x+1,y-2,1,1,p.dark);
  }
  function sarcophagus(x:number,y:number,broken=false) {
    octagon(x+2,y+5,10,14,p.dark);
    block(x-7,y-12,14,24,p.stone,p.light);
    block(x-6,y-11,12,19,p.floor[3],p.light);
    r(x-5,y+5,10,2,p.floor[0]);r(x-3,y-10,6,1,p.metal);
    if(broken){
      r(x-1,y-6,2,7,p.seam);r(x+1,y,4,2,p.dark);r(x+4,y+2,2,3,p.dark);
      skull(x-2,y-2);
    } else {
      r(x,y-7,1,10,p.metal);r(x-3,y-6,7,1,p.metal);
      r(x-2,y+1,5,1,p.stone);
    }
  }
  function pilaster(x:number,y:number) {
    octagon(x+2,y+5,7,4,p.dark);
    r(x-4,y-15,8,18,p.stone);r(x-3,y-15,2,18,p.light);r(x+1,y-15,2,18,p.seam);
    block(x-6,y-17,12,4,p.floor[3],p.light);
    block(x-6,y+1,12,4,p.stone,p.light);
  }
  function cloth(x:number,y:number,len:number) {
    r(x-6,y,13,2,p.dark);r(x-5,y-1,11,1,p.metal);
    for(let j=0;j<len;j++){
      const cut=Math.max(0,px((j-(len-6))*.68));
      r(x-4+cut,y+j,9-2*cut,1,p.dark);
      r(x-3+cut,y+j,7-2*cut,1,p.stone);
      r(x-2,y+j,1,1,p.metal);
    }
    r(x-2,y+6,5,1,p.lit);r(x,y+4,1,5,p.lit);
  }
  function bones(x:number,y:number) {
    octagon(x+1,y+2,7,3,p.dark);
    r(x-4,y+2,8,1,p.light);r(x-2,y+3,8,1,p.stone);
    r(x+4,y-1,2,1,p.light);skull(x-2,y);
  }

  const ay=crown+2;
  for(const s of [-1,1]){
    sconce(c+s*42,crown-11,s*-1);
    const outer=left+Math.round((right-left)*(s<0?.075:.925));
    const deep=crown+Math.floor((playEnd-crown)*(.48+s*.06));
    const shelf=crown+Math.floor((playEnd-crown)*.78);
    // Stagger foreground details, restricting strongest highlights to the upper corners.
    if(scene===0){
      sarcophagus(outer,deep,false);bones(outer,shelf);
    }else if(scene===1){
      cloth(c+s*19,crown-22,14);pilaster(outer,deep);sconce(outer,deep-16,-s);
    }else if(scene===2){
      cloth(c+s*19,crown-24,18);sarcophagus(outer,deep,true);
      r(outer-4,shelf-1,9,4,p.dark);r(outer-3,shelf-2,7,2,p.stone);skull(outer,shelf-2);
    }else if(scene===3){
      sarcophagus(outer,deep,true);bones(outer,shelf);bones(c+s*34,ay+6);
    }else{
      cloth(c+s*16,crown-24,20);pilaster(outer,deep);sarcophagus(outer,shelf,true);
    }
    for(let i=0;i<5;i++){
      const x=outer+(i%2===0?2:-2)+(s<0?-1:1)*Math.floor(random()*5);
      const y=crown+21+Math.floor(random()*(playEnd-crown-16));
      r(x,y,4,2,p.floor[0]);r(x,y,3,1,p.stone);
    }
  }

  // Signature set pieces live against the far wall, below the HUD but above combat actors.
  if(scene===0){
    for(let j=0;j<4;j++)block(c-18-j*2,ay+3*j,36+j*4,4,p.stone,p.light);
    r(c-15,crown-4,30,3,p.metal);
  } else if (scene===1) {
    for(let i=-1;i<=1;i++){
      const x=c+i*8;
      block(x-3,ay+5,6,4,p.stone,p.light);
      r(x,ay+1,1,4,p.flame);r(x,ay+2,1,1,p.core);
    }
  } else if(scene===2) {
    octagon(c,ay+7,15,5,p.dark);
    block(c-11,ay+1,22,6,p.stone,p.light);
    block(c-6,ay-4,12,6,p.floor[3],p.light);
    for(let n=0;n<6;n++)r(c-n/2,ay-12+n,1+n,1,n<2?p.flame:p.lit);
    r(c,ay-11,1,4,p.core);
  } else if(scene===3){
    for(const s of [-1,1]){
      skull(c+s*8,ay-2,true);skull(c+s*15,ay-2);
      block(c+s*12-7,ay+1,14,4,p.stone,p.light);
    }
    cast(c,ay+3,0);
    octagon(c+1,ay+8,12,4,p.dark);
    block(c-3,ay+2,7,6,p.stone,p.light);
    block(c-10,ay-1,21,4,p.metal,p.lit);
    r(c-6,ay-3,13,2,p.lit);
    r(c-4,ay-6,3,4,p.flame);r(c+2,ay-7,2,6,p.flame);
    r(c,ay-9,1,7,p.flame);r(c-1,ay-5,3,3,p.core);
  } else {
    // Empty Bone Lord's throne: crested back, two skull finials, obsidian steps.
    octagon(c,ay+10,22,6,p.dark);
    for(let j=0;j<4;j++)block(c-13-j*2,ay+2+j*3,26+j*4,4,p.stone,p.light);
    r(c-9,ay-15,19,18,p.dark);r(c-7,ay-16,15,15,p.stone);
    r(c-5,ay-15,11,13,p.floor[0]);r(c-6,ay-17,13,2,p.light);
    r(c-3,ay-21,7,5,p.stone);r(c-1,ay-22,3,2,p.metal);
    r(c,ay-19,1,8,p.lit);r(c-3,ay-15,7,1,p.metal);
    block(c-10,ay-4,21,5,p.floor[3],p.light);
    skull(c-9,ay-7,true);skull(c+9,ay-7,true);
  }

  // Dark aisle edges bound the arena while the center retains a stable midtone.
  for(let i=0;i<4;i++){
    g.globalAlpha=.11;
    r(left+i,crown+4,1,bottom-crown-4,p.dark);
    r(right-i-1,crown+4,1,bottom-crown-4,p.dark);
  }
  g.globalAlpha=1;
  return panel;
}

/** Draw room dressing, not collision or temporary encounters. */
export function drawCryptPixel(ctx: Ctx, width: number, height: number, bounds: Bounds, boss=false, room=0) {
  if(width<=0 || height<=0) return;
  const w=Math.max(1,px(width/UNIT)), h=Math.max(1,px(height/UNIT));
  const b={x:bounds.x/UNIT,y:bounds.y/UNIT,w:bounds.w/UNIT,h:bounds.h/UNIT};
  const scene=boss?4:Math.abs(Math.trunc(room)||0)%4;
  const key=[w,h,b.x,b.y,b.w,b.h,scene].join('/');
  let layer=layers.get(key);
  if(!layer){
    layer=bake(w,h,b,scene);
    if(!layer)return;
    if(layers.size>=6)layers.delete(layers.keys().next().value!);
    layers.set(key,layer);
  }
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(layer,0,0,width,height);
  ctx.restore();
}
