"""Generate Zagin's Crypt monsters directly on a 1px grid (Pillow required)."""
from pathlib import Path
import json
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / 'src/art/px'
SIZE, FX, FY, N = 112, 52, 83, 8
K = '#1c1723'
BONE = ('#685965', '#a88d78', '#d2b69a', '#f4d8b0')
BRASS = ('#6a453f', '#9c6346', '#d19a58', '#fbe19f')
STEEL = ('#37313f', '#535368', '#7b8293', '#b5bcc1')
MINT = ('#234553', '#3f797d', '#72b6a4', '#d6f4ce')
FIRE = ('#67283d', '#9c4052', '#d36662', '#ffb08d')
PLUM = ('#3a294c', '#574170', '#806590', '#b89ab5')
MOSS = ('#384c45', '#5b6d50', '#89916a', '#b6b081')
SWING = (-12,24,52,65,-32,-86,-56,-19)
STAB = (0,-2,-4,-1,6,9,5,0)
STEP = (0,3,5,3,0,-3,-5,-3)
BOB = {
    'idle': (0,0,-1,-1,-1,0,0,0),
    'run': (0,-1,-2,-1,0,-1,-2,-1),
    'attack': (0,-1,-2,-3,1,1,0,-1),
    'cast': (0,-1,-1,-2,-2,-2,-1,0),
}

class Ink:
    def __init__(self, im, x, y):
        self.im, self.d, self.x, self.y = im, ImageDraw.Draw(im), x, y

    def p(self, color, *points):
        self.d.polygon([(self.x+x,self.y+y) for x,y in points], fill=color)

    def r(self, color, x, y, xx, yy):
        self.d.rectangle((self.x+x,self.y+y,self.x+xx,self.y+yy), fill=color)

    def l(self, color, points, width=1):
        self.d.line([(self.x+x,self.y+y) for x,y in points], fill=color, width=width)


def blade(im,x,y,kind,deg,charge=False):
    a=Image.new('RGBA',(88,88)); d=Ink(a,44,44); p,r,l=d.p,d.r,d.l
    if kind=='sword':
        p(K,(-2,6),(-2,-3),(-7,-3),(-7,-6),(-3,-8),(-3,-19),(1,-25),(4,-18),(4,-8),(8,-6),(7,-3),(2,-3),(2,6))
        p(STEEL[2],(-2,-19),(1,-23),(3,-18),(2,-8),(-2,-8))
        r(STEEL[3],-2,-18,-2,-10);r(STEEL[1],1,-20,2,-9)
        p(BRASS[1],(-6,-5),(-2,-7),(3,-7),(7,-5),(6,-4),(-6,-4))
        r(BRASS[2],0,-6,2,-5);r(BRASS[0],-1,-3,1,4)
        r(BRASS[2],-1,4,1,5)
    elif kind=='staff':
        p(K,(-3,9),(-3,-18),(-6,-21),(-7,-28),(-4,-33),(1,-34),(7,-30),(7,-24),(3,-18),(2,9))
        r(BRASS[0],-2,-20,1,8);r(BRASS[2],-2,-18,-1,4)
        p(MINT[1],(-6,-28),(-3,-32),(1,-33),(6,-29),(5,-24),(1,-19),(-3,-22))
        p(MINT[3] if charge else MINT[2],(-3,-27),(-1,-30),(2,-30),(4,-27),(0,-23),(-3,-24))
        r(MINT[0],0,-27,1,-24);r(BRASS[2],-3,-19,2,-17)
    elif kind=='axe':
        p(K,(-3,13),(-4,-11),(-13,-12),(-16,-17),(-18,-31),(-12,-34),(-4,-31),(3,-29),(10,-30),(13,-25),(7,-17),(3,-15),(2,13))
        p(STEEL[2],(-16,-30),(-12,-32),(-5,-28),(-3,-21),(-6,-16),(-12,-14),(-15,-18))
        p(STEEL[1],(-12,-29),(-6,-26),(-5,-21),(-8,-18),(-12,-17),(-14,-22))
        l(STEEL[3],[(-16,-29),(-15,-22),(-13,-17)],2)
        p(FIRE[1],(-6,-26),(5,-28),(10,-27),(11,-24),(6,-19),(-7,-18),(-4,-22))
        r(BRASS[2],-4,-23,5,-22);r(FIRE[3],6,-25,7,-24)
        r(BRASS[0],-2,-18,1,11);r(BRASS[2],-2,-17,-1,8)
        for t in (0,4,8):r(STEEL[1],-2,t,1,t+1)
    else:
        p(K,(-3,9),(-3,-7),(-8,-7),(-10,-13),(-7,-17),(-5,-17),(-6,-34),(-2,-39),(1,-42),(6,-35),(7,-18),(9,-18),(11,-13),(8,-8),(3,-7),(3,9))
        p(STEEL[1],(-4,-34),(1,-40),(5,-34),(6,-18),(2,-14),(-4,-18))
        p(PLUM[2],(-3,-32),(1,-37),(3,-34),(4,-20),(1,-17),(-3,-19))
        l(MINT[3] if charge else MINT[2],[(1,-36),(1,-24),(0,-21)],2)
        l(STEEL[3],[(-4,-34),(-4,-22)],1)
        p(BRASS[1],(-8,-12),(-6,-15),(-4,-16),(-2,-12),(4,-12),(7,-16),(10,-13),(7,-9),(-7,-8))
        r(BRASS[3],-3,-12,4,-11);r(BRASS[0],-2,-7,2,7)
        r(BRASS[2],-2,7,2,8)
    a=a.rotate(deg,Image.Resampling.NEAREST,center=(44,44))
    im.alpha_composite(a,(x-44,y-44))


