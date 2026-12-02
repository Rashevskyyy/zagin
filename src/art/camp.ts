// @ts-nocheck
// Camp hub scene: a night clearing with the dungeon gate, forge, notice board, vault, obelisk and tents.
// paintCamp() renders the static layer once per size; drawCampFx() animates fire, portal, smoke and fireflies.
import { mk, P, paint, line, curve, glow, OUT, dark, lite } from './paint';
const rnd = (a, b) => a + Math.random() * (b - a);

const STONE = { f: '#6b6380', s: '#4a4460', h: '#9c94b4' };
const STONE2 = { f: '#57506b', s: '#3c3650', h: '#827a9c' };
const WOOD = { f: '#8a5a36', s: '#5f3c22', h: '#b8845a' };
const DWOOD = { f: '#5f3c22', s: '#3f2614', h: '#8a5a36' };
const ROOF = { f: '#7a3a3a', s: '#552424', h: '#a85a5a' };
const GOLD = { f: '#f2c94c', s: '#b88a2a', h: '#fff0b0' };
const CANVAS_ = { f: '#d9ccb0', s: '#a8987a', h: '#f4ead4' };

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
    seats: [[-118, -4], [120, -2], [-58, -56], [62, -54], [0, -78]].map(([dx, dy]) => ({ x: fire.x + dx * k, y: fire.y + dy * k })),
  };
}
const at = (x, b, k, fn) => { x.save(); x.translate(b.x * (1 - k), b.y * (1 - k)); x.scale(k, k); fn(); x.restore(); };

function tree(x, X, Y, s, c1, c2) {
  for (let i = 0; i < 4; i++) {
    const w = (46 - i * 9) * s, y = Y - i * 26 * s;
    P.poly(x, [[X - w, y], [X, y - 48 * s], [X + w, y]], 4 * s); x.fillStyle = i % 2 ? c1 : c2; x.fill();
  }
  x.fillStyle = '#1a1220'; x.fillRect(X - 4 * s, Y, 8 * s, 14 * s);
}

