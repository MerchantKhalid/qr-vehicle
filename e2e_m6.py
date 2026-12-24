# Run after e2e.py. Twilio is replaced by a local mock.
import os, subprocess, time, threading, re, urllib.parse
from http.server import BaseHTTPRequestHandler, HTTPServer
from playwright.sync_api import sync_playwright
calls=[]
class H(BaseHTTPRequestHandler):
  def do_POST(s):
    calls.append(urllib.parse.parse_qs(s.rfile.read(int(s.headers['Content-Length'])).decode())); s.send_response(201); s.end_headers()
  def log_message(s,*a): pass
threading.Thread(target=HTTPServer(('127.0.0.1',4010),H).serve_forever,daemon=True).start()
B='http://localhost:3000'
def sql(q): return subprocess.check_output(['psql','postgresql://qr:qr@localhost:5432/qr','-tAc',q],text=True).strip()
def check(n,ok): print(('PASS ' if ok else 'FAIL ')+n)
def run(extra, fn):
  srv=subprocess.Popen(['node_modules/.bin/next','start'],env={**os.environ,**extra},stdout=open('/tmp/app6.log','w'),stderr=subprocess.STDOUT); time.sleep(5)
  try:
    sql('DELETE FROM "RateLimit"')
    with sync_playwright() as p:
      br=p.chromium.launch(); fn(lambda: br.new_context(locale='en-GB').new_page())
  finally: srv.terminate(); srv.wait(); time.sleep(1)
sql('DELETE FROM "Vehicle"')
sql('INSERT INTO "Vehicle" (id,"userId",type,nickname,manufacturer,model,colour,"qrToken") SELECT \'v6\',id,\'CAR\',\'Azul\',\'Renault\',\'Clio\',\'Blue\',\'t6\' FROM "User" LIMIT 1')
def visit(page, button):
  v=page(); v.goto(B+'/q/t6'); v.locator('summary').click(); v.fill('[name=phone]','912 345 678'); v.check('[name=consent]'); v.get_by_role('button',name=button).click(); v.wait_for_timeout(1500); return v
def noprovider(page):
  v=visit(page,'Request a callback'); check('callback request', '/c/' in v.url and '+351912345678' in v.content())
def provider(page):
  a=page(); a.goto(B+'/login'); a.fill('[name=email]','ana@example.pt'); a.fill('[name=password]','second-password-2'); a.click('.plate button'); a.wait_for_timeout(1500)
  a.goto(B+'/account'); f=a.locator('form').filter(has_text='Call me with a code'); f.locator('[name=phone]').fill('961 111 222'); f.get_by_role('button').click(); a.wait_for_timeout(1500)
  code=''.join(re.findall(r'\d',calls[-1]['Twiml'][0].split('é ')[1].split('.')[0]))
  g=a.locator('form').filter(has_text='Confirm code'); g.locator('[name=phone]').fill('961111222'); g.locator('[name=code]').fill(code); g.get_by_role('button').click(); a.wait_for_timeout(1500)
  check('phone confirmed', sql('SELECT phone FROM "User" WHERE phone IS NOT NULL')=='+351961111222')
  v=visit(page,'Call anonymously'); c=calls[-1]
  check('bridged call', c['To']==['+351961111222'] and c['From']==['+351210000000'] and '+351912345678' in c['Twiml'][0])
  check('owner number hidden', '961' not in v.content())
  for i in range(3): v=visit(page,'Call anonymously')
  check('call rate limit', 'Too many' in v.content())
run({'TWILIO_ACCOUNT_SID':''}, noprovider)
run({'TWILIO_ACCOUNT_SID':'ACtest','TWILIO_AUTH_TOKEN':'x','TWILIO_FROM_NUMBER':'+351210000000','TWILIO_API_BASE':'http://127.0.0.1:4010'}, provider)
