"""Attacks resolve on the contact frame, and crowded actors never share a label."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = os.environ.get('ZAGIN_BUILD', (root/'dist/index.html').as_uri())
init = """globalThis.__ZTEST=true; let next, t=0;
window.requestAnimationFrame=f=>{next=f;return 1};
window.frames=n=>{while(n--&&next){const f=next;next=null;t+=34;f(t)}};
let rng=84195;Math.random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/2**32};
"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN') or None)
    for w,h in [(320,568),(390,844),(430,932)]:
        page=browser.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
        page.add_init_script(init)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(url)
        page.wait_for_function('()=>__T?.ZV()')
        proof=page.evaluate("""()=>{
          const X=__T;X.getG().tut=true;X.start(3,{dun:'mines',seed:714});
          let S=X.getS(),a=S.heroes.find(h=>h.R==='tank'),e=S.enemies.find(e=>e.t==='brute');
          if(!e)throw Error('Missing miner');
          Object.assign(a,{x:260,y:390});Object.assign(e,{x:290,y:370,hp:2020,max:2020});
          X.visTick(.016);
          const h0=e.hp;X.heroAttack(a,e,1);
          if(e.hp!==h0||S.vx.some(v=>v.k==='bladeContact'))throw Error('Attack hit at the start of the wind-up');
          X.visTick(.08);X.vxTick(.08);
          if(e.hp!==h0)throw Error('HP moved before contact');
          for(let i=0;i<14&&e.hp===h0;i++){X.visTick(.024);X.vxTick(.024)}
          if(e.hp>=h0||!S.vx.some(v=>v.k==='bladeContact'))throw Error('No shared damage/contact frame');
          const h1=a.hp;e.cd=0;X.enemyUpdate(e,.02);
          if(a.hp!==h1||!S.vx.some(v=>v.k==='swingCue'&&v.actor===e))throw Error('Enemy wind-up is not visible');
          for(let i=0;i<18&&a.hp===h1;i++){X.visTick(.024);X.vxTick(.024)}
          if(a.hp>=h1)throw Error('Enemy never landed its swing');
          const before=a.hp;e.v.one=null;e.cd=0;X.enemyUpdate(e,.02);e.stun=1;
          X.visTick(.3);X.vxTick(.3);
          if(a.hp!==before)throw Error('Interrupted enemy swing landed anyway');
          const boxes=[];
          for(let i=0;i<8;i++)X.stackBar(boxes,260,252,36,5,X.BF);
          if(boxes.length<4||boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y)))throw Error('HP labels overlap');
          const blockers=[{x:312,y:390,r:15}],p=X.approachSlot({x:330,y:390,r:15},a,blockers,12,X.BF);
          if(Math.abs(p.y-390)<12||Math.hypot(p.x-a.x,p.y-a.y)>a.r+15+12)throw Error('Crowd steering chose blocked slot or left reach');
          return [h0-e.hp,h1-a.hp,boxes.length];
        }""")
        assert all(v>0 for v in proof) and not errors,(proof,errors)
        page.close()
    print('Wind-up, damage and impact share the same frame; enemy interrupt cancels; label and melee slots tested on three mobile sizes.')
