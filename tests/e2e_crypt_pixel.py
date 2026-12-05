"""Isolated browser check for Crypt's five deterministic low-res room backdrops."""
from pathlib import Path
import os
import subprocess
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
scene_dir = os.environ.get("CRYPT_SCREENSHOTS")
with TemporaryDirectory() as tmp:
    bundle = Path(tmp) / "crypt.js"
    subprocess.run(
        [
            str(root / "node_modules/.bin/esbuild"),
            str(root / "src/art/crypt-pixel.ts"),
            "--bundle", "--format=iife", "--global-name=CryptTest",
            f"--outfile={bundle}", "--log-level=error",
        ],
        check=True,
        cwd=root,
    )
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_BIN") or None,
            args=["--no-sandbox", "--disable-dev-shm-usage"],
        )
        page = browser.new_page(viewport={"width": 540, "height": 900})
        page.set_content("""<style>body{margin:0}canvas{display:block}</style>
                            <canvas width="540" height="900"></canvas>""")
        page.add_script_tag(path=str(bundle))
        infos = []
        for room in range(5):
            infos.append(page.evaluate("""room => {
                const cv=document.querySelector('canvas'),g=cv.getContext('2d');
                g.clearRect(0,0,540,900);
                g.imageSmoothingEnabled=true;
                CryptTest.drawCryptPixel(g,540,900,{x:-4,y:-4,w:548,h:908},room===4,room);
                const smoothingRestored=g.imageSmoothingEnabled;
                const d=g.getImageData(0,0,540,900).data;
                let differences=0, clear=0;
                const value=(x,y)=>(y*540+x)*4;
                // All 4x4 cells are flat at exact 4x scaling, including the painted shadows.
                for(let y=0;y<900;y+=4)for(let x=0;x<540;x+=4){
                    const a=value(x,y), b=value(x+3,y+3);
                    if(d[a]!==d[b] || d[a+1]!==d[b+1] || d[a+2]!==d[b+2]) differences++;
                    if(d[a+3]!==255) clear++;
                }
                let min=255,max=0;
                for(let y=260;y<=647;y+=4)for(let x=110;x<=430;x+=4){
                    const a=value(x,y),luma=(d[a]+d[a+1]*2+d[a+2])/4;
                    min=Math.min(min,luma);max=Math.max(max,luma);
                }
                const original=cv.toDataURL();
                CryptTest.drawCryptPixel(g,540,900,{x:-4,y:-4,w:548,h:908},room===4,room);
                return {differences,clear,smoothingRestored,original,range:max-min,repeat:original===cv.toDataURL()};
            }""", room))
            if scene_dir:
                Path(scene_dir).mkdir(parents=True, exist_ok=True)
                page.screenshot(path=str(Path(scene_dir) / f"crypt-{room}.png"))
        browser.close()

assert len({x["original"] for x in infos}) == 5, "every room produces unique art"
for room, stats in enumerate(infos):
    assert stats["smoothingRestored"] and stats["repeat"], room
    assert stats["clear"] == 0 and stats["differences"] == 0, room
    assert stats["range"] < 35, (room, stats["range"])  # quiet center behind live actors and VFX
print("Crypt pixel art: five distinct, deterministic room backgrounds with clean 4x pixels and a quiet combat center")
