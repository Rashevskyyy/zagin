// @ts-nocheck
// Procedural chibi parts. Every part is drawn upright (as seen in the setup pose, facing right)
// around a pivot = the bone origin it hangs on, then auto-cropped.
import { mk, P, paint, line, curve, gem, glow, OUT, mix, dark, lite } from './paint';

export const TIER = [
  { n: 'Звичайна', c: '#b9b4c9', f: '#a7abb8', s: '#777b8c', h: '#e4e7ef', tr: '#8d7356', g: null },
  { n: 'Незвичайна', c: '#62d26f', f: '#b9c3cb', s: '#838e98', h: '#f0f5f7', tr: '#4fbf5c', g: '#62d26f' },
  { n: 'Рідкісна', c: '#4ea6ff', f: '#8cb6f0', s: '#5880c4', h: '#ddeeff', tr: '#e8eefb', g: '#4ea6ff' },
  { n: 'Епічна', c: '#b97cff', f: '#9b78da', s: '#674ca3', h: '#e0d0ff', tr: '#f1e8ff', g: '#c48cff' },
  { n: 'Легендарна', c: '#ff9b2e', f: '#f4bb4e', s: '#c2822b', h: '#fff3c4', tr: '#fff6df', g: '#ff6a2e' },
  { n: 'Міфічна', c: '#ff4f8b', f: '#f3f0fc', s: '#b8b0d8', h: '#ffffff', tr: '#ff4f8b', g: '#ff4f8b' },
];
const SKIN = { f: '#f8d6bb', s: '#e3a98c', h: '#fff1e4' };
const GOB = { f: '#93cf6c', s: '#5f9b47', h: '#d2f2b4' };
const LEATHER = { f: '#7a4f33', s: '#55331f', h: '#a8754f' };
const WOOD = { f: '#a06a3e', s: '#74472a', h: '#cf9a66' };
export const CLOTH = {
  tank: { f: '#5f80d2', s: '#3e589f', h: '#a9c1f3' },
  heal: { f: '#f4ecd9', s: '#cdbb97', h: '#ffffff', a: '#e3b54a' },
  rogue: { f: '#6b4b9c', s: '#46306c', h: '#a283d6' },
  hunt: { f: '#5aa35d', s: '#3b7442', h: '#a2d89c' },
  mage: { f: '#d75b3b', s: '#a13c28', h: '#f5a07b' },
  gob: { f: '#8a6a4a', s: '#5f452f', h: '#b89270' },
  sham: { f: '#4a7a8c', s: '#2f5563', h: '#86b9c9' },
  stalk: { f: '#c9783a', s: '#93522a', h: '#eeac72' },
  fore: { f: '#9a4636', s: '#6c2e23', h: '#c97a68' },
  big: { f: '#6a5a48', s: '#4a3e31', h: '#97866f' },
  seer: { f: '#3f8f80', s: '#2a6358', h: '#7ccdb9' },
};
const FUR = { f: '#6f5f52', s: '#4a3f36', h: '#a3927f' };
const FURW = { f: '#9a8f86', s: '#6b625c', h: '#d6cec5' };
const GK = c => c === 'gob' || c === 'stalk' || c === 'fore' || c === 'big';
const HAIR = { heal: { f: '#f4d077', s: '#cf9a3c', h: '#fff0b8' }, hunt: { f: '#d4693c', s: '#a2462a', h: '#f6a179' }, mage: { f: '#7b4b33', s: '#55301f', h: '#b07a58' } };

// ---------- frame + crop ----------
export function part(W, H, ox, oy, fn) {
  const [c, x] = mk(W, H); x.translate(ox, oy); fn(x); return crop(c, ox, oy);
}
function crop(c, px, py) {
  const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let i = 0; i < c.width; i++) if (d[(y * c.width + i) * 4 + 3] > 2) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { const [e] = mk(2, 2); return { cv: e, px: 1, py: 1 }; }
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(c.width - 1, x1 + 1); y1 = Math.min(c.height - 1, y1 + 1);
  const [o, ox] = mk(x1 - x0 + 1, y1 - y0 + 1); ox.drawImage(c, -x0, -y0);
  return { cv: o, px: px - x0, py: py - y0 };
}

// ---------- heads (head bone origin = neck; head centre at (4,-54) in image coords) ----------
export const HC = [4, -56];
export function headShape(x) { P.blob(x, [[0, -47], [36, -38], [50, -4], [42, 30], [18, 47], [-14, 46], [-42, 32], [-50, -4], [-38, -38]].map(([a, b]) => [a + HC[0], b + HC[1]])); }
export function head(kind = 'human') {
  return part(220, 220, 110, 170, x => {
    const S = kind === 'gob' || kind === 'sham' ? GOB : SKIN;
    const [cx, cy] = HC;
    if (kind === 'gob' || kind === 'sham') {
      // long pointy ear (back side)
      paint(x, x => P.poly(x, [[cx - 40, cy - 6], [cx - 92, cy - 30], [cx - 44, cy + 18]], 8), { ...S, lw: 5 });
      curve(x, [cx - 46, cy - 2], [cx - 70, cy - 14], [cx - 80, cy - 24], 3);
    } else {
      paint(x, x => P.ell(x, cx - 44, cy + 6, 9, 12), { ...S, lw: 4, sx: 2, sy: 3 });
    }
    paint(x, headShape, { ...S, lw: 5.5, sx: 7, sy: 9, hl: x => { P.ell(x, cx - 18, cy - 26, 16, 9, -0.5); x.globalAlpha = 0.5; x.fill(); x.globalAlpha = 1; } });
    // blush + mouth
    x.fillStyle = '#f39a9a'; x.globalAlpha = 0.45; P.ell(x, cx + 6, cy + 20, 9, 5); x.fill(); P.ell(x, cx + 40, cy + 18, 6, 4.5); x.fill(); x.globalAlpha = 1;
    if (kind === 'gob' || kind === 'sham') {
      // grin with a tooth + big nose
      paint(x, x => P.ell(x, cx + 48, cy + 6, 9, 7), { ...S, lw: 4, sx: 2, sy: 2 });
      x.beginPath(); x.moveTo(cx + 18, cy + 26); x.quadraticCurveTo(cx + 32, cy + 34, cx + 44, cy + 24); x.lineWidth = 3.5; x.strokeStyle = OUT; x.stroke();
      x.fillStyle = '#fff'; x.fillRect(cx + 30, cy + 27, 5, 5); x.strokeStyle = OUT; x.lineWidth = 1.5; x.strokeRect(cx + 30, cy + 27, 5, 5);
    } else {
      x.beginPath(); x.moveTo(cx + 22, cy + 28); x.quadraticCurveTo(cx + 28, cy + 32, cx + 34, cy + 27); x.lineWidth = 3; x.strokeStyle = OUT; x.stroke();
    }
  });
}
export function eyes(state = 'open', kind = 'human') {
  return part(220, 220, 110, 170, x => {
    const [cx, cy] = HC, E = [[cx + 12, cy + 4, 1], [cx + 38, cy + 2, 0.82]];
    const iris = kind === 'gob' ? '#d8b23a' : kind === 'sham' ? '#ff5a5a' : '#3a2a4f';
    for (const [ex, ey, k] of E) {
      if (state === 'open') {
        P.ell(x, ex, ey, 7.5 * k, 11 * k); x.fillStyle = OUT; x.fill();
        P.ell(x, ex, ey + 2.5 * k, 5.5 * k, 7 * k); x.fillStyle = iris; x.fill();
        x.fillStyle = '#fff'; P.ell(x, ex - 2.5 * k, ey - 4 * k, 3 * k, 3.4 * k); x.fill(); P.ell(x, ex + 2.5 * k, ey + 5 * k, 1.5 * k, 1.5 * k); x.fill();
      } else if (state === 'closed') {
        x.beginPath(); x.moveTo(ex - 7 * k, ey + 1); x.quadraticCurveTo(ex, ey + 6 * k, ex + 7 * k, ey + 1); x.lineWidth = 3.5; x.strokeStyle = OUT; x.stroke();
      } else {
        x.lineWidth = 3.5; x.strokeStyle = OUT; x.beginPath(); x.moveTo(ex - 6 * k, ey - 6 * k); x.lineTo(ex + 6 * k, ey + 6 * k); x.moveTo(ex + 6 * k, ey - 6 * k); x.lineTo(ex - 6 * k, ey + 6 * k); x.stroke();
      }
    }
    if (kind === 'human' && state !== 'x') { x.lineWidth = 3; x.strokeStyle = mix(OUT, '#6b4a3a', 0.3); x.beginPath(); x.moveTo(cx + 5, cy - 12); x.quadraticCurveTo(cx + 12, cy - 15, cx + 19, cy - 12); x.moveTo(cx + 33, cy - 13); x.quadraticCurveTo(cx + 38, cy - 15, cx + 43, cy - 12); x.stroke(); }
  });
}

