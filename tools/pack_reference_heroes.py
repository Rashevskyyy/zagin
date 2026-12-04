"""Pack the concept-reference heroes into compact, deterministic 2x pixel atlases.

The Guardian is derived from the production PixelLab atlas. It keeps all of
its original animation timing but uses the same coarse grid as the concept heroes.
"""
from pathlib import Path
import json
from PIL import Image, ImageColor, ImageDraw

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

# Each action has an independent torso and equipment track: x, y, dx, dy,
# and rotation in degrees, all on the original drawn pixel grid.
POSES = {
  "heal": {
    "attack": [(0,0,0,0,0), (0,-1,0,-1,5), (1,-1,1,-1,-11), (1,-1,2,-1,-17), (0,0,1,-1,-8), (0,0,0,-1,0), (0,0,0,0,0), (0,0,0,0,0)],
    "cast": [(0,0,0,0,0), (0,-1,0,-2,7), (-1,-1,-1,-3,10), (-1,-2,0,-4,4), (0,-2,0,-4,-1), (0,-1,0,-3,0), (0,-1,0,-2,0), (0,0,0,0,0)]},
  "rogue": {
    "attack": [(0,0,0,0,0), (-1,1,-1,0,15), (0,1,1,0,2), (3,1,2,-1,-24), (4,0,3,-2,-37), (3,0,2,-1,-10), (1,0,0,0,0), (0,0,0,0,0)],
    "cast": [(0,0,0,0,0), (-1,2,-1,1,10), (0,2,1,-1,-26), (3,0,2,-3,-35), (1,-1,1,-2,-23), (-1,0,1,1,25), (1,1,2,1,12), (0,0,0,0,0)]},
  "hunt": {
    "attack": [(0,0,0,0,0), (-1,0,0,-1,3), (-2,0,0,-1,5), (-2,0,0,-1,5), (0,-1,2,-1,-4), (1,-1,1,-1,-6), (0,0,1,0,-2), (0,0,0,0,0)],
    "cast": [(0,0,0,0,0), (-1,0,0,-1,5), (-2,-1,-1,-2,13), (-2,-1,0,-3,19), (0,-1,1,-3,22), (1,0,2,-2,12), (0,0,1,-1,6), (0,0,0,0,0)]},
  "mage": {
    "attack": [(0,0,0,0,0), (-1,0,0,-1,8), (-1,-1,1,-2,10), (1,-1,2,-1,-12), (2,0,3,0,-18), (1,1,1,0,-7), (0,0,0,0,0), (0,0,0,0,0)],
    "cast": [(0,0,0,0,0), (-1,0,-1,-1,14), (-2,-1,-1,-2,20), (-1,-1,0,-3,17), (0,-1,1,-2,-11), (1,1,2,1,-30), (1,1,1,1,-16), (0,0,0,0,0)]},
  "seer": {
    "attack": [(0,0,0,0,0), (-1,0,-1,-1,12), (-1,-1,0,-3,20), (1,1,2,0,-15), (2,2,2,2,-29), (1,1,1,1,-12), (0,0,0,1,0), (0,0,0,0,0)],
    "cast": [(0,0,0,0,0), (-1,-1,0,-2,10), (-1,-2,0,-4,16), (-1,-1,1,-3,8), (0,1,2,0,-8), (1,2,2,2,-12), (0,1,1,1,0), (0,0,0,0,0)]},
}
GRIP = {"heal": (15,14), "rogue": (18,14), "hunt": (17,14), "mage": (16,15), "seer": (17,19)}
ACTION_FPS = {"heal": (17,13), "rogue": (22,20), "hunt": (18,14), "mage": (17,13), "seer": (15,12)}

def equipment(name, im):
    body, weapon = im.copy(), Image.new("RGBA", im.size)
    for y in range(im.height):
        for x in range(im.width):
            front = {
                "heal": x >= 15 or (x == 14 and y < 11),
                "rogue": y >= 14 and x >= 17,
                "hunt": x >= 17 or (y < 6 and x >= 14),
                "mage": x >= 16,
                "seer": x >= 17 and y >= 9,
            }[name]
            if front:
                weapon.putpixel((x, y), im.getpixel((x, y)))
                body.putpixel((x, y), (0, 0, 0, 0))
    return body, weapon

