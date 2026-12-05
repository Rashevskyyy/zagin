// Run directly: node tests/masteries.cjs
const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const { buildSync } = require('esbuild');
const result = buildSync({
  stdin: {
    contents: `export * from './src/data/masteries'; export { TALENTS, TAL_LV } from './src/data/talents'; export { SPECS } from './src/data/index';`,
    resolveDir: path.resolve(__dirname, '..'),
  },
  bundle: true,
  write: false,
  format: 'cjs',
  logLevel: 'silent',
});
const moduleShim = { exports: {} };
vm.runInThisContext(`(function(module, exports) {${result.outputFiles[0].text}\n})`)(moduleShim, moduleShim.exports);
const { MASTERIES, SPECS, TALENTS, TAL_LV, masteryEligible, masteryFor } = moduleShim.exports;
assert.deepEqual(Object.keys(MASTERIES).sort(), Object.keys(SPECS).sort());
const ids = new Set(), events = new Set(), effects = new Set();
for (const [spec, nodes] of Object.entries(MASTERIES)) {
  assert.deepEqual(nodes.map(node => node.level), [3, 5], spec);
  const skills = SPECS[spec].sk;
  for (const [pos, node] of nodes.entries()) {
    const tag = `${spec} / ${node.id}`;
    assert.ok(!ids.has(node.id), tag);
    assert.ok(node.name && node.text, tag);
    assert.equal(node.requires.length, pos + 1, tag);
    ids.add(node.id);
    events.add(node.event);
    effects.add(node.effect.kind);
    const tiers = node.requires.map(id => TALENTS[spec].findIndex(tier => tier.some(talent => talent.id === id)));
    assert.deepEqual(tiers, pos === 0 ? [0] : [0, 1], tag);
    assert.ok(tiers.every(tier => TAL_LV[tier] <= node.level), tag);
    assert.equal(masteryEligible(node, node.level, new Set(node.requires)), true, tag);
    assert.equal(masteryEligible(node, node.level - 1, node.requires), false, tag);
    assert.equal(masteryEligible(node, node.level, node.requires.slice(1)), false, tag);
    assert.equal(masteryFor(spec, node.id, node.level, node.requires), node, tag);
    assert.equal(masteryFor(spec, node.id, node.level, ['irrelevant']), undefined, tag);
    assert.equal(masteryFor(spec, node.id, NaN, node.requires), undefined, tag);
    if (node.event === 'skill') {
      assert.ok(skills.includes(node.skill), tag);
      assert.ok(node.cooldown >= 14, tag);
    } else assert.equal(node.skill, undefined, tag);
    if (node.event === 'interrupt') assert.ok(SPECS[spec].kick, tag);
    if (node.effect.kind === 'skillReady') assert.ok(skills.includes(node.effect.skill), tag);
    else assert.ok(node.effect.amount > 0 && node.effect.amount <= (node.effect.kind === 'strike' ? 2 : .25), tag);
  }
  assert.notEqual(nodes[0].requires[0], nodes[1].requires[0], spec + ' pathways require different openers');
}
assert.equal(ids.size, 28);
assert.equal(events.size, 4);
assert.equal(effects.size, 7);
assert.equal(masteryFor('not.a.spec', 'invented', 99, []), undefined);
assert.equal(masteryFor('constructor', 'invented', 99, []), undefined);
assert.equal(masteryFor('tank.def', undefined, 99, ['def_heavy']), undefined);
console.log('28 mastery nodes validated across all 14 specializations');
