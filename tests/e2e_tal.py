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
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(1000)
        await pg.evaluate("(()=>{const G=__T.getG();G.tut=true;G.maxLvl=6;G.tal={}})()")
        await pg.click('#optBtn'); await pg.click('#opts [data-back]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path=OUT+'/tal_camp.png')
        await pg.click('.spot[data-p="heroes"]'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT+'/tal_heroes.png')
        await pg.click('.hero[data-h="mage"]'); await pg.wait_for_timeout(400)
        await pg.click('.tal[data-ti="0"][data-tj="0"]'); await pg.wait_for_timeout(200)
        await pg.click('.tal[data-ti="1"][data-tj="0"]'); await pg.wait_for_timeout(300)
        el=await pg.query_selector('#shTal'); await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+'/tal_sheet.png')
        g=await pg.evaluate("JSON.stringify(__T.getG().tal)"); print('tal', g)
        await pg.click('#back'); await pg.wait_for_timeout(300)
        await pg.evaluate("document.getElementById('go').click()"); await pg.wait_for_timeout(4000)
        hs=await pg.evaluate("(()=>{const h=__T.getS().heroes.find(o=>o.role==='mage');return [h.tf.p0,[...h.tl]]})()"); print('in fight', hs)
        await pg.screenshot(path=OUT+'/tal_fight.png')
        print('errors:', errs[:5]); await b.close()
asyncio.run(main())
