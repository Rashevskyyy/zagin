"""Mines key-three expansion, exercised through the bundled mobile game."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".test/mines-expansion"
OUT.mkdir(parents=True, exist_ok=True)
INIT = """globalThis.__ZTEST=true;
let next, now=0;
window.requestAnimationFrame=f=>{next=f;return 1};
window.testFrames=n=>{while(n--&&next){const f=next;next=null;now+=34;f(now)}};
let randomSeed=9172;
Math.random=()=>{randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0;return randomSeed/4294967296};"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    page = browser.new_page(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script(INIT)
    page.goto((ROOT/"dist/index.html").as_uri())
    page.wait_for_function("() => globalThis.__T?.ZV()")
    assert page.evaluate("""() => {
      const {genRun,DUNGEONS}=__T,d=DUNGEONS[0],gen=(L,s=68412,t=false)=>genRun(d,L,s,t);
      const base=['interrupt','flank','foreman','escape','boss'];
      const full=['interrupt','flank','foreman','escape','pump','pass','boss'];
      const beats=rooms=>JSON.stringify(rooms.map(r=>r.beat));
      const a=gen(3), b=gen(3), c=gen(8,55901), other=genRun(DUNGEONS[2],3,68412);
      return beats(gen(1))===JSON.stringify(base)&&beats(gen(2))===JSON.stringify(base)
        &&beats(gen(8,68412,true))===JSON.stringify(base)
        &&beats(a)===JSON.stringify(full)&&beats(c)===JSON.stringify(full)
        &&JSON.stringify(a)===JSON.stringify(b)
        &&JSON.stringify(a)!==JSON.stringify(gen(3,33422))
        &&a.at(-1).mobs.length===1&&a.at(-1).mobs[0][0]==='boss'
        &&c[5].raidRocks>a[5].raidRocks&&other.length===5&&other.every(r=>r.beat?.startsWith('crypt-'));
    }""")

    def open_room(index):
        page.evaluate("""i => {
          const X=__T,G=X.getG();G.tut=true;G.dun='mines';
          X.start(3,{dun:'mines',seed:68412});const S=X.getS();S.room=i;
          X.spawnRoom();testFrames(8);
        }""", index)

    def tap_object(kind):
        p = page.evaluate("""kind => {
          const o=__T.getS().objs.find(o=>o.k===kind);return __T.toC(o.x,o.y-26);
        }""", kind)
        page.touchscreen.tap(p["x"],p["y"])

    open_room(4)
    assert page.evaluate("() => __T.runClock(__T.getS()).limit===168")
    page.screenshot(path=OUT/"01-Pump.png")
    page.evaluate("() => {for(const h of __T.getS().heroes)h.hp=h.max*.4}")
    tap_object("fountain")
    assert page.evaluate("""() => {
      const S=__T.getS(),o=S.objs.find(o=>o.k==='shrine');
      return S.heroes.every(h=>h.hp>=h.max*.69)&&o.gone&&!S.buff.dmg;
    }""")
    tap_object("shrine")
    assert page.evaluate("() => !__T.getS().buff.dmg")

    open_room(4)
    page.evaluate("() => {for(const h of __T.getS().heroes)h.hp=h.max*.4}")
    tap_object("shrine")
    assert page.evaluate("""() => {
      const S=__T.getS(),o=S.objs.find(o=>o.k==='fountain');
      return S.buff.dmg===12&&o.gone&&S.heroes.every(h=>h.hp<h.max*.5);
    }""")
    tap_object("fountain")
    assert page.evaluate("() => __T.getS().heroes.every(h=>h.hp<h.max*.5)")

    open_room(5)
    assert page.evaluate("""() => {
      const X=__T,S=X.getS(),r=S.rooms[S.room];
      for(const e of S.enemies)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
      testFrames(3);
      return S.phase==='fight'&&S.room===5&&S.ev.warn&&S.ev.side===r.flank&&S.ev2.k==='cave';
    }""")
    assert page.evaluate("""() => {
      const S=__T.getS();
      for(let i=0;i<240&&!S.zones.some(z=>z.raidRock);i++)testFrames(1);
      return S.ev.done&&S.enemies.some(e=>!e.dead&&e.t==='stalker')&&S.zones.some(z=>z.raidRock);
    }""")
    page.screenshot(path=OUT/"02-Crystal-Pass.png")
    assert page.evaluate("""() => {
      const X=__T,S=X.getS();
      for(const e of S.enemies)if(!e.dead)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
      for(let i=0;i<240&&S.room<6;i++)testFrames(1);
      return S.room===6&&S.roomIntro.boss&&S.enemies.some(e=>e.d.boss);
    }""")
    assert not errors, errors
    print("Mines expansion: compact tutorial and keys, deterministic seven rooms, 2:48 budget, exclusive mobile taps, flank and rockfall, last-room boss passed.")
