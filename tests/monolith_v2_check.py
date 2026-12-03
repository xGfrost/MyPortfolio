import os
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = os.getenv("MONOLITH_TEST_BASE", "http://127.0.0.1:3239/?monolith-v2=20261202k")
OUT = Path(os.getenv("MONOLITH_OUTPUT_DIR", "docs/screenshots/monolith-v2"))
OUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, args=["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"])
    context = browser.new_context(viewport={"width": 1440, "height": 900}, record_video_dir=str(OUT), record_video_size={"width": 960, "height": 600})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(BASE, wait_until="domcontentloaded")
    page.wait_for_selector(".monolith-opening")
    try:
        page.wait_for_selector(".hero-track[data-monolith='done']", timeout=30000)
    except Exception:
        print("intro diagnostic", page.locator(".hero-track").get_attribute("data-monolith"), page.locator(".monolith-opening").get_attribute("data-time") if page.locator(".monolith-opening").count() else "gone", errors, flush=True)
        raise
    assert page.locator(".monolith-opening").count() == 0
    assert page.locator(".site-header").is_visible()
    assert page.locator(".hero-headline").is_visible()
    assert page.locator(".ribbon-canvas").is_visible()
    assert page.locator(".project-row").count() == 7
    assert page.locator(".technology-matrix a.skill-row").count() == 12
    assert not errors, errors
    page.reload(wait_until="networkidle")
    page.wait_for_selector(".monolith-opening")
    page.get_by_role("button", name="Skip Intro").click()
    page.wait_for_selector(".hero-track[data-monolith='done']")
    desktop_video = page.video
    context.close()
    desktop_video.save_as(str(OUT / "desktop-sequence.webm"))
    desktop_video.delete()

    skipped = browser.new_context(viewport={"width": 1440, "height": 900})
    skip_page = skipped.new_page()
    skip_page.goto(BASE, wait_until="networkidle")
    skip_page.get_by_role("button", name="Skip Intro").click()
    skip_page.wait_for_selector(".hero-track[data-monolith='done']")
    assert skip_page.locator(".monolith-opening").count() == 0
    skipped.close()

    reduced = browser.new_context(reduced_motion="reduce")
    reduced_page = reduced.new_page()
    reduced_page.goto(BASE, wait_until="networkidle")
    assert reduced_page.locator(".monolith-opening").count() == 0
    assert reduced_page.locator(".hero-stage").is_visible()
    reduced.close()

    failed = browser.new_context()
    failed.add_init_script("""(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
        return original.call(this, type, ...args);
      };
    })();""")
    failed_page = failed.new_page()
    failed_page.goto(BASE, wait_until="networkidle")
    failed_page.wait_for_selector(".monolith-opening[data-fallback='true']")
    assert failed_page.locator(".monolith-poster").is_visible()
    failed_page.screenshot(path=str(OUT / "webgl-fallback.png"))
    failed_page.get_by_role("button", name="Skip Intro").click()
    failed_page.wait_for_selector(".hero-track[data-monolith='done']")
    assert failed_page.locator(".hero-stage").is_visible()
    failed.close()

    lost = browser.new_context(viewport={"width": 1280, "height": 800})
    lost_page = lost.new_page()
    lost_page.goto(BASE, wait_until="networkidle")
    lost_page.wait_for_selector(".monolith-opening")
    supported = lost_page.locator(".monolith-canvas").evaluate("""canvas => {
      const gl = canvas.getContext('webgl2');
      const ext = gl && gl.getExtension('WEBGL_lose_context');
      if (!ext) return false;
      ext.loseContext();
      return true;
    }""")
    if supported:
        lost_page.wait_for_selector(".monolith-opening[data-fallback='true']")
        assert lost_page.locator(".monolith-poster").is_visible()
    print("WebGL context-loss extension available:", supported)
    lost_page.get_by_role("button", name="Skip Intro").click()
    lost_page.wait_for_selector(".hero-track[data-monolith='done']")
    lost.close()

    mobile = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, record_video_dir=str(OUT), record_video_size={"width": 390, "height": 844})
    mobile_page = mobile.new_page()
    mobile_page.goto(BASE, wait_until="networkidle")
    mobile_page.wait_for_selector(".monolith-opening")
    mobile_page.wait_for_timeout(2200)
    mobile_page.screenshot(path=str(OUT / "mobile-welcome.png"))
    mobile_page.wait_for_selector(".hero-track[data-monolith='done']", timeout=10000)
    mobile_page.screenshot(path=str(OUT / "mobile-arrival.png"))
    assert mobile_page.locator(".site-header").is_visible()
    mobile_page.get_by_role("button", name="Open menu").click()
    assert mobile_page.get_by_role("navigation", name="Mobile navigation").is_visible()
    mobile_page.keyboard.press("Escape")
    mobile_video = mobile_page.video
    mobile.close()
    mobile_video.save_as(str(OUT / "mobile-sequence.webm"))
    mobile_video.delete()
    browser.close()
print("monolith-v2: desktop, replay, skip, reduced motion, mobile passed")
