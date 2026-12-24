import re, subprocess, time
from playwright.sync_api import sync_playwright
log = open('/tmp/app.log','w')
srv = subprocess.Popen(['node_modules/.bin/next','start'], stdout=log, stderr=log); time.sleep(5)
B='http://localhost:3000'; E='ana@example.pt'
def link(kind): return re.findall(rf'{B}/{kind}\?token=[\w-]+', open('/tmp/app.log').read())[-1]
try:
  with sync_playwright() as p:
    pg = p.chromium.launch().new_page(locale='en-GB')
    def send(path, **v):
      if path: pg.goto(path if path.startswith('http') else B+path)
      for k,x in v.items(): pg.fill(f'input[name={k}]', x)
      pg.click('.plate button'); pg.wait_for_timeout(1500)
    def check(name, ok): print(('PASS ' if ok else 'FAIL ')+name)
    pg.goto(B+'/dashboard'); check('dashboard protected', '/login' in pg.url)
    send('/register', email=E, password='first-password-1'); v=link('verify')
    send('/login', email=E, password='first-password-1'); check('unverified blocked', '/login' in pg.url)
    send(v); check('email verified', 'now sign in' in pg.content())
    send(v); check('verify link single use', 'expired' in pg.content())
    send('/login', email=E, password='first-password-1'); check('login', '/dashboard' in pg.url)
    pg.goto(B+'/account'); pg.get_by_role('button',name='Sign out').click(); pg.wait_for_timeout(1500); check('logout', '/login' in pg.url)
    send('/forgot', email=E); send(link('reset'), password='second-password-2'); check('reset', 'now sign in' in pg.content())
    send('/login', email=E, password='first-password-1'); check('old password rejected', '/login' in pg.url)
    send('/login', email=E, password='second-password-2'); check('new password works', '/dashboard' in pg.url)
    for i in range(6): send('/login', email='x@example.pt', password='wrong-password')
    check('rate limit', 'Too many' in pg.content())
finally: srv.terminate()
