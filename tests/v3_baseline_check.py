"""Color/link regressions first run against V2 before implementing V3."""
import hashlib, json
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path('docs/screenshots/v3');out.mkdir(parents=True,exist_ok=True)
protected=['src/components/portfolio/ribbon-scene.ts','src/components/portfolio/cinematic-hero.tsx','src/lib/project-data.ts','public/images/Fadel.jpeg','public/images/Chico bostezando.jpg']
snapshot=out/'protected-baseline.json'
if not snapshot.exists(): snapshot.write_text(json.dumps({f:hashlib.sha256(Path(f).read_bytes()).hexdigest() for f in protected},indent=2))
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1440,'height':900})
    page.goto('http://127.0.0.1:3159/#about',wait_until='networkidle')
    colors=page.locator('.about-copy p').evaluate_all('els=>els.map(e=>({color:getComputedStyle(e).color,opacity:getComputedStyle(e).opacity}))')
    links=page.locator('.technology-matrix a[href]').count()
    print(json.dumps({'biographyColors':colors,'technologyLinks':links}))
    (out/'before-diagnosis.json').write_text(json.dumps({'biographyColors':colors,'technologyLinks':links},indent=2))
    assert colors[0]['color']==colors[1]['color'],'Both biographies must finish at the same foreground color'
    assert links==12,'Twelve technology documentation links required'
    browser.close()
