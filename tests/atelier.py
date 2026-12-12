"""Chromium touch integration, run from project root with CHROME or Playwright's Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(3200)
 p.goto((Path(__file__).resolve().parents[1]/'foco.html').as_uri())
 c=p.context.new_cdp_session(p)
 def touch(kind,x=0,y=0):
  c.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':[] if kind in ['End','Cancel'] else [{'x':x,'y':y,'id':1}]})
 def center(sel):
  r=p.locator(sel).bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
 def drag(a,dest,cancel=False,check=None):
  x,y=center(a);xx,yy=center(dest) if type(dest)==str else (x+dest,y)
  touch('Start',x,y);p.wait_for_timeout(260)
  for i in range(1,9):touch('Move',x+(xx-x)*i/8,y+(yy-y)*i/8)
  p.wait_for_timeout(150)
  if check:check()
  touch('Cancel' if cancel else 'End');p.wait_for_timeout(365)
 def preview():
  assert p.evaluate("activeTab==='focus'") and p.locator('.mimo-finger-tip').inner_text()=='Loja'
 drag('[data-tab=focus]','[data-tab=shop]',True,preview)
 assert p.evaluate("activeTab==='focus'")
 drag('[data-tab=focus]','[data-tab=shop]',False,preview)
 assert p.evaluate("activeTab==='shop'")
 assert p.locator('#rack button').count()==26
 assert p.evaluate("""()=>catalog.filter(i=>['head','animal','outfit'].includes(i.slot)&&!i.id.startsWith('none-')).every(i=>!!mimoLayers[i.id.replace(/^duckling/,'duck')])""")
 drag('[data-look=fish]','[data-look=cat]')
 assert p.locator('#at-name').inner_text().startswith('Gatinho')
 p.tap('[data-look=fish]')
 p.wait_for_timeout(150)
 drag('#model',-101)
 assert p.locator('#at-name').inner_text().startswith('Gatinho'),p.locator('#at-name').inner_text()
 drag('[data-rack=animal]','[data-rack=outfit]')
 assert p.locator('#rack button').count()==25
 p.tap('[data-look=denim]')
 p.tap('[data-rack=head]')
 p.tap('[data-look=cap]')
 p.tap('[data-rack=buddy]')
 p.tap('[data-look=plant]')
 p.tap('#at-apply')
 assert p.evaluate("petActive()&&state.world.coins===0&&state.world.wear.animal==='cat'&&state.world.wear.outfit==='denim'&&state.world.wear.head==='cap'&&state.world.wear.buddy==='plant'"),p.evaluate('state.world.wear')
 p.reload();p.tap('[data-tab=shop]')
 assert p.evaluate("petActive()&&state.world.wear.outfit==='denim'&&state.world.adoptedAtFocus===0")
 p.tap('[data-rack=outfit]')
 p.tap('[data-look=vasco-home]')
 p.evaluate('window.scrollTo(0,0)')
 p.tap('#at-apply')
 assert 'Focar' in p.inner_text('#at-confirm')
 p.tap('#close-modal')
 assert p.evaluate("state.world.coins===0&&state.world.wear.outfit==='denim'")
 p.evaluate("coinChange(500,'Teste');renderAll()")
 p.tap('#at-apply')
 p.tap('#at-confirm')
 assert p.evaluate("state.world.wear.outfit==='vasco-home'&&state.world.coins===500-itemBy('vasco-home').price")
 p.tap('[data-look=none-outfit]')
 p.tap('#at-apply')
 assert p.evaluate("state.world.wear.outfit==='none-outfit'")
 p.tap('[data-realm=world]')
 assert p.is_visible('#world-hero') and not p.is_visible('#atelier')
 drag('[data-world-slot=habitat]','[data-world-slot=light]')
 assert p.locator('[data-item=light-moon]').count()==1
 p.tap('[data-world-slot=habitat]')
 p.click('[data-item=library]')
 p.click('#item-confirm')
 assert p.evaluate("state.world.wear.habitat==='library'")
 p.click('[data-tab=shop]')
 p.click('[data-realm=pet]')
 for w,h in [(320,568),(375,667),(390,844),(768,1024),(1366,850)]:
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(250)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
 p.set_viewport_size({'width':390,'height':844})
 p.click('[data-tab=settings]')
 p.locator('#ambient-toggle').scroll_into_view_if_needed()
 drag('#ambient-toggle',-18)
 assert p.get_attribute('#ambient-toggle','aria-checked')=='false'
 p.click('#my-face')
 assert p.locator('#faces button').count()==32
 p.locator('#faces button').nth(26).click()
 p.click('.editor .primary')
 assert p.locator('#my-face .pet-crop').count()==1
 p.click('[data-tab=focus]')
 x,y=center('.slide-thumb')
 touch('Start',x,y)
 for i in range(1,13):touch('Move',x+19*i,y)
 touch('End');p.wait_for_timeout(550)
 assert p.evaluate('!!state.timer.end')
 assert not errors,errors
 print('Touch, cancellation, adoption, wardrobe, purchases, world changes, persistence and layout passed.')
