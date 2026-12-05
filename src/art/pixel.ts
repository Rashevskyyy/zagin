// @ts-nocheck
/* Pixel-art characters from PixelLab exports (tools/pack_px.py -> src/art/px).
   Same surface as the Spine visuals (setBase / act / die / revive / tick / draw / tip / portrait),
   so a class switches to pixel art just by having an entry in PX_SETS. */
import { CRISP_CAST } from './px/crisp-cast';
import { PIXELLAB_CLASSES } from './px/lab-heroes';
import { PIXELLAB_BOSSES } from './px/lab-bosses';
import { TEMPLE_ENEMIES } from './px/temple-enemies';
import { CRYPT_ENEMIES } from './px/crypt-enemies';
import { EXTRA_ENEMIES } from './px/extra-enemies';
// Native PixelLab class exports are independent of the legacy enemy atlases.
const MINE_CAST = Object.fromEntries(Object.entries(CRISP_CAST).filter(([name]) => name.startsWith('mine-')));
const PX_SETS = { ...MINE_CAST, ...TEMPLE_ENEMIES, ...CRYPT_ENEMIES, ...EXTRA_ENEMIES, ...PIXELLAB_CLASSES, ...PIXELLAB_BOSSES };

const imgs = {}, sheets = {}, flashes = {};
function load(name) {
  if (imgs[name] || typeof Image === 'undefined') return imgs[name];
  const url=PX_SETS[name].src;
  if(sheets[url])return (imgs[name]=sheets[url]);
  const im = new Image(); sheets[url]=imgs[name] = im;
  im.onload = () => { // white silhouette for hit flashes
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
    g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); flashes[url]=c;
  };
  im.src=url;
  return im;
}
const ready = name => { const im = imgs[name]; return im && im.complete && im.naturalWidth > 0; };
export const hasPx = cls => !!PX_SETS[cls];
export function preload() { for (const k in PX_SETS) load(k); }

// device pixels per logical unit (game sets it on resize) so art pixels land on whole device pixels
let unit = 1; export function setUnit(u) { unit = u || 1; }
const snap = s => unit > 0 ? Math.max(1, Math.round(s * unit)) / unit : s;

export function pxHero(cls, sc = 0.36) {
  load(cls); const m = PX_SETS[cls], k = sc / 0.36;
  return { isPx: true, kind: 'px', cls, m, k, base: 'idle', face: 1, spd: 0, px: null, py: null, top: m.height * m.scale * k, t: 0, one: null, oneFace: null, oneBash: false, ot: 0, dieT: 0, lx: 0, ly: 0 };
}
const BASES = { idle: 'idle', run: 'run', walk: 'run', cast: 'cast', stun: 'idle' };
export function pxSetBase(v, name) {
  if (v.base === 'death') { if (name === 'death') return; }
  if (name === 'death') { v.base = 'death'; v.dieT = 0; v.one = null; return; }
  const b = BASES[name] && v.m.anims[BASES[name]] ? BASES[name] : 'idle'; if (v.base !== b) { v.base = b; v.t = 0; } v.stun = name === 'stun';
}
export function pxAct(v, name, face = null) {
  if (v.base === 'death') return;
  const a = name === 'attack' || name === 'shoot' ? 'attack' : name === 'cast' || name === 'roar' || name === 'bash' ? 'cast' : null;
  if (name === 'hit') { v.hitT = 0.18; return; }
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
export function pxTick(v, dt) {
  v.t += dt * (v.stun ? 0.35 : 1); if (v.hitT > 0) v.hitT -= dt;
  if (v.one) { v.ot += dt; const a = v.m.anims[v.one]; if (v.ot * a.fps >= a.n) v.one = null; }
  if (v.base === 'death') v.dieT += dt;
}
function frame(v) {
  if (v.base === 'death') return ['idle', 0];
  if (v.one) { const a = v.m.anims[v.one]; return [v.one, Math.min(a.n - 1, Math.floor(v.ot * a.fps))]; }
  const a = v.m.anims[v.base] || v.m.anims.idle; return [v.base in v.m.anims ? v.base : 'idle', Math.floor(v.t * a.fps) % a.n];
}
export function pxDraw(ctx, v, x, y, face = 1, flash = 0, alpha = 1) {
  if (v.one) face = v.oneFace ??= face;
  v.lx = x; v.ly = y; v.lf = face;
  if (!ready(v.cls)) return;
  const m = v.m, s = snap(m.scale * v.k), [an, fi] = frame(v), a = m.anims[an], sx = fi * m.cw, sy = a.row * m.ch;
  ctx.save(); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  // the contact shadow comes from the caller (drawBattle in a fight, the camp draws its own)
  // Include the viewport origin (letterboxing can position it on a half-pixel)
  // and the hit recoil in the snap. Snapping only world x/y is not sufficient.
  const transform = ctx.getTransform(), recoil = v.hitT > 0 ? -face * 2 * (v.hitT / 0.18) : 0;
  ctx.translate(
    (Math.round(transform.e + (x + recoil) * unit) - transform.e) / unit,
    (Math.round(transform.f + y * unit) - transform.f) / unit,
  );
  if (v.base === 'death') { const f = Math.min(1, v.dieT / 0.35); ctx.rotate(face * Math.round(f*4) * .29); ctx.globalAlpha = alpha * (1 - 0.35 * f); } else ctx.globalAlpha = alpha;
  ctx.scale(face * s, s);
  const dx = -m.foot[0], dy = -m.foot[1];
  ctx.drawImage(imgs[v.cls], sx, sy, m.cw, m.ch, dx, dy, m.cw, m.ch);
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
  if (!ready(cls)) return null;
  const m = PX_SETS[cls], p = m.portrait, c = document.createElement('canvas');
  // The HUD requests the native portrait; HTML requests its exact device size.
  // This avoids scaling an already enlarged thumbnail back down at fractional DPI.
  const native = Math.max(p.w, p.h) + 2;
  c.width = c.height = size || native;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const step = Math.max(1, Math.floor(c.width / native));
  const w = p.w*step, h=p.h*step;
  g.drawImage(imgs[cls], p.x, p.y, p.w, p.h, Math.floor((c.width-w)/2),Math.floor((c.height-h)/2),w,h);
  return (pcache[key] = c.toDataURL('image/png'));
}