export function paintCamp(L, k, dunColor) {
  const W = L.W, H = L.H, [c, x] = mk(W * k, H * k); x.scale(k, k);
  // sky
  const sky = x.createLinearGradient(0, 0, 0, H * 0.45); sky.addColorStop(0, '#0d0a1c'); sky.addColorStop(1, '#2a1f45'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const sx = rnd(0, W), sy = rnd(0, H * 0.32), r = rnd(0.6, 1.8); x.fillStyle = `rgba(255,255,255,${rnd(0.3, 0.9)})`; x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill(); }
  glow(x, 430, 70, 90, '#cfd8ff', 0.35); P.ell(x, 430, 70, 26, 26); x.fillStyle = '#eef0ff'; x.fill(); P.ell(x, 440, 64, 22, 22); x.fillStyle = '#2a2350'; x.globalAlpha = 0.15; x.fill(); x.globalAlpha = 1;
  // far mountains + forest silhouettes
  const gy = L.gate.y - 40;
  x.fillStyle = '#231a3a'; x.beginPath(); x.moveTo(0, gy - 40); for (let px = 0; px <= W; px += 60) x.lineTo(px, gy - 120 - Math.sin(px * 0.013) * 50 - (px % 120 ? 0 : 30)); x.lineTo(W, gy); x.lineTo(0, gy); x.fill();
  for (let i = 0; i < 16; i++) tree(x, i * 36 + rnd(-8, 8), gy + rnd(-10, 14), rnd(0.9, 1.3), '#1c1530', '#211936');
  // ground
  const g = x.createLinearGradient(0, gy, 0, H); g.addColorStop(0, '#1f2a2c'); g.addColorStop(1, '#16201f'); x.fillStyle = g; x.fillRect(0, gy, W, H - gy);
  for (let i = 0; i < 140; i++) { const px = rnd(0, W), py = rnd(gy + 10, H); x.strokeStyle = `rgba(${rnd(60, 90)},${rnd(110, 140)},${rnd(90, 110)},.35)`; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + rnd(-3, 3), py - rnd(4, 9)); x.stroke(); }
  // path from the bottom to the gate
  x.fillStyle = '#3a3128'; x.beginPath(); x.moveTo(L.gate.x - 46, L.gate.y + 4); x.quadraticCurveTo(L.fire.x - 120, L.fire.y - 20, 220, H); x.lineTo(360, H); x.quadraticCurveTo(L.fire.x + 80, L.fire.y - 30, L.gate.x + 46, L.gate.y + 4); x.closePath(); x.fill();
  for (let i = 0; i < 46; i++) { const t = Math.random(), py = L.gate.y + (H - L.gate.y) * t, px = L.gate.x + (rnd(-1, 1) * (46 + 80 * t)); x.fillStyle = 'rgba(90,76,62,.9)'; P.ell(x, px, py, rnd(5, 11), rnd(3, 6)); x.fill(); }
  // side trees (frame)
  for (const [X, Y, s] of [[18, L.forge.y + 40, 1.5], [522, L.board.y + 60, 1.4], [530, L.vault.y + 120, 1.6], [8, L.obelisk.y + 20, 1.2]]) tree(x, X, Y, s, '#18221f', '#1d2a26');
  const K = L.k;
  at(x, L.gate, K, () => drawGate(x, L.gate, dunColor));
  at(x, L.obelisk, K, () => drawObelisk(x, L.obelisk));
  at(x, L.board, K, () => drawBoard(x, L.board));
  at(x, L.forge, K, () => drawForge(x, L.forge));
  at(x, L.fire, K, () => drawFirePit(x, L.fire));
  at(x, L.vault, K, () => drawVault(x, L.vault));
  at(x, L.tents, K, () => drawTents(x, L.tents));
  // soft vignette
  const vg = x.createRadialGradient(W / 2, H * 0.55, H * 0.25, W / 2, H * 0.55, H * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,2,10,.55)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  return c;
}

