"""V3 production motion, semantic links, readability and responsive regressions."""
import ast, hashlib, json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3159'
OUT=Path('docs/screenshots/v3');OUT.mkdir(parents=True,exist_ok=True)
URLS=['https://developer.mozilla.org/en-US/docs/Web/HTML','https://developer.mozilla.org/en-US/docs/Web/CSS','https://developer.mozilla.org/en-US/docs/Web/JavaScript','https://tailwindcss.com/','https://nodejs.org/','https://react.dev/','https://nextjs.org/','https://www.typescriptlang.org/','https://www.php.net/','https://laravel.com/','https://www.mysql.com/','https://nestjs.com/']
BIO=ast.literal_eval('['+re.search(r'const biography = \[(.*?)\];',Path('src/components/portfolio/portfolio-sections.tsx').read_text(encoding='utf-8'),re.S)[1]+']')
report={'pageErrors':[],'consoleErrors':[],'badResponses':[],'headings':{},'viewports':[]}

def move(page,y,wait=350):
    page.evaluate("y=>{document.documentElement.style.scrollBehavior='auto';scrollTo(0,y)}",y)
    page.wait_for_timeout(wait)

def capture(page,name):
    print('capture:',name,flush=True)
    page.screenshot(path=str(OUT/(name+'.png')),animations='disabled',timeout=60000)

