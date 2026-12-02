// @ts-nocheck
// Spine visuals: atlas/skeleton building, actors, drawing, portraits. Nothing touches the DOM until init().
import * as spine from '@esotericsoftware/spine-canvas';
import { buildHumanoid, buildBoss, buildAtlas, CLASSES } from './rig';
import { mk, P, OUT } from './paint';
const rnd = (a, b) => a + Math.random() * (b - a);

let HD = null, BD = null, HSD = null, BSD = null, ATL = null, hum = null, boss = null;
const renderers = new WeakMap();
const TIP = { sword: 100, staff: 132, wand: 118, bow: 6, dagger: 50, pick: 80, totem: 140, hammer: 110, greatsword: 134, scepter: 112, icestaff: 130, stonemace: 104, springstaff: 122 };

function init() {
  if (HD) return true;
  hum = buildHumanoid(); boss = buildBoss();
  ATL = buildAtlas({ ...hum.parts, ...boss.parts });
  const atlas = new spine.TextureAtlas(ATL.txt);
  for (const p of atlas.pages) p.setTexture(new spine.CanvasTexture(ATL.page));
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
function hero(cls, armorTier = 0, weaponTier = 0, sc = 0.36, vr = null) {
  init(); const sk = new spine.Skeleton(HD); sk.setSkin(skinFor(cls, armorTier, weaponTier, vr)); sk.setupPose();
  const v = vis(sk, new spine.AnimationState(HSD), sc, 236, 'hum', cls); v.vr = vr; v.st.setAnimation(0, 'idle', true).trackTime = Math.random(); return v;
}
function enemy(cls, sc) {
  init();
  if (cls === 'boss' || cls === 'mini' || cls === 'wolf') { const sk = new spine.Skeleton(BD); sk.setSkin(cls === 'wolf' ? 'wolf' : 'boss'); sk.setupPose(); return vis(sk, new spine.AnimationState(BSD), sc, cls === 'wolf' ? 220 : 330, 'boss', cls); }
  const sk = new spine.Skeleton(HD); sk.setSkin(skinFor(cls, 0, 0)); sk.setupPose();
  return vis(sk, new spine.AnimationState(HSD), sc, cls === 'sham' ? 270 : 236, 'hum', cls);
}
function has(v, name) { return !!(v.kind === 'boss' ? BD : HD).findAnimation(name); }
function setBase(v, name) {
  if (v.base === name || !has(v, name)) return;
  v.base = name; v.st.setAnimation(0, name, name !== 'death');
}
function act(v, name) {
  if (v.base === 'death' || !has(v, name)) return;
  v.st.setAnimation(1, name, false); v.st.addEmptyAnimation(1, 0.15, 0);
}
function die(v) { v.st.clearTrack(1); v.st.clearTrack(2); v.base = ''; setBase(v, 'death'); }
function revive(v) { v.st.clearTracks(); v.sk.setupPose(); v.base = ''; setBase(v, 'idle'); }
function tick(v, dt) {
  if (v.kind === 'hum' && v.base !== 'death' && v.base !== 'stun') { v.blink -= dt; if (v.blink <= 0) { v.blink = 2 + Math.random() * 3; v.st.setAnimation(2, 'blink', false); v.st.addEmptyAnimation(2, 0, 0.12); } }
  v.st.update(dt); v.st.apply(v.sk);
}
function pose(v, x, y, face) { const sk = v.sk; sk.scaleX = face * v.sc; sk.scaleY = -v.sc; sk.x = x; sk.y = y; sk.updateWorldTransform(spine.Physics.update); }
function draw(ctx, v, x, y, face, flash = 0, alpha = 1) {
  let R = renderers.get(ctx); if (!R) { R = new spine.SkeletonRenderer(ctx); renderers.set(ctx, R); }
  pose(v, x, y, face); v.sk.color.a = alpha; R.draw(v.sk);
  if (flash > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; v.sk.color.a = Math.min(1, flash) * 0.6 * alpha; R.draw(v.sk); ctx.restore(); }
  v.sk.color.a = 1;
}
function boneAt(v, bone, lx = 0, ly = 0) { const b = v.sk.findBone(bone).appliedPose; return { x: b.a * lx + b.b * ly + b.worldX, y: b.c * lx + b.d * ly + b.worldY }; }
function tip(v) {
  if (v.kind === 'boss') return boneAt(v, 'horn', 30, 70);
  const def0 = CLASSES[v.cls], def = v.vr && def0.variants && def0.variants[v.vr] ? def0.variants[v.vr] : def0, d = TIP[def.weapon[0]] || 60, t = def.weapon[1] * Math.PI / 180;
  return boneAt(v, 'weapon', -d * Math.cos(t), -d * Math.sin(t));
}
function breakPart(v, part) { if (v.cls !== 'boss') return; if (part === 'horn') v.sk.setAttachment('horn', 'horn_b'); if (part === 'back') v.sk.setAttachment('crystals', 'crystals_b'); }
// static portrait (head + chest) as a data URL, cached
const pcache = {};
function portrait(cls, a, w, size = 96, vr = null) {
  init(); const key = `${cls}-${a}-${w}-${size}-${vr}`; if (pcache[key]) return pcache[key];
  const v = hero(cls, a, w, 1, vr); v.st.setAnimation(0, 'idle', true); v.st.update(0); v.st.apply(v.sk);
  const c = document.createElement('canvas'); c.width = c.height = size * 2; const g = c.getContext('2d');
  const s = size * 2 / 175; v.sc = s; draw(g, v, size - 4 * s, size * 2 + 38 * s, 1);
  return (pcache[key] = c.toDataURL('image/png'));
}
function floor(W, H, BF, k) {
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

function exportData() { init(); return { hum: hum.json, boss: boss.json, parts: { ...hum.parts, ...boss.parts }, atlasTxt: ATL.txt, atlasPage: ATL.page }; }

export { init, hero, enemy, setBase, act, die, revive, tick, draw, tip, boneAt, breakPart, portrait, exportData, floor };
