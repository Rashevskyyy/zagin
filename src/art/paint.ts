// @ts-nocheck
// Low-level painting helpers: cel-shaded shapes with a dark outline.
export const OUT = '#2b1f36';

export function mk(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w); c.height = Math.ceil(h);
  const x = c.getContext('2d');
  x.lineJoin = 'round'; x.lineCap = 'round';
  return [c, x];
}

// path helpers (they only build the path)
export const P = {
  ell: (x, cx, cy, rx, ry, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); },
  rr: (x, X, Y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r);
    x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
  },
  // rounded polygon: pts [[x,y],...], r corner radius (number or array)
  poly: (x, pts, r = 0) => {
    x.beginPath(); const n = pts.length;
    if (!r) { x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) x.lineTo(pts[i][0], pts[i][1]); x.closePath(); return; }
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = m(pts[n - 1], pts[0]); x.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mm = m(p, q); x.arcTo(p[0], p[1], mm[0], mm[1], Array.isArray(r) ? r[i] : r); }
    x.closePath();
  },
  // smooth closed curve through points (Catmull-Rom -> bezier)
  blob: (x, pts, t = 0.5) => {
    const n = pts.length; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      x.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3, p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3, p2[0], p2[1]);
    }
    x.closePath();
  },
};

// Paint a shape: base fill, shade crescent (bottom-right), optional highlight, outline.
// path: (x)=>void builds the path. o: {f, s, h, sx, sy, lw, hl:(x)=>void, noOut, alpha}
export function paint(x, path, o) {
  const sx = o.sx ?? 5, sy = o.sy ?? 7;
  x.save();
  path(x); x.clip();
  x.fillStyle = o.s || o.f; x.fillRect(-9999, -9999, 19999, 19999);
  if (o.s) { x.translate(-sx, -sy); path(x); x.fillStyle = o.f; x.fill(); x.translate(sx, sy); }
  if (o.grad) { x.globalAlpha = 0.35; x.fillStyle = o.grad; x.fillRect(-9999, -9999, 19999, 19999); x.globalAlpha = 1; }
  if (o.h && o.hl) { x.fillStyle = o.h; o.hl(x); }
  if (o.detail) o.detail(x);
  x.restore();
  if (!o.noOut) { path(x); x.lineWidth = o.lw ?? 5; x.strokeStyle = o.out || OUT; x.stroke(); }
}

// small inner line (seams, folds)
export function line(x, pts, lw = 3, col = OUT, alpha = 0.55) {
  x.save(); x.globalAlpha = alpha; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
  x.lineWidth = lw; x.strokeStyle = col; x.stroke(); x.restore();
}
export function curve(x, a, c, b, lw = 3, col = OUT, alpha = 0.55) {
  x.save(); x.globalAlpha = alpha; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(c[0], c[1], b[0], b[1]);
  x.lineWidth = lw; x.strokeStyle = col; x.stroke(); x.restore();
}
export function gem(x, cx, cy, r, col, hi = '#ffffff') {
  P.poly(x, [[cx, cy - r], [cx + r * 0.8, cy], [cx, cy + r], [cx - r * 0.8, cy]], r * 0.15);
  x.fillStyle = col; x.fill(); x.lineWidth = 3; x.strokeStyle = OUT; x.stroke();
  P.poly(x, [[cx - r * 0.1, cy - r * 0.6], [cx + r * 0.35, cy - r * 0.05], [cx - r * 0.1, cy - r * 0.05]], 0); x.fillStyle = hi; x.globalAlpha = 0.8; x.fill(); x.globalAlpha = 1;
}
export function glow(x, cx, cy, r, col, a = 0.6) {
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.save(); x.globalAlpha = a; x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.restore();
}

// color utils
export function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
export function mix(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
export const dark = (c, t = 0.25) => mix(c, '#1a1030', t);
export const lite = (c, t = 0.35) => mix(c, '#ffffff', t);
