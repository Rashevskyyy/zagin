"""Pack the PixelLab gate and camp icons (assets/px-src/gate-icons/*.png, 32x32) into one strip for CSS.

The pixels are the original PixelLab output, unchanged. The order below is the CSS sprite order
(`.gi[data-i=...]` in src/art/ui-pixellab/skin.css).
usage: python3 tools/pack_gate_icons.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets/px-src/gate-icons'
OUT = ROOT / 'src/art/ui-pixellab/gate-icons.png'
ORDER = ['key-mines', 'key-temple', 'key-crypt', 'time', 'power', 'sig-mines', 'sig-temple', 'sig-crypt',
         'afx-corr', 'afx-rage', 'afx-bolster', 'afx-expl', 'afx-tyr', 'afx-fort', 'medal', 'arrow',
         'lantern', 'seal', 'ore', 'cry', 'ess', 'scroll', 'compass', 'portal']

def main():
    sheet = Image.new('RGBA', (32 * len(ORDER), 32), (0, 0, 0, 0))
    for i, k in enumerate(ORDER):
        im = Image.open(SRC / f'{k}.png').convert('RGBA')
        assert im.size == (32, 32), (k, im.size)
        sheet.alpha_composite(im, (32 * i, 0))
    sheet.save(OUT, optimize=True)
    n = len(ORDER) - 1
    for i, k in enumerate(ORDER):
        print(f".gi[data-i={k}]{{background-position:{i * 100 / n:.4f}% 0}}")

if __name__ == '__main__':
    main()
