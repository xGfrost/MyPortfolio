"""Verify the V3 poster and its path back to the live hero without WebGL."""

import os
from pathlib import Path

from playwright.sync_api import sync_playwright


base = os.getenv("MONOLITH_TEST_BASE", "http://127.0.0.1:3282/")
out = Path("docs/screenshots/monolith-v3/webgl-fallback.png")
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1100, "height": 705})
    context.add_init_script("""(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
        return original.call(this, type, ...args);
      };
    })();""")
    page = context.new_page()
    page.goto(base, wait_until="domcontentloaded")
    page.wait_for_selector(".monolith-opening[data-fallback='true']")
    page.wait_for_function("() => Number(document.querySelector('.monolith-opening')?.dataset.time || 0) >= 2.75")
    assert page.locator(".monolith-poster").is_visible()
    assert page.get_by_text("MY PORTFOLIO.").is_visible()
    page.screenshot(path=str(out))
    page.get_by_role("button", name="Skip Intro").click()
    page.wait_for_selector('.hero-track[data-monolith="done"]')
    assert page.locator(".hero-headline").is_visible()
    context.close()
    browser.close()
print("V3 fallback poster and Skip Intro passed")
