"""Run against the current production server before V4 implementation."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)
    page = browser.new_page(viewport={"width":1440,"height":900})
    page.goto("http://127.0.0.1:3159/#contact", wait_until="networkidle")
    slot = page.locator("#contact-heading .rotating-slot")
    assert slot.count() == 1, "V3 only reveals headings; no rotating phrase slot exists"
    first = slot.get_attribute("data-phrase")
    page.wait_for_timeout(6000)
    assert slot.get_attribute("data-phrase") != first, "Heading content does not rotate while stationary"
    browser.close()
