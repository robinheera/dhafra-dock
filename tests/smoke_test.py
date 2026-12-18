"""Dhafra Dock automated test of the main flows, in prototype mode (everything saved in the browser).

It copies app/ to a temporary folder with shared mode switched off, serves it on this computer,
then plays two businesses and a visitor in a phone-sized browser:
storage, Get it ready at Liwa train station, tyre booking with the price list and smart pick,
accept, done, review and points, the busy switch, decline, recovery with a location, and Arabic.
Then it opens the real app/ folder with ?demo (the judges' demo link) and checks that the demo stays in
the browser, never contacts the shared database, and works with its two sample businesses.
The result is written to tests/last_run.txt.

Run:  pip install playwright  &&  python -m playwright install chromium
      python tests/smoke_test.py            (or set CHROME_PATH to use an installed Chrome)
"""
import datetime, functools, http.server, os, re, shutil, socketserver, sys, tempfile, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tests', 'last_run.txt')
results, errors = [], []

def check(name, ok, detail=''):
    results.append(('PASS' if ok else 'FAIL', name, detail))
    print(('PASS ' if ok else 'FAIL ') + name + (f'  ({detail})' if detail else ''), flush=True)

def serve(folder):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    handler = functools.partial(Quiet, directory=folder)
    httpd = socketserver.TCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, f'http://127.0.0.1:{httpd.server_address[1]}/'

def prototype_copy():
    tmp = tempfile.mkdtemp(prefix='dhafra-dock-test-')
    dst = os.path.join(tmp, 'app'); shutil.copytree(os.path.join(ROOT, 'app'), dst)
    p = os.path.join(dst, 'app.js'); s = open(p, encoding='utf-8').read()
    s, n = re.subn(r'\n    FIREBASE: \{.*?\n    \},', '\n    FIREBASE: null,', s, count=1, flags=re.S)
    open(p, 'w', encoding='utf-8').write(s)
    return tmp, dst

def demo_checks():
    """The demo link (app/?demo) on the real app folder, where shared mode is switched on."""
    httpd, base = serve(os.path.join(ROOT, 'app'))
    shared_calls = []
    with sync_playwright() as p:
        kw = {'headless': True}
        if os.environ.get('CHROME_PATH'): kw.update(executable_path=os.environ['CHROME_PATH'], args=['--no-sandbox'])
        b = p.chromium.launch(**kw)
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='en-US')
        page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append('demo: ' + str(e)))
        page.on('request', lambda r: shared_calls.append(r.url) if re.search(r'firebase|firestore|identitytoolkit|securetoken', r.url) else None)

        def click(sel): page.eval_on_selector(sel, 'e => e.click()'); page.wait_for_timeout(250)
        def go(h): page.evaluate(f"location.hash = '#/{h}'"); page.wait_for_timeout(400)
        def db(): return page.evaluate("JSON.parse(localStorage.getItem('dhafraDock.demo') || '{}')")
        def logout(): go('profile'); page.once('dialog', lambda d: d.accept()); click('[data-act=logout]')
        def login(phone, pw):
            go('login'); page.fill('#li-phone', phone); page.fill('#li-pass', pw)
            click('form[data-form=login] button[type=submit]'); page.wait_for_timeout(500)

        page.goto(base + '?demo', wait_until='load'); page.wait_for_timeout(600)
        click('button[data-act=set-lang][data-v=en]'); page.wait_for_timeout(300)
        hosts = [u for u in db().get('users', []) if u.get('role') == 'host']
        txt = page.inner_text('#app').replace('\u00a0', ' ')
        check('demo link opens with two sample businesses and its log-ins shown', len(hosts) == 2 and '050 000 0001' in txt)

        go('signup'); click('#role-visitor'); page.fill('#su-name-en', 'Judge Test'); page.dispatch_event('#su-name-en', 'input')
        page.fill('#su-phone', '0509999999'); page.fill('#su-pass', 'judge123'); click('#su-agree')
        click('form[data-form=signup] button[type=submit]'); page.wait_for_timeout(500)
        go('tyre'); click('#ty-p2'); click('#tys-inflate')
        box = page.inner_text('#pv-box')
        check('demo visitor sees both sample businesses and the 20% offer', 'Garage' in box and 'Tyres' in box and '20% off' in box)
        for v, t in page.eval_on_selector_all('#pv-box input[name=pv]', "els => els.map(e => [e.value, (e.closest('label')||e.parentElement).innerText])"):
            if 'Tyres' in t: click(f'#pv-box input[name=pv][value="{v}"]'); break
        click('form[data-form=tyre] button[type=submit]')
        links = page.eval_on_selector_all('a[href^="tel:"], a[href*="wa.me"]', 'els => els.length')
        check('demo never offers to call or message the sample numbers', links == 0, f'{links} links' if links else '')
        logout()
        login('050 000 0002', 'demo123'); click('[data-act=accept-tyre]')
        page.once('dialog', lambda d: d.accept()); click('[data-act=done-tyre]')
        check('demo business logs in with demo123, accepts and finishes the job', (db().get('tyres') or [{}])[-1].get('status') == 'done')
        logout(); click('[data-act=demo-reset]'); page.wait_for_timeout(900)
        d = db()
        check('"Start the demo again" clears the demo and brings back the sample businesses', not d.get('tyres') and len(d.get('users', [])) == 2)
        check('the demo never contacts the shared database', not shared_calls, f'{len(shared_calls)} requests' if shared_calls else '')
        b.close()
    httpd.shutdown()

