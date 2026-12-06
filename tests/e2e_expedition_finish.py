"""Combat calls and signatures resolve through the real game, and the recap offers a usable next action."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / ".test/expedition-finish"
out.mkdir(parents=True, exist_ok=True)
init = """globalThis.__ZTEST=true;
 let next, now=0;
 window.requestAnimationFrame=f=>{next=f;return 1};
 window.frames=n=>{while(n--&&next){const f=next;next=null;now+=33;f(now)}};
 let seed=8735;
 Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for w,h,mobile in ((320,568,True),(390,844,True),(1440,900,False)):
        page=browser.new_page(viewport={"width":w,"height":h},has_touch=mobile)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.add_init_script(init)
        page.goto((root/"dist/index.html").as_uri())
        page.wait_for_function("() => __T.ZV()")
        point = page.evaluate("""() => {
          const X=__T,G=X.getG();G.tut=true;X.start(1,{dun:'mines',seed:714});
          const S=X.getS(),a=S.enemies[0],b=S.enemies[1],tank=S.heroes.find(h=>h.R==='tank');
          S.t=11;
          tank.x=a.x;tank.y=a.y+55;
          a.cast={k:'big',n:'Тіньовий вибух',kick:true,dur:2.1,t:1};
          S.soaks.push({x:b.x,y:b.y+170,r:78,t:0,tel:3});
          frames(1);
          const q=X.cueTapPoint();return X.toC(q.x,q.y);
        }""")
        assert page.evaluate("() => __T.combatUrgency().cue")=="interrupt"
        if w==390:
            page.screenshot(path=out/"Zagin-Cue.png")
        if mobile:
            page.touchscreen.tap(point["x"],point["y"])
        else:
            page.mouse.click(point["x"],point["y"])
        assert page.evaluate("() => __T.getS().kicks") == 1
        assert page.evaluate("() => __T.combatUrgency().cue")=="stack"
        point=page.evaluate("() => {const q=__T.cueTapPoint();return __T.toC(q.x,q.y)}")
        if mobile:
            page.touchscreen.tap(point["x"],point["y"])
        else:
            page.keyboard.press("x")
        assert page.evaluate("() => __T.getS().heroes.every(h=>h.mv)")
        page.evaluate("""() => {
          const S=__T.getS(),h=S.heroes[0];S.soaks=[];S.cmdCd=0;
          S.zones=[{x:h.x,y:h.y,r:46,raidRock:true,dodge:true,t:0,tel:1.9}];
          h.mv=null;frames(1);
        }""")
        assert page.evaluate("() => __T.combatUrgency().action") == "scatter"
        point=page.evaluate("() => {const q=__T.cueTapPoint();return __T.toC(q.x,q.y)}")
        if mobile:
            page.touchscreen.tap(point["x"],point["y"])
        else:
            page.keyboard.press("r")
        assert page.evaluate("() => !!__T.getS().heroes[0].mv")

        # Each style uses its own pixel signature; actual impact emits Meteor, not the cast.
        if w!=320:
            counts=page.evaluate("""() => {
              const X=__T,G=X.getG();
              const specs=[['tank.def','rampart'],['tank.fury','rifts'],['heal.light','chimes'],
                 ['heal.smite','sun'],['rogue.poison','blades'],['rogue.blades','seal'],
                 ['hunt.marks','arrows'],['hunt.beast','tracks'],['mage.fire','meteor'],
                 ['mage.frost','frost'],['seer.stone','monolith'],['seer.spring','rain']];
              return specs.map(([spec,label])=>{
                const role=spec.split('.')[0];
                G.spec={tank:'tank.def',heal:'heal.light',rogue:'rogue.poison',hunt:'hunt.marks',mage:'mage.fire',seer:'seer.stone',[role]:spec};
                G.party=role==='seer'?['tank','heal','rogue','hunt','seer']:['tank','heal','rogue','hunt','mage'];
                X.start(1,{dun:'mines',seed:714});
                const S=X.getS(),index=S.heroes.findIndex(o=>o.role===role),h=S.heroes[index];
                h.ult=1;h.tgt=S.enemies[0];h.fear=1;X.useUlt(index);
                if(h.ult!==1)return [label,0,0];
                h.fear=0;X.useUlt(index);
                if(label==='meteor')frames(31);
                const fx=S.vx.find(f=>f.k==='ultimate'&&f.stamp===label);
                if(!fx)return [label,0,0];
                const c=document.createElement('canvas'),g=c.getContext('2d');c.width=540;c.height=1000;
                fx.t=fx.l*.29;X.crystalFX(g,[fx],[],X.footY);
                const data=g.getImageData(0,0,c.width,c.height).data;
                let hard=0,soft=0;
                for(let j=3;j<data.length;j+=4){if(data[j]===255)hard++;else if(data[j])soft++}
                return [label,hard,soft];
              });
            }""")
            assert len(counts)==12 and all(hard>50 and soft==0 for _,hard,soft in counts),counts

        # First clear highlights the practical reward instead of forcing a second run.
        page.evaluate("""() => {
          const X=__T,G=X.getG();G.tut=true;G.best.mines=null;G.minesJourney=0;G.maxLvl=1;
          X.start(1,{dun:'mines',seed:714});
          const S=X.getS();S.room=S.rooms.length-1;X.spawnRoom();S.t=90;
          for(const e of S.enemies)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
          frames(80);
        }""")
        sheet=page.locator("#res")
        assert sheet.is_visible() and "Кристалоріг повалений" in page.locator("#rT").inner_text()
        assert "Перший ліхтар" in page.locator("#rJourney").inner_text()
        assert page.locator("#talUnlock").get_attribute("data-primary")=="true"
        assert not page.locator("#rDetail").evaluate("(e)=>e.open")
        assert page.locator("#res").evaluate("(e)=>e.scrollHeight<=e.clientHeight+1")
        if w==390:
            page.screenshot(path=out/"Zagin-Recap.png")
        page.locator("#tbLoot").click()
        assert page.locator("#pLoot").is_visible() and page.locator("#rLoot .gear-card").count()>0
        page.locator("#rLoot .gear-card").first.click()
        assert page.locator("#peekBody .item").is_visible()
        page.locator("#peekClose").click()
        page.locator("#tbLog").click()
        page.locator("#rDetail summary").click()
        assert page.locator("#rHook").is_visible()
        assert page.locator("#pLog").is_visible() and not page.locator("#pLoot").is_visible()
        page.locator("#tbSummary").click()
        page.locator("#talUnlock").click()
        assert page.locator("#heroes").is_visible()
        assert page.locator("#party [data-h=tank] .tf").is_visible()

        # Late finish and failure have different outcomes; same-route retry works after loss.
        for res, t, label, headline in (
            ("done",180,"Після ліміту","Кристалоріг повалений"),
            ("fail",47,"Поразка","Загін відступив"),
        ):
            page.evaluate("""([result,t]) => {
              const X=__T;X.start(2,{dun:'mines',seed:926});
              const S=X.getS();S.room=result==='fail'?1:4;X.spawnRoom();
              S.t=t;S.result=result;S.over=.04;frames(3);
            }""",[res,t])
            assert page.locator("#rT").inner_text()==headline
            assert page.locator("#rBadge").inner_text()==label
            assert page.locator("#revBtn").get_attribute("data-primary")=="true"
        page.locator("#revBtn").click()
        assert page.evaluate("()=>__T.getS().seed===926&&__T.getS().L===2&&__T.getS().room===0")
        assert not errors,errors
        page.close()
    print("Expedition passed: direct danger controls, 12 crisp ultimate silhouettes, first clear, overtime, loss and replay.")
