"""Focused semantics, rapid preview, clipboard and separate fallback preferences."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

results={}
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    context=browser.new_context(viewport={'width':1440,'height':900})
    context.grant_permissions(['clipboard-read','clipboard-write'],origin='http://127.0.0.1:3159')
    page=context.new_page();page.goto('http://127.0.0.1:3159/#technologies',wait_until='networkidle')
    names=['SELECTED WORK.','BEHIND THE SYSTEMS.','TOOLS OF THE TRADE.',"LET'S BUILD SOMETHING RELIABLE."]
    for name in names:
        assert page.get_by_role('heading',name=name,exact=True).count()==1,(name,page.locator('h2').all_inner_texts())
    results['semanticHeadingNames']='pass'
    page.evaluate("document.querySelectorAll('.skill-row').forEach(e=>e.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'})))")
    page.wait_for_timeout(450)
    assert page.locator('.featured-caption').get_attribute('data-technology')=='NestJS'
    assert page.locator('.featured-logo').count()==1
    assert len(context.pages)==1
    results['rapidHoverLatestPriority']='pass'
    page.locator('#contact').scroll_into_view_if_needed()
    page.get_by_role('button',name='COPY EMAIL',exact=False).click()
    page.wait_for_function("document.querySelector('.copy-feedback').textContent==='EMAIL COPIED'")
    assert page.evaluate('navigator.clipboard.readText()')=='fadelakbar528@gmail.com'
    results['clipboardAndFeedback']='pass'
    context.close()
    static=browser.new_page(java_script_enabled=False,viewport={'width':390,'height':844})
    static.goto('http://127.0.0.1:3159',wait_until='networkidle')
    assert static.locator('.reading-phrase').evaluate_all("els=>els.length>0&&els.every(e=>getComputedStyle(e).color==='rgb(232, 232, 232)')")
    assert static.locator('.technology-matrix a[href]').count()==12
    results['noJSReadingAndLinks']='pass';static.close()
    fallback=browser.new_page(viewport={'width':1440,'height':900})
    fallback.add_init_script("const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){if(t.includes('webgl'))return null;return orig.call(this,t,...a)}")
    fallback.goto('http://127.0.0.1:3159',wait_until='networkidle')
    fallback.wait_for_timeout(400)
    assert fallback.locator('.hero-fallback').count()==1
    assert not fallback.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
    assert fallback.locator('.ambient-drift').evaluate("e=>getComputedStyle(e).animationPlayState==='running'")
    results['WebGLFailureSeparateFromReducedMotion']='pass';fallback.close();browser.close()
Path('docs/screenshots/v3/interaction-results.json').write_text(json.dumps(results,indent=2))
print(json.dumps(results,indent=2))
