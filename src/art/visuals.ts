// @ts-nocheck
// Spine visuals: atlas/skeleton building, actors, drawing, portraits. Nothing touches the DOM until init().
import * as spine from '@esotericsoftware/spine-canvas';
import { hasPx, pxHero, pxSetBase, pxAct, pxDie, pxRevive, pxTick, pxDraw, pxTip, pxPortrait, preload as pxPreload, setUnit as pxUnit } from './pixel';
import { buildHumanoid, buildBoss, buildAtlas, CLASSES } from './rig';
import { hasSp, spHero, spSetBase, spAct, spDie, spRevive, spTick, spDraw, spTip, spQueue, spFlush, skeletalOn, setSkeletal } from './spine-pilot';
import { SIDE_SETS } from './px/side';
import { mk, P, OUT } from './paint';
import { itemIcon } from './icons';
const rnd = (a, b) => a + Math.random() * (b - a);

let HD = null, BD = null, HSD = null, BSD = null, ATL = null, hum = null, boss = null;
const renderers = new WeakMap();
const TIP = { trident: 172, gtrident: 172, coral: 120, pearlstaff: 124, hook: 66, club: 112, rustsword: 90, skullstaff: 124, sickle: 84, cleaver: 90, axe: 120, runeblade: 166, sword: 100, staff: 132, wand: 118, bow: 6, dagger: 50, pick: 80, totem: 140, hammer: 110, greatsword: 134, scepter: 112, icestaff: 130, stonemace: 104, springstaff: 122 };

let battlePage = null;
let battleDrawing = false;
function dungeonTexture(page) {
  const texture=new spine.CanvasTexture(page);
  texture.getImage=()=>battleDrawing && battlePage ? battlePage : page;
  return texture;
}

// Cache the ink and reflected light per attachment. Animation then uses the
// normal Spine draw pass, even on devices with software canvas compositing.
function prepareBattlePage() {
  const page = ATL.page;
  const [canvas, ink] = mk(page.width, page.height);
  const [mask, brush] = mk(1,1);
  const parts = {...hum.parts,...boss.parts};
  for (const [name, [x,y]] of Object.entries(ATL.pos)) {
    const {width:w,height:h}=parts[name].cv;
    if(mask.width<w)mask.width=w;
    if(mask.height<h)mask.height=h;
    brush.clearRect(0,0,w,h);
    brush.drawImage(page,x,y,w,h,0,0,w,h);
    brush.globalCompositeOperation='source-in';
    brush.fillStyle='#201c24';brush.fillRect(0,0,w,h);
    ink.save();ink.beginPath();ink.rect(x,y,w,h);ink.clip();
    for(const [dx,dy] of [[-2,0],[2,0],[0,2]])ink.drawImage(mask,0,0,w,h,x+dx,y+dy,w,h);
    brush.fillStyle='#a8aba0';brush.fillRect(0,0,w,h);
    ink.drawImage(mask,0,0,w,h,x,y-2,w,h);
    brush.globalCompositeOperation='source-over';ink.restore();
  }
  ink.drawImage(page,0,0);
  battlePage=canvas;
}
function init() {pxPreload();return true;}
function initLegacy() {
  if (HD) return true;
  hum = buildHumanoid(); boss = buildBoss();
  ATL = buildAtlas({ ...hum.parts, ...boss.parts });
  const atlas = new spine.TextureAtlas(ATL.txt);
  for (const p of atlas.pages) p.setTexture(dungeonTexture(ATL.page));
  const loader = new spine.AtlasAttachmentLoader(atlas);
  HD = new spine.SkeletonJson(loader).readSkeletonData(hum.json);
  BD = new spine.SkeletonJson(loader).readSkeletonData(boss.json);
  HSD = new spine.AnimationStateData(HD); HSD.defaultMix = 0.12;
  BSD = new spine.AnimationStateData(BD); BSD.defaultMix = 0.18;
  return true;
}
function skinFor(cls, a, w, vr) {
  const s = new spine.Skin(`${cls}-${a}-${w}-${vr || ''}`); s.addSkin(HD.findSkin('body/' + cls));
  if (CLASSES[cls].noTier) s.addSkin(HD.findSkin('gear/' + cls));
  else { s.addSkin(HD.findSkin(`armor/${cls}/t${a}`)); s.addSkin(HD.findSkin(vr && HD.findSkin(`weapon/${cls}/${vr}/t${w}`) ? `weapon/${cls}/${vr}/t${w}` : `weapon/${cls}/t${w}`)); }
  return s;
}
function vis(sk, st, sc, top, kind, cls) {
  const v = { sk, st, sc, top: top * sc, kind, cls, base: '', face: 1, spd: 0, px: null, py: null, blink: 1 + Math.random() * 3 };
  setBase(v, 'idle');
  return v;
}
// The skeletal pilot keeps the pixel sprite's on-screen height.
const pxHeight = (key, sc) => SIDE_SETS[key] ? SIDE_SETS[key].height * SIDE_SETS[key].scale * (sc / 0.36) : 80;
function hero(cls, armorTier = 0, weaponTier = 0, sc = 0.36, vr = null) {
  if (hasSp(cls)) return spHero(cls, pxHeight(cls, sc));
  if (hasPx(cls)) return pxHero(cls, sc);
  if (!globalThis.__ZTEST) return pxHero('tank',sc);
  return spineHero(cls, armorTier, weaponTier, sc, vr);
}
function spineHero(cls, armorTier = 0, weaponTier = 0, sc = 0.36, vr = null) {
  initLegacy(); const sk = new spine.Skeleton(HD); sk.setSkin(skinFor(cls, armorTier, weaponTier, vr)); sk.setupPose();
  const v = vis(sk, new spine.AnimationState(HSD), sc, 236, 'hum', cls); v.vr = vr; v.st.setAnimation(0, 'idle', true).trackTime = Math.random(); return v;
}
const TOPS = { sham: 270, priest: 262, naga: 266, siren: 246, necro: 258, lord: 272, deep: 248, ghost: 250, exec: 244 };
const NATIVE_ENEMY_SCALE={boss:.46,fore:.48,crys:.17,deep:.32,siren:.33,netter:.31,turtle:.44,priest:.47,naga:.60,
  skel:.32,necro:.34,ghost:.31,ghoul:.44,exec:.48,lord:.60,goblin:.28,wolf:.15};