// ---------- headgear / hair (front) and hair (back) ----------
export function hairF(cls, t) {
  const T = TIER[t];
  return part(260, 260, 130, 200, x => {
    const [cx, cy] = HC; x.translate(cx, cy);
    if (cls === 'tank') {
      if (t >= 2) { // plume
        const pc = T.c; paint(x, x => P.blob(x, [[-30, -46], [-10, -66], [26, -64], [46, -50], [20, -50], [-6, -48]]), { f: pc, s: dark(pc, 0.35), h: lite(pc), lw: 5, hl: x => { P.ell(x, 0, -60, 16, 4); x.fill(); } });
      }
      if (t >= 4) for (const sg of [-1]) { // wing on the back side
        paint(x, x => P.blob(x, [[-44, -14], [-78, -46], [-96, -40], [-84, -24], [-96, -16], [-80, -6], [-88, 4], [-58, 0]]), { f: T.tr, s: T.h === '#ffffff' ? '#d9d2ef' : '#e8cf96', lw: 4.5, sx: 3, sy: 4 });
        line(x, [[-56, -10], [-80, -34]], 2.5); line(x, [[-58, -4], [-84, -18]], 2.5);
      } else if (t === 3) {
        paint(x, x => P.blob(x, [[-40, -24], [-60, -46], [-70, -74], [-54, -56], [-30, -36]]), { f: '#efe6d2', s: '#bfae8d', lw: 4.5, sx: 3, sy: 4 });
      }
      // helmet shell
      const hel = x => P.poly(x, [[-56, 40], [-56, -6], [-46, -36], [-20, -54], [16, -54], [44, -38], [56, -12], [58, 2], [30, 2], [-2, 0], [-20, 6], [-24, 40]], [10, 18, 22, 22, 22, 20, 12, 6, 8, 8, 10, 10]);
      paint(x, hel, { f: T.f, s: T.s, h: T.h, sx: 6, sy: 8, lw: 5.5, hl: x => { P.ell(x, -14, -38, 20, 7, -0.35); x.globalAlpha = 0.85; x.fill(); x.globalAlpha = 1; } });
      // brow band + ridge
      paint(x, x => P.poly(x, [[-24, -6], [58, -6], [58, 3], [-20, 7]], 3), { f: t >= 4 ? T.tr : dark(T.f, 0.12), s: dark(T.f, 0.35), lw: 4, sx: 2, sy: 3 });
      line(x, [[-2, -52], [-4, -8]], 3, OUT, 0.35);
      x.fillStyle = OUT; for (const rx of [-12, 10, 32, 50]) { P.ell(x, rx, -1.5, 2, 2); x.fill(); }
      if (t >= 1) paint(x, x => P.rr(x, 21, -6, 8, 26, 4), { f: T.f, s: T.s, lw: 4, sx: 2, sy: 3 });
      if (t >= 4) gem(x, 25, -18, 8, T.g);
      else if (t >= 2) gem(x, 25, -16, 6, T.g);
      if (t === 5) { glow(x, 0, -30, 80, '#ff4f8b', 0.35); glow(x, 25, -18, 26, '#ffffff', 0.7); }
    }
    if (cls === 'heal') {
      // bangs + circlet
      paint(x, x => P.blob(x, [[-50, 10], [-52, -22], [-30, -48], [8, -52], [40, -40], [54, -14], [50, 4], [38, -12], [24, -22], [12, -8], [-4, -24], [-22, -10], [-34, 8]]), { ...HAIR.heal, lw: 5, sx: 4, sy: 6, hl: x => { P.ell(x, -6, -38, 22, 6, -0.2); x.globalAlpha = 0.7; x.fill(); x.globalAlpha = 1; } });
      curve(x, [-8, -44], [-2, -30], [4, -24], 2.5); curve(x, [22, -42], [26, -32], [26, -22], 2.5);
      const band = x => { x.beginPath(); x.moveTo(-50, -14); x.quadraticCurveTo(0, -40, 54, -20); x.lineTo(54, -13); x.quadraticCurveTo(0, -32, -50, -7); x.closePath(); };
      paint(x, band, { f: t ? T.f : '#d8c08a', s: t ? T.s : '#a88c52', lw: 4, sx: 1, sy: 2 });
      if (t >= 1) gem(x, 8, -30, 4 + t * 1.3, T.g);
      if (t >= 3) { paint(x, x => P.blob(x, [[-6, -32], [-18, -54], [-4, -46], [8, -62], [16, -44], [30, -52], [20, -30]]), { f: T.f, s: T.s, h: T.h, lw: 4, sx: 2, sy: 3 }); gem(x, 8, -30, 8, T.g); }
      if (t === 5) glow(x, 8, -34, 60, '#ff4f8b', 0.4);
    }
    if (cls === 'rogue') {
      const C = CLOTH.rogue;
      const hood = x => P.blob(x, [[-58, 34], [-60, -10], [-44, -44], [-6, -60], [34, -52], [56, -26], [60, 4], [48, 4], [30, -12], [6, -14], [-10, 2], [-14, 40]]);
      paint(x, hood, { ...C, lw: 5.5, sx: 6, sy: 8, hl: x => { P.ell(x, -14, -46, 24, 7, -0.3); x.globalAlpha = 0.6; x.fill(); x.globalAlpha = 1; } });
      // inner shadow rim of the hood opening
      x.save(); x.beginPath(); x.moveTo(48, 4); x.quadraticCurveTo(30, -14, 6, -14); x.quadraticCurveTo(-10, 2, -14, 40); x.lineWidth = 7; x.strokeStyle = dark(C.f, 0.55); x.stroke(); x.restore();
      // trim
      x.beginPath(); x.moveTo(-58, 30); x.quadraticCurveTo(-62, -40, -6, -58); x.lineWidth = 4; x.strokeStyle = t ? T.tr : dark(C.f, 0.2); x.stroke();
      // mask over the mouth
      paint(x, x => P.blob(x, [[-12, 18], [14, 12], [44, 14], [52, 24], [40, 40], [10, 44], [-12, 36]]), { f: '#2f2540', s: '#1f182c', lw: 4.5, sx: 3, sy: 4 });
      if (t >= 1) paint(x, x => P.ell(x, -8, 26, 7, 7), { f: T.f, s: T.s, lw: 3.5, sx: 2, sy: 2 });
      if (t >= 2) gem(x, -8, 26, 5, T.g);
      if (t >= 4) { line(x, [[-40, -40], [-10, -58]], 4, T.f, 0.9); }
      if (t === 5) glow(x, -8, 26, 50, '#ff4f8b', 0.5);
    }
    if (cls === 'hunt') {
      paint(x, x => P.blob(x, [[-52, 14], [-54, -24], [-30, -50], [10, -54], [44, -40], [56, -12], [40, -18], [26, -28], [16, -14], [0, -26], [-24, -10], [-36, 6]]), { ...HAIR.hunt, lw: 5, sx: 4, sy: 6, hl: x => { P.ell(x, -8, -40, 22, 6, -0.2); x.globalAlpha = 0.6; x.fill(); x.globalAlpha = 1; } });
      const band = x => { x.beginPath(); x.moveTo(-54, -8); x.quadraticCurveTo(0, -38, 56, -18); x.lineTo(56, -9); x.quadraticCurveTo(0, -28, -54, 2); x.closePath(); };
      paint(x, band, { f: t ? T.f : '#7a5434', s: t ? T.s : '#553620', lw: 4, sx: 1, sy: 2 });
      // feather (colour = rarity)
      const fc = t ? T.c : '#c9c2d6';
      paint(x, x => P.blob(x, [[-46, -14], [-70, -52], [-66, -76], [-50, -52]]), { f: fc, s: dark(fc, 0.3), h: lite(fc), lw: 4, sx: 2, sy: 3 });
      line(x, [[-48, -16], [-64, -66]], 2, OUT, 0.5);
      if (t >= 2) gem(x, -46, -10, 6, T.g);
      if (t >= 4) paint(x, x => P.blob(x, [[-40, -18], [-54, -60], [-40, -78], [-36, -50]]), { f: T.tr, s: '#d7c08a', lw: 3.5, sx: 2, sy: 2 });
      if (t === 5) glow(x, -50, -40, 50, '#ff4f8b', 0.5);
    }
    if (cls === 'mage') {
      // fringe under the hat
      paint(x, x => P.blob(x, [[-50, 8], [-52, -16], [-20, -30], [26, -30], [52, -14], [46, 0], [28, -10], [12, -4], [-8, -14], [-30, 4]]), { ...HAIR.mage, lw: 5, sx: 3, sy: 4 });
      const C = CLOTH.mage;
      const hat = x => P.blob(x, [[-66, -12], [-40, -28], [-26, -56], [-6, -92], [24, -124], [54, -138], [40, -112], [30, -80], [36, -40], [62, -24], [70, -12], [0, -2]]);
      paint(x, hat, { ...C, lw: 5.5, sx: 6, sy: 8, hl: x => { P.ell(x, -6, -64, 8, 24, 0.5); x.globalAlpha = 0.5; x.fill(); x.globalAlpha = 1; } });
      // brim seam & band
      curve(x, [-62, -12], [0, -24], [66, -14], 3, OUT, 0.4);
      const band = x => { x.beginPath(); x.moveTo(-34, -32); x.quadraticCurveTo(4, -44, 38, -36); x.lineTo(36, -24); x.quadraticCurveTo(4, -32, -36, -20); x.closePath(); };
      paint(x, band, { f: t ? T.f : '#3b2a4d', s: t ? T.s : '#271a35', lw: 4, sx: 1, sy: 2 });
      const sc = t ? T.g : '#ffe27a';
      // star
      x.save(); x.translate(4, -30); P.poly(x, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.5 : 10; return [Math.cos(a) * r, Math.sin(a) * r]; }), 1); x.fillStyle = sc; x.fill(); x.lineWidth = 3; x.strokeStyle = OUT; x.stroke(); x.restore();
      if (t >= 3) { // little moons along the hat
        for (const [mx, my] of [[-8, -70], [18, -104]]) { P.ell(x, mx, my, 5, 5); x.fillStyle = T.tr; x.fill(); x.lineWidth = 2.5; x.strokeStyle = OUT; x.stroke(); }
      }
      if (t >= 4) glow(x, 4, -30, 40, T.g, 0.6);
      if (t === 5) glow(x, 54, -138, 40, '#ff4f8b', 0.8);
    }
    if (cls === 'gob' || cls === 'fore') {
      // miner helmet with candle lamp (foreman: red)
      const HM = cls === 'fore' ? { f: '#c9503c', s: '#8e3224', h: '#f29a86' } : { f: '#c4a24c', s: '#8f722e', h: '#f1d98d' };
      paint(x, x => P.poly(x, [[-50, 2], [-44, -30], [-14, -50], [26, -48], [50, -26], [54, 2]], 14), { ...HM, lw: 5, sx: 5, sy: 6, hl: x => { P.ell(x, -14, -36, 18, 6, -0.3); x.fill(); } });
      paint(x, x => P.rr(x, -54, -4, 112, 10, 5), { f: dark(HM.f, 0.15), s: HM.s, lw: 4, sx: 1, sy: 2 });
      if (cls === 'fore') { paint(x, x => P.poly(x, [[-10, -50], [0, -66], [10, -50]], 2), { f: '#d9d2c2', s: '#a89f8a', lw: 4, sx: 1, sy: 2 }); }
      paint(x, x => P.rr(x, 30, -40, 16, 18, 4), { f: '#e8e0cc', s: '#b8ad94', lw: 3.5, sx: 1, sy: 2 });
      glow(x, 38, -46, 26, '#ffd56a', 0.9); P.ell(x, 38, -46, 4, 6); x.fillStyle = '#ffe9a0'; x.fill();
    }
    if (cls === 'stalk') {
      // bandana with knot tails
      paint(x, x => P.blob(x, [[-72, -16], [-88, -2], [-84, 14], [-66, 0]]), { ...CLOTH.stalk, lw: 4.5, sx: 2, sy: 3 });
      paint(x, x => P.blob(x, [[-70, -20], [-92, -26], [-86, -8], [-66, -8]]), { ...CLOTH.stalk, lw: 4.5, sx: 2, sy: 3 });
      paint(x, x => P.blob(x, [[-52, -4], [-48, -32], [-16, -50], [24, -48], [50, -28], [54, -6], [20, -16], [-20, -14]], 0.45), { ...CLOTH.stalk, lw: 5, sx: 4, sy: 6, hl: x => { P.ell(x, -6, -38, 18, 5, -0.2); x.globalAlpha = 0.6; x.fill(); x.globalAlpha = 1; } });
      x.fillStyle = '#f4e6c8'; for (const [a, b] of [[-24, -30], [4, -38], [30, -30]]) { P.ell(x, a, b, 4, 4); x.fill(); }
      // eye-scar
      line(x, [[46, -14], [56, 14]], 3, '#5f3a2a', 0.8);
    }
    if (cls === 'big') {
      // horned iron cap
      for (const sg of [-1, 1]) paint(x, x => P.blob(x, [[sg * 30, -40], [sg * 52, -66], [sg * 62, -90], [sg * 44, -70], [sg * 22, -50]]), { f: '#efe6d2', s: '#bfae8d', lw: 4.5, sx: 2, sy: 3 });
      paint(x, x => P.poly(x, [[-46, -14], [-38, -40], [-8, -54], [24, -52], [46, -36], [50, -12]], 12), { f: '#8a8f9c', s: '#5f6470', h: '#c9cdd6', lw: 5, sx: 4, sy: 6, hl: x => { P.ell(x, -10, -40, 16, 5, -0.3); x.fill(); } });
      x.fillStyle = OUT; for (const rx of [-30, -6, 18, 40]) { P.ell(x, rx, -18, 2.5, 2.5); x.fill(); }
    }
    if (cls === 'seer') {
      // war paint on the cheeks
      line(x, [[14, 14], [26, 18]], 3.5, '#3f8f80', 0.9); line(x, [[38, 12], [48, 15]], 3, '#3f8f80', 0.9);
      if (t >= 3) for (const sg of [-1, 1]) { // antlers
        const ac = t >= 4 ? T.f : '#efe6d2', as = t >= 4 ? T.s : '#bfae8d';
        paint(x, x => P.blob(x, [[sg * 10 - 6, -44], [sg * 22 - 4, -82], [sg * 36 - 2, -106], [sg * 32, -84], [sg * 50, -96], [sg * 38, -70], [sg * 24, -52]]), { f: ac, s: as, lw: 4, sx: 2, sy: 3 });
      }
      const hood = x => P.blob(x, [[-56, 30], [-60, -10], [-44, -44], [-8, -58], [30, -52], [54, -30], [58, -6], [44, -10], [22, -24], [-4, -22], [-24, -4], [-30, 34]]);
      paint(x, hood, { ...FUR, lw: 5.5, sx: 6, sy: 8, hl: x => { P.ell(x, -12, -46, 22, 6, -0.3); x.globalAlpha = 0.6; x.fill(); x.globalAlpha = 1; }, detail: x => { x.strokeStyle = FUR.s; x.lineWidth = 2.5; x.globalAlpha = 0.7; for (const [a, b] of [[-40, -30], [-30, -42], [-46, -6], [-44, 14], [-18, -50], [36, -40]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a + 5, b + 7); x.lineTo(a + 10, b); x.stroke(); } x.globalAlpha = 1; } });
      // fur tufts along the rim
      for (const [a, b] of [[-50, 22], [-54, 0], [-46, -26], [40, -16], [52, -20]]) { P.poly(x, [[a - 5, b], [a, b - 9], [a + 5, b]], 1); x.fillStyle = FUR.h; x.fill(); }
      // wolf ears
      for (const ex of [-30, 4]) paint(x, x => P.poly(x, [[ex - 10, -50], [ex + 2, -74], [ex + 12, -48]], 3), { ...FUR, lw: 4.5, sx: 2, sy: 3, detail: x => { P.poly(x, [[ex - 3, -52], [ex + 2, -66], [ex + 6, -52]], 1); x.fillStyle = '#d98a7a'; x.fill(); } });
      // muzzle over the forehead + eyes of the pelt
      paint(x, x => P.blob(x, [[-6, -28], [30, -32], [52, -22], [48, -14], [20, -16], [0, -16]]), { ...FUR, lw: 4.5, sx: 2, sy: 3 });
      P.ell(x, 50, -20, 4, 3); x.fillStyle = OUT; x.fill();
      x.fillStyle = '#f4e6c8'; for (const [a, b] of [[8, -30], [20, -32]]) { P.ell(x, a, b, 2.5, 2.5); x.fill(); }
      if (t >= 1) for (const bx of [-44, -36, -28]) { P.ell(x, bx, 26 + (bx + 36) * 0.2, 3.2, 3.2); x.fillStyle = '#efe6d2'; x.fill(); x.lineWidth = 1.5; x.strokeStyle = OUT; x.stroke(); }
      if (t >= 2) gem(x, 18, -22, 4 + t, T.g);
      if (t === 5) glow(x, 18, -22, 50, '#ff4f8b', 0.5);
    }
    if (cls === 'sham') {
      // bone mask + feathers
      for (const [a, c] of [[-0.7, '#e65a4a'], [-0.35, '#f2c14a'], [0, '#5fd0c0']]) {
        x.save(); x.rotate(a); paint(x, x => P.blob(x, [[-6, -40], [-14, -90], [0, -110], [12, -88], [6, -40]]), { f: c, s: dark(c, 0.3), lw: 4, sx: 2, sy: 3 }); line(x, [[0, -42], [0, -100]], 2); x.restore();
      }
      paint(x, x => P.blob(x, [[-30, -44], [10, -56], [52, -40], [58, 0], [48, 26], [20, 34], [-10, 26], [-26, 0]]), { f: '#efe5cf', s: '#c2b28f', h: '#fffaf0', lw: 5, sx: 4, sy: 6 });
      // eye holes (eyes slot shows through) + paint
      x.save(); x.globalCompositeOperation = 'destination-out'; P.ell(x, 16, 4, 10, 12); x.fill(); P.ell(x, 40, 2, 8, 11); x.fill(); x.restore();
      x.lineWidth = 3; x.strokeStyle = OUT; P.ell(x, 16, 4, 10, 12); x.stroke(); P.ell(x, 40, 2, 8, 11); x.stroke();
      line(x, [[-4, -24], [26, -30], [56, -22]], 4, '#d9443a', 0.9); line(x, [[2, 18], [8, 28]], 3, '#d9443a', 0.9); line(x, [[44, 16], [40, 26]], 3, '#d9443a', 0.9);
    }
  });
}
export function hairB(cls) {
  return part(280, 300, 140, 170, x => {
    const [cx, cy] = HC; x.translate(cx, cy);
    if (cls === 'heal') paint(x, x => P.blob(x, [[-52, -20], [-30, -44], [20, -40], [40, -10], [30, 40], [10, 96], [-30, 104], [-58, 70], [-64, 20]]), { ...HAIR.heal, lw: 5, sx: 4, sy: 6 });
    if (cls === 'hunt') { paint(x, x => P.blob(x, [[-50, -30], [-72, -20], [-96, 10], [-100, 56], [-84, 40], [-78, 8], [-56, -4]]), { ...HAIR.hunt, lw: 5, sx: 3, sy: 5 }); paint(x, x => P.rr(x, -64, -24, 14, 18, 5), { f: '#e5d6b8', s: '#bfae8d', lw: 3.5, sx: 1, sy: 2 }); }
    if (cls === 'mage') paint(x, x => P.blob(x, [[-50, -14], [-60, 20], [-48, 40], [-30, 26], [-36, 0]]), { ...HAIR.mage, lw: 5, sx: 3, sy: 4 });
    if (cls === 'seer') paint(x, x => P.blob(x, [[-44, -30], [-62, -4], [-70, 40], [-62, 92], [-46, 110], [-40, 70], [-34, 20], [-30, -10]]), { ...FUR, lw: 5, sx: 4, sy: 6, detail: x => { line(x, [[-56, 20], [-58, 70]], 2.5, OUT, 0.3); } });
  });
}

