"""Comparable sequential V3 load protocol + separate stationary typography frame samples."""
import json
from pathlib import Path

source=Path('tests/v3_performance_check.py').read_text().replace('docs/screenshots/v3/performance-results.json','docs/screenshots/v4/performance-results.json')
exec(compile(source,'tests/v3_performance_check.py','exec'),{'__name__':'__main__'})

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True)
    page=b.new_page(viewport={'width':1440,'height':900})
    page.goto('http://127.0.0.1:3159/#contact',wait_until='networkidle')
    page.evaluate('scrollTo({top:document.getElementById("contact-heading").getBoundingClientRect().top+scrollY-130,behavior:"instant"})')
    page.wait_for_timeout(1400)
    samples=page.evaluate('''()=>new Promise(resolve=>{let last=performance.now(),start=last,frames=[],longTasks=[];let observer=new PerformanceObserver(l=>l.getEntries().forEach(e=>longTasks.push(e.duration)));observer.observe({type:'longtask'});let tick=t=>{frames.push(t-last);last=t;if(t-start<9000)requestAnimationFrame(tick);else{observer.disconnect();frames.sort((a,b)=>a-b);resolve({callbacks:frames.length,p50ms:frames[Math.floor(frames.length*.5)],p95ms:frames[Math.floor(frames.length*.95)],over50ms:frames.filter(x=>x>50).length,longTasks})}};requestAnimationFrame(tick)})''')
    b.close()
Path('docs/screenshots/v4/frame-samples.json').write_text(json.dumps(samples,indent=2))
print(samples,flush=True)
