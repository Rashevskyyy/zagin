"""Regression coverage for the camp, keyboard tutorial, touch input, and scoring."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".test/review-after"
OUT.mkdir(parents=True, exist_ok=True)

def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
        errors = []
        for width, height in ((320, 568), (390, 844), (1366, 768), (1920, 1080)):
            p = browser.new_page(viewport={"width": width, "height": height}, has_touch=width < 500)
            p.on("pageerror", lambda exc: errors.append(str(exc)))
            p.add_init_script("globalThis.__ZTEST = true")
            p.goto((ROOT / "dist/index.html").as_uri())
            locations = p.eval_on_selector_all(".spot", """els=>els.map(e=>{
              const r=e.getBoundingClientRect();
              return [e.textContent, r.top>=0&&r.bottom<=innerHeight&&
                document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.spot')===e];
            })""")
            assert len(locations) == 6 and all(ok for _, ok in locations), (width, height, locations)
            p.locator('.spot[data-p="heroes"]').click()
            assert p.locator("#heroes").evaluate("e => e.classList.contains('on')")
            p.close()

        p = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
        p.on("pageerror", lambda exc: errors.append(str(exc)))
        p.add_init_script("""
          globalThis.__ZTEST=true;
          let next, now=0;
          window.requestAnimationFrame = f => { next=f; return 1; };
          window.testFrames = n => { while(n--&&next){const f=next;next=null;now+=34;f(now);} };
          let seed=81284;
          Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
        """)
        p.goto((ROOT / "dist/index.html").as_uri())
        assert p.evaluate("""() => {
          const X=__T, run={t:77,pen:5,limit:95}, c=X.runClock(run);
          return c.elapsed===82 && c.limit===100 && !X.fastFinish(run)
            && X.fastFinish({t:75,pen:5,limit:95});
        }""")
        p.locator("#goQuick").click()
        p.evaluate("testFrames(20)")
        assert p.evaluate("__T.getS().tut.step.id") == "intro"
        p.keyboard.press("Enter")
        p.evaluate("""() => {for(let i=0;i<1000&&!__T.getS().tut.step;i++)testFrames(1)}""")
        assert p.evaluate("__T.getS().tut.step.id") == "kick"
        p.keyboard.press("q")
        assert p.evaluate("!__T.getS().tut.step && !__T.getS().paused")
        assert p.evaluate("__T.getS().kicks>0 || __T.getS().heroes.some(h=>h.kickOrder)")
        p.keyboard.press("Escape")
        before = p.evaluate("__T.getS().t")
        p.keyboard.press("e")
        p.evaluate("testFrames(30)")
        assert p.evaluate("__T.getS().t") == before
        assert p.evaluate("__T.getS().heroLeft") == 1
        p.keyboard.press("Escape")

        # An interrupted press must not become a tap.
        assert p.evaluate("""() => {
          const S=__T.getS(), n=S.taps.length, c=document.getElementById('game'),pt=__T.toC(270,400);
          c.dispatchEvent(new PointerEvent('pointerdown',{clientX:pt.x,clientY:pt.y,pointerId:42}));
          c.dispatchEvent(new PointerEvent('pointercancel',{clientX:pt.x,clientY:pt.y,pointerId:42}));
          return S.taps.length===n;
        }""")
        played=p.evaluate("""() => {
          const seen=new Set(), rooms=new Set();
          const canvas=document.getElementById('game');
          const send=(type,x,y)=>{const p=__T.toC(x,y);canvas.dispatchEvent(new PointerEvent(type,{clientX:p.x,clientY:p.y,pointerId:4}));};
          const tap=(x,y)=>{send('pointerdown',x,y);send('pointerup',x,y);};
          for(let n=0;n<40&&!document.getElementById('res').classList.contains('on');n++){
            for(let f=0;f<210&&!document.getElementById('res').classList.contains('on');f++){
              testFrames(1);
              const S=__T.getS();if(!S)break;
              rooms.add(S.room);
              const st=S.tut?.step;
              if(!st)continue;
              seen.add(st.id);
              if(st.act==='any')tap(270,390);
              if(st.act==='drag'){
                tap(st.spot.x,st.spot.y);
                if(!S.tut.step || S.tut.step.id!=='drag')throw Error('Drag advanced on tap');
                send('pointerdown',st.spot.x,st.spot.y);send('pointerup',st.dest.x,st.dest.y);
              }
              if(st.act==='kick')tap(st.target.x,__T.bodyY(st.target));
              if(st.act==='card'){const C=__T.CARD;tap(C.x0+st.card*(C.w+C.gap)+C.w/2,C.y+70);}
              if(st.act==='hero'){const b=__T.HB();tap(b.x+b.w/2,b.y+b.h/2);}
              if(st.act==='mark'){const m=S.marks.find(m=>!m.h.dead);if(m)tap(m.h.x,m.h.y);}
              if(st.act==='soak'){const x=S.soaks[0];if(x)tap(x.x,x.y);}
            }
          }
          return {seen:[...seen],rooms:[...rooms],result:document.getElementById('rT').textContent,
                  completed:__T.getG().tut};
        }""")
        assert "drag" in played["seen"] and len(played["rooms"]) >= 4, played
        assert played["completed"] and played["result"], played
        p.screenshot(path=OUT / "zagin-result.png")

        # Failure must not be reported or persisted as completion.
        p.evaluate("""() => {
          const G=__T.getG();G.tut=false;
          __T.start(1);const S=__T.getS();S.result='fail';S.over=.02;testFrames(3);
        }""")
        assert not p.evaluate("__T.getG().tut")
        assert p.locator("#nextBtn").is_visible()
        assert p.locator("#nextBtn").inner_text() == "Повторити навчання"
        assert not errors, errors
        print("Desktop/mobile camp, keyboard/touch tutorial, pause, failure and full run:", played)
        browser.close()

if __name__ == "__main__":
    main()