// ---------- torso (pivot = hip, extends up 50) ----------
export function torso(cls, t) {
  const T = TIER[t], C = CLOTH[cls] || CLOTH.gob;
  return part(160, 140, 80, 100, x => {
    const body = x => P.poly(x, [[-21, -52], [22, -52], [29, -14], [27, 6], [-27, 6], [-29, -14]], [12, 12, 10, 8, 8, 10]);
    if (cls === 'tank') {
      paint(x, x => P.poly(x, [[-28, -6], [28, -6], [32, 12], [-32, 12]], 6), { ...C, lw: 5, sx: 3, sy: 4 }); // tunic flaps
      line(x, [[0, -4], [0, 12]], 3);
      paint(x, body, { f: T.f, s: T.s, h: T.h, sx: 6, sy: 7, lw: 5.5, hl: x => { P.ell(x, -8, -38, 12, 6, -0.4); x.fill(); } });
      curve(x, [-18, -30], [2, -22], [24, -30], 3, OUT, 0.4);
      if (t >= 2) { // tabard stripe in class colour
        paint(x, x => P.poly(x, [[-9, -50], [9, -50], [9, 2], [0, 8], [-9, 2]], 3), { ...C, lw: 3.5, sx: 2, sy: 3 });
      }
      paint(x, x => P.rr(x, -29, -10, 58, 11, 4), { f: '#6a4530', s: '#47291b', lw: 4, sx: 1, sy: 2 });
      paint(x, x => P.rr(x, -6, -12, 13, 15, 3), { f: t >= 4 ? T.tr : '#d4b45a', s: '#a1802b', lw: 3, sx: 1, sy: 2 });
      if (t >= 3) gem(x, 0, -34, 5 + (t - 3) * 1.5, T.g);
      if (t === 5) glow(x, 0, -34, 40, '#ff4f8b', 0.5);
    } else if (cls === 'heal' || cls === 'mage' || cls === 'sham') {
      paint(x, body, { ...C, sx: 6, sy: 7, lw: 5.5, hl: x => { P.ell(x, -8, -38, 10, 5, -0.4); x.globalAlpha = 0.7; x.fill(); x.globalAlpha = 1; } });
      // collar/trim V
      const tc = t ? T.f : (cls === 'heal' ? '#d9b65a' : dark(C.f, 0.25));
      x.beginPath(); x.moveTo(-16, -52); x.lineTo(2, -26); x.lineTo(18, -52); x.lineWidth = 6; x.strokeStyle = OUT; x.stroke(); x.lineWidth = 3.5; x.strokeStyle = tc; x.stroke();
      paint(x, x => P.rr(x, -28, -12, 56, 10, 4), { f: tc, s: dark(tc, 0.3), lw: 4, sx: 1, sy: 2 });
      if (t >= 2) gem(x, 2, -8, 5 + t, T.g);
      if (t >= 4) { line(x, [[-26, -44], [-24, -12]], 3, T.tr, 0.9); }
      if (t === 5) glow(x, 2, -8, 40, '#ff4f8b', 0.55);
    } else if (cls === 'seer') {
      paint(x, body, { ...C, sx: 6, sy: 7, lw: 5.5 });
      line(x, [[0, -30], [0, 2]], 3, OUT, 0.35);
      paint(x, x => P.rr(x, -28, -12, 56, 10, 4), { ...LEATHER, lw: 4, sx: 1, sy: 2 });
      paint(x, x => P.blob(x, [[-30, -40], [-26, -56], [0, -60], [26, -56], [30, -40], [16, -34], [0, -38], [-16, -34]], 0.5), { ...FUR, lw: 5, sx: 3, sy: 4 });
      for (const [a, b] of [[-24, -42], [-10, -38], [10, -38], [24, -42]]) { P.poly(x, [[a - 4, b], [a, b + 7], [a + 4, b]], 1); x.fillStyle = FUR.h; x.fill(); }
      x.beginPath(); x.moveTo(-14, -40); x.quadraticCurveTo(0, -24, 14, -40); x.lineWidth = 2; x.strokeStyle = '#efe6d2'; x.stroke();
      for (const [a, b] of [[-10, -33], [10, -33]]) { P.poly(x, [[a - 2, b], [a, b + 7], [a + 2, b]], 1); x.fillStyle = '#efe6d2'; x.fill(); }
      if (t) gem(x, 0, -27, 4 + t, T.g); else { P.ell(x, 0, -27, 5, 5); x.fillStyle = '#c9a46a'; x.fill(); x.lineWidth = 2; x.strokeStyle = OUT; x.stroke(); }
      if (t >= 3) paint(x, x => P.rr(x, -6, -14, 12, 14, 3), { f: T.f, s: T.s, lw: 3, sx: 1, sy: 2 });
      if (t === 5) glow(x, 0, -27, 40, '#ff4f8b', 0.5);
    } else if (cls === 'rogue') {
      paint(x, body, { ...C, sx: 6, sy: 7, lw: 5.5 });
      // leather straps crossing
      x.save(); body(x); x.clip(); x.lineWidth = 9; x.strokeStyle = LEATHER.f; x.beginPath(); x.moveTo(-30, -50); x.lineTo(30, 4); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = OUT; x.globalAlpha = 0.5; x.beginPath(); x.moveTo(-30, -45); x.lineTo(28, 8); x.moveTo(-28, -55); x.lineTo(32, 0); x.stroke(); x.restore();
      paint(x, x => P.rr(x, -28, -12, 56, 10, 4), { ...LEATHER, lw: 4, sx: 1, sy: 2 });
      const bc = t ? T.f : '#9a9aa8';
      paint(x, x => P.rr(x, -7, -14, 14, 14, 3), { f: bc, s: dark(bc, 0.3), lw: 3, sx: 1, sy: 2 });
      if (t >= 2) gem(x, 0, -7, 4 + t * 0.8, T.g);
      // scarf
      paint(x, x => P.blob(x, [[-22, -54], [22, -54], [16, -42], [-18, -42]]), { f: '#2f2540', s: '#1f182c', lw: 4, sx: 1, sy: 2 });
      if (t === 5) glow(x, 0, -7, 36, '#ff4f8b', 0.5);
    } else if (cls === 'hunt') {
      paint(x, body, { ...C, sx: 6, sy: 7, lw: 5.5 });
      // leather vest front + quiver strap
      paint(x, x => P.poly(x, [[4, -52], [22, -52], [29, -14], [27, 6], [6, 6]], 8), { ...LEATHER, lw: 4.5, sx: 3, sy: 4 });
      x.save(); body(x); x.clip(); x.lineWidth = 7; x.strokeStyle = dark(LEATHER.f, 0.2); x.beginPath(); x.moveTo(22, -54); x.lineTo(-24, 4); x.stroke(); x.restore();
      paint(x, x => P.rr(x, -28, -12, 56, 10, 4), { f: t ? T.f : '#6a4530', s: t ? T.s : '#47291b', lw: 4, sx: 1, sy: 2 });
      if (t >= 2) gem(x, 14, -7, 4 + t * 0.8, T.g);
      if (t >= 3) paint(x, x => P.ell(x, 18, -44, 9, 7), { f: T.f, s: T.s, h: T.h, lw: 3.5, sx: 2, sy: 2 });
      if (t === 5) glow(x, 14, -7, 36, '#ff4f8b', 0.5);
    } else { // goblin vest
      paint(x, body, { ...(CLOTH[cls] || CLOTH.gob), sx: 6, sy: 7, lw: 5.5 });
      line(x, [[-14, -48], [-10, -18], [-16, 2]], 3); line(x, [[12, -48], [16, -20], [10, 2]], 3);
      paint(x, x => P.rr(x, -28, -12, 56, 10, 4), { ...LEATHER, lw: 4, sx: 1, sy: 2 });
    }
  });
}
// robe skirt (pivot hip) for heal/mage/shaman
export function skirt(cls, t) {
  const T = TIER[t], C = CLOTH[cls];
  return part(160, 120, 80, 30, x => {
    const sk = x => P.blob(x, [[-27, -6], [27, -6], [34, 20], [38, 38], [0, 42], [-38, 38], [-34, 20]], 0.4);
    paint(x, sk, { ...C, sx: 5, sy: 4, lw: 5.5 });
    curve(x, [-8, 0], [-12, 20], [-14, 38], 3, OUT, 0.35); curve(x, [12, 0], [16, 20], [18, 38], 3, OUT, 0.35);
    const tc = t ? T.f : (cls === 'heal' ? '#d9b65a' : dark(C.f, 0.3));
    x.save(); sk(x); x.clip(); x.fillStyle = tc; x.fillRect(-60, 32, 120, 20); x.restore();
    x.beginPath(); x.moveTo(-38, 32); x.quadraticCurveTo(0, 38, 38, 32); x.lineWidth = 3; x.strokeStyle = OUT; x.globalAlpha = 0.6; x.stroke(); x.globalAlpha = 1;
    sk(x); x.lineWidth = 5.5; x.strokeStyle = OUT; x.stroke();
  });
}

