"""Draw the Mines crew as original opaque sprite clusters, not filtered rigs."""
from pathlib import Path
import json
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / "src/art/px"
K, D, B = "#1b1924", "#30283a", "#583934"
RUST, COPPER, GOLD = "#a26344", "#d59256", "#ffd38a"
LEAF, MOSS, LIME = "#536249", "#7d9655", "#b2cb74"
FELT, PLUM, LILAC, LIGHT = "#3e355a", "#685382", "#ab81b8", "#f7e5cb"
SHADE, STEEL, EDGE = "#353e53", "#647785", "#adc3c2"
CELL, FOOT = 112, (45,72)
FRAMES = {"idle":(0,0,-1,-1,0,0,0,0),"run":(0,-1,-2,-1,0,-1,-2,-1),
          "attack":(0,-1,-1,-2,-1,0,1,0),"cast":(0,-1,-2,-2,-2,-1,-1,0)}
CLASSES={"brute":(22,16,"gob"),"caster":(27,13,"sham"),"stalker":(20,21,"stalk"),"big":(24,16,"big")}
PALETTE={
    "brute":(RUST,COPPER,GOLD),"caster":(FELT,PLUM,LILAC),
    "stalker":("#325956","#558378","#9cbf87"),"big":(SHADE,STEEL,EDGE),
}

def ink(im, ox=0, oy=0):
    d=ImageDraw.Draw(im)
    def p(c,*ps): d.polygon([(x+ox,y+oy) for x,y in ps],fill=c)
    def r(c,a,b,u,v): d.rectangle((ox+a,oy+b,ox+u,oy+v),fill=c)
    return p,r

def tool(im, kind, x, y, angle, charged=False):
    a=Image.new("RGBA",(48,48)); p,r=ink(a,24,24)
    if kind=="caster":
        p(K,(-2,6),(-2,-11),(-4,-14),(-4,-17),(0,-19),(4,-17),(5,-14),(2,-11),(2,6))
        r(B,-1,-10,1,5);r(COPPER,0,-9,0,2);r(GOLD,-1,0,1,1)
        p(PLUM,(-3,-16),(0,-18),(3,-16),(4,-14),(0,-12),(-3,-14))
        p(LIGHT if charged else LILAC,(-1,-16),(0,-17),(2,-15),(0,-14),(-1,-15))
        if charged:r('#aa8ced',-1,-12,1,-11)
    elif kind=="stalker":
        p(K,(-2,4),(-2,-2),(-4,-3),(-4,-6),(-2,-6),(-2,-12),(2,-15),(3,-9),(2,-6),(4,-5),(3,-2),(2,-1),(2,4))
        p(EDGE,(-1,-7),(0,-12),(2,-13),(2,-9),(1,-7))
        r(STEEL,-3,-5,2,-4);r(RUST,-1,-1,1,2)
    elif kind=="big":
        p(K,(-2,5),(-2,-10),(-8,-11),(-8,-17),(-6,-19),(6,-19),(9,-17),(9,-10),(2,-10),(2,5))
        r(B,-1,-10,1,3);r(COPPER,0,-7,0,1)
        p(SHADE,(-7,-16),(-5,-18),(6,-18),(8,-16),(7,-11),(-7,-11))
        r(STEEL,-6,-17,5,-15);r(EDGE,-6,-17,2,-17);r(COPPER,3,-17,4,-12)
    else:
        p(K,(-2,6),(-2,-11),(-8,-11),(-9,-12),(-8,-15),(-4,-17),(4,-17),(8,-14),(6,-11),(2,-12),(2,6))
        r(B,-1,-11,1,5);r(COPPER,0,-9,0,2)
        p(STEEL,(-8,-12),(-6,-15),(-3,-16),(4,-16),(7,-14),(5,-13),(2,-14),(-4,-14))
        r(EDGE,-5,-15,2,-15)
    angle %= 360
    a=a.rotate(angle,Image.Resampling.NEAREST,center=(24,24))
    im.alpha_composite(a,(x-24,y-24))

def boots(im,x,y,kind,near):
    p,r=ink(im,x,y); f,h,_=PALETTE[kind]
    p(K,(-3,-5),(2,-5),(4,-2),(5,-2),(5,1),(-3,1))
    r(D,-2,-3,2,0);r(f,-2,-4,1,-3);r(h if near else f,2,-1,4,0)

def head(im,x,y,kind):
    p,r=ink(im,x,y); lo,med,hi=PALETTE[kind]
    if kind=="caster":
        p(K,(-9,6),(-8,0),(-6,-2),(-3,-8),(1,-9),(5,-5),(7,-1),(10,5),(8,9),(-7,9))
        p(med,(-8,5),(-5,0),(-2,-7),(1,-8),(4,-4),(6,2),(8,5),(6,7),(-6,7))
        p(lo,(-7,7),(-4,1),(0,-2),(4,0),(7,5),(6,8),(-4,8))
        r(hi,-3,-3,-2,-1);r('#e1b5b4',-1,-7,2,-7)
        r(K,-3,3,6,6);r('#f0d892',1,4,2,4);r('#f0d892',5,4,6,4)
        r(COPPER,-7,6,-6,8);r(COPPER,7,5,8,7)
    else:
        w=9 if kind in ("brute","big") else 8
        p(K,(-w,1),(-w-3,3),(-w-1,8),(-5,8),(-2,12),(5,12),(9,9),(12,7),(11,3),(8,0),(4,-3),(-4,-3))
        p(LEAF,(-w,3),(-w-1,4),(-w+1,7),(-3,7),(-1,11),(4,11),(8,8),(10,6),(8,4))
        p(MOSS,(-6,4),(1,3),(7,4),(8,5),(10,6),(7,8),(2,7),(-3,8),(-5,6))
        r(LIME,3,5,6,5);r(K,6,5,7,6);r(LIGHT,6,5,6,5);r(LIGHT,7,9,7,9)
        if kind=="stalker":
            p(lo,(-8,2),(-6,-1),(-1,-3),(4,-2),(8,1),(8,3),(3,2),(-4,4))
            r(med,-3,-2,2,-2);r(hi,1,0,4,0)
        else:
            p(lo,(-8,3),(-7,-1),(-4,-4),(5,-4),(8,-1),(8,3))
            p(med,(-7,1),(-5,-3),(4,-3),(7,-1),(6,2),(-5,2))
            r(hi,-4,-3,1,-3);r(hi,1,2,8,2)
            if kind=="brute":
                r(K,-5,0,1,3);r(GOLD,-4,0,-1,2);r(LIGHT,-4,0,-3,1)
            else:
                r(K,-6,2,8,4);r(COPPER,-4,2,-3,4);r(COPPER,3,2,4,4)

