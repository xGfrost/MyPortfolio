"""A selection must not pass through an empty featured-logo frame."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path('docs/screenshots/v2');results=[]
with sync_playwright() as p:
    for name,engine,options in [('chromium',p.chromium,{}),('chrome',p.chromium,{'channel':'chrome'}),('msedge',p.chromium,{'channel':'msedge'}),('firefox',p.firefox,{}),('webkit',p.webkit,{})]:
        browser=engine.launch(headless=True,**options)
        page=browser.new_page(viewport={'width':1440,'height':900})
        page.goto('http://127.0.0.1:3159/#technologies',wait_until='networkidle')
        page.mouse.move(1,1)
        page.get_by_role('button',name='Preview Node.js',exact=True).focus()
        page.wait_for_timeout(700)
        if name=='chromium': page.locator('#technologies').screenshot(path=str(OUT/name/'technologies-default.png'),animations='disabled')
        result=page.evaluate('''async()=>{
          const sums=[];const start=performance.now();
          document.querySelectorAll('.technology-preview')[5].click();
          await new Promise(resolve=>{const step=now=>{sums.push([...document.querySelectorAll('.featured-logo')].reduce((sum,e)=>sum+Number(getComputedStyle(e).opacity),0));if(now-start<700)requestAnimationFrame(step);else resolve()};requestAnimationFrame(step)});
          return {minOpacitySum:Math.min(...sums),samples:sums.length};
        }''')
        assert result['minOpacitySum']>=.5,(name,'Featured logo disappears',result)
        if name=='chromium': page.locator('#technologies').screenshot(path=str(OUT/name/'technologies-selected.png'),animations='disabled')
        assert page.locator('.featured-logo img').evaluate('e=>e.complete&&e.naturalWidth>0')
        page.emulate_media(reduced_motion='reduce')
        page.get_by_role('button',name='Preview Laravel',exact=True).focus()
        page.wait_for_timeout(100)
        assert page.locator('.featured-caption').inner_text().startswith('Laravel')
        results.append({'engine':name,**result,'reducedSelection':'pass'})
        print(results[-1],flush=True)
        browser.close()
    (OUT/'logo-transition-results.json').write_text(json.dumps(results,indent=2))
