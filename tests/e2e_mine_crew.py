"""New pixel crew is active in the actual Mines run, without changing its rules."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/".test/arena"
OUT.mkdir(parents=True,exist_ok=True)
SEED=68412

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for w,h,dpr in ((390,844,2),(1366,768,1.25)):
        page=browser.new_page(viewport={"width":w,"height":h},device_scale_factor=dpr,has_touch=w<500)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.add_init_script("""globalThis.__ZTEST=true;
          let next, now=0;
          window.requestAnimationFrame = f => { next=f; return 1; };
          window.testFrames = n => { while(n--&&next){const f=next;next=null;now+=34;f(now);} };
          let seed=81284;
          Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};""")
        page.goto((ROOT/"dist/index.html").as_uri())
        page.wait_for_function("() => __T.ZV()")
        page.evaluate("""seed => {
            const G=__T.getG();G.tut=true;G.dun='mines'; __T.start(3,{dun:'mines',seed});
            testFrames(20);
        }""",SEED)
        lineup=page.evaluate("""() => __T.getS().enemies.map(e=>[e.t,e.v?.cls,!!e.v?.isPx])""")
        assert any(t=="caster" and px for t,c,px in lineup),lineup
        assert all(px and c=="mine-"+t for t,c,px in lineup if t in ("caster","brute","big","stalker")),lineup
        assert page.evaluate("""() => {
            const Z=__T.ZV(),seen=new Set();
            for(const [role,old] of [['brute','gob'],['caster','sham'],['stalker','stalk'],['big','big']]){
              const v=Z.enemy(old,.34,role);seen.add(v.m.anims.idle.row);
              Z.setBase(v,'run');Z.tick(v,.23);if(v.base!=='run')return false;
              Z.setBase(v,'cast');if(v.base!=='cast')return false;
              Z.act(v,'attack',-1);if(v.one!=='attack'||v.oneFace!==-1)return false;
              Z.die(v);Z.tick(v,.15);if(v.base!=='death')return false;
              if(Z.enemy(old,.34).isPx)return false;
            }
            return seen.size===4;
        }""")
        page.evaluate("testFrames(22)")
        if w==390: page.screenshot(path=OUT/"Ore-Depot-After.png")
        page.evaluate("""() => {
            const S=__T.getS();S.room=S.rooms.length-1;__T.spawnRoom();testFrames(4);
        }""")
        assert page.evaluate("() => __T.getS().enemies.some(e=>e.t==='boss' && e.v?.kind==='boss')")
        assert not errors,errors
        page.close()
    print("Four original Mines atlases, distinct animation rows, desktop/mobile run, other levels and Crystalhorn rig")