// ---------- limbs ----------
export function arm(cls, t, front) {
  const C = cls === 'tank' ? { f: TIER[t].f, s: TIER[t].s, h: TIER[t].h } : (CLOTH[cls] || CLOTH.gob);
  return part(100, 100, 50, 30, x => {
    const sl = x => P.poly(x, [[-10, -8], [10, -8], [9, 30], [-9, 30]], [9, 9, 6, 6]);
    if (GK(cls)) { paint(x, sl, { ...GOB, lw: 5, sx: 3, sy: 4 }); if (cls !== 'gob') paint(x, x => P.rr(x, -11, -9, 22, 12, 5), { ...(CLOTH[cls]), lw: 4, sx: 2, sy: 2 }); return; }
    paint(x, sl, { ...C, lw: 5, sx: 3, sy: 4 });
    if (cls === 'tank' && front) { // pauldron
      paint(x, x => P.blob(x, [[-17, 4], [-15, -12], [0, -19], [16, -12], [18, 4], [0, 8]]), { f: TIER[t].f, s: TIER[t].s, h: TIER[t].h, lw: 5, sx: 3, sy: 4, hl: x => { P.ell(x, -4, -10, 8, 3); x.fill(); } });
      if (t >= 3) for (const sx of [-8, 6]) paint(x, x => P.poly(x, [[sx - 4, -14], [sx, -28], [sx + 4, -14]], 1), { f: TIER[t].tr, s: TIER[t].s, lw: 3, sx: 1, sy: 1 });
      if (t >= 2) gem(x, 0, -4, 4, TIER[t].g);
    }
    if (cls === 'heal' || cls === 'mage' || cls === 'sham') { // wide cuff
      paint(x, x => P.poly(x, [[-11, 18], [11, 18], [14, 32], [-14, 32]], 4), { f: CLOTH[cls].f, s: CLOTH[cls].s, lw: 4.5, sx: 2, sy: 2 });
    }
  });
}
export function hand(cls) {
  const S = GK(cls) || cls === 'sham' ? GOB : cls === 'tank' ? { f: '#8b93a6', s: '#5f6678', h: '#c9cfdc' } : cls === 'rogue' ? { f: '#3a2c4f', s: '#271c38' } : SKIN;
  return part(60, 60, 30, 30, x => { paint(x, x => P.ell(x, 0, 5, 10, 10), { ...S, lw: 4.5, sx: 3, sy: 3 }); });
}
export function leg(cls, t) {
  const pants = cls === 'tank' ? { f: '#4c5f9a', s: '#33416d' } : GK(cls) || cls === 'sham' ? CLOTH.gob : cls === 'rogue' ? { f: '#3a2c4f', s: '#271c38' } : cls === 'hunt' ? { f: '#6b5a3e', s: '#4a3d29' } : cls === 'seer' ? { f: '#2a5a52', s: '#1c3e39' } : { f: '#5a4a6b', s: '#3d3049' };
  const boot = cls === 'tank' ? { f: TIER[t].f, s: TIER[t].s, h: TIER[t].h } : GK(cls) || cls === 'sham' ? GOB : LEATHER;
  return part(90, 90, 40, 20, x => {
    paint(x, x => P.rr(x, -10, -6, 20, 30, 7), { ...pants, lw: 5, sx: 3, sy: 3 });
    paint(x, x => P.poly(x, [[-11, 18], [9, 18], [11, 30], [22, 32], [22, 40], [-11, 40]], [5, 5, 4, 6, 4, 5]), { ...boot, lw: 5, sx: 3, sy: 3 });
  });
}

