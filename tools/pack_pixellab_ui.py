"""Pack the original PixelLab camp icon and Zagin Iron exports (Pillow + fonttools)."""
from itertools import groupby
from pathlib import Path

from PIL import Image
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ASSETS = Path(__file__).resolve().parents[1] / 'src/art/ui-pixellab'
CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?:;'\"-+()0123456789/%*=_$"
CELL, PX, BASELINE = 16, 64, 13

sheet = Image.open(ASSETS / 'pixellab-camp-icons.png').convert('RGBA')
for name, bounds in {
    'gate': (0, 0, 82, 86), 'heroes': (82, 0, 173, 86), 'forge': (173, 0, 256, 86),
    'board': (0, 86, 87, 256), 'vault': (87, 86, 179, 256), 'obelisk': (179, 86, 256, 256),
}.items():
    crop = sheet.crop(bounds)
    crop.crop(crop.getchannel('A').getbbox()).save(ASSETS / f'{name}.png')

atlas = Image.open(ASSETS / 'pixellab-zagin-iron-atlas.png').convert('RGBA').getchannel('A')
assert atlas.size == (8 * CELL, 10 * CELL) and len(CHARS) == 80
order = ['.notdef', 'space']
cmap = {32: 'space'}
glyphs = {name: TTGlyphPen(None).glyph() for name in order}
metrics = {name: (5 * PX, 0) for name in order}
cells = [atlas.crop((i % 8 * CELL, i // 8 * CELL, (i % 8 + 1) * CELL, (i // 8 + 1) * CELL))
         for i in range(len(CHARS))]
digit_advance = max(cell.getbbox()[2] - cell.getbbox()[0]
                    for char, cell in zip(CHARS, cells) if char.isdigit()) + 1
for char, cell in zip(CHARS, cells):
    name = f'uni{ord(char):04X}'
    order.append(name)
    cmap[ord(char)] = name
    pen = TTGlyphPen(None)
    bounds = cell.getbbox()
    assert bounds, f'Empty glyph: {char}'
    left, top, right, bottom = bounds
    width = right - left
    advance = digit_advance if char.isdigit() else width + 1
    inset = ((advance - 1 - width) // 2) * PX
    for y in range(top, bottom):
        for filled, xs in groupby(range(left, right), lambda x: cell.getpixel((x, y)) != 0):
            if not filled:
                continue
            run = list(xs)
            x0 = (run[0] - left) * PX + inset
            x1 = (run[-1] + 1 - left) * PX + inset
            y0, y1 = (BASELINE - y - 1) * PX, (BASELINE - y) * PX
            pen.moveTo((x0, y0))
            pen.lineTo((x0, y1))
            pen.lineTo((x1, y1))
            pen.lineTo((x1, y0))
            pen.closePath()
    glyphs[name] = pen.glyph()
    metrics[name] = (advance * PX, inset)

font = FontBuilder(CELL * PX, isTTF=True)
font.setupGlyphOrder(order)
font.setupCharacterMap(cmap)
font.setupGlyf(glyphs)
font.setupHorizontalMetrics(metrics)
font.setupHorizontalHeader(ascent=13 * PX, descent=-3 * PX)
font.setupNameTable({'familyName': 'Zagin Iron', 'styleName': 'Bold',
                     'uniqueFontIdentifier': 'ZaginIron-Bold-1.0', 'fullName': 'Zagin Iron Bold',
                     'psName': 'ZaginIron-Bold', 'version': 'Version 1.0'})
font.setupOS2(sTypoAscender=13 * PX, sTypoDescender=-3 * PX,
             usWinAscent=13 * PX, usWinDescent=3 * PX, usWeightClass=700, fsSelection=0x20)
font.font['head'].macStyle = 1
font.setupPost()
font.save(ASSETS / 'zagin-iron.ttf')
