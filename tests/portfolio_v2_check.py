"""Production-capable regression checks. BROWSER=chromium|chrome|msedge|firefox|webkit."""
import json, os, sys, re
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3159"
NAME = os.environ.get("BROWSER", "chromium")
OUT = Path("docs/screenshots/v2") / NAME
OUT.mkdir(parents=True, exist_ok=True)
expected_titles = ["Helvi", "Annect", "Flexica", "SIAGA", "Legal Text Analyzer", "BPBD", "PUSH (Platform for Upholding Socio-cultural Heritage)"]
expected_links = ["https://github.com/xGfrost/projectAF.git", "https://annect.vercel.app/", "https://flexica.vercel.app/", "https://siaga.bedaind.com/", "https://judge-sentiment-analysis.vercel.app/", "https://bpbd.baubaukota.go.id/", "https://push-indonesia.vercel.app/"]
report = {"browser": NAME, "errors": [], "console": [], "requests": [], "viewports": [], "hero": []}

def snap(page, name):
    print("capture:", name, flush=True)
    page.screenshot(path=str(OUT / (name + ".png")), timeout=60000, animations="disabled")

def scroll(page, y):
    page.evaluate("y=>{document.documentElement.style.scrollBehavior='auto';scrollTo(0,y)}", y)
    page.wait_for_timeout(650)

