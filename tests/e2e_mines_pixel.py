"""Desktop-headless Chromium smoke for the mobile Crystal Mines art slice."""
from pathlib import Path
import json
import os

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".test/shots"
OUT.mkdir(parents=True, exist_ok=True)

def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
        page = browser.new_page(viewport={"width": 390, "height": 844},
                                device_scale_factor=2, has_touch=True, is_mobile=True)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script(
            "globalThis.__ZTEST = true;"
            "localStorage.setItem('zagin-alpha-save', " +
            json.dumps((ROOT / "save.json").read_text(encoding="utf-8")) + ");"
        )
        page.goto((ROOT / "dist/index.html").as_uri())
        page.wait_for_function(
            "() => __T.ZV() && __T.ORDER.every(c => __T.ZV().hasPx(c))")
        page.wait_for_timeout(600)
        assert page.evaluate("""() => __T.ORDER.length===7 &&
          __T.ORDER.every(c => __T.ZV().hero(c).isPx &&
            __T.ZV().portrait(c,0,0,48).startsWith('data:image/png'))""")
        page.screenshot(path=OUT / "zagin-camp.png")

        # First and final room on the same recorded seed. The regular tutorial
        # and smoke suites exercise progression, rewards, and restart.
        page.evaluate("""() => {
          const G=__T.getG(); G.tut=true; G.dun='mines';
          G.party=['tank','heal','rogue','hunt','mage'];
          __T.start(3,{dun:'mines',seed:68412});
        }""")
        page.wait_for_function("""() => __T.getS()?.dun==='mines' &&
          __T.getS().heroes.every(h=>h.v?.isPx) &&
          __T.getS().enemies.some(e=>e.v&&!e.d.boss)""")
        page.wait_for_timeout(650)
        page.screenshot(path=OUT / "zagin-crystal-mines.png")

        page.evaluate("""() => {
          const S=__T.getS(); S.room=S.rooms.length-1; __T.spawnRoom();
        }""")
        page.wait_for_function("() => __T.getS().enemies.some(e=>e.d.boss && e.v)")
        page.wait_for_timeout(700)
        page.screenshot(path=OUT / "zagin-crystalhorn.png")

        page.evaluate("""() => {
          const view = document.createElement('canvas');
          view.width=780; view.height=620;
          Object.assign(view.style,{position:'fixed',inset:'0',width:'100vw',
            height:'auto',zIndex:'99999',imageRendering:'pixelated'});
          document.body.append(view);
          const ctx=view.getContext('2d'), Z=__T.ZV();
          ctx.fillStyle='#141725'; ctx.fillRect(0,0,780,620);
          ctx.fillStyle='#e7e5df'; ctx.font='700 36px system-ui'; ctx.fillText('ЗАГІН',32,60);
          ctx.fillStyle='#8c9fb6'; ctx.font='21px system-ui'; ctx.fillText('Шість героїв',34,95);
          const classes=['tank','heal','rogue','hunt','mage','seer'];
          const names=['Страж','Жриця','Тінь','Лучниця','Маг','Відун'];
          const hues=['#7193df','#daca83','#b887db','#9eb86a','#df8765','#75c4ba'];
          for(let i=0;i<classes.length;i++){
            const x=30+(i%3)*246, y=123+Math.floor(i/3)*241;
            ctx.fillStyle='#24293d'; ctx.fillRect(x,y,228,220);
            ctx.fillStyle=hues[i]; ctx.fillRect(x,y,228,3);
            ctx.fillStyle='#171b2a'; ctx.beginPath(); ctx.ellipse(x+114,y+160,60,11,0,0,7);ctx.fill();
            Z.draw(ctx,Z.hero(classes[i],0,0,.62),x+114,y+157,1);
            ctx.fillStyle=hues[i];ctx.font='700 25px system-ui';ctx.textAlign='center';
            ctx.fillText(names[i],x+114,y+202);ctx.textAlign='left';
          }
        }""")
        page.locator("canvas").last.screenshot(path=OUT / "zagin-six-heroes.png")
        assert not errors, errors
        print("Mobile Chromium passed: six pixel heroes, camp, first pack and Crystalhorn arena.")
        browser.close()

if __name__ == "__main__":
    main()
