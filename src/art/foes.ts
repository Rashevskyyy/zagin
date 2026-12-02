// @ts-nocheck
// Enemy parts for «Затоплений храм» and «Склеп Забутих». Same humanoid rig and conventions as parts.ts:
// every part is drawn upright, facing right, around its bone pivot, then auto-cropped.
import { P, paint, line, curve, glow, OUT, dark, lite } from './paint';
import { part, headShape, HC } from './parts';

export const FOE_KINDS = ['fish', 'siren', 'turtle', 'skel', 'ghost', 'ghoul'];
export const FOE_WEAPONS = ['trident', 'gtrident', 'coral', 'pearlstaff', 'hook', 'club', 'rustsword', 'skullstaff', 'sickle', 'cleaver', 'axe', 'runeblade'];

const FISH = { f: '#5fb3a6', s: '#3e8378', h: '#a6e0d3' };
const FIN = { f: '#e8836a', s: '#b0553f', h: '#ffc0ad' };
const SIREN = { f: '#c4e6f0', s: '#8cbccc', h: '#f0fbff' };
const NAGA = { f: '#9fdcd2', s: '#5fa89c', h: '#dff7f2' };
const TURT = { f: '#8fbf5a', s: '#5f8f3a', h: '#cbe79a' };
const BONE = { f: '#ece4cf', s: '#bcae8c', h: '#fffaf0' };
const GHOST = { f: '#cdf3ff', s: '#8ccbe6', h: '#ffffff' };
const GHOUL = { f: '#9aa883', s: '#6c7a5a', h: '#c9d4b4' };
const SKIN = { f: '#f8d6bb', s: '#e3a98c', h: '#fff1e4' };
const LEATHER = { f: '#7a4f33', s: '#55331f', h: '#a8754f' };
const WOOD = { f: '#a06a3e', s: '#74472a', h: '#cf9a66' };
const DRIFT = { f: '#9c8a74', s: '#6e5f4e', h: '#cbbba4' };
const GOLD = { f: '#f2c94c', s: '#b88a2a', h: '#fff0b0' };
const IRON = { f: '#9aa0ae', s: '#686d7a', h: '#d9dde6' };
const RUST = { f: '#a0785a', s: '#6e4e38', h: '#d1a882' };
const DIRON = { f: '#5a5670', s: '#3a3650', h: '#8f8aa8' };
const KELP = { f: '#4f9f6a', s: '#356f4a', h: '#8fd6a0' };
const DKELP = { f: '#2f7f74', s: '#1f5a52', h: '#6fc2b4' };
const CORAL = { f: '#ff8a7a', s: '#c95a52', h: '#ffd0c4' };
const PEARL = { f: '#f6f1ff', s: '#c9bfe6', h: '#ffffff' };
const CL = {
  deep: { f: '#3d5f86', s: '#2a4363', h: '#6f93bd' }, netter: { f: '#8a6a4a', s: '#5f452f', h: '#b89270' },
  siren: { f: '#3aa6a0', s: '#26726e', h: '#7fd8cf' }, priest: { f: '#2f6fb0', s: '#1f4a80', h: '#74a8e3' },
  naga: { f: '#2f8f9a', s: '#1f6470', h: '#6fc9d2' }, turtle: { f: '#d9c48a', s: '#a8925a', h: '#f3e6b8' },
  skel: { f: '#5a4a6b', s: '#3d3049', h: '#8a7a9c' }, necro: { f: '#3a2c4f', s: '#271c38', h: '#6b5590' },
  ghost: { f: '#bfeaff', s: '#86c4e0', h: '#ffffff' }, ghoul: { f: '#6b5a48', s: '#4a3e31', h: '#97866f' },
  exec: { f: '#2a2230', s: '#18131e', h: '#4a3f55' }, lord: { f: '#4a4560', s: '#302c40', h: '#7f7a99' },
};
const SKINOF = { deep: FISH, netter: FISH, siren: SIREN, priest: SIREN, naga: NAGA, turtle: TURT, skel: BONE, necro: BONE, lord: BONE, ghost: GHOST, ghoul: GHOUL, exec: SKIN };
const BONY = c => c === 'skel' || c === 'necro' || c === 'lord';
const RX = (x, h) => { P.ell(x, ...h); x.globalAlpha = 0.55; x.fill(); x.globalAlpha = 1; };

