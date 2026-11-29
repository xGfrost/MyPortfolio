"""Short production motion recordings and a local frame-delivery sample."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path('docs/screenshots/v2/motion');OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    report=[]
    for reduced in (False,True):
        context=browser.new_context(viewport={'width':1366,'height':768},reduced_motion='reduce' if reduced else 'no-preference',record_video_dir=str(OUT),record_video_size={'width':960,'height':540})
        page=context.new_page()
        page.goto('http://127.0.0.1:3159',wait_until='networkidle')
        page.wait_for_timeout(500)
        if not reduced:
            result=page.evaluate('''async()=>{
              const times=[];const track=document.querySelector('.hero-track');
              const distance=track.offsetHeight-document.querySelector('.hero-stage').clientHeight;
              document.documentElement.style.scrollBehavior='auto';
              const start=performance.now();let last=start;
              await new Promise(resolve=>{const step=now=>{times.push(now-last);last=now;const t=(now-start)/5000;scrollTo(0,distance*Math.min(t,1));if(t<1)requestAnimationFrame(step);else resolve()};requestAnimationFrame(step)});
              times.sort((a,b)=>a-b);return {frames:times.length,p50:times[Math.floor(times.length*.5)],p95:times[Math.floor(times.length*.95)],duration:performance.now()-start};
            }''')
            report.append({'browser':'installed Chrome, default graphics settings','viewport':'1366x768 DPR 1','frameIntervalsMs':result})
            page.get_by_role('button',name='Go to project 1:',exact=False).click()
            page.wait_for_timeout(500)
            page.get_by_role('button',name='Next project',exact=True).click()
            page.wait_for_timeout(500)
            page.get_by_role('button',name='Next project',exact=True).click()
        page.locator('#technologies').scroll_into_view_if_needed()
        page.wait_for_timeout(600)
        page.get_by_role('link',name='React: open documentation in a new tab',exact=True).hover()
        page.wait_for_timeout(700)
        page.get_by_role('button',name='Preview Laravel',exact=True).focus()
        page.wait_for_timeout(700)
        video=page.video
        context.close()
        video.save_as(str(OUT/('reduced.webm' if reduced else 'normal.webm')))
        video.delete()
    browser.close()
    (OUT/'frame-sample.json').write_text(json.dumps(report,indent=2))
    print(json.dumps(report,indent=2))
