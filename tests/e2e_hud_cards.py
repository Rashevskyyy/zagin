"""The smaller HUD presents real charge state and keeps existing inputs."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/".test/hud"
OUT.mkdir(parents=True,exist_ok=True)
INIT="""globalThis.__ZTEST=true;
 let next, now=0;
 window.requestAnimationFrame = f => { next=f; return 1; };
 window.testFrames = n => { while(n--&&next){const f=next;next=null;now+=34;f(now);} };
 let seed=81284;
 Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};"""
START="""() => {
 const G=__T.getG();G.tut=true;G.dun='mines'; __T.start(3,{dun:'mines',seed:68412});
 testFrames(20);
}"""
LOOKS="""() => {
 const X=__T,S=X.getS(), hs=S.heroes;
 hs.forEach((h,i)=>{h.ult=[1,.52,1,1,.1][i];h.kickCd=i?7:0;h.stun=i===2?2:0;h.dead=i===3;h.hp=i===4?12:h.max;});
 testFrames(1);
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for w,h,dpr in ((320,568,1),(390,844,2),(1366,768,1.25),(1920,1080,1)):
        mobile=w<500
        p=browser.new_page(viewport={"width":w,"height":h},device_scale_factor=dpr,has_touch=mobile)
        errors=[]
        p.on("pageerror",lambda e: errors.append(str(e)))
        p.add_init_script(INIT)
        p.goto((ROOT/"dist/index.html").as_uri())
        p.wait_for_function("() => __T.ZV()")
        p.evaluate(START)
        p.wait_for_timeout(120)
        p.evaluate(LOOKS)
        layout=p.evaluate("""() => {
          const X=__T,C=X.CARD,H=X.getS().heroes;
          const min=X.toC(C.x0,C.y), max=X.toC(C.x0+4*(C.w+C.gap)+C.w,C.y+C.h);
          const a=X.toC(C.x0+C.w,C.y+C.h), oldY=X.toC(C.x0,C.y-42).y;
          return {min,max,a,oldY,states:H.map(h=>X.ultStatus(h,true))};
        }""")
        assert layout["max"]["x"]<=w and layout["max"]["y"]<=h and layout["min"]["x"]>=0,layout
        assert layout["a"]["x"]-layout["min"]["x"]>=44 and layout["max"]["y"]-layout["min"]["y"]>=44,layout
        assert layout["min"]["y"]-layout["oldY"]>=22,layout
        assert [x["kind"] for x in layout["states"]]==["ready","charging","blocked","dead","charging"],layout
        assert layout["states"][1]["remaining"]>0
        assert p.evaluate("""() => {
          const h=__T.getS().heroes[0]; const basic={...h,dead:false,bub:null,stun:0};
          return __T.ultStatus({...basic,ult:.5,st:{ult:1}},true).remaining===8
              && __T.ultStatus({...basic,ult:.5,st:{ult:2}},true).remaining===4
              && __T.ultStatus(basic,false).kind==='waiting';
        }""")
        if w==390:
            p.screenshot(path=OUT/"HUD-After.png")
        def card(i, gap=False):
            return p.evaluate("""([i,gap]) => {
                const C=__T.CARD;
                return __T.toC(C.x0+i*(C.w+C.gap)+(gap?C.w+C.gap/2:C.w/2),C.y+C.h-8);
            }""",[i,gap])
        def click(pos):
            (p.touchscreen.tap if mobile else p.mouse.click)(pos["x"],pos["y"])
        click(card(0,True))
        assert p.evaluate("__T.getS().heroes[0].ult") == 1
        click(card(2))
        assert p.evaluate("__T.getS().heroes[2].ult") == 1
        click(card(0))
        assert p.evaluate("__T.getS().heroes[0].ult") == 0
        if not mobile:
            p.evaluate("__T.getS().heroes[1].ult=1")
            p.keyboard.press("2")
            assert p.evaluate("__T.getS().heroes[1].ult") == 0
        assert not errors,errors
        p.close()
    print("Compact cards: four screen sizes, charge seconds, status priority, gap, touch and keyboard passed.")
