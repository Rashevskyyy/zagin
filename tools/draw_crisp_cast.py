"""Original 64px native sprites. No resampling, gradients or imported art.
Draw poses in the target grid, with distinct shapes and palette per role.
"""
from pathlib import Path
import json
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / "src/art/px"
K="#191b29"; STEEL="#a8bacd"; LIGHT="#f0ebdd"; GOLD="#e8b36b"; BRASS="#956043"; SKIN="#c69775"; LIT="#ead2a2"
CELL=64; FOOT=(32,52); SCALE=2.4
ACTORS={
 "tank": ("#283b59","#416b97","#82b9d3","#efd28c",37,17),
 "heal": ("#75614d","#bba778","#e8d3a9","#fbf1d5",37,14),
 "rogue": ("#3a2e52","#704e88","#bd88d1","#e8c1f3",32,20),
 "hunt": ("#29392c","#4d7050","#a0b86f","#e5d58b",35,16),
 "mage": ("#592a35","#a05247","#e79766","#ffd28c",37,16),
 "seer": ("#263e3c","#4d8476","#96c6a9","#dedbaa",39,15),
 "mine-brute": ("#513e3e","#8c604b","#c18a65","#f2bb79",34,14),
 "mine-caster": ("#342c4d","#615184","#a083cb","#e3bafd",40,13),
 "mine-stalker": ("#263b44","#38636c","#83a9a0","#efd485",27,21),
 "mine-big": ("#404251","#686d87","#a1a7be","#e5a984",43,13),
}
POSE={
 "idle": [[0,0,0],[0,0,0],[0,-1,0],[0,-1,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],
 "run": [[0,0,0],[0,-1,2],[0,-2,4],[0,-1,2],[0,0,0],[0,-1,-2],[0,-2,-4],[0,-1,-2]],
 "attack": [[0,0,0],[-1,-1,0],[-2,-1,0],[-1,-2,0],[2,-1,1],[3,0,2],[1,0,1],[0,0,0]],
 "cast": [[0,0,0],[-1,-1,0],[-1,-2,0],[0,-2,0],[2,-1,1],[2,0,1],[1,0,0],[0,0,0]],
}

def painter(im, ox=0, oy=0):
    d=ImageDraw.Draw(im)
    def poly(c,*pts,outline=None): d.polygon([(x+ox,y+oy) for x,y in pts],fill=c,outline=outline)
    def box(c,x1,y1,x2,y2): d.rectangle((x1+ox,y1+oy,x2+ox,y2+oy),fill=c)
    def line(c,*pts,w=1): d.line([(x+ox,y+oy) for x,y in pts],fill=c,width=w)
    return poly,box,line

def sword(im,x,y,angle):
    prop=Image.new("RGBA",(50,50));p,r,l=painter(prop,25,25)
    p(STEEL,(-2,1),(-2,-16),(0,-20),(2,-16),(2,1),outline=K)
    r(LIGHT,0,-16,0,-2)
    r(K,-5,0,5,2);r(GOLD,-4,0,4,0);r(K,-1,2,1,7);r(GOLD,0,3,0,7)
    im.alpha_composite(prop.rotate(angle,Image.Resampling.NEAREST,center=(25,25)),(x-25,y-25))

def shield(im,x,y):
    p,r,l=painter(im,x,y)
    p(K,(-9,-7),(0,-10),(8,-7),(8,4),(5,9),(0,12),(-6,8),(-9,2))
    p(BRASS,(-8,-6),(0,-9),(7,-6),(7,4),(4,8),(0,10),(-5,7),(-8,1))
    p("#3d6589",(-6,-4),(0,-7),(5,-4),(5,3),(3,7),(0,8),(-4,5),(-6,1))
    p("#5e92b1",(-6,-4),(0,-7),(5,-4),(1,-4),(0,0),(-6,3))
    l(GOLD,(-8,-6),(0,-9),(7,-6));l(GOLD,(-6,6),(0,10),(5,6))
    p(LIT,(0,-4),(3,0),(0,4),(-3,0));r(LIGHT,0,-3,0,0)

def staff(im,x,y,kind,charge=False):
    p,r,l=painter(im,x,y)
    l(K,(0,9),(1,-14),w=4); l(BRASS,(0,8),(1,-13),w=2)
    if kind=="heal":
        l(GOLD,(-4,-15),(-4,-20),(-1,-23),(3,-23),(6,-20),(6,-15),(2,-13),(-4,-15),w=2)
        r(LIGHT,0,-20,2,-17)
    else:
        color={"mage":"#ff8b57","seer":"#81cdb4","mine-caster":"#ac84ed"}[kind]
        p(K,(-6,-16),(-5,-21),(0,-25),(6,-22),(8,-17),(4,-12),(-3,-13))
        p(color,(-4,-17),(-3,-21),(0,-23),(5,-21),(6,-17),(3,-14),(-3,-15))
        l(LIGHT if charge else LIT,(0,-22),(0,-18),(3,-16))
        r(GOLD,-2,-12,4,-11)

def hat(im,x,y,name,lo,mid,hi,glow):
    p,r,l=painter(im,x,y)
    if name=="tank":
        p(K,(-8,1),(-7,-8),(-3,-12),(4,-12),(8,-8),(9,2),(6,7),(-5,7),(-8,4))
        p(mid,(-7,1),(-6,-7),(-2,-11),(4,-11),(7,-7),(8,-1),(6,5),(-5,6))
        l(hi,(-6,-6),(-2,-10),(4,-10),(7,-7));l(glow,(-7,1),(7,-2),w=2)
        p(K,(-5,0),(1,0),(7,-1),(7,2),(2,4),(-5,3))
        r("#c3edff",2,1,5,1);r(lo,-4,4,5,6);r(hi,4,4,6,4)
        return
    if name in ("heal","rogue","mine-caster","mine-stalker"):
        narrow=name in ("rogue","mine-stalker")
        peak=-10 if name!="mine-caster" else -15
        p(K,(-9,4),(-7,-4),(-4,peak+3),(0,peak),(5,peak+3),(8,-5),(9,4),(5,8),(-6,8))
        p(mid,(-8,3),(-6,-4),(-3,peak+3),(0,peak+1),(5,peak+4),(7,-3),(8,4),(4,7),(-6,6))
        l(hi,(-6,-3),(-3,peak+4),(0,peak+1),(4,peak+4))
        p(lo,(-5,4),(-3,-2),(3,-4),(7,-1),(7,4),(3,7),(-3,6))
        if narrow or name=="mine-caster":
            l(glow,(-2,0),(0,0));l(glow,(4,-1),(6,-1))
            p(K,(-4,3),(0,2),(7,1),(6,5),(2,6),(-3,5))
        else:
            p(SKIN,(-3,1),(-1,-2),(4,-3),(7,0),(6,4),(2,6),(-2,5));r(LIT,1,-1,4,0);r(K,4,0,5,1)
            r(GOLD,-5,-5,-3,0);r(LIGHT,-4,-4,-4,-2)
        return
    if name=="mage":
        p(K,(-11,1),(-8,-2),(-5,-7),(-5,-11),(-2,-12),(1,-17),(4,-10),(8,-6),(9,-3),(12,-1),(12,2),(7,4),(-9,4))
        p(mid,(-10,1),(-7,-2),(-4,-7),(-4,-10),(-1,-11),(1,-16),(3,-10),(7,-6),(8,-3),(11,-1),(10,2),(-8,3))
        l(hi,(-3,-8),(-1,-10),(1,-15));l(glow,(-5,-2),(8,-2),w=2)
        p(SKIN,(-3,3),(6,2),(6,4),(3,7),(-3,6));r(K,4,3,5,4)
        return
    # Small hard contours and bright planes: leather cap, antler hood, or a miner's mask.
    p(K,(-8,1),(-8,-7),(-4,-10),(4,-10),(8,-7),(9,2),(6,7),(-6,7))
    p(mid,(-7,0),(-7,-6),(-4,-9),(4,-9),(7,-6),(8,0),(5,5),(-5,6))
    l(hi,(-7,-5),(-4,-8),(4,-8),(7,-6))
    if name=="seer":
        l(K,(-7,-5),(-11,-9),(-11,-12),(-8,-9),(-7,-10),w=2)
        l(glow,(-7,-6),(-10,-9),(-10,-11));l(glow,(7,-6),(10,-10),(10,-12))
    if name=="hunt":
        l(glow,(-6,-4),(-3,-6),(1,-6));p(SKIN,(-4,1),(-1,-2),(4,-2),(7,1),(6,5),(1,6),(-4,4));r(K,4,0,5,1)
    elif name=="seer":
        p(SKIN,(-4,0),(-2,-2),(5,-2),(7,1),(5,4),(-3,5));r(K,4,0,5,1);l(glow,(-4,4),(2,6),(4,8),w=2)
    else:
        l(GOLD if name=="mine-brute" else BRASS,(-7,-1),(7,-2),w=2)
        p(K,(-5,1),(7,0),(7,3),(4,6),(-4,6))
        r(glow,1,1,4,1);p(lo,(-4,4),(0,3),(6,3),(4,6),(-3,6));l(hi,(1,4),(5,4))

def sprite(name,phase,i):
    lo,mid,hi,glow,_,_=ACTORS[name]; im=Image.new("RGBA",(CELL,CELL));sx,sy,step=POSE[phase][i]
    p,r,l=painter(im,FOOT[0],FOOT[1]); bulky=name in ("tank","mine-big")
    if name=="mine-stalker":
        q,r2,ll=painter(im,FOOT[0]+sx,FOOT[1]+sy)
        q(lo,(-19,-8),(-22,-17),(-17,-15),(-13,-9),(-7,-14),(0,-18),(9,-14),(15,-13),(16,-7),(11,-4),(-13,-5),outline=K)
        q(mid,(-15,-9),(-8,-14),(-1,-18),(7,-14),(7,-7),(-8,-7),outline=K)
        ll(hi,(-10,-13),(-4,-15),(3,-14))
        for xx,y in [(-12-step,0),(7+step,0),(0-step,-3),(12+step,-2)]:
            q(lo,(xx-2,y-8),(xx+4,y-8),(xx+2,y-4),(xx+5,y-2),(xx+4,y),(xx-3,y),outline=K)
            r2(hi,xx+3,y-1,xx+4,y-1)
        q(mid,(5,-13),(7,-20),(11,-17),(17,-17),(20,-12),(22,-10),(21,-6),(13,-5),(8,-8),outline=K)
        r2(glow,13,-12,16,-11);r2("#fcf2ce",15,-12,16,-12);r2(K,18,-9,21,-8);r2(STEEL,20,-7,20,-6)
        if phase in ("attack","cast") and i in (4,5):ll(LIGHT,(10,-3),(19,-4),(24,-6),w=2)
        return im
    b=10 if bulky else 8
    for j in (1,0):
        x=(5+step if j else -5-step);u=-1 if j else 0
        y=-max(0,(step if j else -step)//2) if phase=="run" else 0
        p(lo,(x-3,y-9),(x+3,y-9),(x+3,y-4),(x+6,y-3),(x+6,y),(x-3,y),outline=K)
        l(hi if not j else mid,(x-2,y-6),(x+2,y-6));l(hi,(x+3,y-2),(x+5,y-2))
    p(lo,(-b+sx,-23+sy),(b+sx,-22+sy),(b+1+sx,-10+sy),(b-1+sx,-6+sy),(-b+sx,-6+sy),(-b-2+sx,-12+sy),outline=K)
    p(mid,(-b+1+sx,-21+sy),(b-1+sx,-21+sy),(b+sx,-16+sy),(b-2+sx,-12+sy),(-b+1+sx,-12+sy))
    l(hi,(-b+2+sx,-21+sy),(-3+sx,-22+sy),(b-2+sx,-21+sy))
    l(K,(-b+sx,-10+sy),(b-1+sx,-11+sy),w=2);r(glow,sx-1,-11+sy,sx+2,-10+sy)
    if bulky:
        for xx in (-8,7):
            p(mid,(xx-4+sx,-23+sy),(xx+4+sx,-23+sy),(xx+3+sx,-17+sy),(xx-3+sx,-16+sy),outline=K)
            l(hi,(xx-3+sx,-22+sy),(xx+3+sx,-22+sy));r(glow,xx-2+sx,-19+sy,xx-1+sx,-18+sy)
    else:
        p(mid,(-7+sx,-9+sy),(4+sx,-11+sy),(6+sx,-4+sy),(2+sx,-2+sy),(-6+sx,-3+sy),outline=K)
        l(hi,(-5+sx,-5+sy),(1+sx,-4+sy))
    if name in ("heal","seer","rogue","mage"):
        w=12 if name in ("seer","rogue") else 10
        p(lo,(-7+sx,-23+sy),(-1+sx,-19+sy),(-4+sx,-11+sy),(-w+sx,-5+sy),(-w-2+sx,-7+sy),(-11+sx,-14+sy),outline=K)
        l(hi,(-8+sx,-20+sy),(-10+sx,-12+sy),(-w+sx,-7+sy))
    if name=="heal":
        p(hi,(-3+sx,-16+sy),(3+sx,-17+sy),(6+sx,-5+sy),(3+sx,-2+sy),(-3+sx,-3+sy),outline=K)
        l(LIGHT,(-2+sx,-14+sy),(-3+sx,-5+sy))
    hat(im,FOOT[0]+sx,FOOT[1]-27+sy+(4 if name=="mine-stalker" else -2 if name=="mine-big" else 0),name,lo,mid,hi,glow)
    active=phase in ("attack","cast"); fx=3 if active and i in (4,5) else 0
    x=FOOT[0]+10+sx+fx;y=FOOT[1]-15+sy-(3 if active and 2<=i<=5 else 0)
    if name!="tank":
        q,r2,ll=painter(im,x,y)
        ll(K,(-7,-3),(-4,-2),(0,-1),w=5)
        ll(mid,(-7,-3),(-4,-2),(0,-1),w=3)
    if name=="tank":
        a=(10,30,50,5,-58,-77,-48,8)[i] if phase=="attack" else 18
        sword(im,FOOT[0]-9+sx,FOOT[1]-15+sy,a)
        shield(im,x+(4 if phase=="cast" and 3<=i<=6 else 0),y-2)
    elif name in ("heal","mage","seer","mine-caster"):
        staff(im,x,y,name,phase=="cast" and 2<=i<=5)
    elif name=="hunt":
        q,r2,ll=painter(im,x,y)
        ll(K,(0,-12),(6,-6),(7,0),(5,7),(-1,11),w=4)
        ll(GOLD,(0,-12),(5,-6),(6,0),(4,7),(-1,11),w=2);ll(LIGHT,(0,-12),(-1,11))
        if active and 2<=i<=5:ll(STEEL,(-6,-1),(11,-1));r2(LIGHT,10,-2,11,0)
    elif name in ("rogue","mine-stalker"):
        q,r2,ll=painter(im,x,y)
        q(STEEL,(-5,0),(4,-7),(12,-6),(9,0),(1,3),outline=K);ll(LIGHT,(3,-5),(10,-6));r2(glow,-4,0,-1,1)
        if active and 3<=i<=5:ll(hi,(-9,-6),(-4,-8),(0,-7))
    else:
        q,r2,ll=painter(im,x,y)
        q(BRASS,(-2,6),(-1,-12),(1,-16),(3,-13),(1,6),outline=K)
        if name=="mine-big":
            q(mid,(-7,-17),(-5,-21),(9,-21),(11,-18),(10,-13),(-7,-13),outline=K)
            ll(STEEL,(-5,-19),(8,-19),w=2);r2(glow,7,-17,9,-14);r2(mid,10,-16,11,-14)
        else:
            q(STEEL,(-8,-16),(-4,-20),(6,-20),(11,-16),(8,-17),(3,-17),(-1,-17),(-6,-15),outline=K)
            ll(LIGHT,(-4,-19),(5,-19))
    if name!="tank":
        q,r2,ll=painter(im,x,y)
        r2(K,-2,-3,1,1);r2(SKIN if not name.startswith("mine") else hi,-2,-2,0,0)
    return im

def main():
    atlas=Image.new("RGBA",(CELL*8,CELL*(len(ACTORS)*len(POSE)+1)))
    specs={}
    for i,(name,meta) in enumerate(ACTORS.items()):
        for j,phase in enumerate(POSE):
            for f in range(8):
                box=sprite(name,phase,f);bounds=box.getbbox()
                assert bounds and all(v>0 for v in bounds[:2]) and all(v<CELL for v in bounds[2:]),(name,phase,f,bounds)
                atlas.alpha_composite(box,(f*CELL,(i*4+j)*CELL))
        specs[name]={"cw":CELL,"ch":CELL,"foot":FOOT,"height":meta[-2],"scale":SCALE,"tip":[13,-20],
            "anims":{phase:{"row":i*4+j,"n":8,"fps":[7,13,meta[-1],15][j]} for j,phase in enumerate(POSE)}}
        if name.startswith("mine-"):continue
        tile=sprite(name,"idle",0).crop((18,10,46,36))
        x=i*CELL;y=len(ACTORS)*4*CELL
        atlas.alpha_composite(tile,(x,y))
        specs[name]["portrait"]={"x":x,"y":y,"w":tile.width,"h":tile.height}
    atlas.save(OUT/"crisp-cast.png",optimize=True)
    (OUT/"crisp-cast.ts").write_text(
        "// Generated by tools/draw_crisp_cast.py on a native 64 × 64 grid.\nimport sheet from './crisp-cast.png';\n"
        "const data = "+json.dumps(specs,separators=(",",":"))+";\n"
        "export const CRISP_CAST = Object.fromEntries(Object.entries(data).map(([k,v])=>[k,{...v,src:sheet}]));\n",
        encoding="utf-8"
    )
if __name__=="__main__":main()
