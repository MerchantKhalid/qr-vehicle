# Run after e2e.py and e2e_m2.py.
exec(open('e2e_m2.py').read().split('try:')[0].replace('app2','app5'))
try:
  sql('DELETE FROM "RateLimit"')
  sql('INSERT INTO "Vehicle" (id,"userId",type,nickname,manufacturer,model,colour,"qrToken") SELECT \'v5\',id,\'CAR\',\'Azul\',\'Renault\',\'Clio\',\'Blue\',\'t5\' FROM "User" WHERE email=\'ana@example.pt\'')
  with sync_playwright() as p:
    br = p.chromium.launch()
    def page(): return br.new_context(locale='en-GB').new_page()
    v = page(); v.goto(B+'/q/t5'); v.check('[name=reason][value="2"]'); v.fill('textarea','Lights on <b>x</b>'); v.get_by_text('Send anonymous message').click(); wait(v)
    check('sent', '/c/' in v.url and 'Lights on' in v.content() and '<b>x' not in v.content())
    check('owner emailed', '/messages' in open('/tmp/app5.log').read())
    check('owner private', 'ana@' not in v.content())
    a = page(); a.goto(B+'/login'); a.fill('[name=email]','ana@example.pt'); a.fill('[name=password]','second-password-2'); a.click('.plate button'); wait(a)
    check('unread count', 'Messages (1)' in a.content())
    a.goto(B+'/messages'); a.get_by_text('Azul').click(); wait(a); a.fill('textarea','Thank you, coming'); a.get_by_role('button',name='Send reply').click(); wait(a)
    v.reload(); check('visitor sees reply', 'Thank you, coming' in v.content())
    v.fill('textarea','Great'); v.get_by_role('button',name='Send reply').click(); wait(v); a.reload(); check('follow-up', 'Great' in a.content())
    a.get_by_text('Block this conversation').click(); wait(a); v.reload(); check('blocked', v.locator('textarea').count()==0)
    check('bad link 404', page().goto(B+'/c/nope').status == 404)
    s = page()
    for i in range(9):
      s.goto(B+'/q/t5'); s.check('[name=reason][value="0"]'); s.get_by_text('Send anonymous message').click(); wait(s)
    check('spam limited', 'Too many messages' in s.content())
finally: srv.terminate()
