"""Pack the side-view PixelLab art (east direction only) into one atlas per unit.

Usage: python3 tools/pack_side_art.py tools/side_art.json

Each manifest entry names a folder under assets/px-src/side/<key> holding one
sub-folder of east frames per clip (idle, run, attack, cast, optional hurt) and a
portrait.png. The game mirrors the art for units facing west. Frames are centred on
a common cell without resampling (PixelLab's larger v3 canvases share the 64px
canvas centre). `screen_height` is the on-screen height of the art the unit had
before, so every unit keeps its size in battle; optional `frames` keeps only the listed
frame indices of a clip; `scale` pins the pixel scale instead (animals, whose side
profile is much lower than their old three-quarter view); `tip` pins the weapon point.

PixelLab loops rarely close: the last frame is often far from the first, so a plain
0..n-1 loop visibly restarts. Each loop therefore gets a playback order (`seq`): idle
breathes back and forth when its seam is rough, a run drops up to two frames at its
ends when that closes the stride cleanly (`loop: {"idle": "cycle"}` keeps the plain
order). Every frame also records the closest pose in each loop (`near`), so the game
enters idle or run from the pose it is leaving instead of from frame 0.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'assets/px-src/side'
OUT = ROOT / 'src/art/px/side'
ANIMS = ('idle', 'run', 'attack', 'cast', 'hurt')  # hurt is optional
LOOPS = ('idle', 'run')
SEAM_ROUGH = 1.35  # last->first change, relative to the clip's average frame step


def pose_distance(a, b):
    """Mean RGBA change over pixels where either pose is drawn (silhouette changes count)."""
    m = (a[..., 3] > 0) | (b[..., 3] > 0)
    return float(np.abs(a - b)[m].sum()) / max(1, int(m.sum()))


def loop_order(name, cells, mode=None):
    n = len(cells)
    steps = [pose_distance(cells[i], cells[i + 1]) for i in range(n - 1)]
    step = sum(steps) / len(steps) or 1
    seam = pose_distance(cells[-1], cells[0]) / step
    if mode == 'cycle' or seam <= SEAM_ROUGH or n < 4:
        return list(range(n))
    if name == 'idle' or mode == 'pingpong':
        return list(range(n)) + list(range(n - 2, 0, -1))
    # run: keep the stride, but let it start or end up to two frames early if that closes it
    best = (seam, 0, n - 1)
    for a in range(3):
        for b in range(n - 1, n - 4, -1):
            if b - a + 1 >= n - 2:
                best = min(best, (pose_distance(cells[b], cells[a]) / step, a, b))
    r, a, b = best
    return list(range(a, b + 1)) if r <= 1.0 and seam >= 1.3 else list(range(n))


def frames(folder):
    files = sorted(folder.glob('*.png'), key=lambda p: int(p.stem.rsplit('_', 1)[-1]))
    if len(files) < 2:
        raise ValueError(f'{folder}: expected an animation, found {len(files)} frames')
    out = []
    for f in files:
        with Image.open(f) as im:
            out.append(im.convert('RGBA'))
    if len({im.tobytes() for im in out}) < 2:
        raise ValueError(f'{folder}: frames do not move')
    return out


def save_png(im, path):
    """Save as an indexed PNG (palette + per-entry alpha), several times smaller than RGBA.
    Atlases with at most 256 RGBA colours are stored exactly."""
    colors = im.getcolors(256)
    if colors is None:
        # A few generated clips add stray tints (spell sparks); fold them into 256 colours, undithered.
        im = im.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert('RGBA')
        colors = im.getcolors(256)
    rgba = [c for _, c in colors]
    index = {c: i for i, c in enumerate(rgba)}
    out = Image.new('P', im.size)
    out.putdata([index[c] for c in im.get_flattened_data()])
    out.putpalette([v for c in rgba for v in c[:3]])
    out.info['transparency'] = bytes(c[3] for c in rgba)
    out.save(path, optimize=True, transparency=bytes(c[3] for c in rgba))
    with Image.open(path) as check:
        assert list(check.convert('RGBA').get_flattened_data()) == list(im.get_flattened_data()), path


def pack_one(key, unit):
    src = SRC / key
    rows = {name: frames(src / name) for name in ANIMS if (src / name).is_dir()}
    for name, keep in unit.get('frames', {}).items():  # drop frames where a prop pops
        rows[name] = [rows[name][i] for i in keep]
    missing = {'idle', 'run', 'attack', 'cast'} - set(rows)
    if missing:
        raise ValueError(f'{key}: missing clips {missing}')
    with Image.open(src / 'portrait.png') as im:
        portrait = im.convert('RGBA')
    cw0 = max(im.width for row in rows.values() for im in row)
    ch0 = max(im.height for row in rows.values() for im in row)

    # PixelLab draws each clip on its own canvas, so the figure sits at slightly different
    # spots per clip. Align every clip's first frame to the idle pose by the head (what the
    # eye tracks) and the feet, or the sprite jumps sideways on every clip change.
    def head_feet(im):
        a = im.getchannel('A')
        bb = a.getbbox()
        xs = [x for y in range(bb[1], min(bb[1] + 12, im.height)) for x in range(im.width) if a.getpixel((x, y)) > 128]
        return (cw0 - im.width) / 2 + sum(xs) / len(xs), (ch0 - im.height) // 2 + bb[3]
    rx, rb = head_feet(rows['idle'][0])
    shift = {}
    for name, row in rows.items():
        hx, fb = head_feet(row[0])
        shift[name] = (max(-10, min(10, round(rx - hx))), max(-4, min(4, rb - fb)))
        # Strikes that end far from the rest pose wind back through their own frames.
        if name in ('attack', 'cast') and not unit.get('no_recover'):
            ex, _ = head_feet(row[-1])
            if abs(ex + shift[name][0] - rx) > 4 and len(row) > 3:
                rows[name] = row + [row[i] for i in range(len(row) - 3, -1, -2)]
    px = max(abs(dx) for dx, _ in shift.values())
    py = max(abs(dy) for _, dy in shift.values())
    cw, ch = cw0 + 2 * px, ch0 + 2 * py
    cols = max(max(map(len, rows.values())), 1)
    sheet = Image.new('RGBA', (cw * cols, ch * len(rows) + portrait.height))
    anims = {}
    for r, name in enumerate(rows):
        dx, dy = shift[name]
        for i, im in enumerate(rows[name]):
            sheet.paste(im, (cw * i + (cw - im.width) // 2 + dx, ch * r + (ch - im.height) // 2 + dy))
        anims[name] = {'row': r, 'n': len(rows[name]), 'fps': unit['fps'][name]}
    sheet.paste(portrait, (0, ch * len(rows)))

    # Loop order and pose matching, measured on the aligned cells exactly as they are drawn.
    cells = {name: [np.asarray(sheet.crop((cw * i, ch * r, cw * (i + 1), ch * (r + 1))), dtype=np.int16)
                    for i in range(len(rows[name]))] for r, name in enumerate(rows)}
    for name in LOOPS:
        seq = loop_order(name, cells[name], unit.get('loop', {}).get(name))
        if seq != list(range(len(rows[name]))):
            anims[name]['seq'] = seq
    for name in rows:
        anims[name]['near'] = {
            to: [min(range(len(anims[to].get('seq', range(anims[to]['n'])))),
                     key=lambda p: pose_distance(c, cells[to][anims[to].get('seq', list(range(anims[to]['n'])))[p]]))
                 for c in cells[name]]
            for to in LOOPS if to != name}

    # Anchor: the lowest opaque row of the first idle frame, at the figure's horizontal centre
    # of mass. The game mirrors the sprite around this point when a unit turns, so a pivot at
    # the feet would swing a body, tail or shroud that leans off them across the screen.
    idle = rows['idle'][0]
    ox, oy = (cw - idle.width) // 2, (ch - idle.height) // 2
    alpha = idle.getchannel('A')
    left, top0, right, bottom = alpha.getbbox()
    bottom -= 1
    xs = [x for y in range(idle.height) for x in range(idle.width) if alpha.getpixel((x, y)) > 128]
    fx, fy = ox + round(sum(xs) / len(xs)), oy + bottom
    top = min(im.getchannel('A').getbbox()[1] + (ch - im.height) // 2 for im in rows['idle'])
    height = fy - top
    # Tip (weapon point for slashes and projectiles): the front-most pixels of the idle pose.
    front = [(x, y) for x in range(right - 3, right) for y in range(idle.height) if alpha.getpixel((x, y)) > 128]
    # Melee weapons held low would put slashes at the feet: keep the point at least chest-high.
    tip = unit.get('tip') or [ox + right - 1 - fx,
                              min(oy + round(sum(y for _, y in front) / len(front)) - fy, -round(height * 0.4))]
    meta = {
        'cw': cw, 'ch': ch, 'foot': [fx, fy], 'height': height,
        'scale': unit.get('scale') or round(unit['screen_height'] / height, 3), 'tip': tip,
        'portrait': {'x': 0, 'y': ch * len(rows), 'w': portrait.width, 'h': portrait.height},
        'anims': anims, 'side': True,
    }
    save_png(sheet, OUT / f'{key}.png')
    return meta


def main(manifest):
    spec = json.loads(manifest.read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    lines = ['// Generated by tools/pack_side_art.py from PixelLab side-view exports (east only).']
    entries = {}
    for key, unit in spec.items():
        entries[key] = pack_one(key, unit)
        lines.append(f"import {key.replace('-', '_')} from './{key}.png';")
        m = entries[key]
        print(f"{key:14} cell {m['cw']}x{m['ch']} h{m['height']} x{m['scale']} tip {m['tip']} "
              + ' '.join(f"{a}:{v['n']}" + ('~' + str(len(v['seq'])) if 'seq' in v else '') for a, v in m['anims'].items()))
    lines.append('export const SIDE_SETS = {')
    for key, meta in entries.items():
        lines.append(f"  '{key}': {{src:{key.replace('-', '_')}, ...{json.dumps(meta, separators=(',', ':'))}}},")
    (OUT / 'index.ts').write_text('\n'.join(lines + ['};', '']))


if __name__ == '__main__':
    main(Path(sys.argv[1]))
