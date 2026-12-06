from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1100,'height':700}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<div class="section-title">🔍 Entdecken &amp; prüfen</div><h2>Unbekannter Titel</h2><div id="tab-dao1"></div>')
 page.add_style_tag(path=root/'help/help.css');page.add_script_tag(path=root/'help/help-general.js');page.add_script_tag(path=root/'help/context-help.js')
 q=page.get_by_role('button',name='Hilfe zu Entdecken & prüfen');q.hover();tip=page.get_by_role('tooltip');assert tip.is_visible() and 'unerwartete Guthaben' in tip.inner_text();page.locator('h2').hover();assert not tip.is_visible();q.focus();assert tip.is_visible();page.keyboard.press('Escape');assert not tip.is_visible()
 page.evaluate("document.querySelector('#tab-dao1').innerHTML='<div class=chain-title>⛏️ Bot-Claims</div>'")
 q2=page.get_by_role('button',name='Hilfe zu Bot-Claims');q2.wait_for();q2.hover();assert 'nachgewiesene Auszahlungen' in tip.inner_text();assert page.locator('.wt-context-help').count()==2
 page.evaluate("document.querySelector('#tab-dao1').innerHTML='<div class=chain-title>🤝 Referral Rewards</div>'");page.get_by_role('button',name='Hilfe zu Referral Rewards').hover();assert 'Miner-Auszahlungen' in tip.inner_text();assert page.locator('.wt-context-help').count()==2
 assert not errors,errors
 print('Desktop: hover, keyboard, Escape, dynamic titles, no duplicates: PASS')
 mobile=b.new_page(viewport={'width':360,'height':640},has_touch=True,is_mobile=True)
 mobile.set_content('<meta name="viewport" content="width=device-width,initial-scale=1"><h2>Entdecken &amp; prüfen</h2>');mobile.add_style_tag(path=root/'help/help.css');mobile.add_script_tag(path=root/'help/help-general.js');mobile.add_script_tag(path=root/'help/context-help.js');mq=mobile.get_by_role('button',name='Hilfe zu Entdecken & prüfen');mq.tap();mt=mobile.get_by_role('tooltip');assert mt.is_visible();r=mt.bounding_box();assert r['x']>=0 and r['x']+r['width']<=360;mq.tap();assert not mt.is_visible();print('Mobile: tap, dismiss, viewport fit: PASS');b.close()
