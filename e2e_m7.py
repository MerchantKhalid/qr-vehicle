# Run after e2e_m5.py.
exec(open('e2e_m2.py').read().split('try:')[0].replace('app2','app7'))
try:
  sql('DELETE FROM "RateLimit"'); sql('DELETE FROM "Vehicle"')
  sql('UPDATE "User" SET role=\'ADMIN\' WHERE email=\'ana@example.pt\'')
  sql('INSERT INTO "Vehicle" (id,"userId",type,nickname,manufacturer,model,colour,"qrToken") VALUES (\'v7\',\'u2\',\'CAR\',\'Rui\',\'Fiat\',\'Panda\',\'Red\',\'t7\')')
  with sync_playwright() as p:
    br = p.chromium.launch()
    def page(): return br.new_context(locale='en-GB').new_page()
    def login(e):
      pg=page(); pg.goto(B+'/login'); pg.fill('[name=email]',e); pg.fill('[name=password]','second-password-2'); pg.click('.plate button'); wait(pg); return pg
    def click(pg,name): pg.get_by_role('button',name=name,exact=True).first.click(); wait(pg)
    v=page(); v.goto(B+'/q/t7'); v.check('[name=reason][value="0"]'); click(v,'Send anonymous message'); click(v,'Report abuse'); check('report filed', sql('SELECT count(*) FROM "Report"')=='1')
    rui=login('rui@example.pt'); check('non-admin gets 404', rui.goto(B+'/admin').status==404)
    a=login('ana@example.pt'); a.goto(B+'/admin'); check('admin sees report', 'Reported by visitor' in a.inner_text('body'))
    click(a,'Mark resolved'); check('resolved', 'Abuse reports (0)' in a.inner_text('body'))
    click(a,'Suspend'); rui.goto(B+'/dashboard'); check('suspended: signed out', '/login' in rui.url)
    v.goto(B+'/q/t7'); check('suspended: QR off', 'Panda' not in v.content())
    check('suspended: cannot sign in', '/login' in login('rui@example.pt').url)
    click(a,'Unsuspend'); r=login('rui@example.pt'); r.goto(B+'/account'); r.fill('[name=password] >> nth=-1','wrong-password'); click(r,'Delete my account'); check('delete needs password', 'Wrong password' in r.content())
    r.fill('[name=password] >> nth=-1','second-password-2'); click(r,'Delete my account')
    check('account and data deleted', sql('SELECT (SELECT count(*) FROM "User" WHERE id=\'u2\')+(SELECT count(*) FROM "Vehicle")+(SELECT count(*) FROM "Conversation")+(SELECT count(*) FROM "Report")')=='0')
finally: srv.terminate()
