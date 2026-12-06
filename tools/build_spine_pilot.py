"""Build the skeletal (Spine) pilot characters from cut-out parts.

usage: python3 tools/build_spine_pilot.py
Reads assets/spine-src/<key>/ (parts cut by tools/cut_spine_parts.py, with parts.json boxes in
source-image pixels), packs one atlas page per character and writes a Spine 4 skeleton with its
animations to src/art/spine-pilot/. Pivots below are in source-image pixels (y down); the
skeleton origin is the ground point between the feet. Motion is authored as a few eased keys per
channel and sampled at 30 Hz, so the runtime's linear interpolation reproduces the easing.
"""
import json
import math
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets/spine-src'
OUT = ROOT / 'src/art/spine-pilot'
HZ = 30

EASE = {
    'lin': lambda t: t,
    'in': lambda t: t * t * t,
    'out': lambda t: 1 - (1 - t) ** 3,
    'io': lambda t: 4 * t * t * t if t < .5 else 1 - (-2 * t + 2) ** 3 / 2,
    'sine': lambda t: -(math.cos(math.pi * t) - 1) / 2,
    'back': lambda t: 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
}


def channel(keys, dur):
    """keys: [(time, value, ease)] -> [(time, value)] sampled at HZ."""
    keys = sorted(keys)
    out = [(keys[0][0], keys[0][1])]
    for (t0, v0, _), (t1, v1, e) in zip(keys, keys[1:]):
        n = max(1, round((t1 - t0) * HZ))
        f = EASE[e or 'sine']
        for i in range(1, n + 1):
            u = i / n
            out.append((round(t0 + (t1 - t0) * u, 4), v0 + (v1 - v0) * f(u)))
    return out


def timelines(tracks, dur):
    bones = {}
    for bone, ch in tracks.items():
        b = {}
        if 'r' in ch:
            b['rotate'] = [{'time': t, 'value': round(v, 3)} for t, v in channel(ch['r'], dur)]
        for kind, (cx, cy, base) in (('translate', ('x', 'y', 0)), ('scale', ('sx', 'sy', 1))):
            if cx in ch or cy in ch:
                xs = dict(channel(ch.get(cx, [(0, base, None)]), dur))
                ys = dict(channel(ch.get(cy, [(0, base, None)]), dur))
                times = sorted(set(xs) | set(ys))
                def at(d, t):
                    ks = sorted(d)
                    if t <= ks[0]: return d[ks[0]]
                    if t >= ks[-1]: return d[ks[-1]]
                    for a, c in zip(ks, ks[1:]):
                        if a <= t <= c: return d[a] + (d[c] - d[a]) * ((t - a) / (c - a) if c > a else 0)
                b[kind] = [{'time': t, 'x': round(at(xs, t), 3), 'y': round(at(ys, t), 3)} for t in times]
        bones[bone] = b
    return {'bones': bones}


def pack(parts, src):
    """Shelf-pack the part images (2 px apart) into one page."""
    ims = {n: Image.open(src / f'{n}.png').convert('RGBA') for n in parts}
    order = sorted(ims, key=lambda n: -ims[n].height)
    for side in (128, 256, 512, 1024):
        x = y = row = 0
        pos = {}
        ok = True
        for n in order:
            w, h = ims[n].size
            if x + w + 2 > side:
                x, y, row = 0, y + row + 2, 0
            if y + h + 2 > side:
                ok = False
                break
            pos[n] = (x + 1, y + 1)
            x += w + 2
            row = max(row, h)
        if ok:
            break
    page = Image.new('RGBA', (side, side))
    for n, (px, py) in pos.items():
        page.alpha_composite(ims[n], (px, py))
    return page, pos, ims