// ---------- weapons (pivot = grip) ----------
export function weapon(kind, t) {
  const T = TIER[t];
  if (kind === 'sword') return part(140, 260, 70, 180, x => {
    const L = 96 + t * 6;
    const blade = x => P.poly(x, [[-8, -10], [-9, -L + 14], [0, -L], [9, -L + 14], [8, -10]], [2, 4, 2, 4, 2]);
    const BF = t === 5 ? { f: '#f6f2ff', s: '#c7b9f0', h: '#ffffff' } : t >= 2 ? { f: lite(T.f, 0.35), s: T.s, h: '#ffffff' } : { f: '#d6dae4', s: '#9aa0b0', h: '#ffffff' };
    paint(x, blade, { ...BF, lw: 5, sx: 4, sy: 0, hl: x => { x.fillRect(-4, -L + 18, 3, L - 32); } });
    line(x, [[0, -14], [0, -L + 18]], 2.5, OUT, 0.35);
    if (t >= 3) { x.save(); blade(x); x.clip(); x.globalAlpha = 0.5; x.fillStyle = T.g; for (let i = 0; i < 3; i++) { P.ell(x, 0, -30 - i * 24, 3, 5); x.fill(); } x.restore(); }
    // guard
    const gw = 22 + t * 3;
    paint(x, x => P.blob(x, [[-gw, -14], [-gw * 0.4, -18], [0, -22], [gw * 0.4, -18], [gw, -14], [gw * 0.5, -6], [0, -8], [-gw * 0.5, -6]]), { f: t ? T.f : '#8d7356', s: t ? T.s : '#5f4a35', h: t ? T.h : '#b39778', lw: 4.5, sx: 2, sy: 3 });
    paint(x, x => P.rr(x, -5, -8, 10, 30, 4), { ...LEATHER, lw: 4, sx: 2, sy: 2 });
    paint(x, x => P.ell(x, 0, 26, 7, 7), { f: t ? T.f : '#8d7356', s: t ? T.s : '#5f4a35', lw: 4, sx: 2, sy: 2 });
    if (t >= 1) gem(x, 0, -14, 4 + t, T.g);
    if (t >= 4) glow(x, 0, -L / 2, L * 0.6, T.g, t === 5 ? 0.55 : 0.35);
  });
  if (kind === 'shield') return part(160, 180, 80, 80, x => {
    const sh = x => P.blob(x, [[-30, -36], [0, -42], [30, -36], [32, 0], [20, 30], [0, 44], [-20, 30], [-32, 0]], 0.45);
    const face = t ? { f: T.f, s: T.s, h: T.h } : { f: '#9a7550', s: '#6c4e33', h: '#c69e72' };
    paint(x, sh, { ...face, lw: 5.5, sx: 6, sy: 7, hl: x => { P.ell(x, -12, -24, 10, 6, -0.5); x.fill(); } });
    // inner field in class colour
    const inner = x => P.blob(x, [[-21, -27], [0, -32], [21, -27], [22, 0], [13, 22], [0, 32], [-13, 22], [-22, 0]], 0.45);
    paint(x, inner, { ...CLOTH.tank, lw: 3.5, sx: 3, sy: 4 });
    // emblem
    const ec = t >= 4 ? T.tr : t ? T.f : '#d9d2c2';
    x.save(); x.translate(0, -2); P.poly(x, [[0, -18], [6, -6], [18, -4], [8, 4], [12, 18], [0, 10], [-12, 18], [-8, 4], [-18, -4], [-6, -6]], 2); x.fillStyle = ec; x.fill(); x.lineWidth = 3; x.strokeStyle = OUT; x.stroke(); x.restore();
    if (t >= 2) gem(x, 0, -2, 4 + t, T.g);
    if (t >= 3) for (const [a, b] of [[-30, -36], [30, -36], [0, 44]]) { P.ell(x, a * 0.92, b * 0.92, 4, 4); x.fillStyle = T.tr; x.fill(); x.lineWidth = 2.5; x.strokeStyle = OUT; x.stroke(); }
    if (t === 5) glow(x, 0, 0, 70, '#ff4f8b', 0.4);
  });
  if (kind === 'staff' || kind === 'wand') return part(160, 360, 80, 200, x => {
    const L = kind === 'staff' ? 132 : 118;
    paint(x, x => P.rr(x, -5, -L + 30, 10, L + 10, 5), { ...WOOD, lw: 4.5, sx: 2, sy: 0, hl: x => x.fillRect(-3, -L + 34, 2, L - 10) });
    curve(x, [-5, -40], [0, -44], [5, -38], 2.5); curve(x, [-5, 0], [0, -4], [5, 2], 2.5);
    const top = -L + 22;
    const oc = kind === 'staff' ? (t ? T.g : '#9fe6ff') : (t ? T.g : '#ffb36b');
    if (kind === 'staff') {
      // crescent holder
      paint(x, x => { x.beginPath(); x.arc(0, top - 14, 20, Math.PI * 0.15, Math.PI * 0.85, true); x.arc(0, top - 22, 14, Math.PI * 0.8, Math.PI * 0.2, false); x.closePath(); }, { f: t ? T.f : '#d9b65a', s: t ? T.s : '#a88c3a', lw: 4.5, sx: 2, sy: 2 });
      if (t >= 3) for (const sg of [-1, 1]) paint(x, x => P.blob(x, [[sg * 14, top - 18], [sg * 40, top - 40], [sg * 36, top - 22], [sg * 44, top - 16], [sg * 22, top - 8]]), { f: T.tr, s: '#cbbf9e', lw: 3.5, sx: 1, sy: 2 });
      if (t >= 3) glow(x, 0, top - 22, 22 + t * 3, oc, 0.45);
      P.poly(x, [[0, top - 42], [10, top - 24], [0, top - 6], [-10, top - 24]], 3); x.fillStyle = oc; x.fill(); x.lineWidth = 4; x.strokeStyle = OUT; x.stroke();
      x.fillStyle = '#fff'; x.globalAlpha = 0.8; P.poly(x, [[-2, top - 36], [4, top - 26], [-2, top - 26]], 0); x.fill(); x.globalAlpha = 1;
    } else {
      paint(x, x => P.blob(x, [[-12, top + 6], [-16, top - 14], [-6, top - 30], [6, top - 30], [16, top - 14], [12, top + 6]]), { f: t ? T.f : '#7a5a8c', s: t ? T.s : '#553d63', lw: 4.5, sx: 2, sy: 2 });
      if (t >= 3) glow(x, 0, top - 22, 22 + t * 3, oc, 0.5);
      P.ell(x, 0, top - 22, 12, 12); x.fillStyle = oc; x.fill(); x.lineWidth = 4; x.strokeStyle = OUT; x.stroke();
      x.fillStyle = '#fff'; x.globalAlpha = 0.8; P.ell(x, -4, top - 26, 4, 3); x.fill(); x.globalAlpha = 1;
      if (t >= 4) for (const a of [0, 2.1, 4.2]) { P.ell(x, Math.cos(a) * 22, top - 22 + Math.sin(a) * 22, 3, 3); x.fillStyle = T.tr; x.fill(); }
    }
  });
  if (kind === 'dagger') return part(80, 140, 40, 90, x => {
    const L = 46 + t * 3;
    const BF = t === 5 ? { f: '#f6f2ff', s: '#c7b9f0', h: '#ffffff' } : t >= 2 ? { f: lite(T.f, 0.35), s: T.s, h: '#fff' } : { f: '#d6dae4', s: '#9aa0b0', h: '#fff' };
    paint(x, x => P.blob(x, [[-6, -8], [-7, -L * 0.6], [2, -L], [7, -L * 0.6], [6, -8]], 0.35), { ...BF, lw: 4.5, sx: 3, sy: 0 });
    paint(x, x => P.rr(x, -14, -12, 28, 7, 3), { f: t ? T.f : '#6b5a7a', s: t ? T.s : '#4a3d55', lw: 4, sx: 1, sy: 2 });
    paint(x, x => P.rr(x, -4, -6, 8, 20, 3), { f: '#3a2c4f', s: '#271c38', lw: 3.5, sx: 1, sy: 1 });
    if (t >= 2) gem(x, 0, -9, 3 + t * 0.6, T.g);
    if (t >= 4) glow(x, 0, -L / 2, 34, T.g, 0.45);
  });
  if (kind === 'bow') return part(160, 240, 80, 120, x => {
    const L = 46 + t * 2, bc = t ? { f: T.f, s: T.s, h: T.h } : WOOD;
    // limbs: bow opens to the left (string on the left, facing right)
    const limb = x => { x.beginPath(); x.moveTo(-26, -L); x.quadraticCurveTo(26, -L * 0.6, 8, 0); x.quadraticCurveTo(26, L * 0.6, -26, L); x.lineTo(-20, L - 2); x.quadraticCurveTo(14, L * 0.6, 0, 0); x.quadraticCurveTo(14, -L * 0.6, -20, -L + 2); x.closePath(); };
    x.beginPath(); x.moveTo(-23, -L + 3); x.lineTo(-23, L - 3); x.lineWidth = 4.5; x.strokeStyle = OUT; x.stroke(); x.lineWidth = 2; x.strokeStyle = '#efe6d2'; x.stroke();
    paint(x, limb, { ...bc, lw: 4.5, sx: 2, sy: 2 });
    paint(x, x => P.rr(x, -3, -10, 14, 20, 5), { ...LEATHER, lw: 4, sx: 1, sy: 2 });
    if (t >= 2) { gem(x, 4, -L * 0.62, 4 + t * 0.6, T.g); gem(x, 4, L * 0.62, 4 + t * 0.6, T.g); }
    if (t >= 4) for (const sg of [-1, 1]) paint(x, x => P.blob(x, [[-24, sg * L], [-40, sg * (L + 14)], [-14, sg * (L + 6)]]), { f: T.tr, s: '#cbbf9e', lw: 3, sx: 1, sy: 1 });
    if (t === 5) glow(x, 4, 0, 80, '#ff4f8b', 0.4);
  });
  if (kind === 'pick') return part(160, 200, 80, 120, x => {
    paint(x, x => P.rr(x, -4, -76, 9, 96, 4), { ...WOOD, lw: 4.5, sx: 2, sy: 0 });
    paint(x, x => { x.beginPath(); x.moveTo(-40, -58); x.quadraticCurveTo(0, -92, 42, -60); x.quadraticCurveTo(0, -78, -40, -58); x.closePath(); }, { f: '#a7abb8', s: '#777b8c', h: '#e4e7ef', lw: 4.5, sx: 2, sy: 3 });
  });
  if (kind === 'greatsword') return part(180, 340, 90, 240, x => {
    const L = 136 + t * 6, BF = t === 5 ? { f: '#f6f2ff', s: '#c7b9f0', h: '#ffffff' } : t >= 2 ? { f: lite(T.f, 0.35), s: T.s, h: '#fff' } : { f: '#d6dae4', s: '#9aa0b0', h: '#fff' };
    const blade = x => P.poly(x, [[-13, -12], [-14, -L + 22], [0, -L], [14, -L + 22], [13, -12]], [2, 5, 2, 5, 2]);
    paint(x, blade, { ...BF, lw: 5.5, sx: 6, sy: 0, hl: x => x.fillRect(-7, -L + 26, 4, L - 44) });
    line(x, [[0, -16], [0, -L + 26]], 3, OUT, 0.35);
    if (t >= 3) { x.save(); blade(x); x.clip(); x.globalAlpha = 0.5; x.fillStyle = T.g; for (let i = 0; i < 4; i++) { P.poly(x, [[0, -36 - i * 26], [5, -28 - i * 26], [0, -20 - i * 26], [-5, -28 - i * 26]], 0); x.fill(); } x.restore(); }
    const gw = 34 + t * 3;
    paint(x, x => P.blob(x, [[-gw, -16], [-gw * 0.5, -22], [0, -26], [gw * 0.5, -22], [gw, -16], [gw * 0.5, -8], [0, -10], [-gw * 0.5, -8]]), { f: t ? T.f : '#8d7356', s: t ? T.s : '#5f4a35', lw: 5, sx: 2, sy: 3 });
    paint(x, x => P.rr(x, -6, -10, 12, 48, 5), { ...LEATHER, lw: 4.5, sx: 2, sy: 2 });
    paint(x, x => P.ell(x, 0, 42, 9, 9), { f: t ? T.f : '#8d7356', s: t ? T.s : '#5f4a35', lw: 4, sx: 2, sy: 2 });
    if (t >= 1) gem(x, 0, -17, 5 + t, T.g);
    if (t >= 4) glow(x, 0, -L / 2, L * 0.55, T.g, t === 5 ? 0.5 : 0.32);
  });
  if (kind === 'scepter') return part(180, 360, 90, 200, x => {
    paint(x, x => P.rr(x, -5, -96, 10, 126, 5), { f: '#e8c76a', s: '#b08a34', h: '#fff2c0', lw: 4.5, sx: 2, sy: 0 });
    const sc = t ? T.f : '#f2cf5a', ss = t ? T.s : '#b8902e';
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; paint(x, x => P.poly(x, [[Math.cos(a) * 14, -112 + Math.sin(a) * 14], [Math.cos(a + 0.2) * 28, -112 + Math.sin(a + 0.2) * 28], [Math.cos(a + 0.4) * 14, -112 + Math.sin(a + 0.4) * 14]], 1), { f: sc, s: ss, lw: 3, sx: 1, sy: 1 }); }
    glow(x, 0, -112, 40 + t * 6, t ? T.g : '#ffe08a', 0.55);
    paint(x, x => P.ell(x, 0, -112, 15, 15), { f: '#fff3c4', s: sc, lw: 4.5, sx: 3, sy: 3 });
    if (t >= 2) gem(x, 0, -112, 6 + t * 0.6, T.g);
    paint(x, x => P.ell(x, 0, -88, 9, 5), { f: sc, s: ss, lw: 3.5, sx: 1, sy: 2 });
  });
  if (kind === 'icestaff') return part(180, 380, 90, 220, x => {
    paint(x, x => P.rr(x, -5, -104, 10, 136, 5), { f: '#9fb6c8', s: '#6c8496', h: '#e1eef7', lw: 4.5, sx: 2, sy: 0 });
    const ic = '#c9eeff';
    glow(x, 0, -124, 46 + t * 6, '#9fe8ff', 0.5);
    for (const [dx, h, a] of [[-8, 26, -0.35], [0, 44, 0], [9, 30, 0.35]]) { x.save(); x.translate(dx, -106); x.rotate(a); paint(x, x => P.poly(x, [[-6, 0], [-5, -h * 0.7], [0, -h], [5, -h * 0.7], [6, 0]], 1.5), { f: ic, s: '#6fb6d8', h: '#ffffff', lw: 4, sx: 2, sy: 0, hl: x => x.fillRect(-3, -h * 0.7, 2, h * 0.6) }); x.restore(); }
    if (t >= 2) gem(x, 0, -100, 4 + t * 0.6, T.g);
  });
  if (kind === 'stonemace') return part(180, 280, 90, 140, x => {
    paint(x, x => P.rr(x, -5, -84, 10, 112, 5), { ...WOOD, lw: 4.5, sx: 2, sy: 0 });
    paint(x, x => P.blob(x, [[-24, -88], [-20, -112], [0, -122], [22, -112], [26, -90], [12, -78], [-12, -78]], 0.5), { f: '#9a8f86', s: '#6b625c', h: '#d6cec5', lw: 5, sx: 4, sy: 5, hl: x => { P.ell(x, -8, -110, 8, 4, -0.4); x.fill(); } });
    line(x, [[-22, -96], [24, -98]], 4, '#a07a4a', 0.9); line(x, [[-18, -86], [22, -86]], 4, '#a07a4a', 0.9);
    const rc = t ? T.g : '#ffcf4a'; x.save(); x.globalAlpha = 0.9; line(x, [[-6, -112], [0, -104], [6, -112]], 3, rc, 1); x.restore();
    if (t >= 3) glow(x, 0, -100, 40, rc, 0.45);
  });
  if (kind === 'springstaff') return part(180, 380, 90, 220, x => {
    paint(x, x => { x.beginPath(); x.moveTo(-4, 30); x.quadraticCurveTo(-10, -40, 4, -96); x.lineTo(12, -94); x.quadraticCurveTo(-2, -40, 6, 30); x.closePath(); }, { ...WOOD, lw: 4.5, sx: 2, sy: 0 });
    for (const sg of [-1, 1]) paint(x, x => P.blob(x, [[6, -96], [6 + sg * 18, -112], [6 + sg * 14, -134], [6 + sg * 8, -118]]), { ...WOOD, lw: 3.5, sx: 1, sy: 1 });
    const oc = t ? T.g : '#7dffd0'; glow(x, 6, -120, 40 + t * 6, oc, 0.7);
    paint(x, x => P.ell(x, 6, -120, 12, 12), { f: lite(oc, 0.45), s: oc, h: '#ffffff', lw: 4, sx: 2, sy: 2, hl: x => { P.ell(x, 2, -124, 4, 3); x.fill(); } });
    for (const [a, b] of [[-4, -100], [16, -104]]) { P.ell(x, a, b, 2.5, 3.5); x.fillStyle = '#9fe8ff'; x.fill(); }
  });
  if (kind === 'hammer') return part(200, 260, 100, 140, x => {
    paint(x, x => P.rr(x, -5, -96, 10, 120, 5), { ...WOOD, lw: 4.5, sx: 2, sy: 0, hl: x => x.fillRect(-3, -92, 2, 110) });
    paint(x, x => P.rr(x, -34, -128, 68, 40, 9), { f: '#9aa0ae', s: '#686d7a', h: '#d9dde6', lw: 5, sx: 5, sy: 6, hl: x => { x.fillRect(-28, -124, 40, 5); } });
    paint(x, x => P.rr(x, -38, -122, 10, 28, 3), { f: '#6b5a48', s: '#4a3e31', lw: 3.5, sx: 1, sy: 1 }); paint(x, x => P.rr(x, 28, -122, 10, 28, 3), { f: '#6b5a48', s: '#4a3e31', lw: 3.5, sx: 1, sy: 1 });
  });
  if (kind === 'totem') return part(180, 360, 90, 190, x => {
    paint(x, x => P.rr(x, -5, -118, 10, 140, 5), { ...WOOD, lw: 4.5, sx: 2, sy: 0 });
    paint(x, x => P.blob(x, [[-16, -120], [-14, -146], [0, -154], [14, -146], [16, -120], [6, -112], [-6, -112]]), { f: '#efe5cf', s: '#c2b28f', lw: 4.5, sx: 2, sy: 3 });
    x.fillStyle = OUT; P.ell(x, -5, -132, 4, 5); x.fill(); P.ell(x, 6, -132, 4, 5); x.fill();
    for (const [a, c] of [[-1, '#e65a4a'], [1, '#5fd0c0']]) paint(x, x => P.blob(x, [[a * 6, -104], [a * 22, -90], [a * 20, -70], [a * 10, -84]]), { f: c, s: dark(c, 0.3), lw: 3.5, sx: 1, sy: 2 });
  });
}
export function quiver(t) {
  const T = TIER[t];
  return part(120, 140, 60, 70, x => {
    for (const [ax, c] of [[-8, '#d9d2c2'], [0, t ? T.c : '#d9d2c2'], [8, '#d9d2c2']]) { line(x, [[ax, -10], [ax + 2, -46]], 3, '#7a4f33', 1); paint(x, x => P.poly(x, [[ax - 5, -44], [ax + 2, -60], [ax + 8, -44]], 1), { f: c, s: dark(c, 0.3), lw: 3, sx: 1, sy: 1 }); }
    paint(x, x => P.rr(x, -14, -16, 28, 58, 8), { ...LEATHER, lw: 5, sx: 3, sy: 4 });
    paint(x, x => P.rr(x, -15, -16, 30, 9, 4), { f: t ? T.f : '#5c3a24', s: t ? T.s : '#3d2617', lw: 4, sx: 1, sy: 1 });
  });
}
export function cape(t) {
  const T = TIER[t], c = t >= 4 ? T.c : '#a33c3c';
  return part(140, 140, 70, 20, x => {
    paint(x, x => P.blob(x, [[-24, -6], [22, -6], [20, 30], [10, 64], [-14, 70], [-34, 60], [-30, 24]], 0.4), { f: c, s: dark(c, 0.35), h: lite(c, 0.3), lw: 5, sx: 6, sy: 4 });
    curve(x, [-8, 6], [-14, 34], [-18, 64], 3, OUT, 0.3);
  });
}
export function shadow() {
  return part(140, 60, 70, 30, x => { P.ell(x, 0, 0, 40, 12); x.fillStyle = 'rgba(10,6,20,0.38)'; x.fill(); });
}

