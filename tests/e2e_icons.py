import asyncio, json, os
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'; OUT=ROOT+'/.test/shots'; os.makedirs(OUT,exist_ok=True)
SAVE=open('/home/claude/shardhunt/testa/save2.json').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs=[]
        pg = await b.new_page(viewport={'width':1200,'height':900})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("globalThis.__ZTEST=true")
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(800)
        await pg.evaluate("""(()=>{const Z=__T.ZV();const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99;background:#1b1528;padding:16px;display:grid;grid-template-columns:repeat(12,90px);gap:6px';document.body.appendChild(d);
          for(const slot of ['weapon','armor'])for(const c of ['tank','heal','rogue','hunt','mage','seer'])for(const t of [0,2,4,5].slice(0,2)){const i=new Image();i.src=Z.itemIcon(slot,c,slot==='weapon'?(t?4:1):(t?3:0),null,null,112);i.width=90;d.appendChild(i)}
          for(const vr of [['tank','fury'],['heal','smite'],['mage','frost'],['seer','spring']])for(const t of [2,5]){const i=new Image();i.src=Z.itemIcon('weapon',vr[0],t,null,vr[1],112);i.width=90;d.appendChild(i)}
          for(const n of ['Перстень','Амулет','Підвіска','Оберіг'])for(const t of [1,3,4,5]){const i=new Image();i.src=Z.itemIcon('trinket','tank',t,n,null,112);i.width=90;d.appendChild(i)}})()""")
        await pg.wait_for_timeout(500); await pg.screenshot(path=OUT+'/icons.png'); await pg.close()
        pg = await b.new_page(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("globalThis.__ZTEST=true")
        await pg.add_init_script("localStorage.setItem('zagin-alpha-save',"+json.dumps(SAVE)+")")
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(900)
        await pg.evaluate("__T.getG().tut=true")
        await pg.click('.spot[data-p="heroes"]'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT+'/icons_heroes.png')
        await pg.click('.hero[data-h="hunt"]'); await pg.wait_for_timeout(400)
        el=await pg.query_selector('#shEq'); await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+'/icons_sheet.png')
        print('errors:', errs[:5]); await b.close()
asyncio.run(main())
