"""Verify new enemy atlases through the production render API and three mobile arenas."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / ".test/enemy-atlases"
out.mkdir(parents=True, exist_ok=True)
init = """globalThis.__ZTEST=true;let next,t=0;
window.requestAnimationFrame=f=>next=f;window.frames=n=>{while(n--&&next){const f=next;next=null;t+=34;f(t)}};
let rng=9127;Math.random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/2**32};"""
sets=[
    ("temple",[("deep",.32),("siren",.33),("netter",.31),("turtle",.44),("priest",.47),("naga",.60)]),
    ("crypt",[("skel",.32),("necro",.34),("ghost",.31),("ghoul",.44),("exec",.48),("lord",.60)]),
    ("mine",[("fore",.48),("crys",.17),("brute",.32),("caster",.34),("stalker",.32),("big",.43)]),
    ("shared",[("goblin",.28),("wolf",.15)]),
]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    page=browser.new_page(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True,is_mobile=True)
    page.add_init_script(init)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto((root/"dist/index.html").as_uri())
    page.wait_for_function("() => __T.ZV()")
    checks=page.evaluate("""async sets=>{
      const V=__T.ZV(),sheet=document.createElement('canvas'),N=128;
      sheet.width=6*N;sheet.height=4*N;const grid=sheet.getContext('2d');
      const c=document.createElement('canvas');c.width=300;c.height=272;
      const ctx=c.getContext('2d');V.pxUnit(1);
      const result=[];
      for(let row=0;row<sets.length;row++){
        const [zone,types]=sets[row];
        for(let i=0;i<types.length;i++){
          const [name,scale]=types[i],v=V.enemy('gob',scale,name,zone);
          if(!v.isPx||v.cls!==zone+'-'+name){result.push([name,v.cls,'wrong class']);continue}
          const img=new Image();img.src=v.m.src;await img.decode();
          const hash=new Set(),poses=[];
          for(const base of ['idle','run','attack','cast']){
            V.setBase(v,base==='attack'?'idle':base);
            if(base==='attack')V.act(v,'attack',1);
            const variation=new Set();
            for(let f=0;f<v.m.anims[base].n;f++){
              v.t=(f+.1)/v.m.anims[base].fps;
              if(base==='attack')v.ot=v.t;
              ctx.clearRect(0,0,c.width,c.height);V.draw(ctx,v,150,225,1,0,1);
              const pixels=ctx.getImageData(0,0,c.width,c.height).data;
              let h=0,painted=0,soft=0;
              for(let j=0;j<pixels.length;j+=4)if(pixels[j+3]){
                painted++;if(pixels[j+3]!==255)soft++;
                h=(Math.imul(h^j,33)+pixels[j]+pixels[j+1]*17+pixels[j+2]*47)>>>0;
              }
              if(painted>25&&soft===0)variation.add(h);
            }
            v.one=null;poses.push(variation.size);for(const h of variation)hash.add(h);
          }
          V.setBase(v,'idle');v.t=0;
          ctx.clearRect(0,0,c.width,c.height);V.draw(ctx,v,150,225,1,0,1);
          grid.fillStyle=['#243745','#2c2839','#26303e','#283436'][row];grid.fillRect(i*N,row*N,N,N);
          grid.imageSmoothingEnabled=false;grid.drawImage(c,i*N+2,row*N+1,124,112);
          grid.font='11px sans-serif';grid.textAlign='center';grid.fillStyle='#ffedcd';grid.fillText(name,i*N+64,row*N+122);
          result.push([name,v.cls,poses,hash.size]);
        }
      }
      window.enemySheet=sheet.toDataURL();return result;
    }""",sets)
    assert len(checks)==20 and all(len(v)==4 and min(v[2])>=2 and v[3]>=5 for v in checks),checks
    import base64
    (out/"Zagin-Enemies.png").write_bytes(base64.b64decode(page.evaluate("()=>enemySheet.split(',')[1]")))
    for name,i,foe,prefix in [("mines",2,"fore","mine"),("temple",4,"naga","temple"),("crypt",4,"lord","crypt")]:
        result=page.evaluate("""([dun,i,foe])=>{
          const X=__T;X.getG().tut=true;X.start(3,{dun,seed:68412});const S=X.getS();S.room=i;
          X.spawnRoom();frames(65);return S.enemies.find(e=>e.t===foe)?.v?.cls;
        }""",[name,i,foe])
        assert result==f"{prefix}-{foe}",(name,result)
        page.screenshot(path=out/f"{name}.png")
    assert not errors,errors
    print("20 native enemy/companion atlases: visible idle, movement, attack and cast, hard alpha, 3 mobile arenas.")
