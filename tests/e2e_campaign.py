"""Follow campaign buttons in the standalone production build; inject only combat outcomes."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / ".test/release-rc"
out.mkdir(parents=True, exist_ok=True)
init = """globalThis.__ZTEST=true;
 let next, now=0;
 window.requestAnimationFrame=f=>{next=f;return 1};
 window.frames=n=>{while(n--&&next){const f=next;next=null;now+=33;f(now)}};
 let seed=8735;
 Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};"""

def wrap_result(page, result):
    page.evaluate("""result=>{
      const X=__T,S=X.getS();
      S.room=S.rooms.length-1;X.spawnRoom();
      if(S.tut){S.tut.step=null;S.tut.done={intro:true,kick:true,ult:true,drag:true,hero:true,mark:true,soak:true,part:true};S.paused=false}
      frames(3);
      if(result==='fail'){S.result='fail';S.over=.025;frames(4);return}
      if(result==='done')S.t=S.limit+5;
      for(const e of S.enemies)X.dealDmg(e,e.hp+1,null,{nocrit:true,quiet:true});
      frames(65);
    }""",result)
    assert page.locator('#res').is_visible()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN") or None)
    for w,h in [(320,568),(390,844)]:
        page=browser.new_page(viewport={"width":w,"height":h},device_scale_factor=2,has_touch=True)
        page.add_init_script(init)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.goto((root/"dist/index.html").as_uri())
        page.wait_for_function("() => __T.ZV()")
        assert page.evaluate("()=>__T.getG().story") == 0
        page.locator("#storyOpen").click()
        assert page.locator("#storyStages [data-state=locked]").count()==2
        page.locator("#storyGo").click()
        assert page.evaluate("()=>[__T.getS().dun,__T.getS().L,__T.getS().training]")==["mines",1,True]
        wrap_result(page,"timed")
        assert "РОЗДІЛ 1" in page.locator("#rStory").inner_text()
        assert page.evaluate("()=>__T.getG().story")==1

        # Out-of-order wins and failed, too-low keys must not advance the arc.
        page.evaluate("()=>__T.start(3,{dun:'crypt',seed:714})")
        wrap_result(page,"timed")
        assert page.locator("#rStory").is_hidden()
        page.evaluate("()=>__T.start(1,{dun:'temple',seed:714})")
        wrap_result(page,"timed")
        assert page.evaluate("()=>__T.getG().story")==1

        page.reload()
        page.wait_for_function("() => __T.ZV()")
        page.locator("#storyOpen").click()
        page.locator("#storyGo").click()
        assert page.evaluate("()=>[__T.getS().dun,__T.getS().L]")==["temple",2]
        wrap_result(page,"fail")
        assert page.evaluate("()=>__T.getG().story")==1
        page.locator("#toHub").click()
        page.locator("#storyOpen").click()
        page.locator("#storyGo").click()
        wrap_result(page,"done")
        assert page.evaluate("()=>__T.getG().story")==2
        assert "Печатка" in page.locator("#rStory").inner_text()
        page.locator("#rStoryNext").click()
        assert page.locator("#storyStages [data-state=done]").count()==2
        if w==390:
            page.screenshot(path=out/"Zagin-Campaign.png",animations="disabled")
        page.locator("#storyGo").click()
        assert page.evaluate("()=>[__T.getS().dun,__T.getS().L]")==["crypt",3]
        essence=page.evaluate("()=>__T.getG().mat.ess")
        wrap_result(page,"timed")
        assert "КАМПАНІЮ ЗАВЕРШЕНО" in page.locator("#rStory").inner_text()
        assert page.evaluate("()=>[__T.getG().story,__T.getG().mat.ess]")==[3,essence+2]
        if w==390:
            page.screenshot(path=out/"Zagin-Campaign-Finale.png",animations="disabled")
        page.locator("#rStoryNext").click()
        assert page.locator("#hub").is_visible()
        page.reload()
        page.wait_for_function("() => __T.ZV()")
        assert "3/3" in page.locator("#storyOpen").inner_text()
        page.evaluate("()=>__T.start(3,{dun:'crypt',seed:714})")
        wrap_result(page,"timed")
        assert page.evaluate("()=>__T.getG().mat.ess")==essence+2
        assert page.locator("#rStory").is_hidden()
        page.evaluate("""()=>{const G=__T.getG();delete G.story;__T.save()}""")
        page.reload()
        page.wait_for_function("() => __T.ZV()")
        assert page.evaluate("()=>[__T.getG().story,!!__T.getG().best.mines,!!__T.getG().best.crypt]")==[1,True,True]
        assert not errors,errors
        page.close()
    print("Campaign passed: fresh tutorial, all chapter doors, overtime, failure, legacy save, final reward once, keys, 320/390px touch.")