def build(key, rig):
    src = SRC / key
    boxes = {n: p['box'] for n, p in json.load(open(src / 'parts.json'))['parts'].items()}
    gx, gy = rig['ground']
    world = {}
    bones = []
    for b in rig['bones']:
        name, parent, (ix, iy) = b
        wx, wy = ix - gx, gy - iy
        world[name] = (wx, wy)
        e = {'name': name}
        if parent:
            px, py = world[parent]
            e.update(parent=parent, x=round(wx - px, 2), y=round(wy - py, 2))
        bones.append(e)
    page, pos, ims = pack([s[0] for s in rig['slots']], src)
    atlas = [f'{key}.png', f'size: {page.width},{page.height}', 'filter: Linear,Linear', 'pma: false']
    attachments = {}
    for part, bone in rig['slots']:
        x0, y0, x1, y1 = boxes[part]
        cx, cy = (x0 + x1) / 2 - gx, gy - (y0 + y1) / 2
        bx, by = world[bone]
        w, h = ims[part].size
        attachments[part] = {part: {'x': round(cx - bx, 2), 'y': round(cy - by, 2), 'width': w, 'height': h}}
        atlas += [part, f'bounds: {pos[part][0]},{pos[part][1]},{w},{h}']
    xs = [b[0] for b in boxes.values()] + [b[2] for b in boxes.values()]
    ys = [b[1] for b in boxes.values()] + [b[3] for b in boxes.values()]
    skel = {
        'skeleton': {'spine': '4.2.00', 'x': min(xs) - gx, 'y': gy - max(ys), 'width': max(xs) - min(xs), 'height': max(ys) - min(ys)},
        'bones': bones,
        'slots': [{'name': p, 'bone': b, 'attachment': p} for p, b in rig['slots']],
        'skins': [{'name': 'default', 'attachments': attachments}],
        'animations': {n: timelines(tr, a['dur']) for n, a in rig['anims'].items() for tr in [a['tracks']]},
    }
    page.save(OUT / f'{key}.png', optimize=True)
    meta = {'height': gy - min(ys), 'contact': rig.get('contact', {}), 'tip': rig.get('tip', [56, -4]), 'dur': {n: a['dur'] for n, a in rig['anims'].items()}}
    return skel, '\n'.join(atlas) + '\n', meta


def K(*pairs, ease='sine'):
    """K(t0, v0, t1, v1, ...) with an optional per-key ease: (t, v, 'out')."""
    out = []
    for p in pairs:
        t, v, *e = p
        out.append((t, v, e[0] if e else ease))
    return out