with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    context=browser.new_context(viewport={'width':1440,'height':900})
    page=context.new_page()
    page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
    page.on('console',lambda m:report['consoleErrors'].append(m.text) if m.type=='error' else None)
    page.on('response',lambda r:report['badResponses'].append({'status':r.status,'url':r.url}) if r.status>=400 else None)
    page.add_init_script('''window.__vitals={lcp:0,cls:0,maxEventDuration:0,longTasks:[]};
    try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__vitals.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true})}catch{}
    try{new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.__vitals.cls+=e.value})).observe({type:'layout-shift',buffered:true})}catch{}
    try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__vitals.maxEventDuration=Math.max(window.__vitals.maxEventDuration,e.duration))).observe({type:'event',buffered:true,durationThreshold:16})}catch{}
    try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__vitals.longTasks.push(e.duration))).observe({type:'longtask',buffered:true})}catch{}''')
    page.goto(BASE,wait_until='networkidle')
    # Semantic links and requested identity edits.
    assert page.locator('.project-row').count()==7
    assert page.locator('.technology-matrix a.skill-row').count()==12
    assert page.locator('.technology-preview').count()==12
    assert page.locator('.technology-matrix a').evaluate_all('els=>els.map(e=>e.href)')==URLS
    assert page.locator('.technology-matrix a').evaluate_all("els=>els.every(e=>e.target==='_blank'&&e.rel.includes('noopener')&&e.rel.includes('noreferrer')&&!e.querySelector('button,a'))")
    assert page.locator('a[href="https://www.linkedin.com/in/muh-fadel-akbar"]').count()==2
    assert 'Rivaldo' not in page.locator('footer').inner_text()
    assert page.locator('.about-copy p').all_text_contents()==BIO
    # Observe distinct heading motion while it is actually running.
    for section,heading,variant in [('projects','projects-heading','focus'),('about','about-heading','opposite'),('technologies','skills-heading','words'),('contact','contact-heading','cascade')]:
        top=page.locator('#'+heading).evaluate('e=>e.getBoundingClientRect().top+scrollY')
        move(page,top-680,80)
        lines=page.locator('#'+heading+' .kinetic-line, #'+heading+' .heading-word')
        beginning=lines.evaluate_all('els=>els.map(e=>({transform:getComputedStyle(e).transform,x:new DOMMatrix(getComputedStyle(e).transform).m41,opacity:getComputedStyle(e).opacity}))')
        if variant=='opposite':
            assert beginning[0]['x']<0 and beginning[1]['x']>0,('Opposite heading must move from both sides',beginning)
        page.wait_for_timeout(1350)
        assert page.locator('#'+heading).get_attribute('data-motion')==variant
        assert page.locator('#'+heading).get_attribute('data-revealed')=='true'
        settled=page.locator('#'+heading+' .kinetic-line, #'+heading+' .heading-word').evaluate_all('els=>els.map(e=>({transform:getComputedStyle(e).transform,opacity:getComputedStyle(e).opacity}))')
        assert all(float(x['opacity'])>.99 for x in settled),(heading,settled)
        if variant=='opposite':
            xs=page.locator('#'+heading+' .kinetic-line').evaluate_all('els=>els.map(e=>new DOMMatrix(getComputedStyle(e).transform).m41)')
            assert all(abs(x)<.5 for x in xs),xs
        report['headings'][section]={'variant':variant,'inFlight':beginning,'settled':settled}
        capture(page,section+'-heading')
    # Every phrase eventually reaches the same final color; source text is exact.
    paragraphs=page.locator('.about-copy p')
    for i in range(2):
        target=paragraphs.nth(i)
        y=target.evaluate('e=>e.getBoundingClientRect().bottom+scrollY-innerHeight*.6')
        move(page,y,500)
        colors=target.locator('.reading-phrase').evaluate_all('els=>els.map(e=>getComputedStyle(e).color)')
        assert colors and set(colors)=={'rgb(232, 232, 232)'},(i,colors)
    report['biographyFinalColors']=['#e8e8e8','#e8e8e8']
    capture(page,'biography-reading')
    assert page.locator('.about-portrait img:not([alt=""])').evaluate('e=>getComputedStyle(e).filter')=='none'
    # Preview does not navigate. Focus and hover preserve useful feedback.
    page.locator('#technologies').scroll_into_view_if_needed()
    for index in (4,5,9,11):
        link=page.locator('.skill-row').nth(index)
        link.focus()
        assert page.locator('.featured-caption').get_attribute('data-technology')==link.locator('.skill-name').inner_text()
    for index in range(12):
        page.locator('.technology-preview').nth(index).click()
        assert len(context.pages)==1
    page.wait_for_timeout(500)
    assert page.locator('.featured-logo').count()==1
    assert page.locator('.featured-logo img').get_attribute('src').endswith('/nestjs.svg')
    page.locator('#technologies').screenshot(path=str(OUT/'technology-links.png'),animations='disabled')
    # Fulfill only external popup pages locally: assert destination and real tab
    # creation without downloading third-party sites into the test session.
    context.route('https://**/*',lambda route:route.fulfill(status=200,content_type='text/html',body='<title>Documentation destination</title>'))
    for index,url in enumerate(URLS):
        with context.expect_page() as event:
            page.locator('.skill-row').nth(index).click()
        popup=event.value
        popup.wait_for_load_state('domcontentloaded')
        assert popup.url==url,(index,popup.url)
        popup.close()
    report['documentationPopups']=12
    # Reversible project rail, including keyboard alignment after an intermediate pose.
    for index in (0,1,2,6,4,0):
        page.get_by_role('button',name=f'Go to project {index+1}:',exact=False).click()
        page.wait_for_timeout(900)
        article=page.locator('.project-row').nth(index)
        assert not article.evaluate('e=>e.inert')
        assert abs(article.bounding_box()['x']-65)<80,(index,article.bounding_box())
    page.locator('.project-row').first.locator('.text-link').focus()
    assert abs(page.locator('.project-row').first.bounding_box()['x']-65)<80
    capture(page,'project-slide')
    page.get_by_role('button',name='VIEW AS LIST',exact=False).click()
    assert page.locator('.project-row[inert]').count()==0
    page.get_by_role('button',name='CINEMATIC VIEW',exact=False).click()
    # Direct navigation must never leave a heading hidden.
    for name,section in [('About','about'),('Technologies','technologies'),('Contact','contact'),('Work','projects')]:
        page.get_by_role('link',name=name,exact=True).first.click()
        page.wait_for_timeout(1400)
        assert page.locator('#'+section).evaluate('e=>Math.abs(e.getBoundingClientRect().top)<160')
        assert page.locator('#'+section+' h2').evaluate('e=>getComputedStyle(e).opacity')=='1'
    report['vitals']=page.evaluate('window.__vitals')
    # Requested viewport matrix, and mobile Skip through the working ribbon.
    for w,h in [(360,800),(390,844),(430,932),(768,1024),(1024,768),(1366,768),(1440,900),(1920,1080),(2560,1440)]:
        page.set_viewport_size({'width':w,'height':h})
        move(page,0,400)
        overflow=page.evaluate('document.documentElement.scrollWidth-innerWidth')
        assert overflow<=2,(w,overflow)
        report['viewports'].append({'width':w,'height':h,'overflow':overflow})
        if w==390:
            for progress in (.2,.5,.85):
                distance=page.locator('.hero-track').evaluate("e=>e.offsetHeight-document.querySelector('.hero-stage').clientHeight")
                move(page,distance*progress,500)
                assert page.locator('.hero-skip').evaluate('e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}')
            capture(page,'mobile-ribbon')
            page.locator('.hero-skip').click()
            assert page.evaluate('document.activeElement.id')=='projects'
            page.locator('#technologies').scroll_into_view_if_needed()
            page.locator('#technologies').screenshot(path=str(OUT/'mobile-technologies.png'),animations='disabled')
    # Reduced motion keeps complete content and identical final reading colors.
    reduced=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    reduced.goto(BASE+'/#about',wait_until='networkidle')
    assert reduced.locator('.reading-phrase').evaluate_all("els=>els.every(e=>getComputedStyle(e).color==='rgb(232, 232, 232)')")
    assert reduced.locator('.technology-matrix a').count()==12
    assert reduced.locator('.project-row[inert]').count()==0
    capture(reduced,'reduced-motion')
    reduced.close()
    for f,checksum in json.loads((OUT/'protected-baseline.json').read_text()).items():
        assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==checksum,f+' changed'
    assert not report['pageErrors'],report['pageErrors']
    assert not report['consoleErrors'],report['consoleErrors']
    assert not report['badResponses'],report['badResponses']
    (OUT/'results.json').write_text(json.dumps(report,indent=2))
    print(json.dumps(report,indent=2))
    context.close();browser.close()
