"""One real unlock/swap and deterministic proof of both new kits and two genuine talent paths."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / ".test/specializations"
out.mkdir(parents=True, exist_ok=True)
init = """globalThis.__ZTEST=true;let next,t=0;
window.requestAnimationFrame=f=>{next=f;return 1};
window.frames=n=>{while(n--&&next){const f=next;next=null;t+=34;f(t)}};
let seed=817;
Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    page = browser.new_page(viewport={"width":320,"height":568},has_touch=True,device_scale_factor=3)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.add_init_script(init)
    page.goto((root/"dist/index.html").as_uri())
    page.wait_for_function("() => globalThis.__T?.ZV()")
    page.locator('#spots [data-p="heroes"]').tap()
    page.locator('#party [data-h="rune"]').tap()
    assert page.locator("#shParty").is_disabled()
    assert "після копалень" in page.locator("#shPow").inner_text().lower()

    page.evaluate("""() => {
      const X=__T,G=X.getG();G.tut=true;X.start(1,{dun:'mines',seed:714});
      const S=X.getS();S.room=S.rooms.length-1;X.spawnRoom();S.t=105;
      for(const e of S.enemies)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
      frames(100);
    }""")
    assert page.locator("#res").is_visible()
    assert "Рунар" in page.locator("#rTip").inner_text()
    page.locator("#talUnlock").tap()
    page.locator('#party [data-h="rune"]').tap()
    assert not page.locator("#shParty").is_disabled()
    page.locator("#shParty").tap()
    assert page.locator('#peek [data-swap="mage"]').is_visible()
    assert not page.locator('#peek [data-swap="heal"]').count()
    page.locator('#peek [data-swap="mage"]').tap()
    assert page.locator("#shPow").inner_text().lower()=="у загоні"
    page.reload()
    page.wait_for_function("() => globalThis.__T?.getG().party.includes('rune')")
    page.locator('#spots [data-p="heroes"]').tap()
    page.screenshot(path=out/"Zagin-Roster-7.png",scale="css")

    page.evaluate("()=>{__T.getG().maxLvl=3;__T.getG().tal={'tank.def':[0,null,null]};__T.save()}")
    page.locator('#party [data-h="tank"]').tap()
    page.locator('#shTab-talents').tap()
    page.locator('#shTiers [data-tier="3"]').tap()
    early=page.locator('[data-mastery="def_rampart"]')
    deep=page.locator('[data-mastery="def_cordon"]')
    assert early.is_enabled() and deep.is_disabled()
    early.tap()
    assert early.get_attribute("aria-pressed")=="true"
    page.screenshot(path=out/"Zagin-Talent-Links.png",scale="css")
    assert page.evaluate("""() => {
      const X=__T,G=X.getG();X.start(3,{dun:'mines',seed:714});
      const S=X.getS(),h=S.heroes.find(o=>o.role==='tank'),e=S.enemies[0];
      h.x=e.x;h.y=e.y+45;h.tgt=e;h.skT=[0,50];X.castSkills(h);
      const old=S.heroes.every(a=>a.masterWard?.n>0&&a.masterWard.until===5);
      const st=S.st.hab[h.role]['Спільний рубіж (щит)']||0;
      h.skT[0]=0;X.castSkills(h);
      return old&&st>0&&S.st.hab[h.role]['Спільний рубіж (щит)']===st;
    }""")
    assert page.evaluate("""() => {
      const X=__T,G=X.getG();G.maxLvl=5;G.tal['tank.def']=[1,2,null];
      if(X.chosenMastery('tank.def'))return false;
      G.masteries['tank.def']='def_cordon';X.start(3,{dun:'mines',seed:714});
      const S=X.getS(),h=S.heroes.find(o=>o.role==='tank'),e=S.enemies[0];
      h.x=e.x;h.y=e.y+40;for(const o of S.heroes)o.kickCd=o===h?0:100;
      e.cast={t:0,dur:2,kick:true};X.kick();const ward=h.masterWard?.n;
      if(!ward||S.kicks!==1)return false;
      const hp=h.hp;X.dmgHero(h,12,false,e);if(h.hp!==hp||h.masterWard.n>=ward)return false;
      S.t=6;X.dmgHero(h,12,false,e);
      return S.heroes.every(a=>a.masterWard?.until===5)&&h.hp<hp;
    }""")
    assert page.evaluate("""() => {
      const X=__T,G=X.getG();G.spec.rune='rune.sigil';X.start(3,{dun:'mines',seed:714});
      const S=X.getS(),h=S.heroes.find(o=>o.role==='rune'),e=S.enemies[0],ally=S.heroes.find(o=>o!==h);
      h.x=e.x;h.y=e.y+110;h.tgt=e;e.hp=e.max=2000;
      if(!X.trySkill(h,'runestamp')||!X.activeRune(e,h))return false;
      X.dealDmg(e,3,h,{nocrit:true});if(!X.activeRune(e,h))return false;
      X.dealDmg(e,3,ally,{nocrit:true});if(X.activeRune(e,h)||!(S.st.ab.rune['Спалах печатки']>0))return false;
      X.trySkill(h,'runestamp');const hp=e.hp;X.doUlt(h);
      return e.hp<hp&&!X.activeRune(e,h)&&S.st.ab.rune['Рунічна нова']>0;
    }""")
    assert page.evaluate("""() => {
      const X=__T,G=X.getG();G.spec.rune='rune.vow';G.party=['tank','rune','rogue','hunt','mage'];
      X.start(3,{dun:'mines',seed:714});
      const S=X.getS(),h=S.heroes.find(o=>o.role==='rune'),[a,b]=S.heroes.filter(o=>o!==h);
      a.hp=a.max*.3;b.hp=b.max*.45;
      if(!X.trySkill(h,'runeward')||a.shield<=0)return false;
      const hp=b.hp;X.trySkill(h,'runemend');
      if(b.hp<=hp)return false;
      X.doUlt(h);
      return S.heroes.every(o=>o.shield>0)&&S.st.hab.rune['Маяк обітниці']>0;
    }""")
    assert not errors,errors
    print("Runar unlock + role-safe swap + reload, both masteries, timed absorption, both rune roles passed.")
