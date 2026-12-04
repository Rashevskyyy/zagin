"""Check the real character roster at Windows-style fractional DPI."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".test/review-after"


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for dpr in (1, 1.25, 1.5, 2):
        page = browser.new_page(viewport={"width": 1365, "height": 767}, device_scale_factor=dpr)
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
          return [im.naturalWidth,getComputedStyle(im).imageRendering,soft];
        })""")
        assert len(portraits) == 6, portraits
        assert all(w == 48*dpr and style == "pixelated" and not soft for w, style, soft in portraits), portraits
        assert not errors, errors
        if dpr == 1.25:
            OUT.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=OUT / "guardian-roster-125.png")
        page.close()
    print("Crisp native portrait edges, 6 heroes at 100%, 125%, 150% and 200% DPI")
