"""Production checks for surface typography and full-load replay."""

import os

from playwright.sync_api import sync_playwright


base = os.getenv("MONOLITH_TEST_BASE", "http://127.0.0.1:3290/?monolith-v31=1")


def time_at_least(page, seconds):
    page.wait_for_function(
        "seconds => Number(document.querySelector('.monolith-opening')?.dataset.time || 0) >= seconds",
        arg=seconds,
        timeout=20000,
    )


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        headless=True,
        args=["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"],
    )
    context = browser.new_context(viewport={"width": 1100, "height": 705})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: print("HTTP", response.status, response.url, flush=True) if response.status >= 400 else None)
    page.on("console", lambda message: print("CONSOLE", message.text, flush=True) if message.type == "error" else None)

    page.goto(base, wait_until="domcontentloaded")
    try:
        page.wait_for_selector(".monolith-opening", timeout=12000)
    except Exception:
        print("STATE", page.locator(".hero-track").get_attribute("data-monolith") if page.locator(".hero-track").count() else "no hero", "URL", page.url, "ERRORS", errors, flush=True)
        raise
    assert page.locator(".ribbon-canvas").is_hidden()
    time_at_least(page, 2.7)
    welcome = page.locator(".monolith-welcome")
    assert welcome.is_visible()
    welcome_pose = welcome.evaluate("element => getComputedStyle(element).transform")
    assert welcome_pose.startswith("matrix3d("), welcome_pose
    assert page.locator(".monolith-copy-inner").first.evaluate("element => element.scrollWidth <= element.clientWidth")

    time_at_least(page, 5.4)
    identity = page.locator(".monolith-identity")
    identity_pose = identity.evaluate("element => getComputedStyle(element).transform")
    assert identity_pose.startswith("matrix3d("), identity_pose
    assert identity_pose != welcome_pose
    assert identity.locator(".monolith-copy-inner").evaluate("element => element.scrollWidth <= element.clientWidth")

    time_at_least(page, 7.0)
    rotating_pose = identity.evaluate("element => getComputedStyle(element).transform")
    assert rotating_pose != identity_pose
    time_at_least(page, 8.5)
    assert identity.evaluate("element => getComputedStyle(element).visibility") == "hidden"
    page.wait_for_selector('.hero-track[data-monolith="done"]', timeout=30000)
    assert page.locator(".monolith-canvas").count() == 0
    assert page.locator(".ribbon-canvas").is_visible()

    for attempt in range(3):
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector(".monolith-opening")
        assert page.locator(".hero-track").get_attribute("data-monolith") == "playing"
        page.get_by_role("button", name="Skip Intro").click()
        page.wait_for_selector('.hero-track[data-monolith="done"]')
        assert page.locator(".monolith-opening").count() == 0
        assert page.locator(".site-header").is_visible()

    cdp = context.new_cdp_session(page)
    cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector(".monolith-opening")
    page.get_by_role("button", name="Skip Intro").click()
    page.wait_for_selector('.hero-track[data-monolith="done"]')
    cdp.detach()

    page.get_by_role("link", name="About", exact=True).click()
    assert page.locator(".monolith-opening").count() == 0
    assert page.locator(".hero-track").get_attribute("data-monolith") == "done"
    assert not errors, errors
    new_tab = context.new_page()
    new_tab.goto(base, wait_until="domcontentloaded")
    new_tab.wait_for_selector(".monolith-opening")
    new_tab.get_by_role("button", name="Skip Intro").click()
    new_tab.wait_for_selector('.hero-track[data-monolith="done"]')
    new_tab.close()
    context.close()

    reduced = browser.new_context(reduced_motion="reduce")
    reduced_page = reduced.new_page()
    reduced_page.goto(base, wait_until="domcontentloaded")
    reduced_page.wait_for_selector('.hero-track[data-monolith="done"]')
    assert reduced_page.locator(".monolith-opening").count() == 0
    reduced.close()
    browser.close()

print("monolith-v3.1 surface, replay, skip, navigation, reduced motion passed")