# ---------------- Guardian (tank) ----------------
TANK = {
    'ground': (112, 192),
    # name, parent, pivot (source px)
    'bones': [
        ('root', None, (112, 192)),
        ('hip', 'root', (115, 146)),
        ('torso', 'hip', (115, 146)),
        ('neck', 'torso', (116, 101)),
        ('plume', 'neck', (104, 82)),
        ('shoulder', 'torso', (96, 106)),
        ('arm', 'shoulder', (96, 112)),
        ('hand', 'arm', (104, 144)),
        ('shieldArm', 'torso', (128, 108)),
        ('thighB', 'hip', (98, 151)),
        ('shinB', 'thighB', (95, 167)),
        ('thighF', 'hip', (121, 151)),
        ('shinF', 'thighF', (123, 171)),
    ],
    # draw order, back to front: (part, bone)
    'slots': [('shinB', 'shinB'), ('thighB', 'thighB'), ('shinF', 'shinF'), ('thighF', 'thighF'),
              ('torso', 'torso'), ('plume', 'plume'), ('head', 'neck'), ('shield', 'shieldArm'),
              ('arm', 'arm'), ('blade', 'hand'), ('hand', 'hand'), ('pauldron', 'shoulder')],
    'contact': {'attack': 0.30, 'bash': 0.22},
    'anims': {
        'idle': {'dur': 1.8, 'tracks': {
            'hip': {'y': K((0, 0), (0.9, -1.2), (1.8, 0))},
            'torso': {'r': K((0, 0), (0.9, -1.5), (1.8, 0)), 'sy': K((0, 1), (0.9, 1.018), (1.8, 1))},
            'neck': {'r': K((0, 0), (0.25, 0), (1.15, 2.5), (1.8, 0))},
            'plume': {'r': K((0, 0), (0.5, 7), (1.3, -4), (1.8, 0))},
            'arm': {'r': K((0, 0), (1.0, 3), (1.8, 0))},
            'hand': {'r': K((0, 0), (1.1, -4), (1.8, 0))},
            'shieldArm': {'r': K((0, 0), (0.8, -2), (1.8, 0))},
            'shoulder': {'r': K((0, 0), (0.9, 1.5), (1.8, 0))},
        }},
        'run': {'dur': 0.64, 'tracks': {
            'hip': {'y': K((0, 0), (0.16, 4), (0.32, 0), (0.48, 4), (0.64, 0)), 'r': K((0, -2), (0.32, 2), (0.64, -2))},
            'torso': {'r': K((0, -9), (0.16, -6), (0.32, -9), (0.48, -6), (0.64, -9))},
            'neck': {'r': K((0, 7), (0.32, 5), (0.64, 7))},
            'plume': {'r': K((0, 14), (0.16, 6), (0.32, 16), (0.48, 6), (0.64, 14))},
            'thighF': {'r': K((0, 32), (0.32, -28), (0.64, 32))},
            'shinF': {'r': K((0, -4), (0.12, -16), (0.36, -58), (0.52, -30), (0.64, -4))},
            'thighB': {'r': K((0, -28), (0.32, 32), (0.64, -28))},
            'shinB': {'r': K((0, -58), (0.16, -30), (0.32, -4), (0.44, -16), (0.64, -58))},
            'arm': {'r': K((0, -16), (0.32, 14), (0.64, -16))},
            'hand': {'r': K((0, 6), (0.32, -6), (0.64, 6))},
            'shieldArm': {'r': K((0, 6), (0.32, -4), (0.64, 6))},
        }},
        # 0.00 guard -> 0.18 wind-up over the head -> 0.30 contact -> 0.40 follow-through -> 0.62 guard
        'attack': {'dur': 0.62, 'tracks': {
            'hip': {'x': K((0, 0), (0.18, -3, 'out'), (0.30, 9, 'in'), (0.40, 10), (0.62, 0, 'io')),
                    'y': K((0, 0), (0.18, -3, 'out'), (0.30, -4), (0.62, 0, 'io'))},
            'torso': {'r': K((0, 0), (0.18, 9, 'out'), (0.30, -13, 'in'), (0.40, -15), (0.62, 0, 'io'))},
            'neck': {'r': K((0, 0), (0.18, -4), (0.30, 6), (0.62, 0, 'io'))},
            'plume': {'r': K((0, 0), (0.20, -12), (0.34, 22, 'out'), (0.5, -6), (0.62, 0))},
            'shoulder': {'r': K((0, 0), (0.18, 22, 'out'), (0.30, -8, 'in'), (0.62, 0, 'io'))},
            'arm': {'r': K((0, 0), (0.18, 196, 'out'), (0.23, 200), (0.30, 48, 'in'), (0.40, -18, 'out'), (0.62, 0, 'io'))},
            'hand': {'r': K((0, 0), (0.18, 26, 'out'), (0.30, -6, 'in'), (0.40, -22), (0.62, 0, 'io'))},
            'shieldArm': {'r': K((0, 0), (0.18, -10), (0.30, 6), (0.62, 0, 'io'))},
            'thighF': {'r': K((0, 0), (0.18, -4), (0.30, 14, 'in'), (0.62, 0, 'io'))},
            'shinF': {'r': K((0, 0), (0.30, -6), (0.62, 0, 'io'))},
            'thighB': {'r': K((0, 0), (0.18, 4), (0.30, -14, 'in'), (0.62, 0, 'io'))},
            'shinB': {'r': K((0, 0), (0.30, -8), (0.62, 0, 'io'))},
        }},
        'bash': {'dur': 0.5, 'tracks': {
            'hip': {'x': K((0, 0), (0.12, -4, 'out'), (0.22, 12, 'in'), (0.5, 0, 'io')), 'y': K((0, 0), (0.12, -2), (0.5, 0))},
            'torso': {'r': K((0, 0), (0.12, 6, 'out'), (0.22, -10, 'in'), (0.5, 0, 'io'))},
            'shieldArm': {'r': K((0, 0), (0.12, 16, 'out'), (0.22, -34, 'in'), (0.30, -30), (0.5, 0, 'io'))},
            'arm': {'r': K((0, 0), (0.12, -10), (0.22, 8), (0.5, 0))},
            'plume': {'r': K((0, 0), (0.14, -8), (0.26, 18, 'out'), (0.5, 0))},
            'thighF': {'r': K((0, 0), (0.22, 16, 'in'), (0.5, 0, 'io'))},
            'thighB': {'r': K((0, 0), (0.22, -12, 'in'), (0.5, 0, 'io'))},
        }},
        'hit': {'dur': 0.32, 'tracks': {
            'hip': {'x': K((0, 0), (0.06, -4, 'out'), (0.32, 0, 'io'))},
            'torso': {'r': K((0, 0), (0.06, 10, 'out'), (0.32, 0, 'io'))},
            'neck': {'r': K((0, 0), (0.08, 8, 'out'), (0.32, 0, 'io'))},
            'plume': {'r': K((0, 0), (0.1, 18, 'out'), (0.32, 0, 'io'))},
            'arm': {'r': K((0, 0), (0.08, 12, 'out'), (0.32, 0, 'io'))},
        }},
        'death': {'dur': 0.7, 'tracks': {
            'hip': {'r': K((0, 0), (0.15, -8, 'out'), (0.6, 84, 'in'), (0.7, 80)), 'x': K((0, 0), (0.6, -14, 'in')), 'y': K((0, 0), (0.6, -30, 'in'), (0.7, -28))},
            'neck': {'r': K((0, 0), (0.6, 16))},
            'arm': {'r': K((0, 0), (0.6, 40))},
            'plume': {'r': K((0, 0), (0.5, -20), (0.7, 10))},
            'thighF': {'r': K((0, 0), (0.6, -20))}, 'thighB': {'r': K((0, 0), (0.6, 10))},
            'shinF': {'r': K((0, 0), (0.6, 30))}, 'shinB': {'r': K((0, 0), (0.6, 20))},
        }},
    },
}

