"""Engine smoke checks, real browser channels, touch/DPR/orientation and no-JS."""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:3159"
OUT=Path("docs/screenshots/v2")
results=[]

with sync_playwright() as p:
    for name,engine,kwargs in [("chrome",p.chromium,{"channel":"chrome","args":["--use-angle=swiftshader"]}),("msedge",p.chromium,{"channel":"msedge","args":["--use-angle=swiftshader"]}),("firefox",p.firefox,{}),("webkit",p.webkit,{})]:
        browser=engine.launch(headless=True,**kwargs)
        errors=[]
        page=browser.new_page(viewport={"width":1366,"height":768})
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(BASE,wait_until="networkidle")
        page.wait_for_timeout(900)
        fallback=page.locator(".hero-fallback").count()>0
        opening=page.locator("[data-ribbon-line-one]").evaluate("e=>e.style.transform")
        if not fallback:
            page.mouse.wheel(0,2500)
            page.wait_for_timeout(1500)
            moving=page.locator("[data-ribbon-line-one]").evaluate("e=>e.style.transform")
            assert moving!=opening,(name,"ribbon does not advance")
            page.keyboard.press("Home")
            page.wait_for_timeout(1500)
            assert page.evaluate("scrollY") < 50
            page.locator(".hero-skip").click()
        else: page.locator(".fallback-project-link").click()
        assert page.locator(".project-row").count()==7
        if page.locator(".project-track-cinematic").count():
            page.get_by_role("button",name="Go to project 7:",exact=False).click()
            page.wait_for_function("!document.querySelectorAll('.project-row')[6].inert",timeout=8000)
            assert not page.locator(".project-row").nth(6).evaluate("e=>e.inert")
        page.locator("#technologies").scroll_into_view_if_needed()
        page.get_by_role("button",name="Preview Laravel",exact=True).focus()
        assert page.locator(".featured-caption").inner_text().startswith("Laravel")
        page.wait_for_function("Array.from(document.querySelectorAll('.technology-matrix img')).every(e=>e.complete&&e.naturalWidth)")
        assert not errors,(name,errors)
        desktop={"engine":name,"version":browser.version,"desktopWebGL":not fallback,"errors":errors}
        page.close()
        # DPR 2 + touch, orientation and toolbar-height approximation; not real iOS.
        context=browser.new_context(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True)
        mobile=context.new_page()
        mobile.goto(BASE,wait_until="networkidle")
        mobile.wait_for_timeout(500)
        mobile_fallback=mobile.locator(".hero-fallback").count()>0
        if not mobile_fallback:
            for progress in (.15,.5,.85):
                mobile.evaluate("p=>scrollTo(0,(document.querySelector('.hero-track').offsetHeight-document.querySelector('.hero-stage').clientHeight)*p)",progress)
                mobile.wait_for_timeout(400)
                assert mobile.locator(".hero-skip").evaluate("e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}")
            mobile.locator(".hero-skip").tap()
        mobile.locator("#technologies").scroll_into_view_if_needed()
        mobile.get_by_role("button",name="Preview PHP",exact=True).tap()
        assert mobile.locator(".featured-caption").inner_text().startswith("PHP")
        context.route('https://**/*',lambda route:route.fulfill(status=200,content_type='text/html',body='<title>Documentation</title>'))
        with context.expect_page() as popup_event:
            mobile.get_by_role('link',name='PHP: open documentation in a new tab',exact=True).tap()
        popup=popup_event.value
        popup.wait_for_load_state('domcontentloaded')
        assert popup.url=='https://www.php.net/'
        popup.close()
        desktop['touchDocumentationTab']='pass'
        for width,height in [(844,390),(390,760),(390,844)]:
            mobile.set_viewport_size({"width":width,"height":height})
            mobile.wait_for_timeout(200)
            assert mobile.evaluate("document.documentElement.scrollWidth-innerWidth")<=2,(name,width)
        (OUT/name).mkdir(parents=True,exist_ok=True)
        mobile.screenshot(path=str(OUT/name/"touch-technologies.png"),animations="disabled")
        desktop["touchDPR2"]="pass"
        context.close()
        nojs=browser.new_page(java_script_enabled=False,viewport={"width":390,"height":844})
        nojs.goto(BASE,wait_until="networkidle")
        assert nojs.locator(".project-row").count()==7
        assert nojs.locator(".skill-row").count()==12
        assert nojs.locator(".hero-track").evaluate("e=>e.offsetHeight<=innerHeight+2")
        assert nojs.locator('.reading-phrase').evaluate_all("els=>els.length>0&&els.every(e=>getComputedStyle(e).color==='rgb(232, 232, 232)')")
        nojs.close()
        desktop["noJS"]="pass"
        results.append(desktop)
        browser.close()
        print(json.dumps(desktop),flush=True)
    (OUT/"cross-browser-results.json").write_text(json.dumps(results,indent=2))
