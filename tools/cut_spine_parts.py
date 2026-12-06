"""Cut a side-view character into cutout parts with overlap and inpainted hidden areas."""
import json, sys
import numpy as np, cv2
from scipy import ndimage
from PIL import Image, ImageDraw

def poly_mask(size, pts):
    m = Image.new('L', size, 0); ImageDraw.Draw(m).polygon(pts, fill=255); return np.asarray(m) > 0

def cut(src, spec, out):
    import os; os.makedirs(out, exist_ok=True)
    im = np.asarray(Image.open(src).convert('RGBA')).copy()
    H, W = im.shape[:2]; op = im[..., 3] > 0
    # Parts marked "under" are cut from a repainted copy where the body hidden behind the front
    # limbs has been drawn in (PixelLab inpaint), so it does not open up when those limbs move.
    under = np.asarray(Image.open(spec['under']).convert('RGBA')) if spec.get('under') else im
    uop = under[..., 3] > 0
    taken = np.zeros((H, W), bool); parts = {}
    for name, p in spec['parts'].items():          # first match wins, in listed order
        if p.get('under'): continue
        m = poly_mask((W, H), p['poly']) & op
        if p.get('blue'):
            r, g, b = im[..., 0].astype(int), im[..., 1].astype(int), im[..., 2].astype(int)
            m &= (b > r + 10) | (im[..., :3].sum(-1) < 120)
        own = m & ~taken
        if not p.get('shared'): taken |= own
        parts[name] = own
    taken_u = np.zeros((H, W), bool)
    # Under parts may take over only what the moving front limbs ("reveal") covered.
    blocked = np.zeros((H, W), bool)
    for name, p in spec['parts'].items():
        if not p.get('under') and name not in spec.get('reveal', []): blocked |= parts[name]
    for name, p in spec['parts'].items():
        if not p.get('under'): continue
        own = poly_mask((W, H), p['poly']) & uop & ~taken_u & ~blocked
        taken_u |= own; parts[name] = own; taken |= own & op
    for name, p in spec['parts'].items():
        img = under if p.get('under') else im
        m = parts[name].copy()
        if 'extra' in p:                                # overlap pixels duplicated under a neighbour
            m |= poly_mask((W, H), p['extra']) & (uop if p.get('under') else op)
        layer = np.zeros_like(im); layer[m] = img[m]
        if 'fill' in p:                                 # hidden area to paint in (revealed when parts move)
            hole = poly_mask((W, H), p['fill']) & ~m
            # Paint the hole with the nearest interior colour of this part, softened, so the fill takes the
            # part's own colours (not its dark outline or the transparent black around it).
            lum = layer[..., :3].astype(int).sum(-1)
            src = m & (lum > 150)                       # interior colours only, not the dark outline
            _, (iy, ix) = ndimage.distance_transform_edt(~src, return_indices=True)
            seed = np.ascontiguousarray(layer[iy, ix, :3])          # every pixel takes its nearest interior colour
            rgb = cv2.GaussianBlur(seed, (5, 5), 0)
            shade = 0.82                                 # a little darker: it sits in the shadow of the part in front
            layer[hole, :3] = (rgb[hole] * shade).astype(np.uint8); layer[hole, 3] = 255
        ys, xs = np.nonzero(layer[..., 3])
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        Image.fromarray(layer[y0:y1, x0:x1]).save(f'{out}/{name}.png')
        p['box'] = [int(x0), int(y0), int(x1), int(y1)]
    left = op & ~taken
    print('unassigned pixels:', int(left.sum()))
    json.dump(spec, open(f'{out}/parts.json', 'w'), indent=1)
    # debug: colour map
    cols = [(230,80,80),(80,200,80),(80,120,240),(240,200,60),(200,80,220),(60,210,210),(250,140,40),(150,150,150),(255,255,255),(120,60,30),(30,90,60),(200,200,120)]
    dbg = np.zeros((H, W, 3), np.uint8)
    for i, (name, m) in enumerate(parts.items()): dbg[m] = cols[i % len(cols)]
    dbg[left] = (255, 0, 255)
    Image.fromarray(dbg).resize((W * 3, H * 3), Image.NEAREST).save(f'{out}/_labels.png')

if __name__ == '__main__':
    cut(sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3])
