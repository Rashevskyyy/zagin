"""Live bow release, narrow arrow silhouette, and hit-order regression."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
init = """globalThis.__ZTEST=true;
 let next, now=0;
 window.requestAnimationFrame=f=>{next=f;return 1};
 window.frames=n=>{while(n--&&next){const f=next;next=null;now+=33;f(now)}};
"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for dungeon,w,h in [("mines",390,690),("temple",320,568),("crypt",430,650)]:
        page=browser.new_page(viewport={"width":w,"height":h},has_touch=True)
        fails=[]
        page.on("pageerror",lambda e:fails.append(str(e)))
        page.add_init_script(init)
        page.goto((root/"dist/index.html").as_uri())
        page.wait_for_function("() => __T.ZV()")
        data=page.evaluate("""dungeon=>{
          const X=__T,G=X.getG();G.tut=true;
          X.start(1,{dun:dungeon,seed:714});
          const S=X.getS(),a=S.heroes.find(h=>h.role==='hunt'),b=S.enemies[0];
          Object.assign(a,{x:140,y:394}); Object.assign(b,{x:340,y:362,hp:2020,max:2020});
          X.visTick(.016);
          const before=b.hp; X.heroAttack(a,b,1);
          const f=S.vx.find(k=>k.k==='arrow'&&k.b===b);
          if(!(f?.launch&&f.launch.actor===a&&f.launch.cue.clip==='attack'))throw Error('Missing scheduled bow release');
          const cv=document.createElement('canvas'),g=cv.getContext('2d');cv.width=620;cv.height=600;
          const opaque=()=>g.getImageData(0,0,cv.width,cv.height).data.some((v,i)=>i%4===3&&v>0);
          X.crystalFX(g,[f],[],X.footY);
          if(opaque())throw Error('Rendered an arrow while the bow was still drawn');
          X.visTick(.08);X.vxTick(.08);
          if(!f.launch||b.hp!==before)throw Error('Released/damaged before the bow frame');
          X.visTick(.16);X.vxTick(.16);
          if(f.launch||a.v.ot<4/a.v.m.anims.attack.fps||b.hp!==before)throw Error('Release did not match animation, or early damage');
          const origin=[f.x,f.y];X.visTick(.06);X.vxTick(.06);
          if(!(f.x>origin[0]&&b.hp===before))throw Error('Arrow did not cross space before dealing damage');
          // The arrow is a pixel shaft: its opaque footprint must be long and narrow along the flight.
          g.clearRect(0,0,cv.width,cv.height);X.crystalFX(g,[f],[],X.footY);
          // Measured along and across the flight direction, so the check holds at any angle.
          const px=g.getImageData(0,0,cv.width,cv.height).data,ca=Math.cos(f.ang),sa=Math.sin(f.ang);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9,n=0;
          for(let i=3;i<px.length;i+=4)if(px[i]>0){const k=(i-3)/4,x=k%cv.width,y=(k-x)/cv.width,u=x*ca+y*sa,v=-x*sa+y*ca;n++;
            u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);}
          const draw=[Math.round(u1-u0+1),Math.round(v1-v0+1)];
          if(!n||draw[0]<3*draw[1]||draw[0]<8)throw Error('Wrong projectile silhouette '+draw);
          for(let i=0;i<10&&b.hp===before;i++){X.visTick(.035);X.vxTick(.035)}
          if(b.hp>=before)throw Error('Arrow reached its target without landing a hit');
          return [origin,draw,before-b.hp];
        }""",dungeon)
        assert not fails, fails
        assert data[0][0]>140 and data[2]>0,(dungeon,data)
        page.close()
    print("Bow release frame, narrow pixel shaft, flight, and hit order verified on three mobile arenas.")
