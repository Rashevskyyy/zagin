"""Gameplay checks for the five Mines beats, not a substitute for a human blind run."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/".test/mines-route"
OUT.mkdir(parents=True,exist_ok=True)
INIT="""globalThis.__ZTEST=true;
 let next, now=0;
 window.requestAnimationFrame=f=>{next=f;return 1};
 window.testFrames=n=>{while(n--&&next){const f=next;next=null;now+=34;f(now)}};
 let seed=81284;
 Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    page=browser.new_page(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.add_init_script(INIT)
    page.goto((ROOT/"dist/index.html").as_uri())
    page.wait_for_function("() => __T.ZV()")
    route=page.evaluate("""() => {
      const X=__T,d=X.DUNGEONS[0],gen=(L,s,t=false)=>X.genRun(d,L,s,t);
      const a=gen(2,68412),b=gen(2,68412),c=gen(8,124525),t=gen(1,123,true);
      if(JSON.stringify(a)!==JSON.stringify(b))throw Error('seed drift');
      if(c[3].ev2==null||t[3].ev2||t.some(r=>r.mobs.some(m=>m[3])))throw Error('difficulty drift');
      if(X.genRun(X.DUNGEONS[2],3,68412).some(r=>!r.beat?.startsWith('crypt-')))throw Error('other dungeon was changed');
      return a.map(r=>r.beat);
    }""")
    assert route==["interrupt","flank","foreman","escape","boss"],route
    page.evaluate("""() => {
      const X=__T,G=X.getG();G.tut=true;G.dun='mines'; X.start(1,{dun:'mines',seed:68412});testFrames(8);
    }""")
    assert page.evaluate("""() => {
      const X=__T,S=X.getS(),c=S.enemies.find(e=>e.t==='caster');
      for(let i=0;i<125&&!c.cast?.kick;i++)testFrames(1);
      return c.cast?.n==='Тіньовий вибух';
    }""")
    page.screenshot(path=OUT/"01-Interrupt.png")
    page.keyboard.press("q")
    assert page.evaluate("""() => {
      const S=__T.getS();return S.kicks>0||S.heroes.some(h=>h.kickOrder)
    }""")
    assert page.evaluate("""() => {
      const X=__T,S=X.getS();S.room=1;X.spawnRoom();
      // A fast party can kill the entire first pack before the reinforcement warning.
      for(const e of S.enemies)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
      testFrames(3);
      return S.room===1&&S.phase==='fight'&&S.ev.warn&&!S.ev.done&&S.ev.side===S.rooms[1].flank;
    }""")
    page.screenshot(path=OUT/"02-Flank.png")
    assert page.evaluate("""() => {
      const S=__T.getS();testFrames(44);
      return S.ev.done&&S.room===1&&S.enemies.some(e=>!e.dead&&e.t==='stalker');
    }""")
    assert page.evaluate("""() => {
      const X=__T,S=X.getS();S.room=2;X.spawnRoom();
      const f=S.enemies.find(e=>e.d.fore);let slash=false,call=false;
      for(let i=0;i<300&&!call;i++){testFrames(1);slash ||= !!f.ab?.tel;call ||= f.cast?.k==='call'}
      return slash&&call;
    }""")
    page.screenshot(path=OUT/"03-Foreman.png")
    assert page.evaluate("""() => {
      const X=__T,S=X.getS();S.room=3;X.spawnRoom();
      // Use the live warning then see if a recognizable new hazard is actually active.
      for(let i=0;i<140&&!S.zones.some(z=>z.raidRock);i++)testFrames(1);
      return S.zones.some(z=>z.raidRock&&z.tel===2);
    }""")
    page.screenshot(path=OUT/"04-Rockfall.png")
    tgt=page.evaluate("""() => {
      const X=__T,S=X.getS(),z=S.zones.find(z=>z.raidRock&&!z.boom);
      const h=S.heroes.find(h=>!h.dead&&!h.stun&&!h.fear);
      h.x=z.x;h.y=z.y;h.mv=null;S.cmdCd=0;
      return X.toC(z.x,z.y);
    }""")
    page.touchscreen.tap(tgt["x"],tgt["y"])
    assert page.evaluate("""() => __T.getS().heroes.some(h=>h.mv)&&__T.getS().cmdCd>0""")
    assert page.evaluate("""() => {
      const X=__T,S=X.getS();S.room=S.rooms.length-1;X.spawnRoom();testFrames(20);
      return S.enemies.some(e=>e.d.boss&&e.v)&&S.roomIntro.boss;
    }""")
    page.screenshot(path=OUT/"05-Crystalhorn.png")
    assert not errors,errors
    print("Mines route: interrupts, delayed flanks, foreman attacks, rockfall touch, boss, seeded tiers and other dungeons passed.")