// ---------- boss: Кристалоріг (quadruped, own rig) ----------
const STONE = { f: '#5f5574', s: '#40364f', h: '#9086a8' };
const CRY = { f: '#80f2ec', s: '#2fb0c2', h: '#e8fffd' };
function crystal(x, cx, cy, w, h, ang = 0, C = CRY) {
  x.save(); x.translate(cx, cy); x.rotate(ang);
  paint(x, x => P.poly(x, [[-w / 2, 0], [-w * 0.42, -h * 0.72], [0, -h], [w * 0.42, -h * 0.72], [w / 2, 0]], [2, 3, 2, 3, 2]), { ...C, lw: 4.5, sx: w * 0.18, sy: 0, hl: x => { x.globalAlpha = 0.85; P.poly(x, [[-w * 0.3, -h * 0.1], [-w * 0.26, -h * 0.66], [-w * 0.05, -h * 0.82], [-w * 0.1, -h * 0.1]], 0); x.fill(); x.globalAlpha = 1; } });
  line(x, [[0, -h + 6], [0, -4]], 2, OUT, 0.35);
  x.restore();
}
export function bossPart(k) {
  if (k === 'body') return part(420, 300, 210, 160, x => {
    const b = x => P.blob(x, [[-150, 10], [-130, -50], [-60, -82], [40, -86], [120, -60], [150, -6], [128, 44], [40, 66], [-70, 62], [-138, 44]], 0.5);
    paint(x, b, { ...STONE, lw: 6, sx: 12, sy: 16, hl: x => { P.ell(x, -30, -62, 70, 12, -0.05); x.globalAlpha = 0.55; x.fill(); x.globalAlpha = 1; } });
    // rock plates / cracks
    curve(x, [-90, -40], [-70, 0], [-96, 40], 4, OUT, 0.35); curve(x, [10, -70], [24, -20], [6, 40], 4, OUT, 0.35); curve(x, [80, -50], [96, -10], [86, 30], 4, OUT, 0.35);
    // glowing veins
    x.save(); b(x); x.clip(); x.lineWidth = 4; x.strokeStyle = CRY.f; x.globalAlpha = 0.8;
    x.beginPath(); x.moveTo(-120, 20); x.lineTo(-80, 8); x.lineTo(-60, 30); x.lineTo(-20, 18); x.moveTo(40, 30); x.lineTo(70, 14); x.lineTo(110, 24); x.stroke(); x.restore();
    // belly
    x.save(); b(x); x.clip(); x.fillStyle = dark(STONE.f, 0.35); P.ell(x, -10, 70, 140, 34); x.fill(); x.restore(); b(x); x.lineWidth = 6; x.strokeStyle = OUT; x.stroke();
  });
  if (k === 'crystals' || k === 'crystals_b') return part(360, 260, 180, 180, x => {
    const broken = k === 'crystals_b';
    const list = [[-90, -4, 34, 70, -0.35], [-40, -10, 44, 110, -0.12], [14, -8, 40, 92, 0.12], [60, -2, 30, 64, 0.35], [-64, 2, 24, 46, -0.6]];
    for (const [cx, cy, w, h, a] of list) crystal(x, cx, cy, w, broken ? h * 0.32 : h, a);
    if (!broken) glow(x, -20, -50, 110, CRY.f, 0.35);
  });
  if (k === 'head') return part(260, 240, 80, 130, x => {
    // pivot = neck (left side). Head faces right.
    x.scale(1.18, 1.18); const h = x => P.blob(x, [[-20, -30], [20, -58], [80, -56], [128, -30], [146, 6], [132, 34], [80, 44], [20, 40], [-16, 20]], 0.5);
    paint(x, h, { ...STONE, lw: 6, sx: 8, sy: 12, hl: x => { P.ell(x, 50, -46, 40, 8, -0.05); x.globalAlpha = 0.6; x.fill(); x.globalAlpha = 1; } });
    // jaw line + teeth
    x.beginPath(); x.moveTo(40, 24); x.quadraticCurveTo(100, 36, 140, 16); x.lineWidth = 4; x.strokeStyle = OUT; x.stroke();
    for (const tx of [70, 92, 114]) { P.poly(x, [[tx, 27], [tx + 6, 40], [tx + 12, 25]], 1); x.fillStyle = '#efe7d8'; x.fill(); x.lineWidth = 2.5; x.stroke(); }
    // brow ridge + glowing eye
    paint(x, x => P.blob(x, [[50, -36], [104, -40], [118, -22], [70, -20]], 0.4), { f: dark(STONE.f, 0.15), s: STONE.s, lw: 4.5, sx: 2, sy: 4 });
    glow(x, 98, -10, 34, CRY.f, 0.9);
    P.ell(x, 98, -10, 11, 8, -0.2); x.fillStyle = CRY.h; x.fill(); x.lineWidth = 3.5; x.strokeStyle = OUT; x.stroke();
    P.ell(x, 101, -10, 4, 5); x.fillStyle = '#16384a'; x.fill();
    // ear crystal
    crystal(x, 14, -40, 20, 34, -0.7);
  });
  if (k === 'horn' || k === 'horn_b') return part(240, 260, 80, 200, x => {
    if (k === 'horn') { glow(x, 40, -90, 90, CRY.f, 0.45); crystal(x, 0, 0, 52, 170, 0.42); crystal(x, -12, 2, 26, 70, -0.2); }
    else {
      x.save(); x.rotate(0.42);
      paint(x, x => P.poly(x, [[-26, 0], [-22, -40], [-8, -52], [4, -38], [14, -56], [26, -30], [26, 0]], 2), { ...CRY, lw: 4.5, sx: 4, sy: 0 });
      x.restore(); crystal(x, -12, 2, 26, 50, -0.2);
    }
  });
  if (k === 'leg') return part(160, 200, 80, 30, x => {
    paint(x, x => P.poly(x, [[-26, -10], [26, -10], [24, 60], [34, 84], [-30, 84], [-24, 60]], [12, 12, 6, 8, 8, 6]), { ...STONE, lw: 6, sx: 6, sy: 6 });
    for (const cx of [-18, 0, 18]) { P.poly(x, [[cx - 7, 84], [cx + 2, 98], [cx + 9, 84]], 1); x.fillStyle = '#efe7d8'; x.fill(); x.lineWidth = 3; x.strokeStyle = OUT; x.stroke(); }
    line(x, [[-20, 40], [18, 46]], 3, OUT, 0.35);
  });
  if (k === 'tail') return part(260, 160, 30, 80, x => {
    paint(x, x => P.blob(x, [[0, -22], [70, -20], [130, -6], [150, 6], [126, 16], [60, 20], [0, 22]], 0.5), { ...STONE, lw: 6, sx: 6, sy: 8 });
    crystal(x, 116, 8, 22, 44, Math.PI - 0.3); crystal(x, 90, 14, 18, 32, Math.PI - 0.1);
  });
  if (k === 'shadow') return part(420, 120, 210, 60, x => { P.ell(x, 0, 0, 170, 34); x.fillStyle = 'rgba(10,6,20,0.4)'; x.fill(); });
}

