"""Pack native PixelLab hero PNGs without redrawing or resampling sprite pixels.

Input: one JSON object per class with idle/run/attack/cast PNG paths, a south
portrait reference and explicit combat foot/weapon anchors. Paths are relative
to the manifest. The same anchor applies to the whole export, so intentional
foot lift, weight shifts and lunges are not canceled by frame-by-frame centering.
PixelLab's expanded attack/cast canvases are centered without resizing pixels.
"""
import argparse
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'src/art/px/lab-heroes'
CLASSES = ('tank', 'heal', 'rogue', 'hunt', 'mage', 'seer', 'rune')
ANIMS = ('idle', 'run', 'attack', 'cast')
CELL = 64
FPS = {
    'tank': (7, 13, 20, 16), 'heal': (7, 12, 17, 13),
    'rogue': (7, 12, 22, 20), 'hunt': (7, 12, 18, 14),
    'mage': (7, 12, 17, 13), 'seer': (7, 12, 15, 12),
    'rune': (7, 12, 18, 15),
}


def pack(manifest):
    spec = json.loads(manifest.read_text())
    if set(spec) != set(CLASSES):
        raise ValueError(f'Provide all seven classes; missing {set(CLASSES) - set(spec)}')

    def read(rel):
        with Image.open(manifest.parent / rel) as im:
            png = im.convert('RGBA')
        if (not all(CELL <= side <= 128 and side % 2 == 0 for side in png.size)
                or png.getchannel('A').getextrema() != (0, 255)):
            raise ValueError(f'{rel}: expected a transparent PixelLab sprite with even native dimensions')
        return png

    entries = {}
    atlases = {}
    for cls in CLASSES:
        hero = spec[cls]
        frames = {name: [read(rel) for rel in hero['animations'][name]] for name in ANIMS}
        for name, row in frames.items():
            if len(row) < 2 or len({im.tobytes() for im in row}) < 2:
                raise ValueError(f'{cls}: {name} has no real animation')
        cw = max(im.width for row in frames.values() for im in row)
        ch = max(im.height for row in frames.values() for im in row)
        canvas = Image.new('RGBA', (cw * max(map(len, frames.values())), ch * 5))
        anims = {}
        for row, name in enumerate(ANIMS):
            for i, frame in enumerate(frames[name]):
                canvas.paste(frame, (cw * i + (cw - frame.width) // 2,
                                     ch * row + (ch - frame.height) // 2))
            anims[name] = {'row': row, 'n': len(frames[name]), 'fps': FPS[cls][row]}
        south = read(hero['portrait'])
        box = hero['portrait_crop']
        if not (0 <= box[0] < box[2] <= CELL and 0 <= box[1] < box[3] <= CELL):
            raise ValueError(f'{cls}: portrait is outside the source sprite')
        portrait = south.crop(box)
        if not portrait.getchannel('A').getbbox():
            raise ValueError(f'{cls}: empty portrait')
        canvas.paste(portrait, (0, ch * 4))
        fx, fy = hero['foot']
        if not (0 < fx < CELL and 0 < fy < CELL):
            raise ValueError(f'{cls}: foot anchor outside sprite')
        fx, fy = fx + (cw - CELL) // 2, fy + (ch - CELL) // 2
        top = min(im.getchannel('A').getbbox()[1] + (ch - im.height) // 2 for im in frames['idle'])
        entries[cls] = {
            'cw': cw, 'ch': ch, 'height': max(1, fy - top), 'scale': 1.4,
            'foot': [fx, fy], 'tip': hero['tip'],
            'portrait': {'x': 0, 'y': ch * 4, 'w': portrait.width, 'h': portrait.height},
            'anims': anims,
        }
        atlases[cls] = canvas

    OUT.mkdir(parents=True, exist_ok=True)
    lines = ['// Generated from PixelLab exports by tools/pack_pixellab_classes.py.']
    for cls in CLASSES:
        atlases[cls].save(OUT / f'{cls}.png', optimize=True)
        lines.append(f"import {cls} from './{cls}.png';")
    lines.append('export const PIXELLAB_CLASSES = {')
    for cls, meta in entries.items():
        data = json.dumps(meta, separators=(',', ':'))
        lines.append(f'  {cls}: {{src:{cls}, ...{data}}},')
    (OUT / 'index.ts').write_text('\n'.join(lines + ['};', '']))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    pack(parser.parse_args().manifest)
