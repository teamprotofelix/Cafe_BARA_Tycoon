from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import mimetypes
import json,subprocess,time,signal
BASE=Path(__file__).resolve().parent.parent
port=8765
server=subprocess.Popen(['python','-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(BASE)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.55)
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files'])
  for viewport in [(1450,980),(390,844)]:
   page=browser.new_page(viewport={'width':viewport[0],'height':viewport[1]},device_scale_factor=1)
   errors=[];bad=[]
   page.on('pageerror',lambda ex:errors.append(str(ex)))
   page.on('response',lambda resp: bad.append((resp.status,resp.url)) if resp.status>=400 else None)
   def serve(route):
    up=urlparse(route.request.url)
    path=BASE/up.path.lstrip('/')
    if path.is_file() and path.resolve().is_relative_to(BASE.resolve()):
     ctype=mimetypes.guess_type(str(path))[0] or 'application/octet-stream'
     route.fulfill(status=200,body=path.read_bytes(),content_type=ctype)
    else:route.fulfill(status=404,body='not found')
   page.route('**/*',serve)
   page.evaluate("""() => { window.__mockStore = {}; Object.defineProperty(window,'localStorage',{configurable:true, value:{ getItem(k){return Object.prototype.hasOwnProperty.call(window.__mockStore,k) ? window.__mockStore[k] : null}, setItem(k,v){window.__mockStore[k]=String(v)}, removeItem(k){delete window.__mockStore[k]} }}); }""")
   html=(BASE/'index.html').read_text().replace('<head>', '<head><base href="https://cafe-bara-game.invalid/">')
   page.set_content(html,wait_until='load')
   page.wait_for_timeout(700)
   assert page.locator('#introOverlay').is_visible()
   assert page.locator('#menuCatalog img').count()==12, page.locator('#menuCatalog img').count()
   assert page.locator('img.brand-avatar').is_visible()
   page.locator('#playBtn').click()
   page.locator('#galleryBtn').click()
   assert page.locator('.gallery-board img').count()==24
   page.locator('#galleryBackBtn').click()
   page.wait_for_timeout(2800)
   state=page.evaluate('CafeBaraDebug.getState()')
   assert state['shift']['orders'], 'Expected order to arrive'
   order=state['shift']['orders'][0]
   recipe=next(r for r in page.evaluate('CafeBaraDebug.recipes') if r['id']==order['recipeId'])
   moneyBefore=state['save']['coins']
   page.locator(f'[data-order="{order["id"]}"]').click()
   page.screenshot(path=str(BASE/f'preview_play_{viewport[0]}.png'),full_page=True)
   for ing in recipe['requires']:
    page.locator(f'button[data-ingredient="{ing}"]').click()
   assert page.locator('#brewBtn').is_enabled()
   page.locator('#brewBtn').click()
   page.wait_for_timeout(4100)
   assert page.locator('#serveBtn').is_enabled(),'Serve button not enabled'
   page.locator('#serveBtn').click()
   later=page.evaluate('CafeBaraDebug.getState()')
   assert later['save']['totalServed']>=1
   assert later['save']['coins']>moneyBefore
   page.locator('#pauseBtn').click()
   # product catalogue click opens full illustrated recipe board
   page.locator('[data-catalog="latte"]').click()
   assert page.locator('.recipe-book img').count()==12
   page.locator('#closeRecipeBookBtn').click()
   widthOk=page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 3')
   print('VIEWPORT',viewport,'responsive',widthOk,'errors',errors,'bad HTTP',bad[:5], 'total served',later['save']['totalServed'],'assets images',page.locator('img').count())
   assert widthOk, f'Horizontal overflow {viewport}: {page.evaluate("document.documentElement.scrollWidth")}'
   assert not errors,errors
   assert not bad,bad
   shot=BASE/f'preview_{viewport[0]}.png';page.screenshot(path=str(shot),full_page=True)
   if viewport[0]==1450:
    # After reload, money and total served persisted
    total=later['save']['totalServed']
    page.set_content(html,wait_until='load')
    saved=page.evaluate('CafeBaraDebug.getState()')
    assert saved['save']['totalServed']==total
   page.close()
  browser.close()
finally:
 server.terminate();server.wait(timeout=3)
