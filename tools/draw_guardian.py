"""Original 1-bit-alpha pixel clusters for Zagin's Guardian, posed on a 1px grid."""
from PIL import Image, ImageDraw

INK, DEEP, BLUE, MID, LIGHT, PALE = (
    "#191522", "#2a3050", "#3b4d7b", "#586e9d", "#8ba7c7", "#c5dae0",
)
WOOD, BRASS, GOLD = "#76534c", "#b48758", "#ebcb88"


def layers(canvas, x, y):
    draw = ImageDraw.Draw(canvas)
    def poly(color, *pts):
        draw.polygon([(x+a,y+b) for a,b in pts], fill=color)
    def rect(color, a, b, c, d):
        draw.rectangle((x+a,y+b,x+c,y+d), fill=color)
    return poly, rect


def boots(im, x, y, near):
    p,r = layers(im,x,y)
    p(INK,(0,0),(6,0),(6,3),(8,3),(8,6),(0,6))
    r(DEEP,1,1,5,5)
    r(BLUE if near else DEEP,2,1,5,3)
    r(MID if near else BLUE,2,1,4,1)
    r(MID if near else BLUE,5,4,7,5)


def body(im, x, y):
    p,r = layers(im,x,y)
    p(INK,(5,0),(12,0),(16,3),(16,7),(14,10),(18,13),(18,20),(5,20),(2,18),(1,13),(3,10),(2,7),(2,3))
    # Steel dome, dark visor and an off-center eye slit face the shield side.
    p(BLUE,(5,1),(11,1),(15,4),(15,6),(13,6),(13,9),(6,9),(3,7),(3,4))
    p(MID,(5,2),(11,2),(13,4),(13,5),(5,5),(4,6),(4,4))
    r(LIGHT,6,2,10,2)
    r(LIGHT,5,3,7,3)
    r(INK,8,6,15,7)
    r(PALE,11,6,13,6)
    r(MID,8,8,13,8)
    r(BRASS,5,6,5,7)
    p(DEEP,(5,10),(12,11),(16,12),(17,18),(14,19),(5,19),(3,17),(2,14))
    p(BLUE,(4,11),(8,11),(10,13),(9,16),(5,17),(3,15),(3,12))
    r(MID,4,12,7,13)
    r(LIGHT,5,12,6,12)
    p(MID,(10,12),(15,12),(17,15),(15,17),(10,16))
    r(LIGHT,12,13,14,13)
    r(WOOD,6,17,14,18)
    r(BRASS,10,17,11,18)


def shield():
    im = Image.new("RGBA",(15,17))
    p,r = layers(im,0,0)
    p(INK,(2,1),(7,0),(12,1),(14,3),(14,11),(12,14),(7,16),(2,13),(0,10),(0,4))
    p(WOOD,(2,3),(7,1),(12,2),(13,4),(13,10),(11,13),(7,15),(3,12),(1,9),(1,4))
    p(BRASS,(2,3),(7,1),(12,2),(13,4),(12,7),(11,11),(7,14),(3,11),(2,9))
    p(BLUE,(3,4),(7,2),(11,3),(12,5),(11,10),(7,13),(4,11),(3,9))
    p(MID,(4,4),(7,3),(11,4),(10,6),(7,6),(4,9))
    p(DEEP,(9,7),(11,6),(10,10),(7,12),(5,10))
    p(INK,(7,5),(10,7),(10,9),(7,11),(5,9),(5,7))
    p(BRASS,(7,6),(9,8),(7,10),(6,8))
    r(PALE,7,7,7,8)
    r(GOLD,3,3,4,3)
    r(GOLD,2,4,2,5)
    r(GOLD,8,1,9,1)
    r(GOLD,11,3,11,3)
    return im


def sword(im, x, y, angle):
    blade = Image.new("RGBA", (36,36))
    p,r = layers(blade,17,17)
    p(INK,(-2,3),(-2,0),(-4,-2),(-3,-4),(-2,-4),(-2,-12),(0,-15),(2,-12),(2,-4),(3,-4),(4,-2),(2,0),(2,3))
    p(MID,(-1,-11),(0,-13),(1,-11),(1,-4),(-1,-4))
    r(PALE,0,-12,0,-5)
    r(BRASS,-3,-3,3,-2)
    r(WOOD,-1,-1,1,2)
    r(GOLD,0,2,0,2)
    rotated=blade.rotate(angle,resample=Image.Resampling.NEAREST,center=(17,17))
    im.paste(rotated,(x-17,y-17),rotated)