function enemy(cls, sc, source = null, zone = null) {
  const key=(zone==='temple'||zone==='crypt'?zone:'mine')+'-'+source;
  const atlas=source&&(hasPx(key)?key:hasPx('shared-'+source)?'shared-'+source:null);
  if(atlas&&hasSp(atlas)){const base=NATIVE_ENEMY_SCALE[source];return spHero(atlas,pxHeight(atlas,base?.36*(sc/base):sc*.36/(source==='caster'?.34:.32)))}
  if(atlas){
    const base=NATIVE_ENEMY_SCALE[source];
    if(base)return pxHero(atlas,.36*(sc/base));
    return pxHero(atlas,source==='big'?Math.min(.46,sc):sc*.36/(source==='caster'?.34:.32));
  }
  if (!globalThis.__ZTEST) return pxHero(cls==='wolf'?'shared-wolf':'mine-brute',sc);
  initLegacy();
  if (cls === 'boss' || cls === 'mini' || cls === 'wolf') { const sk = new spine.Skeleton(BD); sk.setSkin(cls === 'wolf' ? 'wolf' : 'boss'); sk.setupPose(); return vis(sk, new spine.AnimationState(BSD), sc, cls === 'wolf' ? 220 : 330, 'boss', cls); }
  const sk = new spine.Skeleton(HD); sk.setSkin(skinFor(cls, 0, 0)); sk.setupPose();
  return vis(sk, new spine.AnimationState(HSD), sc, TOPS[cls] || 236, 'hum', cls);
}
function has(v, name) { return !!(v.kind === 'boss' ? BD : HD).findAnimation(name); }
function setBase(v, name) {
  if (v.isSp) return spSetBase(v, name);
  if (v.isPx) return pxSetBase(v, name);
  if (v.base === name || !has(v, name)) return;
  v.base = name; v.st.setAnimation(0, name, name !== 'death');
}
function act(v, name, face = null) {
  if (v.isSp) return spAct(v, name, face);
  if (v.isPx) return pxAct(v, name, face);
  if (v.base === 'death' || !has(v, name)) return;
  v.st.setAnimation(1, name, false); v.st.addEmptyAnimation(1, 0.15, 0);
}
function die(v) { if (v.isSp) return spDie(v); if (v.isPx) return pxDie(v); v.st.clearTrack(1); v.st.clearTrack(2); v.base = ''; setBase(v, 'death'); }
function revive(v) { if (v.isSp) return spRevive(v); if (v.isPx) return pxRevive(v); v.st.clearTracks(); v.sk.setupPose(); v.base = ''; setBase(v, 'idle'); }
function tick(v, dt) {
  if (v.isSp) return spTick(v, dt);
  if (v.isPx) return pxTick(v, dt);
  if (v.kind === 'hum' && v.base !== 'death' && v.base !== 'stun') { v.blink -= dt; if (v.blink <= 0) { v.blink = 2 + Math.random() * 3; v.st.setAnimation(2, 'blink', false); v.st.addEmptyAnimation(2, 0, 0.12); } }
  v.st.update(dt); if(!(v.poseHoldUntil>performance.now()))v.st.apply(v.sk);
}
function pose(v, x, y, face) { const sk = v.sk; sk.scaleX = face * v.sc; sk.scaleY = -v.sc; sk.x = x; sk.y = y; sk.updateWorldTransform(spine.Physics.update); }
function draw(ctx, v, x, y, face, flash = 0, alpha = 1) {
  if (v.isSp) return spDraw(ctx, v, x, y, face, flash, alpha);
  if (v.isPx) return pxDraw(ctx, v, x, y, face, flash, alpha);
  let R = renderers.get(ctx); if (!R) { R = new spine.SkeletonRenderer(ctx); renderers.set(ctx, R); }
  pose(v, x, y, face); v.sk.color.a = alpha; R.draw(v.sk);
  if (flash > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; v.sk.color.a = Math.min(1, flash) * 0.6 * alpha; R.draw(v.sk); ctx.restore(); }
  v.sk.color.a = 1;
}
// Keep the Spine poses, but ink the final low-resolution silhouette, not the
// individual vector edges. Read only the active bounds of the small scratch layer.
let minesActorLayer=null;
const extentOffset = new spine.Vector2(), extentSize = new spine.Vector2(), extentVerts = [];
const inkChannel = Uint8ClampedArray.from({ length: 256 }, (_, i) =>
  Math.max(0, Math.min(255, Math.round((i * 1.17 - 16) / 15) * 15)));
