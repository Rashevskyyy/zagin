"""Verify the authored Crypt route through the bundled mobile game."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".test/crypt-route"
OUT.mkdir(parents=True, exist_ok=True)
INIT = """globalThis.__ZTEST=true;
let next,now=0;
window.requestAnimationFrame=f=>{next=f;return 1};
window.testFrames=n=>{while(n--&&next){const f=next;next=null;now+=34;f(now)}};
let mockSeed=80473;
Math.random=()=>{mockSeed=(Math.imul(mockSeed,1664525)+1013904223)>>>0;return mockSeed/4294967296};"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    page = browser.new_page(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script(INIT)
    page.goto((ROOT/"dist/index.html").as_uri())
    page.wait_for_function("() => globalThis.__T?.ZV()")
    assert page.evaluate("""() => {
      const {genRun,DUNGEONS}=__T,d=DUNGEONS[2],gen=(L,s=68412)=>genRun(d,L,s);
      const seq=['crypt-raise','crypt-ghosts','crypt-execution','crypt-brazier','crypt-throne'];
      const a=gen(1),high=gen(9);
      return JSON.stringify(a.map(r=>r.beat))===JSON.stringify(seq)
        &&JSON.stringify(a)===JSON.stringify(gen(1))
        &&JSON.stringify(a)!==JSON.stringify(gen(1,1111))
        &&a.every(r=>r.goal&&r.n)
        &&a[1].raidRocks===1&&high[1].raidRocks===2
        &&!a[3].ev&&high[3].ev==='chest'&&a[3].obj[0].k==='brazier'
        &&a[4].mobs.length===1&&a[4].mobs[0][0]==='lord';
    }""")

    def room(index, level=3):
        page.evaluate("""([i,L])=>{
          const X=__T,G=X.getG();G.tut=true;G.dun='crypt';
          X.start(L,{dun:'crypt',seed:68412});const S=X.getS();S.room=i;
          if(i)X.spawnRoom();testFrames(8);
        }""", [index,level])

    def tap(p):
        assert p
        page.touchscreen.tap(p["x"],p["y"])

    room(0)
    assert page.evaluate("""() => {
      const S=__T.getS(),e=S.enemies.find(e=>e.t==='necro');
      for(let i=0;i<190&&!e.cast?.kick;i++)testFrames(1);
      return e.cast?.k==='raise'&&e.cast.kick&&S.rooms.length===5;
    }""")
    page.screenshot(path=OUT/"01-Raise.png")
    page.keyboard.press("q")
    assert page.evaluate("() => __T.getS().kicks>0||__T.getS().heroes.some(h=>h.kickOrder?.t==='necro')")

    room(1)
    p = page.evaluate("""() => {
      const X=__T,S=X.getS();
      for(let i=0;i<160&&!S.zones.some(z=>z.raidRock);i++)testFrames(1);
      const z=S.zones.find(z=>z.raidRock&&!z.boom),h=S.heroes.find(h=>!h.dead&&!h.stun&&!h.fear);
      if(!z||!h||!S.enemies.some(e=>e.t==='ghost'))return null;
      h.x=z.x;h.y=z.y;h.mv=null;S.cmdCd=0;
      return X.toC(z.x,z.y);
    }""")
    tap(p)
    assert page.evaluate("() => __T.getS().heroes.some(h=>h.mv)&&__T.getS().cmdCd>0")

    room(2)
    assert page.evaluate("""() => {
      const S=__T.getS(),e=S.enemies.find(e=>e.t==='exec');
      for(let i=0;i<270&&!e.cast?.kick;i++)testFrames(1);
      return e.cast?.k==='exec'&&e.cast.tgt?.R!=='tank';
    }""")
    page.screenshot(path=OUT/"02-Execution.png")
    page.keyboard.press("q")
    assert page.evaluate("() => __T.getS().kicks>0||__T.getS().heroes.some(h=>h.kickOrder?.t==='exec')")

    room(3,4)
    p = page.evaluate("""() => {
      const X=__T,S=X.getS(),o=S.objs.find(o=>o.k==='brazier');
      if(S.ev?.k!=='chest'||!o)return null;
      const target=S.enemies.find(e=>e.t==='ghoul');
      target.x=o.x+40;target.y=o.y+30;target.hp=target.max;
      return X.toC(o.x,o.y-26);
    }""")
    tap(p)
    assert page.evaluate("""() => {
      const S=__T.getS(),g=S.enemies.find(e=>e.t==='ghoul');
      return g.hp<g.max&&g.stun>=1.8&&S.objs.find(o=>o.k==='brazier')?.used;
    }""")

    room(4)
    assert page.evaluate("""() => {
      const S=__T.getS(),e=S.enemies.find(e=>e.t==='lord');
      for(let i=0;i<190&&!S.zones.some(z=>z.spike);i++)testFrames(1);
      return e.d.boss&&S.room===4&&S.zones.some(z=>z.spike);
    }""")
    assert page.evaluate("""() => {
      const S=__T.getS(),e=S.enemies.find(e=>e.t==='lord');
      e.hp=e.max*.49;e.ab=null;e.cast=null;S.stop=0;S.slowT=0;
      testFrames(3);
      return e.ritual&&e.immune&&e.cast.k==='ritual'
        &&S.enemies.filter(p=>p.d.phyl&&!p.dead).length===3;
    }""")
    page.screenshot(path=OUT/"03-Phylacteries.png")
    for _ in range(3):
        p = page.evaluate("""() => {
          const X=__T,p=X.getS().enemies.find(e=>e.d.phyl&&!e.dead);
          return X.toC(p.x,p.y-30);
        }""")
        tap(p)
        assert page.evaluate("""() => {
          const X=__T,p=X.getS().enemies.find(e=>e.d.phyl&&!e.dead);
          if(!p.mark)return false;
          X.dealDmg(p,p.hp+1,null,{nocrit:true,quiet:true});return p.dead;
        }""")
    assert page.evaluate("""() => {
      const X=__T,S=X.getS(),e=S.enemies.find(e=>e.t==='lord');
      testFrames(12);
      if(e.ritual||e.immune||!S.log.some(m=>m.txt.includes('Ритуал зірвано')))return false;
      X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});testFrames(15);
      return e.dead&&S.result==='timed';
    }""")
    assert not errors,errors
    print("Crypt route: seeded progression, raise interrupt, rockfall touch, execution interrupt, brazier/chest, opening spikes and all three phylacteries passed.")
