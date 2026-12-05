const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const { buildSync } = require('esbuild');

const { text } = buildSync({
  entryPoints: [path.join(__dirname, '../src/art/temple-pixel.ts')],
  write: false, format: 'iife', globalName: 'Temple', logLevel: 'silent',
}).outputFiles[0];

const layers = [], draws = [];
class RecordingContext {
  constructor() {
    this.ops = [];
    this.imageSmoothingEnabled = true;
    this.fillStyle = '#000000';
    this.stack = [];
  }
  emit(op,...a) { this.ops.push([op, ...a]); }
  save() { this.stack.push([this.imageSmoothingEnabled, this.fillStyle]); this.emit('save'); }
  restore() { [this.imageSmoothingEnabled, this.fillStyle] = this.stack.pop(); this.emit('restore'); }
  fillRect(...p) { this.emit('box', this.fillStyle, ...p); }
  beginPath() { this.emit('begin'); }
  moveTo(...p) { this.emit('move',...p); }
  lineTo(...p) { this.emit('line',...p); }
  closePath() {}
  fill() { this.emit('fill',this.fillStyle); }
  clip() { this.emit('clip'); }
  drawImage(layer,...box) { draws.push([layer,box,this.imageSmoothingEnabled]); }
}

const globals = { document: { createElement(tag) {
  assert.equal(tag,'canvas');
  const ctx = new RecordingContext();
  const layer = { getContext: () => ctx, ctx };
  layers.push(layer);
  return layer;
} } };
vm.createContext(globals);
vm.runInContext(text, globals);
const render = globals.Temple.drawTemplePixel;
const out = new RecordingContext();
const bounds={x:-4,y:-4,w:548,h:968};
const commands = [];
for(let i=0;i<5;i++){
  render(out,540,960,bounds,i);
  assert.equal(out.imageSmoothingEnabled,true);
  const c=layers[i], {ops} = c.ctx;
  assert.equal(c.width,180);
  assert.equal(c.height,320);
  assert.deepEqual(ops[0],['box','#0a1720',0,0,180,320]);
  assert.equal(c.ctx.stack.length,0);
  assert(ops.length>=500);
  assert(ops.every(op=>op.slice(1).every(v=>typeof v!=='number'||Number.isInteger(v))));
  assert.deepEqual(draws[i],[c,[0,0,540,960],false]);
  commands.push(ops);
}
assert.equal(new Set(commands.map(ops=>JSON.stringify(ops))).size,5);
for(let i=0;i<5;i++)render(out,540,960,bounds,i);
assert.equal(layers.length,5,'Resize-independent redraws should reuse a room layer');
assert.equal(out.stack.length,0);
if(process.env.TEMPLE_PIXEL_DUMP) require('node:fs').writeFileSync(process.env.TEMPLE_PIXEL_DUMP,JSON.stringify(commands));
console.log('PASS Temple: five distinct grid layers, cached reuse, context isolation');