def foot(im,x,y,colors,wide=False):
    d=Ink(im,x,y);p,r=d.p,d.r; w=5 if wide else 3
    p(K,(-w,-7),(w-2,-8),(w,-5),(w+3,-2),(w+3,0),(-w,0))
    p(colors[0],(-w+1,-6),(w-2,-6),(w-1,-3),(w+2,-2),(w+2,-1),(-w+1,-1))
    r(colors[1],-w+1,-6,w-2,-5);r(colors[2],w-1,-2,w+1,-2)


def bonehead(im,x,y,big=False,charged=False):
    d=Ink(im,x,y);p,r,l=d.p,d.r,d.l
    w=10 if big else 7
    p(K,(-w+2,-7),(w-2,-7),(w+2,-4),(w+2,1),(w-1,4),(w-1,8),(-w+2,8),(-w+2,5),(-w-1,2),(-w-1,-4))
    p(BONE[1],(-w+2,-6),(w-2,-6),(w+1,-4),(w+1,1),(w-2,4),(w-2,7),(-w+3,7),(-w+3,4),(-w,2),(-w,-4))
    p(BONE[2],(-w+2,-5),(w-3,-6),(w,-3),(w,2),(w-3,4),(w-2,6),(-w+4,6),(-w+4,2),(-w+1,0))
    r(BONE[3],-w+3,-6,w-3,-5);r(BONE[3],-w+1,-4,-w+3,-2)
    p(K,(-w+2,-2),(-1,-1),(-2,2),(-w+3,2))
    p(K,(2,-1),(w-1,-2),(w-2,2),(3,2))
    r(MINT[3] if charged else MINT[2],-w+4,0,-3,0)
    r(MINT[3] if charged else MINT[2],4,0,w-3,0)
    r(K,0,2,1,3);r(BONE[0],-w+4,4,w-2,4)
    for t in range(-w+5,w-2,2):r(BONE[3],t,5,t,6)
    if big:
        # A carved brow and asymmetrical fracture keep the face skeletal.
        p(BONE[2],(-8,-3),(-2,-2),(-2,-1),(-7,-2))
        p(BONE[3],(3,-1),(8,-3),(8,-2),(4,0))
        p(MINT[3] if charged else MINT[2],(-6,-1),(-4,0),(-7,1))
        r(K,4,0,6,0);r(MINT[3] if charged else MINT[2],4,1,6,1)
        l(BONE[0],[(-4,-6),(-3,-4),(-5,-3)],1)
        r(K,-5,4,6,4);r(K,-4,6,6,6)
        for t in range(-4,7,2):r(BONE[3],t,5,t,5)
        p(K,(-w-3,-8),(-w-6,-15),(-w-3,-16),(-w+2,-11),(-4,-8),(-1,-15),(3,-17),(5,-10),(w,-11),(w+4,-17),(w+7,-16),(w+4,-7),(w+1,-5),(-w+1,-5))
        p(BRASS[0],(-w-2,-8),(-w-4,-15),(-w+3,-10),(-4,-7),(1,-14),(3,-15),(5,-9),(w+1,-9),(w+5,-15),(w+3,-8),(w,-6),(-w+1,-6))
        l(BRASS[2],[(-w-3,-13),(-w+1,-9),(-4,-7),(1,-13),(3,-13),(5,-8),(w+1,-8),(w+4,-13)],1)
        r(MINT[2],0,-10,2,-8);r(MINT[3],1,-10,1,-10)


