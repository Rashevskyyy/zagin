import asyncio, json, os
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'; OUT=ROOT+'/.test/shots'; os.makedirs(OUT,exist_ok=True)
SAVE=open('/home/claude/shardhunt/testa/save2.json').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        # art lineup
        pg = await b.new_page(viewport={'width':1500,'height':900})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("globalThis.__ZTEST=true")
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(800)
        await pg.evaluate("""(()=>{const Z=__T.ZV();const c=document.createElement('canvas');c.width=1500;c.height=900;c.style.cssText='position:fixed;left:0;top:0;z-index:99;background:#1b1528';document.body.appendChild(c);const g=c.getContext('2d');
          let x=90;for(let t=0;t<6;t++){const v=Z.hero('seer',t,t,0.8);Z.tick(v,0.3);Z.draw(g,v,x,330,1);x+=150}
          const v2=Z.hero('seer',4,4,0.8,'spring');Z.tick(v2,0.3);Z.draw(g,v2,x,330,1);
          x=90;for(const [c,vr] of [['tank','fury'],['heal','smite'],['mage','frost'],['tank',null],['heal',null],['mage',null]]){const v=Z.hero(c,3,4,0.8,vr);Z.tick(v,0.3);Z.draw(g,v,x,720,1);x+=160}
          const w=Z.enemy('wolf',0.55);Z.tick(w,0.2);Z.draw(g,w,1250,760,1);})()""")
        await pg.screenshot(path=OUT+'/art_seer.png'); await pg.close()
        pg = await b.new_page(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("globalThis.__ZTEST=true")
        await pg.add_init_script("localStorage.setItem('zagin-alpha-save',"+json.dumps(SAVE)+")")
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(900)
        await pg.evaluate("__T.getG().tut=true")
        await pg.evaluate("__T.getG().tut=true"); await pg.click('.spot[data-p="heroes"]'); await pg.wait_for_timeout(300)
        await pg.click('.hero[data-h="seer"]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'/sheet_seer.png')
        await pg.click('#shParty'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'/sheet_seer_add.png')
        await pg.click('#back'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'/hub_bad.png')
        comps={'A':(['seer','heal','tank','hunt','mage'],{'seer':'seer.stone','tank':'tank.fury','hunt':'hunt.beast','mage':'mage.frost','heal':'heal.light'}),
               'B':(['tank','seer','rogue','heal','mage'],{'tank':'tank.def','seer':'seer.spring','rogue':'rogue.blades','heal':'heal.smite','mage':'mage.fire'})}
        for name,(party,spec) in comps.items():
            await pg.evaluate(f"(()=>{{const G=__T.getG();G.party={json.dumps(party)};Object.assign(G.spec,{json.dumps(spec)});G.tut=true}})()")
            await pg.click('.hero[data-h="tank"]'); await pg.wait_for_timeout(200); await pg.click('#back'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=OUT+f'/hub_{name}.png')
            await pg.evaluate("document.getElementById('go').click()"); await pg.wait_for_timeout(4500); await pg.screenshot(path=OUT+f'/fight_{name}.png')
            await pg.evaluate("(()=>{const S=__T.getS();for(const h of S.heroes)h.ult=1;})()")
            for i in range(5): await pg.evaluate(f"__T.useUlt({i})")
            await pg.wait_for_timeout(500); await pg.screenshot(path=OUT+f'/ults_{name}.png')
            await pg.evaluate("(()=>{const S=__T.getS();S.room=4;__T.spawnRoom()})()"); await pg.wait_for_timeout(4000)
            await pg.screenshot(path=OUT+f'/boss_{name}.png')
            await pg.evaluate("(()=>{const S=__T.getS();S.over=0.01;S.result='fail'})()"); await pg.wait_for_timeout(1500)
            if await pg.query_selector('#toHub'): 
                try: await pg.click('#toHub',timeout=3000); await pg.wait_for_timeout(300); await pg.click('.spot[data-p="heroes"]')
                except Exception: pass
            await pg.wait_for_timeout(400)
        print('errors', errs[:5]); await b.close()
asyncio.run(main())
