// @ts-nocheck
// Item icons built from the same painted parts as the heroes (weapons, torsos, sleeves) plus trinket painters.
// Rendered once per (slot, class, tier, variant, trinket kind) and cached as data URLs.
import { mk, P, paint, glow, gem, OUT, dark, lite } from './paint';
import * as A from './parts';
import { CLASSES } from './rig';

const RC = ['#b9b4c9', '#62d26f', '#4ea6ff', '#b97cff', '#ff9b2e', '#ff4f8b'];
const cache = {};
const TRINKET = { 'Перстень': 'ring', 'Амулет': 'amulet', 'Підвіска': 'pendant', 'Оберіг': 'charm' };

function tile(x, S, t) {
  const col = RC[t];
  const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, dark(col, 0.62)); g.addColorStop(1, '#130f22');
  P.rr(x, 2, 2, S - 4, S - 4, S * 0.18); x.fillStyle = g; x.fill();
  if (t >= 3) glow(x, S / 2, S * 0.55, S * 0.55, col, t >= 4 ? 0.45 : 0.3);
  if (t === 5) for (let i = 0; i < 7; i++) { const a = i * 0.9, r = S * (0.28 + (i % 3) * 0.06); x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r, 1.6, 0, 7); x.fill(); }
  P.rr(x, 2, 2, S - 4, S - 4, S * 0.18); x.lineWidth = t >= 4 ? 4 : 3; x.strokeStyle = col; x.stroke();
}
function fit(x, cv, S, cx, cy, maxW, maxH, rot = 0, slide = 0) {
  const s = Math.min(maxW / cv.width, maxH / cv.height);
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); x.drawImage(cv, -cv.width / 2, -cv.height / 2 + cv.height * slide); x.restore();
}
function weaponIcon(x, S, cls, t, vr) {
  const d0 = CLASSES[cls], d = vr && d0.variants && d0.variants[vr] ? d0.variants[vr] : d0, k = d.weapon[0];
  const p = A.weapon(k, t);
  if (cls === 'rogue') { fit(x, p.cv, S, S * 0.4, S * 0.52, S * 0.5, S * 0.86, -0.6); fit(x, p.cv, S, S * 0.6, S * 0.52, S * 0.5, S * 0.86, 0.6); return; }
  if (k === 'bow') { fit(x, p.cv, S, S / 2, S / 2, S * 0.62, S * 0.86, 0.5); return; }
  // long weapons sit on the diagonal
  const diag = Math.hypot(S, S) * 0.78, long = p.cv.height > p.cv.width * 2.4;
  if (long) { const sc = Math.min(S * 0.8 / p.cv.width, diag * 1.6 / p.cv.height), slide = Math.max(0, 0.5 - 0.9 * S * 0.707 / (p.cv.height * sc)); fit(x, p.cv, S, S / 2, S / 2, S * 0.8, diag * 1.6, Math.PI / 4, slide); }
  else fit(x, p.cv, S, S / 2, S / 2, diag * (p.cv.width / p.cv.height), diag, Math.PI / 4);
  if (d0.off && d0.off[0] === 'shield' && !vr) { const sh = A.weapon('shield', t); fit(x, sh.cv, S, S * 0.36, S * 0.62, S * 0.46, S * 0.46, -0.15); }
}
function armorIcon(x, S, cls, t) {
  const def = CLASSES[cls], [c, g] = mk(220, 220), hx = 110, hy = 150;
  const torso = A.torso(cls, t), arm = A.arm(cls, t, true), arm2 = A.arm(cls, t, true);
  const put = (p, X, Y, rot = 0, flip = 1) => { g.save(); g.translate(X, Y); g.rotate(rot); g.scale(flip, 1); g.drawImage(p.cv, -p.px, -p.py); g.restore(); };
  if (def.skirt) put(A.skirt(cls, t), hx, hy);
  put(arm2, hx - 25, hy - 44, 0.22, -1);
  put(torso, hx, hy);
  put(arm, hx + 25, hy - 44, -0.22);
  // crop to content
  const d = g.getImageData(0, 0, 220, 220).data; let x0 = 220, y0 = 220, x1 = 0, y1 = 0;
  for (let y = 0; y < 220; y++) for (let i = 0; i < 220; i++) if (d[(y * 220 + i) * 4 + 3] > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const [cc, cg] = mk(x1 - x0 + 2, y1 - y0 + 2); cg.drawImage(c, -x0 + 1, -y0 + 1);
  fit(x, cc, S, S / 2, S * 0.52, S * 0.78, S * 0.78);
}
function trinketIcon(x, S, kind, t) {
  const col = RC[t], metal = t >= 4 ? { f: '#f2c94c', s: '#b88a2a', h: '#fff0b0' } : t >= 2 ? { f: '#c9cdd6', s: '#8b8f9c', h: '#ffffff' } : { f: '#b08a5a', s: '#7a5a36', h: '#d8b88a' };
  x.save(); x.translate(S / 2, S / 2); const k = S / 112; x.scale(k, k);
  if (kind === 'ring') {
    x.save(); x.rotate(-0.35);
    P.ell(x, 0, 10, 30, 22); x.lineWidth = 14; x.strokeStyle = OUT; x.stroke(); x.lineWidth = 9; x.strokeStyle = metal.f; x.stroke();
    x.beginPath(); x.ellipse(0, 10, 30, 22, 0, Math.PI * 1.05, Math.PI * 1.6); x.lineWidth = 3; x.strokeStyle = metal.h; x.stroke();
    paint(x, x => P.rr(x, -14, -24, 28, 16, 5), { ...metal, lw: 4, sx: 1, sy: 2 });
    gem(x, 0, -28, 13, col); x.restore();
  } else if (kind === 'amulet' || kind === 'pendant') {
    x.beginPath(); x.moveTo(-34, -40); x.quadraticCurveTo(0, 4, 34, -40); x.lineWidth = 6; x.strokeStyle = OUT; x.stroke(); x.lineWidth = 3; x.strokeStyle = metal.f; x.setLineDash([4, 3]); x.stroke(); x.setLineDash([]);
    if (kind === 'amulet') {
      paint(x, x => P.ell(x, 0, 14, 25, 25), { ...metal, lw: 5, sx: 3, sy: 3, hl: x => { P.ell(x, -8, 4, 7, 4, -0.5); x.fill(); } });
      P.ell(x, 0, 14, 17, 17); x.lineWidth = 2; x.strokeStyle = metal.s; x.stroke();
      gem(x, 0, 14, 12, col);
    } else {
      paint(x, x => P.rr(x, -6, -14, 12, 10, 3), { ...metal, lw: 3, sx: 1, sy: 1 });
      paint(x, x => { x.beginPath(); x.moveTo(0, -6); x.bezierCurveTo(22, 8, 18, 38, 0, 42); x.bezierCurveTo(-18, 38, -22, 8, 0, -6); x.closePath(); }, { f: col, s: dark(col, 0.35), h: lite(col, 0.5), lw: 4.5, sx: 4, sy: 4, hl: x => { P.ell(x, -6, 12, 4, 9, 0.3); x.fill(); } });
    }
  } else {
    // charm: carved rune stone on a cord with a feather
    x.beginPath(); x.moveTo(-6, -44); x.lineTo(-2, -24); x.moveTo(8, -44); x.lineTo(4, -24); x.lineWidth = 3; x.strokeStyle = '#7a5a36'; x.stroke();
    paint(x, x => P.blob(x, [[-20, -22], [18, -26], [26, 8], [14, 36], [-14, 38], [-26, 6]], 0.5), { f: '#8a8296', s: '#5f586c', h: '#c2bbd0', lw: 5, sx: 4, sy: 4, hl: x => { P.ell(x, -8, -12, 8, 4, -0.4); x.fill(); } });
    x.save(); x.lineWidth = 4; x.strokeStyle = col; x.lineCap = 'round'; x.beginPath(); x.moveTo(-6, -10); x.lineTo(4, 4); x.lineTo(-6, 18); x.moveTo(6, -10); x.lineTo(6, 22); x.stroke(); x.restore();
    glow(x, 0, 6, 30, col, t >= 3 ? 0.5 : 0.25);
    paint(x, x => P.blob(x, [[22, 24], [44, 40], [40, 52], [20, 34]]), { f: t >= 4 ? col : '#e6dcc4', s: t >= 4 ? dark(col, 0.3) : '#b5a888', lw: 3.5, sx: 1, sy: 1 });
  }
  x.restore();
}
export function itemIcon(slot, cls, tier, noun, vr, size = 112) {
  const key = [slot, cls, tier, noun, vr, size].join('|');
  if (cache[key]) return cache[key];
  const [c, x] = mk(size, size);
  tile(x, size, tier);
  x.save(); P.rr(x, 4, 4, size - 8, size - 8, size * 0.16); x.clip();
  try {
    if (slot === 'weapon') weaponIcon(x, size, cls, tier, vr);
    else if (slot === 'armor') armorIcon(x, size, cls, tier);
    else trinketIcon(x, size, TRINKET[noun] || 'charm', tier);
  } catch (e) { /* missing part: keep the tile */ }
  x.restore(); P.rr(x, 2, 2, size - 4, size - 4, size * 0.18); x.lineWidth = tier >= 4 ? 4 : 3; x.strokeStyle = RC[tier]; x.stroke();
  return (cache[key] = c.toDataURL('image/png'));
}
