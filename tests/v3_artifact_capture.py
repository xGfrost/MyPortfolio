from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path('docs/screenshots/v3');OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    for width,height,label in [(1440,900,'desktop'),(390,844,'mobile')]:
        page=browser.new_page(viewport={'width':width,'height':height})
        page.goto('http://127.0.0.1:3159',wait_until='networkidle')
        page.evaluate("document.documentElement.style.scrollBehavior='auto'")
        for section in ('about','technologies','contact','footer'):
            el=page.locator('#'+section)
            el.evaluate('e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-90)')
            page.wait_for_timeout(1400)
            el.screenshot(path=str(OUT/(label+'-'+section+'-full.png')),animations='disabled',timeout=60000)
        page.close()
    browser.close()
print('PASS: complete desktop/mobile section captures')
