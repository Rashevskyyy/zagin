const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const { buildSync } = require('esbuild');

const { outputFiles } = buildSync({
  entryPoints: [path.join(__dirname, '../src/art/pixel.ts')],
  bundle: true, write: false, format: 'cjs', loader: { '.png': 'dataurl' },
});
const moduleStub = { exports: {} };
vm.runInNewContext(outputFiles[0].text, {
  module: moduleStub,
  Image: class { complete = true; naturalWidth = 128; },
});
const { pxHero, pxAct, pxDraw, pxTick, pxDie, pxRevive, pxTip, hasPx, setUnit } = moduleStub.exports;
const v = pxHero('tank');
let mirror, row, origin;
const ctx = {
  save() {}, restore() {}, translate(x,y) { origin = [x,y]; }, rotate() {},
  getTransform() { return {e: .375, f: .625}; },
  scale(x) { mirror = Math.sign(x); },
  drawImage(_, __, sy) { row = sy / v.m.ch; },
};
const draw = (face) => pxDraw(ctx, v, 100, 100, face);

pxAct(v, 'attack', -1);
draw(1);
assert.equal(mirror, -1, 'sword swing faces the selected target');
assert.equal(row, v.m.anims.attack.row);
assert.ok(pxTip(v).x < 100);
pxAct(v, 'bash', 1);
pxAct(v, 'attack', -1);
pxAct(v, 'hit');
draw(-1);
assert.equal(row, v.m.anims.cast.row, 'shield bash is not replaced by a sword swing');
assert.equal(mirror, 1, 'shield bash keeps the original direction');
pxTick(v, 0.1);
draw(-1);
assert.equal(mirror, 1, 'turning mid-animation does not flip the sprite');
pxTick(v, 1);
draw(-1);
assert.equal(row, v.m.anims.idle.row);
assert.equal(mirror, -1, 'facing follows movement again once the action ends');

pxAct(v, 'attack');
draw(-1);
draw(1);
assert.equal(mirror, -1, 'untargeted actions keep the first rendered direction');
pxDie(v);
draw(1);
assert.equal(row, v.m.anims.idle.row);
pxRevive(v);
pxAct(v, 'attack', 1);
draw(-1);
assert.equal(mirror, 1, 'reviving clears the previous animation');
console.log('Pixel Guardian: sword, shield bash, direction and revive passed');

for (const cls of ['tank', 'heal', 'rogue', 'hunt', 'mage', 'seer', 'rune']) {
  assert.ok(hasPx(cls), cls + ' has a pixel atlas');
  const actor = pxHero(cls);
  assert.ok(actor.m.side, cls + ' uses the side-view atlas');
  assert.deepEqual(Object.keys(actor.m.anims).slice(0, 4), ['idle', 'run', 'attack', 'cast']);
  for (const move of ['idle','run','attack','cast']) assert.ok(actor.m.anims[move].n >= 3, cls + ' animates ' + move);
  pxAct(actor, cls === 'hunt' ? 'shoot' : 'attack', -1);
  assert.equal(actor.one, 'attack');
  pxTick(actor, .1);
  pxAct(actor, 'attack', 1);
  assert.ok(actor.ot > 0, 'same attack does not restart before the strike');
  pxTick(actor, 1);
  assert.equal(actor.one, null);
  pxAct(actor, 'cast', 1);
  assert.equal(actor.one, 'cast');
  pxAct(actor, 'attack', -1);
  assert.equal(actor.one, 'cast', 'auto-attack does not clip the cast');
}
console.log('Seven PixelLab atlases, ranged attacks and casts passed');

// Loops play in the packer's order and are entered at the closest pose, not at frame 0.
{
  let col; const rec = { ...ctx, drawImage(_, sx, sy) { col = sx / a.m.cw; row = sy / a.m.ch; } };
  const a = pxHero('tank'), idle = a.m.anims.idle, atk = a.m.anims.attack;
  assert.ok(idle.n >= 16, 'the guard idles on a 16-frame loop');
  for (const cls of ['tank', 'heal', 'rogue', 'hunt', 'mage', 'seer', 'rune']) {
    const q = pxHero(cls).m.anims.idle.seq;
    if (q) for (const [i, f] of q.entries()) if (i) assert.ok(Math.abs(f - q[i - 1]) === 1, cls + ' idle never jumps across the loop');
  }
  pxAct(a, 'attack', 1); pxTick(a, atk.n / atk.fps + .01);
  assert.equal(a.one, null);
  pxDraw(rec, a, 100, 100, 1);
  assert.equal(row, idle.row);
  assert.equal(col, (idle.seq || [...Array(idle.n).keys()])[atk.near.idle[atk.n - 1]], 'after a strike, idle resumes at the pose closest to its last frame');
  const run = a.m.anims.run;
  pxTick(a, .2); pxDraw(rec, a, 100, 100, 1); const from = col;
  assert.ok(Number.isInteger(from));
  moduleStub.exports.pxSetBase(a, 'run'); pxDraw(rec, a, 100, 100, 1);
  assert.equal(row, run.row);
  assert.equal(col, (run.seq || [...Array(run.n).keys()])[idle.near.run[from]], 'idle to run starts from the matching stride');
}
console.log('Loops close smoothly and clips hand over at the nearest pose');

setUnit(1.25);
pxAct(v, 'hit');
pxDraw(ctx, v, 15.375, 22.25);
assert.ok(Math.abs((origin[0]*1.25 + .375) % 1) < 1e-8);
assert.ok(Math.abs((origin[1]*1.25 + .625) % 1) < 1e-8);
assert.equal(v.m.scale, pxHero('rogue').m.scale, 'all class sprites use the same reference pixel grid');
console.log('Pixel rendering: snap includes letterbox and recoil at fractional scale');
