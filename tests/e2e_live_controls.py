"""Live camp landmarks and full-size folio, not the standalone prototype."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for w,h in [(320,568),(390,844),(568,320)]:
        page = browser.new_page(viewport={"width":w,"height":h}, has_touch=True, is_mobile=True)
        page.add_init_script("window.__ZTEST=true")
        errors=[]; page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto((root/"dist/index.html").as_uri())
        page.wait_for_function("() => __T.ZV()")
        page.locator('#spots [data-p=heroes]').tap()
        page.locator('#party [data-h=tank]').tap()
        assert page.locator('#shPt').evaluate("(e)=>e.decode().then(()=>e.getBoundingClientRect().height>=60)")
        assert page.locator('#shHeroCount').inner_text()=='1 / 7'
        stage=page.locator('.folio-stage')
        stage.dispatch_event('pointerdown',{'button':0,'pointerId':1,'clientX':260,'clientY':118})
        stage.dispatch_event('pointerup',{'pointerId':1,'clientX':90,'clientY':121})
        assert page.locator('#shName').inner_text()=='Жриця'
        page.locator('#heroPrev').focus()
        page.keyboard.press('ArrowLeft')
        assert page.locator('#shName').inner_text()=='Страж'
        tab=page.locator('#shTab-talents')
        tab.tap()
        assert tab.evaluate("(e)=>getComputedStyle(e).borderImageSource !== 'none'")
        assert page.locator('#shTab-skills').evaluate("(e)=>getComputedStyle(e).borderImageSource === 'none'")
        assert page.locator('#shTiers [data-tier="1"]').get_attribute('data-locked')=='true'
        page.locator('#shTab-gear').tap()
        assert page.locator('#shEq .empty-slot').count()==1
        assert page.locator('#sheet').evaluate("(e)=>e.scrollWidth<=e.clientWidth+1")
        assert not errors, errors
        page.close()
    print("Live folio: swipe, keyboard, selected and locked styles, empty gear slot and landscape sprites passed.")
