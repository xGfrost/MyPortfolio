import json, time
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path('docs/screenshots/v2/details'); OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=swiftshader'])
    page=b.new_page(viewport={'width':1100,'height':650})
    page.goto('http://127.0.0.1:3159',wait_until='networkidle')
    page.get_by_role('button',name='Go to project 7:',exact=False).click()
    page.wait_for_timeout(500)
    print('PUSH',page.locator('.project-row').nth(6).locator('.project-copy').evaluate('e=>{const r=e.getBoundingClientRect(),s=document.querySelector(".project-stage").getBoundingClientRect();return {top:r.top,bottom:r.bottom,stageBottom:s.bottom,linkBottom:e.querySelector(".text-link").getBoundingClientRect().bottom}}'),flush=True)
    page.screenshot(path=str(OUT/'short-desktop-push.png'),animations='disabled')
    page.locator('#technologies').scroll_into_view_if_needed()
    page.wait_for_timeout(500)
    begin=time.monotonic()
    page.screenshot(path=str(OUT/'technology.png'),animations='disabled')
    print('screenshot seconds',time.monotonic()-begin,flush=True)
    # CSS zoom approximation, not a substitute for actual browser UI zoom.
    checks=[]
    for zoom in (.8,1,1.25):
        page.evaluate('z=>document.documentElement.style.zoom=z',zoom)
        page.wait_for_timeout(300)
        checks.append({'zoom':zoom,'overflow':page.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')})
    print('zoom',json.dumps(checks),flush=True)
    b.close()