/* ---------------- heads ---------------- */
export function head(kind) {
  return part(240, 260, 120, 200, x => {
    const [cx, cy] = HC;
    const hl = x => RX(x, [cx - 18, cy - 26, 16, 9, -0.5]);
    if (kind === 'fish') {
      paint(x, x => P.blob(x, [[cx - 34, cy - 30], [cx - 30, cy - 66], [cx - 12, cy - 56], [cx - 2, cy - 84], [cx + 14, cy - 58], [cx + 28, cy - 66], [cx + 30, cy - 34]], 0.35), { ...FIN, lw: 4.5, sx: 2, sy: 3 });
      for (const [a, b] of [[-22, -62], [-2, -78], [18, -60]]) line(x, [[cx + a * 0.6, cy - 40], [cx + a, cy + b]], 2, OUT, 0.35);
      paint(x, x => P.blob(x, [[cx - 42, cy - 8], [cx - 80, cy - 30], [cx - 90, cy + 2], [cx - 76, cy + 22], [cx - 44, cy + 18]], 0.5), { ...FIN, lw: 4.5, sx: 2, sy: 2 });
      for (const [a, b] of [[-80, -22], [-86, 2], [-74, 18]]) line(x, [[cx - 46, cy + 4], [cx + a, cy + b]], 2, OUT, 0.35);
      paint(x, headShape, { ...FISH, lw: 5.5, sx: 7, sy: 9, hl, detail: x => {
        P.ell(x, cx + 20, cy + 40, 46, 22); x.fillStyle = '#cfeadc'; x.globalAlpha = 0.9; x.fill(); x.globalAlpha = 1;
        x.strokeStyle = FISH.s; x.lineWidth = 2.2; x.globalAlpha = 0.65;
        for (const [a, b] of [[-28, -28], [-14, -36], [0, -38], [-32, -12], [-20, -20], [-6, -26]]) { x.beginPath(); x.arc(cx + a, cy + b, 6, 0.2, Math.PI - 0.2); x.stroke(); }
        x.globalAlpha = 1; } });
      for (const gx of [-28, -20]) curve(x, [cx + gx, cy + 2], [cx + gx - 6, cy + 14], [cx + gx, cy + 26], 3, OUT, 0.5);
      x.beginPath(); x.moveTo(cx + 8, cy + 24); x.quadraticCurveTo(cx + 30, cy + 37, cx + 52, cy + 20); x.lineWidth = 3.5; x.strokeStyle = OUT; x.stroke();
      for (const [tx, ty] of [[18, 28], [28, 30], [38, 29]]) { P.poly(x, [[cx + tx - 3, cy + ty], [cx + tx, cy + ty - 6], [cx + tx + 3, cy + ty]], 0); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 1.4; x.strokeStyle = OUT; x.stroke(); }
    }
    if (kind === 'siren') {
      paint(x, x => P.blob(x, [[cx - 40, cy - 6], [cx - 72, cy - 30], [cx - 80, cy - 6], [cx - 68, cy + 14], [cx - 42, cy + 14]], 0.5), { f: '#9fd8e8', s: '#6aaec2', h: '#e6fbff', lw: 4.5, sx: 2, sy: 2 });
      for (const [a, b] of [[-72, -24], [-76, -4], [-66, 10]]) line(x, [[cx - 44, cy + 4], [cx + a, cy + b]], 2, OUT, 0.3);
      paint(x, headShape, { ...SIREN, lw: 5.5, sx: 7, sy: 9, hl });
      x.fillStyle = '#ff9fb4'; x.globalAlpha = 0.4; P.ell(x, cx + 6, cy + 20, 9, 5); x.fill(); P.ell(x, cx + 40, cy + 18, 6, 4.5); x.fill(); x.globalAlpha = 1;
      for (const k of [0, 6]) curve(x, [cx - 22 - k, cy + 10], [cx - 26 - k, cy + 18], [cx - 22 - k, cy + 26], 2.5, '#5f9fb2', 0.8);
      x.beginPath(); x.moveTo(cx + 22, cy + 28); x.quadraticCurveTo(cx + 28, cy + 32, cx + 34, cy + 27); x.lineWidth = 3; x.strokeStyle = OUT; x.stroke();
    }
    if (kind === 'turtle') {
      paint(x, headShape, { ...TURT, lw: 5.5, sx: 7, sy: 9, hl, detail: x => {
        x.fillStyle = TURT.s; x.globalAlpha = 0.55;
        for (const [a, b, r] of [[-24, -30, 9], [-4, -38, 8], [16, -32, 7], [-36, -10, 7], [-14, -18, 6]]) { P.poly(x, Array.from({ length: 6 }, (_, i) => [cx + a + Math.cos(i * 1.047) * r, cy + b + Math.sin(i * 1.047) * r]), 2); x.fill(); }
        x.globalAlpha = 1; } });
      paint(x, x => P.blob(x, [[cx + 22, cy + 18], [cx + 50, cy + 12], [cx + 62, cy + 24], [cx + 50, cy + 40], [cx + 24, cy + 38]], 0.5), { f: '#e2c66a', s: '#a8903a', h: '#fff0b0', lw: 4.5, sx: 2, sy: 3 });
      curve(x, [cx + 26, cy + 28], [cx + 44, cy + 24], [cx + 60, cy + 26], 3, OUT, 0.6);
    }
    if (kind === 'skel') {
      paint(x, headShape, { ...BONE, lw: 5.5, sx: 7, sy: 9, hl, detail: x => { x.fillStyle = BONE.s; x.globalAlpha = 0.55; P.ell(x, cx - 30, cy + 6, 9, 15); x.fill(); P.ell(x, cx + 26, cy + 40, 34, 12); x.fill(); x.globalAlpha = 1; } });
      P.poly(x, [[cx + 26, cy + 12], [cx + 32, cy + 24], [cx + 20, cy + 24]], 1.5); x.fillStyle = '#2a1d33'; x.fill();
      paint(x, x => P.rr(x, cx + 2, cy + 29, 46, 12, 4), { f: '#fffaf0', s: '#d8ccb0', lw: 3.5, sx: 1, sy: 2 });
      for (const tx of [12, 21, 30, 39]) line(x, [[cx + tx, cy + 30], [cx + tx, cy + 40]], 2, OUT, 0.6);
      line(x, [[cx - 12, cy - 46], [cx - 4, cy - 32], [cx - 14, cy - 22], [cx - 8, cy - 12]], 2.5, OUT, 0.55);
    }
    if (kind === 'ghost') {
      paint(x, headShape, { ...GHOST, lw: 5, sx: 7, sy: 9, out: '#3d5a80', hl });
      P.ell(x, cx + 30, cy + 28, 6, 8); x.fillStyle = '#1e2a40'; x.fill();
    }
    if (kind === 'ghoul') {
      paint(x, x => P.poly(x, [[cx - 40, cy - 8], [cx - 88, cy - 36], [cx - 72, cy - 18], [cx - 82, cy - 10], [cx - 44, cy + 16]], 6), { ...GHOUL, lw: 5, sx: 2, sy: 3 });
      paint(x, headShape, { ...GHOUL, lw: 5.5, sx: 7, sy: 9, hl, detail: x => { x.fillStyle = GHOUL.s; x.globalAlpha = 0.5; for (const [a, b, r] of [[-26, -20, 10], [10, -34, 7], [-34, 16, 8]]) { P.ell(x, cx + a, cy + b, r, r * 0.8); x.fill(); } x.globalAlpha = 1; } });
      line(x, [[cx - 20, cy - 40], [cx + 2, cy - 30]], 2.5, '#4a3038', 0.9);
      for (const k of [-16, -9, -2]) line(x, [[cx + k, cy - 40 + (k + 20) * 0.45], [cx + k + 3, cy - 30 + (k + 20) * 0.45]], 2, '#4a3038', 0.9);
      paint(x, x => P.blob(x, [[cx + 8, cy + 22], [cx + 52, cy + 14], [cx + 48, cy + 36], [cx + 14, cy + 38]], 0.4), { f: '#4a1c26', s: '#2c0f16', lw: 3.5, sx: 1, sy: 1 });
      x.fillStyle = '#f4ecd8';
      for (const tx of [16, 28, 40]) { P.poly(x, [[cx + tx - 3, cy + 21 - (tx - 16) * 0.12], [cx + tx, cy + 28], [cx + tx + 3, cy + 20 - (tx - 16) * 0.14]], 0); x.fill(); }
      for (const tx of [22, 34]) { P.poly(x, [[cx + tx - 3, cy + 37], [cx + tx, cy + 30], [cx + tx + 3, cy + 36]], 0); x.fill(); }
    }
  });
}
export function eyes(state, kind) {
  return part(240, 260, 120, 200, x => {
    const [cx, cy] = HC, E = [[cx + 12, cy + 4, 1], [cx + 38, cy + 2, 0.82]];
    for (const [ex, ey, k] of E) {
      if (state === 'x') { x.lineWidth = 3.5; x.strokeStyle = OUT; x.beginPath(); x.moveTo(ex - 6 * k, ey - 6 * k); x.lineTo(ex + 6 * k, ey + 6 * k); x.moveTo(ex + 6 * k, ey - 6 * k); x.lineTo(ex - 6 * k, ey + 6 * k); x.stroke(); continue; }
      if (kind === 'skel') {
        P.ell(x, ex, ey, 9 * k, 11 * k); x.fillStyle = '#1a1024'; x.fill();
        if (state === 'open') { glow(x, ex, ey + 1, 15 * k, '#9dffb5', 0.85); P.ell(x, ex, ey + 1, 3 * k, 3.6 * k); x.fillStyle = '#eafff0'; x.fill(); }
        continue;
      }
      if (state === 'closed') { x.beginPath(); x.moveTo(ex - 7 * k, ey + 1); x.quadraticCurveTo(ex, ey + 6 * k, ex + 7 * k, ey + 1); x.lineWidth = 3.5; x.strokeStyle = OUT; x.stroke(); continue; }
      if (kind === 'fish') {
        P.ell(x, ex, ey, 9.5 * k, 10.5 * k); x.fillStyle = '#ffe58a'; x.fill(); x.lineWidth = 3; x.strokeStyle = OUT; x.stroke();
        P.ell(x, ex + 1.5 * k, ey + 1, 2.6 * k, 7 * k); x.fillStyle = OUT; x.fill();
        x.fillStyle = '#fff'; P.ell(x, ex - 3.5 * k, ey - 4 * k, 2.4 * k, 2.4 * k); x.fill();
      } else if (kind === 'ghost') {
        P.ell(x, ex, ey, 7 * k, 12 * k); x.fillStyle = '#1e2a40'; x.fill();
        x.fillStyle = '#e8fbff'; P.ell(x, ex - 2 * k, ey - 5 * k, 2 * k, 2.4 * k); x.fill();
      } else if (kind === 'ghoul') {
        P.ell(x, ex, ey, 7.5 * k, 8 * k); x.fillStyle = '#f4e27a'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = OUT; x.stroke();
        P.ell(x, ex + 1, ey + 1, 2.4 * k, 2.4 * k); x.fillStyle = '#d6302f'; x.fill();
      } else {
        const iris = kind === 'siren' ? '#2fb0c2' : '#3a2a10';
        P.ell(x, ex, ey, 7.5 * k, 11 * k); x.fillStyle = OUT; x.fill();
        P.ell(x, ex, ey + 2.5 * k, 5.5 * k, 7 * k); x.fillStyle = iris; x.fill();
        x.fillStyle = '#fff'; P.ell(x, ex - 2.5 * k, ey - 4 * k, 3 * k, 3.4 * k); x.fill(); P.ell(x, ex + 2.5 * k, ey + 5 * k, 1.5 * k, 1.5 * k); x.fill();
        if (kind === 'siren') { x.lineWidth = 2.5; x.strokeStyle = OUT; x.beginPath(); x.moveTo(ex + 6 * k, ey - 8 * k); x.lineTo(ex + 10 * k, ey - 12 * k); x.stroke(); }
      }
    }
  });
}