function drawGate(x, G, col) {
  const { x: X, y: Y } = G, pw = 34, ph = 190, iw = 118;
  // steps
  paint(x, x => P.rr(x, X - 104, Y - 10, 208, 20, 6), { ...STONE2, lw: 4, sx: 2, sy: 3 });
  paint(x, x => P.rr(x, X - 90, Y - 24, 180, 18, 6), { ...STONE, lw: 4, sx: 2, sy: 3 });
  // inner dark
  x.save(); x.beginPath(); x.moveTo(X - iw / 2, Y - 24); x.lineTo(X - iw / 2, Y - 150); x.quadraticCurveTo(X, Y - 236, X + iw / 2, Y - 150); x.lineTo(X + iw / 2, Y - 24); x.closePath(); x.fillStyle = '#0c0818'; x.fill(); x.restore();
  // pillars
  for (const sg of [-1, 1]) {
    const px = X + sg * (iw / 2 + pw / 2);
    paint(x, x => P.rr(x, px - pw / 2, Y - 24 - ph, pw, ph, 6), { ...STONE, lw: 5, sx: 4, sy: 0, hl: x => x.fillRect(px - pw / 2 + 4, Y - 20 - ph, 5, ph - 8), detail: x => { x.strokeStyle = STONE.s; x.lineWidth = 2; for (let k = 1; k < 6; k++) { x.beginPath(); x.moveTo(px - pw / 2, Y - 24 - k * 34); x.lineTo(px + pw / 2, Y - 24 - k * 34); x.stroke(); } } });
    paint(x, x => P.rr(x, px - pw / 2 - 6, Y - 32, pw + 12, 12, 3), { ...STONE2, lw: 4, sx: 1, sy: 2 });
    // banner in the dungeon colour
    paint(x, x => P.poly(x, [[px - 12, Y - 186], [px + 12, Y - 186], [px + 12, Y - 110], [px, Y - 120], [px - 12, Y - 110]], 2), { f: dark(col, 0.25), s: dark(col, 0.5), lw: 3.5, sx: 2, sy: 2, detail: x => { x.fillStyle = lite(col, 0.3); x.fillRect(px - 3, Y - 176, 6, 40); } });
  }
  // arch stones
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + i * Math.PI / 8, r1 = iw / 2 + 2, r2 = iw / 2 + 34, cy = Y - 150;
    const pts = [[X + Math.cos(a - 0.17) * r1, cy + Math.sin(a - 0.17) * r1 * 1.25], [X + Math.cos(a - 0.17) * r2, cy + Math.sin(a - 0.17) * r2 * 1.12], [X + Math.cos(a + 0.17) * r2, cy + Math.sin(a + 0.17) * r2 * 1.12], [X + Math.cos(a + 0.17) * r1, cy + Math.sin(a + 0.17) * r1 * 1.25]];
    paint(x, x => P.poly(x, pts, 3), { ...(i === 4 ? { f: '#8a80a8', s: '#5f5680', h: '#c0b8dc' } : STONE), lw: 4, sx: 2, sy: 2 });
  }
  // keystone rune
  P.poly(x, [[X, Y - 268], [X + 8, Y - 256], [X, Y - 244], [X - 8, Y - 256]], 1); x.fillStyle = col; x.fill(); glow(x, X, Y - 256, 30, col, 0.6);
}
function drawObelisk(x, O) {
  const { x: X, y: Y } = O;
  paint(x, x => P.rr(x, X - 34, Y - 22, 68, 22, 5), { ...STONE2, lw: 4, sx: 2, sy: 3 });
  paint(x, x => P.poly(x, [[X - 22, Y - 22], [X - 15, Y - 172], [X, Y - 196], [X + 15, Y - 172], [X + 22, Y - 22]], 3), { ...STONE, lw: 5, sx: 5, sy: 0, hl: x => x.fillRect(X - 12, Y - 168, 4, 140) });
  for (let i = 0; i < 5; i++) { const yy = Y - 50 - i * 24; line(x, [[X - 6, yy], [X + 6, yy - 6], [X - 2, yy - 12]], 2.5, '#ffcf4a', 0.85); }
  glow(x, X, Y - 120, 50, '#ffcf4a', 0.25);
  // laurel crown emblem
  x.save(); x.translate(X, Y - 160); for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { x.save(); x.rotate(sg * (0.4 + i * 0.35)); P.ell(x, 0, -12, 3, 6); x.fillStyle = '#ffcf4a'; x.fill(); x.restore(); } x.restore();
}
function drawBoard(x, B) {
  const { x: X, y: Y } = B;
  for (const sg of [-1, 1]) paint(x, x => P.rr(x, X + sg * 46 - 5, Y - 120, 10, 120, 3), { ...DWOOD, lw: 4, sx: 1, sy: 0 });
  paint(x, x => P.poly(x, [[X - 64, Y - 118], [X, Y - 146], [X + 64, Y - 118], [X + 58, Y - 108], [X - 58, Y - 108]], 4), { ...ROOF, lw: 4.5, sx: 2, sy: 3 });
  paint(x, x => P.rr(x, X - 52, Y - 108, 104, 70, 5), { ...WOOD, lw: 5, sx: 3, sy: 4, detail: x => { x.strokeStyle = WOOD.s; x.lineWidth = 2; for (const yy of [-90, -72, -56]) { x.beginPath(); x.moveTo(X - 52, Y + yy); x.lineTo(X + 52, Y + yy); x.stroke(); } } });
  for (const [px, py, r] of [[-30, -84, -0.1], [2, -90, 0.06], [30, -80, 0.12]]) { x.save(); x.translate(X + px, Y + py); x.rotate(r); paint(x, x => P.rr(x, -13, -14, 26, 30, 2), { ...CANVAS_, lw: 3, sx: 1, sy: 2, detail: x => { for (const ly of [-6, 0, 6]) line(x, [[-8, ly], [8, ly]], 1.5, OUT, 0.4); } }); P.ell(x, 0, -12, 2.5, 2.5); x.fillStyle = '#d64545'; x.fill(); x.restore(); }
  // lantern
  x.strokeStyle = OUT; x.lineWidth = 2; x.beginPath(); x.moveTo(X + 52, Y - 112); x.lineTo(X + 58, Y - 100); x.stroke();
  paint(x, x => P.rr(x, X + 52, Y - 100, 12, 16, 3), { f: '#ffd56a', s: '#c98a2a', lw: 3, sx: 1, sy: 1 });
}
function drawForge(x, F) {
  const { x: X, y: Y } = F;
  // back wall + roof
  paint(x, x => P.rr(x, X - 80, Y - 120, 160, 120, 6), { ...STONE2, lw: 5, sx: 4, sy: 4, detail: x => { x.strokeStyle = STONE2.s; x.lineWidth = 2; for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) { x.strokeRect(X - 80 + i * 34 + (r % 2) * 17, Y - 118 + r * 24, 34, 24); } } });
  // chimney
  paint(x, x => P.rr(x, X + 30, Y - 178, 30, 70, 4), { ...STONE, lw: 4.5, sx: 2, sy: 0 });
  paint(x, x => P.poly(x, [[X - 96, Y - 112], [X - 30, Y - 164], [X + 34, Y - 164], [X + 96, Y - 112], [X + 86, Y - 102], [X - 86, Y - 102]], 4), { ...ROOF, lw: 5, sx: 3, sy: 4, detail: x => { x.strokeStyle = ROOF.s; x.lineWidth = 2; for (let i = -4; i < 5; i++) { x.beginPath(); x.moveTo(X + i * 20, Y - 160); x.lineTo(X + i * 22, Y - 106); x.stroke(); } } });
  // furnace mouth
  x.save(); P.rr(x, X - 52, Y - 82, 56, 50, 16); x.fillStyle = '#1a0c08'; x.fill(); x.lineWidth = 4; x.strokeStyle = OUT; x.stroke(); x.restore();
  // anvil on a stump
  paint(x, x => P.rr(x, X + 24, Y - 34, 34, 34, 5), { ...DWOOD, lw: 4, sx: 2, sy: 2 });
  paint(x, x => P.poly(x, [[X + 14, Y - 50], [X + 70, Y - 50], [X + 78, Y - 44], [X + 62, Y - 40], [X + 56, Y - 34], [X + 28, Y - 34], [X + 24, Y - 40]], 3), { f: '#7e8494', s: '#545a68', h: '#b8bdc8', lw: 4, sx: 2, sy: 2, hl: x => x.fillRect(X + 20, Y - 49, 40, 3) });
  // hammer sign
  paint(x, x => P.rr(x, X - 74, Y - 100, 30, 22, 3), { ...WOOD, lw: 3.5, sx: 1, sy: 1 });
  x.save(); x.translate(X - 59, Y - 89); x.rotate(-0.6); x.fillStyle = '#c9ccd6'; x.fillRect(-7, -6, 14, 6); x.fillStyle = '#5f3c22'; x.fillRect(-1.5, 0, 3, 9); x.restore();
}
function drawFirePit(x, F) {
  const { x: X, y: Y } = F;
  for (const [dx, a] of [[-30, 0.5], [26, -0.5]]) { x.save(); x.translate(X + dx * 2.6, Y + 14); x.rotate(a * 0.2); paint(x, x => P.rr(x, -34, -8, 68, 16, 7), { ...DWOOD, lw: 4, sx: 1, sy: 2 }); x.restore(); }
  x.fillStyle = 'rgba(0,0,0,.35)'; P.ell(x, X, Y + 4, 46, 16); x.fill();
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, px = X + Math.cos(a) * 38, py = Y + Math.sin(a) * 13; paint(x, x => P.ell(x, px, py, 9, 7), { ...STONE, lw: 3, sx: 1, sy: 2 }); }
  for (const a of [-0.5, 0.5, 0]) { x.save(); x.translate(X, Y - 2); x.rotate(a); paint(x, x => P.rr(x, -26, -5, 52, 10, 5), { ...WOOD, lw: 3.5, sx: 1, sy: 1 }); x.restore(); }
}
function drawVault(x, V) {
  const { x: X, y: Y } = V;
  paint(x, x => P.rr(x, X - 54, Y - 18, 108, 18, 5), { ...STONE2, lw: 4, sx: 2, sy: 3 });
  paint(x, x => P.rr(x, X - 44, Y - 66, 88, 50, 6), { ...WOOD, lw: 5, sx: 3, sy: 4 });
  paint(x, x => { x.beginPath(); x.moveTo(X - 46, Y - 62); x.quadraticCurveTo(X, Y - 104, X + 46, Y - 62); x.closePath(); }, { ...WOOD, lw: 5, sx: 3, sy: 3 });
  for (const px of [-30, 0, 30]) paint(x, x => P.rr(x, X + px - 5, Y - 90 + Math.abs(px) * 0.5, 10, 76 - Math.abs(px) * 0.5, 3), { ...GOLD, lw: 3, sx: 1, sy: 0 });
  paint(x, x => P.rr(x, X - 46, Y - 66, 92, 8, 3), { ...GOLD, lw: 3, sx: 1, sy: 1 });
  paint(x, x => P.rr(x, X - 9, Y - 62, 18, 20, 4), { ...GOLD, lw: 3.5, sx: 1, sy: 2 });
  P.poly(x, [[X, Y - 58], [X + 5, Y - 52], [X, Y - 46], [X - 5, Y - 52]], 1); x.fillStyle = '#b97cff'; x.fill();
}
function drawTents(x, T) {
  const { x: X, y: Y } = T;
  for (const [dx, s, c] of [[-50, 0.9, '#5f80d2'], [46, 1.05, '#c9783a']]) {
    const tx = X + dx, w = 70 * s, h = 96 * s;
    paint(x, x => P.poly(x, [[tx - w, Y], [tx, Y - h], [tx + w, Y]], 4), { ...CANVAS_, lw: 5, sx: 5, sy: 3 });
    P.poly(x, [[tx - 14 * s, Y], [tx, Y - h * 0.55], [tx + 14 * s, Y]], 2); x.fillStyle = '#2a1f2a'; x.fill();
    line(x, [[tx, Y - h], [tx, Y - h - 26 * s]], 3, OUT, 1);
    paint(x, x => P.poly(x, [[tx, Y - h - 26 * s], [tx + 24 * s, Y - h - 20 * s], [tx, Y - h - 13 * s]], 1), { f: c, s: dark(c, 0.3), lw: 3, sx: 1, sy: 1 });
  }
}

