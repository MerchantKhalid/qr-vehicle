# Run after e2e.py (uses the account it creates).
import subprocess, time
from playwright.sync_api import sync_playwright
log = open('/tmp/app2.log','w')
srv = subprocess.Popen(['node_modules/.bin/next','start'], stdout=log, stderr=log); time.sleep(5)
B='http://localhost:3000'
def sql(q): return subprocess.check_output(['psql','postgresql://qr:qr@localhost:5432/qr','-tAc',q], text=True).strip()
def check(n, ok): print(('PASS ' if ok else 'FAIL ')+n)
def wait(pg): pg.wait_for_timeout(1500)
try:
  sql('DELETE FROM "RateLimit"')
  with sync_playwright() as p:
    br = p.chromium.launch()
    def login(email):
      pg = br.new_context(locale='en-GB').new_page(); pg.goto(B+'/login')
      pg.fill('[name=email]', email); pg.fill('[name=password]', 'second-password-2'); pg.click('.plate button'); wait(pg); return pg
    a = login('ana@example.pt')
    a.goto(B+'/vehicles/new')
    for k,v in dict(nickname='Blue', manufacturer='Renault', model='Clio', colour='Blue', registration='aa-00-bb').items(): a.fill(f'[name={k}]', v)
    a.click('.plate button'); wait(a); check('add', 'Blue' in a.content() and 'AA-00-BB' in a.content())
    vid = sql('SELECT id FROM "Vehicle"')
    a.goto(f'{B}/vehicles/{vid}/edit'); a.fill('[name=nickname]', 'Azul'); a.click('.plate button'); wait(a); check('edit', 'Azul' in a.content())
    sql('INSERT INTO "User" (id,email,"passwordHash","verifiedAt") SELECT \'u2\',\'rui@example.pt\',"passwordHash",now() FROM "User" WHERE email=\'ana@example.pt\'')
    token = sql('SELECT "qrToken" FROM "Vehicle"'); url = f'{B}/q/{token}'
    def scan(path):
      import cv2; return cv2.QRCodeDetector().detectAndDecode(cv2.imread(path))[0]
    for f in ('png','pdf'):
      r = a.request.get(f'{B}/vehicles/{vid}/qr?format={f}'); open(f'/tmp/q.{f}','wb').write(r.body())
    subprocess.check_call(['pdftoppm','-png','-r','200','-singlefile','/tmp/q.pdf','/tmp/sticker'])
    check('PNG scans', scan('/tmp/q.png') == url); check('PDF sticker scans', scan('/tmp/sticker.png') == url)
    anon = br.new_context(locale='en-GB').new_page(); anon.goto(url)
    check('public page', 'Clio' in anon.content() and 'ana@' not in anon.content() and 'AA-00-BB' not in anon.content())
    check('six reasons', anon.locator('[name=reason]').count() == 6)
    anon.set_viewport_size({'width':360,'height':740}); anon.reload()
    check('fits phone', anon.evaluate('document.documentElement.scrollWidth <= innerWidth'))
    ptp = br.new_context(locale='pt-PT').new_page(); ptp.goto(url); check('Portuguese', 'Porque quer contactar' in ptp.content())
    check('unknown code 404', anon.goto(B+'/q/nope').status == 404)
    a.goto(f'{B}/vehicles/{vid}'); a.get_by_text('Vehicle details').click(); a.get_by_role('switch', name='Hide manufacturer and model').click(); wait(a)
    anon.goto(url); check('model hidden', 'Clio' not in anon.content())
    a.goto(f'{B}/vehicles/{vid}'); a.get_by_role('switch', name='Deactivate QR code').click(); wait(a)
    anon.goto(url); check('deactivated hides vehicle', 'Clio' not in anon.content())
    b = login('rui@example.pt')
    check('other owner cannot download', b.request.get(f'{B}/vehicles/{vid}/qr').status == 404)
    r = b.goto(f'{B}/vehicles/{vid}'); check('other owner gets 404', r.status == 404)
    b.goto(B+'/vehicles'); check('other owner list empty', 'Azul' not in b.content())
    a.goto(f'{B}/vehicles/{vid}/edit'); a.check('[name=confirm]'); a.get_by_text('Delete vehicle', exact=True).click(); wait(a)
    check('delete', sql('SELECT count(*) FROM "Vehicle"') == '0')
finally: srv.terminate()
