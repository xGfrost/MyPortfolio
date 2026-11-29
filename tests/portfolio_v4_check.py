"""Time-based production evidence: real 3.2s rotation, two complete cycles per heading."""
import hashlib,json,time
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

BASE='http://127.0.0.1:3159'
OUT=Path('docs/screenshots/v4');OUT.mkdir(exist_ok=True,parents=True)
PHRASES={
 'projects-heading':['WORK.','PROJECTS.','SOLUTIONS.','SYSTEMS.'],
 'about-heading':['THE SYSTEMS.','THE CODE.','THE LOGIC.','THE PROCESS.'],
 'skills-heading':['THE TRADE.','THE STACK.','THE CRAFT.','THE SYSTEM.'],
 'contact-heading':['RELIABLE.','SCALABLE.','SECURE.','MEANINGFUL.']}
TIMER_SCRIPT='''window.__timers=new Map();const st=window.setTimeout,ct=window.clearTimeout;
window.setTimeout=function(fn,delay,...args){let id=st.call(this,(...a)=>{window.__timers.delete(id);fn(...a)},delay,...args);if(delay>=600&&delay<=5000)window.__timers.set(id,delay);return id};
window.clearTimeout=function(id){window.__timers.delete(id);return ct.call(this,id)};'''

def align(page,id,top=140):
    page.evaluate('(v)=>window.scrollTo({top:document.getElementById(v.id).getBoundingClientRect().top+scrollY-v.top,behavior:"instant"})',{'id':id,'top':top})

