"""Crystalhorn: playable direct mobile commands, result feedback and recap."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / ".test/crystal-polish"
out.mkdir(parents=True,exist_ok=True)
init = """globalThis.__ZTEST=true; let cb,t=0;
window.requestAnimationFrame=f=>{cb=f;return 1};
window.frames=n=>{while(n--&&cb){const f=cb;cb=null;t+=34;f(t)}};
let rng=76123;Math.random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/2**32};
"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN') or None)
    for w,h in [(320,568),(390,844),(430,932)]:
        page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True)
        page.add_init_script(init)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto((root/'dist/index.html').as_uri())
        page.wait_for_function('()=>__T?.ZV()')
        def cue_tap():
            point=page.evaluate("""()=>{const X=__T,b=X.urgentRect();return X.toC(b.x+b.w*.56,b.y+b.h*.55)}""")
            page.touchscreen.tap(point['x'],point['y'])
        page.evaluate("""()=>{
          const X=__T;X.getG().tut=true;X.start(3,{dun:'mines',seed:714});
          const S=X.getS();S.room=S.rooms.length-1;X.spawnRoom();
          const boss=S.enemies.find(e=>e.t==='boss'),party=S.heroes;
          Object.assign(boss,{x:270,y:370,a:Math.PI/2,abil:90,cd:99});
          const positions=[[270,490],[92,550],[435,550],[105,680],[432,680]];
          party.forEach((hero,i)=>Object.assign(hero,{x:positions[i][0],y:positions[i][1],cd:99,skT:[99,99]}));
          X.visTick(.014);
          boss.ab={k:'cone',a:Math.PI/2,t:.12,tel:1.3,r:195,w:.6,pct:.75,tpct:.25,nm:'Удар рогом'};
          frames(1);
        }""")
        assert page.evaluate("()=>__T.crystalUrgency().cue==='horn'")
        if w==390: page.screenshot(path=out/'Horn-tell.png')
        cue_tap()
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS(),c=X.hornCue(),tank=S.heroes.find(h=>h.R==='tank');
          return S.commandCue?.id==='horn'&&tank.mv&&!X.hornContains(tank.mv,c.source,c.source.ab,tank.r)
        }""")
        assert page.evaluate("""()=>{
          const S=__T.getS();for(let i=0;i<70&&!S.crystalOutcome;i++)frames(1);
          const b=S.enemies.find(e=>e.t==='boss'),c=S.crystalOutcome;
          return c?.key==='horn'&&c.good&&S.crystalReport.horn.ok===1&&b.v.one==='attack'
        }""")
        if w==390: page.screenshot(path=out/'Horn-success.png')
        assert page.evaluate("""()=>{
          const S=__T.getS(),b=S.enemies.find(e=>e.t==='boss');
          S.cmdCd=0;b.cast={k:'shout',n:'Кришталевий рев',t:.2,dur:3,kick:true};
          for(const hero of S.heroes){hero.x=b.x+20;hero.y=b.y+84;hero.kickCd=0;hero.stun=0}
          frames(1);return __T.crystalUrgency()?.cue==='interrupt'
        }""")
        cue_tap()
        assert page.evaluate("()=>__T.getS().crystalReport.interrupt?.ok===1")
        assert page.evaluate("""()=>{
          const S=__T.getS();S.cmdCd=0;S.stop=0;S.soaks.push({x:270,y:515,r:78,t:0,tel:2.9});
          frames(1);return __T.crystalUrgency()?.cue==='stack'
        }""")
        if w==390: page.screenshot(path=out/'Stack-tell.png')
        cue_tap()
        assert page.evaluate("""()=>{
          const S=__T.getS();
          for(let i=0;i<170&&!S.crystalReport.stack;i++)frames(1);
          return S.crystalReport.stack?.ok===1
        }""")
        page.evaluate("""()=>{
          const X=__T,S=X.getS(),e=S.enemies.find(e=>e.t==='boss');
          e.cd=99;e.abil=99;S.stop=0;S.marks=[{h:S.heroes[0],t:.25,tel:2.4}];S.cmdCd=0;
          frames(1);
        }""")
        cue_tap()
        assert page.evaluate("""()=>{
          const S=__T.getS();for(let i=0;i<150&&!S.crystalReport.spread;i++)frames(1);
          return S.crystalReport.spread?.ok===1
        }""")
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS(),e=S.enemies.find(e=>e.t==='boss');
          // Keep the party alive so the losing mechanic and winning encounter can be checked together.
          for(const hero of S.heroes)hero.inv=1;
          S.soaks.push({x:250,y:720,r:40,t:.94,tel:1});frames(4);
          return S.crystalReport.stack?.miss===1&&S.crystalOutcome?.good===false
        }""")
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS(),e=S.enemies.find(e=>e.t==='boss');
          X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
          for(let i=0;i<190&&X.getS();i++)frames(1);
          return !X.getS()
        }""")
        page.locator('#tbLog').tap()
        assert page.locator('#rCrystal').is_visible()
        assert page.locator('#rCrystal span').all_inner_texts()==['1/1 успішно','1/1 успішно','1/2 успішно','1/1 успішно']
        assert 'щонайменше трьох' in page.locator('#rCrystal').inner_text()
        if w==390: page.screenshot(path=out/'Tactical-recap.png')
        assert not errors,errors
        page.close()
    print('Crystalhorn four interactive mechanics and final tactical recap verified at 320/390/430.')
