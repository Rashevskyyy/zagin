# close-up of the pixel tank in a fight and in camp
import asyncio, json, os
from playwright.async_api import async_playwright
from PIL import Image
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'; OUT=ROOT+'/.test/shots'; os.makedirs(OUT,exist_ok=True)
SAVE=open('/home/claude/shardhunt/testa/save2.json').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs=[]
        pg = await b.new_page(viewport={'width':390,'height':844}, device_scale_factor=3, has_touch=True)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("globalThis.__ZTEST=true")
        await pg.add_init_script("localStorage.setItem('zagin-alpha-save',"+json.dumps(SAVE)+")")
        await pg.goto('file://'+ROOT+'/dist/index.html'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=OUT+'/px_camp.png')
        await pg.evaluate("(()=>{const G=__T.getG();G.tut=true;G.dun='crypt';G.sel=3;G.seen={runs:9}})()")
        await pg.evaluate("document.getElementById('go').click()"); await pg.wait_for_timeout(1200)
        tiles=[]
        for i in range(8):
            await pg.wait_for_timeout(450)
            pos=await pg.evaluate("(()=>{const S=__T.getS();const h=S.heroes.find(h=>h.role==='tank');const p=__T.toC(h.x,h.y);return [p.x,p.y,h.v.base,h.v.one||'',h.v.face]})()")
            await pg.screenshot(path='/tmp/pxf.png')
            im=Image.open('/tmp/pxf.png');x,y=pos[0]*3,pos[1]*3
            tiles.append((im.crop((int(x-150),int(y-260),int(x+150),int(y+60))),pos))
        W=300*4;H=320*2;sheet=Image.new('RGB',(W,H),(20,16,30))
        for k,(t,pos) in enumerate(tiles): sheet.paste(t,((k%4)*300,(k//4)*320))
        sheet.save(OUT+'/px_tank_frames.png');print([p[2:] for _,p in tiles])
        print('errors:', errs[:5]); await b.close()
asyncio.run(main())
