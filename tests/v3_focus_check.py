from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':390,'height':844})
    page.goto('http://127.0.0.1:3159',wait_until='networkidle')
    page.get_by_role('button',name='Open menu').click()
    page.locator('#mobile-navigation a').last.focus()
    page.set_viewport_size({'width':1440,'height':900})
    page.wait_for_timeout(500)
    assert page.locator('#mobile-navigation').count()==0,'Mobile menu must close at desktop breakpoint'
    assert page.evaluate('document.body.style.overflow')!='hidden','Desktop must not retain menu scroll lock'
    assert page.evaluate("document.activeElement.closest('.desktop-nav')!==null"),'Focus must reach a visible desktop control'
    page.get_by_role('button',name='Go to project 1:',exact=False).click()
    page.wait_for_timeout(800)
    page.locator('.project-row').first.locator('.text-link').focus()
    page.get_by_role('button',name='Go to project 2:',exact=False).evaluate('e=>e.click()')
    page.wait_for_timeout(800)
    assert page.evaluate("document.activeElement.closest('.project-controls')!==null"),'Focus cannot remain in an inert project'
    browser.close()
    print('PASS: menu breakpoint focus/scroll recovery and inactive-project focus transfer')
