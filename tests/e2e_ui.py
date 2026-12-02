# screenshots of every screen for a UI review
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
        await pg.evaluate("(()=>{const G=__T.getG();G.tut=true;G.dun='mines';G.sel=7;G.maxLvl=Math.max(G.maxLvl,8)})()")
        await pg.click('.spot[data-p="heroes"]'); await pg.wait_for_timeout(500)
        await pg.click('#heroes .hero'); await pg.wait_for_timeout(600); await pg.screenshot(path=OUT+'/ui_sheet.png')
        await pg.reload(); await pg.wait_for_timeout(1200)
        await pg.evaluate("(()=>{const G=__T.getG();G.tut=true;G.dun='mines';G.sel=7;G.maxLvl=Math.max(G.maxLvl,8)})()")
        await pg.click('.spot[data-p="hub"]'); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT+'/ui_gate.png')
        if os.environ.get('VET'): await pg.evaluate("(()=>{const G=__T.getG();G.seen={runs:9,mark:9,soak:9,bubble:9,wave:9,spikes:9,ritual:9,goblin:9,orb:9,bolster:9}})()")
        await pg.evaluate("document.getElementById('go').click()"); await pg.wait_for_timeout(3200)
        await pg.screenshot(path=OUT+'/ui_fight'+os.environ.get('VET','')+'.png')
        await pg.evaluate("(()=>{const S=__T.getS();S.room=S.rooms.length-1;__T.spawnRoom()})()"); await pg.wait_for_timeout(5200)
        await pg.screenshot(path=OUT+'/ui_boss'+os.environ.get('VET','')+'.png')
        await pg.evaluate("(()=>{const S=__T.getS();S.over=0.01;S.result='timed';for(let i=0;i<4;i++)S.loot.push(__T.genItem(7,'boss'))})()"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=OUT+'/ui_res.png')
        print('errors:', errs[:5]); await b.close()
asyncio.run(main())
