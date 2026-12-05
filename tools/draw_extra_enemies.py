"""Generate four original silhouettes and native frame animation for Zagin."""
import json
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / 'src' / 'art' / 'px'
CELL, FOOT = 136, (50, 80)
INK, LIT = '#171a27', '#ffe8c8'
MODES = ('idle', 'run', 'attack', 'cast')
BOB = ((0,0,-1,-1,-1,0,0,0),(0,-1,-2,-1,0,-1,-2,-1),(0,0,-1,-1,-1,0,0,0),(0,-1,-2,-2,-2,-1,0,0))
RUSH = (0,-1,-2,3,5,4,2,0)
CYCLE = (4,3,1,-2,-4,-3,-1,2)

def art(im, x, y):
    d = ImageDraw.Draw(im)
    def p(c,*ps,outline=None): d.polygon([(x+a,y+b) for a,b in ps],fill=c,outline=outline)
    def r(c,a,b,u,v): d.rectangle((x+a,y+b,x+u,y+v),fill=c)
    return p,r

def tool(im,x,y,angle):
    t = Image.new("RGBA",(36,36))
    p,r = art(t,18,18)
    p(INK,(-2,8),(-2,-6),(-9,-7),(-10,-10),(-7,-15),(6,-15),(11,-12),(10,-8),(2,-6),(2,8))
    r('#73514c',-1,-7,1,7);r('#be8155',-1,-6,-1,6)
    p('#4b515d',(-9,-10),(-6,-14),(6,-14),(10,-12),(9,-9),(1,-7),(-4,-8))
    p('#8b9b9d',(-8,-11),(-5,-14),(6,-14),(9,-12),(3,-12),(-2,-10))
    r('#c2c7b1',-5,-14,2,-14);r('#ca8262',2,-13,4,-10)
    r('#e7a169',-1,-2,1,-1)
    t=t.rotate(angle,Image.Resampling.NEAREST,center=(18,18))
    im.alpha_composite(t,(x-18,y-18))

def legs(im,x,y,stride,phase,coat,edge):
    for i,base in enumerate((-5,4)):
        m=(1 if i else -1)*stride
        h=0 if stride==0 or (phase+i*4)%8<4 else 2
        p,r=art(im,x+base+m,y-h)
        p(coat,(-3,-8),(1,-7),(3,-4),(5,-3),(5,-1),(3,0),(-3,0),(-4,-2),outline=INK)
        r(edge,1,-3,3,-2)

def foreman(im,m,f):
    stride=CYCLE[f] if m==1 else 0
    x=25+(RUSH[f] if m==2 else 0);y=40+BOB[m][f]
    legs(im,25,40,stride,f,'#3b343b','#98634c')
    p,r=art(im,x,y)
    p('#52383d',(-15,-12),(-15,-20),(-11,-25),(-3,-26),(5,-26),(10,-23),(13,-17),(12,-9),(7,-5),(-8,-5),outline=INK)
    p('#8d4b42',(-11,-21),(-5,-24),(7,-24),(10,-19),(8,-12),(9,-8),(2,-6),(-8,-7),(-10,-10))
    p('#b77559',(-9,-21),(-4,-23),(4,-22),(4,-19),(-2,-17),(-7,-15),(-10,-15))
    p('#543743',(-14,-18),(-11,-21),(-8,-20),(-8,-16),(-12,-11),(-15,-12),outline=INK)
    r('#b99778',-13,-17,-12,-14);r('#241f2b',-9,-11,10,-8)
    r('#b27748',-9,-10,10,-10);r('#d6a467',1,-11,4,-8);r('#5e4640',2,-10,3,-9)
    p('#68433d',(-5,-24),(-6,-28),(-4,-33),(2,-35),(7,-34),(11,-29),(13,-27),(11,-25),(10,-21),(5,-19),(0,-20),outline=INK)
    p('#a26953',(-4,-28),(-2,-33),(3,-34),(8,-32),(10,-29),(7,-28),(6,-25),(3,-22),(0,-23),(-3,-25))
    p('#3e3639',(1,-25),(5,-24),(9,-26),(10,-25),(9,-21),(5,-19),(1,-21))
    r('#eed08e',6,-28,8,-28);r('#b25c54',9,-25,11,-24)
    p('#564a4e',(-6,-31),(-4,-35),(1,-36),(7,-35),(10,-32),(14,-30),(13,-29),(-6,-29),outline=INK)
    p('#a7876b',(-4,-33),(1,-35),(7,-34),(9,-32),(8,-31),(-5,-31))
    r('#d4b77a',1,-35,4,-35);r('#eeb77d',7,-32,8,-31)
    ax=(0,-1,-3,3,5,3,1,0)[f] if m==2 else (0,0,1,2,2,1,1,0)[f] if m==3 else 0
    ay=(0,-2,-4,-5,-6,-4,-2,0)[f] if m in (2,3) else 0
    p('#674a48',(8,-21),(12,-20),(13+ax,-16+ay),(14+ax,-14+ay),(12+ax,-12+ay),(8,-15),outline=INK)
    r('#d1a878',11+ax,-16+ay,13+ax,-14+ay)
    ang=(21,61,101,308,265,299,331,21)[f] if m==2 else (21,27,42,49,49,42,30,21)[f] if m==3 else 21
    tool(im,x+13+ax,y-14+ay,ang)
    if m==3 and 2<=f<=5:
        r('#f4ba7e',12,-35,13,-34);r('#a9765a',15,-32,15,-32)

