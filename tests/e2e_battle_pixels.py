"""Verify the painted actor edges and actual effects in the Mines build."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/".test/vfx"
OUT.mkdir(parents=True,exist_ok=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for dpr in (1,1.25,2):
        mobile = dpr == 2
        page=browser.new_page(viewport={"width":390 if mobile else 1366,"height":844 if mobile else 768},
                              device_scale_factor=dpr, has_touch=mobile)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.add_init_script("globalThis.__ZTEST = true")
        page.goto((ROOT/"dist/index.html").as_uri())
        page.wait_for_function("() => __T.ZV()")
        if dpr in (1,2):
            page.screenshot(path=OUT/f"camp-{dpr}.png")
        stats=page.evaluate("""dpr => {
            const c=document.createElement('canvas'), g=c.getContext('2d'), Z=__T.ZV();
            c.width=900;c.height=460;g.setTransform(dpr,0,0,dpr,.375,.625);
            const results=[];
            const original=g.drawImage.bind(g);
            g.drawImage=(...args)=>{
                if(args.length===9){
                    const [src,x,y,w,h,dx,dy,dw,dh]=args;
                    const srcCtx=src.getContext('2d',{willReadFrequently:true});
                    const a=srcCtx.getImageData(x,y,w,h).data;
                    let hard=0,soft=0;
                    for(let i=3;i<a.length;i+=4){if(a[i]===255)hard++;else if(a[i])soft++;}
                    results.push([hard,soft,dx,dy,dw/w,dh/h]);
                }
                original(...args);
            };
            for(const type of ['gob','sham','wolf','boss']){
                const actor=Z.enemy(type,.34);Z.tick(actor,.18);
                Z.drawBattle(g,actor,133.7,189.3,1,.25,1,true);
            }
            return results;
        }""",dpr)
        assert len(stats)==4 and all(hard>75 and soft==0 and dx%1==0 and dy%1==0 and a==b==round(3*dpr) for hard,soft,dx,dy,a,b in stats), stats
        page.evaluate("""() => {
            const G=__T.getG();G.tut=true;G.dun='mines'; __T.start(3,{dun:'mines',seed:68412});
        }""")
        page.wait_for_function("() => __T.getS()?.enemies.some(e=>e.v)")
        page.wait_for_timeout(500)
        page.evaluate("""() => {
          const s=__T.getS(), e=s.enemies.find(e=>e.v&&!e.dead), y=__T.bodyY(e);
          __T.vxImpact('kick',e.x,y);__T.vxAdd({k:'slash',x:e.x,y,face:1,c:'#ebd1a0',sz:1.28,rot:0,l:.28});
          __T.vxImpact('crystal',e.x+73,y+31);
          __T.vxAdd({k:'fire',x:e.x-48,y:y+39,ang:-.6,big:true,l:.42,proj:1});
          // Keep the regular render loop but freeze effect timers for the comparison.
          s.userPaused=true;
        }""")
        # Screen capture with live directional effects; resume before the next browser frame.
        page.keyboard.press("Escape")
        page.wait_for_timeout(85)
        if dpr in (1,2):
            page.screenshot(path=OUT/f"battle-{dpr}.png")
        # Trigger each talent through its combat mechanic and check the separately composited
        # pixels. The isolated renderer test avoids random ambient lighting/overlap in the arena.
        cues=page.evaluate("""dpr => {
            const X=__T,G=X.getG();G.maxLvl=8;
            const cases=[['tank.def',1,'wardCatch'],['mage.fire',0,'emberLeap'],['mage.frost',0,'frostFork']];
            return cases.map(([spec,pick,kind],i)=>{
                const role=spec.split('.')[0];G.spec[role]=spec;G.tal={[spec]:[pick]};
                X.start(1,{dun:'mines',seed:714});
                const S=X.getS(),h=S.heroes.find(o=>o.role===role),a=S.enemies[0],b=S.enemies[1];
                Object.assign(h,{x:185,y:215,tgt:a});Object.assign(a,{x:230,y:215,hp:1800});
                Object.assign(b,{x:282,y:230,hp:1800});
                if(i===0){const ally=S.heroes.find(o=>o!==h);Object.assign(ally,{x:235,y:270,hp:ally.max*.4});X.dmgHero(ally,ally.max*.2,false,a)}
                if(i===1){X.trySkill(h,'ignite');X.trySkill(h,'blast')}
                if(i===2){a.slow=2;X.trySkill(h,'frost')}
                const f=S.vx.find(f=>f.k===kind);if(!f)return [kind,0,0];
                const c=document.createElement('canvas'),g=c.getContext('2d');c.width=760;c.height=690;
                g.setTransform(dpr,0,0,dpr,.375,.625);f.t=f.l*.25;
                X.crystalFX(g,[f],[],X.footY);const data=g.getImageData(0,0,c.width,c.height).data;
                let hard=0,soft=0;
                for(let j=3;j<data.length;j+=4){if(data[j]===255)hard++;else if(data[j])soft++}
                return [kind,hard,soft];
            });
        }""",dpr)
        assert all(hard>50 and soft==0 for _,hard,soft in cues), cues
        assert not errors, errors
        page.close()
    print("Crisp actor alpha at 100%, 125%, 200%; four rigs and live Mines effects render without errors")
