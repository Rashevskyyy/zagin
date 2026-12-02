import asyncio, json, os
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'; OUT=ROOT+'/.test/shots'; os.makedirs(OUT,exist_ok=True)
SAVE=open('/home/claude/shardhunt/testa/save2.json').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        errs=[]
        for vw,vh,tag in [(390,844,''),(375,667,'_se')]:
            pg = await b.new_page(viewport={'width':vw,'height':vh}, device_scale_factor=2, has_touch=True)
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.add_init_script("globalThis.__ZTEST=true")
            await pg.add_init_script("localStorage.setItem('zagin-alpha-save',"+json.dumps(SAVE)+")")
            await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(1200)
            await pg.evaluate("(()=>{const G=__T.getG();G.tut=true;G.dun='temple';G.wk={id:0,runs:[]};})()")
            await pg.click('#optBtn'); await pg.wait_for_timeout(200); await pg.click('[data-back]:visible'); await pg.wait_for_timeout(1500)
            await pg.screenshot(path=OUT+f'/camp{tag}.png')
            if tag: await pg.close(); continue
            for sp in ['hub','heroes','forge','tasks','vault','board','opts']:
                if sp=='opts': await pg.click('#optBtn')
                else: await pg.click(f'.spot[data-p="{sp}"]')
                await pg.wait_for_timeout(700); await pg.screenshot(path=OUT+f'/panel_{sp}.png')
                await pg.click(f'#{sp} [data-back]'); await pg.wait_for_timeout(300)
            # vault with a pending reward
            await pg.evaluate("(()=>{const G=__T.getG();G.wk.runs=[{L:9,d:'mines',timed:true},{L:8,d:'temple',timed:true},{L:7,d:'crypt',timed:false},{L:7,d:'mines',timed:true}];})()")
            await pg.click('#optBtn'); await pg.click('#devWeek'); await pg.wait_for_timeout(200); await pg.click('#opts [data-back]'); await pg.wait_for_timeout(900)
            await pg.screenshot(path=OUT+'/camp_vault.png')
            await pg.click('.spot[data-p="vault"]'); await pg.wait_for_timeout(600); await pg.screenshot(path=OUT+'/panel_vault_claim.png', full_page=False)
            await pg.click('#vault [data-back]'); await pg.wait_for_timeout(300)
            # tap a hero in the scene opens the sheet
            pos=await pg.evaluate("(()=>{const r=document.getElementById('campCv').getBoundingClientRect();return [r.width,r.height]})()")
            await pg.click('#goQuick'); await pg.wait_for_timeout(2500); await pg.screenshot(path=OUT+'/camp_fight.png')
            await pg.evaluate("(()=>{const S=__T.getS();S.over=0.01;S.result='timed'})()"); await pg.wait_for_timeout(1500)
            await pg.click('#toHub'); await pg.wait_for_timeout(900); await pg.screenshot(path=OUT+'/camp_after.png')
            await pg.close()
        print('errors:', errs[:5])
        await b.close()
asyncio.run(main())
