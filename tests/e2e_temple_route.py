"""Verify the deterministic Temple route through the bundled mobile game."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".test/temple-route"
OUT.mkdir(parents=True, exist_ok=True)
INIT = """globalThis.__ZTEST=true;
let next,now=0;
window.requestAnimationFrame=f=>{next=f;return 1};
window.testFrames=n=>{while(n--&&next){const f=next;next=null;now+=34;f(now)}};
let mockSeed=83242;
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
      const {genRun,DUNGEONS}=__T,d=DUNGEONS[1],gen=(L,s=68412)=>genRun(d,L,s);
      const seq=['temple-song','temple-net','temple-mend','temple-shell','temple-throne'];
      const a=gen(1), high=gen(9), crypt=genRun(DUNGEONS[2],3,68412);
      return JSON.stringify(a.map(r=>r.beat))===JSON.stringify(seq)
        &&JSON.stringify(a)===JSON.stringify(gen(1))
        &&JSON.stringify(a)!==JSON.stringify(gen(1,1111))
        &&a.every(r=>r.goal&&r.n)
        &&a[1].wave.length===2&&high[1].wave.length===3&&a[1].scriptedAmbush
        &&!a[3].ev&&high[3].ev==='runner'
        &&a[4].mobs.length===1&&a[4].mobs[0][0]==='naga'
        &&crypt.length===5&&crypt.every(r=>r.beat?.startsWith('crypt-'));
    }""")

    def room(index, level=3):
        page.evaluate("""([i,L])=>{
          const X=__T,G=X.getG();G.tut=true;G.dun='temple';
          X.start(L,{dun:'temple',seed:68412});const S=X.getS();S.room=i;
          if(i)X.spawnRoom();testFrames(8);
        }""", [index,level])

    room(0)
    assert page.evaluate("""() => {
      const S=__T.getS(),e=S.enemies.find(e=>e.t==='siren');
      for(let i=0;i<190&&!e.cast?.kick;i++)testFrames(1);
      return e.cast?.k==='song'&&e.cast.kick&&S.rooms.length===5;
    }""")
    page.screenshot(path=OUT/"01-Siren.png")
    page.keyboard.press("q")
    assert page.evaluate("""() => {
      const S=__T.getS();
      for(let i=0;i<60&&!S.kicks;i++)testFrames(1);
      // A kick is shown by its hit effect alone, without a caption.
      return S.kicks===1&&S.templeHits.some(h=>h.kind==='kick')&&!S.templeNotice?.text?.includes('ПЕРЕРВАНО');
    }""")

    room(1)
    assert page.evaluate("""() => {
      const X=__T,S=X.getS(),r=S.rooms[1];
      for(const e of S.enemies)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
      testFrames(3);
      if(S.phase!=='fight'||!S.ev.warn||S.ev.side!==r.flank)return false;
      for(let i=0;i<110&&!S.ev.done;i++)testFrames(1);
      return S.room===1&&S.ev.done&&S.enemies.some(e=>!e.dead&&e.t==='netter');
    }""")

    room(2)
    p = page.evaluate("""() => {
      const X=__T,S=X.getS(),e=S.enemies.find(e=>e.t==='priest');e.hp=e.max=20000;
      for(let i=0;i<280&&!S.enemies.some(e=>e.d.bubble&&!e.dead);i++)testFrames(1);
      const b=S.enemies.find(e=>e.d.bubble&&!e.dead);
      if(!b||!b.h.bub)return null;
      const h=b.h,fy=X.footY(h),top=h.v?.top;
      return X.toC(b.x, top ? fy-top*.5-14 : b.y-26);
    }""")
    assert p
    page.screenshot(path=OUT/"02-Bubble.png")
    page.touchscreen.tap(p["x"],p["y"])
    assert page.evaluate("() => __T.getS().enemies.some(e=>!e.dead&&e.d.bubble&&e.mark)")
    page.touchscreen.tap(p["x"],p["y"])
    assert page.evaluate("() => __T.combatUrgency()?.cue==='bubble'")
    page.keyboard.press("f")
    assert page.evaluate("""() => {
      const X=__T,S=X.getS(),b=S.enemies.find(e=>e.d.bubble&&!e.dead);
      if(!b?.mark)return false;
      const h=b.h,before=S.mechOk;X.dealDmg(b,b.hp+1,null,{nocrit:true});
      return !h.bub&&b.dead&&S.mechOk===before+1&&S.templeHits.some(v=>v.kind==='break')
        &&S.templeNotice.text==='БУЛЬБАШКУ РОЗБИТО';
    }""")

    room(3,4)
    assert page.evaluate("""() => {
      const S=__T.getS(),t=S.enemies.find(e=>e.t==='turtle'),s=S.enemies.find(e=>e.t==='siren');
      t.hp=t.max=20000;s.castCd=25;
      for(let i=0;i<240&&!t.cast?.kick;i++)testFrames(1);
      return t.cast?.k==='shell'&&S.enemies.some(e=>e.runner)&&S.ev.done;
    }""")

    room(4)
    p = page.evaluate("""() => {
      const X=__T,S=X.getS(),e=S.enemies.find(e=>e.t==='naga');
      // The room opens with a deliberately telegraphed tide, independently of
      // the randomized abilities used later in the fight.
      for(let i=0;i<190&&!S.wave;i++)testFrames(1);
      if(!S.wave||S.room!==4||!e.d.boss)return null;
      const mid=(S.wave.x0+S.wave.x1)/2;
      return S.wave.ax==='y'?X.toC(X.BF.x+X.BF.w/2,mid):X.toC(mid,X.BF.y+144);
    }""")
    assert p
    page.screenshot(path=OUT/"03-Tide.png")
    page.touchscreen.tap(p["x"],p["y"])
    assert page.evaluate("() => __T.getS().wave.told&&__T.getS().heroes.some(h=>h.mv)")
    assert page.evaluate("""() => {
      const X=__T,S=X.getS(),w=S.wave;
      // Confirm the two outcomes independently of pathing and damage from the boss.
      for(const h of S.heroes){const v=w.side<0?w.x1+110:w.x0-110;if(w.ax==='y')h.y=v;else h.x=v;h.stun=8;}
      for(let i=0;i<180&&!w.hit;i++)testFrames(1);
      return w.hit&&S.templeNotice.good&&S.templeNotice.text==='ВІД ПРИПЛИВУ УХИЛИЛИСЬ';
    }""")
    room(4)
    assert page.evaluate("""() => {
      const X=__T,S=X.getS(),boss=S.enemies.find(e=>e.t==='naga');
      for(let i=0;i<190&&!S.wave;i++)testFrames(1);
      const w=S.wave;if(!w||!boss)return false;
      boss.abil=99;
      for(const h of S.heroes){h.x=(w.x0+w.x1)/2;h.stun=8;}
      for(let i=0;i<180&&!w.hit;i++)testFrames(1);
      return w.hit&&S.templeNotice.good===false&&S.templeNotice.text.startsWith('ПРИПЛИВ ЗАЧЕПИВ');
    }""")
    assert not errors,errors
    print("Temple route: seeded five-room progression, song interrupt, delayed net flank, touch bubble target, shell/runner, touch tide and Naga finale passed.")
