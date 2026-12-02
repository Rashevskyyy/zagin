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
        await pg.evaluate("(()=>{const G=__T.getG();G.tut=true;G.dun='temple';G.sel=6})()")
        await pg.evaluate("document.getElementById('go').click()"); await pg.wait_for_timeout(400)
        await pg.evaluate("""(()=>{const S=__T.getS(),BF=__T.BF;S.rooms[0]={n:'Залитий двір',ev:'goblin',mobs:[['deep',210,295,['fire']],['deep',330,295,['ward']],['siren',270,212],['turtle',270,262,['frost','fast']]],obj:[{k:'keg',x:BF.x+150,y:BF.y+330},{k:'fountain',x:BF.x+BF.w-70,y:BF.y+420}]};S.room=0;__T.spawnRoom()})()""")
        await pg.wait_for_timeout(3600); await pg.screenshot(path=OUT+'/rand_elite.png')
        await pg.wait_for_timeout(2500); await pg.screenshot(path=OUT+'/rand_goblin.png')
        await pg.evaluate("(()=>{const S=__T.getS();S.over=0.01;S.result='fail'})()"); await pg.wait_for_timeout(1500)
        await pg.click('#toHub'); await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{const G=__T.getG();G.dun='crypt'})()")
        await pg.evaluate("document.getElementById('go').click()"); await pg.wait_for_timeout(400)
        await pg.evaluate("""(()=>{const S=__T.getS(),BF=__T.BF;S.rooms[0]={n:'Костниця',ev:'cave',mobs:[['skel',220,295],['skel',320,295,['bomb']],['necro',270,212],['ghoul',270,262]],obj:[{k:'brazier',x:BF.x+120,y:BF.y+360},{k:'shrine',x:BF.x+BF.w-80,y:BF.y+460}]};S.rooms[1]={n:'Катакомби',ev:'ambush',mobs:[['skel',230,295],['skel',310,295],['necro',270,212]],wave:['ghost','skel','necro']};S.room=0;__T.spawnRoom()})()""")
        await pg.wait_for_timeout(4800); await pg.screenshot(path=OUT+'/rand_cave.png')
        await pg.evaluate("(()=>{const S=__T.getS();S.room=1;__T.spawnRoom()})()"); await pg.wait_for_timeout(6400); await pg.screenshot(path=OUT+'/rand_ambush.png')
        print('errors:', errs[:5]); await b.close()
asyncio.run(main())
