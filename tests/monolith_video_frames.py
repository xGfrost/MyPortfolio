"""Extract review frames from the full-speed browser recording without pausing the live scene."""
from pathlib import Path
import argparse
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--folder", default="docs/screenshots/monolith-v2")
parser.add_argument("--width", type=int, default=960)
parser.add_argument("--height", type=int, default=600)
parser.add_argument("--video", default="desktop-sequence.webm")
parser.add_argument("--prefix", default="desktop")
parser.add_argument("--time-scale", type=float, default=1.0)
args = parser.parse_args()
out = Path(args.folder)
video = (out / args.video).resolve().as_uri()
frames = [
    ("awakening", 1.4), ("welcome-full", 2.1), ("welcome", 3.0), ("identity", 5.4),
    ("transform", 8.6), ("face", 9.8), ("approach", 10.6), ("arrival", 11.5),
    ("handoff-1", 9.9), ("handoff-2", 10.15), ("handoff-3", 10.4),
]
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": args.width, "height": args.height})
    page.goto(video, wait_until="domcontentloaded")
    page.locator("video").wait_for()
    duration = page.locator("video").evaluate("video => video.duration")
    page.locator("video").evaluate("""video => {
      video.pause();
      video.removeAttribute('controls');
      document.body.style.margin = '0';
      document.body.style.background = '#050b10';
      video.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:fill';
    }""")
    for name, second in frames:
        second *= args.time_scale
        if second >= duration:
            continue
        page.locator("video").evaluate("""async (video, second) => {
          video.currentTime = second;
          await new Promise(resolve => video.addEventListener('seeked', resolve, {once:true}));
        }""", second)
        page.screenshot(path=str(out / f"{args.prefix}-{name}.png"))
    browser.close()
print(f"Reviewed {len(frames)} full-speed recording frames; duration {duration:.2f}s")
