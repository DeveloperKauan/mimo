import os,threading,http.server
from playwright.sync_api import sync_playwright
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%server.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--no-proxy-server'])
 errors=[]
 def user():
  p=b.new_page(viewport={'width':390,'height':844})
  p.on('pageerror',lambda e:errors.append(str(e)));p.set_default_timeout(3500)
  return p
 a=user();p=user()
 a.goto(url)
 for width in [320,390,768,850,1100,1440]:
  a.set_viewport_size({'width':width,'height':800})
  assert a.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
 a.set_viewport_size({'width':390,'height':844})
 a.click('a[href="foco.html#pet=2"]')
 a.fill('#nick','João 🐳');a.fill('#motto','<b>Teste</b>')
 a.click('#tints button:nth-child(3)');a.click('.editor .primary')
 a.wait_for_function('!!navigator.serviceWorker.controller')
 def share():
  a.get_by_text('Meu cartão',exact=True).click()
  link=a.input_value('#my-link');a.click('#close-modal');return link
 link=share()
 p.goto(link)
 p.click('#accept button')
 assert p.locator('.player').count()==2
 assert p.locator('.player>b:first-child').all_text_contents()==['1º','1º']
 assert p.locator('.player small').nth(1).inner_text()=='<b>Teste</b>'
 a.evaluate("state.history.push({at:Date.now(),type:'focus',minutes:45,task:'Private'})")
 p.goto(share());p.click('#accept button')
 assert 'João' in p.locator('.player').first.inner_text()
 for label in ['Hoje','Mês','Semana']:
  p.get_by_text(label,exact=True).first.click()
  assert '45 min' in p.locator('.player').first.inner_text()
 p.goto(link);p.wait_for_timeout(250)
 assert not p.is_visible('#accept')
 p.reload();p.click('[data-tab=progress]')
 p.get_by_text('+ Grupo',exact=True).click()
 p.fill('#group-name','Biblioteca')
 p.click('#members input')
 p.click('#manage .strong')
 assert p.locator('.player').count()==2
 p.get_by_text('+ Grupo',exact=True).click()
 p.fill('#group-name','Apenas eu')
 p.click('#manage .strong')
 assert p.locator('.player').count()==1
 p.select_option('#club select',value='')
 assert p.locator('.player').count()==2
 p.click('[data-tab=focus]')
 p.get_by_text('+ Matéria',exact=True).click()
 p.fill('#subject-name','Cálculo')
 p.click('.editor .primary')
 p.click('#slide-start')
 p.wait_for_timeout(400)
 p.evaluate('state.timer.end=Date.now();complete()')
 assert p.evaluate('state.history.at(-1).subject')=='Cálculo'
 p.get_by_text('Agenda',exact=True).click()
 assert p.locator('.blocks i').count()==144
 p.fill('#planner form input','Resolver lista')
 p.click('#planner form button')
 assert 'Resolver lista' in p.locator('#agenda-list').inner_text()
 p.click('#carry')
 assert 'Resolver lista' in p.locator('#agenda-list').inner_text()
 p.click('#prev-day')
 assert not p.locator('#agenda-list').inner_text()
 p.click('#close-modal')
 p.click('[data-tab=progress]')
 assert 'Cálculo' in p.locator('#breakdown').inner_text()
 assert p.locator('.player').count()==2
 p.once('dialog',lambda d:d.accept());p.locator('.player').first.click()
 p.get_by_text('Remover da turma').click()
 assert p.locator('.player').count()==1
 a.context.set_offline(True);a.reload();a.click('[data-tab=progress]')
 assert 'João' in a.locator('.player').first.inner_text()
 a.goto(url+'index.html#inicio')
 assert a.locator('h1').inner_text().startswith('Seu foco')
 assert not errors,errors
 print('Social and offline tests passed')