def draw_frame(name, im, body, weapon, motion, f):
    """Plant the feet and animate the hand/weapon independently of the torso."""
    w, h = im.size
    frame = Image.new("RGBA", (CELL, CELL))
    x0 = FOOT[0] - w
    y0 = FOOT[1] - h * 2
    body_h = h - (5 if h >= 24 else 4)
    if motion in ("idle", "run"):
        stride = (0, 1, 2, 1, 0, -1, -2, -1)[f] if motion == "run" else 0
        rise = MOTIONS[motion][f] * (1 if motion == "idle" or name == "seer" else 2)
        feet = im.crop((0, body_h, w, h))
        l = feet.crop((0, 0, w // 2, feet.height))
        r = feet.crop((w // 2, 0, w, feet.height))
        frame.alpha_composite(l.resize((l.width * 2, l.height * 2), 0), (x0 + stride * 2, y0 + body_h * 2 - max(0, -stride)))
        frame.alpha_composite(r.resize((r.width * 2, r.height * 2), 0), (x0 + (w // 2 - stride) * 2, y0 + body_h * 2 - max(0, stride)))
        upper = im.crop((0, 0, w, body_h + 2))
        frame.alpha_composite(upper.resize((upper.width * 2, upper.height * 2), 0), (x0, y0 - rise))
        return frame

    dx,dy,wx,wy,angle = POSES[name][motion][f]
    shoe = body.crop((0, body_h, w, h))
    frame.alpha_composite(shoe.resize((w*2, shoe.height*2),0),(x0 + (dx if name=='rogue' else 0), y0+body_h*2))
    upper = body.crop((0, 0, w, body_h+2))
    frame.alpha_composite(upper.resize((w*2,upper.height*2),0),(x0+2*dx,y0+2*dy))
    layer=Image.new("RGBA",frame.size)
    ox,oy=x0+2*(dx+wx),y0+2*(dy+wy)
    layer.alpha_composite(weapon.resize((w*2,h*2),0),(ox,oy))
    gx,gy = GRIP[name]
    if name == "hunt" and f in (2, 3, 4):
        # The lit strand is only visible during draw/release.
        ImageDraw.Draw(layer).line([(ox+30,oy+9),(ox+(23 if f<4 else 29),oy+25),(ox+30,oy+43)],
                                  fill=(218,192,132,205),width=1)
    if angle:
        layer=layer.rotate(angle,resample=Image.Resampling.NEAREST,center=(ox+2*gx,oy+2*gy))
    if wx or wy:
        hand=(x0+2*(dx+gx-2),y0+2*(dy+gy))
        grip=(ox+2*gx,oy+2*gy)
        g=ImageDraw.Draw(frame)
        g.line((hand,grip),fill='#211824',width=5)
        g.line((hand,grip),fill={'heal':'#d7c8b0','mage':'#a84b45','hunt':'#738f4e','rogue':'#643b69','seer':'#53576b'}[name],width=3)
    frame.alpha_composite(layer)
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
        body, weapon = equipment(name, im)
        atlas = Image.new("RGBA", (CELL * 8, CELL * len(MOTIONS) + 32))
        for row, motion in enumerate(MOTIONS):
            for f in range(8):
                atlas.alpha_composite(draw_frame(name, im, body, weapon, motion, f), (CELL * f, CELL * row))
        portrait = im.crop(HEAD[name])
        atlas.alpha_composite(portrait, (0, CELL * 4))
        atlas.save(OUT / f"reference-{name}.png", optimize=True)
        tx, ty = WEAPON[name]
        data = {"cw": CELL, "ch": CELL, "foot": FOOT, "height": im.height * 2, "scale": SCALE,
                "tip": [tx * 2 - im.width, (ty - im.height) * 2],
                "portrait": {"x": 0, "y": CELL * 4, "w": portrait.width, "h": portrait.height},
                "anims": {key: {"row": row, "n": 8, "fps": ACTION_FPS[name][key=="cast"] if key in ("attack","cast") else FPS[key]} for row, key in enumerate(MOTIONS)}}
        imports.append(f"import {name}Png from './reference-{name}.png';")
        entries.append(f"  {name}: {{ src: {name}Png, ...{json.dumps(data, separators=(',', ':'))} }},")
    (OUT / "reference.ts").write_text(
        "// Generated by tools/pack_reference_heroes.py. PixelLab atlases are separate.\n"
        + "\n".join(imports) + "\nexport const REFERENCE_PX: Record<string, any> = {\n"
        + "\n".join(entries) + "\n};\n", encoding="utf-8")

if __name__ == "__main__":
    main()
