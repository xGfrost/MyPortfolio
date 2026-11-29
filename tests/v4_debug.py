import json
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True)
    results=[]
    for id in ['projects-heading','contact-heading']:
        page=b.new_page(viewport={'width':1440,'height':900})
        errors=[];page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.goto('http://127.0.0.1:3159/#'+('contact' if id=='contact-heading' else 'projects'),wait_until='networkidle')
        page.evaluate('(id)=>scrollTo({top:document.getElementById(id).getBoundingClientRect().top+scrollY-140,behavior:"instant"})',id)
        data=page.evaluate('''id=>new Promise(resolve=>{let start=performance.now(),bad=[],events=[],last='',min=2;function tick(){let s=document.querySelector('#'+id+' .rotating-slot'),ps=[...s.querySelectorAll('.rotating-phrase')],sum=ps.reduce((a,e)=>a+Number(getComputedStyle(e).opacity),0);min=Math.min(min,sum);if((sum<.5&&bad.length<15)||s.dataset.phrase!==last){let r=s.getBoundingClientRect(),obj={t:performance.now()-start,sum,phrase:s.dataset.phrase,hidden:document.hidden,running:s.dataset.running,y:r.y,scrollY,count:ps.length,states:ps.map(e=>({text:e.textContent,opacity:getComputedStyle(e).opacity,visibility:getComputedStyle(e).visibility,transform:getComputedStyle(e).transform}))};if(sum<.5)bad.push(obj);if(s.dataset.phrase!==last)events.push(obj);last=s.dataset.phrase}if(performance.now()-start<11500)requestAnimationFrame(tick);else resolve({id,bad,events,min})}tick()})''',id)
        data['consoleErrors']=errors;results.append(data);page.close()
    b.close()
Path('docs/screenshots/v4/debug-results.json').write_text(json.dumps(results,indent=2));print(json.dumps(results,indent=2))