def shard(im,m,f):
    x=25+(RUSH[f]//2 if m==2 else 0); y=40+BOB[m][f]
    p,r=art(im,x,y)
    rock='#294051'; low='#397083'; high='#6fc8c9'; edge='#c0f1df'; shade='#3e5567'
    sway=CYCLE[f]//2 if m==1 else 0
    spread=(0,0,1,2,3,3,2,0)[f] if m in (2,3) else 0
    p(rock,(-10-sway,-3),(-9-sway,-7),(-5,-9),(-2,-5),(-3,-1),(-7,-1),outline=INK)
    p(shade,(2,-5),(6+sway,-8),(10+sway,-6),(11+sway,-3),(9+sway,0),(2,-1),outline=INK)
    p(rock,(-10-spread,-8),(-11-spread,-13),(-8,-17),(-3,-16),(2,-19),(7,-23),(10,-24),(12,-17),(10,-11),(11+spread,-8),(7+spread,-4),(-4,-4),outline=INK)
    p(low,(-9-spread,-12),(-8,-16),(-6,-15),(-5,-11),(-4,-7),(-8,-9))
    p(low,(-1,-18),(7,-22),(10,-23),(11,-17),(8,-13),(5,-11),(2,-5),(-2,-7),(-2,-12))
    p(high,(3,-18),(7,-22),(10,-23),(8,-19),(5,-16),(3,-12),(1,-8),(0,-10))
    p(edge,(5,-18),(7,-21),(9,-22),(8,-20),(7,-18),(5,-16))
    p(low,(5,-10),(10+spread,-12),(11+spread,-8),(8,-5),(5,-6))
    r('#81dfdf',6,-13,9,-12);r('#ecffde',7,-13,8,-13)
    if m in (2,3) and 2<=f<=5:
        r(high,12+spread,-11,12+spread,-10);r(edge,15+spread,-12,16+spread,-12)

def goblin(im,m,f):
    i=RUSH[f]//3 if m==2 else 0
    x=25+i;y=40+BOB[m][f]
    legs(im,24,40,CYCLE[f] if m==1 else 0,f,'#483b2d','#906349')
    p,r=art(im,x,y)
    p('#78573c',(-15,-13),(-16,-18),(-13,-24),(-9,-27),(-6,-26),(-2,-24),(-2,-20),(1,-13),(-3,-9),(-10,-8),outline=INK)
    p('#a07f4d',(-14,-19),(-12,-24),(-9,-25),(-6,-22),(-6,-20),(-9,-16),(-11,-13),(-14,-14))
    p('#daad5a',(-12,-22),(-10,-24),(-8,-23),(-8,-21),(-11,-20))
    r('#efd49a',-12,-19,-11,-18);r('#d0a260',-10,-12,-8,-11)
    r('#dfb56a',-10,-25,-7,-24)
    arm=(0,0,1,2,3,2,1,0)[f] if m in (1,2,3) else 0
    p('#574753',(-5,-18),(2,-19),(6,-17),(8+arm,-15),(9+arm,-13),(5+arm,-10),(6,-6),(-4,-6),(-6,-11),outline=INK)
    p('#965d59',(-4,-16),(-1,-18),(2,-16),(2,-13),(0,-12),(-1,-9),(-4,-9))
    p('#748c54',(-3,-19),(-8,-23),(-7,-27),(-3,-26),(-1,-29),(5,-28),(8,-25),(10,-23),(8,-21),(8,-17),(5,-15),(0,-16),outline=INK)
    p('#aaae68',(-6,-26),(-3,-24),(-2,-22),(0,-25),(2,-27),(5,-26),(7,-24),(6,-22),(3,-22),(2,-20),(0,-19))
    r('#ded38b',5,-24,7,-24);r(INK,6,-23,7,-23);r('#c2a876',6,-17,7,-17)
    r('#a89962',6+arm,-14,8+arm,-12);r('#e8b866',9+arm,-15,10+arm,-14)
    if m==3 and f in (2,3,4):r(LIT,-12,-29,-12,-28)

def wolf(im,m,f):
    x=25+(RUSH[f] if m==2 else 0);y=40+BOB[m][f]
    p,r=art(im,x,y)
    fur='#526276';mid='#768aa0';warm='#abb0aa';grey='#3c4558';light='#e1ddd2'
    a=CYCLE[f] if m==1 else 0
    for i,k in enumerate((-8,-5,4,8)):
        ox=k+(a if i%2 else -a)
        dy=-2 if m==1 and (f+(i%2)*4)%8<3 else 0
        p(grey if i%2==0 else fur,(k-1,-10),(k+1,-9),(ox+2,-4+dy),(ox+3,dy),(ox-2,dy),(ox-2,-2+dy),(ox-1,-4+dy),(k-3,-7),outline=INK)
        r(warm,ox+1,dy-1,ox+2,dy-1)
    ty=0 if m!=1 else -BOB[m][f]
    p(grey,(-11,-15),(-14,-13-ty),(-18,-16-ty),(-20,-17-ty),(-19,-14-ty),(-15,-10),(-10,-9),outline=INK)
    p(fur,(-12,-14),(-10,-17),(-6,-18),(0,-17),(4,-19),(9,-18),(12,-14),(9,-10),(3,-8),(-4,-9),(-9,-8),(-12,-11),outline=INK)
    p(mid,(-10,-15),(-7,-17),(0,-16),(5,-18),(9,-16),(7,-13),(2,-13),(-1,-11),(-5,-12),(-9,-11))
    p(warm,(-8,-16),(-5,-17),(-1,-16),(3,-16),(5,-17),(7,-17),(4,-15),(-4,-15))
    hx=2 if m==2 and f in (3,4,5) else 0;hy=-3 if m==3 and f in (2,3,4,5) else 0
    q,u=art(im,x+hx,y+hy)
    q(fur,(5,-17),(6,-22),(9,-20),(9,-25),(12,-22),(14,-21),(14,-18),(18,-17),(17,-15),(14,-13),(11,-11),(8,-10),outline=INK)
    q(mid,(7,-18),(9,-20),(11,-22),(13,-20),(13,-18),(12,-16),(10,-15),(9,-12),(8,-13))
    q(warm,(12,-16),(17,-17),(16,-15),(13,-13),(11,-13),(11,-14))
    u(INK,12,-19,13,-19);u('#f2cc86',13,-19,13,-19);u(light,14,-15,15,-15)
    u('#92836f',8,-15,9,-14)

SPRITES=[
 ('mine-fore',foreman,74,1.66,[22,-44]),
 ('mine-crys',shard,48,1.24,[22,-25]),
 ('shared-goblin',goblin,58,1.38,[19,-27]),
 ('shared-wolf',wolf,48,1.4,[30,-28]),
]

def main():
    atlas=Image.new("RGBA",(CELL*8,CELL*len(SPRITES)*4))
    data={}
    for i,(tag,draw,height,scale,tip) in enumerate(SPRITES):
        anims={}
        for j,mode in enumerate(MODES):
            row=i*4+j
            anims[mode]={'row':row,'n':8,'fps':(7,13,16,12)[j]}
            for frame in range(8):
                sub=Image.new("RGBA",(CELL//2,CELL//2));draw(sub,j,frame)
                atlas.paste(sub.resize((CELL,CELL),Image.Resampling.NEAREST),(frame*CELL,row*CELL))
        data[tag]={'cw':CELL,'ch':CELL,'foot':FOOT,'height':height,'scale':scale,'tip':tip,'anims':anims}
    atlas.save(OUT/'extra-enemies.png',optimize=True)
    (OUT/'extra-enemies.ts').write_text("// Generated by tools/draw_extra_enemies.py.\nimport sheet from './extra-enemies.png';\nconst data = "+json.dumps(data,separators=(',',':'))+";\nexport const EXTRA_ENEMIES=Object.fromEntries(Object.entries(data).map(([k,v])=>[k,{...v,src:sheet}]));\n",encoding='utf-8')

if __name__=='__main__': main()
