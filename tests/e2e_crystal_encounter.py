"""Visual-state test for Crystalhorn cues and phase change; battle rules remain unchanged."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/".test/crystal-encounter"
OUT.mkdir(parents=True,exist_ok=True)

def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
        page=browser.new_page(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True,is_mobile=True)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.add_init_script("globalThis.__ZTEST=true")
        page.goto((ROOT/"dist/index.html").as_uri())
        page.wait_for_function("() => __T.ZV()")
        page.evaluate("""() => {
          const G=__T.getG();G.tut=true;G.dun='mines';
          __T.start(3,{dun:'mines',seed:68412});
          const S=__T.getS();S.room=S.rooms.length-1;__T.spawnRoom();
          const boss=S.enemies.find(e=>e.d.boss);
          boss.d={...boss.d,abil:['marks']}; boss.abil=.25;
        }""")
        page.wait_for_function("() => __T.crystalUrgency()?.cue==='spread'")
        page.screenshot(path=OUT/"Crystalhorn-Spread.png")
        result=page.evaluate("""() => {
          const S=__T.getS(),e=S.enemies.find(e=>e.d.boss);
          const damage=__T.dealDmg(e,e.max*.51,null,{nocrit:true,quiet:true});
          const event=S.crystalBeat;
          __T.dealDmg(e,2,null,{nocrit:true,quiet:true});
          S.marks=[];S.soaks=[];e.cast=null;
          const state={awake:e.crystalAwake, phase:event?.phase, same:event===S.crystalBeat,
                hp:e.hp, damage};
          return state;
        }""")
        assert result["awake"] and result["phase"] and result["same"] and result["hp"]>0, result
        page.screenshot(path=OUT/"Crystalhorn-Phase.png")
        page.evaluate("""() => {
          const S=__T.getS(),boss=S.enemies.find(e=>e.d.boss);
          boss.d={...boss.d,abil:['soak']};boss.last='cone';boss.abil=.25;
        }""")
        page.wait_for_function("() => __T.crystalUrgency()?.cue==='stack'")
        page.screenshot(path=OUT/"Crystalhorn-Stack.png")
        assert page.evaluate("""() => {
          const S=__T.getS(),e=S.enemies.find(e=>e.d.boss);
          e.cast={kick:true,dur:3,t:2,n:'Кришталевий рев'};
          return __T.crystalUrgency()?.cue==='interrupt';
        }""")
        assert page.evaluate("""() => {
          const S=__T.getS(), e=S.enemies.find(e=>e.d.boss);
          __T.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
          return e.dead && S.crystalBeat?.victory && !S.marks.length && !S.soaks.length;
        }""")
        page.screenshot(path=OUT/"Crystalhorn-Victory.png")
        assert not errors, errors
        print("Crystalhorn: distinct cues, urgency ordering, threshold triggers once, and no browser errors.")
        browser.close()

if __name__=="__main__":
    main()
