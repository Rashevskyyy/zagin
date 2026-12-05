"""Hero folio: mobile/keyboard, tactical unlocks, builds, save roundtrip, actual stat deltas."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

def fits(page, selector):
    assert page.locator(selector).evaluate("(e) => e.scrollHeight <= e.clientHeight + 1"), page.locator(selector).evaluate("(e) => [e.scrollHeight,e.clientHeight]")

root = Path(__file__).resolve().parents[1]
out = root / ".test/hero-folio"
out.mkdir(parents=True, exist_ok=True)
URL = (root / "dist/index.html").as_uri()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None, args=["--no-sandbox"])
    for w, h, mobile in ((320, 568, True), (390, 844, True), (1440, 900, False)):
        page = browser.new_page(viewport={"width": w, "height": h}, has_touch=mobile)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("window.__ZTEST=true")
        page.goto(URL)
        page.wait_for_function("() => __T.ZV()")
        page.locator("#spots [data-p=heroes]").click()
        fits(page,"#heroes")
        assert page.locator("#party .hero").count()==7
        page.locator("#party [data-h=tank]").click()
        sheet = page.locator("#sheet")
        assert sheet.is_visible() and page.locator("#shPt").is_visible()
        assert page.locator('#shTab-skills').get_attribute('aria-pressed') == 'true'
        assert page.locator('#shPt').evaluate("el=>el.decode().then(()=>el.naturalHeight>=48)")
        page.locator('#heroNext').click()
        assert 'Жриця' in page.locator('#shName').inner_text()
        page.locator('#heroPrev').click()
        assert 'Страж' in page.locator('#shName').inner_text()
        page.locator('#shTab-talents').click()
        assert page.locator(".tal:disabled").count() == 3
        fits(page,"#sheet")
        assert "Переможи в Копальнях" in sheet.inner_text()
        assert page.locator("#shStats .hs-metric").count() == 3
        page.locator("[data-tier='2']").click()
        assert "Відкрий ключ 8" in sheet.inner_text()
        page.evaluate("() => {const g=__T.getG();g.best.mines={L:1,timed:false};g.tut=true;__T.save()}")
        page.locator("#back").click()
        page.locator("#party [data-h=tank]").click()
        assert page.locator(".tal:not(:disabled)").count() == 3
        opt = page.locator('.tal[data-tj="1"]')
        if mobile:
            opt.tap()
        else:
            opt.focus()
            page.keyboard.press("Enter")
        assert opt.get_attribute("aria-pressed") == "true"
        assert page.evaluate("() => __T.getG().tal['tank.def'][0]") == 1
        assert page.evaluate("() => document.querySelector('#sheet').scrollWidth <= innerWidth")
        fits(page,"#sheet")
        assert page.locator(".tal").evaluate_all("(els) => els.every(e => e.scrollWidth <= e.clientWidth+1 && e.offsetHeight >= 44 && parseFloat(getComputedStyle(e.querySelector('small')).fontSize) >= 13)")
        if w in (390, 1440):
            page.locator("#sheet").evaluate("(el) => el.scrollTop=0")
            page.screenshot(path=out / ("Talents-Mobile.png" if mobile else "Talents-Desktop.png"))
        page.locator('#shSpec [data-spec="tank.fury"]').click()
        assert 'Спрага крові' in sheet.inner_text()
        assert page.locator('.tal[aria-pressed=true]').count() == 0
        page.locator('#shSpec [data-spec="tank.def"]').click()
        assert opt.get_attribute("aria-pressed") == "true"
        page.locator("#shTab-skills").click()
        assert page.locator("#shSkills li").count() == 3
        page.locator("#shMore").click()
        assert "Відновлення переривання" in page.locator("#peekBody").inner_text()
        page.keyboard.press("Escape")
        assert not page.locator("#peek").is_visible()
        page.evaluate("""() => {
          const X=__T,g=X.getG(),it=JSON.parse(JSON.stringify(g.eq.tank.armor));
          Object.assign(it,{id:'talent-e2e',r:'b',ip:160,aff:[],asp:null,myth:null});
          g.bag.push(it);
          for(let i=0;i<7;i++)g.bag.push({...it,id:"talent-extra-"+i,ip:30+i});
        }""")
        page.locator("#back").click()
        page.locator("#party [data-h=tank]").click()
        hp0 = page.locator(".hs-metric b").first.inner_text()
        page.locator("#shTab-gear").click()
        page.locator('#shGearTabs [data-gear="bag"]').click()
        assert page.locator("#shBag .gear-card").count()==6
        fits(page,"#sheet")
        page.locator('#shPager [data-page="1"]').click()
        assert page.locator("#shBag .gear-card").count()==2
        page.locator('#shPager [data-page="-1"]').click()
        page.locator('#shBag [data-peek="talent-e2e"]').click()
        assert "Здоров’я: +" in page.locator("#peekBody .diff").inner_text()
        page.locator("#peekBody [data-act=eq]").click()
        assert not page.locator("#peek").is_visible()
        assert page.locator(".hs-metric b").first.inner_text() != hp0
        if w==320:
            page.evaluate("() => {__T.getG().maxLvl=8}")
            for role in ("tank","heal","rogue","hunt","mage","seer"):
                page.locator("#back").click()
                page.locator(f"#party [data-h={role}]").click()
                for spec in (0,1):
                    page.locator("#shSpec button").nth(spec).click()
                    for tier in range(3):
                        page.locator(f'#shTiers [data-tier="{tier}"]').click()
                        fits(page,"#sheet")
                page.locator("#shSpec button").first.click()
        page.wait_for_timeout(450)
        page.reload()
        page.locator("#spots [data-p=heroes]").click()
        page.locator("#party [data-h=tank]").click()
        assert opt.get_attribute("aria-pressed") == "true"
        assert not errors, errors
        page.close()
    print("Folio passed: 320px, 390px, desktop; touch/keyboard, unlock, spec isolation, stats comparison and reload.")
