"""Three sequential local production loads; no video, screenshots or CPU throttle."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    for i in range(3):
        context=browser.new_context(viewport={'width':1440,'height':900},device_scale_factor=1)
        page=context.new_page()
        page.add_init_script('''window.__vitals={lcp:0,cls:0,maxEventDuration:0,longTasks:[]};
          try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__vitals.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true})}catch{}
          try{new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.__vitals.cls+=e.value})).observe({type:'layout-shift',buffered:true})}catch{}
          try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__vitals.maxEventDuration=Math.max(window.__vitals.maxEventDuration,e.duration))).observe({type:'event',buffered:true,durationThreshold:16})}catch{}
          try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__vitals.longTasks.push(e.duration))).observe({type:'longtask',buffered:true})}catch{}''')
        page.goto('http://127.0.0.1:3159',wait_until='networkidle');page.wait_for_timeout(700)
        page.locator('.hero-skip').click()
        page.get_by_role('link',name='About',exact=True).first.click();page.wait_for_timeout(900)
        page.get_by_role('link',name='Technologies',exact=True).first.click();page.wait_for_timeout(900)
        page.get_by_role('button',name='Preview React',exact=True).focus();page.wait_for_timeout(400)
        results.append(page.evaluate('window.__vitals'))
        print(results[-1],flush=True)
        context.close()
    browser.close()
Path('docs/screenshots/v3/performance-results.json').write_text(json.dumps({'conditions':'Chrome default graphics; localhost production; 1440x900 DPR1; three sequential fresh contexts; no CPU/network throttle; shared machine','runs':results},indent=2))
