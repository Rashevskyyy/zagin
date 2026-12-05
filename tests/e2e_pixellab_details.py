"""Combat hazards, cues, and loot use native sprites; controls still work."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
init = """globalThis.__ZTEST=true; let next, now=0;
window.requestAnimationFrame=f=>{next=f;return 1};
window.frames=n=>{while(n--&&next){const f=next;next=null;now+=34;f(now)}};
window.imageDraws=[];
const di=CanvasRenderingContext2D.prototype.drawImage;
CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
  if((this.canvas.id==='game'||this.canvas.dataset?.battle==='grid')&&(im.naturalWidth||im.dataset?.native))imageDraws.push(im.naturalWidth?im.naturalWidth+'x'+im.naturalHeight:im.dataset.native);
  return di.call(this,im,...args);
};"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for w,h in [(320,568),(390,844),(430,932)]:
        page=browser.new_page(viewport={"width":w,"height":h},device_scale_factor=2,has_touch=True,is_mobile=True)
        page.add_init_script(init)
        errors=[]
        page.on("pageerror", lambda e:errors.append(str(e)))
        page.goto((root/"dist/index.html").as_uri())
        page.wait_for_function("() => __T.ZV()")
        page.locator('#campGoal img').evaluate('el=>el.decode()')
        native=page.evaluate("""()=>{
          const X=__T;X.getG().tut=true;X.start(3,{dun:'temple',seed:714});
          const S=X.getS();frames(4);window.imageDraws.length=0;
          S.wave={x0:12,x1:175,t:.6,tel:1.9,side:-1};
          S.fires.push({x:180,y:449,r:55,t:2,dps:0,frost:true});
          S.pud.push({x:200,y:490,r:22,t:2});
          S.zones.push({x:281,y:250,r:38,t:.15,tel:1.5,raidRock:true});
          S.drops.push({x:300,y:404,r:'l',t:.1});
          frames(2);
          return [...new Set(imageDraws)];
        }""")
        expected={'24x66','53x38','54x50','69x61','40x42','28x45'}
        assert expected.issubset(native), (expected,native)
        assert not errors,errors
        page.close()
    print('Native wave, frost, poison, boulder, rare loot and pause draw on three mobile sizes.')
