// @ts-nocheck
/* Skeletal pilot: Spine 4 rigs built from cut-out PixelLab art (tools/build_spine_pilot.py).
   Same surface as the pixel visuals (setBase / act / die / revive / tick / draw / tip), plus the
   fields the game reads for hit timing (one / ot, contact times per clip).
   Turned on with ?skel=1 or the settings switch; stored in localStorage as 'zagin-skel'. */
import * as spine from '@esotericsoftware/spine-canvas';
import { SPINE_PILOT } from './spine-pilot/index';

const KEY = 'zagin-skel';
let on = null;
export function skeletalOn() {
  if (on === null) {
    try {
      const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('skel') : null;
      if (q !== null) localStorage.setItem(KEY, q === '0' ? '0' : '1');
      on = localStorage.getItem(KEY) === '1';
    } catch (_) { on = false; }
  }
  return on;
}
export function setSkeletal(v) { on = !!v; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (_) {} }
export const hasSp = key => skeletalOn() && !!SPINE_PILOT[key] && typeof Image !== 'undefined';

const cache = {};
function load(key) {
  if (cache[key]) return cache[key];
  const P = SPINE_PILOT[key], img = new Image(); img.src = P.png;
  const atlas = new spine.TextureAtlas(P.atlas);
  for (const page of atlas.pages) page.setTexture(new spine.CanvasTexture(img));
  const data = new spine.SkeletonJson(new spine.AtlasAttachmentLoader(atlas)).readSkeletonData(P.json);
  const mix = new spine.AnimationStateData(data);
  mix.defaultMix = 0.14;
  for (const [a, b, t] of [['idle', 'run', 0.16], ['run', 'idle', 0.2], ['attack', 'idle', 0.18], ['attack', 'run', 0.18], ['bash', 'idle', 0.18], ['idle', 'death', 0.1], ['run', 'death', 0.1]])
    if (data.findAnimation(a) && data.findAnimation(b)) mix.setMix(a, b, t);
  return (cache[key] = { P, img, data, mix });
}

// `height` is the on-screen height (world units) of the pixel sprite this rig stands in for.
export function spHero(key, height) {
  const { P, data, mix } = load(key);
  const sk = new spine.Skeleton(data), st = new spine.AnimationState(mix);
  sk.setupPose();
  const v = { isSp: true, isPx: true, key, P, sk, st, sc: height / P.height, top: height, contact: P.contact, base: '', face: 1, spd: 0, px: null, py: null,
    one: null, ot: 0, oneFace: null, hurtCd: 0, tempo: 0.92 + Math.random() * 0.16, lx: 0, ly: 0, lf: 1 };
  spSetBase(v, 'idle');
  st.tracks[0].trackTime = Math.random() * 2;
  return v;
}
const BASE = { idle: 'idle', stun: 'idle', cast: 'idle', run: 'run', walk: 'run', roar: 'idle' };
export function spSetBase(v, name) {
  if (v.base === 'death') { if (name === 'death') return; }
  if (name === 'death') { v.base = 'death'; v.one = null; v.st.clearTrack(1); v.st.setAnimation(0, 'death', false); return; }
  const b = BASE[name] || 'idle';
  v.stun = name === 'stun';
  if (v.base === b) return;
  v.base = b; v.st.setAnimation(0, b, true);
}
export function spAct(v, name, face = null) {
  if (v.base === 'death') return;
  if (name === 'hit') {
    if (v.hurtCd > 0 || v.one) return;
    v.hurtCd = 0.5;
    const e = v.st.setAnimation(2, 'hit', false); e.additive = true; v.st.addEmptyAnimation(2, 0.12, 0);
    return;
  }
  const melee = name === 'attack' || name === 'shoot';
  const anim = melee ? 'attack' : (name === 'cast' || name === 'bash' || name === 'roar') && v.sk.data.findAnimation('bash') ? 'bash' : 'attack';
  const clip = anim === 'bash' ? 'cast' : 'attack';
  // Same rule as the pixel clips: a repeat event does not snap a strike back to its wind-up.
  if (v.one === clip && v.ot < (v.contact[anim] ?? 0.2)) return;
  v.one = clip; v.oneAnim = anim; v.ot = 0; v.oneFace = face;
  v.st.setAnimation(1, anim, false); v.st.addEmptyAnimation(1, 0.16, 0);
}
export function spDie(v) { spSetBase(v, 'death'); }
export function spRevive(v) { v.st.clearTracks(); v.sk.setupPose(); v.base = ''; v.one = null; spSetBase(v, 'idle'); }
const RUN_REF = 110;
export function spTick(v, dt) {
  if (v.hurtCd > 0) v.hurtCd -= dt;
  if (v.one) { v.ot += dt; const a = v.sk.data.findAnimation(v.oneAnim); if (!a || v.ot >= a.duration) v.one = null; }
  const rate = v.base === 'run' && v.spd > 0 ? Math.max(0.75, Math.min(1.4, v.spd / RUN_REF)) : v.base === 'death' ? 1 : v.tempo;
  // Strikes keep their authored timing (hits land on the contact key); only the loop on track 0 is rescaled.
  const t0 = v.st.tracks[0]; if (t0) t0.timeScale = (v.stun ? 0.35 : 1) * rate;
  v.st.update(dt); v.st.apply(v.sk);
}
function pose(v, x, y, face) {
  const sk = v.sk; sk.scaleX = face * v.sc; sk.scaleY = -v.sc; sk.x = x; sk.y = y;
  sk.updateWorldTransform(spine.Physics.update);
}
const renderers = new WeakMap();
export function spDraw(ctx, v, x, y, face = 1, flash = 0, alpha = 1) {
  if (v.one && v.oneFace) face = v.oneFace;
  v.lx = x; v.ly = y; v.lf = face;
  if (!(v.sk && cache[v.key]?.img.complete)) return;
  let R = renderers.get(ctx); if (!R) { R = new spine.SkeletonRenderer(ctx); renderers.set(ctx, R); }
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  pose(v, x, y, face); v.sk.color.a = alpha; R.draw(v.sk);
  if (flash > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; v.sk.color.a = Math.min(1, flash) * 0.45 * alpha; R.draw(v.sk); ctx.restore(); }
  v.sk.color.a = 1; ctx.imageSmoothingEnabled = sm;
}
// Weapon point: the blade tip in the hand bone's space (set up horizontal, pointing forward).
export function spTip(v) {
  const b = v.sk.findBone('hand'); if (!b) return { x: v.lx + v.lf * 26, y: v.ly - v.top * 0.45 };
  const p = b.appliedPose || b, [lx, ly] = v.P?.tip || [56, -4];
  return { x: p.a * lx + p.b * ly + p.worldX, y: p.c * lx + p.d * ly + p.worldY };
}

// Battle and gate scenes draw into a low-resolution pixel buffer. Skeletal actors are queued there
// (with their pixel contact shadow) and drawn afterwards on the full-resolution canvas.
const queue = [];
export function spQueue(v, x, y, face, flash, alpha) { queue.push([v, x, y, face, flash, alpha]); }
export function spFlush(ctx) {
  for (const [v, x, y, face, flash, alpha] of queue.splice(0)) spDraw(ctx, v, x, y, face, flash, alpha);
}