// ---------- wolf (hunter pet) on the quadruped rig ----------
export function wolfPart(k) {
  if (k === 'body') return part(420, 260, 210, 140, x => {
    const b = x => P.blob(x, [[-130, 0], [-110, -42], [-40, -58], [50, -60], [118, -40], [134, 0], [104, 34], [20, 40], [-70, 38], [-124, 26]], 0.5);
    paint(x, b, { ...FURW, lw: 6, sx: 10, sy: 12, hl: x => { P.ell(x, -10, -46, 70, 10); x.globalAlpha = 0.5; x.fill(); x.globalAlpha = 1; } });
    x.save(); b(x); x.clip(); x.fillStyle = '#efe8e0'; P.ell(x, 10, 40, 110, 22); x.fill(); x.restore(); b(x); x.lineWidth = 6; x.strokeStyle = OUT; x.stroke();
    for (const [a, c] of [[-100, -40], [-60, -54], [-20, -58], [20, -58], [60, -54]]) { P.poly(x, [[a - 7, c + 4], [a, c - 10], [a + 7, c + 4]], 1); x.fillStyle = FURW.s; x.fill(); }
  });
  if (k === 'head') return part(300, 240, 70, 130, x => {
    for (const ex of [18, 52]) paint(x, x => P.poly(x, [[ex - 14, -40], [ex, -92], [ex + 16, -38]], 3), { ...FURW, lw: 5, sx: 2, sy: 3, detail: x => { P.poly(x, [[ex - 5, -44], [ex + 1, -76], [ex + 7, -44]], 1); x.fillStyle = '#d98a7a'; x.fill(); } });
    const h = x => P.blob(x, [[-20, -20], [10, -50], [60, -52], [100, -30], [168, -14], [176, 4], [150, 22], [90, 30], [30, 34], [-12, 18]], 0.5);
    paint(x, h, { ...FURW, lw: 6, sx: 6, sy: 9, hl: x => { P.ell(x, 50, -40, 34, 8, -0.1); x.globalAlpha = 0.5; x.fill(); x.globalAlpha = 1; } });
    x.save(); h(x); x.clip(); x.fillStyle = '#efe8e0'; P.ell(x, 120, 24, 60, 14); x.fill(); x.restore(); h(x); x.lineWidth = 6; x.strokeStyle = OUT; x.stroke();
    P.ell(x, 172, -6, 9, 7); x.fillStyle = OUT; x.fill();
    P.ell(x, 84, -24, 9, 7, -0.2); x.fillStyle = '#ffcf4a'; x.fill(); x.lineWidth = 3; x.strokeStyle = OUT; x.stroke(); P.ell(x, 86, -24, 3, 5); x.fillStyle = OUT; x.fill();
    x.beginPath(); x.moveTo(110, 16); x.quadraticCurveTo(140, 22, 168, 12); x.lineWidth = 3.5; x.strokeStyle = OUT; x.stroke();
    P.poly(x, [[150, 14], [154, 24], [158, 14]], 0); x.fillStyle = '#fff'; x.fill();
  });
  if (k === 'leg') return part(120, 160, 60, 20, x => {
    paint(x, x => P.poly(x, [[-16, -8], [16, -8], [12, 66], [22, 78], [-16, 80], [-12, 66]], [10, 10, 4, 6, 6, 4]), { ...FURW, lw: 5.5, sx: 4, sy: 4 });
    for (const cx2 of [-8, 4, 14]) { P.poly(x, [[cx2 - 3, 80], [cx2, 86], [cx2 + 3, 80]], 0); x.fillStyle = '#efe7d8'; x.fill(); }
  });
  if (k === 'tail') return part(260, 160, 30, 80, x => {
    paint(x, x => P.blob(x, [[0, -16], [60, -10], [120, 6], [160, 30], [128, 34], [70, 22], [0, 16]], 0.5), { ...FURW, lw: 5.5, sx: 5, sy: 7, detail: x => { P.ell(x, 146, 28, 14, 7); x.fillStyle = '#efe8e0'; x.fill(); } });
  });
  if (k === 'shadow') return part(360, 100, 180, 50, x => { P.ell(x, 0, 0, 140, 26); x.fillStyle = 'rgba(10,6,20,0.38)'; x.fill(); });
}
