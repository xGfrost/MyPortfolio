import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    results=[]
    for name,engine,args in [("chrome",p.chromium,{"channel":"chrome"}),("msedge",p.chromium,{"channel":"msedge"}),("firefox",p.firefox,{}),("webkit",p.webkit,{})]:
        try:
            browser=engine.launch(headless=True,**args)
            results.append({"browser":name,"available":True,"version":browser.version})
            browser.close()
        except Exception as e: results.append({"browser":name,"available":False,"reason":str(e).splitlines()[0]})
    print(json.dumps(results,indent=2))