with sync_playwright() as p:
    engine = getattr(p, NAME if NAME in ("firefox", "webkit") else "chromium")
    kwargs = {"headless": True}
    if NAME in ("chrome", "msedge"): kwargs["channel"] = NAME
    if NAME in ("chromium", "chrome", "msedge"): kwargs["args"] = ["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"]
    browser = engine.launch(**kwargs)
    context = browser.new_context(viewport={"width":1440,"height":900}, device_scale_factor=1)
    page = context.new_page()
    page.on("pageerror", lambda e: report["errors"].append(str(e)))
    page.on("console", lambda m: report["console"].append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: report["requests"].append({"status":r.status,"url":r.url}) if r.status >= 400 else None)
    page.add_init_script("""window.__vitals={lcp:0,cls:0,maxEventDuration:0};
    try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__vitals.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});}catch{}
    try{new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.__vitals.cls+=e.value})).observe({type:'layout-shift',buffered:true});}catch{}
    try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__vitals.maxEventDuration=Math.max(window.__vitals.maxEventDuration,e.duration))).observe({type:'event',buffered:true,durationThreshold:16});}catch{}""")
    print("browser:", NAME, flush=True)
    page.goto(BASE, wait_until="networkidle")
    page.wait_for_timeout(700)
    assert page.title() == "Muhammad Fadel Akbar | Backend Developer"
    assert page.locator(".project-copy h3").all_text_contents() == expected_titles
    assert page.locator(".project-image").evaluate_all("els=>els.map(e=>e.href)") == expected_links
    assert page.locator(".skill-row").count() == 12
    assert "Technologies listed in the original portfolio." not in page.locator("body").inner_text()
    assert "FADEL." not in page.locator(".site-header").inner_text()
    assert page.locator(".ribbon-canvas").count() == 1
    assert not page.locator(".ribbon-canvas").evaluate("el=>el.hidden")
    snap(page, "desktop-opening")
    distance = page.locator(".hero-track").evaluate("el=>el.offsetHeight-document.querySelector('.hero-stage').clientHeight")
    transforms=[]
    for progress in [0,.18,.32,.5,.7,.9,1,.4,0]:
        scroll(page, distance*progress)
        transform=page.locator("[data-ribbon-line-one]").evaluate("el=>el.style.transform")
        transforms.append(transform)
        report["hero"].append({"progress":progress,"transform":transform})
        if progress in (.32,.5,.9): snap(page, f"desktop-ribbon-{progress}")
    # Smoothing is frame-based in the preserved Vante implementation. Software
    # WebGL may not settle in a fixed wall time; assert return toward the start.
    assert abs(float(re.search(r"translate3d\(([-.0-9]+)", transforms[-1])[1]) + 50) < 10, transforms
    assert len(set(transforms)) >= 6
    page.locator(".hero-skip").click()
    assert page.evaluate("document.activeElement.id") == "projects"
    assert page.locator("#projects").evaluate("el=>Math.abs(el.getBoundingClientRect().top)<120")
    assert page.locator(".hero-skip").count() == 0
    assert page.locator(".project-track-cinematic").count() == 1
    for index in range(7):
        page.get_by_role("button", name=f"Go to project {index+1}:", exact=False).click()
        page.wait_for_timeout(500)
        article=page.locator(".project-row").nth(index)
        assert not article.evaluate("el=>el.inert")
        rect=article.bounding_box()
        assert abs(rect["x"] - 65) < 100, (index, rect)
        assert article.locator(".text-link").is_visible()
        if index in (0,2,6): snap(page,f"project-{index+1}")
    page.get_by_role("button", name="Previous project", exact=True).click()
    page.wait_for_timeout(500)
    assert not page.locator(".project-row").nth(5).evaluate("el=>el.inert")
    # Pause just after a transition begins: the mostly visible outgoing slide
    # remains active. Focusing a slide action aligns it before keyboard use.
    page.evaluate("()=>{const t=document.querySelector('.project-track');scrollTo(0,t.getBoundingClientRect().top+scrollY+(t.offsetHeight-innerHeight)*.12)}")
    page.wait_for_timeout(400)
    assert not page.locator('.project-row').nth(0).evaluate('e=>e.inert')
    page.locator('.project-row').nth(0).locator('.text-link').focus()
    page.wait_for_timeout(300)
    assert abs(page.locator('.project-row').nth(0).bounding_box()['x']-65)<100
    page.get_by_role("button", name="VIEW AS LIST", exact=False).click()
    assert page.locator(".project-track-cinematic").count() == 0
    assert page.locator(".project-row[inert]").count() == 0
    page.get_by_role("button", name="CINEMATIC VIEW", exact=False).click()
    page.locator("#about").scroll_into_view_if_needed()
    page.wait_for_timeout(1000)
    assert page.locator('.about-portrait img:not([alt=""])').evaluate("el=>getComputedStyle(el).filter") == "none"
    assert page.locator(".about-copy p").count() == 2
    snap(page,"about-color")
    page.locator("#technologies").scroll_into_view_if_needed()
    page.wait_for_timeout(1000)
    page.get_by_role("button", name="Preview Node.js", exact=True).focus()
    page.wait_for_timeout(600)
    assert page.locator('.featured-logo img').evaluate('e=>e.complete&&e.naturalWidth>0')
    snap(page,"technologies-default")
    page.get_by_role("button", name="Preview React", exact=True).focus()
    page.wait_for_timeout(600)
    assert page.locator(".featured-caption").inner_text().startswith("React")
    snap(page,"technologies-selected")
    assert page.locator(".technology-matrix img").evaluate_all("els=>els.every(e=>e.complete&&e.naturalWidth>0)")
    page.locator("#contact").scroll_into_view_if_needed()
    page.wait_for_timeout(1000)
    snap(page,"contact")
    page.locator("#footer").scroll_into_view_if_needed()
    page.wait_for_timeout(800)
    snap(page,"footer")
    report["vitals"]=page.evaluate("window.__vitals")
    # All requested sizes, with touch composition checked throughout the hero.
    for w,h in [(360,800),(390,844),(430,932),(768,1024),(1024,768),(1366,768),(1440,900),(1920,1080),(2560,1440)]:
        page.set_viewport_size({"width":w,"height":h})
        scroll(page,0)
        overflow=page.evaluate("document.documentElement.scrollWidth-innerWidth")
        assert overflow <= 2, (w,h,overflow)
        report["viewports"].append({"width":w,"height":h,"overflow":overflow})
        if w in (360,390,430):
            distance=page.locator(".hero-track").evaluate("el=>el.offsetHeight-document.querySelector('.hero-stage').clientHeight")
            for progress in (0,.2,.4,.65,.85,.98):
                scroll(page,distance*progress)
                assert page.locator(".hero-skip").is_visible()
                assert page.locator(".hero-skip").evaluate("el=>{const r=el.getBoundingClientRect();return r.height>=44&&r.top>document.querySelector('.site-header').getBoundingClientRect().bottom&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}")
                if w==390: snap(page,f"mobile-hero-{progress}")
            page.locator(".hero-skip").click()
            assert page.evaluate("document.activeElement.id") == "projects"
            assert page.locator(".project-track-cinematic").count() == 0
            if w==390:
                snap(page,"mobile-projects")
                page.get_by_role("button", name="Open menu").click()
                page.keyboard.press("Escape")
                page.wait_for_timeout(400)
                assert page.get_by_role("button",name="Open menu").evaluate("el=>document.activeElement===el")
                page.locator("#technologies").scroll_into_view_if_needed()
                page.get_by_role("button",name="Preview NestJS",exact=True).click()
                assert page.locator(".featured-caption").inner_text().startswith("NestJS")
                snap(page,"mobile-technologies")
                page.locator("#footer").scroll_into_view_if_needed()
                snap(page,"mobile-footer")
    # Reduced motion: every project accessible in normal flow, no active canvas.
    reduced=browser.new_page(viewport={"width":390,"height":844},reduced_motion="reduce")
    reduced.goto(BASE,wait_until="networkidle")
    assert reduced.locator(".hero-fallback").count()==1
    assert reduced.locator(".ribbon-canvas").evaluate("el=>el.hidden")
    assert reduced.locator(".hero-track").evaluate("el=>el.offsetHeight<=innerHeight+2")
    assert reduced.locator(".project-row").count()==7
    assert reduced.locator(".project-track-cinematic").count()==0
    assert reduced.locator(".skill-row").count()==12
    reduced.locator("#projects").scroll_into_view_if_needed()
    snap(reduced,"reduced-motion")
    reduced.close()
    # Genuine WebGL failure keeps a short, useful introduction and complete content.
    failed=browser.new_page()
    failed.add_init_script("const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type.includes('webgl'))return null;return orig.call(this,type,...args)}")
    failed.goto(BASE,wait_until="networkidle")
    failed.wait_for_timeout(500)
    assert failed.locator(".hero-fallback").count()==1
    assert failed.locator(".project-row").count()==7
    failed.close()
    assert not report["errors"], report["errors"]
    assert not report["requests"], report["requests"]
    context.close()
    browser.close()
    (OUT/"results.json").write_text(json.dumps(report,indent=2))
    print(json.dumps(report,indent=2))
