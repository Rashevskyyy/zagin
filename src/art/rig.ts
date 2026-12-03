// @ts-nocheck
// Builds the atlas (one canvas page) and Spine 4.3 skeleton JSON for the shared humanoid rig.
import { attachmentImage } from './painted';
import * as A from './parts';
import * as F from './foes';

// ---------- atlas packing ----------
export function buildAtlas(parts, pageW = 2048) {
  const list = Object.entries(parts).sort((a, b) => b[1].cv.height - a[1].cv.height);
  let x = 2, y = 2, rowH = 0; const pos = {};
  for (const [n, p] of list) {
    const w = p.cv.width, h = p.cv.height;
    if (x + w + 2 > pageW) { x = 2; y += rowH + 2; rowH = 0; }
    pos[n] = [x, y]; x += w + 2; rowH = Math.max(rowH, h);
  }
  const pageH = Math.pow(2, Math.ceil(Math.log2(y + rowH + 2)));
  const page = document.createElement('canvas'); page.width = pageW; page.height = pageH;
  const g = page.getContext('2d');
  let txt = `chibi.png\nsize:${pageW},${pageH}\nfilter:Linear,Linear\npma:false\n`;
  for (const [n, p] of list) {
    const [px, py] = pos[n]; g.drawImage(attachmentImage(n, p.cv), px, py, p.cv.width, p.cv.height);
    txt += `${n}\nbounds:${px},${py},${p.cv.width},${p.cv.height}\n`;
  }
  return { page, txt, pos };
}

// ---------- attachment maths ----------
const D2R = Math.PI / 180;
function att(p, boneWorldRot, tilt = 0, path) {
  const w = p.cv.width, h = p.cv.height, dx = w / 2 - p.px, dy = p.py - h / 2;
  const t = tilt * D2R, th = boneWorldRot * D2R;
  const vx = dx * Math.cos(t) - dy * Math.sin(t), vy = dx * Math.sin(t) + dy * Math.cos(t);
  const lx = vx * Math.cos(th) + vy * Math.sin(th), ly = -vx * Math.sin(th) + vy * Math.cos(th);
  const r = (v) => Math.round(v * 100) / 100;
  return { name: path, x: r(lx), y: r(ly), rotation: r(tilt - boneWorldRot), width: w, height: h };
}

// ---------- humanoid ----------
export const HBONES = [
  { name: 'root' },
  { name: 'hip', parent: 'root', y: 42 },
  { name: 'torso', parent: 'hip', rotation: 90, length: 46 },
  { name: 'head', parent: 'torso', x: 48, length: 60 },
  { name: 'arm_b', parent: 'torso', x: 40, y: 15, rotation: 180, length: 26 },
  { name: 'hand_b', parent: 'arm_b', x: 28 },
  { name: 'off', parent: 'hand_b', x: 5 },
  { name: 'arm_f', parent: 'torso', x: 40, y: -15, rotation: 180, length: 26 },
  { name: 'hand_f', parent: 'arm_f', x: 28 },
  { name: 'weapon', parent: 'hand_f', x: 5 },
  { name: 'leg_b', parent: 'hip', x: -9, rotation: -90, length: 40 },
  { name: 'leg_f', parent: 'hip', x: 9, rotation: -90, length: 40 },
  { name: 'back', parent: 'torso', x: 36, y: 16, rotation: 180 },
];
const WROT = { root: 0, hip: 0, torso: 90, head: 90, arm_b: -90, hand_b: -90, off: -90, arm_f: -90, hand_f: -90, weapon: -90, leg_b: -90, leg_f: -90, back: -90 };
export const HSLOTS = [
  ['shadow', 'root'], ['hair_b', 'head'], ['back', 'back'], ['arm_b', 'arm_b'], ['hand_b', 'hand_b'], ['off_b', 'off'],
  ['leg_b', 'leg_b'], ['leg_f', 'leg_f'], ['torso', 'torso'], ['skirt', 'hip'], ['head', 'head'], ['eyes', 'head'], ['hair_f', 'head'],
  ['off_f', 'off'], ['arm_f', 'arm_f'], ['weapon', 'weapon'], ['hand_f', 'hand_f'],
];
const SLOT_BONE = Object.fromEntries(HSLOTS);

