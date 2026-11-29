import json
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path('docs/screenshots/v2'); results={}
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,args=['--use-angle=swiftshader'])
    page=b.new_page(viewport={'width':390,'height':844})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:3159',wait_until='networkidle')
    # Runtime media changes preserve one canvas and a functioning scene.
    for state in ('reduce','no-preference','reduce','no-preference'):
        page.emulate_media(reduced_motion=state)
        page.wait_for_timeout(150)
    assert page.locator('.ribbon-canvas').count()==1
    page.evaluate('scrollTo(0,700)');page.wait_for_timeout(600)
    assert page.locator('[data-ribbon-line-one]').evaluate('e=>e.style.transform')!='translate3d(-50vw, 34vh, 0px)'
    results['runtimeReducedMotionChanges']='pass'
    # Actual WebGL context loss, using the standard loss simulation extension.
    supported=page.evaluate('''()=>{const gl=document.querySelector('canvas').getContext('webgl2');const ext=gl?.getExtension('WEBGL_lose_context');if(!ext)return false;ext.loseContext();return true}''')
    if supported:
        page.wait_for_timeout(500)
        assert page.locator('.hero-fallback').count()==1
        assert page.locator('.ribbon-canvas').evaluate('e=>e.hidden')
        assert page.locator('.project-row').count()==7
        results['contextLoss']='pass: safe static fallback'
    else: results['contextLoss']='extension unavailable'
    assert not errors,errors
    page.close()
    failed=b.new_page()
    failed.route('**/previews/Helvi.webp',lambda route:route.abort())
    failed.goto('http://127.0.0.1:3159',wait_until='networkidle')
    assert failed.locator('.project-row').first.locator('h3').inner_text()=='Helvi'
    assert failed.locator('.project-row').first.locator('a').first.get_attribute('href')=='https://github.com/xGfrost/projectAF.git'
    assert failed.locator('.hero-fallback').count()==0
    results['failedTexture']='pass: ribbon placeholder and project links survive'
    failed.close();b.close()
    (OUT/'lifecycle-results.json').write_text(json.dumps(results,indent=2))
    print(json.dumps(results,indent=2))