def main():
    tmp, app_dir = prototype_copy()
    httpd, base = serve(app_dir)
    with sync_playwright() as p:
        kw = {'headless': True}
        if os.environ.get('CHROME_PATH'): kw.update(executable_path=os.environ['CHROME_PATH'], args=['--no-sandbox'])
        b = p.chromium.launch(**kw)
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='en-US',
                            geolocation={'latitude': 23.05, 'longitude': 53.80}, permissions=['geolocation'])
        page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        names = []

        def click(sel): page.eval_on_selector(sel, 'e => e.click()'); page.wait_for_timeout(250)
        def go(h): page.evaluate(f"location.hash = '#/{h}'"); page.wait_for_timeout(400)
        def db(): return page.evaluate("JSON.parse(localStorage.getItem('dhafraDock.v2') || '{}')")
        def signup(role, en, phone, area=None, services=(), prices=None, offer=None):
            go('signup'); click(f'#role-{role}')
            page.fill('#su-name-en', en); page.dispatch_event('#su-name-en', 'input')
            page.wait_for_timeout(150); names.append(page.input_value('#su-name-ar'))
            page.fill('#su-phone', phone); page.fill('#su-pass', 'test1234')
            if role == 'host':
                if area: page.select_option('#su-area', area)
                for s in services: click(f'#off-{s}')
                for k, v in (prices or {}).items(): page.fill(f'#{k}', str(v))
                if offer: page.fill('#su-offer', str(offer[0])); page.select_option('#su-for', offer[1])
            click('#su-agree'); click('form[data-form=signup] button[type=submit]'); page.wait_for_timeout(400)
            return page.evaluate('location.hash') == '#/home'
        def logout(): go('profile'); page.once('dialog', lambda d: d.accept()); click('[data-act=logout]')
        def login(phone):
            go('login'); page.fill('#li-phone', phone); page.fill('#li-pass', 'test1234')
            click('form[data-form=login] button[type=submit]'); page.wait_for_timeout(400)
        def choose(name):
            for v, t in page.eval_on_selector_all('#pv-box input[name=pv]', "els => els.map(e => [e.value, (e.closest('label')||e.parentElement).innerText])"):
                if name in t: click(f'#pv-box input[name=pv][value="{v}"]'); return True
            return False

        page.goto(base, wait_until='load'); click('button[data-act=set-lang][data-v=en]')
        check('sign up business 1 (Mezaira\'a: storage, tyres, recovery)', signup('host', 'Saeed Tyres', '0501111111', 'liwa', ('storage', 'tyre', 'rescue'))); logout()
        check('sign up business 2 (Hameem: tyres, recovery, 20% offer)', signup('host', 'Hameem Garage', '0503333333', 'hameem', ('tyre', 'rescue'), {'su-tyre-inflate': 30}, (20, 'week'))); logout()
        check('sign up visitor', signup('visitor', 'Ahmed Ali', '0502222222'))
        check('Arabic name filled in from the English one', bool(re.search('[\u0600-\u06FF]', names[-1] or '')), names[-1])

        # tyre booking with the price list and smart pick
        go('tyre'); click('#ty-p2'); click('#tys-inflate')
        box = page.inner_text('#pv-box')
        check('price list shows both businesses and the 20% offer', 'Saeed' in box and 'Hameem' in box and '20% off' in box)
        check('smart pick suggests one business with a reason', 'Smart pick suggests' in box)
        choose('Hameem'); click('form[data-form=tyre] button[type=submit]')
        t = db()['tyres'][-1]
        check('booking saves the agreed price after the offer', t.get('priceAed') == 24 and t.get('listAed') == 30, f"AED {t.get('priceAed')} from {t.get('listAed')}")
        wa = page.eval_on_selector_all('a[href*="wa.me/971503333333"]', 'els => els.length')
        check('WhatsApp button goes to the chosen business', wa > 0)
        logout(); login('0503333333'); click('[data-act=accept-tyre]')
        page.once('dialog', lambda d: d.accept()); click('[data-act=done-tyre]')
        check('business accepts and marks the job done', db()['tyres'][-1]['status'] == 'done'); logout()
        login('0502222222'); go('requests'); click('[data-act=req-tab][data-v=tyre]')
        page.eval_on_selector_all('[data-act=rv-star]', 'els => els[els.length - 1].click()'); click('[data-act=rv-post]')
        check('visitor leaves a 5-star review', db()['tyres'][-1].get('rating') == 5)
        go('home'); check('review earns 20 points', '20 points' in page.inner_text('#app'))

        # storage and Get it ready at Liwa station
        go('storage'); page.select_option('#st-loc', 'liwa'); page.select_option('#st-plan', 'month')
        choose('Saeed'); click('form[data-form=storage] button[type=submit]')
        s = db()['storage'][-1]
        check('storage booking for 1 month at the business price', s['status'] == 'requested' and s.get('priceAed') == 300, f"AED {s.get('priceAed')}")
        logout(); login('0501111111'); click('[data-act=accept-storage]')
        check('business checks the vehicle in', db()['storage'][-1]['status'] == 'stored'); logout()
        login('0502222222'); go(f"ready/{db()['storage'][-1]['id']}"); click('[data-act=ready-station]')
        click('form[data-form=ready] button[type=submit]'); s = db()['storage'][-1]
        check('Get it ready with delivery to Liwa train station', s['status'] == 'preparing' and s.get('deliverTo') == 'Liwa train station')
        logout(); login('0501111111')
        check('business sees where to deliver', 'Deliver to: Liwa train station' in page.inner_text('#app'))
        click('[data-act=mark-ready]'); check('business marks the vehicle ready', db()['storage'][-1]['status'] == 'ready'); logout()

        # busy switch and decline
        login('0503333333'); click('#avail-home'); logout()
        login('0502222222'); go('tyre'); click('#ty-p2'); click('#tys-inflate')
        box = page.inner_text('#pv-box')
        check('a busy business leaves the price list', 'Hameem' not in box and 'Saeed' in box)
        choose('Saeed'); click('form[data-form=tyre] button[type=submit]'); logout()
        login('0501111111'); page.once('dialog', lambda d: d.accept()); click('[data-act=decline]')
        check('business declines a request', db()['tyres'][-1]['status'] == 'declined'); logout()

        # recovery with the phone's location
        login('0502222222'); go('rescue')
        if page.query_selector('[data-act=locate]'): click('[data-act=locate]'); page.wait_for_timeout(800)
        click('#rsk-pull')
        if page.query_selector('#pv-box input[name=pv][value="*"]'): click('#pv-box input[name=pv][value="*"]')
        click('form[data-form=rescue] button[type=submit]'); r = db()['rescues'][-1]
        check('recovery request with location sent to every available helper', r.get('status') == 'open')
        logout(); login('0501111111'); click('[data-act=onway]')
        page.once('dialog', lambda d: d.accept()); click('[data-act=done-rescue]')
        check('helper goes and finishes the recovery', db()['rescues'][-1]['status'] == 'done')

        # Arabic
        click('[data-act=toggle-lang]') if page.query_selector('[data-act=toggle-lang]') else None
        go('home')
        if page.evaluate('document.documentElement.lang') != 'ar': click('[data-act=toggle-lang]')
        check('whole app switches to Arabic, right to left', page.evaluate('document.documentElement.dir') == 'rtl')
        go('stats'); check('activity summary counts income for local businesses', 'درهم' in page.inner_text('#app'))
        b.close()
    httpd.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    demo_checks()

    passed = sum(1 for r in results if r[0] == 'PASS')
    stamp = datetime.datetime.now().astimezone().strftime('%d %B %Y, %H:%M %Z')
    lines = [f'Dhafra Dock automated test: {passed} of {len(results)} checks passed, {len(errors)} page errors', f'Run: {stamp}', '']
    lines += [f'{r[0]}  {r[1]}' + (f'  ({r[2]})' if r[2] else '') for r in results]
    if errors: lines += ['', 'Page errors:'] + errors
    open(OUT, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('\n'.join(lines[:2]))
    return 0 if passed == len(results) and not errors else 1

if __name__ == '__main__':
    sys.exit(main())