export const CLASSES = {
  tank: { weapon: ['sword', -32], off: ['shield', 0, 'off_f'], hairB: false, variants: { fury: { weapon: ['greatsword', -38] } } },
  heal: { weapon: ['staff', -26], skirt: true, hairB: true, variants: { smite: { weapon: ['scepter', -22] } } },
  rogue: { weapon: ['dagger', -70], off: ['dagger', 150, 'off_b'] },
  hunt: { weapon: ['bow', -34], back: 'quiver', hairB: true },
  mage: { weapon: ['wand', -28], skirt: true, hairB: true, variants: { frost: { weapon: ['icestaff', -24] } } },
  seer: { weapon: ['stonemace', -30], hairB: true, variants: { spring: { weapon: ['springstaff', -22] } } },
  gob: { weapon: ['pick', -30], kind: 'gob', noTier: true },
  sham: { weapon: ['totem', -26], skirt: true, kind: 'sham', noTier: true },
  stalk: { weapon: ['dagger', -70], off: ['dagger', 150, 'off_b'], kind: 'gob', noTier: true },
  fore: { weapon: ['hammer', -30], kind: 'gob', noTier: true },
  big: { weapon: ['hammer', -30], kind: 'gob', noTier: true },
  // Затоплений храм
  deep: { weapon: ['trident', -30], kind: 'fish', noTier: true, foe: true },
  siren: { weapon: ['coral', -24], skirt: true, hairB: true, kind: 'siren', noTier: true, foe: true },
  netter: { weapon: ['hook', -40], off: ['hook', 150, 'off_b'], back: 'net', kind: 'fish', noTier: true, foe: true },
  turtle: { weapon: ['club', -30], back: 'shell', kind: 'turtle', noTier: true, foe: true },
  priest: { weapon: ['pearlstaff', -22], skirt: true, hairB: true, kind: 'siren', noTier: true, foe: true },
  naga: { weapon: ['gtrident', -28], skirt: true, hairB: true, kind: 'siren', noLegs: true, noTier: true, foe: true },
  // Склеп Забутих
  skel: { weapon: ['rustsword', -34], kind: 'skel', noTier: true, foe: true },
  necro: { weapon: ['skullstaff', -22], skirt: true, hairB: true, kind: 'skel', noTier: true, foe: true },
  ghost: { weapon: ['sickle', -30], skirt: true, kind: 'ghost', noLegs: true, noTier: true, foe: true },
  ghoul: { weapon: ['cleaver', -34], kind: 'ghoul', noTier: true, foe: true },
  exec: { weapon: ['axe', -30], hairB: true, kind: 'human', noTier: true, foe: true },
  lord: { weapon: ['runeblade', -36], back: 'tcape', kind: 'skel', noTier: true, foe: true },
};
const WPN = (kind, t) => (F.FOE_WEAPONS.includes(kind) ? F.weapon(kind) : A.weapon(kind, t));

