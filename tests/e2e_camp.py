"""Public camp controls stay reachable without depending on canvas hit regions."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PANELS = ("hub", "heroes", "forge", "tasks", "vault", "board")

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for w, h, dpi in [(320,568,1), (390,640,2), (390,844,2), (844,390,1), (1366,768,1.25), (1920,1080,1)]:
        mobile = w <= 844
        page = browser.new_page(viewport={"width":w,"height":h}, device_scale_factor=dpi, has_touch=mobile)
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto((ROOT/"dist/index.html").as_uri())
        camp = page.locator("#camp")
        assert camp.evaluate("e=>e.classList.contains('on')")
        points = camp.locator('#spots .spot').evaluate_all("(es)=>es.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})")
        assert len({round(y / 10) for x, y in points}) >= 3, (w,h,points)
        for target in PANELS:
            btn = camp.locator(f'.spot[data-p="{target}"]')
            assert btn.evaluate("""e=>{
              const r=e.getBoundingClientRect();
              return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth &&
                document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.spot')===e;
            }"""), (w,h,target)
            if mobile:
                btn.tap()
            else:
                btn.focus()
                btn.press("Enter")
            panel=page.locator("#"+target)
            assert panel.evaluate("e=>e.classList.contains('on')"), (w,h,target)
            panel.locator("[data-back]").first.click()
        if (w,h)==(390,640):
            # In-app iPhone viewport: both outer edges contain the one scene,
            # and the pictured gate itself is still an active touch target.
            page.wait_for_function("""()=>{
              const c=document.getElementById('campCv'), g=c.getContext('2d');
              return [2,c.width-3].every(x=>{
                const data=g.getImageData(x,Math.floor(c.height*.20),1,Math.floor(c.height*.29)).data;
                const colors=new Set();
                for(let i=0;i<data.length;i+=4)colors.add(data[i]*65536+data[i+1]*256+data[i+2]);
                return colors.size>7;
              });
            }""")
            head=camp.locator(".ctop").evaluate("e=>e.offsetHeight")
            tail=camp.locator(".cbot").evaluate("e=>e.offsetHeight")
            sy=head-15*(w/540); sh=max(246*w/540,min(730*w/540,h-tail-head+20*w/540))
            page.touchscreen.tap(w*.504,sy+sh*.28)
            assert page.locator("#hub").evaluate("e=>e.classList.contains('on')"), "the pictured gate opens dungeons"
            page.locator("#hub [data-back]").first.click()
        if w > 1000:
            # At center height there is actual scene beyond both sides of the old canvas strip.
            page.wait_for_function("""() => {
              const e=document.getElementById('campCv'), g=e.getContext('2d'), y=Math.floor(e.height*.42);
              const patches = [g.getImageData(8,24,120,y), g.getImageData(e.width-128,24,120,y)];
              return patches.every(({data})=>{
                const colors=new Set();
                for(let i=0;i<data.length;i+=8){
                  if(data[i+3]!==255)return false;
                  colors.add(data[i]*65536+data[i+1]*256+data[i+2]);
                }
                return colors.size>2;
              });
            }""", timeout=2500)
        assert not errs, errs
        page.close()
    print("All six camp destinations verified by touch and keyboard at six screen sizes.")
