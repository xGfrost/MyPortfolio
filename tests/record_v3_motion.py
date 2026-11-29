"""Record actual V3 text, reading and project motion with performance samples."""
import json, time
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path('docs/screenshots/v3/motion');OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True)
    report=[]
    for reduced in (False,True):
        context=b.new_context(viewport={'width':1366,'height':768},reduced_motion='reduce' if reduced else 'no-preference',record_video_dir=str(OUT),record_video_size={'width':960,'height':540})
        page=context.new_page();page.goto('http://127.0.0.1:3159',wait_until='networkidle')
        page.evaluate("document.documentElement.style.scrollBehavior='auto'")
        events=[];start=time.monotonic()
        for heading in ('projects-heading','about-heading','skills-heading','contact-heading'):
            top=page.locator('#'+heading).evaluate('e=>e.getBoundingClientRect().top+scrollY')
            page.evaluate('y=>scrollTo(0,y)',top-500)
            events.append({'heading':heading,'startSeconds':time.monotonic()-start})
            page.wait_for_timeout(1500)
            if heading=='projects-heading' and not reduced:
                page.get_by_role('button',name='Go to project 1:',exact=False).click();page.wait_for_timeout(500)
                sample=page.evaluate('''async()=>{
                  const t=document.querySelector('.project-track');const first=t.getBoundingClientRect().top+scrollY;
                  const distance=(t.offsetHeight-innerHeight)/6;const times=[];const started=performance.now();let last=started;
                  await new Promise(resolve=>{const frame=now=>{times.push(now-last);last=now;const phase=Math.min(1,(now-started)/1600);scrollTo(0,first+distance*phase);if(phase<1)requestAnimationFrame(frame);else resolve()};requestAnimationFrame(frame)});
                  times.sort((a,b)=>a-b);return {samples:times.length,p50:times[Math.floor(times.length*.5)],p95:times[Math.floor(times.length*.95)],duration:performance.now()-started};
                }''')
                report.append({'projectFrameIntervalsMs':sample,'browser':'Chrome default graphics','viewport':'1366x768 DPR1'})
                page.wait_for_timeout(350)
            if heading=='about-heading':
                page.evaluate('''async()=>{const ps=document.querySelectorAll('.about-copy p');const a=ps[0].getBoundingClientRect().top+scrollY-innerHeight*.9;const z=ps[1].getBoundingClientRect().bottom+scrollY-innerHeight*.6;const t=performance.now();await new Promise(resolve=>{const f=now=>{const p=Math.min(1,(now-t)/1800);scrollTo(0,a+(z-a)*p);if(p<1)requestAnimationFrame(f);else resolve()};requestAnimationFrame(f)})}''')
            if heading=='skills-heading':
                page.get_by_role('link',name='React: open documentation in a new tab',exact=True).hover()
                page.wait_for_timeout(350)
                page.get_by_role('button',name='Preview Laravel',exact=True).focus()
                page.wait_for_timeout(450)
        page.locator('#footer').scroll_into_view_if_needed();page.wait_for_timeout(700)
        video=page.video;context.close()
        video.save_as(str(OUT/('reduced.webm' if reduced else 'normal.webm')));video.delete()
        (OUT/('reduced-events.json' if reduced else 'normal-events.json')).write_text(json.dumps(events,indent=2))
    b.close();(OUT/'frame-sample.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
