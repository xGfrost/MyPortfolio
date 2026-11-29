"""Focused behavior assertions, first run against the V1 implementation."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width":390,"height":844})
    page.goto("http://127.0.0.1:3159", wait_until="networkidle")
    page.locator("#about").scroll_into_view_if_needed()
    photo_filter = page.locator(".about-portrait img").evaluate("el=>getComputedStyle(el).filter")
    print("About filter:", photo_filter)
    assert photo_filter in ("none", "grayscale(0)"), "Portrait must be full color without hover"
    browser.close()
