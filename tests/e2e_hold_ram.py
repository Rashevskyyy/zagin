"""Crystalhorn ram has two answers, both taps: the ram's sector dodges it, the tank's card (Shield
Wall) holds it. The panel above the cards only informs and ignores taps. A held ram stuns the boss,
opens a damage window and boosts ultimates."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/".test/hold-ram"
OUT.mkdir(parents=True,exist_ok=True)

def tap_rect(page,expr):
    c=page.evaluate(f"() => {{const r={expr};return __T.toScreen(r.x+r.w/2,r.y+r.h/2)}}")
    page.touchscreen.tap(c["x"],c["y"])

def tap_sector(page):
    c=page.evaluate("""() => {const h=__T.hornCue(),e=h.source,a=e.ab.a,d=e.ab.r*.62;
      return __T.toScreen(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d)}""")
    page.touchscreen.tap(c["x"],c["y"])

def ram(page):
    page.evaluate("""() => {
      const G=__T.getG();G.tut=true;G.dun='mines';__T.start(4,{dun:'mines',seed:68412});
      const S=__T.getS();S.room=S.rooms.length-1;__T.spawnRoom();
      const boss=S.enemies.find(e=>e.d.boss);boss.d={...boss.d,abil:['cone']};boss.last='marks';boss.abil=.2;
      S.heroes.find(h=>h.R==='tank').ult=1;
    }""")
    page.wait_for_function("() => __T.hornCue()",timeout=20000)

def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
        page=browser.new_page(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True,is_mobile=True)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.add_init_script("globalThis.__ZTEST=true")
        page.goto((ROOT/"dist/index.html").as_uri())
        page.wait_for_function("() => __T.ZV()")

        ram(page)
        option=page.evaluate("() => {const o=__T.holdOption(__T.hornCue());return o&&{ult:o.h.ultId,on:o.on}}")
        assert option=={"ult":"wall","on":False}, option
        page.screenshot(path=OUT/"Ram-Choice.png")
        hp=page.evaluate("() => __T.getS().heroes.filter(h=>h.R!=='tank').map(h=>h.hp)")
        tap_rect(page,"__T.urgentRect(true)")
        page.wait_for_timeout(120)
        idle=page.evaluate("() => {const S=__T.getS();return {wall:S.wall>0,moving:S.heroes.some(h=>h.mv)}}")
        assert idle=={"wall":False,"moving":False}, f"the panel is information only: {idle}"
        tap_rect(page,"__T.cardRect(__T.getS().heroes.findIndex(h=>h.R==='tank'))")
        assert page.evaluate("() => __T.getS().wall>0"), "hold should raise Shield Wall"
        page.wait_for_function("() => __T.getS().ramWindow",timeout=8000)
        state=page.evaluate("""() => {const S=__T.getS(),e=S.enemies.find(e=>e.d.boss);
          return {stun:e.stun>0,vuln:e.vuln>0,ok:S.crystalReport.horn.ok,others:S.heroes.filter(h=>h.R!=='tank').map(h=>h.hp)}}""")
        assert state["stun"] and state["vuln"] and state["ok"]==1, state
        assert all(b>=a-1 for a,b in zip(hp,state["others"])), "nobody but the tank is hit by a held ram"
        page.screenshot(path=OUT/"Ram-Window.png")
        bonus=page.evaluate("""() => {const S=__T.getS(),e=S.enemies.find(e=>e.d.boss),m=S.heroes.find(h=>h.role==='mage');
          const a=__T.dealDmg(e,100,m,{tag:'Метеор',nocrit:true,quiet:true});const b=__T.dealDmg(e,100,m,{tag:'Удар',nocrit:true,quiet:true});
          return a/b}""")
        assert abs(bonus-1.6)<.02, bonus

        ram(page)
        tap_sector(page)
        page.wait_for_function("() => !__T.hornCue()",timeout=8000)
        dodge=page.evaluate("() => {const S=__T.getS();return {window:!!S.ramWindow,wall:S.wall>0}}")
        assert dodge=={"window":False,"wall":False}, dodge
        assert not errors, errors
        print("Crystalhorn ram: tank card holds and opens the window, ultimates x1.6, a tap on the sector dodges, the panel ignores taps.")
        browser.close()

if __name__=="__main__":
    main()
