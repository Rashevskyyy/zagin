"""Temple and Crypt finale: mobile choices, stable focus, and tactical results."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'.test/finales-next'
OUT.mkdir(parents=True,exist_ok=True)
INIT="""globalThis.__ZTEST=true;let next,t=0;
window.requestAnimationFrame=f=>{next=f;return 1};
window.frames=n=>{while(n--&&next){const f=next;next=null;t+=34;f(t)}};
let rng=41371;Math.random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/2**32};
"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN') or None)
    for width,height in [(320,568),(390,844),(430,932)]:
        page=browser.new_page(viewport={'width':width,'height':height},has_touch=True,is_mobile=True,device_scale_factor=2)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.add_init_script(INIT)
        page.goto((ROOT/"dist/index.html").as_uri())
        page.wait_for_function('()=>__T?.ZV()')
        def cue():
            p=page.evaluate("""()=>{const X=__T,b=X.urgentRect();return X.toC(b.x+b.w/2,b.y+b.h/2)}""")
            page.touchscreen.tap(p['x'],p['y'])
        def start(dungeon):
            page.evaluate("""d=>{
              const X=__T;X.getG().tut=true;X.start(3,{dun:d,seed:68412});
              const S=X.getS();S.room=S.rooms.length-1;X.spawnRoom();
              const boss=S.enemies.find(e=>e.d.boss);
              Object.assign(boss,{x:260,y:310,abil:119,cd:119,d:{...boss.d,ritual:0,split:null}});
              for(let i=0;i<S.heroes.length;i++){
                const hero=S.heroes[i];Object.assign(hero,{x:[126,157,184,420,453][i],y:501+i*32,cd:99,skT:[99,99],hold:0,mv:null});
              }
              frames(2);
            }""",dungeon)
        start('temple')
        page.evaluate("""()=>{const X=__T,S=X.getS();X.startWave(S.enemies[0]);frames(2)}""")
        assert page.evaluate("()=>__T.combatUrgency()?.action==='dodge'")
        if width==390: page.screenshot(path=OUT/'Tide-command.png')
        cue()
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS(),w=S.wave;
          return w.told&&S.heroes.filter(h=>!h.dead&&X.withinTide(h,w)).every(h=>h.mv&&!X.withinTide({...h,...h.mv},w))&&
            S.heroes.filter(h=>!h.dead&&!X.withinTide(h,w)).every(h=>!h.mv)
        }""")
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS();for(let i=0;i<190&&!S.crystalReport?.tide;i++)frames(1);
          return S.crystalReport.tide?.ok===1
        }""")
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS();X.trapBubble(1,S.enemies[0]);frames(1);
          return X.combatUrgency()?.cue==='bubble'
        }""")
        cue();cue()
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS(),b=X.combatUrgency()?.actor;
          if(!b?.mark)return false;X.dealDmg(b,b.hp+1,null,{nocrit:true});
          return !b.h&&S.crystalReport.bubble.ok===1;
        }""")
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS();X.trapBubble(1,S.enemies[0]);
          const b=S.enemies.find(e=>e.d.bubble&&!e.dead);b.life=b.dur-.05;b.h.inv=2;frames(10);
          return S.crystalReport.bubble.miss===1;
        }""")
        def finish():
            assert page.evaluate("""()=>{
              const X=__T,S=X.getS();const boss=S.enemies.find(e=>e.d.boss);boss.immune=false;
              for(const e of S.enemies)if(!e.dead)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
              for(let i=0;i<220&&X.getS();i++)frames(1);
              return !X.getS();
            }""")
            page.locator('#tbLog').tap()
        finish()
        assert 'Тактика Наги-королеви' in page.locator('#rCrystal').inner_text()
        assert '1/2 успішно' in page.locator('#rCrystal').inner_text()
        start('crypt')
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS();X.startRitual(S.enemies[0]);frames(1);return X.combatUrgency()?.cue==='phyl';
        }""")
        if width==390: page.screenshot(path=OUT/'Ritual-command.png')
        cue();cue()
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS(),c=X.combatUrgency();
          return c.cue==='phyl'&&c.actor.mark&&S.enemies.filter(e=>e.d.phyl&&!e.dead&&e.mark).length===1
        }""")
        for i in range(3):
            cue()
            assert page.evaluate("""()=>{
              const X=__T,S=X.getS(),c=X.combatUrgency();
              if(c.cue!=='phyl'||!c.actor.mark)return false;
              X.dealDmg(c.actor,c.actor.hp+1,null,{nocrit:true});frames(3);return true;
            }""")
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS(),e=S.enemies[0];
          return S.crystalReport.ritual?.ok===1&&!e.immune&&e.ritVulnUntil>S.t
        }""")
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS(),e=S.enemies[0];
          X.startSpikes(e);S.stop=0;S.cmdCd=0;frames(1);
          return X.combatUrgency()?.action==='scatter'
        }""")
        cue()
        assert page.evaluate("""()=>{
          const X=__T,S=X.getS();
          for(let i=0;i<180&&!S.crystalReport.spikes;i++)frames(1);
          return S.crystalReport.spikes?.ok===1
        }""")
        finish()
        assert 'Тактика Кістяного Владики' in page.locator('#rCrystal').inner_text()
        assert page.locator('#rCrystal span').all_inner_texts()==['1/1 успішно']*2
        if width==390: page.screenshot(path=OUT/'Crypt-recap.png')
        assert not errors,errors
        page.close()
    print('Temple: safe heroes stay put; bubbles record success and failure. Crypt: target remains during ritual, vulnerability and spike results reach the recap.')