def skel(im,bob,step,lean,f,motion):
    x,y=FX+lean,FY-22+bob; d=Ink(im,x,y); p,r,l=d.p,d.r,d.l
    foot(im,FX+4+step,FY-max(0,-step//2),STEEL)
    foot(im,FX-5-step,FY-max(0,step//2),BONE)
    for side in (-1,1):
        leg=FX+side*5+side*step
        d.d.line([(x+side*4,y+11),(leg,FY-3)],fill=K,width=5)
        d.d.line([(x+side*4,y+12),(leg,FY-4)],fill=BONE[1 if side>0 else 2],width=2)
    p(K,(-10,-3),(7,-3),(10,1),(7,7),(4,9),(5,13),(-5,13),(-6,8),(-10,6))
    p(BONE[1],(-8,-2),(6,-2),(8,1),(5,6),(3,8),(-6,8),(-8,5))
    r(BONE[2],-7,-2,6,0);r(BONE[2],-7,1,-6,6);r(BONE[3],-1,0,1,9)
    for i in range(3):r(K,-5,2+i*2,-2,2+i*2);r(K,2,2+i*2,5-i,2+i*2)
    r(FIRE[0],-5,10,5,12);r(BRASS[2],-1,10,2,11)
    bonehead(im,x+1,y-7)
    if motion=='attack':
        hand=x+10+max(0,lean//2),y+5; angle=SWING[f]
    elif motion=='cast':
        hand=x+10,y-2;angle=(0,12,25,40,43,35,18,0)[f]
    else:
        hand=x+10+step//2,y+7;angle=-17+step*4
    blade(im,*hand,'sword',angle)
    l(K,[(7,0),(10,2),(hand[0]-x,hand[1]-y)],5)
    l(BONE[2],[(8,0),(9,2),(hand[0]-x,hand[1]-y)],2)
    # The iron buckler keeps this fodder readable without broad boss armor.
    sx=x-12-step//2;sy=y+6
    sd=Ink(im,sx,sy);sd.p(K,(-5,-4),(3,-5),(6,-2),(6,3),(2,6),(-3,5),(-6,1))
    sd.p(STEEL[0],(-4,-3),(3,-4),(5,-2),(5,3),(2,5),(-2,4),(-5,1))
    sd.r(BRASS[1],-3,-2,3,-1);sd.r(BRASS[2],0,-1,1,2)


def necro(im,bob,step,lean,f,motion):
    x,y=FX+lean,FY-21+bob; d=Ink(im,x,y);p,r,l=d.p,d.r,d.l
    hem=step//2
    p(K,(-10,-4),(-5,-7),(7,-7),(11,-2),(12,6),(10,10),(12+hem,20),(6,22),(-6,22),(-13+hem,20),(-11,11))
    p(PLUM[1],(-9,-3),(-5,-6),(7,-5),(10,0),(9,10),(11+hem,19),(5,21),(-7,21),(-12+hem,19),(-9,10))
    p(PLUM[0],(-7,2),(-3,4),(-2,13),(-4,20),(-10+hem,19),(-8,10))
    p(PLUM[2],(2,2),(5,5),(5,14),(8+hem,20),(2,20),(0,14))
    l(BRASS[2],[(-7,-2),(-3,2),(-1,6),(3,7),(6,5),(9,1)],1)
    l(BRASS[0],[(-10+hem,17),(-6,19),(4,19),(9+hem,17)],1)
    r(K,-5,7,5,9);r(MINT[2],0,6,2,8);r(MINT[3],0,6,1,6)
    hd=Ink(im,x+1,y-9)
    hd.p(K,(-12,7),(-9,1),(-8,-7),(-4,-12),(1,-15),(6,-12),(9,-7),(9,1),(12,6),(7,9),(-7,9))
    hd.p(PLUM[1],(-11,6),(-8,0),(-7,-7),(-3,-11),(1,-14),(5,-11),(8,-6),(8,1),(10,5),(7,7),(-7,8))
    hd.p(PLUM[2],(-7,-7),(-3,-11),(1,-14),(4,-11),(2,-10),(-2,-9),(-5,-6))
    hd.p(BRASS[2],(-7,0),(-4,-5),(1,-7),(5,-5),(8,0),(7,4),(3,6),(-4,4))
    hd.p(K,(-5,0),(-3,-4),(1,-6),(4,-4),(7,0),(6,3),(3,5),(-3,3))
    hd.r(BONE[2],-3,1,5,2);hd.r(K,-2,1,-1,1);hd.r(MINT[3],3,1,5,1)
    hd.r(BONE[0],0,3,4,4)
    lifted=motion in ('attack','cast')
    dx=(0,0,1,2,3,3,2,1)[f] if lifted else 0
    ry=(0,1,2,4,6,6,4,1)[f] if lifted else 0
    wx,wy=x+13+dx,y+9-ry
    blade(im,wx,wy,'staff',(-6,1,8,15,12,8,4,0)[f] if lifted else -3, lifted and 2<=f<=5)
    l(K,[(8,1),(10,4),(wx-x,wy-y)],6)
    l(PLUM[2],[(8,0),(10,4),(wx-x-1,wy-y)],3)
    r(BONE[2],wx-x-1,wy-y-1,wx-x+1,wy-y+1)
    if lifted:
        l(K,[(-7,1),(-10,4),(-9-dx,3-ry)],5);r(BONE[2],-11-dx,2-ry,-8-dx,4-ry)
        if motion=='cast' and 2<=f<=5:
            for a,b in [(-15,-14),(-19,-8),(-18,-1),(-13,-8)]:
                r(MINT[2],a,b,a+(f%2),b+1)


def ghost(im,bob,step,lean,f,motion):
    x,y=FX+lean,FY-22+bob; d=Ink(im,x,y);p,r,l=d.p,d.r,d.l
    amp=(0,1,2,1,0,-1,-2,-1)[f]
    reach=(0,-1,-2,1,8,10,6,2)[f] if motion=='attack' else 0
    rise=(0,0,2,3,4,3,2,0)[f] if motion=='cast' else 0
    # Tapered flame tail points backwards, then loops below the center of the face.
    p(K,(-7,-13),(-2,-17),(6,-16),(11,-12),(13,-7),
      (12+reach,-4-rise),(17+reach,-6-rise),(20+reach,-2-rise),(16+reach,1-rise),(11,3),
      (8,8),(3,12),(-4,14),(-9,15+amp),(-16,14+amp),(-20,11+amp),(-21,7+amp),
      (-15,9+amp),(-9,7),(-6,4),(-10,0),(-14,0),(-17,-2),(-16,-6),(-12,-5),(-10,-6))
    p(MINT[0],(-6,-12),(-2,-16),(6,-15),(10,-11),(11,-6),
      (12+reach,-3-rise),(17+reach,-5-rise),(18+reach,-2-rise),(15+reach,0-rise),(10,2),
      (7,7),(3,11),(-6,13),(-14,14+amp),(-19,11+amp),(-20,8+amp),
      (-15,10+amp),(-9,8),(-5,5),(-8,1),(-13,-1),(-16,-2),(-15,-5),(-11,-3),(-10,-6))
    p(MINT[1],(-5,-11),(-2,-15),(5,-14),(8,-11),(9,-5),(7,1),(7,6),(2,10),
      (-9,13),(-15,13+amp),(-17,11+amp),(-11,11+amp),(-5,7),(-2,4),(-6,-1))
    p(MINT[2],(-4,-11),(-1,-14),(4,-13),(7,-10),(7,-5),(4,1),(0,4),(-3,5),(-1,1),(-4,-3))
    p(MINT[3],(-1,-12),(2,-12),(5,-10),(6,-7),(4,-4),(-1,-5),(-3,-8))
    p(K,(-2,-8),(1,-7),(0,-5),(-1,-5));p(K,(3,-7),(6,-8),(5,-5),(3,-5))
    r(MINT[0],1,-4,3,-3);r(MINT[2],-1,8,3,8)
    l(MINT[2],[(10,-2),(14+reach,-2-rise),(17+reach,-4-rise)],2)
    r(MINT[3],16+reach,-4-rise,17+reach,-3-rise)
    if motion in ('run','cast'):
        for a,b in [(-18,1),(-21,6),(-24,4)]:
            if (a+f)%3:r(MINT[1],a-amp,b,a-amp+1,b+1)


def ghoul(im,bob,step,lean,f,motion):
    dip=(0,0,1,2,3,2,1,0)[f] if motion=='cast' else 0
    x,y=FX+lean,FY-22+bob+dip; d=Ink(im,x,y); p,r,l=d.p,d.r,d.l
    foot(im,FX+6+step,FY-max(0,-step//2),MOSS,True)
    foot(im,FX-7-step,FY-max(0,step//2),MOSS,True)
    p(K,(-14,5),(-3,5),(0,12),(-1,17),(-5-step,20),(-12-step,19),(-11,13),(-16,10))
    p(MOSS[0],(-13,6),(-3,6),(-1,12),(-3,16),(-6-step,18),(-11-step,18),(-10,12),(-15,9))
    p(K,(3,6),(11,5),(13,9),(10+step,18),(3+step,20),(1,16))
    p(MOSS[1],(4,7),(10,6),(12,9),(8+step,17),(4+step,18),(3,14))
    p(K,(-18,-2),(-16,-9),(-11,-13),(-2,-14),(8,-11),(16,-6),(17,2),(12,9),(7,12),(-3,12),(-14,9))
    p(MOSS[1],(-17,-2),(-15,-8),(-10,-12),(-2,-13),(8,-10),(15,-5),(15,2),(11,8),(7,11),(-3,11),(-13,8))
    p(MOSS[0],(-15,1),(-9,0),(-1,2),(9,-3),(13,1),(9,8),(4,10),(-6,10),(-12,7))
    p(MOSS[2],(-15,-6),(-10,-11),(-3,-11),(1,-8),(-5,-3),(-12,-1))
    l(MOSS[3],[(-13,-8),(-10,-10),(-6,-10)],1)
    # Freshly broken chain collar, green hide bands and a long reaching claw.
    l(STEEL[2],[(1,-10),(1,-5),(5,0),(13,1)],2)
    r(BRASS[2],2,-3,5,-1)
    claw=0 if motion!='attack' else (0,-2,-4,-1,9,11,6,1)[f]
    arm=Ink(im,x-12,y+4)
    arm.p(K,(-6,-6),(1,-6),(4,-3),(3,4),(0,7),(-1,14),(-7,16),(-11,12),(-11,5),(-8,1))
    arm.p(MOSS[1],(-5,-5),(1,-5),(2,-2),(1,5),(-2,7),(-2,13),(-6,14),(-10,11),(-10,5))
    arm.r(MOSS[3],-9,11,-8,14);arm.r(BONE[2],-7,13,-6,15)
    near=Ink(im,x+11,y+2)
    near.p(K,(-3,-6),(3,-6),(8,-2),(8+claw,2-dip),(14+claw,1-dip),(15+claw,5-dip),(11+claw,9-dip),(5+claw,9-dip),(3,4),(-3,4))
    near.p(MOSS[2],(-2,-5),(3,-5),(7,-1),(8+claw,3-dip),(13+claw,2-dip),(14+claw,5-dip),(10+claw,8-dip),(5+claw,8-dip),(2,3),(-2,3))
    near.l(MOSS[3],[(0,-4),(4,-3),(6,0)],1)
    for j in range(3):near.r(BONE[2],(12-j)+claw,4+j-dip,(13-j)+claw,4+j-dip)
    h=Ink(im,x+9,y-9)
    h.p(K,(-8,-3),(-5,-8),(2,-8),(6,-6),(9,-2),(11,1),(9,7),(2,8),(-3,6),(-5,3),(-8,1))
    h.p(MOSS[2],(-7,-2),(-4,-7),(2,-7),(6,-5),(8,-1),(10,1),(8,6),(2,7),(-2,5),(-4,2),(-7,0))
    h.p(MOSS[0],(-5,0),(0,1),(2,4),(7,6),(2,7),(-2,5))
    h.r(K,2,-2,6,-1);h.r(FIRE[3] if motion=='cast' else BRASS[3],4,-2,5,-2)
    h.r(K,4,2,9,4);h.r(BONE[3],6,2,7,3);h.r(BONE[3],8,3,8,4)
    h.l(MOSS[3],[(-4,-5),(0,-6),(5,-4)],1)


def executioner(im,bob,step,lean,f,motion):
    x,y=FX+lean,FY-27+bob; d=Ink(im,x,y);p,r,l=d.p,d.r,d.l
    foot(im,FX+7+step,FY-max(0,-step//2),STEEL,True)
    foot(im,FX-7-step,FY-max(0,step//2),STEEL,True)
    p(K,(-11,7),(11,6),(15,17),(12+step,23),(3+step,24),(0,19),(-3-step,25),(-12-step,24),(-16,17))
    p(STEEL[0],(-10,8),(10,7),(13,17),(10+step,22),(4+step,23),(0,17),(-4-step,24),(-11-step,23),(-14,17))
    p(FIRE[0],(-12,10),(10,10),(9,18),(3,20),(-3,19),(-8,21),(-12,17))
    p(FIRE[1],(-11,11),(0,12),(-3,17),(-8,19),(-11,17))
    r(BRASS[1],0,11,7,12);r(BRASS[2],4,12,5,14)
    p(K,(-21,0),(-19,-8),(-12,-12),(8,-12),(18,-8),(21,-3),(18,5),(12,9),(3,11),(-11,10),(-18,6))
    p(STEEL[1],(-19,0),(-18,-7),(-11,-11),(8,-11),(17,-7),(19,-3),(16,4),(12,8),(3,10),(-10,9),(-17,5))
    p(STEEL[0],(-14,-4),(-9,-7),(8,-6),(13,-1),(10,8),(4,9),(-9,8),(-13,4))
    p(FIRE[1],(-13,-3),(-7,-6),(6,-6),(10,-1),(7,7),(-8,7),(-12,3))
    r(FIRE[2],-9,-3,-2,-2);r(FIRE[0],-9,3,7,5)
    l(STEEL[3],[(-18,-4),(-15,-8),(-11,-9)],2)
    l(STEEL[2],[(10,-9),(15,-7),(17,-4)],2)
    r(BRASS[2],-17,1,-15,2);r(BRASS[2],13,1,14,2)
    hood=Ink(im,x+1,y-10)
    hood.p(K,(-10,8),(-10,-5),(-8,-11),(-4,-15),(4,-15),(8,-11),(10,-4),(10,6),(6,9),(-6,9))
    hood.p(FIRE[1],(-9,7),(-9,-5),(-7,-10),(-3,-14),(3,-14),(7,-10),(9,-4),(9,5),(5,8),(-6,8))
    hood.p(FIRE[0],(-7,1),(-6,-5),(-3,-10),(3,-11),(6,-6),(7,0),(6,6),(-5,8))
    hood.l(FIRE[2],[(-7,-5),(-6,-9),(-2,-13),(2,-13)],1)
    hood.p(K,(-6,-3),(-3,-5),(6,-5),(7,-2),(5,4),(-4,4))
    hood.r(FIRE[3],-4,-3,-1,-2);hood.r(FIRE[3],3,-3,6,-2)
    hood.r(STEEL[1],-5,4,6,6);hood.r(STEEL[2],-4,4,5,4)
    hood.r(BRASS[2],0,-10,1,-7)
    active=motion in ('attack','cast')
    ang=(10,35,48,57,-36,-78,-66,-18)[f] if active else -24+step*4
    lift=(0,2,7,10,6,3,0,0)[f] if active else 0
    wx,wy=min(71,x+12+max(0,lean//2)),y+7-lift
    blade(im,wx,wy,'axe',ang)
    l(K,[(13,0),(17,4),(wx-x,wy-y)],8);l(STEEL[1],[(15,0),(17,4),(wx-x,wy-y)],5)
    r(FIRE[2],wx-x-3,wy-y-2,wx-x+1,wy-y-1)
    if active and 2<=f<=5:
        l(K,[(-14,1),(-8,6),(wx-x-5,wy-y+6)],8)
        l(STEEL[2],[(-14,1),(-8,6),(wx-x-5,wy-y+6)],4)
        r(BRASS[2],wx-x-7,wy-y+4,wx-x-4,wy-y+7)


def lord(im,bob,step,lean,f,motion):
    x,y=FX+lean//2,FY-31+bob; d=Ink(im,x,y);p,r,l=d.p,d.r,d.l
    charge=motion=='cast' and 2<=f<=6
    sway=(0,2,3,2,0,-2,-3,-2)[f]
    # The long pointed cloak anchors a genuinely taller boss silhouette.
    p(K,(-17,-18),(16,-19),(23,-11),(21,4),(25+sway,21),(20+sway,28),(13,25),(10,30),(-5,25),(-8,28),(-17+sway,25),(-24+sway,26),(-20,9),(-24,-3))
    p(PLUM[0],(-16,-17),(15,-18),(22,-10),(20,4),(24+sway,21),(20+sway,26),(13,24),(10,29),(-5,24),(-8,27),(-17+sway,24),(-23+sway,25),(-19,9),(-23,-2))
    p(PLUM[1],(-18,-9),(-13,-7),(-12,16),(-16+sway,23),(-22+sway,24),(-18,9))
    p(PLUM[2],(15,-7),(18,3),(16,13),(20+sway,24),(15,23),(11,16))
    l(BRASS[1],[(-22+sway,22),(-17+sway,20),(-10,23)],1)
    l(BRASS[1],[(20+sway,25),(14,22),(11,17)],1)
    foot(im,FX+9+step,FY-max(0,-step//2),STEEL,True)
    foot(im,FX-9-step,FY-max(0,step//2),STEEL,True)
    p(K,(-12,7),(12,7),(15,19),(11+step,26),(6+step,28),(1,22),(-5-step,28),(-13-step,27),(-15,19))
    p(STEEL[0],(-11,8),(11,8),(13,19),(10+step,25),(6+step,26),(1,20),(-7-step,26),(-12-step,25),(-14,19))
    p(BRASS[0],(-10,9),(10,9),(12,17),(9,21),(-8,20),(-12,15))
    p(STEEL[2],(-11-step,19),(-6-step,17),(-3-step,20),(-6-step,25),(-12-step,25))
    p(STEEL[1],(5+step,18),(10+step,17),(12+step,21),(10+step,25),(6+step,25))
    r(BRASS[2],-7-step,23,-4-step,24);r(BRASS[1],8+step,23,11+step,24)
    p(K,(-24,-11),(-26,-20),(-19,-18),(-15,-21),(-11,-16),(10,-16),(17,-21),(22,-18),(28,-20),(26,-10),(22,-1),(15,4),(10,11),(-11,11),(-16,4),(-23,0))
    p(STEEL[1],(-23,-10),(-24,-18),(-19,-16),(-15,-20),(-11,-15),(10,-15),(17,-20),(22,-16),(26,-18),(25,-10),(21,-1),(14,3),(9,10),(-10,10),(-15,3),(-22,-1))
    p(PLUM[1],(-15,-8),(-11,-12),(11,-12),(15,-7),(12,4),(8,9),(-9,9),(-12,4))
    p(BRASS[0],(-16,-10),(-10,-13),(0,-11),(9,-13),(16,-8),(11,-2),(7,8),(-8,8),(-13,1))
    p(STEEL[0],(-13,-9),(-9,-11),(0,-9),(9,-11),(12,-7),(8,-2),(5,6),(-6,6),(-10,0))
    l(BRASS[2],[(-23,-16),(-19,-14),(-15,-18),(-12,-14),(-9,-11),(0,-9),(9,-11),(16,-18),(21,-14),(25,-16)],2)
    l(BRASS[1],[(-11,-5),(-7,-2),(-5,4),(4,5),(8,-3),(12,-5)],2)
    p(BRASS[1],(-5,0),(-1,-5),(3,-5),(6,0),(2,5),(-2,5))
    p(MINT[1],(-3,0),(-1,-4),(2,-4),(4,0),(1,3),(-1,3))
    r(MINT[3] if charge else MINT[2],0,-3,1,0)
    r(BONE[2],-21,-11,-19,-9);r(BONE[2],19,-11,21,-9)
    l(STEEL[3],[(-23,-8),(-21,-3),(-17,-2)],2)
    l(STEEL[2],[(24,-8),(22,-4),(17,-2)],2)
    bonehead(im,x+1,y-19,True,charge)
    active=motion in ('attack','cast')
    if motion=='attack':
        ang=(5,25,48,60,-38,-78,-61,-20)[f]; wy=y+7-(0,1,3,7,5,3,1,0)[f]
    elif motion=='cast':
        ang=(0,9,20,34,41,38,26,10)[f]
        wy=y+2-(0,1,2,4,5,4,2,0)[f]
    else:
        ang=-22+step*3;wy=y+8
    wx=min(68,x+16+max(0,lean//3))
    blade(im,wx,wy,'relic',ang,charge)
    l(K,[(17,-2),(19,2),(wx-x,wy-y)],9)
    l(STEEL[1],[(17,-2),(19,2),(wx-x,wy-y)],6)
    r(BRASS[2],wx-x-3,wy-y-2,wx-x+2,wy-y-1)
    if motion=='cast':
        lift=(0,2,4,7,10,9,5,2)[f]
        l(K,[(-17,-2),(-21,1),(-23,-lift)],9)
        l(STEEL[2],[(-17,-1),(-21,1),(-23,-lift)],6)
        r(BONE[2],-25,-lift-2,-21,-lift)
        if charge:
            for a,b in [(-24,-lift-8),(-29,-lift-5),(-19,-lift-6)]:
                r(MINT[2],a,b,a+1,b+1)


DRAW = {
    # nominal idle body height, weapon/fire point relative to feet, attack FPS.
    'skel': (37, [13,-26], 17, skel),
    'necro': (50, [12,-46], 14, necro),
    'ghost': (41, [14,-27], 16, ghost),
    'ghoul': (40, [22,-21], 14, ghoul),
    'exec': (53, [15,-49], 14, executioner),
    'lord': (67, [27,-42], 13, lord),
}


def draw(kind,motion,f):
    canvas=Image.new('RGBA',(SIZE,SIZE))
    step=STEP[f] if motion=='run' else 0
    lean=STAB[f] if motion=='attack' else 0
    if motion=='run':lean=(0,1,2,1,0,-1,-2,-1)[f]
    if motion=='cast':lean=(0,-1,-2,-3,-3,-3,-2,-1)[f]
    DRAW[kind][3](canvas,BOB[motion][f],step,lean,f,motion)
    return canvas


def main():
    atlas=Image.new('RGBA',(SIZE*N,SIZE*len(DRAW)*len(BOB)))
    manifest={}
    for i,(name,(height,tip,rate,_)) in enumerate(DRAW.items()):
        anims={}
        for j,motion in enumerate(BOB):
            row=i*len(BOB)+j
            variants=set()
            for f in range(N):
                frame=draw(name,motion,f)
                bounds=frame.getbbox()
                assert bounds and min(bounds[:2])>0 and max(bounds[2:])<SIZE, (name,motion,f,bounds)
                assert not any(frame.getchannel('A').histogram()[1:255])
                variants.add(frame.tobytes())
                atlas.alpha_composite(frame,(SIZE*f,SIZE*row))
            assert len(variants) >= (2 if motion=='idle' else 5), (name,motion,len(variants))
            anims[motion]={'row':row,'n':N,'fps':(7,13,rate,10)[j]}
        scale={'skel':2.35,'necro':1.95,'ghost':2.35,'ghoul':2.6,'exec':2.4,'lord':2.55}[name]
        manifest[name]={'cw':SIZE,'ch':SIZE,'foot':[FX,FY],'height':height,'scale':scale,
                        'tip':tip,'anims':anims}
    atlas.save(OUT/'crypt-enemies.png',optimize=True)
    (OUT/'crypt-enemies.ts').write_text(
        "// Generated by tools/draw_crypt_enemies.py.\nimport sheet from './crypt-enemies.png';\n"
        "const data = "+json.dumps(manifest,separators=(',',':'))+";\n"
        "export const CRYPT_ENEMIES=Object.fromEntries(Object.entries(data).map(([k,v])=>['crypt-'+k,{...v,src:sheet}]));\n",
        encoding='utf-8')


if __name__=='__main__':
    main()
