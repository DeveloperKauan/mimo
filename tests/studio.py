from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 import os
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 p=browser.new_page(has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((Path(__file__).resolve().parents[1]/'foco.html').as_uri())
 p.set_default_timeout(2500)
 for w,h in [(320,568),(375,667),(390,844),(768,1024),(1366,850)]:
  p.set_viewport_size(dict(width=w,height=h))
  for t in ['unlock','shop','progress','settings','focus']:
   p.evaluate('t=>tab(t)',t)
   p.wait_for_timeout(100)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,t)
  assert p.evaluate("$('slide-start').getBoundingClientRect().bottom<=document.querySelector('.nav').getBoundingClientRect().top")
  print(w,p.evaluate("()=>[$('slide-start').getBoundingClientRect().bottom,document.querySelector('.nav').getBoundingClientRect().top]"))
 p.set_viewport_size(dict(width=390,height=844))
 p.get_by_text('Concentrar',exact=True).click()
 assert p.locator('body.solo').count()
 p.keyboard.press('Escape')
 p.tap('#slide-start')
 p.wait_for_timeout(500)
 assert p.evaluate('!!state.timer.end')
 p.click('[data-tab=progress]')
 p.click('#return-clock')
 p.click('#timer-main')
 assert not p.evaluate('!!state.timer.end')
 p.click('[data-tab=settings]')
 p.get_by_text('Ver meu relatório local').click()
 assert p.locator('.studio-row').count()==4
 assert not errors,errors
 print('ok')
