"""Pausing on background and explicitly resuming work on the standalone touch build."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
init = """globalThis.__ZTEST=true;
 let next, now=0;
 window.requestAnimationFrame=f=>{next=f;return 1};
 window.frames=n=>{while(n--&&next){const f=next;next=null;now+=33;f(now)}};
 Object.defineProperty(document,'hidden',{get:()=>window.testHidden===true,configurable:true});
 window.setHidden=(hidden)=>{window.testHidden=hidden;document.dispatchEvent(new Event('visibilitychange'))};
"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for w,h in [(320,568),(390,844),(412,915)]:
        page=browser.new_page(viewport={"width":w,"height":h},device_scale_factor=2,has_touch=True,is_mobile=True)
        page.add_init_script(init)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.goto((root/"dist/index.html").as_uri())
        page.wait_for_function("() => __T.ZV()")
        clock=page.evaluate("""()=>{
          const X=__T;X.getG().tut=true;X.start(2,{dun:'temple',seed:714});
          frames(50);return X.getS().t;
        }""")
        assert clock>0.5
        assert page.evaluate("""clock=>{setHidden(true);frames(120);
          const S=__T.getS();return S.userPaused&&S.t===clock;
        }""",clock)
        assert page.evaluate("""clock=>{setHidden(false);frames(12);
          const S=__T.getS();return S.userPaused&&S.t===clock;
        }""",clock)
        coords=page.evaluate("()=>__T.toC(380,33)")
        page.touchscreen.tap(coords["x"],coords["y"])
        assert page.evaluate("""clock=>{frames(16);const S=__T.getS();
          return !S.userPaused&&S.t>clock;
        }""",clock)
        assert page.evaluate("""()=>{
          const X=__T;X.getG().tut=false;X.start(1);frames(30);
          const S=X.getS(),step=S.tut.step;if(!step)return false;
          setHidden(true);frames(90);setHidden(false);frames(12);
          return S.paused&&!S.userPaused&&S.tut.step===step;
        }""")
        assert not errors,errors
        page.close()
    print("Mobile pause: hidden timer freeze, explicit tap resume, tutorial preserved at 320/390/412px.")
