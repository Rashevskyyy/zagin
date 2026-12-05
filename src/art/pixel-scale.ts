// Pixel art is only ever drawn at whole multiples of its own pixels. To make an image smaller,
// a half-size copy is built once by majority pooling (each 2x2 block keeps its most common
// opaque colour), which keeps outlines solid instead of dropping every other row and column.
type Src = HTMLImageElement | HTMLCanvasElement;
const halves = new WeakMap<Src, HTMLCanvasElement>();
const size = (im: Src) => [ (im as HTMLImageElement).naturalWidth || im.width, (im as HTMLImageElement).naturalHeight || im.height ];

function halfOf(im: Src): Src {
  const cached = halves.get(im); if (cached) return cached;
  const [w, h] = size(im); if (w < 4 || h < 4 || typeof document === 'undefined') return im;
  const src = document.createElement('canvas'); src.width = w; src.height = h;
  const sg = src.getContext('2d'); if (!sg) return im; sg.drawImage(im, 0, 0);
  let data: ImageData; try { data = sg.getImageData(0, 0, w, h); } catch { return im; }
  const W = Math.ceil(w / 2), H = Math.ceil(h / 2), out = document.createElement('canvas'); out.width = W; out.height = H;
  const og = out.getContext('2d'); if (!og) return im; const od = og.createImageData(W, H), s = data.data, d = od.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const votes = new Map<number, number>(); let opaque = 0, best = -1, bestN = 0;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const sx = x * 2 + i, sy = y * 2 + j; if (sx >= w || sy >= h) continue;
      const o = (sy * w + sx) * 4; if (s[o + 3] < 128) continue; opaque++;
      const key = (s[o] << 16) | (s[o + 1] << 8) | s[o + 2], n = (votes.get(key) || 0) + 1; votes.set(key, n);
      // ties go to the darker colour so outlines survive
      if (n > bestN || (n === bestN && key < best)) { bestN = n; best = key; }
    }
    const o = (y * W + x) * 4;
    if (opaque >= 2 && best >= 0) { d[o] = best >> 16; d[o + 1] = (best >> 8) & 255; d[o + 2] = best & 255; d[o + 3] = 255; }
  }
  og.putImageData(od, 0, 0);
  // remember which original art this copy comes from (tests check that native assets are used)
  out.dataset.native = (im as HTMLCanvasElement).dataset?.native || `${w}x${h}`;
  halves.set(im, out); return out;
}

/** Source and whole-number scales that best match a requested on-screen size in device pixels. */
export function pixelFit(im: Src, dw: number, dh?: number) {
  let src: Src = im; let [w, h] = size(im);
  const want = Math.min(dw / w, dh ? dh / h : Infinity);
  for (let n = 0, r = want; r < 0.7 && w > 8 && n < 3; n++, r *= 2) { src = halfOf(src); [w, h] = size(src); }
  const kx = Math.max(1, Math.round(dw / w)), ky = dh ? Math.max(1, Math.round(dh / h)) : kx;
  return { src, w: w * kx, h: h * ky };
}