// ---------- animated layer ----------
const FF = Array.from({ length: 22 }, () => ({ x: rnd(0, 540), y: rnd(300, 1000), p: rnd(0, 6.28), s: rnd(0.4, 1) }));
export function drawCampFx(g, L, t, st) {
  const F = L.fire;
  // fire glow on the ground
  g.save(); g.globalCompositeOperation = 'lighter';
  const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
  let gr = g.createRadialGradient(F.x, F.y - 20, 0, F.x, F.y - 20, 230 * fl); gr.addColorStop(0, 'rgba(255,150,60,.34)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(F.x - 240, F.y - 260, 480, 480);
  // portal swirl
  const Gt = L.gate, pc = st.portal || [95, 224, 224], K = L.k, cy = Gt.y - 112 * K;
  gr = g.createRadialGradient(Gt.x, cy, 0, Gt.x, cy, 90 * K); gr.addColorStop(0, `rgba(${pc},.55)`); gr.addColorStop(1, `rgba(${pc},0)`); g.fillStyle = gr; g.fillRect(Gt.x - 100, cy - 110, 200, 220);
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const a = t * (0.9 + i * 0.12) + i * 0.9, r = (18 + i * 7) * K; g.strokeStyle = `rgba(${pc},${0.55 - i * 0.05})`; g.lineWidth = 3; g.beginPath(); g.ellipse(Gt.x, cy, r, r * 1.5, 0, a, a + 2.2); g.stroke(); }
  // forge coals
  const Fo = L.forge; gr = g.createRadialGradient(Fo.x - 24 * K, Fo.y - 50 * K, 0, Fo.x - 24 * K, Fo.y - 50 * K, 46 * K); gr.addColorStop(0, `rgba(255,120,40,${0.55 + 0.2 * Math.sin(t * 7)})`); gr.addColorStop(1, 'rgba(255,90,30,0)'); g.fillStyle = gr; g.fillRect(Fo.x - 74, Fo.y - 100, 100, 100);
  // vault glow when a reward waits
  if (st.vault) { const V = L.vault, p = 0.5 + 0.5 * Math.sin(t * 3); gr = g.createRadialGradient(V.x, V.y - 50 * K, 0, V.x, V.y - 50 * K, 90 * K); gr.addColorStop(0, `rgba(255,210,90,${0.35 + 0.25 * p})`); gr.addColorStop(1, 'rgba(255,210,90,0)'); g.fillStyle = gr; g.fillRect(V.x - 100, V.y - 140, 200, 180); }
  // obelisk runes
  { const O = L.obelisk; gr = g.createRadialGradient(O.x, O.y - 120 * K, 0, O.x, O.y - 120 * K, 60 * K); gr.addColorStop(0, `rgba(255,207,74,${0.12 + 0.1 * Math.sin(t * 2)})`); gr.addColorStop(1, 'rgba(255,207,74,0)'); g.fillStyle = gr; g.fillRect(O.x - 60, O.y - 180, 120, 120); }
  // fireflies
  for (const f of FF) { const x = f.x + Math.sin(t * 0.6 * f.s + f.p) * 22, y = f.y + Math.cos(t * 0.45 * f.s + f.p) * 14, a = 0.4 + 0.6 * Math.max(0, Math.sin(t * 2 * f.s + f.p)); g.fillStyle = `rgba(210,255,150,${0.7 * a})`; g.beginPath(); g.arc(x, y * (L.H / 1100), 2, 0, 7); g.fill(); }
  g.restore();
}
// flames are drawn after heroes sitting behind the fire and before heroes in front of it
export function drawFlames(g, L, t, sparks) {
  const F = L.fire, K = L.k; g.save(); g.translate(F.x * (1 - K), F.y * (1 - K)); g.scale(K, K);
  const layers = [['#ff6a2a', 1], ['#ffb347', 0.72], ['#fff1b0', 0.42]];
  for (const [c, s] of layers) for (let i = -1; i <= 1; i++) {
    const h = (62 + 14 * Math.sin(t * 8 + i * 2)) * s * (i ? 0.75 : 1), w = 20 * s, x0 = F.x + i * 15 * s;
    g.beginPath(); g.moveTo(x0 - w, F.y - 4); g.quadraticCurveTo(x0 - w * 0.9, F.y - h * 0.55, x0 + Math.sin(t * 6 + i) * 6, F.y - h); g.quadraticCurveTo(x0 + w * 0.9, F.y - h * 0.55, x0 + w, F.y - 4); g.closePath(); g.fillStyle = c; g.fill();
  }
  g.restore(); g.save(); g.globalCompositeOperation = 'lighter';
  for (const p of sparks) { const a = 1 - p.t / p.l; g.fillStyle = `rgba(255,200,110,${a})`; g.beginPath(); g.arc(p.x, p.y, 1.8, 0, 7); g.fill(); }
  g.restore();
}
export function drawSmoke(g, L, puffs) {
  g.save(); for (const p of puffs) { const a = (1 - p.t / p.l) * 0.35; g.fillStyle = `rgba(120,110,140,${a})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } g.restore();
}