function drawMinesActor(ctx,v,x,y,face,flash,alpha){
  if(!minesActorLayer){
    const c=document.createElement('canvas');c.width=228;c.height=166;
    const brush=c.getContext('2d',{willReadFrequently:true});
    minesActorLayer=[c,brush,new spine.SkeletonRenderer(brush)];
  }
  const [canvas,brush,renderer]=minesActorLayer, step=3;
  const anchorX=Math.round(x/step)*step,anchorY=Math.round(y/step)*step;
  const left=anchorX-canvas.width*step/2,top=anchorY-117*step;
  pose(v,x,y,face);
  v.sk.getBounds(extentOffset,extentSize,extentVerts);
  const sx=Math.max(0,Math.floor((extentOffset.x-left)/step)-2);
  const sy=Math.max(0,Math.floor((extentOffset.y-top)/step)-2);
  const sw=Math.min(canvas.width,Math.ceil((extentOffset.x+extentSize.x-left)/step)+2)-sx;
  const sh=Math.min(canvas.height,Math.ceil((extentOffset.y+extentSize.y-top)/step)+2)-sy;
  if(!(sw>0&&sh>0))return;
  brush.setTransform(1,0,0,1,0,0);brush.clearRect(sx,sy,sw,sh);
  brush.setTransform(1/step,0,0,1/step,-left/step,-top/step);
  brush.imageSmoothingEnabled=false;
  renderer.draw(v.sk);
  const pixels=brush.getImageData(sx,sy,sw,sh), d=pixels.data;
  const hit=Math.min(.33,flash*.29);
  for(let i=0;i<d.length;i+=4){
    if(d[i+3]<151){d[i+3]=0;continue}
    d[i+3]=255;
    const r=inkChannel[d[i]],g=inkChannel[d[i+1]],b=inkChannel[d[i+2]];
    d[i]=r+(249-r)*hit;d[i+1]=g+(243-g)*hit;d[i+2]=b+(230-b)*hit;
  }
  brush.putImageData(pixels,sx,sy);
  const m=ctx.getTransform(),px=Math.max(1,Math.round(m.a*step));
  // Map the cropped buffer about the actor's foot. Every source pixel gets
  // an equal number of backing pixels, including at Windows fractional DPI.
  const dx=Math.round(anchorX*m.a+m.e)+(sx-canvas.width/2)*px;
  const dy=Math.round(anchorY*m.d+m.f)+(sy-117)*px;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  ctx.imageSmoothingEnabled=false;ctx.globalAlpha*=alpha;
  ctx.drawImage(canvas,sx,sy,sw,sh,dx,dy,sw*px,sh*px);
  ctx.restore();
}
let contactShadow=null;
function drawBattle(ctx,v,x,y,face,flash=0,alpha=1,minesPixel=false) {
  if(!v.isPx&&!battlePage)prepareBattlePage();
  if(!contactShadow){
    const [canvas,brush]=mk(80,24);
    brush.scale(1,.3);const shade=brush.createRadialGradient(40,40,0,40,40,40);
    shade.addColorStop(0,'rgba(8,7,12,.54)');shade.addColorStop(1,'rgba(8,7,12,0)');
    brush.fillStyle=shade;brush.fillRect(0,0,80,80);contactShadow=canvas;
  }
  const radius=Math.max(12,v.top*.29);
  if(minesPixel){ // A stepped contact shadow, not a resampled glow behind sharp sprites.
    const m=ctx.getTransform(), px=Math.max(1,Math.round(m.a*2.4));
    const dx=Math.round((x*m.a+m.e)/px)*px,dy=Math.round((y*m.d+m.f)/px)*px;
    const r=Math.max(2,Math.round(radius*m.a/px));
    ctx.save();ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle='rgba(9,12,16,.20)';ctx.fillRect(dx-r*px,dy-px,2*r*px,3*px);
    ctx.fillStyle='rgba(8,10,14,.32)';ctx.fillRect(dx-(r-1)*px,dy,(r-1)*2*px,px);ctx.restore();
  }else ctx.drawImage(contactShadow,x-radius,y-radius*.3,radius*2,radius*.6);
  if(v.isSp){spQueue(v,x,y,face,flash,alpha);return}
  battleDrawing=true;
  try { if(minesPixel&&!v.isPx)drawMinesActor(ctx,v,x,y,face,flash,alpha); else draw(ctx,v,x,y,face,flash,alpha); } finally {battleDrawing=false}
}
function boneAt(v, bone, lx = 0, ly = 0) { const b = v.sk.findBone(bone).appliedPose; return { x: b.a * lx + b.b * ly + b.worldX, y: b.c * lx + b.d * ly + b.worldY }; }
function tip(v) {
  if (v.isSp) return spTip(v);
  if (v.isPx) return pxTip(v);
  if (v.kind === 'boss') return boneAt(v, 'horn', 30, 70);
  const def0 = CLASSES[v.cls], def = v.vr && def0.variants && def0.variants[v.vr] ? def0.variants[v.vr] : def0, d = TIP[def.weapon[0]] || 60, t = def.weapon[1] * Math.PI / 180;
  return boneAt(v, 'weapon', -d * Math.cos(t), -d * Math.sin(t));
}
function breakPart(v, part) { if (v.isPx) return; if (v.cls !== 'boss') return; if (part === 'horn') v.sk.setAttachment('horn', 'horn_b'); if (part === 'back') v.sk.setAttachment('crystals', 'crystals_b'); }
// static portrait (head + chest) as a data URL, cached
function portrait(cls, a, w, size = 96, vr = null) {
  if (hasPx(cls)) { const p = pxPortrait(cls, size); if (p) return p; }
  // Asset decoding may take a frame. Use a genuine PixelLab crest while the
  // portrait is loading; never rasterize a stand-in character for gameplay.
  return itemIcon('weapon',cls);
}

