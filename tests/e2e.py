# Phone-size browser run of the built game: camp -> run -> boss room; screenshots + console errors.
import asyncio, json, sys, os
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True)
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("globalThis.__ZTEST=true")
        save=os.environ.get('SAVE')
        if save: await pg.add_init_script("localStorage.setItem('zagin-alpha-save',"+json.dumps(open(save).read())+")")
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(900)
        os.makedirs(ROOT+'/.test/shots',exist_ok=True)
        await pg.screenshot(path=ROOT+'/.test/shots/hub.png')
        print('spine visuals:', await pg.evaluate("!!__T.ZV()"))
        await pg.evaluate("__T.getG().tut=true"); await pg.evaluate("document.getElementById('go').click()"); await pg.wait_for_timeout(3000)
        await pg.screenshot(path=ROOT+'/.test/shots/room1.png')
        await pg.evaluate("(()=>{const S=__T.getS();S.room=4;__T.spawnRoom()})()"); await pg.wait_for_timeout(3500)
        await pg.screenshot(path=ROOT+'/.test/shots/boss.png')
        print('errors', errs[:5]); await b.close(); sys.exit(1 if errs else 0)
asyncio.run(main())
