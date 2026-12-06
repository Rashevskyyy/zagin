// @ts-nocheck
/* Pixel-art characters from PixelLab exports, drawn in side view (AFK-style): one east-facing
   set per unit (tools/pack_side_art.py -> src/art/px/side), mirrored for units facing west.
   Same surface as the Spine visuals (setBase / act / die / revive / tick / draw / tip / portrait),
   so a class switches to pixel art just by having an entry in PX_SETS. */
import { SIDE_SETS } from './px/side';
const PX_SETS = SIDE_SETS;
const setFor = name => PX_SETS[name];

const sheets = {}, flashes = {};
function load(m) {
  const url = m.src;
  if (sheets[url] || typeof Image === 'undefined') return sheets[url];
  const im = new Image(); sheets[url] = im;
  im.onload = () => { // white silhouette for hit flashes
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
    g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); flashes[url]=c;
  };
  im.src=url;
  return im;
}
const ready = m => { const im = sheets[m.src]; return im && im.complete && im.naturalWidth > 0; };
export const hasPx = cls => !!PX_SETS[cls];
export function preload() { for (const k in PX_SETS) load(PX_SETS[k]); }

// device pixels per logical unit (game sets it on resize) so art pixels land on whole device pixels
let unit = 1; export function setUnit(u) { unit = u || 1; }
const snap = s => unit > 0 ? Math.max(1, Math.round(s * unit)) / unit : s;