/* ---------------- headgear / hair ---------------- */
function bangs(x, C) {
  paint(x, x => P.blob(x, [[-50, 10], [-52, -22], [-30, -48], [8, -52], [40, -40], [54, -14], [50, 4], [38, -12], [24, -22], [12, -6], [-4, -24], [-22, -8], [-34, 10]]), { ...C, lw: 5, sx: 4, sy: 6, hl: x => RX(x, [-6, -38, 22, 6, -0.2]) });
  curve(x, [-8, -44], [-2, -30], [4, -22], 2.5); curve(x, [22, -42], [26, -32], [26, -20], 2.5);
}
export function hairF(cls) {
  return part(300, 300, 150, 220, x => {
    const [cx, cy] = HC; x.translate(cx, cy);
    if (cls === 'deep') {
      for (const [a, b] of [[-34, 0], [-8, 8]]) paint(x, x => P.blob(x, [[a - 6, -48], [a + 10, -46], [a + 4, -24], [a - 10, 0 + b], [a - 18, 20 + b], [a - 24, 10 + b], [a - 14, -20]], 0.5), { ...KELP, lw: 4, sx: 2, sy: 3 });
      for (const [a, b, r] of [[-18, -46, 6], [-2, -50, 5], [-30, -38, 4.5]]) paint(x, x => P.poly(x, [[a - r, b + 2], [a - r * 0.5, b - r * 1.4], [a + r * 0.5, b - r * 1.4], [a + r, b + 2]], 2), { f: '#e6dcc4', s: '#b5a888', lw: 3, sx: 1, sy: 1 });
    }
    if (cls === 'netter') {
      const band = x => P.blob(x, [[-52, -2], [-48, -32], [-16, -52], [24, -50], [50, -30], [54, -8], [22, -18], [-18, -16]], 0.45);
      paint(x, band, { ...CL.netter, lw: 5, sx: 4, sy: 6, detail: x => { x.strokeStyle = '#4a3420'; x.lineWidth = 2; x.globalAlpha = 0.8; for (let k = -70; k < 70; k += 11) { x.beginPath(); x.moveTo(k, -60); x.lineTo(k + 40, 0); x.stroke(); x.beginPath(); x.moveTo(k + 40, -60); x.lineTo(k, 0); x.stroke(); } x.globalAlpha = 1; } });
      paint(x, x => P.blob(x, [[-64, -14], [-86, -24], [-82, -4], [-62, -2]]), { ...CL.netter, lw: 4, sx: 2, sy: 2 });
      x.beginPath(); x.arc(-44, 34, 7, -0.4, Math.PI * 1.1); x.lineWidth = 4.5; x.strokeStyle = OUT; x.stroke(); x.lineWidth = 2.2; x.strokeStyle = '#d9dde6'; x.stroke();
    }
    if (cls === 'siren') {
      bangs(x, KELP);
      paint(x, x => { x.beginPath(); for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6, r = i % 2 ? 9 : 13; x.lineTo(-30 + Math.cos(a) * r, -30 + Math.sin(a) * r); } x.closePath(); }, { f: '#ffb3c1', s: '#d77d92', h: '#ffe4ea', lw: 3.5, sx: 1, sy: 2 });
      for (const a of [-1, 0, 1]) line(x, [[-30, -30], [-30 + a * 9, -40]], 1.6, OUT, 0.5);
    }
    if (cls === 'priest' || cls === 'naga') {
      bangs(x, cls === 'naga' ? DKELP : KELP);
      if (cls === 'priest') {
        for (const [bx, h, a] of [[-26, 30, -0.45], [-8, 40, -0.15], [10, 44, 0.1], [28, 34, 0.4]]) {
          x.save(); x.translate(bx, -44); x.rotate(a);
          paint(x, x => P.blob(x, [[-4, 0], [-5, -h * 0.6], [-14, -h * 0.75], [-6, -h * 0.85], [0, -h], [6, -h * 0.7], [14, -h * 0.8], [5, -h * 0.5], [4, 0]], 0.4), { ...CORAL, lw: 3.5, sx: 1, sy: 2 });
          x.restore();
        }
        paint(x, x => { x.beginPath(); x.moveTo(-48, -20); x.quadraticCurveTo(2, -50, 54, -26); x.lineTo(54, -18); x.quadraticCurveTo(2, -40, -48, -12); x.closePath(); }, { ...GOLD, lw: 3.5, sx: 1, sy: 2 });
        paint(x, x => P.ell(x, 4, -38, 7, 7), { ...PEARL, lw: 3, sx: 1, sy: 2, hl: x => RX(x, [1, -41, 2.5, 2, 0]) });
        glow(x, 4, -38, 26, '#bfe9ff', 0.5);
      } else {
        paint(x, x => P.poly(x, [[-48, -18], [-46, -44], [-30, -34], [-20, -66], [-6, -40], [6, -76], [18, -42], [30, -66], [40, -36], [54, -44], [56, -16], [4, -30]], 2.5), { ...GOLD, lw: 4.5, sx: 2, sy: 3, hl: x => RX(x, [-12, -40, 14, 4, -0.2]) });
        for (const [px, py] of [[-20, -66], [6, -76], [30, -66]]) paint(x, x => P.ell(x, px, py, 5, 5), { ...PEARL, lw: 2.5, sx: 1, sy: 1 });
        for (const [px, py] of [[-28, -28], [4, -34], [36, -28]]) { P.poly(x, [[px, py - 6], [px + 5, py], [px, py + 6], [px - 5, py]], 1); x.fillStyle = '#3fd6c9'; x.fill(); x.lineWidth = 2; x.strokeStyle = OUT; x.stroke(); }
        glow(x, 6, -60, 50, '#ffe9a0', 0.35);
      }
    }
    if (cls === 'turtle') {
      for (const [a, b, r] of [[-20, -48, 7], [-4, -52, 6], [12, -48, 5]]) paint(x, x => P.poly(x, [[a - r, b + 3], [a - r * 0.4, b - r * 1.3], [a + r * 0.4, b - r * 1.3], [a + r, b + 3]], 2), { f: '#e6dcc4', s: '#b5a888', lw: 3, sx: 1, sy: 1 });
      paint(x, x => P.blob(x, [[-36, -40], [-28, -56], [-14, -48], [-18, -36]]), { f: '#ff9fb4', s: '#cc6f86', lw: 3, sx: 1, sy: 1 });
    }
    if (cls === 'skel') {
      const hel = x => P.poly(x, [[-56, 6], [-50, -30], [-24, -52], [14, -54], [44, -40], [56, -10], [58, 0], [-58, 8]], [6, 18, 20, 20, 18, 8, 4, 4]);
      paint(x, hel, { f: '#6e6a7a', s: '#4a4656', h: '#a8a4b8', lw: 5, sx: 5, sy: 6, hl: x => RX(x, [-14, -38, 18, 6, -0.35]), detail: x => { x.fillStyle = '#9a5a36'; x.globalAlpha = 0.7; for (const [a, b, r] of [[-30, -20, 7], [12, -36, 5], [34, -14, 6]]) { P.ell(x, a, b, r, r * 0.8); x.fill(); } x.globalAlpha = 1; } });
      paint(x, x => P.rr(x, -58, -6, 116, 9, 4), { f: '#5a5666', s: '#3a3646', lw: 4, sx: 1, sy: 2 });
      paint(x, x => P.rr(x, 22, -6, 9, 30, 3), { f: '#5a5666', s: '#3a3646', lw: 3.5, sx: 1, sy: 1 });
      line(x, [[-4, -50], [2, -38], [-6, -30]], 2.5, OUT, 0.6);
      for (const rx of [-40, -16, 8, 40]) { P.ell(x, rx, -1.5, 2, 2); x.fillStyle = OUT; x.fill(); }
    }
    if (cls === 'necro') {
      const C = CL.necro, hood = x => P.blob(x, [[-60, 36], [-62, -10], [-46, -46], [-6, -62], [34, -54], [58, -28], [62, 6], [50, 6], [32, -12], [6, -16], [-10, 2], [-14, 42]]);
      paint(x, hood, { ...C, lw: 5.5, sx: 6, sy: 8, hl: x => RX(x, [-14, -48, 24, 7, -0.3]) });
      x.save(); x.beginPath(); x.moveTo(50, 6); x.quadraticCurveTo(32, -16, 6, -16); x.quadraticCurveTo(-10, 2, -14, 42); x.lineWidth = 8; x.strokeStyle = '#120c1c'; x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#7dffa0'; x.globalAlpha = 0.8; x.stroke(); x.restore();
      x.beginPath(); x.moveTo(-60, 30); x.quadraticCurveTo(-64, -42, -6, -60); x.lineWidth = 4; x.strokeStyle = '#7dffa0'; x.globalAlpha = 0.7; x.stroke(); x.globalAlpha = 1;
      for (const [a, b] of [[-50, 20], [-54, 0], [-50, -20]]) paint(x, x => P.ell(x, a, b, 3.5, 3.5), { ...BONE, lw: 2, sx: 1, sy: 1 });
    }
    if (cls === 'lord') {
      for (const sg of [-1, 1]) paint(x, x => P.blob(x, [[sg * 30 + 6, -30], [sg * 58 + 6, -52], [sg * 70 + 6, -86], [sg * 56 + 6, -100], [sg * 54 + 6, -70], [sg * 34 + 6, -48]], 0.45), { f: '#3a3448', s: '#231f2e', h: '#6a6080', lw: 4.5, sx: 2, sy: 3 });
      const cr = x => P.poly(x, [[-48, -24], [-46, -50], [-34, -40], [-24, -74], [-10, -44], [4, -84], [18, -44], [32, -74], [42, -40], [54, -50], [56, -22], [4, -34]], 2);
      paint(x, cr, { ...DIRON, lw: 4.5, sx: 2, sy: 3, hl: x => RX(x, [-14, -42, 14, 4, -0.2]) });
      for (const [px, py, r] of [[4, -44, 6], [-26, -36, 4.5], [34, -36, 4.5]]) { P.poly(x, [[px, py - r * 1.3], [px + r, py], [px, py + r * 1.3], [px - r, py]], 1); x.fillStyle = '#b48cff'; x.fill(); x.lineWidth = 2.2; x.strokeStyle = OUT; x.stroke(); }
      glow(x, 4, -44, 40, '#b48cff', 0.6); glow(x, 4, -84, 24, '#b48cff', 0.5);
    }
    if (cls === 'ghost') {
      paint(x, x => P.blob(x, [[-30, -40], [-22, -66], [-10, -58], [-2, -92], [12, -62], [26, -76], [30, -42]], 0.45), { f: '#e6fbff', s: '#9ad8f0', lw: 3.5, sx: 2, sy: 3, out: '#3d5a80' });
      glow(x, 0, -60, 46, '#9fe8ff', 0.55);
    }
    if (cls === 'ghoul') {
      for (const [a, b, c] of [[-30, -40, -0.6], [-12, -50, -0.2], [6, -50, 0.2]]) { x.save(); x.translate(a, b); x.rotate(c); paint(x, x => P.blob(x, [[-4, 4], [-2, -16], [4, -22], [6, -10], [4, 6]]), { f: '#4a4038', s: '#2f2822', lw: 3, sx: 1, sy: 1 }); x.restore(); }
    }
    if (cls === 'exec') {
      const C = { f: '#6a1f2a', s: '#45121b', h: '#a8434f' };
      paint(x, x => P.blob(x, [[-36, -44], [-30, -82], [-14, -108], [-4, -80], [10, -50]], 0.4), { ...C, lw: 5, sx: 3, sy: 4 });
      const hood = x => P.blob(x, [[-58, 42], [-62, -6], [-50, -42], [-16, -60], [24, -58], [52, -38], [60, -6], [58, 30], [40, 50], [6, 52], [-30, 50]], 0.45);
      paint(x, hood, { ...C, lw: 5.5, sx: 6, sy: 8, hl: x => RX(x, [-16, -44, 22, 6, -0.3]) });
      for (const [ex, ey, rx, ry] of [[12, 4, 10, 8], [38, 2, 8, 7]]) { P.ell(x, ex, ey, rx, ry); x.fillStyle = '#12080c'; x.fill(); x.lineWidth = 3; x.strokeStyle = OUT; x.stroke(); P.ell(x, ex + 1, ey + 1, 2.6, 2.6); x.fillStyle = '#ff5a4a'; x.fill(); glow(x, ex + 1, ey + 1, 9, '#ff5a4a', 0.7); }
      line(x, [[12, 30], [44, 27]], 3, '#12080c', 0.7);
    }
  });
}
export function hairB(cls) {
  return part(300, 320, 150, 190, x => {
    const [cx, cy] = HC; x.translate(cx, cy);
    if (cls === 'siren' || cls === 'priest' || cls === 'naga') {
      const C = cls === 'naga' ? DKELP : KELP;
      paint(x, x => P.blob(x, [[-52, -24], [-30, -46], [20, -42], [42, -12], [30, 36], [14, 80], [-6, 104], [-26, 92], [-44, 110], [-62, 74], [-66, 20]], 0.5), { ...C, lw: 5, sx: 4, sy: 6, detail: x => { line(x, [[-40, 10], [-46, 70]], 2.5, OUT, 0.25); line(x, [[-18, 20], [-20, 84]], 2.5, OUT, 0.25); } });
      for (const [a, b] of [[-50, 60], [-18, 90]]) paint(x, x => P.blob(x, [[a, b], [a - 10, b + 14], [a + 2, b + 24], [a + 8, b + 10]]), { ...C, lw: 3, sx: 1, sy: 1 });
    }
    if (cls === 'necro') paint(x, x => P.blob(x, [[-50, -30], [-64, 0], [-70, 50], [-56, 80], [-36, 60], [-30, 10]]), { ...CL.necro, lw: 5, sx: 3, sy: 4 });
    if (cls === 'exec') paint(x, x => P.blob(x, [[-46, -20], [-62, 20], [-60, 60], [-40, 66], [-30, 20]]), { f: '#6a1f2a', s: '#45121b', lw: 5, sx: 3, sy: 4 });
  });
}

