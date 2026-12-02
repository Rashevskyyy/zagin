import asyncio, json, os
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'; OUT=ROOT+'/.test/shots'; os.makedirs(OUT,exist_ok=True)
SAVE=open('/home/claude/shardhunt/testa/save2.json').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        errs=[]
        # enemy lineup
        pg = await b.new_page(viewport={'width':1600,'height':1000})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("globalThis.__ZTEST=true")
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(800)
        await pg.evaluate("""(()=>{const Z=__T.ZV();const c=document.createElement('canvas');c.width=1600;c.height=1000;c.style.cssText='position:fixed;left:0;top:0;z-index:99;background:#1b1528';document.body.appendChild(c);const g=c.getContext('2d');
          const row=(list,y)=>{let x=100;for(const [cls,s,f] of list){const v=Z.enemy(cls,s);Z.tick(v,0.3);Z.draw(g,v,x,y,f||1);g.fillStyle='#fff';g.font='16px sans-serif';g.fillText(cls,x-20,y+30);x+=s*330+40}};
          row([['deep',0.75],['siren',0.75],['netter',0.75],['turtle',0.9],['turtle',0.9,-1],['priest',0.9]],400);
          row([['skel',0.75],['necro',0.75],['ghost',0.75],['ghoul',0.9],['exec',0.9]],900);
          const n=Z.enemy('naga',0.95);Z.tick(n,0.3);Z.draw(g,n,1450,420,-1);const l=Z.enemy('lord',0.95);Z.tick(l,0.3);Z.draw(g,l,1450,920,-1);})()""")
        await pg.screenshot(path=OUT+'/art_foes.png'); await pg.close()
        # action poses
        pg = await b.new_page(viewport={'width':1600,'height':560})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("globalThis.__ZTEST=true")
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(800)
        await pg.evaluate("""(()=>{const Z=__T.ZV();const c=document.createElement('canvas');c.width=1600;c.height=560;c.style.cssText='position:fixed;left:0;top:0;z-index:99;background:#1b1528';document.body.appendChild(c);const g=c.getContext('2d');
          let x=110;for(const [cls,a] of [['deep','run'],['netter','attack'],['siren','cast'],['ghost','run'],['skel','stun'],['ghoul','attack'],['exec','death']]){const v=Z.enemy(cls,0.7);if(a==='attack'){Z.act(v,'attack');Z.tick(v,0.18)}else{Z.setBase(v,a);Z.tick(v,a==='death'?1.2:0.35)}Z.draw(g,v,x,420,1);x+=210}})()""")
        await pg.screenshot(path=OUT+'/art_foes_act.png'); await pg.close()
        # hub + fights per dungeon
        pg = await b.new_page(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("globalThis.__ZTEST=true")
        await pg.add_init_script("localStorage.setItem('zagin-alpha-save',"+json.dumps(SAVE)+")")
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(900)
        await pg.evaluate("(()=>{const G=__T.getG();G.tut=true;G.best={mines:{L:9,timed:true},temple:{L:4,timed:false}}})()")
        await pg.click('#optBtn'); await pg.click('#opts [data-back]'); await pg.wait_for_timeout(300); await pg.click('#gateBtn'); await pg.wait_for_timeout(300)
        await pg.click('.dun[data-d="temple"]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'/hub_duns.png')
        for d in ['temple','crypt']:
            await pg.click(f'.dun[data-d="{d}"]'); await pg.wait_for_timeout(200)
            await pg.click('#go'); await pg.wait_for_timeout(4200); await pg.screenshot(path=OUT+f'/fight_{d}_r1.png')
            await pg.evaluate("(()=>{const S=__T.getS();S.room=1;__T.spawnRoom()})()"); await pg.wait_for_timeout(3500); await pg.screenshot(path=OUT+f'/fight_{d}_r2.png')
            await pg.evaluate("(()=>{const S=__T.getS();S.room=2;__T.spawnRoom()})()"); await pg.wait_for_timeout(5200); await pg.screenshot(path=OUT+f'/fight_{d}_mini.png')
            await pg.evaluate("(()=>{const S=__T.getS();S.room=3;__T.spawnRoom()})()"); await pg.wait_for_timeout(3500); await pg.screenshot(path=OUT+f'/fight_{d}_r4.png')
            await pg.evaluate("(()=>{const S=__T.getS();S.room=4;__T.spawnRoom()})()"); await pg.wait_for_timeout(3000); await pg.screenshot(path=OUT+f'/boss_{d}_a.png')
            if d=='temple':
                await pg.evaluate("(()=>{const S=__T.getS();const e=S.enemies.find(o=>o.d.boss);e.last='x';e.abil=0;e.d.abil.forEach(()=>0);})()")
                await pg.evaluate("(()=>{const S=__T.getS();const e=S.enemies.find(o=>o.d.boss);const o=e.d.abil;e.d.abil=['bubble'];e.abil=0;setTimeout(()=>{e.d.abil=['wave'];e.abil=0;setTimeout(()=>{e.d.abil=o},300)},400)})()")
                await pg.wait_for_timeout(1800); await pg.screenshot(path=OUT+f'/boss_{d}_mech.png')
            else:
                await pg.evaluate("(()=>{const S=__T.getS();const e=S.enemies.find(o=>o.d.boss);const o=e.d.abil;e.d.abil=['spikes'];e.abil=0;setTimeout(()=>{e.d.abil=o},300)})()")
                await pg.wait_for_timeout(1200); await pg.screenshot(path=OUT+f'/boss_{d}_mech.png')
                await pg.wait_for_timeout(2500)
                await pg.evaluate("(()=>{const S=__T.getS();const e=S.enemies.find(o=>o.d.boss);e.hp=e.max*0.49})()")
                await pg.wait_for_timeout(2200); await pg.screenshot(path=OUT+f'/boss_{d}_ritual.png')
            await pg.evaluate("(()=>{const S=__T.getS();S.over=0.01;S.result='fail'})()"); await pg.wait_for_timeout(1500)
            await pg.click('#toHub'); await pg.wait_for_timeout(300); await pg.click('#gateBtn')
            await pg.wait_for_timeout(300)
        print('errors:', errs[:5])
        await b.close()
asyncio.run(main())