# ---------------- Mine brute ----------------
BRUTE = {
    'ground': (118, 181),
    'bones': [
        ('root', None, (118, 181)),
        ('hip', 'root', (118, 141)),
        ('torso', 'hip', (118, 141)),
        ('neck', 'torso', (120, 112)),
        ('shoulder', 'torso', (100, 106)),
        ('arm', 'shoulder', (99, 112)),
        ('hand', 'arm', (106, 144)),
        ('armF', 'torso', (138, 112)),
        ('thighB', 'hip', (101, 147)),
        ('shinB', 'thighB', (99, 162)),
        ('thighF', 'hip', (129, 148)),
        ('shinF', 'thighF', (131, 165)),
    ],
    'slots': [('armF', 'armF'), ('shinB', 'shinB'), ('thighB', 'thighB'), ('shinF', 'shinF'), ('thighF', 'thighF'),
              ('torso', 'torso'), ('club', 'hand'), ('armN', 'arm'), ('hand', 'hand'), ('pauldron', 'shoulder'), ('head', 'neck')],
    'tip': [40, -18],
    'contact': {'attack': 0.36, 'bash': 0.24},
    'anims': {
        'idle': {'dur': 1.6, 'tracks': {
            'hip': {'y': K((0, 0), (0.8, -1.6), (1.6, 0))},
            'torso': {'r': K((0, 0), (0.8, -2), (1.6, 0)), 'sy': K((0, 1), (0.8, 1.028), (1.6, 1))},
            'neck': {'r': K((0, 0), (0.3, 0), (1.1, 3.5), (1.6, 0))},
            'arm': {'r': K((0, 0), (0.9, 4), (1.6, 0))},
            'hand': {'r': K((0, 0), (1.0, -6), (1.6, 0))},
            'armF': {'r': K((0, 0), (0.7, -6), (1.6, 0))},
            'shoulder': {'r': K((0, 0), (0.8, 2), (1.6, 0))},
        }},
        'run': {'dur': 0.56, 'tracks': {
            'hip': {'y': K((0, 0), (0.14, 5), (0.28, 0), (0.42, 5), (0.56, 0)), 'r': K((0, -3), (0.28, 3), (0.56, -3))},
            'torso': {'r': K((0, -10), (0.14, -7), (0.28, -10), (0.42, -7), (0.56, -10))},
            'neck': {'r': K((0, 8), (0.28, 5), (0.56, 8))},
            'thighF': {'r': K((0, 30), (0.28, -26), (0.56, 30))},
            'shinF': {'r': K((0, -4), (0.1, -14), (0.32, -55), (0.46, -26), (0.56, -4))},
            'thighB': {'r': K((0, -26), (0.28, 30), (0.56, -26))},
            'shinB': {'r': K((0, -55), (0.14, -26), (0.28, -4), (0.38, -14), (0.56, -55))},
            'arm': {'r': K((0, -14), (0.28, 12), (0.56, -14))},
            'hand': {'r': K((0, 8), (0.28, -8), (0.56, 8))},
            'armF': {'r': K((0, 26), (0.28, -24), (0.56, 26))},
        }},
        # 0 stance -> 0.24 club over the shoulder -> 0.36 smash -> 0.5 stagger -> 0.72 stance
        'attack': {'dur': 0.72, 'tracks': {
            'hip': {'x': K((0, 0), (0.24, -4, 'out'), (0.36, 11, 'in'), (0.5, 12), (0.72, 0, 'io')),
                    'y': K((0, 0), (0.24, -2, 'out'), (0.36, -6, 'in'), (0.5, -5), (0.72, 0, 'io'))},
            'torso': {'r': K((0, 0), (0.24, 14, 'out'), (0.36, -20, 'in'), (0.5, -18), (0.72, 0, 'io'))},
            'neck': {'r': K((0, 0), (0.24, -6), (0.36, 8), (0.72, 0, 'io'))},
            'shoulder': {'r': K((0, 0), (0.24, 26, 'out'), (0.36, -10, 'in'), (0.72, 0, 'io'))},
            'arm': {'r': K((0, 0), (0.24, 128, 'out'), (0.3, 134), (0.36, 24, 'in'), (0.5, 8), (0.72, 0, 'io'))},
            'hand': {'r': K((0, 0), (0.24, 70, 'out'), (0.3, 74), (0.36, -36, 'in'), (0.5, -30), (0.72, 0, 'io'))},
            'armF': {'r': K((0, 0), (0.24, -30, 'out'), (0.36, 30, 'in'), (0.72, 0, 'io'))},
            'thighF': {'r': K((0, 0), (0.24, -6), (0.36, 18, 'in'), (0.72, 0, 'io'))},
            'shinF': {'r': K((0, 0), (0.36, -10), (0.72, 0, 'io'))},
            'thighB': {'r': K((0, 0), (0.24, 6), (0.36, -16, 'in'), (0.72, 0, 'io'))},
            'shinB': {'r': K((0, 0), (0.36, -10), (0.72, 0, 'io'))},
        }},
        'bash': {'dur': 0.52, 'tracks': {
            'hip': {'x': K((0, 0), (0.12, -5, 'out'), (0.24, 14, 'in'), (0.52, 0, 'io'))},
            'torso': {'r': K((0, 0), (0.12, 8, 'out'), (0.24, -16, 'in'), (0.52, 0, 'io'))},
            'shoulder': {'r': K((0, 0), (0.24, -12, 'in'), (0.52, 0, 'io'))},
            'armF': {'r': K((0, 0), (0.12, -40, 'out'), (0.24, 60, 'in'), (0.52, 0, 'io'))},
            'thighF': {'r': K((0, 0), (0.24, 18, 'in'), (0.52, 0, 'io'))},
            'thighB': {'r': K((0, 0), (0.24, -14, 'in'), (0.52, 0, 'io'))},
        }},
        'hit': {'dur': 0.32, 'tracks': {
            'hip': {'x': K((0, 0), (0.06, -4, 'out'), (0.32, 0, 'io'))},
            'torso': {'r': K((0, 0), (0.06, 9, 'out'), (0.32, 0, 'io'))},
            'neck': {'r': K((0, 0), (0.08, 10, 'out'), (0.32, 0, 'io'))},
            'armF': {'r': K((0, 0), (0.08, -16, 'out'), (0.32, 0, 'io'))},
        }},
        'death': {'dur': 0.7, 'tracks': {
            'hip': {'r': K((0, 0), (0.15, -6, 'out'), (0.6, 86, 'in'), (0.7, 82)), 'x': K((0, 0), (0.6, -12, 'in')), 'y': K((0, 0), (0.6, -24, 'in'), (0.7, -22))},
            'neck': {'r': K((0, 0), (0.6, 18))}, 'arm': {'r': K((0, 0), (0.6, 50))}, 'armF': {'r': K((0, 0), (0.6, -30))},
            'thighF': {'r': K((0, 0), (0.6, -20))}, 'thighB': {'r': K((0, 0), (0.6, 10))},
        }},
    },
}

RIGS = {'tank': TANK, 'mine-brute': BRUTE}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    lines = ['// Generated by tools/build_spine_pilot.py from assets/spine-src (cut-out PixelLab art).']
    entries = []
    for key, rig in RIGS.items():
        skel, atlas, meta = build(key, rig)
        (OUT / f'{key}.json').write_text(json.dumps(skel, separators=(',', ':')))
        var = key.replace('-', '_')
        lines.append(f"import {var}_png from './{key}.png';")
        lines.append(f"import {var}_json from './{key}.json';")
        entries.append(f"  '{key}': {{png: {var}_png, json: {var}_json, atlas: {json.dumps(atlas)}, ...{json.dumps(meta)}}},")
        print(key, 'bones', len(skel['bones']), 'slots', len(skel['slots']), 'anims', list(skel['animations']))
    lines.append('export const SPINE_PILOT = {')
    lines += entries
    lines.append('};')
    (OUT / 'index.ts').write_text('\n'.join(lines) + '\n')


if __name__ == '__main__':
    main()