SHIELD = shield()
# Body x/y, sword x/y and swing, shield x/y and tilt, left/right steps
POSES = {
    "idle": [(0,0,-2,4,49,0,0,0,0,0)]*2+[(0,-1,-2,4,53,0,-1,2,0,0)]*4+[(0,0,-2,4,49,0,0,0,0,0)]*2,
    "run": [(0,y,-2,4,a,s,-1,8,l,r) for y,a,s,l,r in
            [(0,56,1,-1,1),(-1,46,1,-2,2),(-2,38,0,0,0),(-1,46,0,2,-2),
             (0,56,-1,1,-1),(-1,46,-1,2,-2),(-2,38,0,0,0),(-1,46,0,-2,2)]],
    "attack": [(0,0,-2,4,50,0,0,0,0,0),(-1,0,-3,3,82,-1,0,6,0,0),
               (-2,-1,-2,0,24,-2,-1,10,0,0),(0,-2,2,-4,-27,-1,0,10,0,0),
               (2,0,9,-3,-70,-2,1,14,0,1),(3,1,10,2,-103,-1,1,10,0,2),
               (2,1,7,3,-117,-1,1,6,0,2),(1,0,1,4,-144,0,1,3,0,1),
               (0,0,-2,4,50,0,0,0,0,0)],
    "cast": [(0,0,-2,4,49,0,0,0,0,0),(-1,1,-3,4,61,-2,0,8,0,0),
             (-2,1,-4,4,73,-3,-1,14,0,0),(-1,1,-4,4,78,-2,-2,18,0,0),
             (3,0,-3,4,70,6,-3,-5,0,2),(4,0,-3,4,66,8,-3,-8,0,3),
             (3,1,-3,4,60,6,-1,-3,0,2),(1,0,-2,4,55,2,0,0,0,1),
             (0,0,-2,4,49,0,0,0,0,0)],
}


def guardian_frame(motion, n):
    bx,by,wx,wy,wa,sx,sy,sa,l,r=POSES[motion][n]
    im=Image.new("RGBA",(54,54))
    ox=12
    boots(im,ox+12+r,31-(r<0),False)
    boots(im,ox+6+l,31-(l>0),True)
    if motion!="attack" or n<3 or n==8:
        sword(im,ox+9+bx+wx,23+by+wy,wa)
    body(im,ox+6+bx,13+by)
    if motion=="attack" and 3<=n<=7:
        # Draw the front gauntlet and the swing on top only during the strike.
        p,q=layers(im,ox+9+bx+wx,23+by+wy)
        p(INK,(-5,1),(-1,-2),(2,0),(2,3),(-4,5))
        q(MID,-3,1,0,2)
        sword(im,ox+9+bx+wx,23+by+wy,wa)
    if motion=="cast" and 4<=n<=6:
        p,q=layers(im,ox+14+bx,21)
        p(INK,(0,0),(sx+2,-1),(sx+3,4),(1,5),(-1,4))
        q(MID,0,1,sx,3)
    tilted=SHIELD.rotate(sa,resample=Image.Resampling.NEAREST)
    im.alpha_composite(tilted,(ox+14+sx,19+sy))
    return im


def pack_guardian(path):
    cell, motions=108, ("idle","run","attack","cast")
    atlas=Image.new("RGBA",(cell*9,cell*len(motions)+32))
    for row,motion in enumerate(motions):
        for i in range(len(POSES[motion])):
            atlas.alpha_composite(guardian_frame(motion,i).resize((cell,cell),Image.Resampling.NEAREST),(cell*i,cell*row))
    icon=guardian_frame("idle",0).crop((18,13,35,29))
    atlas.alpha_composite(icon,(0,cell*4))
    atlas.save(path,optimize=True)
    return {"cw":cell,"ch":cell,"foot":[59,74],"height":50,"scale":1.65,
            "tip":[10,-19],"portrait":{"x":0,"y":cell*4,"w":17,"h":16},
            "anims":{motion:{"row":row,"n":len(POSES[motion]),"fps":fps}
                     for row,(motion,fps) in enumerate(zip(motions,(7,13,20,16)))}}