export function buildHumanoid() {
  const parts = {}, skins = [];
  const add = (name, p) => { parts[name] = p; return p; };
  const A_ = (slot, ph, p, tilt = 0) => [slot, ph, att(p, WROT[SLOT_BONE[slot]], tilt, null)];
  const skin = (name, entries) => {
    const attachments = {};
    for (const [slot, ph, a, path] of entries) { (attachments[slot] = attachments[slot] || {})[ph] = { ...a, name: path }; }
    skins.push({ name, attachments });
  };
  const sh = add('shadow', A.shadow());
  const heads = {};
  for (const k of ['human', 'gob', 'sham', ...F.FOE_KINDS]) {
    const HP = F.FOE_KINDS.includes(k) ? F : A;
    heads[k] = { head: add(`${k}/head`, HP.head(k)), open: add(`${k}/eyes`, HP.eyes('open', k)), closed: add(`${k}/eyes_closed`, HP.eyes('closed', k)), x: add(`${k}/eyes_x`, HP.eyes('x', k)) };
  }
  for (const [cls, def] of Object.entries(CLASSES)) {
    const kind = def.kind || 'human', H = heads[kind], e = [], PA = def.foe ? F : A;
    const put = (slot, ph, p, path, tilt = 0) => e.push([slot, ph, att(p, WROT[SLOT_BONE[slot]], tilt), path]);
    put('shadow', 'shadow', sh, 'shadow');
    put('head', 'head', H.head, `${kind}/head`);
    put('eyes', 'eyes', H.open, `${kind}/eyes`); put('eyes', 'eyes_closed', H.closed, `${kind}/eyes_closed`); put('eyes', 'eyes_x', H.x, `${kind}/eyes_x`);
    const hf = add(`${cls}/hand`, PA.hand(cls));
    put('hand_f', 'hand_f', hf, `${cls}/hand`); put('hand_b', 'hand_b', hf, `${cls}/hand`);
    if (!def.noLegs) { const lg = add(`${cls}/leg`, PA.leg(cls, 0)); put('leg_f', 'leg_f', lg, `${cls}/leg`); put('leg_b', 'leg_b', lg, `${cls}/leg`); }
    if (cls !== 'tank') { const ab = add(`${cls}/arm`, PA.arm(cls, 0, false)); put('arm_b', 'arm_b', ab, `${cls}/arm`); put('arm_f', 'arm_f', ab, `${cls}/arm`); }
    if (def.hairB) put('hair_b', 'hair_b', add(`${cls}/hair_b`, PA.hairB(cls)), `${cls}/hair_b`);
    skin(`body/${cls}`, e);
    const tiers = def.noTier ? [0] : [0, 1, 2, 3, 4, 5];
    for (const t of tiers) {
      const a = [], w = [], mkp = list => (slot, ph, p, path, tilt = 0) => list.push([slot, ph, att(p, WROT[SLOT_BONE[slot]], tilt), path]);
      const ap = mkp(a), wp = mkp(w), nm = def.noTier ? cls : `${cls}/t${t}`;
      ap('hair_f', 'hair_f', add(`${nm}/hair_f`, PA.hairF(cls, t)), `${nm}/hair_f`);
      ap('torso', 'torso', add(`${nm}/torso`, PA.torso(cls, t)), `${nm}/torso`);
      if (def.skirt) ap('skirt', 'skirt', add(`${nm}/skirt`, PA.skirt(cls, t)), `${nm}/skirt`);
      if (def.back === 'quiver') ap('back', 'back', add(`${nm}/back`, A.quiver(t)), `${nm}/back`);
      else if (def.back) ap('back', 'back', add(`${nm}/back`, F.back(def.back)), `${nm}/back`);
      if (cls === 'tank') {
        ap('arm_f', 'arm_f', add(`${nm}/arm_f`, A.arm(cls, t, true)), `${nm}/arm_f`);
        ap('arm_b', 'arm_b', add(`${nm}/arm_b`, A.arm(cls, t, false)), `${nm}/arm_b`);
        if (t >= 3) ap('back', 'back', add(`${nm}/back`, A.cape(t)), `${nm}/back`);
      }
      wp('weapon', 'weapon', add(`${nm}/weapon`, WPN(def.weapon[0], t)), `${nm}/weapon`, def.weapon[1]);
      if (def.off) wp(def.off[2], def.off[2], add(`${nm}/off`, WPN(def.off[0], t)), `${nm}/off`, def.off[1]);
      if (def.noTier) skin(`gear/${cls}`, a.concat(w));
      else { skin(`armor/${cls}/t${t}`, a); skin(`weapon/${cls}/t${t}`, w);
        for (const [vn, vd] of Object.entries(def.variants || {})) {
          const vw = [], vp = mkp(vw), vnm = `${cls}/${vn}/t${t}`;
          vp('weapon', 'weapon', add(`${vnm}/weapon`, A.weapon(vd.weapon[0], t)), `${vnm}/weapon`, vd.weapon[1]);
          if (vd.off) vp(vd.off[2], vd.off[2], add(`${vnm}/off`, A.weapon(vd.off[0], t)), `${vnm}/off`, vd.off[1]);
          skin(`weapon/${cls}/${vn}/t${t}`, vw);
        } }
    }
  }
  skins.unshift({ name: 'default', attachments: {} });
  const json = {
    skeleton: { spine: '4.3.13', images: './images/', hash: 'zagin-humanoid', width: 260, height: 260 },
    bones: HBONES,
    slots: HSLOTS.map(([name, bone]) => ({ name, bone, attachment: name })),
    skins,
    animations: humanoidAnims(),
  };
  return { parts, json };
}

