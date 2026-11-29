from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('docs/screenshots/v4/videos');OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True)
    ctx=b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce',record_video_dir=str(OUT),record_video_size={'width':1280,'height':800})
    page=ctx.new_page();page.goto('http://127.0.0.1:3159/#contact',wait_until='networkidle')
    page.evaluate('scrollTo({top:document.getElementById("contact-heading").getBoundingClientRect().top+scrollY-140,behavior:"instant"})')
    page.wait_for_timeout(9000)
    video=page.video;ctx.close();video.save_as(str(OUT/'contact-reduced.webm'));video.delete();b.close()