export function pxHero(cls, sc = 0.36) {
  const m = setFor(cls), k = sc / 0.36; load(m);
  // Each actor gets its own phase and a slightly different tempo, so a squad never breathes in unison.
  return { isPx: true, kind: 'px', cls, m, k, base: 'idle', face: 1, spd: 0, px: null, py: null, top: m.height * m.scale * k, t: Math.random() * 8, tempo: 0.9 + Math.random() * 0.2, one: null, oneFace: null, oneBash: false, ot: 0, dieT: 0, lx: 0, ly: 0 };
}
const BASES = { idle: 'idle', run: 'run', walk: 'run', cast: 'cast', stun: 'idle' };
// Loop time at which `to` shows the pose closest to frame `fi` of clip `from` (packer's `near`),
// so idle and run pick up from the pose being left instead of snapping to their first frame.
function enterAt(v, from, fi, to) {
  const p = v.m.anims[from]?.near?.[to]?.[fi], a = v.m.anims[to];
  return p == null || !a ? 0 : (p + 0.001) / a.fps;
}
export function pxSetBase(v, name) {
  if (v.base === 'death') { if (name === 'death') return; }
  if (name === 'death') { v.base = 'death'; v.dieT = 0; v.one = null; return; }
  const b = BASES[name] && v.m.anims[BASES[name]] ? BASES[name] : 'idle';
  if (v.base !== b) { const [an, fi] = frame(v); v.base = b; v.t = v.one ? 0 : enterAt(v, an, fi, b); }
  v.stun = name === 'stun';
}
export function pxAct(v, name, face = null) {
  if (v.base === 'death') return;
  const a = name === 'attack' || name === 'shoot' ? 'attack' : name === 'cast' || name === 'roar' || name === 'bash' ? 'cast' : null;
  if (name === 'hit') {
    v.hitT = 0.18;
    // A flinch clip (side-view art) plays only between other clips, at most every 1.4s,
    // so a tank under constant fire does not stutter.
    // The body is knocked back with the same budget, so a unit under fire does not jitter on every hit.
    if (!v.one && !(v.hurtCd > 0)) { v.kickT = 0.18; v.hurtCd = 1.4; if (v.m.anims.hurt) { v.one = 'hurt'; v.oneFace = face; v.oneBash = false; v.ot = 0; } }
    return;
  }
  if (a && v.m.anims[a]) {
    // Auto-attacks should not interrupt cast recovery, and duplicate
    // events should not keep snapping the same pose back to its first frame.
    if(v.one){
      if(a==='attack'&&(v.one==='cast'||v.oneBash))return;
      if(name!=='bash'&&v.oneBash)return;
      if(name!=='bash'&&a===v.one&&v.ot<Math.min(.18,v.m.anims[a].n/v.m.anims[a].fps*.48))return;
    }
    v.one = a; v.oneFace = face; v.oneBash = name === 'bash'; v.ot = 0;
  }
}
export function pxDie(v) { pxSetBase(v, 'death'); }
export function pxRevive(v) { v.base = 'idle'; v.t = 0; v.dieT = 0; v.one = null; }
const RUN_REF = 110; // world units/s the run cycles are timed for; feet follow the actual speed
export function pxTick(v, dt) {
  const rate = v.base === 'run' && v.spd > 0 ? Math.max(0.75, Math.min(1.4, v.spd / RUN_REF)) : (v.tempo || 1);
  v.t += dt * (v.stun ? 0.35 : 1) * rate; if (v.hitT > 0) v.hitT -= dt; if (v.kickT > 0) v.kickT -= dt; if (v.hurtCd > 0) v.hurtCd -= dt;
  if (v.one) { v.ot += dt; const a = v.m.anims[v.one]; if (v.ot * a.fps >= a.n) { const last = v.one; v.one = null; v.t = enterAt(v, last, a.n - 1, v.base); } }
  if (v.base === 'death') v.dieT += dt;
}
function frame(v) {
  if (v.base === 'death') return ['idle', 0];
  if (v.one) { const a = v.m.anims[v.one]; return [v.one, Math.min(a.n - 1, Math.floor(v.ot * a.fps))]; }
  const an = v.base in v.m.anims ? v.base : 'idle', a = v.m.anims[an], q = a.seq, i = Math.floor(v.t * a.fps) % (q ? q.length : a.n);
  return [an, q ? q[i] : i];
}
export function pxDraw(ctx, v, x, y, face = 1, flash = 0, alpha = 1) {
  if (v.one) face = v.oneFace ??= face;
  v.lx = x; v.ly = y; v.lf = face;
  if (!ready(v.m)) return;
  const m = v.m, s = snap(m.scale * v.k), [an, fi] = frame(v), a = m.anims[an], sx = fi * m.cw, sy = a.row * m.ch;
  ctx.save(); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  // the contact shadow comes from the caller (drawBattle in a fight, the camp draws its own)
  // Include the viewport origin (letterboxing can position it on a half-pixel)
  // and the hit recoil in the snap. Snapping only world x/y is not sufficient.
  const transform = ctx.getTransform(), recoil = v.kickT > 0 ? -face * 2 * (v.kickT / 0.18) : 0;
  ctx.translate(
    (Math.round(transform.e + (x + recoil) * unit) - transform.e) / unit,
    (Math.round(transform.f + y * unit) - transform.f) / unit,
  );
  if (v.base === 'death') { const f = Math.min(1, v.dieT / 0.35); ctx.rotate(face * Math.round(f*4) * .29); ctx.globalAlpha = alpha * (1 - 0.35 * f); } else ctx.globalAlpha = alpha;
  ctx.scale(face * s, s);
  const dx = -m.foot[0], dy = -m.foot[1];
  ctx.drawImage(sheets[m.src], sx, sy, m.cw, m.ch, dx, dy, m.cw, m.ch);
  const fl = Math.max(flash, v.hitT > 0 ? v.hitT / 0.18 * 0.8 : 0);
  if (fl > 0.05 && flashes[m.src]) { ctx.globalAlpha = Math.min(1,fl) * 0.26 * alpha; ctx.drawImage(flashes[m.src], sx, sy, m.cw, m.ch, dx, dy, m.cw, m.ch); }
  ctx.imageSmoothingEnabled = sm; ctx.restore();
}
// weapon point (sword hand) in world space, from where the sprite was last drawn
export function pxTipAt(v,x,y,face,point=v.m.tip ?? [16,-22]) {
  const scale=snap(v.m.scale*v.k);
  return {x:x+face*point[0]*scale,y:y+point[1]*scale};
}
export function pxTip(v) { return pxTipAt(v,v.lx,v.ly,v.lf||1); }
const pcache = {};
export function pxPortrait(cls, size = 96) {
  const key = cls + '-' + size; if (pcache[key]) return pcache[key];
  const m = PX_SETS[cls]; load(m);
  if (!ready(m)) return null;
  const p = m.portrait, c = document.createElement('canvas');
  // The HUD requests the native portrait; HTML requests its exact device size.
  // This avoids scaling an already enlarged thumbnail back down at fractional DPI.
  const native = Math.max(p.w, p.h) + 2;
  c.width = c.height = size || native;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const step = Math.max(1, Math.floor(c.width / native));
  const w = p.w*step, h=p.h*step;
  g.drawImage(sheets[m.src], p.x, p.y, p.w, p.h, Math.floor((c.width-w)/2),Math.floor((c.height-h)/2),w,h);
  return (pcache[key] = c.toDataURL('image/png'));
}