// ---------- animations ----------
const K = (time, value, curve) => (curve ? { time, value, curve } : { time, value });
const ease = [0.25, 0, 0.75, 1]; // bezier handles are given in absolute time/value; helper below builds them
function rot(keys) { // keys: [[t,v],...] smooth ease-in-out
  return keys.map(([t, v], i) => {
    const o = { value: v }; if (t) o.time = t;
    const n = keys[i + 1]; if (n) { const dt = n[0] - t; o.curve = [t + dt * 0.33, v, n[0] - dt * 0.33, n[1]]; }
    return o;
  });
}
function tr(keys) {
  return keys.map(([t, x, y], i) => {
    const o = { x, y }; if (t) o.time = t;
    const n = keys[i + 1]; if (n) { const dt = n[0] - t; o.curve = [t + dt * 0.33, x, n[0] - dt * 0.33, n[1], t + dt * 0.33, y, n[0] - dt * 0.33, n[2]]; }
    return o;
  });
}
// ---------- boss rig ----------
export function buildBoss() {
  const parts = {}, add = (n, p) => (parts['boss/' + n] = p);
  const B = {}; for (const k of ['body', 'crystals', 'crystals_b', 'head', 'horn', 'horn_b', 'leg', 'tail', 'shadow']) B[k] = add(k, A.bossPart(k));
  const bones = [
    { name: 'root' },
    { name: 'body', parent: 'root', y: 128, length: 60 },
    { name: 'back', parent: 'body', x: -20, y: 66 },
    { name: 'head', parent: 'body', x: 130, y: 26, length: 120 },
    { name: 'horn', parent: 'head', x: 84, y: 56 },
    { name: 'tail', parent: 'body', x: -140, y: 6, rotation: 165, length: 140 },
    { name: 'leg_fb', parent: 'body', x: 76, y: -46, rotation: -90, length: 80 },
    { name: 'leg_bb', parent: 'body', x: -104, y: -46, rotation: -90, length: 80 },
    { name: 'leg_ff', parent: 'body', x: 98, y: -54, rotation: -90, length: 80 },
    { name: 'leg_bf', parent: 'body', x: -80, y: -54, rotation: -90, length: 80 },
  ];
  const W = { root: 0, body: 0, back: 0, head: 0, horn: 0, tail: 165, leg_fb: -90, leg_bb: -90, leg_ff: -90, leg_bf: -90 };
  const slots = [['shadow', 'root'], ['leg_bb', 'leg_bb'], ['leg_fb', 'leg_fb'], ['tail', 'tail'], ['crystals', 'back'], ['body', 'body'], ['leg_bf', 'leg_bf'], ['leg_ff', 'leg_ff'], ['head', 'head'], ['horn', 'horn']];
  const SB = Object.fromEntries(slots), at = {};
  const put = (slot, ph, p, path, tilt = 0) => ((at[slot] = at[slot] || {})[ph] = { ...att(p, W[SB[slot]], tilt), name: 'boss/' + path });
  put('shadow', 'shadow', B.shadow, 'shadow'); put('body', 'body', B.body, 'body'); put('head', 'head', B.head, 'head');
  put('crystals', 'crystals', B.crystals, 'crystals'); put('crystals', 'crystals_b', B.crystals_b, 'crystals_b');
  put('horn', 'horn', B.horn, 'horn'); put('horn', 'horn_b', B.horn_b, 'horn_b');
  for (const l of ['leg_fb', 'leg_bb', 'leg_ff', 'leg_bf']) put(l, 'leg', B.leg, 'leg');
  put('tail', 'tail', B.tail, 'tail', 180);
  const wat = {}, WP = {}; for (const k of ['body', 'head', 'leg', 'tail', 'shadow']) WP[k] = (parts['wolf/' + k] = A.wolfPart(k));
  const wput = (slot, ph, p, path, tilt = 0) => ((wat[slot] = wat[slot] || {})[ph] = { ...att(p, W[SB[slot]], tilt), name: 'wolf/' + path });
  wput('shadow', 'shadow', WP.shadow, 'shadow'); wput('body', 'body', WP.body, 'body'); wput('head', 'head', WP.head, 'head'); wput('tail', 'tail', WP.tail, 'tail', 180);
  for (const l of ['leg_fb', 'leg_bb', 'leg_ff', 'leg_bf']) wput(l, 'leg', WP.leg, 'leg');
  const json = {
    skeleton: { spine: '4.3.13', images: './images/', hash: 'zagin-boss', width: 420, height: 360 },
    bones, slots: slots.map(([name, bone]) => ({ name, bone, attachment: name.startsWith('leg') ? 'leg' : name })),
    skins: [{ name: 'default', attachments: {} }, { name: 'boss', attachments: at }, { name: 'wolf', attachments: wat }],
    animations: {
      idle: { bones: { body: { translate: tr([[0, 0, 0], [0.8, 0, -4], [1.6, 0, 0]]) }, head: { rotate: rot([[0, 0], [0.8, -3], [1.6, 0]]) }, tail: { rotate: rot([[0, 0], [0.8, 6], [1.6, 0]]) } } },
      walk: { bones: {
        body: { translate: tr([[0, 0, 0], [0.2, 0, 5], [0.4, 0, 0], [0.6, 0, 5], [0.8, 0, 0]]) },
        leg_ff: { rotate: rot([[0, 22], [0.4, -22], [0.8, 22]]) }, leg_bb: { rotate: rot([[0, 22], [0.4, -22], [0.8, 22]]) },
        leg_fb: { rotate: rot([[0, -22], [0.4, 22], [0.8, -22]]) }, leg_bf: { rotate: rot([[0, -22], [0.4, 22], [0.8, -22]]) },
        head: { rotate: rot([[0, -2], [0.4, 3], [0.8, -2]]) }, tail: { rotate: rot([[0, -6], [0.4, 8], [0.8, -6]]) } } },
      attack: { bones: {
        body: { translate: tr([[0, 0, 0], [0.35, -26, 4], [0.5, 46, -6], [0.75, 30, -4], [1.1, 0, 0]]), rotate: rot([[0, 0], [0.35, 6], [0.5, -8], [1.1, 0]]) },
        head: { rotate: rot([[0, 0], [0.35, 16], [0.5, -26], [0.75, -20], [1.1, 0]]) },
        leg_ff: { rotate: rot([[0, 0], [0.35, -14], [0.5, 26], [1.1, 0]]) }, leg_fb: { rotate: rot([[0, 0], [0.35, -10], [0.5, 20], [1.1, 0]]) },
        leg_bf: { rotate: rot([[0, 0], [0.35, 18], [0.5, -20], [1.1, 0]]) }, tail: { rotate: rot([[0, 0], [0.35, -14], [0.5, 16], [1.1, 0]]) } } },
      roar: { bones: {
        head: { rotate: rot([[0, 0], [0.3, 28], [0.4, 32], [0.5, 28], [0.6, 32], [0.7, 28], [0.8, 32], [1.2, 0]]) },
        body: { translate: tr([[0, 0, 0], [0.3, -12, 2], [0.9, -12, 2], [1.2, 0, 0]]), rotate: rot([[0, 0], [0.3, 6], [0.9, 6], [1.2, 0]]) },
        tail: { rotate: rot([[0, 0], [0.3, 20], [1.2, 0]]) } } },
      stagger: { bones: {
        head: { rotate: rot([[0, 0], [0.12, -30], [0.5, -24], [0.9, 0]]) },
        body: { translate: tr([[0, 0, 0], [0.12, -18, -10], [0.5, -14, -8], [0.9, 0, 0]]), rotate: rot([[0, 0], [0.12, -8], [0.9, 0]]) },
        leg_ff: { rotate: rot([[0, 0], [0.12, 18], [0.9, 0]]) } } },
      death: { bones: {
        body: { translate: tr([[0, 0, 0], [0.2, -6, 6], [0.8, -10, -58], [0.95, -10, -52], [1.1, -10, -58]]), rotate: rot([[0, 0], [0.8, -8], [1.1, -6]]) },
        head: { rotate: rot([[0, 0], [0.2, 20], [0.8, -36], [1.1, -32]]) },
        leg_ff: { rotate: rot([[0, 0], [0.8, 60]]) }, leg_fb: { rotate: rot([[0, 0], [0.8, 50]]) }, leg_bf: { rotate: rot([[0, 0], [0.8, -55]]) }, leg_bb: { rotate: rot([[0, 0], [0.8, -50]]) },
        tail: { rotate: rot([[0, 0], [0.8, -30]]) } },
        slots: { crystals: { attachment: [{ time: 0.8, name: 'crystals_b' }] } } },
    },
  };
  return { parts, json };
}
function humanoidAnims() {
  return {
    idle: { bones: {
      hip: { translate: tr([[0, 0, 0], [0.6, 0, -2], [1.2, 0, 0]]) },
      torso: { rotate: rot([[0, 0], [0.6, 2.5], [1.2, 0]]) },
      head: { rotate: rot([[0, 0], [0.6, -3], [1.2, 0]]) },
      arm_f: { rotate: rot([[0, 0], [0.6, 5], [1.2, 0]]) },
      arm_b: { rotate: rot([[0, 0], [0.6, -5], [1.2, 0]]) },
    } },
    run: { bones: {
      leg_f: { rotate: rot([[0, 34], [0.25, -30], [0.5, 34]]) },
      leg_b: { rotate: rot([[0, -30], [0.25, 34], [0.5, -30]]) },
      arm_f: { rotate: rot([[0, -38], [0.25, 34], [0.5, -38]]) },
      arm_b: { rotate: rot([[0, 34], [0.25, -38], [0.5, 34]]) },
      hip: { translate: tr([[0, 0, 0], [0.125, 0, 5], [0.25, 0, 0], [0.375, 0, 5], [0.5, 0, 0]]) },
      torso: { rotate: rot([[0, -10], [0.25, -12], [0.5, -10]]) },
      head: { rotate: rot([[0, 7], [0.25, 9], [0.5, 7]]) },
    } },
    attack: { bones: {
      arm_f: { rotate: rot([[0, 0], [0.14, -150], [0.24, 28], [0.34, 22], [0.5, 0]]) },
      weapon: { rotate: rot([[0, 0], [0.14, 25], [0.24, -35], [0.5, 0]]) },
      arm_b: { rotate: rot([[0, 0], [0.14, 30], [0.24, -40], [0.5, 0]]) },
      torso: { rotate: rot([[0, 0], [0.14, 10], [0.24, -16], [0.5, 0]]) },
      head: { rotate: rot([[0, 0], [0.14, -6], [0.24, 8], [0.5, 0]]) },
      hip: { translate: tr([[0, 0, 0], [0.14, -4, -2], [0.24, 10, -3], [0.5, 0, 0]]) },
      leg_f: { rotate: rot([[0, 0], [0.24, 22], [0.5, 0]]) },
      leg_b: { rotate: rot([[0, 0], [0.24, -16], [0.5, 0]]) },
    } },
    shoot: { bones: {
      arm_f: { rotate: rot([[0, 0], [0.15, 88], [0.55, 88], [0.7, 0]]) },
      weapon: { rotate: rot([[0, 0], [0.15, -88], [0.55, -88], [0.7, 0]]) },
      arm_b: { rotate: rot([[0, 0], [0.15, 78], [0.45, 58], [0.5, 96], [0.7, 0]]) },
      torso: { rotate: rot([[0, 0], [0.15, 4], [0.5, 6], [0.55, 1], [0.7, 0]]) },
      head: { rotate: rot([[0, 0], [0.15, -4], [0.7, 0]]) },
    } },
    cast: { bones: {
      arm_f: { rotate: rot([[0, 0], [0.25, 118], [0.6, 110], [0.9, 118]]) },
      weapon: { rotate: rot([[0, 0], [0.25, -128], [0.6, -122], [0.9, -128]]) },
      arm_b: { rotate: rot([[0, 0], [0.25, 70], [0.6, 60], [0.9, 70]]) },
      torso: { rotate: rot([[0, 0], [0.25, 7], [0.6, 4], [0.9, 7]]) },
      head: { rotate: rot([[0, 0], [0.25, -5], [0.9, -5]]) },
      hip: { translate: tr([[0, 0, 0], [0.25, 0, 3], [0.6, 0, 1], [0.9, 0, 3]]) },
    } },
    leap: { bones: {
      hip: { translate: tr([[0, 0, 0], [0.1, 0, -9], [0.22, 0, 4], [0.5, 0, 2], [0.6, 0, -6], [0.75, 0, 0]]) },
      leg_f: { rotate: rot([[0, 0], [0.1, 24], [0.22, 70], [0.5, 60], [0.6, 10], [0.75, 0]]) },
      leg_b: { rotate: rot([[0, 0], [0.1, -20], [0.22, 46], [0.5, 40], [0.6, -10], [0.75, 0]]) },
      arm_f: { rotate: rot([[0, 0], [0.22, -165], [0.5, -170], [0.6, 36], [0.75, 0]]) },
      weapon: { rotate: rot([[0, 0], [0.5, 20], [0.6, -30], [0.75, 0]]) },
      arm_b: { rotate: rot([[0, 0], [0.22, 140], [0.5, 120], [0.6, -20], [0.75, 0]]) },
      torso: { rotate: rot([[0, 0], [0.1, -12], [0.22, 8], [0.5, 10], [0.6, -22], [0.75, 0]]) },
      head: { rotate: rot([[0, 0], [0.22, -8], [0.6, 12], [0.75, 0]]) },
    } },
    hit: { bones: {
      torso: { rotate: rot([[0, 0], [0.07, 15], [0.3, 0]]) },
      head: { rotate: rot([[0, 0], [0.07, 12], [0.3, 0]]) },
      hip: { translate: tr([[0, 0, 0], [0.07, -6, 0], [0.3, 0, 0]]) },
      arm_f: { rotate: rot([[0, 0], [0.07, 20], [0.3, 0]]) },
    }, slots: { eyes: { attachment: [{ name: 'eyes_closed' }, { time: 0.22, name: 'eyes' }] } } },
    stun: { bones: {
      head: { rotate: rot([[0, -10], [0.5, 10], [1, -10]]) },
      torso: { rotate: rot([[0, 5], [0.5, -5], [1, 5]]) },
      arm_f: { rotate: rot([[0, 10], [0.5, 20], [1, 10]]) },
    }, slots: { eyes: { attachment: [{ name: 'eyes_x' }] } } },
    death: { bones: {
      hip: { rotate: rot([[0, 0], [0.12, -10], [0.55, 86], [0.68, 80], [0.8, 86]]), translate: tr([[0, 0, 0], [0.12, -3, 2], [0.55, -10, -30], [0.68, -10, -26], [0.8, -10, -30]]) },
      arm_f: { rotate: rot([[0, 0], [0.55, 50], [0.8, 40]]) },
      arm_b: { rotate: rot([[0, 0], [0.55, -40], [0.8, -30]]) },
      leg_f: { rotate: rot([[0, 0], [0.55, 30], [0.8, 20]]) },
      head: { rotate: rot([[0, 0], [0.55, -16], [0.8, -10]]) },
    }, slots: { eyes: { attachment: [{ name: 'eyes' }, { time: 0.12, name: 'eyes_x' }] } } },
    blink: { slots: { eyes: { attachment: [{ name: 'eyes_closed' }, { time: 0.12, name: 'eyes' }] } } },
    victory: { bones: {
      arm_f: { rotate: rot([[0, 0], [0.2, 150], [0.5, 140], [0.8, 150]]) },
      weapon: { rotate: rot([[0, 0], [0.2, -150], [0.8, -150]]) },
      hip: { translate: tr([[0, 0, 0], [0.2, 0, 12], [0.4, 0, 0], [0.6, 0, 10], [0.8, 0, 0]]) },
    } },
  };
}
