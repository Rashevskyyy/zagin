# dilemma events on the field, the revenge hook on the result screen, split pop in a revenge run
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
        await pg.evaluate("(()=>{const G=__T.getG();G.tut=true;G.dun='temple';G.sel=7;G.maxLvl=Math.max(G.maxLvl,8);G.seen={runs:9}})()")
        await pg.evaluate("document.getElementById('go').click()"); await pg.wait_for_timeout(600)
        await pg.evaluate("(()=>{const S=__T.getS();const R=S.rooms[0];R.ev='runner';R.ev2='chest';__T.spawnRoom()})()")
        for i in range(60):
            await pg.wait_for_timeout(100)
            if await pg.evaluate("(()=>{const S=__T.getS();return S.enemies.some(e=>e.runner&&!e.dead)&&S.objs.some(o=>o.k==='chest')})()"): break
        await pg.wait_for_timeout(900); await pg.screenshot(path=OUT+'/dil_field.png')
        await pg.evaluate("(()=>{const S=__T.getS();const o=S.objs.find(o=>o.k==='chest');__T.useObj(o)})()"); await pg.wait_for_timeout(2600)
        await pg.screenshot(path=OUT+'/dil_chest.png')
        print('runner/chest state', await pg.evaluate("(()=>{const S=__T.getS();const r=S.enemies.find(e=>e.runner);const o=S.objs.find(o=>o.k==='chest');return [r&&{dead:r.dead,esc:!!r.escaped,x:Math.round(r.x)},o&&{claimed:!!o.claimed,opened:!!o.opened,gone:!!o.gone}]})()"))
        # play quickly through the rooms; before the boss dies, pretend room 3 went badly so the run ends over time
        for r in range(5):
            await pg.wait_for_timeout(900)
            if r==4:
                await pg.evaluate("""(()=>{const S=__T.getS();const add=[10,14,52,12,30];let tot=0;S.splits.forEach((x,i)=>{if(!x)return;x.t0+=add.slice(0,i).reduce((a,b)=>a+b,0);if(x.t1!=null)x.t1+=add.slice(0,i+1).reduce((a,b)=>a+b,0)});S.t+=add.reduce((a,b)=>a+b,0);
                  const sp=S.splits[2];sp.deaths=2;sp.cause={'Тіньовий вибух':2};sp.pen=10;sp.fail={'Уламок ніхто не прийняв':1};sp.wipes=1;S.pen=10;S.deaths=2;S.limit-=10})()""")
            await pg.evaluate("(()=>{const S=__T.getS();S.enemies.forEach(e=>{e.dead=true;e.hp=0});S.objs.forEach(o=>{if(o.k==='chest'){o.gone=true}})})()")
            await pg.wait_for_timeout(2300)
            if not await pg.evaluate("!!__T.getS()&&!__T.getS().over"): break
        await pg.wait_for_timeout(3500)
        await pg.screenshot(path=OUT+'/hook_res.png')
        print('hook:', await pg.evaluate("document.getElementById('rHook').textContent"))
        await pg.evaluate("document.getElementById('revBtn').click()"); await pg.wait_for_timeout(1500)
        print('rev state', await pg.evaluate("(()=>{const S=__T.getS();return [!!S.rev,S.seed,S.rooms.map(r=>r.ev).join(',')]})()"))
        await pg.evaluate("(()=>{const S=__T.getS();S.enemies.forEach(e=>{e.dead=true;e.hp=0})})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT+'/hook_rev.png')
        print('errors:', errs[:5]); await b.close()
asyncio.run(main())