results={'cycles':{},'responsive':[],'errors':[]}
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    pages=[]
    for id in PHRASES:
        context=browser.new_context(viewport={'width':1440,'height':900},record_video_dir=str(OUT/'videos'),record_video_size={'width':1280,'height':800})
        page=context.new_page();page.on('pageerror',lambda e:results['errors'].append(str(e)))
        page.add_init_script(TIMER_SCRIPT)
        page.goto(BASE,wait_until='networkidle');align(page,id)
        slot=page.locator('#'+id+' .rotating-slot');expect(slot).to_have_attribute('data-running','true')
        page.evaluate('''(id)=>{let s=document.querySelector('#'+id+' .rotating-slot'),h=s.closest('h2');window.__cycle={samples:0,minOpacity:1,minWidth:Infinity,maxWidth:0,minHeight:Infinity,maxHeight:0,cls:0};new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.__cycle.cls+=e.value})).observe({type:'layout-shift'});let go=()=>{let c=window.__cycle,ps=[...s.querySelectorAll('.rotating-phrase')],r=h.getBoundingClientRect();c.samples++;c.minOpacity=Math.min(c.minOpacity,ps.reduce((a,e)=>a+Number(getComputedStyle(e).opacity),0));c.minWidth=Math.min(c.minWidth,r.width);c.maxWidth=Math.max(c.maxWidth,r.width);c.minHeight=Math.min(c.minHeight,r.height);c.maxHeight=Math.max(c.maxHeight,r.height);window.__cycleFrame=requestAnimationFrame(go)};go()}''',id)
        pages.append((id,context,page,slot,[]))
    started=time.monotonic()
    while time.monotonic()-started<33:
        for id,context,page,slot,events in pages:
            phrase=slot.get_attribute('data-phrase')
            if not events or events[-1]['phrase']!=phrase:events.append({'t':round(time.monotonic()-started,2),'phrase':phrase})
        pages[0][2].wait_for_timeout(110)
    for id,context,page,slot,events in pages:
        assert len(events)>=9,(id,events)
        seq=PHRASES[id];offset=seq.index(events[0]['phrase'])
        assert all(e['phrase']==seq[(offset+i)%4] for i,e in enumerate(events)),events
        metrics=page.evaluate('cancelAnimationFrame(window.__cycleFrame);window.__cycle')
        assert metrics['minOpacity']>.45,(id,metrics)
        assert metrics['maxHeight']-metrics['minHeight']<1,(id,metrics)
        assert metrics['maxWidth']-metrics['minWidth']<1,(id,metrics)
        page.screenshot(path=str(OUT/(id+'-cycling.png')))
        results['cycles'][id]={'events':events,'metrics':metrics,'stationaryScrollY':page.evaluate('scrollY')}
        video=page.video;context.close();video.save_as(str(OUT/'videos'/(id+'.webm')));video.delete()
    print('PASS: four headings each completed at least two full cycles at actual production timing',flush=True)

    context=browser.new_context(viewport={'width':1440,'height':900})
    page=context.new_page();page.add_init_script(TIMER_SCRIPT);page.goto(BASE,wait_until='networkidle');align(page,'about-heading')
    page.wait_for_timeout(3400)
    pause=page.get_by_role('button',name='Pause continuous motion');pause.focus();page.keyboard.press('Enter')
    slot=page.locator('#about-heading .rotating-slot');phrase=slot.get_attribute('data-phrase')
    page.wait_for_timeout(3600);assert slot.get_attribute('data-phrase')==phrase
    assert page.locator('.ambient-drift').evaluate('(e)=>getComputedStyle(e).animationPlayState')=='paused'
    assert page.locator('.portrait-marquee-track').evaluate('(e)=>getComputedStyle(e).animationPlayState')=='paused'
    assert page.evaluate('window.__timers.size')==0
    page.screenshot(path=str(OUT/'motion-paused.png'))
    page.get_by_role('button',name='Resume continuous motion').click()
    expect(slot).not_to_have_attribute('data-phrase',phrase,timeout=4000)
    # Native scrolling away pauses this heading; returning preserves rather than restarts its index.
    align(page,'contact-heading');page.wait_for_timeout(300)
    old=slot.get_attribute('data-phrase');page.wait_for_timeout(3500);assert slot.get_attribute('data-phrase')==old
    for i in range(8):
        align(page,'about-heading');page.wait_for_timeout(110);align(page,'contact-heading');page.wait_for_timeout(110)
    page.wait_for_timeout(800);assert page.evaluate('window.__timers.size')<=1
    # Simulate document visibility events deterministically (not a physical background-tab claim).
    page.evaluate('Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"))')
    page.wait_for_timeout(300)
    assert page.locator('.rotating-slot[data-running="true"]').count()==0
    assert page.evaluate('window.__timers.size')==0
    page.evaluate('delete document.hidden;document.dispatchEvent(new Event("visibilitychange"))')
    expect(page.locator('#contact-heading .rotating-slot')).to_have_attribute('data-running','true')
    results['lifecycle']='Pause/resume, eight reentries, zero hidden timers, document visibility simulation passed'
    page.get_by_role('button',name='Pause continuous motion').click()

    # A live OS preference change must immediately remove the exiting phrase too.
    page.get_by_role('button',name='Resume continuous motion').click()
    page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(150)
    for id,phrases in PHRASES.items():
        expect(page.locator('#'+id+' .rotating-phrase')).to_have_count(1)
        expect(page.locator('#'+id+' .rotating-phrase')).to_have_text(phrases[0])
    assert page.locator('.rotating-slot[data-running="true"]').count()==0
    assert page.evaluate('window.__timers.size')==0
    page.emulate_media(reduced_motion='no-preference');page.wait_for_timeout(150)
    page.get_by_role('button',name='Pause continuous motion').click()

    for width,height in [(360,800),(390,844),(430,932),(768,1024),(1024,768),(1366,768),(1440,900),(1920,1080),(2560,1440)]:
        page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(180)
        item=page.evaluate('''()=>({width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,slots:[...document.querySelectorAll('.rotating-slot')].map(e=>{let r=e.getBoundingClientRect(),p=e.closest('h2').getBoundingClientRect();return{id:e.closest('h2').id,width:r.width,height:r.height,right:r.right,parentRight:p.right,phrases:[...e.querySelectorAll('.rotation-sizer')].map(s=>({text:s.textContent,width:s.getBoundingClientRect().width}))}})})''')
        assert item['overflow']==0,item
        for s in item['slots']:
            assert s['right']<=width+1,(width,s)
            assert s['right']<=s['parentRight']+1,(width,s)
            assert len(s['phrases'])==4
        results['responsive'].append(item)
    page.set_viewport_size({'width':1440,'height':900})
    page.get_by_role('button',name='Resume continuous motion').click()
    page.locator('.layered-portrait').scroll_into_view_if_needed();page.wait_for_timeout(1300)
    portrait=page.locator('.layered-portrait');expect(portrait).to_have_attribute('data-interactive','true')
    page.mouse.move(10,100);page.wait_for_timeout(500)
    rest=page.locator('.portrait-photo-depth').evaluate('(e)=>getComputedStyle(e).transform')
    page.screenshot(path=str(OUT/'portrait-default.png'))
    box=portrait.bounding_box();page.mouse.move(box['x']+box['width']*.88,box['y']+box['height']*.3);page.wait_for_timeout(700)
    hovered=page.locator('.portrait-photo-depth').evaluate('(e)=>getComputedStyle(e).transform');assert hovered!=rest
    page.screenshot(path=str(OUT/'portrait-hover.png'))
    page.mouse.move(10,100);page.wait_for_timeout(1800)
    reset=page.locator('.portrait-photo-depth').evaluate('(e)=>getComputedStyle(e).transform');assert reset in ['none','matrix(1, 0, 0, 1, 0, 0)'],reset
    assert page.locator('.portrait-photo img').evaluate('(e)=>e.complete&&e.naturalWidth>0&&getComputedStyle(e).filter==="none"')
    results['portrait']={'rest':rest,'hover':hovered,'reset':reset}
    # Resting headings are transparent. Blue rectangles are normal ::selection styling.
    assert page.locator('#about-heading').evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgba(0, 0, 0, 0)'
    results['selection']=page.locator('#about-heading').evaluate('(e)=>getComputedStyle(e,"::selection").backgroundColor')
    context.close()

    mobile=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2)
    mp=mobile.new_page();mp.goto(BASE,wait_until='networkidle');mp.locator('.layered-portrait').scroll_into_view_if_needed();mp.wait_for_timeout(1400)
    expect(mp.locator('.layered-portrait')).to_have_attribute('data-interactive','false')
    mp.screenshot(path=str(OUT/'portrait-touch.png'));assert mp.evaluate('document.documentElement.scrollWidth===innerWidth')
    mobile.close()
    reduced=browser.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce')
    rp=reduced.new_page();rp.goto(BASE,wait_until='networkidle')
    for id,phrases in PHRASES.items():
        align(rp,id);rp.wait_for_timeout(250);expect(rp.locator('#'+id+' .rotating-slot')).to_have_attribute('data-phrase',phrases[0])
    rp.wait_for_timeout(4000);assert rp.locator('.rotating-slot[data-running="true"]').count()==0
    expect(rp.get_by_role('button',name='Motion reduced by system preference')).to_be_disabled()
    align(rp,'about-heading');rp.screenshot(path=str(OUT/'reduced-motion.png'));reduced.close()
    nojs=browser.new_context(java_script_enabled=False,viewport={'width':390,'height':844})
    np=nojs.new_page();np.goto(BASE,wait_until='networkidle')
    for id,phrases in PHRASES.items():
        expect(np.locator('#'+id+' .rotating-incoming')).to_have_text(phrases[0])
    assert np.locator('.skill-row').count()==12
    assert np.locator('.project-row').count()==7
    assert np.locator('.reading-phrase').evaluate_all('(els)=>els.every(e=>getComputedStyle(e).color==="rgb(232, 232, 232)")')
    nojs.close();browser.close()

for e in json.loads((OUT/'protected-baseline.json').read_text(encoding='utf-8-sig')):
    assert hashlib.sha256(Path(e['Path']).read_bytes()).hexdigest().upper()==e['Hash'],e['Path']
assert not results['errors'],results['errors']
(OUT/'motion-results.json').write_text(json.dumps(results,indent=2))
print('PASS: lifecycle, all phrases at nine widths, portrait pointer/touch, pause, reduced/no-JS and protected source hashes',flush=True)
