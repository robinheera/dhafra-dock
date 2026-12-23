"""Dhafra Dock automated test of the main flows, in prototype mode (everything saved in the browser).

It copies app/ to a temporary folder with shared mode switched off, serves it on this computer,
then plays two businesses and a visitor in a phone-sized browser:
the price list sorted by price, distance and reviews, the sheet that asks before anything is sent, storage with
the condition record both sides agree, Get it ready for someone who comes by train and takes a taxi to the desert, or
meets the business at either station, "Mark done" when the vehicle is handed over, hand-back and the next trip, "Same as last time", the "Back by" check when someone drives into the dunes and is late, tyre
booking with the smart pick, accept, done, review and points, the busy switch, decline, recovery with a location
and with nobody answering, a garage's poster and its page, the yard calculator, and Arabic.
Then it opens the real app/ folder with ?demo (the judges' demo link) and checks that the demo stays in
the browser, never contacts the shared database, and works with its three sample businesses, also when the
phone doesn't share its location.
Then it plays the whole trip on two-phones.html, where an update on one phone must show on the other.
Last, it opens the live app with Firebase blocked, as with no internet, and looks for the saved helpers.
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
        check('demo link opens with three sample businesses and its log-ins shown', len(hosts) == 3 and all(x in txt for x in ('050 000 0001', '050 000 0002', '050 000 0003')))

        go('signup'); click('#role-visitor'); page.fill('#su-name-en', 'Judge Test'); page.dispatch_event('#su-name-en', 'input')
        page.fill('#su-phone', '0509999999'); page.fill('#su-pass', 'judge123'); click('#su-agree')
        click('form[data-form=signup] button[type=submit]'); page.wait_for_timeout(500)
        go('tyre'); click('#ty-p2'); click('#tys-inflate')
        box = page.inner_text('#pv-box')
        check('demo visitor sees the three sample businesses and the 20% offer', all(x in box for x in ('Saeed', 'Khalfan', 'Mariam', '20% off')))
        for v, t in page.eval_on_selector_all('#pv-box input[name=pv]', "els => els.map(e => [e.value, (e.closest('label')||e.parentElement).innerText])"):
            if 'Khalfan' in t: click(f'#pv-box input[name=pv][value="{v}"]'); break
        click('form[data-form=tyre] button[type=submit]'); click('[data-sh=ok]')
        links = page.eval_on_selector_all('a[href^="tel:"], a[href^="sms:"], a[href*="wa.me"]', 'els => els.length')
        check('demo never offers to call or message the sample numbers', links == 0, f'{links} links' if links else '')
        # stuck in the sand, on a phone that doesn't share its location: the list of places does the same job
        go('rescue'); box = page.inner_text('#pv-box'); names = 'Choose a helper' in box and not re.search(r'Tyres|Garage', box)
        click('[data-act=locate]'); page.wait_for_timeout(500); says = page.inner_text('#locStatus'); page.select_option('#rs-near', 'moreeb'); click('[data-act=pv-sort][data-v=distance]')
        kms = page.eval_on_selector_all('#pv-box .q-price b', 'els => els.map(e => e.innerText)')
        check('stuck in the sand: the list shows helpers by name, not "Tyres" or "Garage"', names)
        check('no location: choose the nearest place, and the distances appear', 'nearest place' in says and kms == ['17 km', '53 km', '76 km'], says + ' ' + ', '.join(kms))
        page.click('label.pick-opt:has-text("Saeed")'); page.wait_for_timeout(250); ask = page.inner_text('#sheet').replace('\u00a0', ' '); click('[data-sh=ok]'); r = (db().get('rescues') or [{}])[-1]
        check('and the helper is told where: near Tal Moreeb', '17 km from Tal Moreeb' in ask and r.get('near') == 'moreeb' and r.get('lat') is None and 'Near Tal Moreeb' in page.inner_text('.summary'))
        logout()
        login('050 000 0002', 'demo123'); click('[data-act=accept-tyre]')
        page.once('dialog', lambda d: d.accept()); click('[data-act=done-tyre]')
        check('demo business logs in with demo123, accepts and finishes the job', (db().get('tyres') or [{}])[-1].get('status') == 'done')
        logout(); click('[data-act=demo-reset]'); page.wait_for_timeout(900)
        d = db()
        check('"Start the demo again" clears the demo and brings back the sample businesses', not d.get('tyres') and len(d.get('users', [])) == 3)
        page.goto(base + '?demo&b=demo-garage', wait_until='load'); page.wait_for_timeout(600); txt = page.inner_text('#app').replace('\u00a0', ' ')
        check("the sample garage's poster page works in the demo", 'Saeed (sample)' in txt and 'AED 300' in txt and 'Store my vehicle here' in txt)
        check('the demo never contacts the shared database', not shared_calls, f'{len(shared_calls)} requests' if shared_calls else '')
        b.close()
    httpd.shutdown()

def two_phone_checks():
    """app/two-phones.html: a visitor's phone and a garage's phone, side by side, in English; then the garage's in Arabic."""
    httpd, base = serve(os.path.join(ROOT, 'app'))
    shared_calls = []
    with sync_playwright() as p:
        kw = {'headless': True}
        if os.environ.get('CHROME_PATH'): kw.update(executable_path=os.environ['CHROME_PATH'], args=['--no-sandbox'])
        b = p.chromium.launch(**kw)
        page = b.new_context(viewport={'width': 1440, 'height': 900}, locale='en-US').new_page()
        page.on('pageerror', lambda e: errors.append('two phones: ' + str(e)))
        page.on('request', lambda r: shared_calls.append(r.url) if re.search(r'firebase|firestore|identitytoolkit|securetoken', r.url) else None)
        page.goto(base + 'two-phones.html', wait_until='load'); page.wait_for_timeout(800)
        def phones(): return [next(f for f in page.frames if 'phone=' + s in f.url) for s in ('visitor', 'garage')]
        def tap(f, sel): f.eval_on_selector(sel, 'e => e.click()'); page.wait_for_timeout(350)
        def alert(f): return f.inner_text('#toast') if f.eval_on_selector('#toast', 'e => !e.hidden') else ''
        ahmed, saeed = phones()
        check('two phones: a visitor and a garage, both in English and already logged in',
              ahmed.evaluate('document.documentElement.lang') == 'en' and saeed.evaluate('document.documentElement.lang') == 'en' and 'Hello, Ahmed' in ahmed.inner_text('#app') and 'Hello, Saeed' in saeed.inner_text('#app'))
        ahmed.evaluate("location.hash = '#/storage'"); page.wait_for_timeout(300)
        box = ahmed.inner_text('#pv-box').replace('\u00a0', ' ')
        check('two phones: three garages with their own prices, for one month and for bringing it to you', all(x in box for x in ('AED 300', 'AED 324', 'AED 330', 'Brings it to you: AED 200', 'AED 216', 'AED 280')))
        ahmed.click('label.pick-opt:has(#pv-two-saeed)'); page.wait_for_timeout(300); tap(ahmed, '[data-sh=ok]')
        check("two phones: one tap on Saeed, then Confirm, and his phone has the request at once", 'chose you' in alert(saeed) and '300' in saeed.inner_text('#app'), alert(saeed))
        tap(saeed, '[data-act=check-in]')
        for k, v in (('marks', 'none'), ('fuel', 'half'), ('keys', '2')): tap(saeed, f'[data-act=co-set][data-k={k}][data-v="{v}"]')
        tap(saeed, '[data-act=co-save]'); ahmed.evaluate("location.hash = '#/requests'"); page.wait_for_timeout(300)
        check('two phones: the garage taps the condition, and the visitor reads it', 'Fuel or charge: Half' in ahmed.inner_text('#app') and 'Keys: 2' in ahmed.inner_text('#app'))
        tap(ahmed, '[data-act=an-yes][data-k=co]'); tap(ahmed, 'a[href^="#/ready/"]'); tap(ahmed, '#rd-train'); tap(ahmed, 'form[data-form=ready] button[type=submit]')
        there = 'Tal Moreeb' in alert(saeed) and 'Comes by taxi from Liwa train station' in saeed.inner_text('#app'); tap(saeed, '[data-act=toggle-lang]')
        check('two phones: the garage sees where they meet in the desert, and one tap shows it all in Arabic', there and saeed.evaluate('document.documentElement.dir') == 'rtl' and 'اللقاء في الصحراء: تل مرعب' in saeed.inner_text('#app') and 'محطة قطار ليوا' in saeed.inner_text('#app') and ahmed.evaluate('document.documentElement.lang') == 'en')
        tap(saeed, '[data-act=mark-ready]'); tap(saeed, '[data-act=hand-over]'); gave = 'Saeed handed over your vehicle' in alert(ahmed) and saeed.query_selector('[data-act=hand-over]') is None
        ahmed.evaluate("location.hash = '#/requests'"); page.wait_for_timeout(300)
        def done(): return page.eval_on_selector_all('#steps li.done', 'e => e.length')
        check('two phones: the garage marks the handover done, and the visitor is asked if all is fine', gave and 'Is everything fine with it?' in ahmed.inner_text('#app') and done() == 5); tap(ahmed, '[data-act=an-yes][data-k=bk]')
        asked = done() == 6 and 'Going into the dunes?' in ahmed.inner_text('#app'); tap(ahmed, '[data-act=out-save]')
        check("two phones: before the dunes, the visitor says when he'll be back, and the garage reads it in Arabic", asked and done() == 7 and 'تل مرعب' in saeed.inner_text('.out-item'))
        tap(saeed, '[data-act=out-seen]'); seen = 'Saeed has seen it' in ahmed.inner_text('#app'); page.click('#skip'); page.wait_for_timeout(700)
        check("two phones: one tap moves the clock past that time, and the garage's phone turns red", seen and saeed.query_selector('.item.late') is not None and '999' in saeed.inner_text('.item.late') and bool(re.search('[\u0600-\u06FF]', alert(saeed))))
        tap(ahmed, '[data-act=out-back]')
        check('two phones: he is back, the red card and the red message are gone and every step is done', saeed.query_selector('.item.late') is None and 'لم تُسجَّل' not in alert(saeed) and 'تمت عودة' in alert(saeed) and done() == 8, alert(saeed))
        page.click('#again'); page.wait_for_timeout(900); page.click('#skip'); page.wait_for_timeout(1000); ahmed, saeed = phones()
        skipped = 'Get it ready' in ahmed.inner_text('#app') and done() == 3
        tap(ahmed, 'a[href^="#/ready/"]'); tap(ahmed, '#rd-train'); tap(ahmed, 'form[data-form=ready] button[type=submit]')
        check('"Skip to the train" opens with the buggy already in storage, and the garage hears about the trip', skipped and 'Tal Moreeb' in alert(saeed), alert(saeed))
        page.click('#skip'); page.wait_for_timeout(1000); ahmed, saeed = phones()
        here = done() == 5 and page.inner_text('#clock').startswith('16:1') and 'Meet in the desert: Tal Moreeb' in ahmed.inner_text('#app'); tap(saeed, '[data-act=hand-over]'); tap(ahmed, '[data-act=an-yes][data-k=bk]')
        check('"Skip to the desert" opens where they meet, on the day of the trip; two taps later comes the question before the dunes, back by 17:30', here and done() == 6 and 'Going into the dunes?' in ahmed.inner_text('#app') and ahmed.input_value('[data-k=time]') == '17:30')
        page.click('#again'); page.wait_for_timeout(1000); ahmed, saeed = phones()
        check('"Start again" clears both phones and the clock', done() == 0 and 'Red buggy' not in ahmed.inner_text('#app') and page.evaluate("localStorage.getItem('dhafraDock.two.skip')") is None)
        check('two phones never contact the shared database', not shared_calls, f'{len(shared_calls)} requests' if shared_calls else '')
        b.close()
    httpd.shutdown()