def torso(im,x,y,kind):
    p,r=ink(im,x,y); lo,med,hi=PALETTE[kind]; w=10 if kind=="big" else 8
    p(K,(-w,0),(w-2,0),(w+2,4),(w,12),(-w,12),(-w-2,8))
    p(lo,(-w+1,2),(w-3,1),(w,4),(w-1,9),(-w+1,10),(-w,7))
    p(med,(-w+2,3),(-1,2),(-3,7),(-w+1,8))
    r(hi,-w+2,3,-3,3);r(D,-w,9,w-1,10);r(COPPER,1,9,3,11)
    if kind=="caster":
        p(PLUM,(-6,7),(-4,4),(-1,5),(-2,10),(-7,15),(-10,14))
        r(LILAC,-7,12,-5,13)
    elif kind=="big":
        r(K,4,3,9,7);r(STEEL,4,3,8,5);r(EDGE,6,3,8,3)
        r(COPPER,-7,7,6,8);r(GOLD,-3,7,-2,8)
    elif kind=="stalker":
        p(med,(-6,5),(-3,2),(1,3),(3,9),(-4,11),(-9,9))
        r(hi,-6,5,-5,5)
    else:
        p(COPPER,(-4,3),(1,3),(6,9),(4,11),(0,7))
        r(GOLD,0,4,1,4)

def draw(kind,motion,f):
    im=Image.new("RGBA",(CELL//2,CELL//2))
    bob=FRAMES[motion][f]
    step=(0,1,3,1,0,-1,-3,-1)[f] if motion=="run" else 0
    bx=(0,-1,-2,-2,1,3,2,0)[f] if motion=="attack" else 0
    if kind=="stalker" and motion=="attack":bx*=2
    boots(im,26+step,35-max(0,-step//2),kind,False)
    boots(im,19-step,35-max(0,step//2),kind,True)
    y=22+bob
    torso(im,21+bx,y,kind)
    head(im,21+bx,y-(10 if kind!="stalker" else 8),kind)
    if kind=="caster":
        wx=31+(1 if motion=="cast" and 1<=f<=5 else 0);wy=25+bob-(3 if motion=="cast" and 1<=f<=5 else 0)
        tool(im,kind,wx,wy,(0,1,5,3,-2,-3,0,0)[f],motion=="cast" and f in (2,3,4,5))
        p,r=ink(im,wx,wy);r(K,-3,-3,1,0);r(MOSS,-2,-2,0,-1)
    else:
        active=motion in ("attack","cast")
        ang=(14,48,70,30,-44,-100,-124,-30)[f] if active else 18+step*4
        wx=30+bx//2;wy=27+bob
        if active and 3<=f<=5:wy-=3
        tool(im,kind,wx,wy,ang)
        p,r=ink(im,wx,wy);r(K,-4,-2,0,2);r(MOSS,-3,-1,-1,0)
    return im

def main():
    atlas=Image.new("RGBA",(CELL*8,CELL*len(FRAMES)*len(CLASSES)))
    sets={}
    for i,(name,(height,attack,_)) in enumerate(CLASSES.items()):
        for j,m in enumerate(FRAMES):
            for f in range(8):
                box=draw(name,m,f)
                bounds=box.getbbox()
                assert bounds and all(v>0 for v in bounds[:2]) and all(v<CELL//2 for v in bounds[2:]), (name,m,f,bounds)
                atlas.alpha_composite(box.resize((CELL,CELL),Image.Resampling.NEAREST),(CELL*f,CELL*(4*i+j)))
        sets[name]={"cw":CELL,"ch":CELL,"foot":FOOT,"height":height*2,"scale":1.65,
                    "tip":[18,-59] if name=="caster" else [16,-25],
                    "anims":{m:{"row":4*i+j,"n":8,"fps":[7,13,attack,12][j]} for j,m in enumerate(FRAMES)}}
    atlas.save(OUT/"mine-crew.png",optimize=True)
    (OUT/"mine-crew.ts").write_text(
        "// Generated by tools/draw_mine_crew.py.\nimport sheet from './mine-crew.png';\n"
        "const data = "+json.dumps(sets,separators=(",",":"))+";\n"
        "export const MINE_CREW=Object.fromEntries(Object.entries(data).map(([k,v])=>['mine-'+k,{...v,src:sheet}]));\n",
        encoding="utf-8")

if __name__=="__main__":
    main()
