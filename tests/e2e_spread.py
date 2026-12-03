# mines boss: marks -> spread; heroes must end apart without running through each other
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
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(1200)
        await pg.evaluate("(()=>{const G=__T.getG();G.tut=true;G.dun='mines';G.sel=6;G.maxLvl=Math.max(G.maxLvl,8);G.seen={runs:9,mark:9,soak:9}})()")
        await pg.evaluate("document.getElementById('go').click()"); await pg.wait_for_timeout(600)
        await pg.evaluate("(()=>{const S=__T.getS();S.room=S.rooms.length-1;__T.spawnRoom()})()")
        for i in range(200):
            await pg.wait_for_timeout(100)
            if await pg.evaluate("__T.getS().marks.some(m=>!m.done&&m.t>0.3)"): break
        await pg.screenshot(path=OUT+'/spread_0.png')
        await pg.evaluate("__T.command('spread')"); await pg.wait_for_timeout(1300)
        await pg.screenshot(path=OUT+'/spread_1.png')
        print('pair min dist', await pg.evaluate("(()=>{const hs=__T.getS().heroes.filter(h=>!h.dead);let m=1e9;for(const a of hs)for(const b of hs)if(a!==b)m=Math.min(m,Math.hypot(a.x-b.x,a.y-b.y));return Math.round(m)})()"))
        print('errors:', errs[:5]); await b.close()
asyncio.run(main())
