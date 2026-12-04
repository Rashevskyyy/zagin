"""Pack the concept-reference heroes into compact, deterministic 2x pixel atlases.

The Guardian is derived from the production PixelLab atlas. It keeps all of
its original animation timing but uses the same coarse grid as the concept heroes.
"""
from pathlib import Path
import json
from PIL import Image, ImageColor

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src/art/px"
SOURCE = ROOT / "tools/reference_heroes.json"
ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
CELL, FOOT, SCALE = 72, (35, 62), 1.65
MOTIONS = {
    "idle": (0, 0, 1, 1, 1, 0, 0, 0),
    "run": (0, 1, 2, 1, 0, 1, 2, 1),
    "attack": (-1, -2, 0, 3, 5, 3, 1, 0),
    "cast": (0, -1, -1, 1, 2, 2, 1, 0),
}
FPS = {"idle": 7, "run": 12, "attack": 18, "cast": 15}
# Relative to the original tile's upper-left; these anchor projectile origins.
WEAPON = {"heal": (16, 8), "rogue": (22, 16), "hunt": (17, 12), "mage": (18, 5), "seer": (23, 12)}
HEAD = {"heal": (2, 0, 15, 13), "rogue": (7, 0, 22, 14), "hunt": (2, 1, 16, 14),
        "mage": (1, 0, 16, 14), "seer": (3, 0, 17, 15)}

def tile(spec):
    rows, colors = spec["rows"], list(map(ImageColor.getrgb, spec["palette"]))
    im = Image.new("RGBA", (len(rows[0]), len(rows)))
    for y, row in enumerate(rows):
        if len(row) != im.width:
            raise ValueError(f"Unaligned row {y}")
        for x, code in enumerate(row):
            if code != ".":
                im.putpixel((x, y), (*colors[ABC.index(code)], 255))
    return im

def draw_frame(im, motion, f):
    """Move the upper body and feet independently on the original pixel grid."""
    w, h = im.size
    frame = Image.new("RGBA", (CELL, CELL))
    x0 = FOOT[0] - w
    y0 = FOOT[1] - h * 2
    body_h = h - (5 if h >= 24 else 4)
    if motion in ("idle", "run"):
        rise = MOTIONS[motion][f] * (1 if motion == "idle" else 2)
        feet = im.crop((0, body_h, w, h))
        l = feet.crop((0, 0, w // 2, feet.height))
        r = feet.crop((w // 2, 0, w, feet.height))
        stride = (0, 1, 2, 1, 0, -1, -2, -1)[f] if motion == "run" else 0
        frame.alpha_composite(l.resize((l.width * 2, l.height * 2), 0), (x0 + stride * 2, y0 + body_h * 2 - max(0, -stride)))
        frame.alpha_composite(r.resize((r.width * 2, r.height * 2), 0), (x0 + (w // 2 - stride) * 2, y0 + body_h * 2 - max(0, stride)))
        upper = im.crop((0, 0, w, body_h + 2))
        frame.alpha_composite(upper.resize((upper.width * 2, upper.height * 2), 0), (x0, y0 - rise))
    else:
        dx = MOTIONS[motion][f] * 2
        rise = (0, 1, 2, 3, 4, 2, 1, 0)[f] * (2 if motion == "cast" else 1)
        frame.alpha_composite(im.resize((w * 2, h * 2), 0), (x0 + dx, y0 - rise))
    return frame

def pack_guardian():
    # Keep the high-resolution original export as the editable source.
    from functools import lru_cache
    import re
    src = Image.open(OUT / "tank.png").convert("RGBA")
    generated = (OUT / "manifest.ts").read_text(encoding="utf-8")
    match = re.search(r"^  tank: .*?\.\.\.(\{.*\}) \},$", generated, re.M)
    if not match:
        raise ValueError("Guardian metadata missing from PixelLab manifest")
    m = json.loads(match[1])
    colors = [ImageColor.getrgb(c) for c in (
        "#18131d","#282538","#343651","#485675","#62718c","#8893aa",
        "#aab5c5","#cedae5","#e5ebf0","#2b3763","#354d88","#46659d",
        "#385781","#674738","#a6764f","#d1a96c",
    )]
    @lru_cache(maxsize=8192)
    def color(rgba):
        r,g,b,a = rgba
        if a < 128:
            return (0,0,0,0)
        return (*min(colors,key=lambda c:(c[0]-r)**2*2+(c[1]-g)**2*3+(c[2]-b)**2),255)
    half = src.resize((src.width//2,src.height//2),Image.Resampling.BOX)
    half.putdata([color(px) for px in half.getdata()])
    half.save(OUT / "reference-tank.png", optimize=True)
    for k in ("cw","ch","height"):
        m[k] //= 2
    m["foot"] = [round(x/2) for x in m["foot"]]
    m["portrait"] = {k:v//2 for k,v in m["portrait"].items()}
    m["tip"] = [8,-11]
    m["scale"] = 2.58
    return m

def main():
    source = json.loads(SOURCE.read_text(encoding="utf-8"))
    tank = pack_guardian()
    imports = ["import tankPng from './reference-tank.png';"]
    entries = [f"  tank: {{ src: tankPng, ...{json.dumps(tank, separators=(',', ':'))} }},"]
    for name, spec in source.items():
        im = tile(spec)
        atlas = Image.new("RGBA", (CELL * 8, CELL * len(MOTIONS) + 32))
        for row, motion in enumerate(MOTIONS):
            for f in range(8):
                atlas.alpha_composite(draw_frame(im, motion, f), (CELL * f, CELL * row))
        portrait = im.crop(HEAD[name])
        atlas.alpha_composite(portrait, (0, CELL * 4))
        atlas.save(OUT / f"reference-{name}.png", optimize=True)
        tx, ty = WEAPON[name]
        data = {"cw": CELL, "ch": CELL, "foot": FOOT, "height": im.height * 2, "scale": SCALE,
                "tip": [tx * 2 - im.width, (ty - im.height) * 2],
                "portrait": {"x": 0, "y": CELL * 4, "w": portrait.width, "h": portrait.height},
                "anims": {key: {"row": row, "n": 8, "fps": FPS[key]} for row, key in enumerate(MOTIONS)}}
        imports.append(f"import {name}Png from './reference-{name}.png';")
        entries.append(f"  {name}: {{ src: {name}Png, ...{json.dumps(data, separators=(',', ':'))} }},")
    (OUT / "reference.ts").write_text(
        "// Generated by tools/pack_reference_heroes.py. PixelLab atlases are separate.\n"
        + "\n".join(imports) + "\nexport const REFERENCE_PX: Record<string, any> = {\n"
        + "\n".join(entries) + "\n};\n", encoding="utf-8")

if __name__ == "__main__":
    main()
