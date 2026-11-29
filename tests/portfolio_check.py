import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3159"
OUT = Path("docs/screenshots/v2/legacy-regression")
OUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"])
    errors = []
    console_errors = []
    bad_responses = []
    page = browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda message: console_errors.append(message.text) if message.type == "error" else None)
    page.on("response", lambda response: bad_responses.append({"status": response.status, "url": response.url}) if response.status >= 400 else None)
    page.add_init_script("""
      window.__vitals = {lcp: 0, cls: 0, maxEventDuration: 0};
      new PerformanceObserver(list => { for (const e of list.getEntries()) window.__vitals.lcp = e.startTime; }).observe({type:'largest-contentful-paint', buffered:true});
      new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__vitals.cls += e.value; }).observe({type:'layout-shift', buffered:true});
      try { new PerformanceObserver(list => { for (const e of list.getEntries()) window.__vitals.maxEventDuration = Math.max(window.__vitals.maxEventDuration, e.duration); }).observe({type:'event', buffered:true, durationThreshold:16}); } catch {}
    """)
    page.goto(BASE, wait_until="networkidle")
    page.wait_for_timeout(1200)
    assert page.title() == "Muhammad Fadel Akbar | Backend Developer"
    assert page.locator(".project-row").count() == 7
    assert page.locator(".skill-row").count() == 12
    assert "Hello! My name is Muhammad Fadel Akbar" in page.locator("#about").inner_text()
    assert page.locator('a[href="mailto:fadelakbar528@gmail.com"]').count() >= 1
    assert page.locator('a[href="https://github.com/xGfrost"]').count() >= 1
    assert page.locator(".ribbon-canvas").count() == 1
    expected_projects = ["Helvi", "Annect", "Flexica", "SIAGA", "Legal Text Analyzer", "BPBD", "PUSH (Platform for Upholding Socio-cultural Heritage)"]
    assert page.locator(".project-copy h3").all_inner_texts() == expected_projects
    expected_links = ["https://github.com/xGfrost/projectAF.git", "https://annect.vercel.app/", "https://flexica.vercel.app/", "https://siaga.bedaind.com/", "https://judge-sentiment-analysis.vercel.app/", "https://bpbd.baubaukota.go.id/", "https://push-indonesia.vercel.app/"]
    assert page.locator(".project-image").evaluate_all("(els) => els.map(el => el.href)") == expected_links
    page.screenshot(path=str(OUT / "after-desktop-hero.png"), animations="disabled", timeout=60000)

    track = page.locator(".hero-track")
    track_height = track.evaluate("(el) => el.offsetHeight")
    page.evaluate("(y) => { document.documentElement.style.scrollBehavior='auto'; window.scrollTo(0,y); }", track_height * .28)
    page.wait_for_timeout(900)
    forward = page.locator("[data-ribbon-line-one]").evaluate("(el) => el.style.transform")
    assert page.locator(".hero-skip").evaluate("(el) => getComputedStyle(el).opacity") == "1"
    page.screenshot(path=str(OUT / "after-desktop-ribbon.png"), animations="disabled", timeout=60000)
    page.evaluate("(y) => window.scrollTo(0,y)", track_height * .9)
    page.wait_for_timeout(900)
    grid = page.locator("[data-ribbon-line-one]").evaluate("(el) => el.style.transform")
    page.screenshot(path=str(OUT / "after-desktop-grid.png"), animations="disabled", timeout=60000)
    page.evaluate("window.scrollTo(0,0)")
    page.wait_for_timeout(900)
    reverse = page.locator("[data-ribbon-line-one]").evaluate("(el) => el.style.transform")
    print("debug errors:", json.dumps({"page": errors, "console": console_errors, "responses": bad_responses}))
    assert forward != grid and reverse != grid, (forward, grid, reverse)
    print("scroll transforms:", json.dumps({"forward": forward, "grid": grid, "reverse": reverse}))
    page.locator(".hero-skip").click()
    assert page.evaluate("location.hash") == "#projects"
    assert page.locator("#projects").evaluate("(el) => Math.abs(el.getBoundingClientRect().top) < 150")
    page.evaluate("window.scrollTo(0,0)")

    widths = [360, 390, 430, 768, 1024, 1440, 1920]
    layouts = []
    for width in widths:
        page.set_viewport_size({"width": width, "height": 900})
        page.wait_for_timeout(300)
        overflow = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        assert overflow <= 2, (width, overflow)
        layouts.append({"width": width, "overflow": overflow})
        if width == 390:
            page.screenshot(path=str(OUT / "after-mobile-hero.png"), animations="disabled", timeout=60000)
            page.get_by_role("button", name="Open menu").click()
            assert page.get_by_role("navigation", name="Mobile navigation").is_visible()
            page.keyboard.press("Escape")
            page.get_by_role("navigation", name="Mobile navigation").wait_for(state="detached")
    print("layouts:", json.dumps(layouts))
    page.set_viewport_size({"width": 1440, "height": 900})
    page.get_by_role("link", name="Work", exact=True).click()
    page.wait_for_function("Math.abs(document.getElementById('projects').getBoundingClientRect().top) < 150",timeout=5000)
    assert page.locator("#projects").evaluate("(el) => Math.abs(el.getBoundingClientRect().top) < 150")
    page.screenshot(path=str(OUT / "after-desktop-projects.png"), animations="disabled", timeout=60000)
    page.get_by_role("link", name="About", exact=True).click()
    page.wait_for_function("Math.abs(document.getElementById('about').getBoundingClientRect().top) < 150",timeout=5000)
    assert page.locator("#about").evaluate("(el) => Math.abs(el.getBoundingClientRect().top) < 150")
    page.screenshot(path=str(OUT / "after-desktop-about.png"), animations="disabled", timeout=60000)

    mobile_work = browser.new_page(viewport={"width": 390, "height": 844})
    mobile_work.goto(BASE, wait_until="networkidle")
    mobile_work.get_by_role("button", name="Open menu").click()
    mobile_work.get_by_role("navigation", name="Mobile navigation").get_by_role("link", name="Work").click()
    mobile_work.wait_for_function("Math.abs(document.getElementById('projects').getBoundingClientRect().top) < 150", timeout=4000)
    mobile_work.screenshot(path=str(OUT / "after-mobile-projects.png"), animations="disabled", timeout=60000)
    mobile_work.close()

    reduced = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    reduced.goto(BASE, wait_until="networkidle")
    reduced.wait_for_timeout(500)
    assert reduced.locator(".hero-fallback").count() == 1
    assert reduced.locator(".ribbon-canvas:not([hidden])").count() == 0
    assert reduced.locator(".project-row").count() == 7
    assert reduced.locator(".hero-track").evaluate("(el) => el.offsetHeight <= window.innerHeight + 2")
    reduced.evaluate("window.scrollTo(0, document.getElementById('projects').offsetTop)")
    reduced.wait_for_timeout(300)
    assert reduced.locator(".section-intro").first.evaluate("(el) => getComputedStyle(el).opacity") == "1"
    reduced.screenshot(path=str(OUT / "after-reduced-motion.png"), animations="disabled", timeout=60000)
    reduced.close()

    failed = browser.new_page(viewport={"width": 1440, "height": 900})
    failed.add_init_script("""
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
        return original.call(this, type, ...args);
      };
    """)
    failed.goto(BASE, wait_until="networkidle")
    failed.wait_for_timeout(800)
    assert failed.locator(".hero-fallback").count() == 1
    assert failed.locator(".project-row").count() == 7
    failed.close()

    media_failed = browser.new_page()
    media_failed.route("**/previews/Helvi.webp", lambda route: route.abort())
    media_failed.goto(BASE, wait_until="networkidle")
    assert media_failed.locator(".project-row").first.locator("h3").inner_text() == "Helvi"
    assert media_failed.locator(".project-row").first.locator("a").first.get_attribute("href") == expected_links[0]
    media_failed.close()

    vitals = page.evaluate("window.__vitals")
    print("vitals:", json.dumps(vitals))
    print("pageerrors:", json.dumps(errors))
    assert not errors, errors
    browser.close()
