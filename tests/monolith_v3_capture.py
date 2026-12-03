"""Capture comparable Monolith frames and full-speed browser recordings."""

import argparse
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument("phase", choices=["pass1", "pass2", "pass2b", "pass3", "final"])
parser.add_argument("--compare-only", action="store_true")
args = parser.parse_args()
root = Path(os.getenv("MONOLITH_CAPTURE_DIR", "docs/screenshots/monolith-v3"))
root.mkdir(parents=True, exist_ok=True)
base = os.getenv("MONOLITH_TEST_BASE", "http://127.0.0.1:3243/?monolith-v3=20261202")


def comparison(browser, phase):
    page = browser.new_page(viewport={"width": 1440, "height": 520})
    html = root / f"{phase}-comparison.html"
    html.write_text(f"""
      <html><head><style>
        * {{box-sizing:border-box}} body {{margin:0;background:#05080d;color:#dce8fa;font:14px Arial,sans-serif}}
        main {{display:flex;gap:20px;padding:20px}}
        figure {{margin:0;width:690px}} img {{display:block;width:690px;height:442px;object-fit:contain;background:#030507}}
        figcaption {{padding:10px 0}}
      </style></head><body><main>
        <figure><img src="approved-reference.png"><figcaption>APPROVED TARGET</figcaption></figure>
        <figure><img src="{phase}-welcome.png"><figcaption>{phase.upper()} CAPTURE</figcaption></figure>
      </main></body></html>
    """, encoding="utf-8")
    page.goto(html.resolve().as_uri(), wait_until="domcontentloaded")
    page.wait_for_function("() => [...document.images].every(image => image.complete && image.naturalWidth > 0)")
    page.screenshot(path=str(root / f"{phase}-comparison.png"), timeout=90000)
    page.close()


if args.compare_only:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, args=["--allow-file-access-from-files"])
        comparison(browser, args.phase)
        browser.close()
    raise SystemExit(0)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, args=["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader", "--allow-file-access-from-files"])
    video_dir = str(root) if args.phase == "final" else None
    context = browser.new_context(
        viewport={"width": 1100, "height": 705},
        record_video_dir=video_dir,
        record_video_size={"width": 690, "height": 442} if video_dir else None,
    )
    page = context.new_page()
    page.on("pageerror", lambda error: print("pageerror:", error, flush=True))
    page.on("console", lambda message: print("console:", message.text, flush=True) if message.type == "error" else None)
    page.on("response", lambda response: print("http:", response.status, response.url, flush=True) if response.status >= 400 else None)
    page.goto(base, wait_until="domcontentloaded")
    try:
        page.wait_for_selector(".monolith-opening", state="attached", timeout=15000)
    except Exception:
        print("intro state:", page.locator(".hero-track").get_attribute("data-monolith") if page.locator(".hero-track").count() else "missing hero", flush=True)
        print("title:", page.title(), "url:", page.url, flush=True)
        raise
    page.wait_for_function("() => Number(document.querySelector('.monolith-opening')?.dataset.time || 0) >= 2.75")
    page.screenshot(path=str(root / f"{args.phase}-welcome.png"), timeout=90000)
    if args.phase == "final":
        page.wait_for_function("() => Number(document.querySelector('.monolith-opening')?.dataset.time || 0) >= 5.3")
        page.screenshot(path=str(root / "final-identity.png"), timeout=90000)
        page.wait_for_selector('.hero-track[data-monolith="done"]', timeout=30000)
        page.screenshot(path=str(root / "final-arrival.png"), timeout=90000)
        comparison(browser, args.phase)
        desktop_video = page.video
        context.close()
        desktop_video.save_as(str(root / "desktop-sequence.webm"))
        desktop_video.delete()

        mobile = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True,
                                     record_video_dir=str(root), record_video_size={"width": 390, "height": 844})
        phone = mobile.new_page()
        phone.goto(base, wait_until="domcontentloaded")
        phone.wait_for_selector('.hero-track[data-monolith="done"]', timeout=30000)
        mobile_video = phone.video
        mobile.close()
        mobile_video.save_as(str(root / "mobile-sequence.webm"))
        mobile_video.delete()
    else:
        comparison(browser, args.phase)
        context.close()
    browser.close()
print(f"Captured {args.phase} at {root}")
