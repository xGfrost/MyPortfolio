"""Actual phrase changes across browser engines, plus one headed desktop run."""
import json,time
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

OUT=Path('docs/screenshots/v4');results=[]
with sync_playwright() as p:
    for name,engine,kwargs in [('chrome',p.chromium,{'channel':'chrome'}),('edge',p.chromium,{'channel':'msedge'}),('firefox',p.firefox,{}),('webkit',p.webkit,{}),('edge-headed',p.chromium,{'channel':'msedge','headless':False,'args':['--window-position=-1800,0']})]:
        print('START:',name,flush=True)
        options={'headless':True,**kwargs};b=engine.launch(**options)
        page=b.new_page(viewport={'width':1366,'height':768},device_scale_factor=2 if name=='edge-headed' else 1)
        errors=[];console=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:console.append(m.text) if m.type=='error' else None)
        page.goto('http://127.0.0.1:3159/#contact',wait_until='networkidle')
        page.evaluate('window.scrollTo({top:document.getElementById("contact-heading").getBoundingClientRect().top+scrollY-130,behavior:"instant"})')
        slot=page.locator('#contact-heading .rotating-slot');first=slot.get_attribute('data-phrase')
        print(page.evaluate('({hidden:document.hidden,scrollY,y:document.querySelector("#contact-heading .rotating-slot").getBoundingClientRect().y,viewport:innerHeight})'),flush=True)
        expect(slot).not_to_have_attribute('data-phrase',first,timeout=7000)
        expect(page.get_by_role('heading',name="LET'S BUILD SOMETHING RELIABLE.",exact=True)).to_have_count(1)
        page.get_by_role('button',name='Pause continuous motion').click();held=slot.get_attribute('data-phrase')
        page.wait_for_timeout(3500);assert slot.get_attribute('data-phrase')==held
        page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(150)
        expect(slot.locator('.rotating-phrase')).to_have_count(1);expect(slot.locator('.rotating-phrase')).to_have_text('RELIABLE.')
        dimensions=page.evaluate('({inner:innerWidth,scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth})')
        assert dimensions['scroll']<=dimensions['inner'],dimensions
        page.screenshot(path=str(OUT/(name+'-contact-reduced.png')))
        assert not errors,(name,errors);assert not console,(name,console)
        results.append({'browser':name,'version':b.version,'headed':not options['headless'],'dimensions':dimensions,'rotationWhileStationary':'pass','pause':'pass','liveReducedMotion':'pass','consoleErrors':console,'pageErrors':errors})
        b.close();print(results[-1],flush=True)
(OUT/'browser-results.json').write_text(json.dumps(results,indent=2))