def no_signal_checks():
    """The live app with Firebase out of reach: a stuck visitor still gets the helpers saved on the phone."""
    httpd, base = serve(os.path.join(ROOT, 'app'))
    with sync_playwright() as p:
        kw = {'headless': True}
        if os.environ.get('CHROME_PATH'): kw.update(executable_path=os.environ['CHROME_PATH'], args=['--no-sandbox'])
        b = p.chromium.launch(**kw)
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='en-US', service_workers='block',
                            geolocation={'latitude': 23.05, 'longitude': 53.80}, permissions=['geolocation'])
        ctx.route(re.compile('gstatic|googleapis|firebase'), lambda r: r.abort())
        page = ctx.new_page(); page.on('pageerror', lambda e: errors.append('no signal: ' + str(e)))
        page.goto(base, wait_until='load')
        page.evaluate("""() => { localStorage.setItem('dhafraDock.v2.lang', 'en');
          localStorage.setItem('dhafraDock.helpers', JSON.stringify({ at: '2026-12-22T10:00:00Z', n: 'Ahmed Ali', p: '+971502222222',
            list: [{ en: 'Saeed Recovery', ar: 'سعيد', p: '+971501111111', aEn: "Mezaira'a", aAr: 'مزيرعة' }] })); }""")
        page.reload(wait_until='load'); page.wait_for_timeout(1500)
        txt = page.inner_text('#app')
        check('no internet: the app shows 999 and 998 and the helpers saved on the phone', '999' in txt and '998' in txt and 'Saeed Recovery' in txt)
        page.click('[data-act=help-locate]'); page.wait_for_timeout(800)
        sms = page.get_attribute('a[href^="sms:+971501111111"]', 'href') or ''
        check('no internet: the SMS to a helper carries the location', '23.05000' in sms and 'Ahmed' in sms)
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
        def send(form): click(f'form[data-form={form}] button[type=submit]'); click('[data-sh=ok]')   # the button, then Confirm
        def big(): return page.eval_on_selector_all('#pv-box .pick-opt .q-price', "els => els.map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
        def sort(by): click(f'[data-act=pv-sort][data-v={by}]'); return big()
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
        page.click('label.pick-opt:has-text("Hameem")'); page.wait_for_timeout(250); ask = page.inner_text('#sheet').replace('\u00a0', ' ')
        check('choosing a business asks first, with its price, distance and reviews, and nothing is sent yet', all(x in ask for x in ('Hameem', 'AED 24', '55 km', 'No reviews yet', 'Confirm', 'Go back', 'Cancel')) and not db().get('tyres'))
        click('[data-sh=back]'); none = page.query_selector('#pv-box input[name=pv]:checked') is None and page.evaluate('location.hash') == '#/tyre'
        page.click('label.pick-opt:has-text("Saeed")'); page.wait_for_timeout(250); click('[data-sh=cancel]'); left = page.evaluate('location.hash') == '#/home'
        check('"Go back" returns to the list with nothing chosen, and "Cancel" leaves without sending anything', none and left and not db().get('tyres'))
        go('tyre'); click('#ty-p2'); click('#tys-inflate'); choose('Hameem'); send('tyre')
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
        go('tyre'); click('#ty-p2'); click('#tys-inflate'); pr, km, rv = sort('price'), sort('distance'), sort('reviews')
        check('sorted by price the list shows prices, by distance it shows km, and by reviews it shows the stars', all('AED' in x for x in pr) and 'under 1 km' in km[0] and '55 km' in km[1] and '★ 5.0' in rv[0] and '1 review' in rv[0] and 'No reviews yet' in rv[1], ' | '.join(pr + km + rv)); sort('price')

        # storage and Get it ready for someone who comes by train
        go('storage'); page.select_option('#st-loc', 'liwa'); page.select_option('#st-plan', 'month')
        choose('Saeed'); send('storage')
        s = db()['storage'][-1]
        check('storage booking for 1 month at the business price', s['status'] == 'requested' and s.get('priceAed') == 300, f"AED {s.get('priceAed')}")
        logout()
        def last(): return db()['storage'][-1]
        def screen(): return page.inner_text('#app').replace('\u00a0', ' ')
        def fill_record(marks, fuel, keys, note=''):
            for k, v in (('marks', marks), ('fuel', fuel), ('keys', keys)): click(f'[data-act=co-set][data-k={k}][data-v="{v}"]')
            if note: page.fill('[data-co]', note)
            click('[data-act=co-save]')
        def get_ready(where, station=None, date=None, time=None, ride=None, by=None):
            go(f"ready/{last()['id']}"); click(f'#rd-{where}')
            if station: page.select_option('#rd-station', station)
            if by: click(f'#go-{by}')   # from the station to the dunes: by taxi, or with the business
            if ride: page.fill('#rd-then', ride)
            if date: page.fill('#rd-date', date)
            if time: page.fill('#rd-time', time)
            click('form[data-form=ready] button[type=submit]')
        day = (datetime.date.today() + datetime.timedelta(days=5)).isoformat()

        login('0501111111'); click('[data-act=say-yes]')
        check('business says yes before the vehicle arrives', last()['status'] == 'accepted' and bool(last().get('hostId')))
        click('[data-act=check-in]'); click('[data-act=co-save]')
        check('a vehicle is not checked in until its condition is written', last()['status'] == 'accepted' and page.inner_text('.cond .err') != '')
        fill_record('some', 'half', '2', 'Small scratch on the left door')
        check('business checks the vehicle in with its condition', last()['status'] == 'stored' and last()['condition'] == {'marks': 'some', 'fuel': 'half', 'keys': 2, 'note': 'Small scratch on the left door'})
        logout(); login('0502222222'); txt = screen()
        check('owner sees the condition record', 'Damage seen' in txt and 'Small scratch on the left door' in txt and 'Is this right?' in txt)
        click('[data-act=an-yes][data-k=co]')
        check('owner agrees with the record', last().get('conditionOk') == 'yes' and bool(last().get('conditionOkAt')))
        def price_line(where): click(f'#rd-{where}'); return page.inner_text('#rd-price').replace('\u00a0', ' ')
        go(f"ready/{last()['id']}"); own, bring = price_line('garage'), price_line('train')
        check('the price for bringing the vehicle and collecting it is shown before the request is sent', 'AED 200' in bring and 'nothing extra' in own)
        trailer = page.inner_text('#goField')
        check('a buggy is not allowed on the road, so it comes on a trailer and the visitor is asked how they get to the dunes', page.is_visible('#goField') and page.is_checked('#go-taxi') and 'trailer' in trailer and 'By taxi. Meet me in the desert' in trailer and 'Bring a trailer' in own)
        check('the taxi from Liwa station: how long to allow and about what it costs', 'an hour' in page.inner_text('#rd-hint') and 'AED 50' in page.inner_text('#rd-hint').replace('\u00a0', ' '))
        get_ready('train', time=''); place = page.inner_text('#err')
        get_ready('train', time='', ride='Tal Moreeb')
        check('by taxi, the place in the desert and the time are needed', last()['status'] == 'stored' and 'Write where' in place and 'Choose the time' in page.inner_text('#err'))
        get_ready('train', time='', by='lift')
        check('with the business from the station, the train time is needed', last()['status'] == 'stored' and 'train arrives' in page.inner_text('#err'))
        check('Liwa station is offered first for a vehicle in Liwa, and Madinat Zayed is there too',
              page.input_value('#rd-station') == 'liwa' and page.eval_on_selector_all('#rd-station option', 'e => e.length') == 2)
        get_ready('train', 'liwa', day, '16:30', 'Tal Moreeb', 'taxi')
        check('by train and taxi: they meet at Tal Moreeb, at the time the visitor chose',
              last()['status'] == 'preparing' and last().get('byTaxi') is True and last().get('deliverTo') == 'Tal Moreeb' and last().get('deliverStation') == 'liwa' and last().get('readyTime') == '16:30')
        go('home'); check('the visitor has a button to call a taxi', page.query_selector('a[href="tel:600535353"]') is not None and 'You take a taxi from Liwa train station' in screen())
        logout(); login('0501111111'); txt = screen()
        check('business sees where in the desert, the time, how the visitor comes and the agreed price, with directions',
              'Meet in the desert: Tal Moreeb' in txt and '16:30' in txt and 'Comes by taxi from Liwa train station' in txt and 'Bring and collect: AED 200' in txt and '22.97967,53.78622' in page.get_attribute('.trip .dir-link', 'href'))
        click('[data-act=toggle-lang]'); check('business reads it in Arabic, with the station and Tal Moreeb', 'اللقاء في الصحراء: تل مرعب' in screen() and 'محطة قطار ليوا' in screen()); click('[data-act=toggle-lang]')
        go('profile'); page.fill('#pf-storage-bring', '260'); click('form[data-form=prices] button[type=submit]'); logout()
        login('0502222222'); get_ready('train', 'mz', day, '16:17', 'Tal Moreeb', 'lift'); logout()
        login('0501111111'); txt = screen()
        check('the visitor changes the plan: with the business from Madinat Zayed station, and the business sees it', 'Deliver to: Madinat Zayed train station, then Tal Moreeb' in txt and '16:17' in txt and not last().get('byTaxi'))
        check('the price agreed for a trip stays, even if the business changes its prices later', last().get('bringAed') == 200)
        click('[data-act=mark-ready]'); txt = screen()
        check('business marks the vehicle ready, and the job stays on its home screen until it is handed over', last()['status'] == 'ready' and 'When Ahmed has the vehicle, tap Mark done' in txt and page.query_selector('[data-act=hand-over]') is not None)
        click('[data-act=hand-over]'); gone = page.query_selector('[data-act=hand-over]') is None; go('vehicles')
        check('"Mark done": the business finishes the job itself, without waiting for the owner', bool(last().get('handedAt')) and not last().get('backAt') and gone and 'Handed over' in screen() and 'You handed it over to Ahmed' in screen()); logout()
        login('0502222222'); asked = screen()
        check('the owner sees who handed it over, and is asked if everything is fine', 'Saeed handed it over to you' in asked and 'Is everything fine with it?' in asked and 'With you' in asked)
        click('[data-act=an-no][data-k=bk]'); page.fill('[data-an]', 'New dent on the rear bumper'); click('[data-act=an-send]')
        check('owner reports a problem when the vehicle comes back', last().get('backOk') == 'problem' and last().get('backNote') == 'New dent on the rear bumper'); logout()
        login('0501111111'); go('vehicles')
        check('business sees the problem next to the record both sides agreed', 'New dent on the rear bumper' in screen() and 'Ahmed agreed' in screen())
        click('[data-act=check-in]'); fill_record('none', 'full', '1')
        check('back from the trip: checked in again, and the last record is kept',
              last()['status'] == 'stored' and len(last().get('past', [])) == 1 and last()['past'][0]['backOk'] == 'problem' and last()['past'][0]['handedAt'] != '' and last().get('conditionOkAt') == '' and last().get('handedAt') == ''); logout()

        # the next trip: the same again, then into the dunes with a time to be back
        def change(js): page.evaluate("(js) => { const d = JSON.parse(localStorage.getItem('dhafraDock.v2')); new Function('d', js)(d); localStorage.setItem('dhafraDock.v2', JSON.stringify(d)); }", js); page.reload(wait_until='load'); page.wait_for_timeout(500)
        def ago(minutes): return f'new Date(Date.now() - {minutes} * 60000).toISOString()'
        login('0502222222'); go('requests'); click('[data-act=req-tab][data-v=storage]'); click('a[href$="/again"]'); again = datetime.date.fromisoformat(page.input_value('#rd-date'))
        check('"Same as last time" fills in the station, the time and the next same weekday',
              page.is_checked('#rd-train') and page.is_checked('#go-lift') and page.input_value('#rd-station') == 'mz' and page.input_value('#rd-time') == '16:17' and again.weekday() == datetime.date.fromisoformat(day).weekday() and again > datetime.date.today())
        click('#ex-water'); click('#ex-boards'); click('form[data-form=ready] button[type=submit]'); logout()
        login('0501111111'); check('the business sees what to bring with it', 'With it: Drinking water, Recovery boards' in screen()); click('[data-act=mark-ready]'); logout()
        login('0502222222'); go('requests'); click('[data-act=an-yes][data-k=bk]'); sid = last()['id']
        page.fill(f'#out-to-{sid}', ''); click('[data-act=out-save]'); needs = page.inner_text(f'#out-err-{sid}')
        page.fill(f'#out-to-{sid}', 'Tal Moreeb'); click('[data-act=out-save]')
        def outing(): return (db().get('outings') or [{}])[-1]
        check('into the dunes: the owner tells the business where, and when they will be back', needs != '' and outing().get('to') == 'Tal Moreeb' and outing().get('by', '') > outing().get('at', 'z') and 'Tal Moreeb · back by' in screen()); logout()
        login('0501111111'); check('the business sees who is out and until when', 'Ahmed is out in the dunes' in screen() and 'Tal Moreeb · back by' in screen()); click('[data-act=out-seen]')
        change(f"d.outings[d.outings.length - 1].by = {ago(5)}; d.outings[d.outings.length - 1].at = {ago(125)}"); late = page.inner_text('.item.late').replace('\u00a0', ' ') if page.query_selector('.item.late') else ''
        check("late: the business's phone turns red, and says to call the owner, keep trying, then call 999 and what to tell them", "Ahmed isn't back yet" in late and 'Keep trying for half an hour' in late and 'Call 999 and tell them: Tal Moreeb' in late
              and page.query_selector('.item.late a[href="tel:+971502222222"]') is not None and page.query_selector('.item.late a[href="tel:999"]') is not None); logout()
        login('0502222222'); asks = 'Are you back?' in screen(); go('requests'); click('[data-act=out-back]')
        check('the owner is asked too, and "I\'m back" ends it', asks and bool(outing().get('back'))); logout()
        login('0501111111'); check('and the red card is gone', page.query_selector('.item.late') is None and 'out in the dunes' not in screen()); logout()

        # busy switch and decline
        login('0503333333'); click('#avail-home'); logout()
        login('0502222222'); go('tyre'); click('#ty-p2'); click('#tys-inflate')
        box = page.inner_text('#pv-box')
        check('a busy business leaves the price list', 'Hameem' not in box and 'Saeed' in box)
        choose('Saeed'); send('tyre'); logout()
        login('0501111111'); page.once('dialog', lambda d: d.accept()); click('[data-act=decline]')
        check('business declines a request', db()['tyres'][-1]['status'] == 'declined'); logout()

        # recovery with the phone's location
        login('0502222222'); go('rescue')
        if page.query_selector('[data-act=locate]'): click('[data-act=locate]'); page.wait_for_timeout(800)
        click('#rsk-pull')
        if page.query_selector('#pv-box input[name=pv][value="*"]'): click('#pv-box input[name=pv][value="*"]')
        send('rescue'); r = db()['rescues'][-1]
        check('recovery request with location sent to every available helper', r.get('status') == 'open')
        logout(); login('0501111111'); click('[data-act=onway]')
        page.once('dialog', lambda d: d.accept()); click('[data-act=done-rescue]')
        check('helper goes and finishes the recovery', db()['rescues'][-1]['status'] == 'done'); logout()
        login('0502222222'); go('rescue')
        if page.query_selector('[data-act=locate]'): click('[data-act=locate]'); page.wait_for_timeout(800)
        choose('Saeed'); send('rescue')
        sms = page.eval_on_selector_all('a[href^="sms:+971501111111"]', 'els => els.map(e => decodeURIComponent(e.href))')
        check('no internet in the dunes: the same request, with its location, goes to the chosen helper by SMS', bool(sms) and '23.05000,53.80000' in sms[0])
        go('requests'); early = 'Nobody has answered yet' in screen(); change(f"d.rescues[d.rescues.length - 1].created = {ago(6)}"); click('[data-act=req-tab][data-v=rescue]'); txt = screen()
        check('no answer after five minutes: who else to call, and 999', not early and 'Nobody has answered yet' in txt and page.query_selector('.na-row a[href="tel:+971501111111"]') is not None and page.query_selector('.cond a[href="tel:999"]') is not None)
        click('[data-act=ask-all]'); r = db()['rescues']
        check('"Ask every helper" closes the first request and sends the same one to all', r[-1]['status'] == 'open' and 'toHostId' not in r[-1] and r[-2]['status'] == 'cancelled' and r[-1]['lat'] == r[-2]['lat']); click('[data-act=cancel-rescue]'); logout()

        # a garage's poster and its page, opened by someone who has never used the app; and the yard calculator
        login('0501111111'); go('poster'); page.wait_for_selector('#poster-img[src]', timeout=15000)
        link = page.get_attribute('#poster-link', 'href'); hid = next(u['id'] for u in db()['users'] if u['phone'] == '+971501111111')
        size = page.evaluate("async () => { const i = document.getElementById('poster-img'); await i.decode(); return [i.naturalWidth, i.naturalHeight]; }")
        check("a business makes its own A4 poster, with a QR code to its page", link.endswith('?b=' + hid) and size == [1654, 2339] and page.get_attribute('#poster-save', 'href').startswith('data:image/png')); logout()
        page.goto(link, wait_until='load'); page.wait_for_timeout(500); txt = screen()
        check('the page behind the code shows its prices without an account, and never its phone number', 'Saeed Tyres' in txt and 'AED 300' in txt and 'Store my vehicle here' in txt and '050 111' not in txt and '501111111' not in page.inner_html('#app'))
        click('[data-act=pick][data-v=storage]'); mine = page.is_checked('#role-visitor')
        page.fill('#su-name-en', 'Layla Noor'); page.dispatch_event('#su-name-en', 'input'); page.fill('#su-phone', '0504444444'); page.fill('#su-pass', 'test1234'); click('#su-agree'); click('form[data-form=signup] button[type=submit]'); page.wait_for_timeout(500)
        picked = page.evaluate('location.hash') == '#/storage' and page.eval_on_selector('#pv-box input[name=pv]:checked', 'e => e.value') == hid; send('storage')
        check('from the poster to a booking: sign up, and that garage is already picked', mine and picked and last()['toHostId'] == hid and last().get('via') == 'poster')
        go('stats'); check('the activity summary counts bookings that came from a poster', "poster: 1" in screen()); logout()
        page.goto(base, wait_until='load'); page.wait_for_timeout(300); go('earn'); first = 'AED 3,000' in screen()
        for i, v in (('en-n', 6), ('en-p', 250)): page.eval_on_selector('#' + i, f"e => {{ e.value = {v}; e.dispatchEvent(new Event('input', {{ bubbles: true }})); }}")
        sums = all(s in screen() for s in ('AED 1,500', 'AED 750 a month', 'AED 9,000')); click('[data-act=earn-join]')
        check('what can my yard earn: 6 vehicles at AED 250 is AED 1,500 a month, and the price goes on to the sign-up', first and sums and page.is_checked('#role-host') and page.input_value('#su-storage-month') == '250')
        login('0501111111')

        # Arabic
        click('[data-act=toggle-lang]') if page.query_selector('[data-act=toggle-lang]') else None
        go('home')
        if page.evaluate('document.documentElement.lang') != 'ar': click('[data-act=toggle-lang]')
        check('whole app switches to Arabic, right to left', page.evaluate('document.documentElement.dir') == 'rtl')
        go('stats'); check('activity summary counts income for local businesses', 'درهم' in page.inner_text('#app'))
        b.close()
    httpd.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    demo_checks()
    two_phone_checks()
    no_signal_checks()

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
