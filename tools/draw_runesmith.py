"""Generate Ruunar's 36px hand-plotted pixel atlas (Pillow, no resampling)."""
from pathlib import Path
from PIL import Image, ImageDraw

INK, DUSK, SHADE, CLOTH, SEAM = '#161923', '#30262e', '#4b3742', '#795353', '#ad7668'
BRONZE, GOLD, EDGE = '#79543f', '#b98950', '#e3b678'
SHADOW, SKIN, LIGHT = '#75505a', '#b98069', '#e1a98a'
SLATE, FACE, RUNE, WHITE = '#283b49', '#44616b', '#64cdc2', '#c4f1d8'
BOOT = '#3e3237'
W = 36

def sprite(mode, frame):
    image = Image.new('RGBA', (W, W))
    d = ImageDraw.Draw(image)
    bob = {'idle': [0,0,0,-1,-1,-1,0,0], 'run': [0,-1,-1,0,0,-1,-1,0],
           'attack': [0,0,-1,-2,-2,-1,0,0], 'cast': [0,0,-1,-2,-2,-2,-1,0]}[mode][frame]
    lunge = {'attack':[0,-1,-1,1,1,0,0,0], 'cast':[0,0,-1,-1,-1,-1,0,0]}.get(mode, [0]*8)[frame]

    def shape(points, fill, outlined=False, off=(0,0)):
        ox, oy = off
        d.polygon([(x+ox,y+oy) for x,y in points], fill=fill, outline=INK if outlined else None)

    def pix(x, y, color, off=(0,0)):
        d.point((x+off[0], y+off[1]), fill=color)

    # Separate boots with planted and passing phases.
    stride = [3,2,0,-2,-3,-2,0,2][frame] if mode == 'run' else 0
    lift = [0,0,1,2,1,0,0,0][frame] if mode == 'run' else 0
    for side, base_x, adjust, by in [(0,13,-stride,-lift),(1,19,stride,-(1-lift if lift < 1 and mode=='run' else 0))]:
        off = (base_x+adjust, by)
        shape([(0,23),(4,24),(4,27),(6,28),(6,30),(0,30),(-1,29),(-1,25)], DUSK if not side else BOOT, True, off)
        shape([(0,26),(1,26),(1,28),(5,28),(5,29),(0,29)], BOOT if not side else BRONZE, off=off)
        pix(4,28,EDGE if side else BRONZE,off)

    o = (lunge,bob)
    rear = -1 if mode == 'run' and frame in (1,2,3,6) else 0
    shape([(13,14),(18,15),(18,22),(16,27),(10+rear,27),(8+rear,25),(11,19)], SHADE, True, o)
    shape([(12,17),(14,17),(13,23),(10+rear,25),(10+rear,24)], CLOTH, off=o)
    shape([(15,13),(20,13),(24,16),(24,20),(22,22),(24,25),(24,27),(19,28),(16,27),(13,28),(10,26),(12,23),(12,17)], DUSK, True, o)
    shape([(16,15),(20,15),(22,17),(21,20),(20,21),(20,24),(22,26),(21,27),(18,27),(16,26),(13,27),(12,26),(14,23),(14,17)], CLOTH, off=o)
    shape([(16,17),(18,17),(17,20),(17,22),(16,26),(15,26),(15,23)], SHADE, off=o)
    shape([(17,15),(19,15),(18,19),(17,20),(17,18)], SEAM, off=o)
    shape([(13,22),(17,22),(19,21),(21,21),(22,22),(19,23),(13,23)], BRONZE, off=o)
    shape([(17,22),(19,22),(19,23),(17,23)], GOLD, off=o)
    pix(18,22,EDGE,o)
    pix(22,25,GOLD,o)
    pix(21,26,BRONZE,o)
    # Back shoulder and hood; warm edging keeps the silhouette distinct in dark rooms.
    shape([(12,14),(13,13),(15,14),(14,18),(11,19),(10,18),(10,16)], BRONZE, True, o)
    shape([(12,15),(14,14),(14,15),(12,17),(11,17),(11,16)], GOLD, off=o)
    pix(12,15,EDGE,o)
    shape([(10,11),(9,9),(11,7),(11,5),(13,4),(16,4),(17,3),(20,4),(22,6),(23,8),(25,9),(25,10),(22,11),(21,13),(18,15),(15,15),(13,13),(11,13)], DUSK, True, o)
    shape([(11,9),(12,7),(12,6),(14,5),(17,5),(18,4),(20,5),(21,6),(22,8),(18,8),(16,11),(14,12),(12,12)], SHADE, off=o)
    shape([(12,7),(14,6),(17,6),(18,5),(19,5),(20,6),(17,7),(15,7),(13,9),(11,9)], CLOTH, off=o)
    shape([(14,11),(17,9),(21,8),(23,9),(24,9),(23,10),(21,10),(19,11),(16,13),(14,13),(12,12)], BRONZE, off=o)
    shape([(16,10),(20,9),(22,9),(21,10),(18,10),(16,12),(14,12),(14,11)], GOLD, off=o)
    pix(21,9,EDGE,o)
    shape([(18,11),(21,10),(22,11),(22,12),(23,12),(23,13),(21,13),(21,14),(19,15),(16,14)], SHADOW, off=o)
    # Stubbled face, eye and brow do not use antialiasing.
    shape([(19,11),(21,11),(21,12),(22,12),(22,13),(20,13),(20,14),(18,14),(17,13)], SKIN, off=o)
    pix(21,12,LIGHT,o); pix(19,11,INK,o); pix(20,14,BOOT,o)
    # Forearm reaches when striking; upper arm hinges in place.
    ax, ay = (([0,0,1,3,3,2,1,0][frame], [0,0,-1,-3,-3,-1,0,0][frame]) if mode=='attack' else
              ([0,0,1,1,1,1,0,0][frame], [0,-1,-3,-5,-5,-4,-1,0][frame]) if mode=='cast' else
              ([0,1,1,1,0,-1,-1,-1][frame], [0,0,0,1,0,0,0,1][frame]) if mode=='run' else (0,0))
    shape([(20,15),(23,15),(25+ax,18+ay),(24+ax,21+ay),(21,21),(19,18)], SHADE, True, o)
    shape([(20,16),(22,16),(23+ax,18+ay),(22+ax,19+ay),(21,19),(20,18)], CLOTH, off=o)
    w = (o[0]+ax,o[1]+ay)
    shape([(23,18),(25,17),(26,18),(26,20),(24,21),(23,20)], SKIN, True, w)
    pix(25,18,LIGHT,w)
    # Stone seal, held ahead like a tablet, not a second shoulder.
    shape([(25,16),(28,15),(31,16),(31,21),(29,23),(25,24),(24,22),(24,18)], BRONZE, True, w)
    shape([(25,17),(28,16),(30,17),(30,21),(28,22),(25,23)], FACE, off=w)
    shape([(25,17),(28,16),(30,17),(30,18),(29,17),(26,18),(26,21),(25,22)], GOLD, off=w)
    shape([(26,21),(27,21),(28,19),(29,19),(29,20),(28,20),(27,22),(26,22)], RUNE, off=w)
    pix(28,19,WHITE,w); pix(29,20,SLATE,w)
    if mode == 'cast' and frame in (2,3,4,5):
        pix(29,14,RUNE,w)
        if frame in (3,4):
            pix(28,13,WHITE,w)
            pix(29,12,WHITE,w)
            pix(30,13,RUNE,w)
    return image

def main():
    atlas = Image.new('RGBA', (8 * W * 2, 4 * W * 2 + 15))
    for row, mode in enumerate(('idle','run','attack','cast')):
        for frame in range(8):
            atlas.paste(sprite(mode, frame).resize((2*W, 2*W), Image.Resampling.NEAREST), (2*W*frame, 2*W*row))
    atlas.paste(sprite('idle',0).crop((9,3,26,18)), (0,288))
    atlas.save(Path(__file__).resolve().parents[1] / 'src/art/px/runesmith.png', optimize=True)

if __name__ == '__main__':
    main()
