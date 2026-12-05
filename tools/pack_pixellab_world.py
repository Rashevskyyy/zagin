"""Lossless sprite crops from the original PixelLab camp prop export."""
from pathlib import Path
from PIL import Image

ART = Path(__file__).resolve().parents[1] / 'src/art/world-pixellab'
source = Image.open(ART / 'camp-props-source.png').convert('RGBA')
bounds = {
    'gate': (0, 0, 84, 125), 'forge': (84, 0, 175, 125),
    'board': (175, 0, 256, 125), 'tents': (0, 138, 108, 256),
    'vault': (108, 138, 179, 256), 'obelisk': (179, 138, 256, 256),
}
for name, box in bounds.items():
    img = source.crop(box)
    img.crop(img.getchannel('A').getbbox()).save(ART / f'camp-{name}.png')
