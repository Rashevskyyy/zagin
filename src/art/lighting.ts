import { paintDetail } from './world-pixellab/combat-detail/render';
import { mk } from './paint';

type Dungeon = 'mines' | 'temple' | 'crypt';
const sources = {
  mines: [[70, 44, 115], [470, 44, 115], [42, 170, 84]],
  crypt: [[210, 34, 112], [330, 34, 112], [104, 100, 76]],
  temple: [[170, 100, 180], [370, 140, 180]],
};

function pool(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

let mask: HTMLCanvasElement;
let cachedKey = '';
export function paintLighting(ctx: CanvasRenderingContext2D, dungeon: Dungeon, top: number, height: number, scale: number) {
  if (typeof document.createElement !== 'function') return;
  const key = [dungeon, height, scale].join('/');
  if (key !== cachedKey) {
    const [canvas, light] = mk(540 * scale, height * scale) as [HTMLCanvasElement, CanvasRenderingContext2D];
    mask = canvas;
    light.scale(scale, scale);
    const shade = light.createRadialGradient(270, height * .48, 48, 270, height * .48, height * .65);
    shade.addColorStop(0, 'rgba(11,14,26,.07)');
    shade.addColorStop(1, 'rgba(8,10,19,.52)');
    light.fillStyle = shade;
    light.fillRect(0, 0, 540, height);
    light.globalCompositeOperation = 'destination-out';
    for (const [x, y, r] of sources[dungeon]) pool(light, x, y, r, '#fff');
    cachedKey = key;
  }
  ctx.drawImage(mask, 0, top, 540, height);
}

export function drawMotes(ctx: CanvasRenderingContext2D, dungeon: Dungeon, top: number, height: number, time: number) {
  ctx.save();

  for (let i = 0; i < 9; i++) {
    const phase = i * 19.17;
    const x = (i * 97 + Math.sin(time * .29 + phase) * 13 + 540) % 540;
    const y = top + height - ((i * 137 + time * (4 + i % 4)) % height);
    const key=dungeon==='mines'?'embers':dungeon==='temple'?'frost-patch':'shards';
    paintDetail(ctx,key,x,y,i%3?5:7,undefined,phase,.16+.15*(1+Math.sin(time+phase)));
  }
  ctx.restore();
}

export function spellLight(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, opacity: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(x, y);
  ctx.scale(1, .58);
  pool(ctx, 0, 0, radius, 'rgba(255,154,70,' + opacity + ')');
  ctx.restore();
}
