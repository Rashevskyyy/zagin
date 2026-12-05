"""Playable campaign loop: goal, tactical decisions, time pause, and persistent reward."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/".test/campaign"
OUT.mkdir(parents=True,exist_ok=True)
INIT="""globalThis.__ZTEST=true;
 let next, now=0;
 window.requestAnimationFrame=f=>{next=f;return 1};
 window.testFrames=n=>{while(n--&&next){const f=next;next=null;now+=34;f(now)}};
 let seed=81284;
 Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for w,h,mobile in ((320,568,True),(390,844,True),(1366,768,False)):
        page=browser.new_page(viewport={"width":w,"height":h},device_scale_factor=1,has_touch=mobile)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.add_init_script(INIT)
        page.goto((ROOT/"dist/index.html").as_uri())
        page.wait_for_function("() => __T.ZV()")
        assert "0/3" in page.locator("#campGoal").inner_text()
        page.locator("#campGoal").click()
        assert page.locator("#journey").is_visible()
        assert page.locator(".journey-row").count()==3
        assert "Кришталеві копальні" in page.locator(".journey-row.current").inner_text()
        page.locator("#journey [data-back]").click()
        if w==390:
            page.evaluate("testFrames(4)")
            page.screenshot(path=OUT/"Journey-Camp.png")
        page.evaluate("""() => {
          const X=__T,G=X.getG();G.tut=true;G.dun='mines';G.minesJourney=1;
          X.start(3,{dun:'mines',seed:68412}); testFrames(3);
          const S=X.getS();for(const e of S.enemies)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
          testFrames(1);
        }""")
        assert page.locator("#draftOverlay").is_visible()
        assert page.locator(".boon").count()==3
        t=page.evaluate("__T.getS().t")
        page.evaluate("testFrames(160)")
        assert page.evaluate("__T.getS().t")==t
        if w==390:
            page.screenshot(path=OUT/"Journey-Choice.png")
        # A touchscreen and a desktop keyboard enter through the live UI.
        select=page.locator('[data-boon="reserve"]')
        if mobile: select.tap()
        else: page.keyboard.press("3")
        assert not page.locator("#draftOverlay").is_visible()
        assert page.evaluate("""() => {
          const S=__T.getS();return S.boons.join()==='reserve'&&S.heroes.every(h=>h.ult>.6);
        }""")
        page.evaluate("""() => {
          const X=__T,S=X.getS();S.room=2;X.spawnRoom();
          for(const e of S.enemies)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
          testFrames(1);
        }""")
        assert page.locator("#draftOverlay").is_visible()
        assert page.locator(".boon").count()==2
        page.locator('[data-boon="shell"]').click()
        page.evaluate("""() => {const X=__T,S=X.getS();S.room=S.rooms.length-1;X.spawnRoom();testFrames(1)}""")
        assert page.evaluate("__T.getS().heroes.every(h=>h.shield>=h.max*.26)")
        page.evaluate("""() => {
          const X=__T,S=X.getS(),boss=S.enemies.find(e=>e.d.boss);
          boss.parts.horn.broken=true; X.dealDmg(boss,boss.hp+1,null,{nocrit:true,quiet:true});
          testFrames(145);
        }""")
        assert page.locator("#res").is_visible()
        assert "Останній натиск" in page.locator("#rJourney").inner_text()
        assert page.evaluate("JSON.parse(localStorage.getItem('zagin-alpha-save')).minesJourney") == 2
        page.reload()
        assert "2/3" in page.locator("#campGoal").inner_text()
        assert page.evaluate("""() => {
          const X=__T,a={dun:'mines',L:5,broken:true,drafts:2,result:'timed'};
          return X.advanceJourney(2,a)===3&&
            X.advanceJourney(2,{...a,drafts:1})===2&&
            X.advanceJourney(2,{...a,result:'done'})===2&&
            X.advanceJourney(2,{...a,result:'fail'})===2&&
            X.advanceJourney(0,{...a,dun:'crypt'})===0&&
            X.perkOffer(2,2,0).length===2&&X.perkOffer(2,2,1).includes('climax')&&
            X.journeyRank(undefined,true)===1;
        }""")
        if w==390:
            # Exercise the remaining effects through live combat functions, not just offer text.
            for first,last in (("watch","echo"),("breath","climax")):
                page.evaluate("""() => {
                  const X=__T,G=X.getG();G.tut=true;G.dun='mines';G.minesJourney=2;
                  X.start(5,{dun:'mines',seed:68412});testFrames(3);
                  for(const e of X.getS().enemies)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
                  testFrames(1);
                }""")
                page.locator(f'[data-boon="{first}"]').tap()
                if first=="breath":
                    assert page.evaluate("""() => {
                      const X=__T,S=X.getS(),h=S.heroes[0];h.hp=.32*h.max;S.pt=-1;testFrames(1);
                      return h.hp/h.max>=.769&&S.room===1;
                    }""")
                else:
                    assert page.evaluate("""() => {
                      const X=__T,S=X.getS();S.room=1;X.spawnRoom();
                      const h=S.heroes[0], e=S.enemies[0];h.ult=0;h.kickCd=0;h.x=e.x;h.y=e.y+15;
                      e.cast={kick:true,dur:3,t:0,n:'Тест'};X.kick();return h.ult>=.22&&e.cast===null;
                    }""")
                page.evaluate("""() => {
                  const X=__T,S=X.getS();S.room=2;X.spawnRoom();
                  for(const e of S.enemies)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
                  testFrames(5);
                }""")
                page.locator(f'[data-boon="{last}"]').tap()
                if last=="echo":
                    assert page.evaluate("""() => {
                      const X=__T,S=X.getS();S.room=3;X.spawnRoom();
                      const h=S.heroes[0];h.bub=null;h.stun=0;h.ult=1;X.useUlt(0);
                      const refunded=h.ult;h.ult=1;X.useUlt(0);
                      return refunded===.22&&h.ult===0;
                    }""")
                else:
                    assert page.evaluate("""() => {
                      const X=__T,S=X.getS();S.room=3;X.spawnRoom();X.heroism();return S.hero===26&&S.heroLeft===0;
                    }""")
        assert not errors,errors
        page.close()
    print("Journey: camp, keyboard/touch decisions, clean timer freeze, effect, unlock, reload, legacy and cross-dungeon guards passed.")