/* ---------------- torso (pivot hip) ---------------- */
const BODY = x => P.poly(x, [[-21, -52], [22, -52], [29, -14], [27, 6], [-27, 6], [-29, -14]], [12, 12, 10, 8, 8, 10]);
const BELT = (x, C) => paint(x, x => P.rr(x, -28, -12, 56, 10, 4), { ...C, lw: 4, sx: 1, sy: 2 });
export function torso(cls) {
  return part(180, 160, 90, 110, x => {
    const Sk = SKINOF[cls], C = CL[cls];
    if (cls === 'deep' || cls === 'netter') {
      paint(x, BODY, { ...FISH, sx: 6, sy: 7, lw: 5.5, detail: x => { P.ell(x, 6, -16, 18, 28); x.fillStyle = '#cfeadc'; x.fill(); x.strokeStyle = '#9ccab8'; x.lineWidth = 2; for (const y of [-36, -26, -16, -6]) { x.beginPath(); x.moveTo(-8, y); x.quadraticCurveTo(6, y + 4, 20, y); x.stroke(); } } });
      if (cls === 'deep') {
        x.save(); BODY(x); x.clip(); x.lineWidth = 10; x.strokeStyle = KELP.f; x.beginPath(); x.moveTo(-30, -52); x.lineTo(28, 6); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = KELP.s; x.beginPath(); x.moveTo(-30, -46); x.lineTo(26, 10); x.stroke(); x.restore();
        BELT(x, C);
        paint(x, x => { x.beginPath(); for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6, r = i % 2 ? 6 : 9; x.lineTo(Math.cos(a) * r, -6 + Math.sin(a) * r); } x.closePath(); }, { f: '#f2e6d0', s: '#c9b896', lw: 3, sx: 1, sy: 1 });
      } else {
        x.save(); BODY(x); x.clip(); x.strokeStyle = '#6e5038'; x.lineWidth = 2.2; for (let k = -60; k < 60; k += 10) { x.beginPath(); x.moveTo(k, -56); x.lineTo(k + 50, 8); x.stroke(); x.beginPath(); x.moveTo(k + 50, -56); x.lineTo(k, 8); x.stroke(); } x.restore();
        BELT(x, LEATHER); paint(x, x => P.rr(x, -6, -14, 12, 13, 3), { f: '#c9ccd6', s: '#8b8f9c', lw: 3, sx: 1, sy: 2 });
      }
    } else if (cls === 'siren' || cls === 'priest' || cls === 'necro') {
      paint(x, BODY, { ...C, sx: 6, sy: 7, lw: 5.5, hl: x => RX(x, [-8, -38, 10, 5, -0.4]) });
      const tc = cls === 'necro' ? '#7dffa0' : cls === 'priest' ? GOLD.f : '#f2e6d0';
      x.beginPath(); x.moveTo(-16, -52); x.lineTo(2, -26); x.lineTo(18, -52); x.lineWidth = 6; x.strokeStyle = OUT; x.stroke(); x.lineWidth = 3.5; x.strokeStyle = tc; x.stroke();
      BELT(x, cls === 'necro' ? { f: '#2a1f3a', s: '#1a1226' } : cls === 'priest' ? GOLD : { f: '#2f8a84', s: '#1f5f5a' });
      if (cls === 'siren') { for (const sx of [-10, 12]) paint(x, x => P.blob(x, [[sx - 9, -34], [sx, -44], [sx + 9, -34], [sx, -26]]), { f: '#ffb3c1', s: '#d77d92', lw: 3, sx: 1, sy: 1 }); for (let i = 0; i < 5; i++) { P.ell(x, -14 + i * 7, -50 + Math.abs(i - 2) * 2.5, 2.6, 2.6); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 1.2; x.strokeStyle = OUT; x.stroke(); } }
      if (cls === 'priest') { paint(x, x => P.ell(x, 2, -24, 8, 8), { ...PEARL, lw: 3, sx: 1, sy: 2 }); glow(x, 2, -24, 26, '#bfe9ff', 0.55); }
      if (cls === 'necro') { paint(x, x => P.ell(x, 2, -7, 7, 6), { ...BONE, lw: 3, sx: 1, sy: 1 }); x.fillStyle = OUT; x.fillRect(-1, -9, 2, 2); x.fillRect(4, -9, 2, 2); for (let i = 0; i < 4; i++) paint(x, x => P.rr(x, -14 + i * 9, -48 + Math.abs(i - 1.5) * 3, 5, 7, 2), { ...BONE, lw: 2, sx: 1, sy: 1 }); }
    } else if (cls === 'naga') {
      paint(x, BODY, { ...NAGA, sx: 6, sy: 7, lw: 5.5, hl: x => RX(x, [-8, -38, 10, 5, -0.4]) });
      paint(x, x => P.poly(x, [[-25, -34], [25, -34], [28, -14], [27, 6], [-27, 6], [-28, -14]], [6, 6, 8, 6, 6, 8]), { ...C, lw: 5, sx: 4, sy: 5, detail: x => { x.strokeStyle = GOLD.f; x.lineWidth = 2; for (let r = 0; r < 4; r++) for (let i = -3; i < 4; i++) { x.beginPath(); x.arc(i * 9 + (r % 2) * 4.5, -28 + r * 9, 5, 0.1, Math.PI - 0.1); x.stroke(); } } });
      paint(x, x => P.rr(x, -28, -36, 56, 6, 3), { ...GOLD, lw: 3, sx: 1, sy: 1 });
      for (let i = 0; i < 6; i++) { P.ell(x, -15 + i * 6, -48 + Math.abs(i - 2.5) * 2, 3, 3); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 1.2; x.strokeStyle = OUT; x.stroke(); }
      paint(x, x => P.ell(x, 2, -40, 5, 5), { f: '#3fd6c9', s: '#1f8f86', lw: 2.5, sx: 1, sy: 1 });
    } else if (cls === 'turtle') {
      paint(x, BODY, { ...TURT, sx: 6, sy: 7, lw: 5.5 });
      paint(x, x => P.blob(x, [[-18, -50], [20, -50], [26, -24], [22, 4], [-20, 4], [-24, -24]], 0.5), { ...C, lw: 5, sx: 3, sy: 4, detail: x => { line(x, [[0, -50], [0, 4]], 2.5, OUT, 0.45); for (const y of [-36, -20, -6]) line(x, [[-24, y], [24, y]], 2.5, OUT, 0.45); } });
      BELT(x, { f: '#5a7a3a', s: '#3e5628' });
    } else if (cls === 'skel' || cls === 'lord') {
      if (cls === 'skel') {
        paint(x, x => P.poly(x, [[-24, -4], [24, -4], [28, 8], [-28, 8]], 4), { ...C, lw: 4.5, sx: 2, sy: 2 });
        P.rr(x, -20, -52, 40, 50, 12); x.fillStyle = '#1e1628'; x.fill();
        paint(x, x => P.rr(x, -4, -54, 8, 54, 3), { ...BONE, lw: 3.5, sx: 1, sy: 0 });
        for (let i = 0; i < 4; i++) { const y = -46 + i * 10, w = 22 - i * 2; paint(x, x => { x.beginPath(); x.moveTo(-w, y + 4); x.quadraticCurveTo(0, y - 6, w, y + 4); x.lineTo(w - 2, y + 9); x.quadraticCurveTo(0, y, -w + 2, y + 9); x.closePath(); }, { ...BONE, lw: 3, sx: 1, sy: 1 }); }
        paint(x, x => P.rr(x, -22, -10, 44, 12, 5), { ...BONE, lw: 3.5, sx: 1, sy: 2 });
        paint(x, x => P.blob(x, [[-26, -10], [26, -10], [30, 10], [10, 4], [0, 14], [-12, 4], [-30, 10]], 0.4), { ...C, lw: 4, sx: 2, sy: 2 });
      } else {
        paint(x, BODY, { ...DIRON, sx: 6, sy: 7, lw: 5.5, hl: x => RX(x, [-8, -40, 12, 6, -0.4]) });
        x.save(); BODY(x); x.clip(); x.fillStyle = '#231f2e'; x.fillRect(-6, -54, 12, 62); x.restore();
        for (let i = 0; i < 3; i++) { const y = -42 + i * 11; x.beginPath(); x.moveTo(-18, y + 4); x.quadraticCurveTo(0, y - 5, 18, y + 4); x.lineWidth = 5; x.strokeStyle = OUT; x.stroke(); x.lineWidth = 2.6; x.strokeStyle = BONE.f; x.stroke(); }
        glow(x, 0, -28, 34, '#b48cff', 0.6);
        paint(x, x => P.ell(x, 0, -28, 6, 7), { f: '#d8c2ff', s: '#9a6fe0', lw: 2.5, sx: 1, sy: 1 });
        paint(x, x => P.rr(x, -29, -12, 58, 11, 4), { ...DIRON, lw: 4, sx: 1, sy: 2 });
        paint(x, x => P.blob(x, [[-10, -12], [10, -12], [12, -2], [0, 6], [-12, -2]]), { ...BONE, lw: 3, sx: 1, sy: 1 });
        x.fillStyle = OUT; x.fillRect(-5, -8, 3, 3); x.fillRect(2, -8, 3, 3);
      }
    } else if (cls === 'ghost') {
      paint(x, x => P.blob(x, [[-20, -52], [20, -52], [26, -20], [22, 4], [10, 12], [-4, 4], [-16, 12], [-26, 0], [-26, -20]], 0.5), { ...GHOST, lw: 5, sx: 5, sy: 6, out: '#3d5a80' });
      x.save(); x.globalAlpha = 0.85; for (const y of [-34, -14]) { x.beginPath(); x.moveTo(-22, y); x.quadraticCurveTo(0, y + 6, 22, y); x.lineWidth = 5; x.strokeStyle = '#3d3850'; x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#8b8fa0'; x.stroke(); } x.restore();
    } else if (cls === 'ghoul') {
      paint(x, x => P.poly(x, [[-22, -50], [20, -52], [30, -16], [27, 6], [-27, 6], [-30, -14]], [12, 12, 10, 8, 8, 10]), { ...GHOUL, sx: 6, sy: 7, lw: 5.5, detail: x => { x.fillStyle = GHOUL.s; x.globalAlpha = 0.5; P.ell(x, -6, -30, 9, 7); x.fill(); x.globalAlpha = 1; for (let i = 0; i < 3; i++) curve(x, [-14, -40 + i * 8], [0, -36 + i * 8], [14, -40 + i * 8], 2, OUT, 0.35); } });
      line(x, [[10, -48], [18, -24]], 2.5, '#4a3038', 0.9); for (let i = 0; i < 3; i++) line(x, [[9 + i * 3, -44 + i * 8], [16 + i * 3, -46 + i * 8]], 2, '#4a3038', 0.9);
      paint(x, x => P.blob(x, [[-28, -10], [28, -10], [30, 8], [12, 2], [2, 14], [-10, 2], [-30, 8]], 0.4), { ...C, lw: 4.5, sx: 2, sy: 2 });
    } else if (cls === 'exec') {
      paint(x, BODY, { ...SKIN, sx: 6, sy: 7, lw: 5.5, detail: x => { curve(x, [-16, -38], [-6, -32], [0, -38], 2.5, OUT, 0.35); curve(x, [4, -38], [10, -32], [20, -38], 2.5, OUT, 0.35); curve(x, [-8, -20], [2, -16], [12, -20], 2.2, OUT, 0.3); } });
      x.save(); BODY(x); x.clip(); x.lineWidth = 9; x.strokeStyle = LEATHER.f; x.beginPath(); x.moveTo(-30, -52); x.lineTo(30, 4); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = OUT; x.globalAlpha = 0.5; x.beginPath(); x.moveTo(-30, -46); x.lineTo(28, 9); x.moveTo(-28, -57); x.lineTo(32, -1); x.stroke(); x.restore();
      BELT(x, LEATHER); paint(x, x => P.rr(x, -8, -15, 16, 15, 3), { ...IRON, lw: 3, sx: 1, sy: 2 });
    }
  });
}
/* ---------------- skirts / tails (pivot hip) ---------------- */
export function skirt(cls) {
  if (cls === 'naga') return part(300, 220, 170, 50, x => {
    const T = { f: '#3f9f8a', s: '#2a6e5f', h: '#86d8c0' };
    const tail = x => { x.beginPath(); x.moveTo(-26, -6); x.bezierCurveTo(-34, 30, -8, 40, 30, 38); x.bezierCurveTo(56, 36, 56, 60, 20, 62); x.bezierCurveTo(-30, 64, -86, 60, -110, 40); x.bezierCurveTo(-124, 26, -118, 4, -102, 6); x.bezierCurveTo(-112, 22, -92, 40, -60, 42); x.bezierCurveTo(-30, 44, -44, 30, -40, 20); x.bezierCurveTo(-36, 8, -30, 0, -26, -6); x.closePath(); };
    const tail2 = x => { x.beginPath(); x.moveTo(-26, -6); x.lineTo(26, -6); x.bezierCurveTo(34, 14, 30, 34, 10, 40); x.bezierCurveTo(-14, 44, -34, 30, -26, -6); x.closePath(); };
    paint(x, tail, { ...T, lw: 5.5, sx: 5, sy: 6, detail: x => { x.strokeStyle = T.s; x.lineWidth = 2; x.globalAlpha = 0.6; for (let i = 0; i < 14; i++) { const px = 40 - i * 11, py = 52 - Math.abs(i - 5) * 1.5; x.beginPath(); x.arc(px, py, 6, 0.2, Math.PI - 0.2); x.stroke(); } x.globalAlpha = 1; } });
    paint(x, tail2, { ...T, lw: 5.5, sx: 5, sy: 6, detail: x => { x.fillStyle = '#e8d9a0'; x.beginPath(); x.moveTo(2, -6); x.bezierCurveTo(18, 10, 18, 30, 4, 40); x.lineTo(-8, 38); x.bezierCurveTo(4, 26, 4, 10, -10, -6); x.closePath(); x.fill(); x.strokeStyle = '#b8a868'; x.lineWidth = 2; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-6 + i * 2, 2 + i * 8); x.lineTo(12, 2 + i * 8); x.stroke(); } } });
    paint(x, x => P.blob(x, [[-104, 8], [-128, -10], [-122, 14], [-110, 22]]), { f: '#ff9f7a', s: '#c86a4a', lw: 3.5, sx: 1, sy: 1 });
    paint(x, x => P.rr(x, -28, -10, 56, 9, 4), { ...GOLD, lw: 3.5, sx: 1, sy: 2 });
  });
  if (cls === 'ghost') return part(180, 160, 90, 30, x => {
    const sk = x => P.blob(x, [[-26, -8], [26, -8], [30, 14], [20, 30], [14, 22], [6, 40], [-4, 26], [-14, 44], [-20, 26], [-30, 30], [-30, 10]], 0.45);
    x.save(); x.globalAlpha = 0.92; paint(x, sk, { ...GHOST, lw: 5, sx: 4, sy: 5, out: '#3d5a80' }); x.restore();
    glow(x, -4, 28, 30, '#bfeaff', 0.4);
  });
  return part(180, 140, 90, 30, x => {
    const C = CL[cls];
    if (cls === 'siren') {
      for (const [a, len, c] of [[-22, 36, KELP], [-8, 42, { f: '#3aa6a0', s: '#26726e' }], [6, 40, KELP], [20, 34, { f: '#3aa6a0', s: '#26726e' }]]) paint(x, x => P.blob(x, [[a - 8, -6], [a + 8, -6], [a + 10, len * 0.5], [a + 2, len], [a - 6, len * 0.7], [a - 10, len * 0.3]], 0.5), { ...c, lw: 4, sx: 2, sy: 2 });
      paint(x, x => P.rr(x, -28, -10, 56, 9, 4), { f: '#2f8a84', s: '#1f5f5a', lw: 3.5, sx: 1, sy: 2 });
      return;
    }
    const sk = cls === 'necro'
      ? x => P.poly(x, [[-27, -6], [27, -6], [36, 22], [40, 44], [28, 38], [20, 46], [8, 40], [-4, 48], [-16, 40], [-28, 46], [-40, 42], [-36, 20]], 4)
      : x => P.blob(x, [[-27, -6], [27, -6], [34, 20], [38, 40], [0, 44], [-38, 40], [-34, 20]], 0.4);
    paint(x, sk, { ...C, sx: 5, sy: 4, lw: 5.5 });
    curve(x, [-8, 0], [-12, 20], [-14, 38], 3, OUT, 0.35); curve(x, [12, 0], [16, 20], [18, 38], 3, OUT, 0.35);
    x.save(); sk(x); x.clip(); x.fillStyle = cls === 'necro' ? '#7dffa0' : GOLD.f; x.globalAlpha = cls === 'necro' ? 0.55 : 1; x.fillRect(-60, cls === 'necro' ? 36 : 34, 120, 20); x.restore();
    sk(x); x.lineWidth = 5.5; x.strokeStyle = OUT; x.stroke();
  });
}
/* ---------------- limbs ---------------- */
export function arm(cls) {
  return part(110, 110, 55, 30, x => {
    const Sk = SKINOF[cls], C = CL[cls];
    if (BONY(cls) && cls !== 'necro') {
      if (cls === 'lord') {
        paint(x, x => P.poly(x, [[-10, -8], [10, -8], [9, 30], [-9, 30]], [9, 9, 6, 6]), { ...DIRON, lw: 5, sx: 3, sy: 4 });
        paint(x, x => P.blob(x, [[-18, 4], [-16, -12], [0, -20], [17, -12], [19, 4], [0, 8]]), { ...DIRON, lw: 5, sx: 3, sy: 4, hl: x => RX(x, [-4, -10, 8, 3, 0]) });
        for (const sx of [-8, 6]) paint(x, x => P.poly(x, [[sx - 4, -14], [sx, -30], [sx + 4, -14]], 1), { ...BONE, lw: 3, sx: 1, sy: 1 });
        return;
      }
      paint(x, x => P.rr(x, -4, -6, 8, 34, 4), { ...BONE, lw: 4, sx: 1, sy: 0 });
      paint(x, x => P.ell(x, 0, -4, 7, 7), { ...BONE, lw: 3.5, sx: 1, sy: 1 }); paint(x, x => P.ell(x, 0, 26, 5.5, 5.5), { ...BONE, lw: 3, sx: 1, sy: 1 });
      return;
    }
    const sl = x => P.poly(x, [[-10, -8], [10, -8], [9, 30], [-9, 30]], [9, 9, 6, 6]);
    const robe = cls === 'siren' || cls === 'priest' || cls === 'necro';
    if (cls === 'ghost') { x.save(); x.globalAlpha = 0.92; paint(x, x => P.blob(x, [[-10, -8], [10, -8], [12, 18], [6, 32], [-2, 24], [-10, 30], [-11, 12]], 0.5), { ...GHOST, lw: 4.5, sx: 3, sy: 4, out: '#3d5a80' }); x.restore(); return; }
    paint(x, sl, { ...(cls === 'priest' || cls === 'necro' ? C : Sk), lw: 5, sx: 3, sy: 4 });
    if (cls === 'deep' || cls === 'netter') paint(x, x => P.blob(x, [[-10, 2], [-22, 8], [-20, 20], [-10, 16]]), { ...FIN, lw: 3.5, sx: 1, sy: 1 });
    if (cls === 'turtle') for (const y of [4, 16]) line(x, [[-8, y], [8, y + 2]], 2, OUT, 0.35);
    if (cls === 'exec') paint(x, x => P.rr(x, -11, 16, 22, 12, 4), { ...LEATHER, lw: 4, sx: 2, sy: 2 });
    if (cls === 'naga' || cls === 'siren') paint(x, x => P.rr(x, -11, 6, 22, 7, 3), { ...GOLD, lw: 3, sx: 1, sy: 1 });
    if (robe && cls !== 'siren') paint(x, x => P.poly(x, [[-11, 18], [11, 18], [15, 33], [-15, 33]], 4), { f: C.f, s: C.s, lw: 4.5, sx: 2, sy: 2, detail: x => { x.fillStyle = cls === 'necro' ? '#7dffa0' : GOLD.f; x.globalAlpha = 0.8; x.fillRect(-20, 29, 40, 4); x.globalAlpha = 1; } });
  });
}
export function hand(cls) {
  return part(70, 70, 35, 30, x => {
    if (BONY(cls)) { paint(x, x => P.ell(x, 0, 5, 8, 8), { ...BONE, lw: 4, sx: 2, sy: 2 }); for (const a of [-0.5, 0, 0.5]) line(x, [[Math.sin(a) * 6, 8], [Math.sin(a) * 10, 15]], 2.5, OUT, 0.7); return; }
    const S = SKINOF[cls];
    paint(x, x => P.ell(x, 0, 5, 10, 10), { ...S, lw: 4.5, sx: 3, sy: 3, out: cls === 'ghost' ? '#3d5a80' : OUT });
    if (cls === 'ghoul') for (const a of [-0.6, 0, 0.6]) paint(x, x => P.poly(x, [[Math.sin(a) * 8 - 2, 12], [Math.sin(a) * 12, 22], [Math.sin(a) * 8 + 2, 12]], 0), { f: '#f4ecd8', s: '#cfc3a4', lw: 2, sx: 0, sy: 0 });
  });
}
export function leg(cls) {
  return part(100, 100, 45, 20, x => {
    const Sk = SKINOF[cls], C = CL[cls];
    if (cls === 'skel') {
      paint(x, x => P.rr(x, -4, -6, 8, 30, 4), { ...BONE, lw: 4, sx: 1, sy: 0 });
      paint(x, x => P.ell(x, 0, 12, 6, 6), { ...BONE, lw: 3, sx: 1, sy: 1 });
      paint(x, x => P.poly(x, [[-8, 26], [8, 26], [22, 34], [22, 40], [-8, 40]], [3, 3, 4, 3, 3]), { ...BONE, lw: 4, sx: 2, sy: 2 });
      return;
    }
    if (cls === 'lord') {
      paint(x, x => P.rr(x, -11, -6, 22, 30, 7), { ...DIRON, lw: 5, sx: 3, sy: 3 });
      paint(x, x => P.poly(x, [[-12, 18], [10, 18], [12, 30], [24, 32], [24, 40], [-12, 40]], [5, 5, 4, 6, 4, 5]), { ...DIRON, lw: 5, sx: 3, sy: 3, hl: x => x.fillRect(-8, 20, 14, 3) });
      return;
    }
    const pants = cls === 'exec' ? { f: '#3a3040', s: '#241d2a' } : cls === 'ghoul' ? CL.ghoul : cls === 'necro' || cls === 'priest' || cls === 'siren' ? { f: '#3a2c4f', s: '#271c38' } : Sk;
    paint(x, x => P.rr(x, -10, -6, 20, 30, 7), { ...pants, lw: 5, sx: 3, sy: 3 });
    if (cls === 'deep' || cls === 'netter' || cls === 'siren' || cls === 'priest') {
      paint(x, x => P.blob(x, [[-10, 18], [8, 18], [26, 26], [30, 40], [18, 36], [10, 42], [2, 36], [-10, 40]], 0.4), { ...(cls === 'siren' || cls === 'priest' ? { f: '#9fd8e8', s: '#6aaec2' } : FISH), lw: 4.5, sx: 2, sy: 2 });
      return;
    }
    if (cls === 'turtle' || cls === 'ghoul') {
      paint(x, x => P.poly(x, [[-11, 18], [9, 18], [13, 30], [22, 32], [22, 40], [-11, 40]], [5, 5, 4, 6, 4, 5]), { ...Sk, lw: 5, sx: 3, sy: 3 });
      for (const cx_ of [12, 20]) { P.poly(x, [[cx_ - 3, 38], [cx_ + 4, 44], [cx_ + 3, 36]], 0); x.fillStyle = '#f4ecd8'; x.fill(); }
      return;
    }
    paint(x, x => P.poly(x, [[-11, 18], [9, 18], [11, 30], [22, 32], [22, 40], [-11, 40]], [5, 5, 4, 6, 4, 5]), { ...LEATHER, lw: 5, sx: 3, sy: 3 });
  });
}
/* ---------------- back pieces ---------------- */
export function back(kind) {
  if (kind === 'shell') return part(200, 200, 100, 90, x => {
    const sh = x => P.blob(x, [[-22, -34], [6, -36], [20, -10], [22, 28], [10, 60], [-20, 70], [-42, 56], [-52, 20], [-46, -12]], 0.5);
    paint(x, sh, { f: '#6f8a4a', s: '#4c6232', h: '#a6c07a', lw: 5.5, sx: 7, sy: 7, hl: x => RX(x, [-22, -14, 12, 6, -0.5]), detail: x => {
      x.strokeStyle = '#3a4a26'; x.lineWidth = 2.5; x.globalAlpha = 0.8;
      for (const [a, b, r] of [[-14, 2, 14], [-12, 32, 13], [-28, 52, 10], [-36, 16, 9], [4, 16, 9]]) { P.poly(x, Array.from({ length: 6 }, (_, i) => [a + Math.cos(i * 1.047 + 0.5) * r, b + Math.sin(i * 1.047 + 0.5) * r]), 2); x.stroke(); }
      x.globalAlpha = 1; for (const [a, b] of [[0, 48], [-40, 34]]) { P.ell(x, a, b, 4, 3); x.fillStyle = '#e6dcc4'; x.fill(); } } });
  });
  if (kind === 'net') return part(150, 150, 75, 70, x => {
    const bun = x => P.blob(x, [[-14, -26], [16, -24], [22, 6], [16, 36], [-8, 40], [-20, 10]], 0.5);
    paint(x, bun, { f: '#b89a70', s: '#8a6e4a', h: '#e0c79c', lw: 5, sx: 4, sy: 5, detail: x => { x.strokeStyle = '#6e5038'; x.lineWidth = 2; for (let k = -40; k < 40; k += 8) { x.beginPath(); x.moveTo(k, -30); x.lineTo(k + 30, 44); x.stroke(); x.beginPath(); x.moveTo(k + 30, -30); x.lineTo(k, 44); x.stroke(); } } });
    for (const [a, b] of [[-12, 36], [6, 42], [18, 30]]) { P.ell(x, a, b, 4, 4); x.fillStyle = '#d9dde6'; x.fill(); x.lineWidth = 1.8; x.strokeStyle = OUT; x.stroke(); }
  });
  if (kind === 'tcape') return part(160, 160, 80, 20, x => {
    const c = '#5a3f8a';
    paint(x, x => P.poly(x, [[-24, -6], [22, -6], [24, 30], [16, 72], [6, 60], [-4, 78], [-14, 62], [-26, 76], [-34, 56], [-30, 24]], 5), { f: c, s: dark(c, 0.35), h: lite(c, 0.3), lw: 5, sx: 6, sy: 4 });
    curve(x, [-8, 6], [-12, 34], [-16, 62], 3, OUT, 0.3);
    x.save(); x.globalAlpha = 0.6; x.fillStyle = '#b48cff'; x.fillRect(-26, -6, 50, 5); x.restore();
  });
  return part(4, 4, 2, 2, () => {});
}
/* ---------------- weapons (pivot = grip, pointing up) ---------------- */
export function weapon(kind) {
  if (kind === 'trident' || kind === 'gtrident') return part(220, 400, 110, 230, x => {
    const M = kind === 'gtrident' ? GOLD : { f: '#c7a56a', s: '#8e7240', h: '#f0d9a8' };
    paint(x, x => P.rr(x, -4.5, -122, 9, 156, 4), { ...(kind === 'gtrident' ? GOLD : DRIFT), lw: 4.5, sx: 2, sy: 0 });
    paint(x, x => { x.beginPath(); x.moveTo(-26, -150); x.quadraticCurveTo(-24, -120, 0, -116); x.quadraticCurveTo(24, -120, 26, -150); x.lineTo(20, -148); x.quadraticCurveTo(18, -128, 0, -124); x.quadraticCurveTo(-18, -128, -20, -148); x.closePath(); }, { ...M, lw: 4, sx: 1, sy: 2 });
    for (const px of [-23, 0, 23]) paint(x, x => P.poly(x, [[px - 5, px ? -146 : -120], [px, px ? -170 : -178], [px + 5, px ? -146 : -120]], 1.5), { ...M, lw: 4, sx: 1, sy: 2 });
    if (kind === 'gtrident') { paint(x, x => P.ell(x, 0, -112, 7, 7), { ...PEARL, lw: 3, sx: 1, sy: 2 }); glow(x, 0, -150, 60, '#bfe9ff', 0.45); }
    else line(x, [[-6, -96], [6, -88], [-6, -80], [6, -72]], 3, KELP.f, 0.9);
  });
  if (kind === 'coral' || kind === 'pearlstaff') return part(220, 400, 110, 210, x => {
    const big = kind === 'pearlstaff';
    paint(x, x => { x.beginPath(); x.moveTo(-4, 34); x.quadraticCurveTo(-8, -40, 2, -100); x.lineTo(10, -98); x.quadraticCurveTo(2, -40, 6, 34); x.closePath(); }, { ...(big ? GOLD : DRIFT), lw: 4.5, sx: 2, sy: 0 });
    for (const [a, h, s] of [[-0.7, 30, -1], [-0.2, 40, 1], [0.5, 34, -1], [0.9, 24, 1]]) { x.save(); x.translate(6, -96); x.rotate(a); paint(x, x => P.blob(x, [[-4, 0], [-4, -h * 0.6], [s * 10 - 4, -h * 0.8], [-2, -h], [4, -h * 0.75], [4, 0]], 0.4), { ...CORAL, lw: 3.5, sx: 1, sy: 2 }); x.restore(); }
    const oc = big ? '#bfe9ff' : '#9fe8ff'; glow(x, 6, -118, big ? 56 : 42, oc, 0.7);
    paint(x, x => P.ell(x, 6, -118, big ? 13 : 10, big ? 13 : 10), { ...PEARL, lw: 4, sx: 2, sy: 2, hl: x => RX(x, [2, -122, 4, 3, 0]) });
  });
  if (kind === 'hook') return part(100, 160, 50, 100, x => {
    paint(x, x => P.rr(x, -5, -8, 10, 26, 4), { ...LEATHER, lw: 4, sx: 2, sy: 2 });
    paint(x, x => { x.beginPath(); x.moveTo(-4, -8); x.lineTo(-5, -56); x.quadraticCurveTo(-4, -76, 16, -72); x.quadraticCurveTo(22, -60, 12, -54); x.quadraticCurveTo(10, -62, 4, -60); x.lineTo(5, -8); x.closePath(); }, { ...IRON, lw: 4.5, sx: 2, sy: 0, hl: x => x.fillRect(-3, -54, 2, 44) });
  });
  if (kind === 'club') return part(200, 260, 100, 140, x => {
    paint(x, x => P.rr(x, -5, -70, 10, 96, 5), { ...DRIFT, lw: 4.5, sx: 2, sy: 0 });
    paint(x, x => P.blob(x, [[-20, -70], [-24, -100], [-10, -124], [10, -126], [24, -104], [20, -72]], 0.5), { f: '#d9cbb0', s: '#a8987a', h: '#fff6e0', lw: 5, sx: 4, sy: 5, hl: x => RX(x, [-6, -108, 6, 10, -0.2]) });
    for (const [a, b] of [[-16, -90], [14, -96], [-4, -116], [16, -78]]) paint(x, x => P.poly(x, [[a - 4, b + 3], [a, b - 7], [a + 4, b + 3]], 1), { ...CORAL, lw: 2.5, sx: 0, sy: 1 });
  });
  if (kind === 'rustsword') return part(140, 260, 70, 180, x => {
    const L = 92;
    paint(x, x => P.poly(x, [[-8, -10], [-9, -40], [-6, -44], [-9, -48], [-8, -L + 14], [0, -L], [8, -L + 16], [9, -60], [6, -56], [8, -10]], 2), { ...RUST, lw: 5, sx: 4, sy: 0, hl: x => x.fillRect(-4, -L + 18, 3, L - 32), detail: x => { x.fillStyle = '#6e3a22'; x.globalAlpha = 0.6; for (const y of [-30, -58, -72]) { P.ell(x, 2, y, 4, 3); x.fill(); } x.globalAlpha = 1; } });
    paint(x, x => P.rr(x, -20, -18, 40, 8, 3), { f: '#6e5a48', s: '#4a3e31', lw: 4, sx: 1, sy: 2 });
    paint(x, x => P.rr(x, -5, -10, 10, 28, 4), { ...LEATHER, lw: 4, sx: 2, sy: 2 });
  });
  if (kind === 'skullstaff') return part(220, 400, 110, 210, x => {
    paint(x, x => { x.beginPath(); x.moveTo(-5, 34); x.quadraticCurveTo(-10, -40, -2, -104); x.lineTo(8, -104); x.quadraticCurveTo(2, -40, 5, 34); x.closePath(); }, { f: '#4a3a2e', s: '#2f241c', h: '#6e5a48', lw: 4.5, sx: 2, sy: 0 });
    glow(x, 3, -124, 56, '#7dffa0', 0.65);
    for (const sg of [-1, 1]) paint(x, x => P.blob(x, [[3, -110], [3 + sg * 22, -118], [3 + sg * 26, -142], [3 + sg * 14, -126]]), { ...BONE, lw: 3, sx: 1, sy: 1 });
    paint(x, x => P.blob(x, [[-12, -112], [-14, -132], [3, -142], [20, -132], [18, -112], [10, -104], [-4, -104]], 0.5), { ...BONE, lw: 4.5, sx: 3, sy: 3 });
    for (const ex of [-4, 10]) { P.ell(x, ex, -124, 4, 5); x.fillStyle = '#1a1024'; x.fill(); glow(x, ex, -124, 8, '#7dffa0', 0.9); }
    line(x, [[-2, -110], [8, -110]], 2.5, OUT, 0.7);
  });
  if (kind === 'sickle') return part(160, 220, 80, 130, x => {
    paint(x, x => P.rr(x, -4, -60, 8, 84, 4), { ...DRIFT, lw: 4, sx: 2, sy: 0 });
    glow(x, 20, -72, 50, '#9fe8ff', 0.6);
    paint(x, x => { x.beginPath(); x.moveTo(-4, -58); x.quadraticCurveTo(10, -100, 52, -84); x.quadraticCurveTo(58, -66, 44, -48); x.quadraticCurveTo(46, -74, 8, -66); x.closePath(); }, { f: '#d6f6ff', s: '#8ccbe6', h: '#ffffff', lw: 4.5, sx: 2, sy: 3, out: '#3d5a80' });
  });
  if (kind === 'cleaver') return part(160, 220, 80, 130, x => {
    paint(x, x => P.rr(x, -5, -24, 10, 46, 4), { ...WOOD, lw: 4.5, sx: 2, sy: 0 });
    paint(x, x => P.poly(x, [[-6, -24], [-6, -96], [30, -100], [34, -30], [8, -22]], [2, 4, 4, 6, 2]), { ...IRON, lw: 5, sx: 4, sy: 4, hl: x => x.fillRect(-2, -92, 30, 4), detail: x => { x.fillStyle = '#8a2a2a'; x.globalAlpha = 0.55; P.ell(x, 24, -40, 8, 10); x.fill(); P.ell(x, 30, -60, 4, 6); x.fill(); x.globalAlpha = 1; } });
    P.ell(x, 18, -84, 4, 4); x.fillStyle = '#2b1f36'; x.fill();
  });
  if (kind === 'axe') return part(240, 320, 120, 160, x => {
    paint(x, x => P.rr(x, -5, -130, 10, 164, 5), { ...WOOD, lw: 4.5, sx: 2, sy: 0, hl: x => x.fillRect(-3, -126, 2, 150) });
    const bl = x => { x.beginPath(); x.moveTo(4, -136); x.quadraticCurveTo(40, -150, 64, -128); x.quadraticCurveTo(78, -96, 62, -66); x.quadraticCurveTo(40, -58, 4, -78); x.closePath(); };
    paint(x, bl, { ...IRON, lw: 5, sx: 5, sy: 5, hl: x => { x.beginPath(); x.moveTo(60, -126); x.quadraticCurveTo(72, -96, 58, -70); x.lineWidth = 4; x.strokeStyle = '#ffffff'; x.stroke(); }, detail: x => { x.fillStyle = '#8a2a2a'; x.globalAlpha = 0.45; P.ell(x, 56, -100, 6, 14); x.fill(); x.globalAlpha = 1; } });
    paint(x, x => P.poly(x, [[-4, -132], [-24, -120], [-22, -96], [-4, -86]], 3), { ...DIRON, lw: 4, sx: 2, sy: 2 });
    for (const y of [-120, -100]) line(x, [[-6, y], [6, y + 4]], 3, LEATHER.f, 0.9);
  });
  if (kind === 'runeblade') return part(200, 380, 100, 270, x => {
    const L = 170, blade = x => P.poly(x, [[-15, -14], [-17, -L + 30], [-8, -L + 12], [0, -L], [8, -L + 12], [17, -L + 30], [15, -14]], [2, 4, 3, 2, 3, 4, 2]);
    paint(x, blade, { f: '#3f3a55', s: '#27233a', h: '#8f8aa8', lw: 5.5, sx: 6, sy: 0, hl: x => x.fillRect(-9, -L + 34, 4, L - 54) });
    glow(x, 0, -L / 2, L * 0.55, '#b48cff', 0.45);
    for (let i = 0; i < 5; i++) { const y = -36 - i * 24; x.save(); x.translate(0, y); P.poly(x, [[0, -7], [5, 0], [0, 7], [-5, 0]], 0); x.fillStyle = '#d8c2ff'; x.fill(); x.restore(); }
    paint(x, x => P.blob(x, [[-40, -16], [-22, -26], [0, -22], [22, -26], [40, -16], [22, -8], [0, -12], [-22, -8]]), { ...DIRON, lw: 5, sx: 2, sy: 3 });
    for (const sg of [-1, 1]) paint(x, x => P.ell(x, sg * 40, -16, 6, 6), { ...BONE, lw: 3, sx: 1, sy: 1 });
    paint(x, x => P.rr(x, -6, -10, 12, 48, 5), { f: '#2a2230', s: '#18131e', lw: 4.5, sx: 2, sy: 2 });
    paint(x, x => P.ell(x, 0, 42, 9, 9), { ...BONE, lw: 4, sx: 2, sy: 2 });
  });
  return part(4, 4, 2, 2, () => {});
}
