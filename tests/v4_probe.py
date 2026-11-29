import json
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path('docs/screenshots/v4'); OUT.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1440,'height':900})
    errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:3159',wait_until='networkidle')
    page.get_by_role('button',name='Pause continuous motion').click()
    layouts=[]
    for width,height in [(360,800),(390,844),(430,932),(768,1024),(1024,768),(1366,768),(1440,900),(1920,1080),(2560,1440)]:
        page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(300)
        item=page.evaluate('''() => ({width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,headings:[...document.querySelectorAll('.rotating-slot')].map(e=>{let r=e.getBoundingClientRect(),h=e.closest('h2').getBoundingClientRect();return{id:e.closest('h2').id,width:r.width,left:r.left,right:r.right,parentRight:h.right,height:r.height,phrases:[...e.querySelectorAll('.rotation-sizer')].map(s=>({text:s.textContent,width:s.getBoundingClientRect().width}))}})})''')
        layouts.append(item)
    page.set_viewport_size({'width':1440,'height':900})
    for id in ['about-heading','skills-heading','contact-heading','projects-heading']:
        page.evaluate('(id)=>window.scrollTo({top:document.getElementById(id).getBoundingClientRect().top+scrollY-140,behavior:"instant"})',id)
        page.wait_for_timeout(1500);page.screenshot(path=str(OUT/(id+'.png')))
    page.set_viewport_size({'width':390,'height':844})
    page.evaluate('window.scrollTo({top:document.getElementById("about-heading").getBoundingClientRect().top+scrollY-110,behavior:"instant"})')
    page.wait_for_timeout(1300);page.screenshot(path=str(OUT/'portrait-mobile.png'))
    print(json.dumps({'layouts':layouts,'errors':errors},indent=2))
    (OUT/'layout-probe.json').write_text(json.dumps({'layouts':layouts,'errors':errors},indent=2))
    browser.close()
