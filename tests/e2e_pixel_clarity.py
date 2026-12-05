"""Check the real character roster at Windows-style fractional DPI."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".test/review-after"


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for dpr in (1, 1.25, 1.5, 2, 3):
        size={"width":393,"height":852} if dpr==3 else {"width":1365,"height":767}
        page = browser.new_page(viewport=size, device_scale_factor=dpr, has_touch=dpr==3)
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.goto((ROOT / "dist/index.html").as_uri())
        page.wait_for_function("() => document.getElementById('campCv').width === Math.round(innerWidth*devicePixelRatio)")
        page.locator('.spot[data-p="heroes"]').click()
        page.wait_for_function("""() => [...document.querySelectorAll('#party .pt')].every(i => i.complete)""")
        portraits = page.eval_on_selector_all("#party .pt", """imgs=>imgs.map(im => {
          const g=document.createElement('canvas').getContext('2d');
          g.drawImage(im,0,0);
          const pixels=g.getImageData(0,0,im.naturalWidth,im.naturalHeight).data;
          const soft=Array.from(pixels).some((a,i)=>i%4===3&&a!==0&&a!==255);
          return [im.naturalWidth,im.offsetWidth,getComputedStyle(im).imageRendering,soft];
        })""")
        assert len(portraits) == 6, portraits
        assert all(w == int(width*dpr + .5) and style == "pixelated" and not soft for w, width, style, soft in portraits), portraits
        assert not errors, errors
        if dpr in (1.25,3):
            OUT.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=OUT / f"roster-{dpr}.png")
        page.close()
    print("Crisp native portrait edges, 6 heroes at 100%, 125%, 150%, 200% and 300% DPI")