// shared floor helpers
function bricks(x, BF, fy, wallH, col, sh = 0.3) {
  for (let r = 0; r < 4; r++) for (let i = -1; i < 12; i++) {
    const bx = BF.x + i * 50 + (r % 2) * 25, by = fy + r * 23, v = 1 - sh / 2 + Math.random() * sh;
    x.fillStyle = `rgba(${Math.round(col[0] * v)},${Math.round(col[1] * v)},${Math.round(col[2] * v)},1)`; P.rr(x, bx + 2, by + 2, 46, 19, 5); x.fill();
    x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(bx + 5, by + 3, 38, 3);
  }
}
function flags(x, BF, y0, fh, col, spread = 10) {
  const GW = 92, GH = 66;
  for (let r = 0; r * GH < fh + GH; r++) for (let i = -1; i < 7; i++) {
    const cxp = BF.x + i * GW + (r % 2) * GW * 0.45 + rnd(-10, 10), cyp = y0 + r * GH + rnd(-8, 8), v = Math.random();
    const pts = []; for (let q = 0; q < 7; q++) { const a = q / 7 * 6.283 + rnd(-0.2, 0.2); pts.push([cxp + GW / 2 + Math.cos(a) * GW * rnd(0.36, 0.46), cyp + GH / 2 + Math.sin(a) * GH * rnd(0.34, 0.44)]); }
    P.blob(x, pts, 0.6); x.fillStyle = `rgb(${col[0] + v * spread},${col[1] + v * spread * 0.8},${col[2] + v * spread})`; x.fill();
    x.save(); P.blob(x, pts, 0.6); x.clip(); x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(cxp, cyp, GW, 8); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(cxp, cyp + GH * 0.72, GW, GH); x.restore();
  }
}
function lightAt(x, X, Y, r, rgb, a) { const gl = x.createRadialGradient(X, Y, 0, X, Y, r); gl.addColorStop(0, `rgba(${rgb},${a})`); gl.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = gl; x.fillRect(X - r, Y - r, r * 2, r * 2); }
function finishFloor(x, W, BF, fy, fh, wallH, edge) {
  const ws = x.createLinearGradient(0, fy + wallH, 0, fy + wallH + 40); ws.addColorStop(0, 'rgba(8,5,16,.55)'); ws.addColorStop(1, 'rgba(8,5,16,0)'); x.fillStyle = ws; x.fillRect(0, fy + wallH, W, 40);
  const vg = x.createRadialGradient(W / 2, fy + fh * 0.55, fh * 0.3, W / 2, fy + fh * 0.55, fh * 0.85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,3,12,.55)'); x.fillStyle = vg; x.fillRect(0, fy, W, fh);
  x.restore();
  x.lineWidth = 2; x.strokeStyle = edge; P.rr(x, BF.x, fy, BF.w, fh, 18); x.stroke();
}
function floorTemple(W, H, BF, k) {
  const [c, x] = mk(W * k, H * k); x.scale(k, k);
  x.fillStyle = '#0b1420'; x.fillRect(0, 0, W, H);
  const fy = BF.y, fh = BF.h, wallH = 92;
  x.save(); P.rr(x, BF.x, fy, BF.w, fh, 18); x.clip();
  const g = x.createLinearGradient(0, fy, 0, fy + wallH); g.addColorStop(0, '#132c42'); g.addColorStop(1, '#1d4058'); x.fillStyle = g; x.fillRect(0, fy, W, wallH);
  bricks(x, BF, fy, wallH, [52, 98, 120]);
  // carved wave frieze
  x.fillStyle = '#1a3a50'; x.fillRect(BF.x, fy + wallH - 22, BF.w, 16);
  x.strokeStyle = '#c9a75a'; x.lineWidth = 2.5; x.beginPath(); for (let px = BF.x; px < BF.x + BF.w; px += 24) { x.moveTo(px, fy + wallH - 10); x.quadraticCurveTo(px + 6, fy + wallH - 22, px + 12, fy + wallH - 14); x.quadraticCurveTo(px + 16, fy + wallH - 10, px + 12, fy + wallH - 8); } x.stroke();
  // water stains + hanging kelp
  for (let i = 0; i < 9; i++) { const sx = rnd(BF.x + 10, BF.x + BF.w - 10); x.fillStyle = 'rgba(120,200,220,.08)'; x.fillRect(sx, fy, rnd(3, 7), rnd(30, 80)); }
  for (const kx of [BF.x + 96, BF.x + 230, BF.x + 330, BF.x + BF.w - 90]) for (let j = 0; j < 3; j++) { const ox = kx + j * 7, L = rnd(30, 70); x.beginPath(); x.moveTo(ox, fy); x.quadraticCurveTo(ox + rnd(-10, 10), fy + L * 0.5, ox + rnd(-6, 6), fy + L); x.lineWidth = 5; x.strokeStyle = OUT; x.stroke(); x.lineWidth = 3; x.strokeStyle = j % 2 ? '#4f9f6a' : '#3f8a5a'; x.stroke(); }
  // ground
  x.fillStyle = '#1c3442'; x.fillRect(0, fy + wallH, W, fh);
  flags(x, BF, fy + wallH, fh, [40, 70, 84], 12);
  // shallow water pools
  for (let i = 0; i < 6; i++) { const px = rnd(BF.x + 60, BF.x + BF.w - 60), py = rnd(fy + wallH + 60, fy + fh - 40), rx = rnd(34, 70), ry = rx * 0.38;
    x.fillStyle = 'rgba(90,170,210,.22)'; P.ell(x, px, py, rx, ry); x.fill(); x.strokeStyle = 'rgba(190,240,255,.28)'; x.lineWidth = 2; x.stroke();
    x.strokeStyle = 'rgba(220,250,255,.35)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(px - rx * 0.2, py - ry * 0.2, rx * 0.35, ry * 0.3, 0, 3.6, 5.4); x.stroke(); }
  // water channel on the left (replaces the mine rails)
  const rx0 = BF.x + 32, rw = 52;
  x.fillStyle = '#122a3a'; x.fillRect(rx0 - 4, fy + wallH - 6, rw + 8, fh);
  const wg = x.createLinearGradient(rx0, 0, rx0 + rw, 0); wg.addColorStop(0, '#1f5a7a'); wg.addColorStop(0.5, '#2f7fa0'); wg.addColorStop(1, '#1f5a7a'); x.fillStyle = wg; x.fillRect(rx0, fy + wallH - 6, rw, fh);
  for (let yy = fy + wallH; yy < fy + fh; yy += 18) { x.strokeStyle = 'rgba(200,245,255,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(rx0 + 8, yy); x.quadraticCurveTo(rx0 + rw / 2, yy - 5, rx0 + rw - 8, yy); x.stroke(); }
  for (const sx of [rx0 - 4, rx0 + rw]) { x.fillStyle = '#6a8a96'; x.fillRect(sx, fy + wallH - 6, 4, fh); }
  // pillars
  for (const bx of [BF.x + 8, BF.x + BF.w / 2 - 12, BF.x + BF.w - 30]) { x.fillStyle = '#5a7f8a'; P.rr(x, bx, fy, 24, wallH + 8, 4); x.fill(); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(bx + 4, fy, 4, wallH); x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(bx + 17, fy, 5, wallH); x.lineWidth = 2; x.strokeStyle = OUT; P.rr(x, bx, fy, 24, wallH + 8, 4); x.stroke();
    x.fillStyle = '#c9a75a'; P.rr(x, bx - 3, fy + wallH, 30, 8, 3); x.fill(); x.stroke(); }
  // coral clusters + shells
  const coral = (cxp, cyp, s, col) => { for (const [dx, h, a] of [[-8, 26, -0.4], [0, 36, 0], [9, 28, 0.35]]) { x.save(); x.translate(cxp + dx * s, cyp); x.rotate(a); P.blob(x, [[-4 * s, 0], [-4 * s, -h * s * 0.6], [-12 * s, -h * s * 0.8], [-3 * s, -h * s], [4 * s, -h * s * 0.7], [4 * s, 0]], 0.4); x.fillStyle = col; x.fill(); x.lineWidth = 2.5; x.strokeStyle = OUT; x.stroke(); x.restore(); } lightAt(x, cxp, cyp - 16 * s, 56 * s, '255,150,140', 0.16); };
  coral(BF.x + BF.w - 50, fy + wallH + 14, 1.1, '#ff8a7a'); coral(BF.x + 120, fy + wallH + 10, 0.9, '#ffb36b'); coral(BF.x + BF.w - 34, fy + fh * 0.66, 0.8, '#ff7aa8'); coral(BF.x + 110, fy + fh - 26, 0.8, '#ff8a7a');
  for (let i = 0; i < 10; i++) { const px = rnd(BF.x + 100, BF.x + BF.w - 20), py = rnd(fy + wallH + 20, fy + fh - 12); x.fillStyle = i % 3 ? '#e6dcc4' : '#ffb3c1'; x.save(); x.translate(px, py); x.beginPath(); for (let q = 0; q <= 6; q++) { const a = Math.PI + q * Math.PI / 6, r = q % 2 ? 3 : 4.5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.lineWidth = 1.2; x.strokeStyle = OUT; x.stroke(); x.restore(); }
  // caustic light from above
  x.save(); x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) { const px = rnd(BF.x, BF.x + BF.w), py = rnd(fy + wallH, fy + fh); x.strokeStyle = 'rgba(140,220,255,.06)'; x.lineWidth = rnd(2, 4); x.beginPath(); x.ellipse(px, py, rnd(14, 30), rnd(6, 12), rnd(0, 3), 0, rnd(2, 5)); x.stroke(); }
  for (const tx of [BF.x + 170, BF.x + BF.w - 170]) { const sg = x.createLinearGradient(tx, fy, tx + 60, fy + fh); sg.addColorStop(0, 'rgba(150,220,255,.14)'); sg.addColorStop(1, 'rgba(150,220,255,0)'); x.fillStyle = sg; x.beginPath(); x.moveTo(tx - 30, fy); x.lineTo(tx + 30, fy); x.lineTo(tx + 140, fy + fh); x.lineTo(tx + 20, fy + fh); x.closePath(); x.fill(); }
  x.restore();
  finishFloor(x, W, BF, fy, fh, wallH, '#2f5870');
  return c;
}
function floorCrypt(W, H, BF, k) {
  const [c, x] = mk(W * k, H * k); x.scale(k, k);
  x.fillStyle = '#0c0a12'; x.fillRect(0, 0, W, H);
  const fy = BF.y, fh = BF.h, wallH = 92;
  x.save(); P.rr(x, BF.x, fy, BF.w, fh, 18); x.clip();
  const g = x.createLinearGradient(0, fy, 0, fy + wallH); g.addColorStop(0, '#1e1a26'); g.addColorStop(1, '#2c2638'); x.fillStyle = g; x.fillRect(0, fy, W, wallH);
  bricks(x, BF, fy, wallH, [62, 56, 74], 0.4);
  // burial niches with skulls
  for (const nx of [BF.x + 70, BF.x + 150, BF.x + BF.w - 150, BF.x + BF.w - 70]) {
    x.fillStyle = '#100c16'; P.rr(x, nx - 20, fy + 22, 40, 34, 14); x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#4a4258'; x.stroke();
    x.fillStyle = '#d8cfb8'; P.ell(x, nx, fy + 44, 9, 8); x.fill(); x.fillStyle = '#100c16'; P.ell(x, nx - 3.5, fy + 43, 2.4, 2.8); x.fill(); P.ell(x, nx + 3.5, fy + 43, 2.4, 2.8); x.fill(); x.fillRect(nx - 4, fy + 50, 8, 2);
  }
  // ground
  x.fillStyle = '#1a1622'; x.fillRect(0, fy + wallH, W, fh);
  flags(x, BF, fy + wallH, fh, [40, 35, 50], 10);
  // cracks
  for (let i = 0; i < 14; i++) { let px = rnd(BF.x + 20, BF.x + BF.w - 20), py = rnd(fy + wallH + 20, fy + fh - 20); x.beginPath(); x.moveTo(px, py); for (let q = 0; q < 4; q++) { px += rnd(-16, 16); py += rnd(-10, 10); x.lineTo(px, py); } x.lineWidth = 1.6; x.strokeStyle = 'rgba(8,4,14,.6)'; x.stroke(); }
  // faint ritual circle in the middle
  const rcx = BF.x + BF.w / 2, rcy = fy + wallH + (fh - wallH) * 0.42;
  x.save(); x.globalAlpha = 0.5; x.strokeStyle = '#6b4fb0'; x.lineWidth = 2.5; x.beginPath(); x.ellipse(rcx, rcy, 150, 58, 0, 0, 6.283); x.stroke(); x.beginPath(); x.ellipse(rcx, rcy, 128, 48, 0, 0, 6.283); x.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, px = rcx + Math.cos(a) * 139, py = rcy + Math.sin(a) * 53; x.save(); x.translate(px, py); x.fillStyle = '#8a6fd0'; x.fillRect(-2, -5, 4, 10); x.fillRect(-5, -1, 10, 2); x.restore(); }
  x.restore();
  // scattered bones
  const bone = (px, py, a, L) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = '#cfc6ae'; x.fillRect(-L / 2, -1.6, L, 3.2); for (const s_ of [-1, 1]) { P.ell(x, s_ * L / 2, -2, 2.6, 2.6); x.fill(); P.ell(x, s_ * L / 2, 2, 2.6, 2.6); x.fill(); } x.restore(); };
  for (let i = 0; i < 16; i++) bone(rnd(BF.x + 30, BF.x + BF.w - 30), rnd(fy + wallH + 16, fy + fh - 14), rnd(0, 3.14), rnd(12, 20));
  // sarcophagi along the sides
  const sarc = (cxp, cyp) => { x.fillStyle = 'rgba(0,0,0,.35)'; P.ell(x, cxp, cyp + 34, 30, 9); x.fill();
    x.fillStyle = '#4a4258'; P.rr(x, cxp - 26, cyp - 40, 52, 76, 10); x.fill(); x.lineWidth = 2.5; x.strokeStyle = OUT; x.stroke();
    x.fillStyle = '#5c536c'; P.rr(x, cxp - 20, cyp - 34, 40, 62, 8); x.fill(); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(cxp - 18, cyp - 32, 6, 56);
    x.strokeStyle = '#2a2236'; x.lineWidth = 3; x.beginPath(); x.moveTo(cxp, cyp - 26); x.lineTo(cxp, cyp + 18); x.moveTo(cxp - 10, cyp - 14); x.lineTo(cxp + 10, cyp - 14); x.stroke(); };
  sarc(BF.x + 48, fy + wallH + 70); sarc(BF.x + BF.w - 48, fy + wallH + 70);
  // candles with warm light + green braziers
  const candle = (cxp, cyp, n) => { for (let i = 0; i < n; i++) { const ox = cxp + i * 9 - n * 4, h = 10 + (i % 2) * 6; x.fillStyle = '#e8dcc0'; x.fillRect(ox - 2.5, cyp - h, 5, h); x.lineWidth = 1.2; x.strokeStyle = OUT; x.strokeRect(ox - 2.5, cyp - h, 5, h); x.fillStyle = '#ffd56a'; P.ell(x, ox, cyp - h - 4, 2.2, 4); x.fill(); } lightAt(x, cxp, cyp - 10, 70, '255,190,110', 0.22); };
  candle(BF.x + 100, fy + wallH + 18, 3); candle(BF.x + BF.w - 104, fy + wallH + 18, 3); candle(BF.x + 46, fy + fh - 40, 2); candle(BF.x + BF.w - 50, fy + fh - 46, 3);
  for (const tx of [BF.x + 210, BF.x + BF.w - 210]) { lightAt(x, tx, fy + 44, 120, '120,255,170', 0.18); x.fillStyle = '#3a3448'; P.rr(x, tx - 10, fy + 38, 20, 14, 3); x.fill(); x.lineWidth = 2; x.strokeStyle = OUT; x.stroke(); x.fillStyle = '#9dffb5'; P.ell(x, tx, fy + 32, 6, 9); x.fill(); }
  // green ground mist
  x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) lightAt(x, rnd(BF.x, BF.x + BF.w), rnd(fy + wallH + 40, fy + fh), rnd(50, 90), '90,200,140', 0.05); x.restore();
  finishFloor(x, W, BF, fy, fh, wallH, '#3a3050');
  return c;
}
function floor(W, H, BF, k, theme) {
  if (theme === 'temple') return floorTemple(W, H, BF, k);
  if (theme === 'crypt') return floorCrypt(W, H, BF, k);
  const [c, x] = mk(W * k, H * k); x.scale(k, k);
  x.fillStyle = '#0f0c18'; x.fillRect(0, 0, W, H);
  const fy = BF.y, fh = BF.h, wallH = 92;
  // wall
  x.save(); P.rr(x, BF.x, fy, BF.w, fh, 18); x.clip();
  const g = x.createLinearGradient(0, fy, 0, fy + wallH); g.addColorStop(0, '#2a2140'); g.addColorStop(1, '#3a2f55'); x.fillStyle = g; x.fillRect(0, fy, W, wallH);
  for (let r = 0; r < 4; r++) for (let i = -1; i < 12; i++) {
    const bx = BF.x + i * 50 + (r % 2) * 25, by = fy + r * 23, sh = 0.85 + Math.random() * 0.3;
    x.fillStyle = `rgba(${Math.round(70 * sh)},${Math.round(58 * sh)},${Math.round(100 * sh)},1)`; P.rr(x, bx + 2, by + 2, 46, 19, 5); x.fill();
    x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(bx + 5, by + 3, 38, 3);
  }
  // ground: dark earth + irregular flagstones (low contrast so characters pop)
  x.fillStyle = '#251d31'; x.fillRect(0, fy + wallH, W, fh);
  const GW = 92, GH = 66;
  for (let r = 0; r * GH < fh + GH; r++) for (let i = -1; i < 7; i++) {
    const cxp = BF.x + i * GW + (r % 2) * GW * 0.45 + rnd(-10, 10), cyp = fy + wallH + r * GH + rnd(-8, 8), v = Math.random();
    const pts = []; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + rnd(-0.2, 0.2); pts.push([cxp + GW / 2 + Math.cos(a) * GW * rnd(0.36, 0.46), cyp + GH / 2 + Math.sin(a) * GH * rnd(0.34, 0.44)]); }
    P.blob(x, pts, 0.6); x.fillStyle = `rgb(${50 + v * 10},${41 + v * 8},${64 + v * 10})`; x.fill();
    x.save(); P.blob(x, pts, 0.6); x.clip(); x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(cxp, cyp, GW, 8); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(cxp, cyp + GH * 0.72, GW, GH); x.restore();
  }
  // mine-cart rails along the left
  const rx = BF.x + 58; x.save(); x.translate(rx, 0);
  for (let yy = fy + wallH - 6; yy < fy + fh; yy += 26) { x.fillStyle = '#4a3527'; P.rr(x, -26, yy, 52, 10, 3); x.fill(); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(-26, yy + 7, 52, 3); }
  for (const sx of [-15, 15]) { x.fillStyle = '#8b8fa0'; x.fillRect(sx - 2.5, fy + wallH - 10, 5, fh); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(sx - 2.5, fy + wallH - 10, 1.5, fh); }
  x.restore();
  // wall shadow on floor
  const ws = x.createLinearGradient(0, fy + wallH, 0, fy + wallH + 40); ws.addColorStop(0, 'rgba(8,5,16,.55)'); ws.addColorStop(1, 'rgba(8,5,16,0)'); x.fillStyle = ws; x.fillRect(0, fy + wallH, W, 40);
  for (const bx of [BF.x + 8, BF.x + BF.w / 2 - 9, BF.x + BF.w - 26]) { x.fillStyle = '#5a3f2b'; P.rr(x, bx, fy, 18, wallH + 6, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(bx + 3, fy, 3, wallH); x.lineWidth = 2; x.strokeStyle = OUT; x.stroke(); }
  x.fillStyle = '#5a3f2b'; P.rr(x, BF.x, fy + 6, BF.w, 16, 3); x.fill(); x.lineWidth = 2; x.strokeStyle = OUT; x.stroke(); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(BF.x, fy + 9, BF.w, 3);
  // crystal clusters along the wall + torches
  const cry = (cxp, cyp, s) => {
    for (const [dx, h, a] of [[-10, 30, -0.35], [0, 46, 0], [11, 34, 0.32], [-18, 18, -0.6]]) {
      x.save(); x.translate(cxp + dx * s, cyp); x.rotate(a); const w = 12 * s, hh = h * s;
      P.poly(x, [[-w / 2, 0], [-w * 0.42, -hh * 0.72], [0, -hh], [w * 0.42, -hh * 0.72], [w / 2, 0]], 1.5); x.fillStyle = '#6fe6e6'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = OUT; x.stroke();
      x.fillStyle = '#e0ffff'; x.globalAlpha = 0.8; x.fillRect(-w * 0.25, -hh * 0.7, w * 0.18, hh * 0.6); x.globalAlpha = 1; x.restore();
    }
    const gl = x.createRadialGradient(cxp, cyp - 20 * s, 0, cxp, cyp - 20 * s, 70 * s); gl.addColorStop(0, 'rgba(110,240,240,.35)'); gl.addColorStop(1, 'rgba(110,240,240,0)'); x.fillStyle = gl; x.fillRect(cxp - 80, cyp - 100, 160, 160);
  };
  cry(BF.x + 46, fy + wallH + 8, 1); cry(BF.x + BF.w - 50, fy + wallH + 12, 1.15); cry(BF.x + 30, fy + fh - 30, 0.8); cry(BF.x + BF.w - 30, fy + fh * 0.62, 0.7);
  for (const tx of [BF.x + 160, BF.x + BF.w - 160]) {
    const gl = x.createRadialGradient(tx, fy + 40, 0, tx, fy + 40, 130); gl.addColorStop(0, 'rgba(255,170,80,.28)'); gl.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = gl; x.fillRect(tx - 140, fy - 60, 280, 260);
    x.fillStyle = '#4a3a2a'; P.rr(x, tx - 4, fy + 34, 8, 26, 3); x.fill(); x.lineWidth = 2.5; x.strokeStyle = OUT; x.stroke();
  }
  // pebbles
  for (let i = 0; i < 40; i++) { const px = rnd(BF.x + 10, BF.x + BF.w - 10), py = rnd(fy + wallH + 10, fy + fh - 10); x.fillStyle = 'rgba(20,14,32,.5)'; P.ell(x, px, py + 1.5, rnd(2, 4), rnd(1.5, 2.5)); x.fill(); }
  // vignette
  const vg = x.createRadialGradient(W / 2, fy + fh * 0.55, fh * 0.3, W / 2, fy + fh * 0.55, fh * 0.85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,3,12,.55)'); x.fillStyle = vg; x.fillRect(0, fy, W, fh);
  x.restore();
  x.lineWidth = 2; x.strokeStyle = '#3a3358'; P.rr(x, BF.x, fy, BF.w, fh, 18); x.stroke();
  return c;
}

function exportData() { initLegacy(); return { hum: hum.json, boss: boss.json, parts: { ...hum.parts, ...boss.parts }, atlasTxt: ATL.txt, atlasPage: ATL.page }; }

export { spFlush, skeletalOn, setSkeletal, pxUnit, pxPreload, hasPx, itemIcon, init, hero, enemy, setBase, act, die, revive, tick, draw, drawBattle, tip, boneAt, breakPart, portrait, exportData, floor };
