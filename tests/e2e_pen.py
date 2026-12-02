import asyncio, json, os
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'; OUT=ROOT+'/.test/shots'; os.makedirs(OUT,exist_ok=True)
SAVE=open('/home/claude/shardhunt/testa/save2.json').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs=[]
        pg = await b.new_page(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("globalThis.__ZTEST=true")
        await pg.add_init_script("localStorage.setItem('zagin-alpha-save',"+json.dumps(SAVE)+")")
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(900)
        await pg.evaluate("(()=>{const G=__T.getG();G.tut=true;G.dun='mines';G.sel=4;G.maxLvl=Math.max(G.maxLvl,4)})()")
        await pg.evaluate("document.getElementById('gateBtn')&&document.getElementById('gateBtn').click()"); await pg.wait_for_timeout(500)
        print('gate info:', await pg.evaluate("document.getElementById('lvInfo').textContent"))
        await pg.screenshot(path=OUT+'/pen_gate.png')
        await pg.evaluate("document.getElementById('go').click()"); await pg.wait_for_timeout(2600)
        for i in range(120):
            await pg.evaluate("(()=>{const S=__T.getS();for(const h of S.heroes.slice(2,4))if(!h.dead)h.hp=1})()")
            await pg.wait_for_timeout(100)
            if await pg.evaluate("__T.getS().penT>1.1"): break
        await pg.screenshot(path=OUT+'/pen_hud.png')
        print('limit', await pg.evaluate("[__T.getS().limit,__T.getS().pen,__T.getS().deaths]"))
        await pg.evaluate("(()=>{const S=__T.getS();S.room=S.rooms.length-1;S.enemies.forEach(e=>e.dead=true)})()"); await pg.wait_for_timeout(3200)
        await pg.screenshot(path=OUT+'/pen_res.png')
        print('res:', await pg.evaluate("document.getElementById('rS').textContent"))
        print('errors:', errs[:5]); await b.close()
asyncio.run(main())
