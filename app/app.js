/* Dhafra Dock app: language choice, sign up, visitor services and host jobs.
   Two modes:
   - Prototype mode (default): everything is saved on this phone (localStorage).
   - Shared mode: paste your Firebase settings into CONFIG.FIREBASE below, and accounts
     and requests are shared between phones in real time (see README, "Shared mode"). */
(function () {
  'use strict';

  // ---------------- settings: fill these in ----------------
  var CONFIG = {
    TEAM_WHATSAPP: '',   // team WhatsApp in international format, digits only, e.g. 9715XXXXXXXX
    // Shared mode: paste the firebaseConfig object from the Firebase console here, for example
    // FIREBASE: { apiKey: '...', authDomain: '...', projectId: '...', appId: '...' },
    FIREBASE: {
      apiKey: "AIzaSyAhiG1urKOzQU1McIGjULcAxZyVirlZuEA",
      authDomain: "dhafra-dock.firebaseapp.com",
      projectId: "dhafra-dock",
      storageBucket: "dhafra-dock.firebasestorage.app",
      messagingSenderId: "291821195665",
      appId: "1:291821195665:web:5d0b2a66e191e4b8f8ca30"
    },
    // 'other' asks the person to type what the vehicle is
    VEHICLES: ['buggy', 'quad', '4x4', 'moto', 'caravan', 'other'],
    // Areas where hosts keep vehicles. lat/lon open directions in Google Maps (village centres, from Wikipedia).
    LOCATIONS: [
      { id: 'liwa', en: "Mezaira'a, Liwa town centre", ar: 'مزيرعة، وسط ليوا', lat: 23.13231, lon: 53.79662 },
      { id: 'hameem', en: 'Hameem, east Liwa', ar: 'حميم، شرق ليوا', lat: 22.96667, lon: 54.30000 },
      { id: 'arada', en: 'Arada, west end of Liwa', ar: 'عرادة، غرب ليوا', lat: 22.98333, lon: 53.43333 },
      { id: 'mz', en: 'Madinat Zayed town centre, north of Liwa', ar: 'وسط مدينة زايد، شمال ليوا', lat: 23.65222, lon: 53.65361 }
    ],
    // Etihad Rail stations in Al Dhafra where a business can bring the vehicle. near: the LOCATIONS each
    // station is closest to, so it is offered first there. When another station opens, add one line.
    // Train times change, so the app never stores a timetable: the visitor types the time on their ticket.
    // taxi: what the station's taxi drivers ask to Tal Moreeb, one way, and the hours to allow for finding a taxi and the
    // drive (Khaleej Times, 11 December 2026, which also says there is no festival shuttle). Without it, nothing is shown.
    STATIONS: [
      { id: 'liwa', en: 'Liwa train station', ar: 'محطة قطار ليوا', near: ['liwa', 'hameem', 'arada'], taxi: { aed: 50, hours: 1 } },
      { id: 'mz', en: 'Madinat Zayed train station', ar: 'محطة قطار مدينة زايد', near: ['mz'] }
    ],
    // Someone stuck in the sand whose phone can't give its position chooses the nearest of these, then the LOCATIONS above.
    NEAR_PLACES: [{ id: 'moreeb', en: 'Tal Moreeb', ar: 'تل مرعب', lat: 22.97967, lon: 53.78622 }],
    // Suggested starting prices in AED. Every host or helper sets their own prices when they join
    // (the form starts with these) and can change them in their profile. 0 = free.
    // Storage: the price is per day. A host can also set a price for 1 month and for the festival
    // season; if they don't, those plans cost the day price for each day.
    STORAGE_DAY_AED: 15,
    PLANS: [
      { id: 'days2', days: 2 },
      { id: 'week', days: 7 },
      { id: 'month', days: 30, priceAed: 300 },
      { id: 'festival', priceAed: 245 },        // the days come from FESTIVAL below
      { id: 'other' },                          // the visitor types the number of days
      { id: 'season', hidden: true, priceAed: 1750 }   // older requests only, not offered any more
    ],
    // Bringing a stored vehicle to a camp or a train station and collecting it after the ride: one price
    // for both (a suggestion too; empty = agreed by phone)
    DELIVERY_AED: 200,
    // Where people ride. A visitor can type any other place; these show in the reader's language, with directions.
    // station: where to get off the train for a taxi to the first of them.
    RIDE_PLACES: [{ en: 'Tal Moreeb', ar: 'تل مرعب', lat: 22.97967, lon: 53.78622, station: 'liwa' }],
    // Abu Dhabi Taxi's booking number, for a visitor who goes from the station to the desert by taxi ('' = no button)
    TAXI_PHONE: '600535353',
    // Liwa International Festival dates (update each year). The festival plan is offered until it ends.
    FESTIVAL: { start: '2026-12-11', end: '2027-01-02' },
    TYRE_PRICES: { deflate: 15, inflate: 25, both: 35 },
    // Recovery has two options: pull the vehicle out of the sand (pull), or pull it out and tow it
    // to the nearest garage (tow).
    RESCUE_PRICES: { pull: 100, tow: 300 },
    RESCUE_PRICE_AED: 200,   // recovery requests made before the two options
    // Special offers: a host can take up to maxPct percent off all their prices, for example to win
    // their first customers. Hosts with fewer than newJobs finished jobs show as "New".
    OFFERS: { maxPct: 50, newJobs: 3 },
    // Businesses whose trade licence our team has seen: account id (Firebase console > Firestore > users)
    // and the date we saw it. The price list shows "Licence checked" next to them, and nobody can add
    // themselves. Only add a business after seeing its licence. Example: { 'AbC123': '2027-01-05' }
    CHECKED: {},
    // Smart pick (see README) only suggests a business and says why; the visitor always chooses.
    // It weighs each business's price, distance and reviews. Every host starts from priorRating,
    // counted as priorWeight reviews, so one good review can't lift a host above many and a new
    // host isn't pushed down. Hosts within nearKm of each other count as equally close.
    // farKm: the smart pick never suggests a business more than this many km farther than the nearest one
    SMART_PICK: { priorRating: 4, priorWeight: 3, nearKm: 1, farKm: 50 },
    // Points for reviews: every review earns the same points, good or bad. voucherPoints buy voucherAed
    // off one storage or tyre booking. voucherPaidBy: 'host' (the business gives the discount)
    // or 'team' (the team pays the business that amount).
    REWARDS: { pointsPerReview: 20, voucherPoints: 80, voucherAed: 10, voucherPaidBy: 'host' },
    // Sample tyre points at real places: replace with the spots your hosts agree to use.
    TYRE_POINTS: [
      { id: 'p1', en: 'Tal Moreeb car park, at the end of Moreeb Road', ar: 'موقف تل مرعب، في نهاية طريق مرعب', lat: 22.97967, lon: 53.78622 },
      { id: 'p2', en: "Mezaira'a, Liwa town centre", ar: 'مزيرعة، وسط ليوا', lat: 23.13231, lon: 53.79662 },
      { id: 'p3', en: 'Hameem, east Liwa', ar: 'حميم، شرق ليوا', lat: 22.96667, lon: 54.30000 }
    ]
  };
  // ----------------------------------------------------------

  var T = window.I18N;
  // app/?demo: a demo that stays in this browser, with two sample businesses, so anyone can try every
  // step on one phone without an account in shared mode (README, "Try it in 2 minutes").
  var DEMO = /(?:^|[?&])demo(?:[=&]|$)/.test(location.search);
  // two-phones.html shows the demo twice, side by side: a visitor's phone and a garage's phone. Both use
  // one sample database in this browser, and each phone keeps its own person and language.
  var PHONE = DEMO ? (/[?&]phone=(visitor|garage)(?:&|$)/.exec(location.search) || [])[1] || '' : '';
  // app/?b=<account id>: a garage's own page, opened by the QR code on its poster
  var PAGE = (/[?&]b=([A-Za-z0-9_-]{3,64})(?:&|$)/.exec(location.search) || [])[1] || '';
  var KEY = PHONE ? 'dhafraDock.two' : DEMO ? 'dhafraDock.demo' : 'dhafraDock.v2';
  var app = document.getElementById('app');
  var CLOUD_ON = !DEMO && !!(CONFIG.FIREBASE && CONFIG.FIREBASE.apiKey && CONFIG.FIREBASE.projectId);
  // The demo's sample businesses. Each has its own prices, so the price, distance and review lists come out differently.
  // stars: sample reviews, shown only in the demos and always marked as samples.
  var DEMO_PASS = 'demo123';
  var DEMO_HOSTS = [
    { id: 'demo-garage', phone: '+971500000001', nameEn: 'Saeed (sample)', nameAr: 'سعيد (تجريبي)', area: 'liwa', stars: [5, 4, 5] },
    { id: 'demo-tyres', phone: '+971500000002', nameEn: 'Khalfan (sample)', nameAr: 'خلفان (تجريبي)', area: 'hameem', offer: { pct: 20 } },
    { id: 'demo-mariam', phone: '+971500000003', nameEn: 'Mariam (sample)', nameAr: 'مريم (تجريبي)', area: 'mz', stars: [5, 5, 5, 5],
      prices: { storage: { day: 17, month: 340, festival: 270, bring: 260 }, tyre: { deflate: 20, inflate: 30, both: 45 }, rescue: { pull: 120, tow: 340 } } }
  ];
  var SAMPLES = DEMO || window.DD_SAMPLES === true;
  var PEOPLE = { visitor: { session: 'two-ahmed', lang: 'en' }, garage: { session: 'two-saeed', lang: 'en' } };
  var cloud = null;                       // the shared-mode connection, once loaded
  var cloudState = { authKnown: false, usersLoaded: false, failed: false, slow: false, noOutings: false };
  var LIVE_COLS = ['storage', 'tyres', 'rescues', 'outings'];
  var SHARED_COLS = ['users', 'storage', 'tyres', 'rescues', 'photos', 'outings'];
  var lastText = '';                      // two phones: the sample database as this phone last saw it
  var flash = '';                         // a message to show once on the welcome or login screen
  var skip = 0;                           // two phones: "Skip to…" moves both sample phones ahead by this many ms
  readSkip();
  var db = CLOUD_ON ? cloudBlank() : load();
  var reqTab = 'storage';
  var rescueLoc = null;                    // stuck in the sand: the phone's position, { lat, lon, acc } …
  var rescueNear = '';                    // … or the nearest place they chose from the list
  var deleteArmed = false;
  var nameEditArmed = false;
  var nameTyped = {};                     // sign-up name boxes the person typed in themselves
  var reviewDraft = {};                   // request id -> { stars, text, open } while a review is being written
  var checkin = {};                       // booking id -> { marks, fuel, keys, note } while a business checks a vehicle in
  var answer = {};                        // booking id -> { kind, text } while an owner writes what is missing or wrong
  var askTimer = null;                    // redraws a host's list when a request offered to another host opens up
  var pvSort = 'price';                   // how the price list on a request form is sorted
  var pricesDirty = false;                // a host is changing their prices: don't redraw over it
  var redrawLater = false;                // news came in while someone was choosing a place or a time
  var installEvent = null;

  function blank() { return { lang: null, session: null, users: [], storage: [], tyres: [], rescues: [], photos: [], outings: [] }; }
  // the time on this phone: the real time, except on two-phones.html after "Skip to…"
  function readSkip() { skip = 0; if (PHONE) { try { skip = Number(localStorage.getItem(KEY + '.skip')) || 0; } catch (e) {} } }
  function nowMs() { return Date.now() + skip; }
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.users)) { var b = blank(); Object.keys(b).forEach(function (k) { if (d[k] === undefined) d[k] = b[k]; }); return PHONE ? ownPhone(d) : DEMO ? fixedIds(d) : d; }
    } catch (e) {}
    return PHONE ? ownPhone(twoStart()) : blank();
  }
  // demo: the sample businesses always have the same id, so the QR code on a poster finds them
  function fixedIds(d) {
    DEMO_HOSTS.forEach(function (h) {
      var u = d.users.find(function (x) { return x.phone === h.phone; }), was = u && u.id;
      if (!u) return;
      if (/\((sample|تجريبي)\)$/.test(u.name)) Object.assign(u, { name: h.nameEn, nameEn: h.nameEn, nameAr: h.nameAr, stars: h.stars || null });   // older demos had other names
      if (was === h.id) return;
      u.id = h.id;
      if (d.session === was) d.session = h.id;
      ['storage', 'tyres', 'rescues', 'photos', 'outings'].forEach(function (c) {
        d[c].forEach(function (x) { ['hostId', 'helperId', 'toHostId', 'askHostId', 'by'].forEach(function (k) { if (x[k] === was) x[k] = h.id; }); });
      });
    });
    return d;
  }
  // two phones: who holds this phone, and in which language
  function ownPhone(d) {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(KEY + '.' + PHONE)); } catch (e) {}
    o = o || PEOPLE[PHONE];
    d.session = o.session; d.lang = o.lang;
    return d;
  }
  // two phones: the sample people, the same every time. From 'train', the buggy is already in storage; from 'desert',
  // it is the day of the trip and Saeed has just met Ahmed at Tal Moreeb (two-phones.html sets the clock to that moment).
  function twoStart() {
    var d = blank(), from = '';
    try { from = localStorage.getItem(KEY + '.from') || ''; } catch (e) {}
    var host = function (n, id, en, ar, area, day, month, more) {
      return Object.assign({ id: id, role: 'host', name: en, nameEn: en, nameAr: ar, phone: '+97150000000' + n, area: area,
        services: ['storage', 'tyre', 'rescue'], available: true, prices: { storage: { day: day, month: month, festival: day * 16, bring: 160 + 40 * n } } }, more || {});
    };
    d.users = [
      { id: 'two-ahmed', role: 'visitor', name: 'Ahmed (sample)', nameEn: 'Ahmed (sample)', nameAr: 'أحمد (تجريبي)', phone: '+971500000009' },
      host(1, 'two-saeed', 'Saeed (sample)', 'سعيد (تجريبي)', 'liwa', 15, 300, { sampleChecked: true, stars: [5, 4, 5] }),
      host(2, 'two-khalfan', 'Khalfan (sample)', 'خلفان (تجريبي)', 'hameem', 18, 360, { offer: { pct: 10 } }),
      host(3, 'two-mariam', 'Mariam (sample)', 'مريم (تجريبي)', 'mz', 16, 330, { stars: [5, 5, 5, 5] })
    ];
    if (from === 'train' || from === 'desert') {
      // the same times on both phones, so neither takes them for news
      var ten = new Date(nowMs()).setHours(10, 0, 0, 0), ago = function (days, min) { return new Date(ten - days * 864e5 + (min || 0) * 6e4).toISOString(); };
      var buggy = { id: 'two-buggy', userId: 'two-ahmed', nickname: 'Red buggy', vehicle: 'buggy', location: 'liwa', plan: 'month', start: addDays(-7),
        toHostId: 'two-saeed', hostId: 'two-saeed', priceAed: 300, listAed: 300, status: 'stored', created: ago(8), storedOn: ago(7),
        condition: { marks: 'none', fuel: 'half', keys: 2, note: '' }, conditionAt: ago(7), conditionOk: 'yes', conditionOkAt: ago(7, 4) };
      if (from === 'desert') {
        Object.assign(buggy, { status: 'ready', readyFor: todayStr(), readyTime: '16:15', deliverStation: 'liwa', byTaxi: true, deliverTo: 'Tal Moreeb', deliverThen: '', bringAed: 200 });
      }
      d.storage = [buggy];
    }
    return d;
  }
  function sharedText() { var o = {}; SHARED_COLS.forEach(function (k) { o[k] = db[k]; }); return JSON.stringify(o); }
  function tellPage(what) {   // two phones: let two-phones.html know, so it can pass it to the other phone
    try { if (window.parent !== window) window.parent.postMessage({ dhafraDock: what, phone: PHONE }, location.origin); } catch (e) {}
  }
  function cloudBlank() {
    var b = blank();
    try { b.lang = localStorage.getItem(KEY + '.lang') || null; } catch (e) {}
    return b;
  }
  function save() {
    if (CLOUD_ON) {
      try { localStorage.setItem(KEY + '.lang', db.lang || ''); } catch (e) {}
      if (cloud) { cloud.push(db); publishCard(); }
      return true;
    }
    if (PHONE) {
      try {
        localStorage.setItem(KEY + '.' + PHONE, JSON.stringify({ session: db.session, lang: db.lang }));
        var text = sharedText();
        if (text !== lastText) { localStorage.setItem(KEY, text); lastText = text; markSeen(); tellPage('saved'); }
        return true;
      } catch (e) { return false; }
    }
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { return false; }
  }

  // ---------------- helpers ----------------
  if (PAGE && !db.lang) db.lang = /^ar/i.test(navigator.language || '') ? 'ar' : 'en';   // from a poster: the phone's own language, no question first
  var lang = db.lang || 'en';
  function t(key, vars) {
    var s = (T[lang] && T[lang][key]) || T.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function esc(v) {
    return String(v === undefined || v === null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function now() { return new Date(nowMs()).toISOString(); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function todayStr() { return dayStr(new Date(nowMs())); }
  // the next full hour, as a date-time box value (an hour after 11 pm falls on the next day)
  function nowLocal() { var d = new Date(nowMs() + 3600e3); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':00'; }
  function locale() { return lang === 'ar' ? 'ar-AE' : 'en-GB'; }
  function fmtDate(s) {
    if (!s) return '';
    var d = new Date(s.length === 10 ? s + 'T12:00' : s);
    return isNaN(d) ? s : d.toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function fmtDateTime(s) {
    var d = new Date(s);
    return isNaN(d) ? s : d.toLocaleString(locale(), { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  }
  function me() { return db.users.find(function (u) { return u.id === db.session; }) || null; }
  function userById(id) { return db.users.find(function (u) { return u.id === id; }) || null; }
  function initials(name) { return (String(name).trim()[0] || '?').toUpperCase(); }
  function firstName(name) { return String(name).trim().split(/\s+/)[0]; }
  function normPhone(s) {
    var d = String(s || '').replace(/[^\d]/g, '');
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.indexOf('971') === 0) d = d.slice(3);
    if (d.indexOf('0') === 0) d = d.slice(1);
    return /^5\d{8}$/.test(d) ? '+971' + d : null;
  }
  function showPhone(p) { var d = String(p).replace('+971', '0'); return d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6); }
  function vehName(v) { return t('veh.' + v); }
  // what to show for a request's vehicle: the typed text when the person chose "Other"
  function vehLabel(x) { return x.vehicle === 'other' && x.vehicleOther ? x.vehicleOther : vehName(x.vehicle); }
  function locById(id) { return CONFIG.LOCATIONS.find(function (p) { return p.id === id; }) || null; }
  function locIds() { return CONFIG.LOCATIONS.map(function (p) { return p.id; }); }
  function locName(id) { var p = locById(id); return p ? p[lang] || p.en : t('loc.' + id); }
  function dirUrl(p) { return 'https://www.google.com/maps/dir/?api=1&destination=' + Number(p.lat).toFixed(5) + ',' + Number(p.lon).toFixed(5); }
  function dirLink(p) {
    return p && isFinite(Number(p.lat)) && isFinite(Number(p.lon)) && p.lat !== null && p.lon !== null
      ? '<a class="dir-link" target="_blank" rel="noopener" href="' + esc(dirUrl(p)) + '">' + icon('pin') + esc(t('loc.dir')) + '</a>' : '';
  }
  function tyrePrice(service) {
    var p = CONFIG.TYRE_PRICES || {};
    return p[service] !== undefined ? p[service] : CONFIG.TYRE_PRICE_AED;
  }
  // A person's name in the language on screen: the one they gave, or one written out for them.
  var N = window.DDNames || { toArabic: String, toLatin: String, hasArabic: function () { return false; }, hasLatin: function () { return true; } };
  var nameCache = {};
  function nameIn(u, l) {
    if (!u) return '';
    var given = l === 'ar' ? u.nameAr : u.nameEn;
    if (given) return given;
    var raw = String(u.name || '');
    if (l === 'ar' ? N.hasArabic(raw) : !N.hasArabic(raw)) return raw;
    var key = l + '|' + raw;
    if (!(key in nameCache)) nameCache[key] = l === 'ar' ? N.toArabic(raw) : N.toLatin(raw);
    return nameCache[key] || raw;
  }
  function nameOf(u) { return nameIn(u, lang); }
  // ---------------- storage plans ----------------
  function planById(id) { return CONFIG.PLANS.find(function (x) { return x.id === id; }) || null; }
  function dayCount(a, b) { return Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5) + 1; }
  function dayStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  // the last day a storage booking covers, or '' if it isn't known
  function lastDay(b) {
    if (b.plan === 'festival') return (CONFIG.FESTIVAL || {}).end || '';
    var n = planDays(b.plan, b.days), d = new Date(String(b.start) + 'T12:00');
    if (!n || isNaN(d)) return '';
    d.setDate(d.getDate() + n - 1);
    return dayStr(d);
  }
  function festDays() { var f = CONFIG.FESTIVAL; return f && f.start && f.end ? dayCount(f.start, f.end) : null; }
  function festOpen() { var f = CONFIG.FESTIVAL; return !!(f && f.end && todayStr() <= f.end); }
  function festDates() {
    var f = CONFIG.FESTIVAL, o = { day: 'numeric', month: 'short' };
    var d = function (s) { return new Date(s + 'T12:00').toLocaleDateString(locale(), o); };
    return f ? d(f.start) + ' – ' + d(f.end) : '';
  }
  // number of days a booking covers: the plan's own, the festival's, or what the visitor typed
  function planDays(id, typed) {
    var p = planById(id) || {};
    return id === 'other' ? (Number(typed) || null) : id === 'festival' ? festDays() : p.days || null;
  }
  function normalPrice(days) { var d = priceNum(CONFIG.STORAGE_DAY_AED); return d === null || !days ? null : d * days; }
  function planCost(id, typed) {
    var p = planById(id) || {};
    return p.priceAed !== undefined ? p.priceAed : normalPrice(planDays(id, typed));
  }
  function planTitle(id, typed) {
    if (id === 'other') return typed ? (Number(typed) === 1 ? t('plan.oneDay') : t('plan.nDays', { n: typed })) : t('plan.other');
    if (id === 'festival') return t('plan.festival', { d: festDates() });
    return t('plan.' + id);
  }
  function planOption(id) {   // the text in the plan list: each business shows its own price below
    return id === 'other' ? t('plan.other') : planTitle(id);
  }
  function planIds() {
    return CONFIG.PLANS.filter(function (p) { return !p.hidden && (p.id !== 'festival' || festOpen()); }).map(function (p) { return p.id; });
  }
  function bookingPlan(b) { return planTitle(b.plan, b.days) + (priceNum(b.priceAed) !== null ? ' · ' + priceText(b.priceAed) : ''); }
  function pointById(id) { return CONFIG.TYRE_POINTS.find(function (x) { return x.id === id; }) || null; }
  function pointName(id) { var p = pointById(id); return p ? p[lang] || p.en : id; }
  function hasCoords(x) { return x.lat !== null && x.lat !== undefined && isFinite(Number(x.lat)) && isFinite(Number(x.lon)); }
  function mapsLink(lat, lon) { return 'https://www.google.com/maps?q=' + Number(lat).toFixed(5) + ',' + Number(lon).toFixed(5); }
  function pill(status) { return '<span class="pill ' + esc(status) + '">' + esc(t('status.' + status)) + '</span>'; }
  function priceNum(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = Number(v);
    return isFinite(n) && n >= 0 ? n : null;
  }
  function aed(n) { return t('price.aed', { p: Number(n).toLocaleString('en-US') }); }   // AED 1,750
  function priceText(v) { var n = priceNum(v); return n === null ? t('price.tbc') : n === 0 ? t('price.free') : aed(n); }
  function hostRating(hostId) {
    var rs = reviewsOf(hostId);
    if (!rs.length) return null;
    return { avg: rs.reduce(function (a, r) { return a + r.stars; }, 0) / rs.length, n: rs.length };
  }
  function ratingText(hostId) { var r = hostRating(hostId); return r ? t('rate.avg', { r: r.avg.toFixed(1), n: r.n }) : ''; }

  // ---------------- reviews, smart pick and points ----------------
  // A review is saved on the request it is about, so only the visitor who got that service can write it,
  // and only once the job is finished (firebase/firestore.rules checks the same in shared mode).
  // Points are counted from those reviews every time, never stored, so nobody can type in extra points.
  var REVIEW_MAX = 300;
  function providerOf(x) { return x.hostId || x.helperId || ''; }
  function starsOf(x) { var r = Math.round(Number(x.rating)); return r >= 1 && r <= 5 ? r : 0; }
  function jobsWithKind() {
    return db.storage.map(function (x) { return { kind: 'storage', x: x }; })
      .concat(db.tyres.map(function (x) { return { kind: 'tyres', x: x }; }))
      .concat(db.rescues.map(function (x) { return { kind: 'rescues', x: x }; }));
  }
  function finishedJob(kind, x) { return kind === 'storage' ? x.status === 'ready' : x.status === 'done'; }
  function canReview(kind, x) {
    return !!x && x.userId === db.session && !!providerOf(x) && providerOf(x) !== db.session && finishedJob(kind, x);
  }
  // reviews a host got, newest first: only from the visitors they served
  function reviewsOf(hostId) {
    return jobsWithKind().filter(function (j) { return providerOf(j.x) === hostId && starsOf(j.x) && j.x.userId !== hostId; })
      .map(function (j) { return { kind: j.kind, stars: starsOf(j.x), text: String(j.x.review || '').slice(0, REVIEW_MAX), date: j.x.reviewedAt || j.x.ratedAt || j.x.created }; })
      .concat(sampleReviews(hostId)).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  }
  // the demos' sample businesses have a few stars, so the review list has something to show. Never in the live app.
  function sampleReviews(hostId) {
    var u = SAMPLES ? userById(hostId) : null;
    return u && Array.isArray(u.stars) ? u.stars.map(function (n, i) { return { kind: ['storage', 'rescues', 'tyres'][i % 3], stars: n, text: '', date: '2026-12-0' + (i + 1), sample: true }; }) : [];
  }
  // its owner has it again: the business marked the job done, or the owner said so
  function gone(b) { return b.status === 'ready' && !!(b.handedAt || b.backAt); }
  // a stored vehicle counts as a finished job once it has been handed over, also after it comes back for the next trip
  function wasHanded(b) { return gone(b) || (Array.isArray(b.past) && b.past.length > 0); }
  function jobsDone(hostId) {
    return db.storage.filter(function (b) { return b.hostId === hostId && wasHanded(b); }).length +
      db.tyres.filter(function (x) { return x.hostId === hostId && x.status === 'done'; }).length +
      db.rescues.filter(function (x) { return x.helperId === hostId && x.status === 'done'; }).length + sampleReviews(hostId).length;
  }
  // straight-line distance in km between two {lat, lon} points
  function km(a, b) {
    var rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    var h = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.pow(Math.sin(dLon / 2), 2);
    return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  // ---------------- prices, offers and the businesses for a request ----------------
  // Every host sets their own prices (the suggested ones until they change them) and can add a
  // special offer. Visitors see each business with its own price and choose one.
  var PRICE_FIELDS = { storage: ['day', 'month', 'festival', 'bring'], tyre: ['deflate', 'inflate', 'both'], rescue: ['pull', 'tow'] };
  var OPTIONAL_PRICES = ['month', 'festival', 'bring'];   // empty = the day price for each day; for bring, a price agreed by phone
  function suggestedPrices() {
    var m = planById('month'), f = planById('festival'), ty = CONFIG.TYRE_PRICES || {}, rs = CONFIG.RESCUE_PRICES || {};
    return {
      storage: { day: priceNum(CONFIG.STORAGE_DAY_AED), month: m ? priceNum(m.priceAed) : null, festival: f ? priceNum(f.priceAed) : null, bring: priceNum(CONFIG.DELIVERY_AED) },
      tyre: { deflate: priceNum(ty.deflate), inflate: priceNum(ty.inflate), both: priceNum(ty.both) },
      rescue: { pull: priceNum(rs.pull), tow: priceNum(rs.tow) }
    };
  }
  // a host's prices: their own where they set one, the suggested price for anything they didn't
  function pricesOf(u) {
    var out = suggestedPrices(), own = (u && u.prices) || {};
    Object.keys(PRICE_FIELDS).forEach(function (sv) {
      var set = own[sv] || {};
      PRICE_FIELDS[sv].forEach(function (k) {
        if (!Object.prototype.hasOwnProperty.call(set, k)) return;
        var v = priceNum(set[k]);
        if (v !== null || OPTIONAL_PRICES.indexOf(k) >= 0) out[sv][k] = v;
      });
    });
    // a business that set its storage prices before delivery had one hasn't agreed to our suggestion
    if (own.storage && !Object.prototype.hasOwnProperty.call(own.storage, 'bring')) out.storage.bring = null;
    return out;
  }
  // what this business charges to bring a stored vehicle to a camp or a station and collect it after the
  // ride, after any offer (null = not set)
  function bringPrice(u) {
    var v = u ? pricesOf(u).storage.bring : null, pct = v ? offerPct(u) : 0;
    return v === null ? null : pct ? Math.round(v * (100 - pct) / 100) : v;
  }
  // the host's special offer today, in percent (0 = none)
  function offerPct(u) {
    var o = u && u.offer, pct = o ? Math.round(Number(o.pct)) : 0;
    if (!(pct >= 1 && pct <= CONFIG.OFFERS.maxPct)) return 0;
    return o.until && todayStr() > o.until ? 0 : pct;
  }
  function isNewHost(u) { return jobsDone(u.id) < CONFIG.OFFERS.newJobs; }
  // What a host charges for what the visitor picked, before any offer (null if not known).
  // storage: { plan, days } · tyre: 'deflate', 'inflate' or 'both' · rescue: 'pull' or 'tow'
  function listPrice(u, service, opt) {
    var p = pricesOf(u);
    if (service === 'storage') {
      if (!opt) return null;
      if (opt.plan === 'month' && p.storage.month !== null) return p.storage.month;
      if (opt.plan === 'festival' && p.storage.festival !== null) return p.storage.festival;
      var days = planDays(opt.plan, opt.days);
      return p.storage.day === null || !days ? null : p.storage.day * days;
    }
    var v = (p[service] || {})[opt];
    return v === undefined ? null : v;
  }
  // the price a visitor pays: { list, pct, price }
  function quote(u, service, opt) {
    var list = listPrice(u, service, opt), pct = list ? offerPct(u) : 0;
    return { list: list, pct: pct, price: list === null ? null : pct ? Math.round(list * (100 - pct) / 100) : list };
  }
  // businesses that offer the service, each with its price for what the visitor picked
  function providers(service, place, opt) {
    var S = CONFIG.SMART_PICK;
    return db.users.filter(function (u) {
      return u.role === 'host' && u.id !== db.session && offers(u, service) && taking(u);
    }).map(function (u) {
      var area = hostPlace(u), r = hostRating(u.id), n = r ? r.n : 0, avg = r ? r.avg : 0;
      return {
        user: u, avg: avg, n: n, jobs: jobsDone(u.id), fresh: isNewHost(u), q: quote(u, service, opt),
        dist: area.lat !== null && place && isFinite(place.lat) ? km(area, place) : null,
        score: (S.priorRating * S.priorWeight + avg * n) / (S.priorWeight + n)
      };
    });
  }
  function priceOf(h) { return h.q.price === null ? Infinity : h.q.price; }
  function byPrice(a, b) { return priceOf(a) - priceOf(b); }
  function byDistance(a, b) { return a.dist === b.dist ? 0 : a.dist === null ? 1 : b.dist === null ? -1 : a.dist - b.dist; }
  function byReviews(a, b) { return (b.score - a.score) || (b.n - a.n); }
  // Smart pick only suggests, and says why. Each business gets points for its price (the lowest
  // price scores best), its distance (the nearest scores best) and its reviews (every business starts
  // from the same score). Recovery weighs distance most; storage and tyres weigh price most.
  var PICK_WEIGHTS = {
    rescue: { price: 0.25, dist: 0.5, rev: 0.25 },
    storage: { price: 0.45, dist: 0.2, rev: 0.35 },
    tyre: { price: 0.45, dist: 0.2, rev: 0.35 }
  };
  function suggestion(list, service, placeName) {
    if (list.length < 2) return null;
    var w = PICK_WEIGHTS[service] || PICK_WEIGHTS.storage, near = CONFIG.SMART_PICK.nearKm;
    var prices = list.map(function (h) { return h.q.price; }).filter(function (v) { return v !== null; });
    var minP = prices.length ? Math.min.apply(null, prices) : null;
    var dists = list.map(function (h) { return h.dist; }).filter(function (d) { return d !== null; });
    var minD = dists.length ? Math.min.apply(null, dists) : null;
    var value = function (h) {
      var ps = h.q.price === null || minP === null ? 0.5 : h.q.price === 0 ? 1 : minP === 0 ? 0.5 : minP / h.q.price;
      var ds = h.dist === null || minD === null ? 0.5 : (minD + 2) / (h.dist + 2);
      return w.price * ps + w.dist * ds + w.rev * (h.score - 1) / 4;
    };
    var far = CONFIG.SMART_PICK.farKm, pool = list.filter(function (h) { return !far || h.dist === null || minD === null || h.dist <= minD + far; });
    var best = pool.slice().sort(function (a, b) {
      return (value(b) - value(a)) || (b.jobs - a.jobs) || byDistance(a, b) || byPrice(a, b) || String(a.user.id).localeCompare(String(b.user.id));
    })[0];
    var others = list.filter(function (h) { return h !== best; });
    // the reasons: only things that are true of this business compared with every other one
    var why = [];
    if (best.q.price !== null && others.every(function (h) { return priceOf(h) > best.q.price; })) why.push(t('sp.wCheapest', { p: priceText(best.q.price) }));
    if (best.q.pct) why.push(t('sp.wOffer', { n: best.q.pct }));
    if (best.dist !== null && others.every(function (h) { return h.dist === null || h.dist > best.dist + near; })) {
      why.push(best.dist < 1 ? t('sp.wNearestNear', { p: placeName }) : t('sp.wNearest', { p: placeName, d: Math.round(best.dist) }));
    }
    if (best.n && others.every(function (h) { return h.score < best.score - 0.01; })) why.push(t('sp.wReviews', { r: best.avg.toFixed(1), n: best.n }));
    if (why.length < 3 && best.jobs && others.every(function (h) { return h.jobs < best.jobs; })) why.push(t('sp.wJobs', { j: best.jobs }));
    if (!why.length) why.push(t('sp.wBalance'));
    return { id: best.user.id, why: why.slice(0, 3) };
  }
  // a request offered to one host first stays with them until askUntil, then any host can take it
  function askOpen(x) { return !x.askHostId || !x.askUntil || nowMs() >= Date.parse(x.askUntil); }
  // A request sent to one business stays with that business only. Older requests offered to one
  // host first (askHostId) open to every host after askUntil.
  function visibleTo(x, user) {
    if (!user) return false;
    if (x.toHostId) return x.toHostId === user.id;
    return !x.askHostId || x.askHostId === user.id || askOpen(x);
  }
  function pointsOf(user) {
    var R = CONFIG.REWARDS, reviews = 0, spent = 0;
    jobsWithKind().forEach(function (j) {
      if (j.x.userId !== user.id) return;
      if (starsOf(j.x) && providerOf(j.x) && providerOf(j.x) !== user.id) reviews += 1;
      if (j.x.status !== 'cancelled' && j.x.status !== 'declined') spent += Number(j.x.pointsUsed) || 0;   // a cancelled or declined booking gives its points back
    });
    return { reviews: reviews, balance: Math.max(0, reviews * R.pointsPerReview - spent) };
  }
  function shortLoc(id) { return String(locName(id)).split(/[,،]/)[0]; }
  // Where a host is based: one of the named places, or a place they typed ("Somewhere else"),
  // with its map position if they shared their location there. lat/lon are null when unknown.
  function hostPlace(u) {
    if (u && u.area === 'other') {
      var la = Number(u.areaLat), lo = Number(u.areaLon), has = u.areaLat !== null && u.areaLat !== undefined && isFinite(la) && isFinite(lo);
      return { name: String(u.areaName || '').trim() || t('pl.other'), lat: has ? la : null, lon: has ? lo : null };
    }
    var p = locById(u && u.area);
    return p ? { name: p[lang] || p.en, lat: p.lat, lon: p.lon } : { name: t('pl.other'), lat: null, lon: null };
  }
  function hostShort(u) { return String(hostPlace(u).name).split(/[,،]/)[0]; }
  // is this business taking new requests? Busy businesses leave the price list until they switch back.
  function taking(u) { return !!u && u.available !== false; }
  // Where a storage or tyre request is: a named place, or a place the visitor typed ("Somewhere else"),
  // with its map position if they shared their location. lat/lon are null when unknown.
  function spotOf(kind, x) {
    if ((kind === 'storage' ? x.location : x.point) === 'other') {
      var has = hasCoords({ lat: x.placeLat, lon: x.placeLon });
      return { name: String(x.placeName || '').trim() || t('pl.other'), lat: has ? Number(x.placeLat) : null, lon: has ? Number(x.placeLon) : null };
    }
    var p = kind === 'storage' ? locById(x.location) : pointById(x.point);
    return p ? { name: p[lang] || p.en, lat: p.lat, lon: p.lon } : { name: kind === 'storage' ? locName(x.location) : pointName(x.point), lat: null, lon: null };
  }
  // directions to a spot, or a map search for its name when there is no map position
  function spotUrl(sp) {
    return sp.lat !== null ? dirUrl(sp) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(sp.name);
  }
  // a place name without "Al", spaces or punctuation, so "Al Ain" and "al-ain" match
  function normPlace(s) { return String(s || '').toLowerCase().replace(/^(al|ال)[\s-]*/, '').replace(/[^a-z0-9\u0600-\u06ff]/g, ''); }
  // is a request at this host's place? (within 30 km, or the same place name when there is no map position)
  function nearHost(sp, user) {
    var hp = hostPlace(user);
    if (sp.lat !== null && hp.lat !== null) return km(sp, hp) <= 30;
    return !!normPlace(sp.name) && normPlace(sp.name) === normPlace(hp.name);
  }
  function monthYear(s) { var d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString(locale(), { month: 'short', year: 'numeric' }); }
  function clock(s) { var d = new Date(s); return isNaN(d) ? '' : d.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }); }
  function kindName(kind) { return t(kind === 'storage' ? 'rq.storage' : kind === 'tyres' ? 'rq.tyre' : 'rq.rescue'); }
  function starsShow(n) {
    var s = '';
    for (var i = 1; i <= 5; i++) s += '<span' + (i <= n ? ' class="on"' : '') + '>★</span>';
    return '<span class="stars-static" role="img" aria-label="' + esc(t('rv.starsOf', { n: n })) + '">' + s + '</span>';
  }
  function reviewItems(list, max) {
    return list.slice(0, max).map(function (r) {
      return '<li class="review">' + starsShow(r.stars) + (r.text ? '<p>' + esc(r.text) + '</p>' : '') +
        '<span class="small muted">' + esc(kindName(r.kind) + ' · ' + monthYear(r.date)) + ' · ' + (r.sample ? esc(t('rv.sample')) : '<span class="verified">' + icon('check') + esc(t('rv.verified')) + '</span>') + '</span></li>';
    }).join('');
  }

  // ---------------- the price list on the request forms ----------------
  function quoteHtml(q) {
    if (q.price === null) return '<span class="q-price"><b>' + esc(t('price.tbc')) + '</b></span>';
    return '<span class="q-price">' + (q.pct ? '<s>' + esc(aed(q.list)) + '</s>' : '') + '<b>' + esc(q.price === 0 ? t('price.free') : aed(q.price)) + '</b></span>';
  }
  // What the list is sorted by stands large on the right: the price, the distance or the reviews. The other two are under the name.
  function kmText(d) { return d < 1 ? t('km.near') : t('km.n', { d: Math.round(d) }); }
  function starText(h) { return '★ ' + h.avg.toFixed(1); }
  function countText(n) { return t(n === 1 ? 'pv.review1' : 'pv.reviewN', { n: n }); }
  function bigHtml(h) {
    var two = function (big, small, none) { return '<span class="q-price' + (none ? ' none' : '') + '"><b>' + esc(big) + '</b><i>' + esc(small) + '</i></span>'; };
    if (pvSort === 'distance') return h.dist === null ? two('–', t('pv.kmNone'), true) : two(kmText(h.dist), t('pv.away'));
    if (pvSort === 'reviews') return h.n ? two(starText(h), countText(h.n)) : two('–', t('sp.noReviews'), true);
    return quoteHtml(h.q);
  }
  function hostTags(h, suggested) {
    return (suggested ? '<span class="tag">' + esc(t('sp.pick')) + '</span>' : '') +
      (checkedBy(h.user) ? '<span class="tag checked">' + icon('check') + esc(t('sp.checked')) + '</span>' : '') +
      (h.fresh ? '<span class="tag new">' + esc(t('sp.new')) + '</span>' : '') +
      (h.q.pct ? '<span class="tag offer">' + esc(t('sp.off', { n: h.q.pct })) + '</span>' : '');
  }
  function providerRow(h, suggested, sel, service) {
    var u = h.user, rv = reviewsOf(u.id), bring = service === 'storage' ? bringPrice(u) : null, bits = [];
    if (pvSort !== 'price') bits.push(priceText(h.q.price));
    if (pvSort !== 'reviews') bits.push(h.n ? t('rate.avg', { r: h.avg.toFixed(1), n: h.n }) : t('sp.noReviews'));
    if (pvSort !== 'distance' && h.dist !== null) bits.push(h.dist < 1 ? t('sp.kmNear') : t('sp.km', { d: Math.round(h.dist) }));
    if (h.jobs) bits.push(t('sp.jobs', { j: h.jobs }));
    var other = lang === 'ar' ? 'en' : 'ar', tags = hostTags(h, suggested);
    return '<label class="option pick-opt shop" style="' + signStyle(u.id) + '"><input type="radio" name="pv" id="pv-' + esc(u.id) + '" value="' + esc(u.id) + '"' + (sel === u.id ? ' checked' : '') + '>' +
      '<div class="sign"><b>' + esc(firstName(nameOf(u)) + ' · ' + hostShort(u)) + '</b><i lang="' + other + '" dir="' + (other === 'ar' ? 'rtl' : 'ltr') + '" aria-hidden="true">' + esc(signName(u, other)) + '</i></div><div class="roll"></div>' +
      '<div class="in"><div class="grow">' + (tags ? '<span class="pick-name">' + tags + '</span>' : '') +
      '<small>' + bits.map(function (x) { return '<span class="nb">' + esc(x) + '</span>'; }).join(' · ') + '</small>' + (bring === null ? '' : '<small class="q-bring">' + esc(t('pv.bring', { p: priceText(bring) })) + '</small>') + '</div>' + bigHtml(h) + '</div></label>' +
      (rv.length ? '<details class="reviews"' + (pvSort === 'reviews' ? ' open' : '') + '><summary>' + esc(t('sp.reviews', { n: rv.length })) + '</summary><ul>' + reviewItems(rv, 3) + '</ul></details>' : '');
  }
  function priceRange(list) {
    var ps = list.map(function (h) { return h.q.price; }).filter(function (v) { return v !== null; });
    if (!ps.length) return t('price.tbc');
    var lo = Math.min.apply(null, ps), hi = Math.max.apply(null, ps);
    return lo === hi ? priceText(lo) : t('pv.range', { a: priceText(lo), b: priceText(hi) });
  }
  // the lowest price any business asks for this, as "from AED 15" (or '' if nobody offers it)
  function fromPrice(service, opt) {
    var ps = providers(service, null, opt).map(function (h) { return h.q.price; }).filter(function (v) { return v !== null; });
    return ps.length ? t('pv.from', { p: priceText(Math.min.apply(null, ps)) }) : '';
  }
  // what the request form says right now: where, what, and the place name for distances
  function formContext(service) {
    var v = function (id) { var el = document.getElementById(id); return el ? el.value : null; };
    var radio = function (name) { var el = document.querySelector('input[name=' + name + ']:checked'); return el ? el.value : null; };
    // "Somewhere else": distances from the visitor's shared location, named with what they typed
    var typed = function (prefix) {
      var nm = String(v(prefix + '-place') || '').replace(/\s+/g, ' ').trim();
      return { place: placeLoc[prefix] || null, name: nm ? nm.split(/[,،]/)[0] : t('pv.you') };
    };
    if (service === 'storage') {
      var loc = v('st-loc') || CONFIG.LOCATIONS[0].id, days = document.getElementById('st-days') ? readDays() : null;
      var sopt = { plan: v('st-plan') || planIds()[0], days: days };
      if (loc === 'other') return Object.assign(typed('st'), { opt: sopt });
      return { place: locById(loc), name: shortLoc(loc), opt: sopt };
    }
    if (service === 'tyre') {
      var topt = radio('tyreSvc') || 'deflate';
      if (radio('point') === 'other') return Object.assign(typed('ty'), { opt: topt });
      var pt = pointById(radio('point')) || CONFIG.TYRE_POINTS[0];
      return { place: pt, name: String(pt[lang] || pt.en).split(/[,،]/)[0], opt: topt };
    }
    var near = rescueLoc ? null : nearPlace(rescueNear);
    return { place: rescueLoc || near, name: near ? String(near[lang] || near.en).split(/[,،]/)[0] : t('pv.you'), opt: radio('rsKind') || 'pull' };
  }
  // has our team seen this business's trade licence? (CONFIG.CHECKED; one sample on two-phones.html)
  function checkedBy(u) { return PHONE ? !!u.sampleChecked : Object.prototype.hasOwnProperty.call(CONFIG.CHECKED || {}, u.id); }
  // Someone who scanned a garage's poster, or books the same again, finds that business picked already, and
  // can change it. pick: { id, service, why: 'poster' or 'again' }, kept while they make their account.
  var PICK = KEY + '.pick' + (PHONE ? '.' + PHONE : ''), pick = null;
  try { pick = JSON.parse(sessionStorage.getItem(PICK)); } catch (e) {}
  function setPick(id, service, why) {
    pick = id ? { id: id, service: service, why: why } : null;
    try { if (pick) sessionStorage.setItem(PICK, JSON.stringify(pick)); else sessionStorage.removeItem(PICK); } catch (e) {}
  }
  function pickedOn(service) { return pick && pick.id && pick.service === service ? pick : null; }
  // what to save with a booking that came from a poster; the pick has done its job
  function cameFrom(service, chosen) {
    var p = pickedOn(service), out = p && p.why === 'poster' && chosen.toHostId === p.id ? { via: 'poster' } : {};
    setPick(null);
    return out;
  }
  // the list of businesses with their prices, the suggestion and its reasons. Nothing is chosen
  // for the visitor: keep is only set when the list redraws on the same form, to keep their choice.
  function priceBox(service, keep) {
    var ctx = formContext(service), list = providers(service, ctx.place, ctx.opt);
    var was = keep ? document.querySelector('#pv-box input[name=pv]:checked') : null, sel = was ? was.value : '';
    var pk = pickedOn(service), from = pk ? list.filter(function (h) { return h.user.id === pk.id; })[0] : null;
    if (!sel && from) sel = pk.id;
    var head = '<div class="pick-head"><h2>' + icon('tag') + esc(t(service === 'rescue' ? 'pv.titleHelp' : 'pv.title')) + '</h2><details class="how"><summary>' + esc(t('sp.how')) + '</summary>' +
      '<p class="small">' + esc(t('sp.howD')) + '</p></details></div>';
    var open = '<div class="pick" id="pv-box" data-service="' + service + '">' + head;
    if (!list.length) return open + '<p class="small muted" style="margin:0">' + esc(t(service === 'rescue' ? 'pv.noneRescue' : 'pv.none')) + '</p></div>';
    var sg = suggestion(list, service, ctx.name), first = pvSort === 'distance' ? byDistance : pvSort === 'reviews' ? byReviews : byPrice;
    var sorted = list.slice().sort(function (a, b) { return first(a, b) || byPrice(a, b) || byDistance(a, b) || String(a.user.id).localeCompare(String(b.user.id)); });
    if (from) sorted = [from].concat(sorted.filter(function (h) { return h !== from; }));
    var card = !pk ? '' : '<p class="note-line ' + (from ? 'chose' : 'declined') + '" style="margin:0 0 10px">' + icon(!from ? 'info' : pk.why === 'poster' ? 'qr' : 'again') + '<span>' +
      esc(t(!from ? 'gp.busy' : pk.why === 'poster' ? 'gp.picked' : 'pk.again', { n: outNameOr(pk.id) })) + '</span></p>';
    if (sg) {
      var sh = list.filter(function (h) { return h.user.id === sg.id; })[0];
      card += '<div class="suggest"><p class="s-head">' + icon('spark') + '<span>' + esc(t('sp.suggests', { n: firstName(nameOf(sh.user)) + ' · ' + hostShort(sh.user) })) + '</span></p>' +
        '<ul class="why-list">' + sg.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' +
        '<p class="small muted" style="margin:4px 0 0">' + esc(t('sp.onlySuggest')) + '</p></div>';
    }
    var sorts = list.length > 1 ? '<div class="chips" role="group" aria-label="' + esc(t('pv.sort')) + '"><span class="small muted">' + esc(t('pv.sort')) + '</span>' +
      ['price', 'distance', 'reviews'].map(function (k) {
        return '<button type="button" class="chip' + (pvSort === k ? ' on' : '') + '" data-act="pv-sort" data-v="' + k + '" aria-pressed="' + (pvSort === k) + '">' + esc(t('pv.by.' + k)) + '</button>';
      }).join('') + '</div>' : '';
    var lost = pvSort === 'distance' && list.every(function (h) { return h.dist === null; })
      ? '<div class="notice amber pv-lost">' + icon('pin') + '<span>' + esc(t('pv.needPlace')) + ' <button type="button" class="btn link" data-act="pv-where" data-v="' + service + '">' + esc(t('pv.where')) + '</button></span></div>' : '';
    var any = service === 'rescue'
      ? '<label class="option pick-opt"><input type="radio" name="pv" id="pv-any" value="*"' + (sel === '*' ? ' checked' : '') + '>' + picBox(PIC.pic('any')) +
        '<div class="grow"><b>' + esc(t('pv.any')) + '</b><small>' + esc(t('pv.anyD', { r: priceRange(list) })) + '</small></div></label>'
      : '';
    return open + card + sorts + lost + '<div class="options">' +
      sorted.map(function (h) { return providerRow(h, sg && sg.id === h.user.id, sel, service); }).join('') + any + '</div>' +
      '<p class="small muted" style="margin:10px 0 0">' + esc(t(service === 'rescue' ? 'pv.tapHelp' : 'pv.tap') + ' ' + t('pv.note')) + '</p></div>';
  }
  function refreshPrices() {
    var box = document.getElementById('pv-box');
    if (!box) return;
    var was = document.querySelector('input[name=pv]:checked'), wasId = was ? was.value : '';
    box.outerHTML = priceBox(box.getAttribute('data-service'), true);
    // the business the visitor had chosen just switched to busy: say so
    if (wasId && wasId !== '*' && !document.getElementById('pv-' + wasId)) {
      var u = userById(wasId), err = document.getElementById('err');
      if (err && u && !taking(u)) err.textContent = t('err.hostBusy');
    }
  }
  // price, distance or reviews: the list below changes its length, and the buttons stay under the finger
  function sortPrices(btn) {
    var top = btn.getBoundingClientRect().top, page = document.documentElement;
    page.style.overflowAnchor = 'none';
    refreshPrices();
    var same = document.querySelector('[data-act="pv-sort"][data-v="' + pvSort + '"]');
    if (same) { same.focus({ preventScroll: true }); window.scrollBy(0, same.getBoundingClientRect().top - top); }
    setTimeout(function () { page.style.overflowAnchor = ''; }, 200);
  }
  // The business the visitor chose and the price they agreed, to save with the request:
  // {} when it goes to every business (or nobody offers it yet), or { error } when none is chosen or it is busy.
  function chosenFor(service, opt) {
    var box = document.getElementById('pv-box'), el = document.querySelector('input[name=pv]:checked');
    if (!box || !box.querySelector('input[name=pv]')) return {};
    if (!el) return { error: 'err.pickHost' };
    if (el.value === '*') return {};
    var u = userById(el.value);
    if (!u || u.role !== 'host') { refreshPrices(); return { error: 'err.pickHost' }; }
    if (!taking(u)) { refreshPrices(); return { error: 'err.hostBusy' }; }
    var q = quote(u, service, opt), out = { toHostId: u.id };
    if (q.price !== null) { out.priceAed = q.price; out.listAed = q.list; if (q.pct) out.offerPct = q.pct; }
    return out;
  }

  // ---------------- confirm before it is sent ----------------
  // Choosing a business opens a sheet with its price, distance and reviews. Confirm sends the request, Go back returns
  // to the list, and Cancel leaves without sending anything. The button under the form opens the same sheet.
  var sheet = null;   // { service, price }, while the sheet is open
  var sheetEl = document.createElement('div');
  sheetEl.className = 'sheet-wrap'; sheetEl.id = 'sheet'; sheetEl.hidden = true;
  document.body.appendChild(sheetEl);
  // everything the form says, ready to send: { x }, or { error, focus } for the first thing that is missing
  function readRequest(service) { return service === 'storage' ? readStorage() : service === 'tyre' ? readTyre() : readRescue(); }
  function withHost(service, opt, x) {
    var chosen = chosenFor(service, opt);
    if (chosen.error) return chosen;
    var voucher = service === 'rescue' ? null : voucherFor(chosen.priceAed);
    return voucher === false ? { error: 'pt.noPrice' } : { x: Object.assign(x, chosen, voucher || {}) };
  }
  function showProblem(r) {
    var err = document.getElementById('err'), text = t(r.error), box = document.getElementById('pv-box');
    if (err) err.textContent = text;
    if (r.error === 'err.pickHost' || r.error === 'err.hostBusy') { if (box) box.scrollIntoView({ block: 'center' }); return; }
    if (!r.focus) return;
    var el = document.getElementById(r.focus);
    if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); toast(text, 5000); }
  }
  function fact(ic, label, html) { return '<div><dt>' + icon(ic) + esc(label) + '</dt><dd>' + html + '</dd></div>'; }
  function askSure(service, note) {
    var el = document.querySelector('input[name=pv]:checked'), r = readRequest(service), all = !el || el.value === '*', ctx = formContext(service);
    if (r.error === 'err.pickHost' || r.error === 'err.hostBusy') { closeSheet(); showProblem(r); return; }
    var list = providers(service, ctx.place, ctx.opt), h = all ? null : list.filter(function (y) { return y.user.id === el.value; })[0], n = h ? firstName(nameOf(h.user)) : '';
    if (!all && !h) { closeSheet(); showProblem({ error: 'err.pickHost' }); return; }
    var near = list.map(function (y) { return y.dist; }).filter(function (d) { return d !== null; }).sort(function (p, q) { return p - q; })[0];
    var from = function (d) { return '<b>' + esc(kmText(d)) + '</b> ' + esc(t('cf.from', { p: ctx.name })); };
    var x = r.x || {}, what = service === 'storage' ? planTitle(ctx.opt.plan, ctx.opt.days) : t(service === 'tyre' ? 'ty.' + ctx.opt : 'rs.' + ctx.opt);
    var bring = h && service === 'storage' ? bringPrice(h.user) : null;
    sheet = { service: service, price: all ? null : h.q.price };
    sheetEl.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"' + (h ? ' style="' + signStyle(h.user.id) + '"' : '') + '>' +
      (h ? '<div class="sign" aria-hidden="true"><i dir="ltr">' + esc(signName(h.user, 'en')) + '</i><i lang="ar" dir="rtl">' + esc(signName(h.user, 'ar')) + '</i></div>' : '') + '<h2 id="sh-t" tabindex="-1">' + esc(all ? t(list.length ? 'cf.tAll' : 'cf.tNone') : t('cf.t', { n: n })) + '</h2>' +
      '<p class="muted sh-sub">' + esc(what) + (h ? ' · ' + esc(hostPlace(h.user).name) : '') + '</p>' +
      (note ? '<div class="notice amber">' + icon('info') + '<span>' + esc(note) + '</span></div>' : '') +
      '<dl class="facts">' +
        fact('tag', t('pv.by.price'), h ? quoteHtml(h.q) : esc(list.length ? priceRange(list) : t('pv.priceLater'))) +
        fact('pin', t('pv.by.distance'), h ? (h.dist === null ? esc(t('pv.kmNone')) : from(h.dist)) : near === undefined ? esc(t('pv.kmNone')) : esc(t('cf.nearest', { d: kmText(near) }))) +
        fact('star', t('pv.by.reviews'), h ? (h.n ? '<b>' + esc(starText(h)) + '</b> ' + esc(countText(h.n)) : esc(t('cf.newHost'))) : esc(t('cf.any'))) +
        (bring === null ? '' : fact('truck', t('cf.bring'), esc(priceText(bring)))) +
        (Number(x.voucherAed) > 0 ? fact('gift', t('cf.points'), esc(t('pt.voucher', { a: aed(Number(x.voucherAed)) }))) : '') +
      '</dl>' +
      (r.error ? '<div class="notice amber">' + icon('info') + '<span>' + esc(t('cf.first') + ' ' + t(r.error)) + '</span></div>' : '<p class="small muted">' + esc(all ? t('pay.direct') : t('cf.pay', { n: n })) + '</p>') +
      '<button type="button" class="btn block ' + (service === 'rescue' ? 'red' : '') + '" data-sh="' + (r.error ? 'fix' : 'ok') + '">' + (r.error ? '' : icon('check')) + esc(t(r.error ? 'cf.fix' : 'cf.ok')) + '</button>' +
      '<div class="sh-two"><button type="button" class="btn ghost" data-sh="back">' + esc(t('cf.back')) + '</button><button type="button" class="btn ghost" data-sh="cancel">' + esc(t('cf.cancel')) + '</button></div></div>';
    sheetEl.hidden = false; app.inert = true; document.body.classList.add('has-sheet');
    toastEl.hidden = true;
    document.getElementById('sh-t').focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheet) return;
    sheet = null; sheetEl.hidden = true; sheetEl.innerHTML = ''; app.inert = false; document.body.classList.remove('has-sheet');
  }
  function sheetBack() {   // back to the list, with nothing chosen
    var el = document.querySelector('input[name=pv]:checked');
    closeSheet();
    if (el) { el.checked = false; el.focus({ preventScroll: true }); }
  }
  sheetEl.addEventListener('click', function (e) {
    if (e.target === sheetEl) { sheetBack(); return; }
    var b = e.target.closest('[data-sh]'), act = b ? b.getAttribute('data-sh') : '', was = sheet;
    if (!b || !was) return;
    if (act === 'back') { sheetBack(); return; }
    if (act === 'cancel') { closeSheet(); go('home'); toast(t('cf.nothing'), 3500); return; }
    var r = readRequest(was.service);
    if (r.error) { closeSheet(); showProblem(r); return; }
    var price = r.x.toHostId && priceNum(r.x.priceAed) !== null ? r.x.priceAed : null;
    if (r.x.toHostId && price !== was.price) { askSure(was.service, t('cf.changed')); return; }   // it changed while they were reading
    closeSheet(); sendRequest(was.service, r.x);
  });
  document.addEventListener('keydown', function (e) {
    if (!sheet) return;
    if (e.key === 'Escape') { e.preventDefault(); sheetBack(); return; }
    if (e.key !== 'Tab') return;
    var bs = sheetEl.querySelectorAll('button'), first = bs[0], last = bs[bs.length - 1], at = document.activeElement;
    if (e.shiftKey ? at === first || !sheetEl.contains(at) || at.id === 'sh-t' : at === last || !sheetEl.contains(at)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
  });
  // Shared mode: has the database got this record? 0 yes, 1 on its way, 2 still on this phone because there is no internet
  function unsent(x) { return CLOUD_ON && cloud && x ? cloud.unsent(x.id) : 0; }
  function told(key, v) { return t(CLOUD_ON && navigator.onLine === false ? 'ok.notYet' : key, v); }   // a message that says "done", when it can be
  function sendRequest(service, x) {
    x = Object.assign({ id: uid(), userId: db.session, created: now() }, x, cameFrom(service, x));
    db[service === 'storage' ? 'storage' : service === 'tyre' ? 'tyres' : 'rescues'].push(x); save();
    if (service === 'rescue') { rescueLoc = null; rescueNear = ''; }
    go('done/' + service + '/' + x.id);
  }
  // a host taking a request that went to every business: their own price applies
  function takePrice(x, service, opt) {
    if (priceNum(x.priceAed) !== null) return;
    var q = quote(me(), service, opt);
    if (q.price === null) return;
    x.priceAed = q.price; x.listAed = q.list;
    if (q.pct) x.offerPct = q.pct;
  }
  // the price line on a request: the agreed price, and the offer in it
  function priceLine(x) {
    var p = priceNum(x.priceAed);
    if (p === null) return t('pv.priceLater');
    return t('pv.priceLine', { p: priceText(p) }) + (Number(x.offerPct) > 0 ? ' (' + t('pv.offerLine', { n: Number(x.offerPct) }) + ')' : '');
  }
  // "use my points" on the storage and tyre forms, shown once a visitor has enough points
  function voucherField() {
    var R = CONFIG.REWARDS, user = me(), p = user ? pointsOf(user) : null;
    if (!p || p.balance < R.voucherPoints) return '';
    return '<label class="option check voucher"><input type="checkbox" id="use-voucher"><div class="o-icon">' + icon('gift') + '</div>' +
      '<div><b>' + esc(t('pt.use', { p: R.voucherPoints, a: aed(R.voucherAed) })) + '</b><small>' + esc(t('pt.left', { b: p.balance })) + '</small></div></label>';
  }
  // the voucher to save with a booking: null if not used, false if this price can't take one
  function voucherFor(price) {
    var box = document.getElementById('use-voucher'), R = CONFIG.REWARDS, user = me();
    if (!box || !box.checked || !user) return null;
    var p = priceNum(price);
    if (p === null || p <= 0 || pointsOf(user).balance < R.voucherPoints) return false;
    return { pointsUsed: R.voucherPoints, voucherAed: Math.min(R.voucherAed, p) };
  }
  // lines under a request: the price, the business it was sent to, the voucher, and who was asked first
  function bookingNotes(x, hostView, noPrice) {
    var out = unsent(x) > 1 ? '<p class="small note-line declined">' + icon('clock') + '<span>' + esc(t('ok.notYet')) + '</span></p>' : '';
    if (x.status !== 'cancelled' && !noPrice) {
      out += '<p class="small note-line price-line">' + icon('tag') + '<span>' + esc(priceLine(x)) + '</span></p>';
    }
    if (x.toHostId && !providerOf(x)) {
      var to = userById(x.toHostId);
      if (x.status === 'declined') {
        if (!hostView) out += '<p class="small note-line declined">' + icon('info') + '<span>' + esc(t('pv.declined', { n: to ? firstName(nameOf(to)) : t('sp.host') })) + '</span></p>';
      } else if (hostView) {
        if (x.toHostId === db.session) out += '<p class="small note-line chose">' + icon('spark') + '<span>' + esc(t('pv.chose')) + '</span></p>';
      } else if (to) {
        out += '<p class="small note-line muted">' + icon('spark') + '<span>' + esc(t('pv.sentTo', { n: firstName(nameOf(to)) })) + '</span></p>';
      }
    }
    if (Number(x.voucherAed) > 0 && x.status !== 'cancelled' && x.status !== 'declined') {   // those give the points back
      out += '<p class="small note-line">' + icon('gift') + '<span>' + esc(t('pt.voucher', { a: aed(Number(x.voucherAed)) }) +
        (hostView ? ' · ' + t(CONFIG.REWARDS.voucherPaidBy === 'host' ? 'pt.paidHost' : 'pt.paidTeam') : '')) + '</span></p>';
    }
    if (x.askHostId && !providerOf(x) && (x.status === 'requested' || x.status === 'booked')) {
      if (hostView) {
        if (x.askHostId === db.session) out += '<p class="small note-line chose">' + icon('spark') + '<span>' + esc(t('sp.chose')) + '</span></p>';
      } else {
        var h = userById(x.askHostId);
        out += '<p class="small note-line muted">' + icon('spark') + '<span>' + esc(askOpen(x) ? t('sp.openAll')
          : t('sp.waitV', { n: h ? firstName(nameOf(h)) : t('sp.host'), t: clock(x.askUntil) })) + '</span></p>';
      }
    }
    return out;
  }
  // the review box on a visitor's own finished job
  function reviewBlock(kind, x) {
    if (!canReview(kind, x)) return '';
    var host = userById(providerOf(x)), d = reviewDraft[x.id], posted = starsOf(x);
    var data = ' data-kind="' + kind + '" data-id="' + esc(x.id) + '"';
    if (posted && !(d && d.open)) {
      return '<div class="rate posted"><div class="rate-top">' + starsShow(posted) +
        '<button class="btn link sm" type="button" data-act="rv-edit"' + data + '>' + esc(t('rv.edit')) + '</button></div>' +
        (x.review ? '<p class="review-text">' + esc(x.review) + '</p>' : '') +
        '<span class="small muted verified">' + icon('check') + esc(t('rv.yours')) + '</span></div>';
    }
    var sel = d && d.stars ? d.stars : posted;
    var stars = [1, 2, 3, 4, 5].map(function (n) {
      return '<button type="button" class="star' + (sel >= n ? ' on' : '') + '" data-act="rv-star"' + data + ' data-v="' + n + '" aria-label="' + esc(t('rv.starsOf', { n: n })) + '" aria-pressed="' + (sel === n) + '">★</button>';
    }).join('');
    var text = d && typeof d.text === 'string' ? d.text : (x.review || '');
    return '<div class="rate">' +
      '<div class="rate-top"><span class="small"><b>' + esc(t('rv.ask', { n: host ? firstName(nameOf(host)) : t('live.helper') })) + '</b></span><span class="stars">' + stars + '</span></div>' +
      '<textarea id="rv-' + esc(x.id) + '" data-rv="' + esc(x.id) + '" rows="2" maxlength="' + REVIEW_MAX + '" placeholder="' + esc(t('rv.ph')) + '" aria-label="' + esc(t('rv.ph')) + '">' + esc(text) + '</textarea>' +
      '<p class="small muted" style="margin:6px 0 0">' + esc(posted ? t('rv.noteEdit') : t('rv.note', { p: CONFIG.REWARDS.pointsPerReview })) + '</p>' +
      '<div class="btn-row" style="margin-top:8px"><button class="btn sm" type="button" data-act="rv-post"' + data + '>' + esc(t(posted ? 'rv.save' : 'rv.post')) + '</button>' +
      (posted ? '<button class="btn ghost sm" type="button" data-act="rv-cancel"' + data + '>' + esc(t('common.cancel')) + '</button>' : '') + '</div>' +
      '<p class="err" id="rv-err-' + esc(x.id) + '" role="alert"></p></div>';
  }
  function pointsCard(user) {
    var R = CONFIG.REWARDS, p = pointsOf(user), need = R.voucherPoints - p.balance;
    var stamps = '', all = Math.min(6, Math.ceil(R.voucherPoints / R.pointsPerReview)), i;   // one stamp for each review
    for (i = 0; i < all; i++) stamps += '<i' + (p.balance >= (i + 1) * R.pointsPerReview ? ' class="on"' : '') + '>★</i>';
    return '<div class="points-card"><div><b>' + esc(t('pt.title') + ': ' + t('pt.have', { b: p.balance })) + '</b>' +
      '<span class="d">' + esc(need <= 0 ? t('pt.ready', { a: aed(R.voucherAed) }) : t('pt.more', { m: need, a: aed(R.voucherAed), p: R.pointsPerReview })) + '</span></div><div class="stamps" aria-hidden="true">' + stamps + '</div></div>';
  }

  async function hashPass(pass, salt) {
    var text = salt + ':' + pass;
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    }
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'f' + (h >>> 0).toString(16);
  }

  // ---------------- icons ----------------
  var ICONS = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    shed: '<path d="M3 9.5L12 4l9 5.5M4.6 9v11h14.8V9"/><path d="M8 20v-8.5h8V20M8 14.3h8M8 17.1h8"/>',
    ticket: '<path d="M4 7a1.6 1.6 0 0 1 1.6-1.6h12.8A1.6 1.6 0 0 1 20 7v2.5a2.5 2.5 0 0 0 0 5V17a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17v-2.5a2.5 2.5 0 0 0 0-5z"/><path d="M9 10h6M9 14h4"/>',
    local: '<path d="M4.5 20.5c.4-4 3-5.3 7.5-5.3s7.1 1.3 7.5 5.3"/><path d="M6.6 15.6C4.8 7.2 7.6 3.8 12 3.8s7.2 3.4 5.4 11.8"/><path d="M8.3 8.7c2.3-1.1 5.1-1.1 7.4 0v2.3a3.7 3.7 0 0 1-7.4 0z"/>',
    buggy: '<circle cx="6.3" cy="16.8" r="3"/><circle cx="18" cy="17" r="2.7"/><path d="M9.3 17h6M3.5 13.2l4-1.2L10 6.5h4.5l3.3 5.7 3.2 1.5M7.5 12h10.3M4.5 12V4.5l3 1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6.5 8-6.5s8 2.5 8 6.5"/>',
    garage: '<path d="M3 21V9l9-6 9 6v12"/><path d="M7 21v-9h10v9"/><path d="M7 15h10M7 18h10"/>',
    tyre: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/>',
    rescue: '<path d="M3 17h2l2.5-4h6l2.5 4h5"/><circle cx="7" cy="18" r="2"/><circle cx="16" cy="18" r="2"/><path d="M11 13V4"/><path d="M8 7l3-3 3 3"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    car: '<path d="M5 15l1.6-5h10.8L19 15"/><rect x="3" y="15" width="18" height="4" rx="1.5"/><circle cx="7.5" cy="19.5" r="1.5"/><circle cx="16.5" cy="19.5" r="1.5"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v9h14v-9"/><path d="M12 8H8.5a2.5 2.5 0 1 1 0-5C11 3 12 8 12 8zM12 8h3.5a2.5 2.5 0 1 0 0-5C13 3 12 8 12 8z"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    taxi: '<path d="M9.5 6V3.5h5V6"/><path d="M5 12l1.7-4.6A2 2 0 0 1 8.6 6h6.8a2 2 0 0 1 1.9 1.4L19 12"/><path d="M4 12h16v5.5H4z"/><path d="M6.5 17.5v2M17.5 17.5v2M7.5 14.8h.01M16.5 14.8h.01"/>',
    truck: '<path d="M2 16V7h11v9"/><path d="M13 10h4l4 4v2h-8"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/>',
    tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    train: '<rect x="5" y="3" width="14" height="14" rx="4"/><path d="M5 11h14M8.5 21l1.5-4M15.5 21L14 17M7 21h10M8.5 14h.01M15.5 14h.01"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 13l2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    dune: '<path d="M2 19c4.5 0 6-9 9.5-9S17 19 22 19"/><path d="M11.5 10c-1.5 3 1 6 2 9"/><circle cx="18" cy="6" r="2.2"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3M21 14v3M14 21h3M21 21h.01"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',
    again: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    save: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4 20h16"/>',
    print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  // ---------------- the pictures (scene.js) ----------------
  var PIC = window.DDScene;
  function picBox(svg) { return '<div class="o-pic">' + svg + '</div>'; }
  function colourOf(x) { return PIC.paint((x.nickname || '') + ' ' + (x.vehicleOther || ''), x.id); }   // "Red buggy" is drawn red
  function thumbOf(x) { return picBox(PIC.thumb(x.vehicle, colourOf(x))); }
  // the name painted on a garage's sign: two words at most, so it can be read from the road
  function signName(u, l) { return String(nameIn(u, l) || '').replace(/\s*\((sample|تجريبي)\)/i, '').trim().split(/\s+/).slice(0, 2).join(' '); }
  function signStyle(id) { var c = PIC.signOf(id); return '--sg:' + c[0] + ';--st:' + c[1]; }
  // where a stored vehicle is now
  function rideState(b) {
    var o = outingOf(b);
    if (isOut(o)) return isLate(o) ? 'late' : 'out';
    return b.status === 'stored' ? 'stored' : b.status === 'preparing' ? 'preparing' : b.status === 'ready' ? (gone(b) ? 'yours' : b.deliverTo ? 'bringing' : 'preparing') : 'asked';
  }
  // Each picture remembers what it showed before, so a vehicle drives in once, when it has just happened.
  var shown = {};
  function moved(key, state) {
    var m = shown[key];
    if (!m) m = shown[key] = { state: state };
    else if (m.state !== state) { m.was = m.state; m.state = state; m.at = Date.now(); }
    return m.was && Date.now() - m.at < 1300 ? { was: m.was, ago: Date.now() - m.at } : {};
  }
  function sceneOf(b, h) {
    var host = userById(b.hostId || b.toHostId), st = rideState(b), m = moved(b.id, st);
    return PIC.where({ ms: nowMs(), state: st, was: m.was, ago: m.ago, h: h, kind: b.vehicle, colour: colourOf(b), id: host ? host.id : '', en: host ? signName(host, 'en') : '', ar: host ? signName(host, 'ar') : '' });
  }
  // one line under the picture, for the vehicle it shows
  function sceneText(b) {
    var host = userById(b.hostId || b.toHostId), st = rideState(b), o = outingOf(b), v = b.nickname || vehLabel(b), n = host ? firstName(nameOf(host)) : t('sp.host');
    if (st === 'out' || st === 'late') return t(st === 'late' ? 'out.lateV' : 'out.head', { p: rideName(o.to), t: whenText(o.by) });
    if (st === 'asked') return t(b.status === 'accepted' ? 'nw.accepted' : host ? 'nw.asked' : 'nw.askedAll', { v: v, n: n, d: fmtDate(b.start) });
    if (st === 'bringing') return t('nw.bringing', { v: v, n: n, p: b.byTaxi ? tripPlace(b) : b.deliverStation && stationById(b.deliverStation) ? stationName(stationById(b.deliverStation)) : b.deliverTo, t: tripWhen(b) });
    return t(st === 'preparing' && b.status === 'ready' ? 'nw.ready' : 'nw.' + st, { v: v, n: n });
  }
  // the vehicle on a visitor's home screen: the one something is happening with, or else the newest
  function mainRide(user) {
    var order = ['late', 'out', 'bringing', 'preparing', 'asked', 'yours', 'stored'];
    return mine(db.storage, user).filter(function (b) { return ['requested', 'accepted', 'stored', 'preparing', 'ready'].indexOf(b.status) >= 0; })
      .sort(function (a, b) { return order.indexOf(rideState(a)) - order.indexOf(rideState(b)) || byNewest(a, b); })[0] || null;
  }
  // the three doors of a garage: who is out or asking comes first, then what stands inside. A free door is open while it takes requests
  function yardOf(user, asked) {
    var rank = { late: 0, out: 1, asked: 2, preparing: 3, ready: 3, stored: 4 }, list = [];
    asked.forEach(function (b) { list.push([b, 'asked']); });
    db.storage.forEach(function (b) {
      if (b.hostId !== user.id || ['accepted', 'stored', 'preparing', 'ready'].indexOf(b.status) < 0) return;
      var st = rideState(b);
      if (b.status === 'accepted') list.push([b, 'asked']); else if (st === 'out' || st === 'late') list.push([b, st]); else if (!gone(b)) list.push([b, b.status]);
    });
    list = list.sort(function (a, b) { return rank[a[1]] - rank[b[1]] || byNewest(a[0], b[0]); }).slice(0, 3).sort(function (a, b) { return byNewest(b[0], a[0]); });
    var ago = 0, bays = list.map(function (l) { var m = moved('bay ' + l[0].id, l[1]); ago = m.ago || ago; return { state: l[1], was: m.was, kind: l[0].vehicle, colour: colourOf(l[0]) }; });
    if (bays.length < 3 && taking(user)) bays.push({ state: 'none' });
    return PIC.yard({ ms: nowMs(), id: user.id, en: signName(user, 'en'), ar: signName(user, 'ar'), h: 146, bays: bays, ago: ago });
  }
  // the time between "left at" and "back by" as a sun going down
  function sunOf(o) {
    var a = Date.parse(o.at), b = Date.parse(o.by);
    return PIC.sundown({ part: b > a ? (nowMs() - a) / (b - a) : 1, late: isLate(o) });
  }
  // the colours of the sky now, for the bar at the top. When someone isn't back in time it is red, on both phones
  function paintSky(user) {
    var late = !!user && outingsFor(user).some(isLate), sk = PIC.sky(nowMs(), late), root = document.documentElement.style, meta = document.querySelector('meta[name=theme-color]');
    root.setProperty('--sky0', sk.c[0]); root.setProperty('--sky1', PIC.mix(sk.c[0], sk.c[1], .3));
    if (meta) meta.setAttribute('content', sk.c[0]);
    if (!PHONE && window.innerWidth >= 700 && paintSky.was !== sk.c.join()) { paintSky.was = sk.c.join(); worldEl.innerHTML = PIC.world({ ms: nowMs(), late: late }); }
    return sk;
  }
  var worldEl = document.createElement('div');
  worldEl.className = 'world'; worldEl.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(worldEl, app);
  // the closed shutter with the app's sign on it: the first screen, and while the shared data is on its way
  function shutter(inside, cls) {
    return '<div class="shutter ' + (cls || '') + '"><div class="under">' + PIC.peek() + '</div><div class="sign"><h1><span lang="en" dir="ltr">Dhafra Dock</span><span lang="ar" dir="rtl">مرسى الظفرة</span></h1></div>' + inside + '</div>';
  }
  // it rolls up when a language is chosen, and once each time the app opens
  var shut = true;
  function rollUp() {
    shut = false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var el = document.createElement('div'), off = function () { if (el.parentNode) el.parentNode.removeChild(el); };
    el.className = 'roll-up'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<div>' + shutter('') + '</div>';
    document.body.appendChild(el); el.addEventListener('animationend', off); setTimeout(off, 1600);
  }

  // ---------------- routing ----------------
  function go(path) { if (location.hash === '#/' + path) { render(); showAsk(); } else location.hash = '#/' + path; }
  function route() { return (location.hash || '').replace(/^#\/?/, '').split('/'); }
  window.addEventListener('hashchange', function () { deleteArmed = false; nameEditArmed = false; nameTyped = {}; pricesDirty = false; delete placeLoc.st; delete placeLoc.ty; closeSheet(); render(true); });

  // keep typed values when the language is switched
  function snapshot() {
    var vals = {};
    app.querySelectorAll('input[id], select[id], textarea[id]').forEach(function (el) {
      if (el.type === 'file') return;
      vals[el.id] = (el.type === 'checkbox' || el.type === 'radio') ? el.checked : el.value;
    });
    return vals;
  }
  function restore(vals) {
    Object.keys(vals).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      if (el.type === 'checkbox' || el.type === 'radio') el.checked = vals[id]; else el.value = vals[id];
    });
    var role = document.querySelector('input[name=role]:checked');
    if (role) toggleHostFields(role.value);
    syncPriceGroups();
    app.querySelectorAll('select[data-place]').forEach(syncPlace);
    app.querySelectorAll('select[data-offer-for]').forEach(syncOfferFor);
    syncForm();
  }
  // show the "Specify" box for vehicles set to Other, and the directions link for the chosen area
  function syncForm() {
    app.querySelectorAll('select[data-veh]').forEach(syncVehicle);
    var loc = document.getElementById('st-loc');
    if (loc) setLocDir(loc.value);
    syncTyrePlace();
    syncPlan(false);
    syncReady();
    refreshPrices();
  }
  function syncVehicle(sel) {
    var box = document.getElementById(sel.id + '-other-f');
    if (box) box.hidden = sel.value !== 'other';
  }
  function setLocDir(id) {
    var el = document.getElementById('st-loc-dir');
    if (el) el.innerHTML = dirLink(locById(id)) + '<span>' + esc(t('st.locHint')) + '</span>';
  }

  function render(scrollTop) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    var r = route(), page = r[0] || '', user = me(), view;

    if (!db.lang) view = screenLang();
    else if (waiting()) view = screenLoading();
    else if (PAGE && !page) view = screenGarage(PAGE);
    else if (page === 'earn') view = screenEarn();
    else if (!user) view = page === 'signup' ? screenSignup() : page === 'login' ? screenLogin() : screenWelcome();
    else if (page === 'stats') view = screenStats();
    else if (user.role === 'host') {
      view = page === 'vehicles' ? screenHostVehicles(user) : page === 'profile' ? screenProfile(user) : page === 'poster' ? screenPoster(user) : screenHostHome(user);
    } else {
      view = page === 'services' ? screenServices()
        : page === 'storage' ? screenStorage()
        : page === 'ready' ? screenReady(r[1], r[2])
        : page === 'tyre' ? screenTyre(r[1])
        : page === 'rescue' ? screenRescue()
        : page === 'requests' ? screenRequests(user)
        : page === 'profile' ? screenProfile(user)
        : page === 'done' ? screenDone(r[1], r[2])
        : screenHome(user);
    }
    baseTitle = (view.title ? view.title + ' · ' : '') + t('app.name');
    showTitle();

    var sky = paintSky(user);
    document.body.classList.toggle('is-host', !!user && user.role === 'host');
    if (view.plain) { app.innerHTML = '<main class="plain">' + view.body + '</main>'; }
    else {
      var top = '<header class="topbar' + (view.open ? ' open' : '') + '">' +
        (view.back ? '<a class="icon-btn" href="#/' + view.back + '" aria-label="' + esc(t('common.back')) + '">' + icon('back', 'flip') + '</a><h1>' + esc(view.title) + '</h1>'
          : '<div class="brand-mini"><img src="icons/icon-192.png" alt=""><h1>' + esc(view.title || t('app.name')) + '</h1></div>') +
        '<button class="lang-pill" type="button" data-act="toggle-lang" lang="' + (lang === 'ar' ? 'en' : 'ar') + '">' + esc(t('lang.switch')) + '</button>' + (view.open ? '' : PIC.horizon(sky)) + '</header>';
      app.innerHTML = top + '<main class="' + (view.tabs ? '' : 'no-tabs') + '">' + view.body + '</main>' + (view.tabs ? tabs(user, view.tab) : '');
    }
    document.body.classList.toggle('has-poster', page === 'poster');   // printing shows only the poster
    if (shut && !view.shut) rollUp();
    if (scrollTop) window.scrollTo(0, 0);
    if (view.after) view.after();
    if (scrollTop && PHONE) showOut();
    if (scrollTop) showAsk();
    redrawLater = false;
    watchClock();
  }

  function tabs(user, active) {
    var items = user.role === 'host'
      ? [['home', 'wrench', 'nav.jobs'], ['vehicles', 'buggy', 'nav.vehicles'], ['profile', 'local', 'nav.profile']]
      : [['home', 'shed', 'nav.home'], ['services', 'tyre', 'nav.services'], ['requests', 'ticket', 'nav.requests'], ['profile', 'local', 'nav.profile']];
    return '<nav class="tabs" aria-label="Main">' + items.map(function (it) {
      var on = it[0] === active;
      return '<a class="tab' + (on ? ' on' : '') + '" href="#/' + it[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + icon(it[1]) + '<span>' + esc(t(it[2])) + '</span></a>';
    }).join('') + '</nav>';
  }

  // One message box for the whole app, outside the screens, so a redraw doesn't hide it.
  var toastEl = document.createElement('div');
  toastEl.className = 'toast'; toastEl.id = 'toast'; toastEl.hidden = true;
  toastEl.setAttribute('role', 'status');
  document.body.appendChild(toastEl);
  toastEl.addEventListener('click', function () {
    toastEl.hidden = true;
    var to = toastEl.getAttribute('data-go');
    if (to) go(to);
  });
  function toast(msg, ms, goTo, kind) {
    // kind: '' for a plain message, 'info' or 'urgent' for a live update from another phone
    toastEl.className = 'toast' + (kind ? ' live ' + kind : '');
    if (kind) toastEl.innerHTML = icon(kind === 'urgent' ? 'alert' : 'info') + '<span>' + esc(msg) + '</span>';
    else toastEl.textContent = msg;
    toastEl.hidden = false; toast.at = Date.now(); toast.late = false;
    if (goTo) toastEl.setAttribute('data-go', goTo); else toastEl.removeAttribute('data-go');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { toastEl.hidden = true; }, ms || 2600);
  }
  var baseTitle = '', liveCount = 0;   // liveCount: new updates since the person last looked
  function showTitle() { document.title = (liveCount ? '(' + liveCount + ') ' : '') + baseTitle; }
  function seen() { if (liveCount) { liveCount = 0; showTitle(); } }
  document.addEventListener('click', seen);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) seen(); });

  // ---------------- live updates between phones (shared mode) ----------------
  // Hosts hear about new requests they can take; visitors hear when their request moves on.
  var lastSeen = {};   // collection -> { items: { id: { status, by, … } }, cached } from the previous update
  function tripKey(x) { return [x.readyFor, x.readyTime, x.deliverTo, x.deliverStation, x.deliverThen, !!x.byTaxi, extrasOf(x).join()].join('|'); }
  // what the business that stores a vehicle hears from its owner
  function ownerNews(x, before) {
    var owner = userById(x.userId), n = owner ? firstName(nameOf(owner)) : t('live.owner'), notes = [];
    if (x.status === 'preparing' && (before.status !== 'preparing' || before.trip !== tripKey(x))) {
      var change = before.status === 'preparing' || (before.status === 'ready' && !before.back && !before.handed);
      notes.push(t(change ? 'live.changed' : 'live.getReady', { n: n, w: tripPlace(x), d: tripWhen(x) }));
    }
    if (x.status === 'cancelled' && before.status !== 'cancelled') notes.push(t('live.cancelled', { n: n }));
    if (x.conditionOkAt && x.conditionOkAt !== before.ok) notes.push(t(x.conditionOk === 'yes' ? 'live.agreed' : 'live.noted', { n: n }));
    if (x.backAt && x.backAt !== before.back) notes.push(t(x.backOk === 'yes' ? 'live.back' : 'live.problem', { n: n }));
    return notes;
  }
  // where an owner is going and until when, for the business; and for the owner, that the business has seen it
  function outingNews(o, before, user) {
    var v = { n: outName(user.role === 'host' ? o.userId : o.hostId), p: rideName(o.to), t: whenText(o.by) };
    if (o.hostId === user.id) {
      if (!before) return o.back ? [] : [t('live.out', v)];
      if (o.back && !before.back) return o.backBy === 'host' ? [] : [t('live.outBack', v)];
      return !o.back && o.by !== before.until ? [t('live.outMore', v)] : [];
    }
    if (o.userId !== user.id || !before) return [];
    if (o.back && !before.back) return o.backBy === 'host' ? [t('live.outClosed', v)] : [];
    return o.seen && !before.seen ? [t('live.outSeen', v)] : [];
  }
  function markSeen() { LIVE_COLS.forEach(function (c) { liveNotes(c, db[c], false); }); }
  function liveNotes(col, list, cached) {
    var prev = lastSeen[col], user = me(), notes = [], items = {};
    list.forEach(function (x) {
      items[x.id] = col === 'outings' ? { until: x.by, seen: x.seen || '', back: x.back || '' }
        : { status: x.status, by: x.hostId || x.helperId || '', trip: tripKey(x), ok: x.conditionOkAt || '', back: x.backAt || '', handed: x.handedAt || '' };
    });
    lastSeen[col] = { items: items, cached: !!cached };
    // the first update, or one after an offline copy, only sets the starting point
    if (!prev || prev.cached || !user || LIVE_COLS.indexOf(col) < 0) return notes;
    list.forEach(function (x) {
      var before = prev.items[x.id];
      if (col === 'outings') { notes.push.apply(notes, outingNews(x, before, user)); return; }
      if (user.role === 'host') {
        if (before) {   // a vehicle this business stores: what its owner just did
          if (col === 'storage' && x.hostId === user.id && before.by === user.id) notes.push.apply(notes, ownerNews(x, before));
          return;
        }
        var chose = x.toHostId === user.id || x.askHostId === user.id;
        if (col === 'rescues' && x.status === 'open' && (x.toHostId ? x.toHostId === user.id : offers(user, 'rescue') && taking(user))) notes.push(t(chose ? 'live.chosenRescue' : 'live.rescue'));
        else if (col === 'storage' && x.status === 'requested' && offers(user, 'storage') && visibleTo(x, user)) notes.push(t(chose ? 'live.chosen' : 'live.storage'));
        else if (col === 'tyres' && x.status === 'booked' && !x.hostId && offers(user, 'tyre') && visibleTo(x, user)) notes.push(t(chose ? 'live.chosen' : 'live.tyre'));
        return;
      }
      if (x.userId !== user.id || !before) return;
      var by = x.hostId || x.helperId || '', helper = userById(by);
      if (col === 'storage' && x.handedAt && x.handedAt !== before.handed && !x.backAt) { notes.push(t('live.handed', { n: helper ? firstName(nameOf(helper)) : t('sp.host') })); return; }
      if (x.status === before.status && by === before.by) return;
      if (x.status === 'declined' && before.status !== 'declined') {
        var to = userById(x.toHostId);
        notes.push(t('live.declined', { n: to ? firstName(nameOf(to)) : t('sp.host') }));
      }
      else if (col === 'rescues' && x.status === 'onway') notes.push(t('live.onway', { n: helper ? firstName(nameOf(helper)) : t('live.helper') }));
      else if (col === 'storage' && x.status === 'accepted' && before.status === 'requested') notes.push(t('live.accepted', { n: helper ? firstName(nameOf(helper)) : t('sp.host') }));
      else if (col === 'storage' && x.status === 'stored' && ['requested', 'accepted', 'ready'].indexOf(before.status) >= 0) notes.push(t(x.conditionAt ? 'live.storedRec' : 'live.stored'));
      else if (col === 'storage' && x.status === 'ready' && before.status !== 'ready') notes.push(t('live.ready'));
      else if (col === 'tyres' && x.status === 'booked' && by && !before.by) notes.push(t('live.tyreAccepted'));
      else if ((col === 'tyres' || col === 'rescues') && x.status === 'done' && before.status !== 'done') notes.push(t('live.done'));
    });
    return notes;
  }
  function clearLive() {
    // someone signed in or out on this phone: forget the last person's updates
    lastSeen = {};
    checkin = {}; answer = {}; outDraft = {}; sending = {}; lateTold = {};
    clearTimeout(clockTimer);
    liveCount = 0;
    clearTimeout(toast.timer);
    toastEl.hidden = true;
    showTitle();
  }
  // the red "not back yet" message goes away as soon as nobody is late any more, on both phones
  function calm() {
    var user = me();
    if (toast.late && !(user && outingsFor(user).some(isLate))) { toast.late = false; toastEl.hidden = true; }
  }
  function liveAlert(notes, loud) {
    calm();
    var user = me(), urgent = loud || notes.indexOf(t('live.rescue')) >= 0;
    liveCount += notes.length;
    showTitle();
    // a red alert that has just come up isn't replaced by an ordinary one; the news is in the list anyway
    if (!urgent && !toastEl.hidden && toastEl.className.indexOf('urgent') > 0 && Date.now() - toast.at < 8000) return;
    toast(notes.length === 1 ? notes[0] : t('live.many', { n: notes.length }), PHONE || loud ? 12000 : 6000,
      user && user.role === 'host' ? 'home' : 'requests', urgent ? 'urgent' : 'info');
    if (PHONE) tellPage('alert');
    try { if (navigator.vibrate) navigator.vibrate([150, 80, 150]); } catch (e) {}
  }

  // ---------------- shared mode: waiting and loading ----------------
  function waiting() {
    if (!CLOUD_ON) return false;
    if (cloudState.failed) return true;
    if (!cloudState.authKnown) return true;
    return !!db.session && !me() && !cloudState.usersLoaded;
  }
  // Stuck with no internet: the recovery helpers this phone saw last time, with call and SMS buttons.
  // A phone finds its position by satellite, so the SMS can carry it without any internet.
  var HELPERS = 'dhafraDock.helpers';
  function saveHelpers(users) {
    var self = users.find(function (u) { return u.id === db.session; });
    if (!self) return;
    var list = users.filter(function (u) { return u.role === 'host' && u.id !== self.id && u.phone && offers(u, 'rescue') && taking(u); }).slice(0, 12).map(function (u) {
      var p = locById(u.area);
      return { en: nameIn(u, 'en'), ar: nameIn(u, 'ar'), p: u.phone, aEn: p ? p.en.split(',')[0] : u.areaName || '', aAr: p ? p.ar.split('،')[0] : u.areaName || '' };
    });
    try { localStorage.setItem(HELPERS, JSON.stringify({ at: now(), n: nameIn(self, 'en'), p: self.phone, list: list })); } catch (e) {}
  }
  function forgetHelpers() { try { localStorage.removeItem(HELPERS); } catch (e) {} }
  function noCall(phone) { return DEMO || (SAMPLES && /^\+97150000000\d$/.test(String(phone))); }   // the samples' numbers aren't real
  function smsUrl(phone, text) { return noCall(phone) ? '' : 'sms:' + String(phone).replace(/[^+\d]/g, '') + '?&body=' + encodeURIComponent(text); }
  function noSignalHelp() {
    var d = null, lng = lang === 'ar';
    try { d = JSON.parse(localStorage.getItem(HELPERS)); } catch (e) {}
    var list = d && Array.isArray(d.list) ? d.list : [];
    var text = d ? t('nosig.msg') + '\n' + (rescueLoc ? mapsLink(rescueLoc.lat, rescueLoc.lon) + '\n' : '') + d.n + ' ' + showPhone(d.p) : '';
    return '<div class="nosig"><h2>' + esc(t('nosig.title')) + '</h2><p>' + esc(t('nosig.lead')) + '</p>' +
      '<div class="notice red">' + icon('alert') + '<span><b>' + esc(t('rs.emergency')) + '</b></span></div>' +
      (list.length
        ? '<button class="btn ghost block" type="button" data-act="help-locate">' + icon('pin') + esc(t('rs.useLoc')) + '</button>' +
          '<p class="small" id="helpLoc" role="status">' + esc(rescueLoc ? locDone(rescueLoc) : '') + '</p>' +
          '<h3>' + esc(t('nosig.helpers')) + '</h3>' + list.map(function (h) {
            return '<div class="item"><b>' + esc((lng ? h.ar : h.en) + ' · ' + (lng ? h.aAr : h.aEn)) + '</b><div class="btn-row"><a class="btn red sm" href="' + esc(smsUrl(h.p, text)) + '">' + icon('send') + esc(t('nosig.sms')) + '</a>' +
              '<a class="btn ghost sm" href="tel:' + esc(h.p) + '">' + icon('phone') + esc(t('act.call')) + '</a></div></div>';
          }).join('') + '<p class="small muted">' + esc(t('nosig.saved', { d: fmtDateTime(d.at) })) + '</p>'
        : '<p class="small">' + esc(t('nosig.none')) + '</p>') +
      '<button class="btn ghost block" type="button" data-act="reload">' + esc(t('retry')) + '</button></div>';
  }
  function helpLocate() {
    var say = function (text) { var s = document.getElementById('helpLoc'); if (s) s.textContent = text; };
    say(t('rs.locWait'));
    findMe(function (g) { rescueLoc = g; if (waiting()) render(); }, function (why) { say(t('loc.' + why)); }, 30000);
  }
  function screenLoading() {
    if (cloudState.failed || cloudState.slow) return { plain: true, shut: true, body: shutter(noSignalHelp(), 'calm') };
    return { plain: true, shut: true, body: shutter('<div class="mid"><p class="say" role="status">' + esc(t('loading')) + '</p></div>') };
  }
  function flashNotice() {
    if (!flash) return '';
    var msg = flash; flash = '';
    return '<div class="notice red">' + icon('alert') + '<span>' + esc(t(msg)) + '</span></div>';
  }
  // demo only: what the demo is, the sample businesses' log-ins, and a way to start again
  function demoNotice() {
    if (!DEMO) return '';
    if (PHONE) return '<div class="notice teal">' + icon('info') + '<span>' + esc(t('demo.two')) + '</span></div>';
    return '<div class="notice teal">' + icon('info') + '<span>' + esc(t('demo.banner')) +
      ' <button class="btn link" type="button" data-act="demo-reset">' + esc(t('demo.reset')) + '</button><br>' +
      '<a href="two-phones.html">' + esc(t('demo.twoLink')) + '</a></span></div>';
  }
  // demo only: add the sample businesses the first time the demo opens in this browser
  async function seedDemo() {
    if (!DEMO || PHONE) return;
    var missing = DEMO_HOSTS.filter(function (h) { return !db.users.some(function (u) { return u.phone === h.phone; }); });
    if (!missing.length || (db.users.length && missing.length === DEMO_HOSTS.length)) return;
    for (var i = 0; i < missing.length; i++) {
      var h = missing[i], salt = uid();
      var u = { id: h.id, role: 'host', name: h.nameEn, nameEn: h.nameEn, nameAr: h.nameAr, phone: h.phone, salt: salt,
        pass: await hashPass(DEMO_PASS, salt), created: now(), area: h.area, services: ['storage', 'tyre', 'rescue'], available: true, prices: h.prices || null };
      if (h.offer) u.offer = { pct: h.offer.pct };
      if (h.stars) u.stars = h.stars;
      db.users.push(u);
    }
    save();
  }

  // ---------------- language and welcome ----------------
  function screenLang() {
    return {
      plain: true, shut: true,
      body: shutter('<div class="mid"><p class="lang-title">Choose your language<br><span lang="ar" dir="rtl">اختر لغتك</span></p>' +
        '<div class="lang-choices"><button class="btn" type="button" data-act="set-lang" data-v="en">English</button>' +
        '<button class="btn ghost" type="button" data-act="set-lang" data-v="ar" lang="ar">العربية</button></div></div>')
    };
  }

  function feature(pic, key) {
    return '<div class="feature">' + picBox(PIC.pic(pic)) + '<div><b>' + esc(t(key + '.t')) + '</b><p>' + esc(t(key + '.d')) + '</p></div></div>';
  }
  function screenWelcome() {
    return {
      plain: true,
      body: '<div class="welcome"><div class="welcome-hero">' +
        '<button class="lang-pill" type="button" data-act="toggle-lang">' + esc(t('lang.switch')) + '</button>' +
        PIC.where({ ms: nowMs(), state: 'stored', kind: 'buggy', colour: PIC.paint('red'), h: 344 }) + '<div class="words"><h1>' + esc(t('app.name')) + '</h1><p>' + esc(t('app.tag')) + '</p></div></div>' +
        '<div class="features">' + feature('garage', 'welcome.s1') + feature('tyreBoth', 'welcome.s2') + feature('pull', 'welcome.s3') + '</div>' +
        '<div class="welcome-actions">' + flashNotice() + demoNotice() + '<a class="btn block" href="#/signup">' + esc(t('welcome.create')) + '</a>' +
        '<a class="btn ghost block" href="#/login">' + esc(t('welcome.login')) + '</a>' +
        '<a class="btn link earn-link" href="#/earn">' + icon('calc') + esc(t('welcome.earn')) + '</a></div></div>'
    };
  }

  // ---------------- a garage's own page, behind the QR code on its poster ----------------
  // Anyone can open it without an account. It shows the name, the place and today's prices, never the phone number.
  // In shared mode it comes from the garage's public card (collection "cards"), which only that garage can write.
  var cards = {};   // account id -> its card, 'wait' while it loads, or null when it can't be read
  function pageHost(id) {
    var u = userById(id), c = cards[id];
    if (u && u.role === 'host') return u;
    return c && c !== 'wait' ? Object.assign({}, c, { id: id, role: 'host' }) : null;
  }
  function outNameOr(id) { var u = pageHost(id); return u ? firstName(nameOf(u)) : t('sp.host'); }
  function cardOf(u) {
    var p = pricesOf(u), pct = offerPct(u), out = { nameEn: nameIn(u, 'en'), nameAr: nameIn(u, 'ar'), area: u.area || '', areaName: u.area === 'other' ? String(u.areaName || '') : '',
      services: (u.services || []).slice(), prices: {}, offer: pct ? { pct: pct, until: u.offer.until || '' } : null, available: taking(u) };
    out.services.forEach(function (s) { out.prices[s] = p[s]; });
    return out;
  }
  function publishCard() {   // a business in shared mode: keep its public card the same as its profile
    var u = me();
    if (CLOUD_ON && cloud && u && u.role === 'host') cloud.syncCard(u.id, cardOf(u));
  }
  function pageUrl(id) {     // the address in the QR code. The two sample phones share the demo garage's page
    return location.href.split(/[?#]/)[0].replace(/(index|two-phones)\.html$/, '') + '?' + (DEMO ? 'demo&' : '') + 'b=' + (PHONE ? 'demo-garage' : id);
  }
  function priceRow(label, u, service, opt) {
    var q = quote(u, service, opt);
    return q.price === null ? '' : '<div class="row"><span>' + esc(label) + '</span>' + quoteHtml(q) + '</div>';
  }
  function screenGarage(id) {
    var u = pageHost(id), user = me();
    if (!u && CLOUD_ON && cards[id] === undefined && cloud) {
      cards[id] = 'wait';
      cloud.readCard(id).then(function (c) { cards[id] = c || null; if (!route()[0]) render(); });
    }
    if (!u && CLOUD_ON && (cards[id] === 'wait' || cards[id] === undefined)) return { plain: true, shut: true, body: shutter('<div class="mid"><p class="say" role="status">' + esc(t('loading')) + '</p></div>') };
    var has = function (s) { return u && (u.services || []).indexOf(s) >= 0; }, pct = u ? offerPct(u) : 0, bring = has('storage') ? bringPrice(u) : null, own = !!user && user.id === id;
    var group = function (s, ic, rows) { return has(s) && rows ? '<div class="section-title"><h3 class="gp-h">' + icon(ic) + esc(t('off.' + s)) + '</h3></div><div class="rows">' + rows + '</div>' : ''; };
    var rows = !u ? '' : group('storage', 'garage', priceRow(t('plan.oneDay'), u, 'storage', { plan: 'other', days: 1 }) + priceRow(t('plan.month'), u, 'storage', { plan: 'month' }) +
        (bring === null ? '' : '<div class="row"><span>' + esc(t('pr.storage.bring')) + '</span><span class="q-price"><b>' + esc(priceText(bring)) + '</b></span></div>')) +
      group('tyre', 'tyre', ['deflate', 'inflate', 'both'].map(function (k) { return priceRow(t('pr.tyre.' + k), u, 'tyre', k); }).join('')) +
      group('rescue', 'rescue', ['pull', 'tow'].map(function (k) { return priceRow(t('pr.rescue.' + k), u, 'rescue', k); }).join(''));
    var ask = !u || own || (user && user.role === 'host') || !taking(u) ? '' : ['storage', 'tyre', 'rescue'].filter(has).map(function (s, i) {
      return '<button class="btn block' + (i ? ' ghost' : '') + '" type="button" data-act="pick" data-v="' + s + '">' + esc(t('gp.' + s)) + '</button>';
    }).join('');
    return {
      plain: true, title: u ? nameOf(u) : '',
      body: '<div class="welcome garage-page"><div class="welcome-hero"><button class="lang-pill" type="button" data-act="toggle-lang">' + esc(t('lang.switch')) + '</button>' +
        PIC.where({ ms: nowMs(), state: 'none', h: 262, id: u ? id : '', en: u ? signName(u, 'en') : '', ar: u ? signName(u, 'ar') : '' }) + '<div class="words"><h1>' + esc(u ? nameOf(u) : t('app.name')) + '</h1><p>' + esc(u ? hostPlace(u).name : t('app.tag')) + '</p></div></div>' +
        '<div class="features">' + (own ? '<div class="notice teal">' + icon('info') + '<span>' + esc(t('gp.own')) + '</span></div>' : '') +
        '<h2>' + esc(t(!u || has('storage') ? 'gp.lead' : 'app.tag')).replace(/\. /, '.<br>') + '</h2>' + (pct ? '<p><span class="tag offer">' + esc(t('sp.off', { n: pct })) + '</span></p>' : '') +
        (u ? rows + '<p class="small muted">' + esc(t('gp.free')) + '</p>' : '<p>' + esc(t('gp.none')) + '</p>') +
        (u && !taking(u) ? '<div class="notice amber">' + icon('info') + '<span>' + esc(t('gp.busy', { n: firstName(nameOf(u)) })) + '</span></div>' : '') + '</div>' +
        '<div class="welcome-actions">' + ask + (!u && !user ? '<a class="btn block" href="#/signup">' + esc(t('welcome.create')) + '</a><a class="btn ghost block" href="#/login">' + esc(t('welcome.login')) + '</a>' : '') +
        '<a class="btn link" href="#/' + (user ? 'home' : 'welcome') + '">' + esc(t(user ? 'ok.back' : 'gp.about')) + '</a></div></div>'
    };
  }
  // where to go after signing up or logging in: on to the booking they came for
  function afterLogin() { return pick && pick.why === 'poster' && !(me() && me().role === 'host') ? pick.service : 'home'; }

  // the business's poster for its gate, with a QR code to its page: drawn on this phone, nothing to order or pay
  function screenPoster(user) {
    var url = pageUrl(user.id);
    return {
      title: t('ps.title'), back: 'profile', after: function () { drawPoster(user, url); },
      body: '<p class="muted">' + esc(t('ps.lead')) + '</p><div class="poster-box"><img id="poster-img" alt="' + esc(t('ps.alt', { n: nameOf(user) })) + '"><p class="small muted" id="poster-wait" role="status">' + esc(t('loading')) + '</p></div>' +
        '<div class="btn-row"><a class="btn sm" id="poster-save" download="dhafra-dock-poster.png">' + icon('save') + esc(t('ps.save')) + '</a>' +
        (PHONE ? '' : '<button class="btn ghost sm" type="button" data-act="poster-print">' + icon('print') + esc(t('ps.print')) + '</button><button class="btn ghost sm" type="button" data-act="poster-share">' + icon('send') + esc(t('ps.share')) + '</button>') + '</div>' +
        '<p class="small" dir="ltr" style="overflow-wrap:anywhere;margin:14px 0 6px"><a id="poster-link" target="_blank" rel="noopener" href="' + esc(url) + '">' + esc(url) + '</a></p>' +
        '<p class="small muted">' + esc(t('ps.prices')) + '</p><p class="small muted">' + esc(t('ps.where')) + '</p>'
    };
  }
  function drawPoster(user, url) {
    var P = window.DDPoster, st = !!user && (user.services || []).indexOf('storage') >= 0, pl = locById(user.area);
    if (!P) return;
    var place = function (l) { return pl ? pl[l] : String(user.areaName || ''); };
    P.make({ url: url, storage: st, id: PHONE ? 'demo-garage' : user.id, nameEn: nameIn(user, 'en'), nameAr: nameIn(user, 'ar'), placeEn: place('en'), placeAr: place('ar') }).then(function (src) {
      var img = document.getElementById('poster-img'), wait = document.getElementById('poster-wait'), a = document.getElementById('poster-save');
      if (!img) return;
      img.src = src; a.href = src; wait.hidden = true;
    });
  }
  function sharePoster() {
    var url = document.getElementById('poster-link').href, u = me(), text = t('ps.shareText', { n: nameOf(u) });
    if (navigator.share) { navigator.share({ title: t('app.name'), text: text, url: url }).catch(function () {}); return; }
    var done = function () { toast(t('ps.copied')); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt(t('ps.share'), url); });
    else window.prompt(t('ps.share'), url);
  }

  // ---------------- what can my yard earn? ----------------
  // A sum, never a promise: vehicles x the owner's own monthly price, full and half full.
  var earn = { n: 10, p: suggestedPrices().storage.month || 300 }, joinHint = null;
  function screenEarn() {
    var user = me(), host = user && user.role === 'host';
    var slider = function (id, key, min, max, step, val) {
      return '<label class="field slide"><span>' + esc(t(key)) + '<output id="' + id + '-v" for="' + id + '"></output></span><input type="range" id="' + id + '" aria-label="' + esc(t(key)) + '" data-earn="1" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>';
    };
    return {
      title: t('en.title'), back: host ? 'profile' : user ? 'home' : 'welcome', after: showEarn,
      body: '<p class="muted">' + esc(t('en.lead')) + '</p><div class="card">' + slider('en-n', 'en.spaces', 1, 40, 1, earn.n) + slider('en-p', 'en.price', 50, 1000, 10, earn.p) + '</div>' +
        '<div class="card earn" aria-live="polite"><div class="big"><span>' + esc(t('en.full')) + '</span><b id="en-full"></b><small>' + esc(t('en.month')) + '</small></div>' +
        '<div class="rows"><div class="row"><span>' + esc(t('en.half')) + '</span><b id="en-half"></b></div><div class="row"><span>' + esc(t('en.year')) + '</span><b id="en-year"></b></div></div></div>' +
        '<p class="small muted">' + esc(t('en.note', { p: aed(suggestedPrices().storage.month) })) + '</p>' +
        (user ? (host ? '<a class="btn ghost block" href="#/profile">' + esc(t('pr.title')) + '</a>' : '') : '<button class="btn block" type="button" data-act="earn-join">' + esc(t('en.join')) + '</button>')
    };
  }
  function showEarn() {
    var n = document.getElementById('en-n'), p = document.getElementById('en-p'), set = function (id, v) { document.getElementById(id).textContent = v; };
    if (!n || !p) return;
    earn = { n: Number(n.value), p: Number(p.value) };
    var half = earn.n * earn.p / 2;
    set('en-n-v', earn.n); set('en-p-v', aed(earn.p)); set('en-full', aed(earn.n * earn.p)); set('en-half', aed(half) + ' ' + t('en.month')); set('en-year', aed(half * 12));
  }
  // from the calculator to the sign-up form: a business that stores vehicles, at the price they chose
  function applyJoin() {
    if (!joinHint) return;
    var role = document.getElementById('role-host'), st = document.getElementById('off-storage'), m = document.getElementById('su-storage-month');
    role.checked = true; toggleHostFields('host'); st.checked = true; syncPriceGroups(); m.value = joinHint.p;
    joinHint = null;
  }

  // ---------------- calendar: rings even when the app is closed ----------------
  function calUrl(e) {      // Google Calendar, for Android phones
    var z = function (d) { return new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, ''); };
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.title) + '&dates=' + z(e.at) + '/' + z(e.at + 9e5) + '&details=' + encodeURIComponent(e.more);
  }
  function calFile(e) {     // a calendar file with an alarm, for iPhones and computers
    var z = function (d) { return new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, ''); }, s = function (v) { return String(v).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'); };
    var fold = function (l) { var out = '', n = 0; Array.from(l).forEach(function (c) { var w = unescape(encodeURIComponent(c)).length; if (n + w > 73) { out += '\r\n '; n = 1; } out += c; n += w; }); return out; };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dhafra Dock//App//EN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', 'UID:' + e.id + '@dhafra-dock', 'DTSTAMP:' + z(Date.now()), 'DTSTART:' + z(e.at), 'DTEND:' + z(e.at + 9e5),
      'SUMMARY:' + s(e.title), 'DESCRIPTION:' + s(e.more), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + s(e.title), 'TRIGGER:' + (e.early ? '-PT' + e.early + 'M' : 'PT0S'), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
  }
  function addToCalendar(e) {
    if (/android/i.test(navigator.userAgent)) { window.open(calUrl(e), '_blank', 'noopener'); return; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([calFile(e)], { type: 'text/calendar;charset=utf-8' })); a.download = 'dhafra-dock.ics';
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------------- sign up and log in ----------------
  function screenSignup() {
    var offers = ['storage', 'tyre', 'rescue'].map(function (o) {
      return '<label class="option check"><input type="checkbox" id="off-' + o + '" value="' + o + '"><span><b>' + esc(t('off.' + o)) + '</b></span></label>';
    }).join('');
    return {
      title: t('su.title'), back: 'welcome', after: applyJoin,
      body: '<form data-form="signup" novalidate>' +
        '<label class="field"><span>' + esc(t('su.role')) + '</span></label>' +
        '<div class="options" style="margin-top:-6px;margin-bottom:16px">' +
        '<label class="option"><input type="radio" name="role" id="role-visitor" value="visitor"' + (pick && pick.why === 'poster' ? ' checked' : '') + '>' + picBox(PIC.thumb('buggy', PIC.paint('red'))) + '<div><b>' + esc(t('su.visitor')) + '</b><small>' + esc(t('su.visitorD')) + '</small></div></label>' +
        '<label class="option"><input type="radio" name="role" id="role-host" value="host">' + picBox(PIC.pic('host')) + '<div><b>' + esc(t('su.host')) + '</b><small>' + esc(t('su.hostD')) + '</small></div></label></div>' +
        nameFields('su', true) +
        '<label class="field"><span>' + esc(t('su.phone')) + '</span><input type="tel" id="su-phone" inputmode="tel" autocomplete="tel" placeholder="05X XXX XXXX"><small class="hint">' + esc(t('su.phoneHint')) + '</small></label>' +
        '<label class="field"><span>' + esc(t('su.pass')) + '</span><input type="password" id="su-pass" autocomplete="new-password"><small class="hint">' + esc(t('su.passHint')) + '</small></label>' +
        '<div id="hostFields" hidden>' +
        placeFields('su', null) +
        '<label class="field"><span>' + esc(t('su.offer')) + '</span></label><div class="options" style="margin:-6px 0 16px">' + offers + '</div>' +
        '<div class="card prices-card"><h3>' + esc(t('pr.su')) + '</h3><p class="small muted" style="margin:0 0 10px">' + esc(t('pr.suHint')) + '</p>' +
        '<p class="small muted" id="su-pr-none" style="margin:0">' + esc(t('pr.pickFirst')) + '</p>' +
        priceInputs('su', [], suggestedPrices(), true) + offerInputs('su', null) + '</div></div>' +
        '<label class="checkline"><input type="checkbox" id="su-agree"><span>' + esc(t('su.agree')) + '</span></label>' +
        '<details class="terms"><summary>' + esc(t('su.terms')) + '</summary><p style="margin-top:6px">' + esc(t(CLOUD_ON ? 'su.termsCloud' : 'su.termsD')) + '</p></details>' +
        '<button class="btn block" type="submit">' + esc(t('su.submit')) + '</button><p class="err" id="err" role="alert"></p>' +
        '<p style="text-align:center"><a class="btn link" href="#/login">' + esc(t('su.haveAcc')) + '</a></p>' +
        '<div class="notice teal">' + icon('info') + '<span>' + esc(t(CLOUD_ON ? 'su.demoCloud' : 'su.demo')) + '</span></div></form>'
    };
  }
  function toggleHostFields(role) { var h = document.getElementById('hostFields'); if (h) h.hidden = role !== 'host'; }
  var placeLoc = {};   // a location shared in a place form, by form prefix: { lat, lon }
  function setPlace(u, pl) {   // only the fields that apply, so nothing empty is stored for a named place
    u.area = pl.area;
    if (pl.area === 'other') { u.areaName = pl.areaName; u.areaLat = pl.areaLat; u.areaLon = pl.areaLon; }
    else if (u.areaName !== undefined || u.areaLat !== undefined) { u.areaName = null; u.areaLat = null; u.areaLon = null; }
  }
  function placeFields(prefix, u) {
    var other = !!u && u.area === 'other', had = other && hostPlace(u).lat !== null;
    if (had) placeLoc[prefix] = { lat: Number(u.areaLat), lon: Number(u.areaLon) };
    return '<label class="field"><span>' + esc(t('su.area')) + '</span><select id="' + prefix + '-area" data-place="' + prefix + '">' +
      options(locIds(), locName, u ? u.area : null) + '<option value="other"' + (other ? ' selected' : '') + '>' + esc(t('pl.other')) + '</option></select></label>' +
      '<div id="' + prefix + '-place-other"' + (other ? '' : ' hidden') + '>' +
      '<label class="field"><span>' + esc(t('pl.name')) + '</span><input type="text" id="' + prefix + '-place" maxlength="60" value="' + esc(other ? u.areaName || '' : '') + '">' +
      '<small class="hint">' + esc(t('pl.nameHint')) + '</small></label>' +
      '<button class="btn ghost block" type="button" data-act="place-locate" data-v="' + prefix + '">' + icon('pin') + esc(t('pl.locate')) + '</button>' +
      '<p class="small" id="' + prefix + '-place-status" style="margin:8px 0 4px;color:var(--go);font-weight:600">' + esc(had ? t('pl.located') : '') + '</p>' +
      '<p class="small muted" style="margin:0 0 14px">' + esc(t('pl.locateHint')) + '</p></div>';
  }
  // On the storage and tyre forms: the name of the place the visitor typed, and their location if they share it
  function visitorPlaceBox(prefix, hintKey) {
    return '<div id="' + prefix + '-place-other" hidden>' +
      '<label class="field"><span>' + esc(t('pl.vName')) + '</span><input type="text" id="' + prefix + '-place" maxlength="60" aria-required="true" placeholder="' + esc(t('pl.vNamePh')) + '"></label>' +
      '<button class="btn ghost block" type="button" data-act="place-locate" data-v="' + prefix + '">' + icon('pin') + esc(t('pl.locate')) + '</button>' +
      '<p class="small" id="' + prefix + '-place-status" style="margin:8px 0 4px;color:var(--go);font-weight:600">' + esc(placeLoc[prefix] ? t('pl.located') : '') + '</p>' +
      '<p class="small muted" style="margin:0 0 14px">' + esc(t(hintKey)) + '</p></div>';
  }
  function syncTyrePlace() {
    var box = document.getElementById('ty-place-other'), el = document.querySelector('input[name=point]:checked');
    if (box) box.hidden = !el || el.value !== 'other';
  }
  // the place a visitor typed: { placeName, placeLat?, placeLon? }, or { error, focus }
  function readVisitorPlace(prefix) {
    var name = document.getElementById(prefix + '-place').value.replace(/\s+/g, ' ').trim();
    if (!name) return { error: 'err.vPlace', focus: prefix + '-place' };
    var out = { placeName: name }, g = placeLoc[prefix];
    if (g) { out.placeLat = Math.round(g.lat * 1e5) / 1e5; out.placeLon = Math.round(g.lon * 1e5) / 1e5; }
    return out;
  }
  // The phone's position: a precise one first, then a rough one, which often works indoors or with a weak signal.
  // why it failed: 'denied' (switched off for this page), 'none' (this browser has no such thing) or 'fail'
  function findMe(ok, fail, wait) {
    var g = navigator.geolocation, over = false, timer = null, denied = function (e) { return e && e.code === 1; };
    var end = function (f, v) { if (over) return; over = true; clearTimeout(timer); f(v); };
    var yes = function (p) { end(ok, { lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy || 0) }); };
    if (!g) { end(fail, 'none'); return; }
    timer = setTimeout(function () { end(fail, 'fail'); }, (wait || 12000) + 14000);   // some browsers never answer at all
    try {
      g.getCurrentPosition(yes, function (e) {
        if (denied(e)) { end(fail, 'denied'); return; }
        g.getCurrentPosition(yes, function (e2) { end(fail, denied(e2) ? 'denied' : 'fail'); }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
      }, { enableHighAccuracy: true, timeout: wait || 12000 });
    } catch (e) { end(fail, 'none'); }
  }
  // the places to choose from when the phone can't say
  function nearPlaces() { return (CONFIG.NEAR_PLACES || []).concat(CONFIG.LOCATIONS); }
  function nearPlace(id) { return id ? nearPlaces().find(function (p) { return p.id === id; }) || null : null; }
  function locDone(g) { return t('rs.locOk', { c: g.lat.toFixed(5) + ', ' + g.lon.toFixed(5) }) + (g.acc > 500 ? ' ' + t('rs.locRough', { d: Math.max(1, Math.round(g.acc / 1000)) }) : ''); }
  function syncPlace(sel) {   // show the "Somewhere else" boxes when it is chosen
    var box = document.getElementById(sel.getAttribute('data-place') + '-place-other');
    if (box) box.hidden = sel.value !== 'other';
  }
  // the place chosen: { area, areaName, areaLat, areaLon } or { error, focus }
  function readPlace(prefix) {
    var area = document.getElementById(prefix + '-area').value;
    if (area !== 'other') return { area: area, areaName: null, areaLat: null, areaLon: null };
    var name = document.getElementById(prefix + '-place').value.replace(/\s+/g, ' ').trim();
    if (!name) return { error: 'err.placeName', focus: prefix + '-place' };
    var g = placeLoc[prefix];
    return { area: 'other', areaName: name, areaLat: g ? Math.round(g.lat * 1e5) / 1e5 : null, areaLon: g ? Math.round(g.lon * 1e5) / 1e5 : null };
  }
  function placeLocate(prefix) {
    var say = function (color, text) { var s = document.getElementById(prefix + '-place-status'); if (s) { s.style.color = color; s.textContent = text; } };
    say('var(--muted)', t('pl.locWait'));
    findMe(function (g) {
      placeLoc[prefix] = g; say('var(--green)', t('pl.located'));
      refreshPrices();   // distances from each business to this place
    }, function (why) { say('var(--ink)', t('loc.' + why) + ' ' + t(prefix === 'st' || prefix === 'ty' ? 'pl.vLocTail' : 'pl.locTail')); });
  }
  // A host's price boxes, one group per service. values: pricesOf(user), or the suggested prices.
  function priceInputs(prefix, services, values, hideUnchecked) {
    return ['storage', 'tyre', 'rescue'].filter(function (sv) { return hideUnchecked || services.indexOf(sv) >= 0; }).map(function (sv) {
      return '<fieldset class="prices" id="' + prefix + '-pr-' + sv + '"' + (services.indexOf(sv) < 0 ? ' hidden' : '') + '><legend>' + esc(t('off.' + sv)) + '</legend>' +
        PRICE_FIELDS[sv].map(function (k) {
          var v = values[sv][k], opt = OPTIONAL_PRICES.indexOf(k) >= 0, id = prefix + '-' + sv + '-' + k;
          return '<label class="field price-f"><span>' + esc(t('pr.' + sv + '.' + k)) + '</span>' +
            '<span class="unit-in"><input type="number" id="' + id + '" min="0" max="100000" step="1" inputmode="numeric" value="' + (v === null ? '' : esc(v)) + '"' + (opt ? '' : ' aria-required="true"') + '><i>' + esc(t('pr.aed')) + '</i></span>' +
            (opt ? '<small class="hint">' + esc(t(k === 'bring' ? 'pr.bringHint' : 'pr.optional')) + '</small>' : '') + '</label>';
        }).join('') + '</fieldset>';
    }).join('');
  }
  // the special offer: how much off, and for how long (1 day, 1 week, 1 month, or until turned off)
  var OFFER_DAYS = { day: 1, week: 7, month: 30 };
  function addDays(n) { var d = new Date(nowMs()); d.setDate(d.getDate() + n); return dayStr(d); }
  function offerInputs(prefix, offer) {
    var o = offer || {}, keep = Number(o.pct) > 0 && o.until && o.until >= todayStr();
    var opts = (keep ? [['keep', t('pr.for.keep', { d: fmtDate(o.until) })]] : [])
      .concat([['day', t('pr.for.day')], ['week', t('pr.for.week')], ['month', t('pr.for.month')], ['always', t('pr.for.always')]]);
    var sel = keep ? 'keep' : Number(o.pct) > 0 ? 'always' : 'week';
    return '<fieldset class="prices offer-f"><legend>' + esc(t('pr.offer')) + '</legend>' +
      '<label class="field price-f"><span>' + esc(t('pr.offerPct', { m: CONFIG.OFFERS.maxPct })) + '</span><span class="unit-in"><input type="number" id="' + prefix + '-offer" min="0" max="' + CONFIG.OFFERS.maxPct + '" step="1" inputmode="numeric" value="' + (Number(o.pct) > 0 ? esc(o.pct) : '') + '"><i>%</i></span></label>' +
      '<label class="field"><span>' + esc(t('pr.for')) + '</span><select id="' + prefix + '-for" data-offer-for="' + prefix + '">' +
      opts.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === sel ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>' +
      '<small class="hint" id="' + prefix + '-for-hint">' + esc(offerEndText(prefix, sel, o)) + '</small></label>' +
      '<small class="hint">' + esc(t('pr.offerHint')) + '</small></fieldset>';
  }
  // the end date a choice gives: '' = no end
  function offerEnd(choice, current) {
    if (choice === 'keep') return current && current.until ? current.until : '';
    return OFFER_DAYS[choice] ? addDays(OFFER_DAYS[choice] - 1) : '';
  }
  function offerEndText(prefix, choice, current) {
    var end = offerEnd(choice, current);
    return end ? t('pr.ends', { d: fmtDate(end) }) : t('pr.noEnd');
  }
  function syncOfferFor(sel) {
    var prefix = sel.getAttribute('data-offer-for'), hint = document.getElementById(prefix + '-for-hint');
    var u = prefix === 'pf' ? me() : null;
    if (hint) hint.textContent = offerEndText(prefix, sel.value, u && u.offer);
  }
  // the prices typed in: { prices } or { error, focus }
  function readPrices(prefix, services) {
    var out = {};
    for (var i = 0; i < services.length; i++) {
      var sv = services[i];
      out[sv] = {};
      for (var j = 0; j < PRICE_FIELDS[sv].length; j++) {
        var k = PRICE_FIELDS[sv][j], id = prefix + '-' + sv + '-' + k, el = document.getElementById(id);
        var raw = String(el ? el.value : '').trim();
        if (raw === '' && OPTIONAL_PRICES.indexOf(k) >= 0) { out[sv][k] = null; continue; }
        if (!/^\d{1,6}$/.test(raw) || Number(raw) > 100000) return { error: 'err.price', focus: id };
        out[sv][k] = Number(raw);
      }
    }
    return { prices: out };
  }
  // the offer typed in: { offer } (null = no offer) or { error, focus }. current: the offer saved now
  function readOffer(prefix, current) {
    var el = document.getElementById(prefix + '-offer'), raw = String(el ? el.value : '').trim();
    if (raw === '' || raw === '0') return { offer: null };
    if (!/^\d{1,2}$/.test(raw) || Number(raw) < 1 || Number(raw) > CONFIG.OFFERS.maxPct) return { error: 'err.offerPct', focus: prefix + '-offer' };
    var forEl = document.getElementById(prefix + '-for'), until = offerEnd(forEl ? forEl.value : 'always', current);
    return { offer: { pct: Number(raw), until: until || '' } };   // '' = no end: left out, an earlier end date would stay in the shared database
  }
  function syncPriceGroups() {   // sign-up: show the price boxes for the services ticked
    ['storage', 'tyre', 'rescue'].forEach(function (sv) {
      var box = document.getElementById('off-' + sv), grp = document.getElementById('su-pr-' + sv);
      if (box && grp) grp.hidden = !box.checked;
    });
    var none = document.getElementById('su-pr-none'), any = ['storage', 'tyre', 'rescue'].some(function (sv) { var b = document.getElementById('off-' + sv); return b && b.checked; });
    if (none) none.hidden = any;
  }
  // Two name boxes, the language on screen first. At sign-up the second one is filled in for the
  // person as they type the first (they can correct it). values: {en, ar} to start the boxes with.
  function nameFields(prefix, auto, values) {
    var v = values || {};
    var box = function (l, hint) {
      return '<label class="field"><span>' + esc(t(l === 'ar' ? 'su.nameAr' : 'su.nameEn')) + '</span>' +
        '<input type="text" id="' + prefix + '-name-' + l + '" lang="' + l + '" dir="' + (l === 'ar' ? 'rtl' : 'ltr') + '" autocomplete="' + (l === lang ? 'name' : 'off') + '" maxlength="60" value="' + esc(v[l] || '') + '">' +
        (hint ? '<small class="hint">' + esc(t('su.nameAuto')) + '</small>' : '') + '</label>';
    };
    var other = lang === 'ar' ? 'en' : 'ar';
    return box(lang, false) + box(other, auto);
  }
  // check both name boxes; returns {en, ar} or the error key to show
  function readNames(prefix) {
    var en = document.getElementById(prefix + '-name-en').value.replace(/\s+/g, ' ').trim();
    var ar = document.getElementById(prefix + '-name-ar').value.replace(/\s+/g, ' ').trim();
    var errEn = !en || !N.hasLatin(en) || N.hasArabic(en) ? 'err.nameEn' : '';
    var errAr = !ar || !N.hasArabic(ar) || N.hasLatin(ar) ? 'err.nameAr' : '';
    var first = lang === 'ar' ? errAr || errEn : errEn || errAr;
    return first ? { error: first, focus: prefix + '-name-' + (first === 'err.nameAr' ? 'ar' : 'en') } : { en: en, ar: ar };
  }
  function autoName(el) {
    // typing in one sign-up name box fills in the other, until the person types in that one too
    var m = /^su-name-(en|ar)$/.exec(el.id);
    if (!m) return;
    nameTyped[el.id] = true;
    var otherId = 'su-name-' + (m[1] === 'en' ? 'ar' : 'en'), other = document.getElementById(otherId);
    if (!other || nameTyped[otherId]) return;
    other.value = m[1] === 'en' ? N.toArabic(el.value) : N.toLatin(el.value);
  }

  async function doSignup() {
    var err = document.getElementById('err');
    var roleEl = document.querySelector('input[name=role]:checked');
    var names = readNames('su');
    var phone = normPhone(document.getElementById('su-phone').value);
    var pass = document.getElementById('su-pass').value;
    var services = ['storage', 'tyre', 'rescue'].filter(function (o) { return document.getElementById('off-' + o).checked; });
    var hostPlaceIn = roleEl && roleEl.value === 'host' ? readPlace('su') : {};
    var hostPrices = roleEl && roleEl.value === 'host' ? readPrices('su', services) : { prices: null };
    var hostOffer = roleEl && roleEl.value === 'host' ? readOffer('su') : { offer: null };
    var fail = !roleEl ? 'err.role' : names.error ? names.error : !phone ? 'err.phone' : pass.length < 6 ? 'err.pass'
      : (roleEl.value === 'host' && hostPlaceIn.error) ? hostPlaceIn.error
      : (roleEl.value === 'host' && !services.length) ? 'err.offer'
      : (hostPrices.error || hostOffer.error) ? (hostPrices.error || hostOffer.error)
      : !document.getElementById('su-agree').checked ? 'err.agree'
      : (!CLOUD_ON && db.users.some(function (u) { return u.phone === phone; })) ? 'err.exists' : '';
    if (fail) {
      err.textContent = t(fail, { m: CONFIG.OFFERS.maxPct });
      if (fail === names.error) focusEl(names.focus);
      else if (fail === hostPlaceIn.error) focusEl(hostPlaceIn.focus);
      else if (fail === hostPrices.error) focusEl(hostPrices.focus);
      else if (fail === hostOffer.error) focusEl(hostOffer.focus);
      return;
    }
    var name = lang === 'ar' ? names.ar : names.en;
    if (CLOUD_ON) {
      var profile = { role: roleEl.value, name: name, nameEn: names.en, nameAr: names.ar, phone: phone, created: now() };
      if (profile.role === 'host') {
        setPlace(profile, hostPlaceIn); profile.services = services; profile.available = true;
        profile.prices = hostPrices.prices;
        if (hostOffer.offer) profile.offer = hostOffer.offer;
      }
      if (!cloud) { err.textContent = t('err.net'); return; }
      busy(true);
      cloud.signUp(phone, pass, profile).then(function () { busy(false); go(afterLogin()); }, function (code) {
        busy(false);
        var box = document.getElementById('err');
        if (box) box.textContent = t(code === 'exists' ? 'err.exists' : code === 'pass' ? 'err.pass' : code === 'setup' ? 'err.setup' : 'err.net');
      });
      return;
    }
    var salt = uid();
    var user = { id: uid(), role: roleEl.value, name: name, nameEn: names.en, nameAr: names.ar, phone: phone, salt: salt, pass: await hashPass(pass, salt), created: now() };
    if (user.role === 'host') {
      setPlace(user, hostPlaceIn); user.services = services; user.available = true;
      user.prices = hostPrices.prices;
      if (hostOffer.offer) user.offer = hostOffer.offer;
    }
    db.users.push(user);
    db.session = user.id;
    save();
    go(afterLogin());
  }

  function focusEl(id) { var el = document.getElementById(id); if (el) el.focus(); }
  function busy(on) {
    app.querySelectorAll('button[type=submit]').forEach(function (b) { b.disabled = on; });
  }
  function screenLogin() {
    return {
      title: t('li.title'), back: 'welcome',
      body: flashNotice() + demoNotice() + '<form data-form="login" novalidate>' +
        '<label class="field"><span>' + esc(t('su.phone')) + '</span><input type="tel" id="li-phone" inputmode="tel" autocomplete="tel" placeholder="05X XXX XXXX"></label>' +
        '<label class="field"><span>' + esc(t('su.pass')) + '</span><input type="password" id="li-pass" autocomplete="current-password"></label>' +
        '<button class="btn block" type="submit">' + esc(t('li.submit')) + '</button><p class="err" id="err" role="alert"></p>' +
        '<p style="text-align:center"><a class="btn link" href="#/signup">' + esc(t('li.noAcc')) + '</a></p></form>'
    };
  }
  async function doLogin() {
    var phone = normPhone(document.getElementById('li-phone').value);
    var pass = document.getElementById('li-pass').value;
    if (CLOUD_ON) {
      if (!phone || pass.length < 6) { document.getElementById('err').textContent = t('err.login'); return; }
      if (!cloud) { document.getElementById('err').textContent = t('err.net'); return; }
      busy(true);
      cloud.logIn(phone, pass).then(function () { busy(false); go(afterLogin()); }, function (code) {
        busy(false);
        var box = document.getElementById('err');
        if (box) box.textContent = t(code === 'login' ? 'err.login' : code === 'tooMany' ? 'err.tooMany' : code === 'setup' ? 'err.setup' : 'err.net');
      });
      return;
    }
    var user = phone && db.users.find(function (u) { return u.phone === phone; });
    if (!user || (await hashPass(pass, user.salt)) !== user.pass) { document.getElementById('err').textContent = t('err.login'); return; }
    db.session = user.id;
    save();
    go(afterLogin());
  }

  // ---------------- visitor: home and services ----------------
  function mine(list, user) { return list.filter(function (x) { return x.userId === user.id; }); }
  function svcCard(href, wide) {
    var key = 'svc.' + href, art = href === 'rescue' ? PIC.stuck(170, 104) : PIC.shop(href);
    return '<a class="svc s-' + href + (wide ? ' wide' : '') + '" href="#/' + href + '"><div class="words"><b>' + esc(t(key + '.t')) + '</b><small>' + esc(t(key + '.d')) + '</small></div><div class="art">' + art + '</div></a>';
  }
  function sosCard() {
    return '<a class="sos" href="#/rescue">' + PIC.stuck(358, 122) + '<b>' + esc(t('sos.t')) + '</b><span class="d">' + esc(t('sos.d')) + '</span><span class="go">' + esc(t('sos.btn')) + '</span></a>';
  }
  // the picture at the top of the home screen, and what to do next with that vehicle
  function homeHero(user) {
    var b = mainRide(user), st = b ? rideState(b) : 'none', next = '';
    if (st === 'none') next = '<a class="btn sm" href="#/storage">' + esc(t('st.title')) + '</a>';
    else if (st === 'stored' || (st === 'yours' && b.backAt)) next = '<a class="btn sm" href="#/ready/' + encodeURIComponent(b.id) + '">' + esc(t('rq.ready')) + '</a>';
    else if (st !== 'out' && st !== 'late') next = '<a class="btn ghost sm" href="#/requests" data-act="to-storage">' + esc(t('nw.open')) + '</a>';
    return '<div class="hero">' + (b ? sceneOf(b, 206) : PIC.where({ ms: nowMs(), state: 'none', h: 206 })) +
      '<div class="hello"><h2>' + esc(t('home.hi', { n: firstName(nameOf(user)) })) + '</h2><p>' + esc(t('home.sub')) + '</p></div></div>' +
      (st === 'out' || st === 'late' ? '' : '<div class="now"><b>' + esc(b ? sceneText(b) : t('nw.none')) + '</b>' + next + '</div>');
  }

  // declined requests the visitor hasn't booked again since, so they can choose another business
  function declinedFor(user) {
    var out = [];
    [['storage', db.storage, storageItem], ['tyres', db.tyres, tyreItem], ['rescues', db.rescues, rescueItem]].forEach(function (k) {
      var list = mine(k[1], user);
      list.filter(function (x) { return x.status === 'declined'; }).forEach(function (x) {
        var since = x.declinedAt || x.created;
        if (list.some(function (y) { return y !== x && String(y.created) > String(since); })) return;
        out.push(k[2](x, k[0] === 'storage' ? false : undefined));
      });
    });
    return out;
  }
  function screenHome(user) {
    var stored = mine(db.storage, user).filter(function (b) { return ['stored', 'preparing', 'ready'].indexOf(b.status) >= 0; });
    var active = []
      .concat(mine(db.storage, user).filter(function (b) { return b.status === 'requested' || b.status === 'accepted'; }).map(function (b) { return storageItem(b, false); }))
      .concat(mine(db.tyres, user).filter(function (x) { return x.status === 'booked'; }).map(function (x) { return tyreItem(x, false); }))
      .concat(mine(db.rescues, user).filter(function (x) { return x.status === 'open' || x.status === 'onway'; }).map(function (x) { return rescueItem(x, false); }))
      .concat(declinedFor(user));
    return {
      tabs: true, tab: 'home', title: t('app.name'), open: true,
      body: homeHero(user) + outingsFor(user).map(outMine).join('') + sosCard() +
        '<div class="svc-grid">' + svcCard('storage') + svcCard('tyre') + '</div>' + pointsCard(user) +
        '<div class="section-title"><h3>' + esc(t('home.myVehicles')) + '</h3></div>' +
        (stored.length ? stored.map(function (b) { return storageItem(b, true); }).join('') : '<div class="empty">' + esc(t('home.none')) + '</div>') +
        '<div class="section-title"><h3>' + esc(t('home.active')) + '</h3></div>' +
        (active.length ? active.join('') : '<div class="empty">' + esc(t('home.noActive')) + '</div>')
    };
  }

  function screenServices() {
    return {
      tabs: true, tab: 'services', title: t('svc.title'),
      body: '<div class="svc-grid">' +
        svcCard('storage', true) + svcCard('tyre', true) + svcCard('rescue', true) + '</div>'
    };
  }

  function options(list, labelFn, selected) {
    return list.map(function (v) { return '<option value="' + esc(v) + '"' + (v === selected ? ' selected' : '') + '>' + esc(labelFn(v)) + '</option>'; }).join('');
  }
  // vehicle type list; "Other" shows a box that must say what the vehicle is
  function vehicleField(id, labelKey, selected) {
    return '<label class="field"><span>' + esc(t(labelKey)) + '</span><select id="' + id + '" data-veh="1">' + options(CONFIG.VEHICLES, vehName, selected) + '</select></label>' +
      '<label class="field" id="' + id + '-other-f"' + (selected === 'other' ? '' : ' hidden') + '><span>' + esc(t('veh.specify')) + '</span>' +
      '<input type="text" id="' + id + '-other" maxlength="40" aria-required="true" placeholder="' + esc(t('veh.specifyPh')) + '"></label>';
  }
  // {vehicle, vehicleOther} from a vehicle field, or { error, focus }
  function readVehicle(id) {
    var v = document.getElementById(id).value;
    if (v !== 'other') return { vehicle: v };
    var text = document.getElementById(id + '-other').value.replace(/\s+/g, ' ').trim();
    return text ? { vehicle: v, vehicleOther: text } : { error: 'err.vehOther', focus: id + '-other' };
  }

  function screenStorage() {
    var from = pickedOn('storage') ? pageHost(pick.id) : null, at = from && locById(from.area) ? from.area : CONFIG.LOCATIONS[0].id;
    return {
      title: t('st.title'), back: 'home', open: true, after: function () {
        if (from && from.area === 'other' && from.areaName) {   // a garage at a place it typed itself
          var sel = document.getElementById('st-loc'); sel.value = 'other'; syncPlace(sel); setLocDir('other');
          document.getElementById('st-place').value = from.areaName;
        }
        refreshPrices();   // the price list follows the plan that is chosen in the form
        drawRide();
      },
      body: '<div class="hero st-pic" id="st-pic"></div><p class="muted">' + esc(t('st.lead')) + '</p><form data-form="storage" novalidate>' +
        vehicleField('st-vehicle', 'st.vehicle') +
        '<label class="field"><span>' + esc(t('st.nick')) + '</span><input type="text" id="st-nick" maxlength="40" placeholder="' + esc(t('st.nickPh')) + '"' + (PHONE ? ' value="Red buggy"' : '') + '></label>' +
        '<label class="field"><span>' + esc(t('st.loc')) + '</span><select id="st-loc" data-place="st">' + options(locIds(), locName, at) +
        '<option value="other">' + esc(t('pl.other')) + '</option></select>' +
        '<small class="hint loc-dir" id="st-loc-dir">' + dirLink(locById(at)) + '<span>' + esc(t('st.locHint')) + '</span></small></label>' +
        visitorPlaceBox('st', 'pl.vLocateHint') +
        '<label class="field"><span>' + esc(t('st.plan')) + '</span><select id="st-plan">' + options(planIds(), planOption, PHONE ? 'month' : '') + '</select></label>' +
        '<label class="field" id="st-days-f" hidden><span>' + esc(t('st.days')) + '</span>' +
        '<input type="number" id="st-days" min="1" max="365" step="1" inputmode="numeric" aria-required="true">' +
        '<small class="hint" id="st-days-total">' + esc(t('st.daysHint')) + '</small></label>' +
        '<label class="field"><span>' + esc(t('st.start')) + '</span><input type="date" id="st-start" value="' + todayStr() + '" min="' + todayStr() + '"></label>' +
        priceBox('storage') + voucherField() +
        '<p class="small muted">' + esc(t('pay.direct')) + '</p>' +
        '<button class="btn block" type="submit">' + esc(t('st.submit')) + '</button><p class="err" id="err" role="alert"></p></form>'
    };
  }
  // the vehicle they are describing, at the door of the garage they choose: type "Blue quad" and it turns blue
  function drawRide() {
    var box = document.getElementById('st-pic'), v = document.getElementById('st-vehicle'), sel = document.querySelector('input[name=pv]:checked'), u = sel ? userById(sel.value) : null;
    if (!box || !v) return;
    var name = document.getElementById('st-nick').value + ' ' + document.getElementById('st-vehicle-other').value;
    box.innerHTML = PIC.where({ ms: nowMs(), state: 'asked', h: 150, kind: v.value, colour: PIC.paint(name, v.value), id: u ? u.id : '', en: u ? signName(u, 'en') : '', ar: u ? signName(u, 'ar') : '' });
  }
  // a whole number of days from 1 to 365, or null
  function readDays() {
    var v = String(document.getElementById('st-days').value || '').trim();
    return /^\d{1,3}$/.test(v) && Number(v) >= 1 && Number(v) <= 365 ? Number(v) : null;
  }
  function syncPlan(fromChange) {
    var sel = document.getElementById('st-plan'), box = document.getElementById('st-days-f');
    if (!sel || !box) return;
    box.hidden = sel.value !== 'other';
    if (fromChange && sel.value === 'other') focusEl('st-days');
    // the festival plan starts when the festival does
    var startEl = document.getElementById('st-start'), f = CONFIG.FESTIVAL;
    if (fromChange && sel.value === 'festival' && startEl && f && f.start > todayStr()) startEl.value = f.start;
    showDaysTotal();
  }
  function showDaysTotal() {
    var el = document.getElementById('st-days-total');
    if (!el) return;
    var n = readDays();
    el.textContent = t('st.daysHint') + (n >= 30 ? ' ' + t('st.daysTip') : '');
    refreshPrices();
  }
  function readStorage() {
    var veh = readVehicle('st-vehicle'), plan = document.getElementById('st-plan').value, days = plan === 'other' ? readDays() : null;
    if (veh.error) return veh;
    if (plan === 'other' && !days) return { error: 'err.days', focus: 'st-days' };
    var start = document.getElementById('st-start').value, where = document.getElementById('st-loc').value;
    if (!start) return { error: 'err.date', focus: 'st-start' };
    if (start < todayStr()) return { error: 'err.timePast', focus: 'st-start' };   // some phones let you pick a day before today
    var place = where === 'other' ? readVisitorPlace('st') : {};
    if (place.error) return place;
    return withHost('storage', { plan: plan, days: days }, Object.assign({ nickname: document.getElementById('st-nick').value.trim(), location: where,
      plan: plan, start: start, status: 'requested' }, place, veh, days ? { days: days } : {}));
  }

  // ---------------- get it ready: where and when ----------------
  function stationById(id) { return CONFIG.STATIONS.find(function (x) { return x.id === id; }) || null; }
  function stationName(st) { return st[lang] || st.en; }
  function nearestStation(b) { return (CONFIG.STATIONS.find(function (x) { return x.near.indexOf(b.location) >= 0; }) || CONFIG.STATIONS[0]).id; }
  // by taxi, the station nearest to the dunes; otherwise the one nearest to the yard
  function bestStation(b, taxi) { return taxi && stationById(CONFIG.RIDE_PLACES[0].station) ? CONFIG.RIDE_PLACES[0].station : nearestStation(b); }
  // where the owner wants the vehicle, in the reader's language: a station, a place they typed, or the business
  function tripPlace(b) {
    var st = b.deliverStation ? stationById(b.deliverStation) : null;
    if (b.byTaxi) return rideName(b.deliverTo);
    if (st) return b.deliverThen ? t('rd.thenTo', { s: stationName(st), p: rideName(b.deliverThen) }) : stationName(st);
    return b.deliverTo || t('rq.pickup', { c: String(spotOf('storage', b).name).split(/[,،]/)[0] });
  }
  // a riding place in the reader's language, if it is one we know; otherwise as typed
  function ridePlace(s) { return CONFIG.RIDE_PLACES.find(function (x) { return x.en.toLowerCase() === String(s).toLowerCase() || x.ar === s; }); }
  function rideName(s) { var p = ridePlace(s); return p ? p[lang] || p.en : s; }
  // buggies and quad bikes aren't allowed on the road, so the business brings them on a trailer
  function needsTrailer(b) { return b.vehicle === 'buggy' || b.vehicle === 'quad'; }
  // these can't be driven away from a station (a caravan needs a car to pull it), so someone who comes by train says
  // how they get from there to the dunes: by taxi, and the business meets them there, or together with the business
  function needsRide(b) { return needsTrailer(b) || b.vehicle === 'caravan'; }
  // "Delivery: AED 100", for a trip where the business brings the vehicle
  function bringLine(b) { return !b.deliverTo ? '' : priceNum(b.bringAed) === null ? t('rq.bringCall') : t('rq.bring', { p: priceText(b.bringAed) }); }
  // "Deliver to: Liwa train station", "Meet in the desert: Tal Moreeb", or "Pick-up in Mezaira'a"
  function tripLine(b) { return b.byTaxi ? t('rq.meetAt', { p: tripPlace(b) }) : b.deliverTo ? t('rq.deliverTo', { c: tripPlace(b) }) : tripPlace(b); }
  // "Comes by taxi from Liwa train station" on the business's card (H), "You take a taxi…" for the owner (V), and with the name in a message (M)
  function taxiLine(b, to) {
    var st = b.byTaxi ? stationById(b.deliverStation) : null, o = userById(b.userId);
    return !st ? '' : t('rq.taxi' + to, { s: stationName(st), n: o ? firstName(nameOf(o)) : t('live.owner') });
  }
  // where the vehicle is after the ride, for the business that collects it
  function rideEnd(b) { return b.deliverThen ? rideName(b.deliverThen) : tripPlace(b); }
  // directions: to the place in the desert, for the business and for the owner's taxi, or to the station
  function tripUrl(b) {
    var p = b.byTaxi ? ridePlace(b.deliverTo) : null, st = stationById(b.deliverStation);
    return p ? dirUrl(p) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(b.byTaxi ? b.deliverTo + ', Liwa, Al Dhafra' : (st ? st.en : b.deliverTo) + ', Etihad Rail');
  }
  function tripWhen(b) {
    if (!b.readyTime) return fmtDate(b.readyFor);
    var d = new Date(b.readyFor + 'T' + b.readyTime);
    var time = isNaN(d) ? b.readyTime : d.toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' }).replace(/\s/g, '\u00a0');
    return fmtDate(b.readyFor) + (lang === 'ar' ? '، ' : ', ') + time;
  }
  function canAskReady(b) { return ['stored', 'preparing', 'ready'].indexOf(b.status) >= 0; }
  // things an owner can ask for with the vehicle. The business sees them in its own language; the price is between them
  var EXTRAS = ['water', 'boards', 'shovel', 'fuel'];
  function extrasOf(b) { return (Array.isArray(b.extras) ? b.extras : []).filter(function (k) { return EXTRAS.indexOf(k) >= 0; }); }
  function extrasLine(b) { var l = extrasOf(b); return l.length ? t('rq.extras', { l: l.map(function (k) { return t('ex.' + k); }).join(lang === 'ar' ? '، ' : ', ') }) : ''; }
  // the vehicle has been on a trip before and is in storage again: that trip can be asked for with one tap
  function hadTrip(b) { return b.status === 'stored' && Array.isArray(b.past) && b.past.length > 0 && !!b.readyFor; }
  function sameWeekday(s) {   // the next day, from tomorrow on, with the same name as this one
    var d = new Date(s + 'T12:00'), n = new Date(todayStr() + 'T12:00');
    do { n.setDate(n.getDate() + 1); } while (!isNaN(d) && n.getDay() !== d.getDay());
    return dayStr(n);
  }
  function screenReady(id, like) {
    var b = db.storage.find(function (x) { return x.id === id && x.userId === db.session; });
    if (!b || !canAskReady(b)) return screenHome(me());
    var change = (b.status === 'preparing' || b.status === 'ready') && !gone(b);    // changing a trip already asked for
    var copy = like === 'again' && hadTrip(b), again = change || copy;              // or the same trip as last time
    var was = !again ? '' : b.deliverStation ? 'train' : b.deliverTo ? 'camp' : 'garage';
    var card = function (name, id, v, on, ic, title, text) {
      return '<label class="option"><input type="radio" name="' + name + '" id="' + id + v + '" value="' + v + '"' + (on ? ' checked' : '') + '>' + picBox(PIC.pic(ic)) +
        '<div><b>' + esc(title) + '</b><small>' + esc(text) + '</small></div></label>';
    };
    var opt = function (v, ic) {
      return card('rdWhere', 'rd-', v, was === v, ic, t('rd.' + v), t('rd.' + v + (v === 'train' && needsRide(b) ? 'D2' : 'D'), { p: String(spotOf('storage', b).name).split(/[,،]/)[0] }));
    };
    var host = userById(b.hostId), hostName = host ? firstName(nameOf(host)) : t('sp.host');
    // from the station to the dunes, for a vehicle that can't be driven there: by taxi, unless they chose to go with the business
    var lift = was === 'train' && !b.byTaxi, st = again && b.deliverStation ? b.deliverStation : bestStation(b, needsRide(b) && !lift), rides = '<div id="goField" role="radiogroup" aria-labelledby="go-l" hidden>' +
      '<label class="field" style="margin-bottom:8px"><span id="go-l" style="margin-bottom:2px">' + esc(t('rd.go')) + '</span><small class="hint" style="margin:0">' + esc(t(needsTrailer(b) ? 'rd.trailer' : 'rd.noCar')) + '</small></label><div class="options" style="margin-bottom:14px">' +
      card('rdGo', 'go-', 'taxi', !lift, 'taxi', t('rd.taxi'), t('rd.taxiD', { n: hostName })) + card('rdGo', 'go-', 'lift', lift, 'lift', t('rd.lift', { n: hostName }), t('rd.liftD', { n: hostName })) +
      '</div></div>';
    // the price already agreed for this trip, or what the business charges now
    var bringNow = change && b.deliverTo ? priceNum(b.bringAed) : bringPrice(host);
    // the sample visitor on two-phones.html has a trip next week filled in, to save typing on stage
    var date = change ? b.readyFor : copy ? sameWeekday(b.readyFor) : PHONE ? addDays(7) : todayStr(), time = again ? b.readyTime || '' : PHONE ? (needsRide(b) ? '16:15' : '15:30') : '';
    var picked = again ? extrasOf(b) : [];
    var extras = '<details class="terms extras"' + (picked.length ? ' open' : '') + '><summary>' + esc(t('rd.extras')) + '</summary><div class="chips">' + EXTRAS.map(function (k) {
      return '<label class="chip-check"><input type="checkbox" id="ex-' + k + '" name="rdExtra" value="' + k + '"' + (picked.indexOf(k) >= 0 ? ' checked' : '') + '><span>' + esc(t('ex.' + k)) + '</span></label>';
    }).join('') + '</div><p class="small muted">' + esc(t('rd.extrasD', { n: hostName })) + '</p></details>';
    return {
      title: t('rd.title'), back: 'home', after: syncReady,
      body: '<div class="item"><div class="item-head">' + thumbOf(b) + '<div class="grow"><b>' + esc(b.nickname || vehLabel(b)) + '</b><span class="meta">' + esc(spotOf('storage', b).name) + '</span></div>' + pill(b.status) + '</div></div>' +
        (copy ? '<div class="notice teal">' + icon('again') + '<span>' + esc(t('rd.againNote')) + '</span></div>' : '<p class="muted">' + esc(t('rd.lead')) + '</p>') +
        '<form data-form="ready" data-id="' + esc(b.id) + '" novalidate>' +
        '<label class="field"><span>' + esc(t('rd.where')) + '</span></label>' +
        '<div class="options" style="margin:-6px 0 16px">' + opt('train', 'train') + opt('camp', 'camp') + opt('garage', 'garage') + '</div>' +
        '<label class="field" id="stationField" hidden><span>' + esc(t('rd.station')) + '</span><select id="rd-station">' +
        CONFIG.STATIONS.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === st ? ' selected' : '') + '>' + esc(stationName(x)) + '</option>'; }).join('') + '</select></label>' +
        '<label class="field" id="campField" hidden><span>' + esc(t('rd.place')) + '</span><input type="text" id="rd-place" maxlength="80" value="' + esc(was === 'camp' ? b.deliverTo : '') + '"></label>' + rides +
        '<label class="field" id="thenField" hidden><span id="rd-then-l"></span><input type="text" id="rd-then" maxlength="80" placeholder="' + esc(t('rd.thenPh')) + '" value="' + esc(again ? rideName((b.byTaxi ? b.deliverTo : b.deliverThen) || '') : PHONE ? rideName(CONFIG.RIDE_PLACES[0].en) : '') + '">' +
        '<small class="hint" id="rd-then-h"></small></label>' +
        '<div class="cols"><label class="field"><span>' + esc(t('rd.when')) + '</span><input type="date" id="rd-date" value="' + esc(date) + '" min="' + todayStr() + '"></label>' +
        '<label class="field"><span id="rd-time-l">' + esc(t('rd.time')) + '</span><input type="time" id="rd-time" value="' + esc(time) + '"></label></div>' +
        '<p class="small muted" id="rd-hint" style="margin:-4px 0 12px"></p>' + extras +
        '<p class="note-line price-line" id="rd-price" data-aed="' + esc(bringNow === null ? '' : bringNow) + '" data-n="' + esc(hostName) + '" style="margin:0 0 14px" hidden>' + icon('tag') + '<b></b></p>' +
        '<button class="btn block" type="submit">' + esc(t('rd.submit')) + '</button><p class="err" id="err" role="alert"></p></form>'
    };
  }
  // show the station, or the box for a place, and say what the time is for
  function syncReady() {
    var el = document.querySelector('input[name=rdWhere]:checked'), v = el ? el.value : '';
    var show = function (id, on) { var f = document.getElementById(id); if (f) f.hidden = !on; };
    if (!document.getElementById('rd-time-l')) return;
    var pr = document.getElementById('rd-price'), a = priceNum(pr.getAttribute('data-aed')), n = pr.getAttribute('data-n');
    var form = pr.closest('form'), own = db.storage.find(function (x) { return x.id === form.getAttribute('data-id'); }) || {}, rides = v === 'train' && needsRide(own), taxi = rides && goesByTaxi();
    show('stationField', v === 'train'); show('campField', v === 'camp'); show('goField', rides); show('thenField', rides);
    // by taxi they meet at a place in the desert, so it is needed; with the business it only says where the ride goes on to
    var st = stationById(document.getElementById('rd-station').value) || {}, fare = !st.taxi ? t('rd.fareNone') : t('rd.fare', { p: rideName(CONFIG.RIDE_PLACES[0].en), h: t(st.taxi.hours === 1 ? 'rd.hour' : 'rd.hours', { n: st.taxi.hours }), a: aed(st.taxi.aed) });
    document.getElementById('rd-then-l').textContent = t(taxi ? 'rd.meet' : 'rd.then');
    document.getElementById('rd-then-h').textContent = taxi ? t('rd.meetHint') : '';
    // the price for bringing it, before the request is sent
    pr.hidden = !v;
    pr.querySelector('b').textContent = v === 'garage' ? t(needsTrailer(own) ? 'rd.priceOwn' : 'rd.priceNone') : a === null ? t('rd.priceCall', { n: n }) : a === 0 ? t('rd.priceFree', { n: n }) : t('rd.price', { n: n, p: aed(a) });
    document.getElementById('rd-time-l').textContent = t(taxi ? 'rd.meetTime' : v === 'train' ? 'rd.trainTime' : 'rd.time');
    document.getElementById('rd-hint').textContent = taxi ? fare + ' ' + t('rd.late') : v === 'train' ? t('rd.trainHint') : '';
  }
  function goesByTaxi() { var g = document.querySelector('input[name=rdGo]:checked'); return !!g && g.value === 'taxi'; }
  // on a small screen, move down to the boxes under the choices, so the price and the button can be seen
  function showRest() {
    var form = document.querySelector('form[data-form=ready]'), btn = form && form.querySelector('button[type=submit]');
    if (!btn || btn.getBoundingClientRect().bottom <= window.innerHeight) return;
    var first = document.getElementById('stationField');
    if (first.hidden) first = form.querySelector('.cols');
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: first.getBoundingClientRect().top + window.scrollY - 76, behavior: still ? 'auto' : 'smooth' });
  }
  function doReady(id) {
    var b = db.storage.find(function (x) { return x.id === id && x.userId === db.session; }), err = document.getElementById('err');
    if (!b || !canAskReady(b)) { go('home'); return; }
    var el = document.querySelector('input[name=rdWhere]:checked'), where = el ? el.value : '';
    var date = document.getElementById('rd-date').value, time = document.getElementById('rd-time').value;
    var place = document.getElementById('rd-place').value.replace(/\s+/g, ' ').trim(), st = stationById(document.getElementById('rd-station').value);
    if (!where) { err.textContent = t('err.where'); return; }
    var rides = where === 'train' && needsRide(b), taxi = rides && goesByTaxi(), then = document.getElementById('rd-then').value.replace(/\s+/g, ' ').trim();
    if (where === 'camp' && !place) { err.textContent = t('err.campName'); focusEl('rd-place'); return; }
    if (taxi && !then) { err.textContent = t('err.meet'); focusEl('rd-then'); return; }
    if (!date) { err.textContent = t('err.date'); focusEl('rd-date'); return; }
    if (where === 'train' && !time) { err.textContent = t(taxi ? 'err.meetTime' : 'err.trainTime'); focusEl('rd-time'); return; }
    if (date < todayStr() || (time && new Date(date + 'T' + time).getTime() < nowMs())) { err.textContent = t('err.timePast'); focusEl('rd-time'); return; }
    b.readyFor = date; b.readyTime = time;
    b.deliverStation = where === 'train' ? st.id : '';
    b.byTaxi = taxi;                 // the train to that station, then a taxi: the business meets them at deliverTo
    b.deliverTo = taxi ? then : where === 'train' ? stationName(st) : where === 'camp' ? place : '';
    b.deliverThen = rides && !taxi ? then : '';
    b.bringAed = where === 'garage' ? null : priceNum(document.getElementById('rd-price').getAttribute('data-aed'));
    b.extras = EXTRAS.filter(function (k) { return document.getElementById('ex-' + k).checked; });
    if (gone(b)) { b.backAt = ''; b.backOk = ''; b.backNote = ''; b.handedAt = ''; }   // a new trip: they will say again when they have it
    b.status = 'preparing';
    save();
    go('done/ready/' + b.id);
  }

  var TYRE_PIC = { deflate: 'tyreDown', inflate: 'tyreUp', both: 'tyreBoth' };
  function screenTyre(likeId) {
    // the same again: the place, the service, the vehicle and the business of an earlier booking
    var like = likeId ? db.tyres.find(function (x) { return x.id === likeId && x.userId === db.session; }) : null, lp = like && pointById(like.point) ? like.point : CONFIG.TYRE_POINTS[0].id;
    if (like && like.hostId) setPick(like.hostId, 'tyre', 'again'); else if (pick && pick.why === 'again') setPick(null);
    var points = CONFIG.TYRE_POINTS.map(function (p) {
      return '<label class="option"><input type="radio" name="point" id="ty-' + p.id + '" value="' + p.id + '"' + (p.id === lp ? ' checked' : '') + '>' + picBox(PIC.pic('pin')) + '<div><b>' + esc(p[lang] || p.en) + '</b>' + dirLink(p) + '</div></label>';
    }).join('') +
      '<label class="option"><input type="radio" name="point" id="ty-other" value="other">' + picBox(PIC.pic('camp')) + '<div><b>' + esc(t('pl.other')) + '</b><small>' + esc(t('ty.otherD')) + '</small></div></label>';
    var services = ['deflate', 'inflate', 'both'].map(function (s, i) {
      var from = fromPrice('tyre', s);
      return '<label class="option"><input type="radio" name="tyreSvc" id="tys-' + s + '" value="' + s + '"' + ((like ? s === like.service : i === 0) ? ' checked' : '') + '>' + picBox(PIC.pic(TYRE_PIC[s])) + '<div><b>' + esc(t('ty.' + s)) + '</b>' + (from ? '<small>' + esc(from) + '</small>' : '') + '</div></label>';
    }).join('');
    return {
      title: t('ty.title'), back: 'home', after: refreshPrices,
      body: '<p class="muted">' + esc(t('ty.lead')) + '</p><form data-form="tyre" novalidate>' +
        '<label class="field"><span>' + esc(t('ty.point')) + '</span></label><div class="options" style="margin:-6px 0 6px">' + points + '</div>' +
        visitorPlaceBox('ty', 'ty.otherHint') +
        '<p class="small muted" style="margin:0 0 16px">' + esc(t('ty.sample')) + '</p>' +
        '<label class="field"><span>' + esc(t('ty.service')) + '</span></label><div class="options" style="margin:-6px 0 16px">' + services + '</div>' +
        vehicleField('ty-vehicle', 'ty.vehicle', like && like.vehicle !== 'other' && CONFIG.VEHICLES.indexOf(like.vehicle) >= 0 ? like.vehicle : '4x4') +
        '<label class="field"><span>' + esc(t('ty.when')) + '</span><input type="datetime-local" id="ty-when" value="' + nowLocal() + '"></label>' +
        '<div class="notice amber">' + icon('info') + '<span>' + esc(t('ty.safety')) + '</span></div>' +
        priceBox('tyre') + voucherField() +
        '<p class="small muted">' + esc(t('pay.direct')) + '</p>' +
        '<button class="btn block" type="submit">' + esc(t('ty.submit')) + '</button><p class="err" id="err" role="alert"></p></form>'
    };
  }
  function readTyre() {
    var veh = readVehicle('ty-vehicle'), when = document.getElementById('ty-when').value;
    if (veh.error) return veh;
    if (!when) return { error: 'err.date', focus: 'ty-when' };
    if (new Date(when).getTime() < nowMs() - 12 * 3600e3) return { error: 'err.timePast', focus: 'ty-when' };
    var service = document.querySelector('input[name=tyreSvc]:checked').value, point = document.querySelector('input[name=point]:checked').value;
    var place = point === 'other' ? readVisitorPlace('ty') : {};
    if (place.error) return place;
    return withHost('tyre', service, Object.assign({ point: point, service: service, when: when, status: 'booked' }, place, veh));
  }

  function screenRescue() {
    var locText = rescueLoc ? locDone(rescueLoc) : '';
    return {
      title: t('rs.title'), back: 'home',
      body: '<div class="notice red">' + icon('alert') + '<span><b>' + esc(t('rs.emergency')) + '</b></span></div>' +
        '<form data-form="rescue" novalidate>' +
        '<label class="field"><span>' + esc(t('rs.loc')) + '</span></label>' +
        '<button class="btn ghost block" type="button" data-act="locate">' + icon('pin') + esc(t('rs.useLoc')) + '</button>' +
        '<p class="small" id="locStatus" role="status" style="margin:8px 0;color:var(--go);font-weight:600">' + esc(locText) + '</p>' +
        '<label class="field" id="rs-near-f"' + (rescueLoc ? ' hidden' : '') + '><span>' + esc(t('rs.near')) + '</span><select id="rs-near"><option value="">' + esc(t('rs.nearPick')) + '</option>' +
        nearPlaces().map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === rescueNear ? ' selected' : '') + '>' + esc(p[lang] || p.en) + '</option>'; }).join('') + '</select>' +
        '<small class="hint">' + esc(t('rs.nearHint')) + '</small></label>' +
        '<label class="field"><span>' + esc(t('rs.kind')) + '</span></label><div class="options" style="margin:-6px 0 16px">' +
        ['pull', 'tow'].map(function (k, i) {
          var from = fromPrice('rescue', k);
          return '<label class="option"><input type="radio" name="rsKind" id="rsk-' + k + '" value="' + k + '"' + (i === 0 ? ' checked' : '') + '>' + picBox(PIC.pic(k)) +
            '<div><b>' + esc(t('rs.' + k)) + '</b><small>' + esc(t('rs.' + k + 'D')) + (from ? ' · ' + esc(from) : '') + '</small></div></label>';
        }).join('') + '</div>' +
        '<label class="field"><span>' + esc(t('rs.landmark')) + '</span><input type="text" id="rs-landmark" maxlength="80" placeholder="' + esc(t('rs.landmarkPh')) + '"></label>' +
        vehicleField('rs-vehicle', 'rs.vehicle', '4x4') +
        '<label class="field"><span>' + esc(t('rs.people')) + '</span><input type="number" id="rs-people" min="1" max="20" value="2" inputmode="numeric"></label>' +
        '<label class="field"><span>' + esc(t('rs.notes')) + '</span><textarea id="rs-notes" rows="3" maxlength="300"></textarea></label>' +
        '<div class="notice amber">' + icon('sun') + '<span>' + esc(t('rs.stay')) + '</span></div>' +
        priceBox('rescue') +
        '<p class="small muted">' + esc(t('pay.direct')) + '</p>' +
        '<button class="btn block red" type="submit">' + esc(t('rs.submit')) + '</button><p class="err" id="err" role="alert"></p></form>'
    };
  }
  function locate() {
    var say = function (color, text) { var s = document.getElementById('locStatus'); if (s) { s.style.color = color; s.textContent = text; } };
    var box = function () { return document.getElementById('rs-near-f'); };
    say('var(--muted)', t('rs.locWait'));
    findMe(function (g) {
      rescueLoc = g; rescueNear = '';
      var er = document.getElementById('err'); if (er) er.textContent = '';
      say('var(--green)', locDone(g)); if (box()) box().hidden = true;
      refreshPrices();   // distances from the helpers to you
    }, function (why) {   // no position: the list of places works everywhere
      say('var(--ink)', t('loc.' + why) + ' ' + t('rs.locTail'));
      if (box()) { box().hidden = false; box().classList.add('look'); box().scrollIntoView({ block: 'center' }); }
    });
  }
  function readRescue() {
    var landmark = document.getElementById('rs-landmark').value.trim();
    if (!rescueLoc && !rescueNear && !landmark) return { error: 'err.loc', focus: 'rs-near' };
    var veh = readVehicle('rs-vehicle'), kindEl = document.querySelector('input[name=rsKind]:checked'), rk = kindEl ? kindEl.value : 'pull';
    if (veh.error) return veh;
    return withHost('rescue', rk, Object.assign({ lat: rescueLoc ? rescueLoc.lat : null, lon: rescueLoc ? rescueLoc.lon : null, landmark: landmark, kind: rk,
      people: Math.max(1, parseInt(document.getElementById('rs-people').value, 10) || 1),
      notes: document.getElementById('rs-notes').value.trim(), status: 'open' }, veh, !rescueLoc && rescueNear ? { near: rescueNear } : {}));
  }
  // where a stuck vehicle is: its exact position, or the place its driver said is nearest
  function rescueSpot(x) {
    if (hasCoords(x)) return { lat: Number(x.lat), lon: Number(x.lon), near: '' };
    var p = nearPlace(x.near);
    return p ? { lat: p.lat, lon: p.lon, near: t('rs.nearTo', { p: String(p[lang] || p.en).split(/[,،]/)[0] }) } : null;
  }

  // ---------------- request sent ----------------
  function summaryText(kind, x, user) {
    var lines = [t('msg.header')];
    if (kind === 'storage' || kind === 'ready') {
      lines.push(t('msg.type') + ': ' + (kind === 'ready' ? t('rd.title') : t('svc.storage.t')));
      lines.push(t('st.vehicle') + ': ' + vehLabel(x) + (x.nickname ? ' (' + x.nickname + ')' : ''));
      var ssp = spotOf('storage', x);
      lines.push(t('st.loc') + ': ' + ssp.name);
      if (x.location === 'other' && ssp.lat !== null) lines.push(t('msg.location') + ': ' + mapsLink(ssp.lat, ssp.lon));
      if (kind === 'storage') { lines.push(t('msg.plan') + ': ' + bookingPlan(x)); lines.push(t('st.start') + ': ' + fmtDate(x.start)); }
      else { lines.push(t('msg.when') + ': ' + tripWhen(x)); lines.push(tripLine(x)); if (x.byTaxi) lines.push(taxiLine(x, 'M')); if (x.deliverTo) lines.push(bringLine(x)); if (extrasOf(x).length) lines.push(extrasLine(x)); }
    } else if (kind === 'tyre') {
      lines.push(t('msg.type') + ': ' + t('svc.tyre.t') + ' (' + t('ty.' + x.service) + ')');
      var tsp = spotOf('tyres', x);
      lines.push(t('msg.point') + ': ' + tsp.name);
      if (tsp.lat !== null) lines.push(t('msg.location') + ': ' + dirUrl(tsp));
      lines.push(t('ty.vehicle') + ': ' + vehLabel(x));
      lines.push(t('msg.when') + ': ' + fmtDateTime(x.when));
    } else if (kind === 'rescue') {
      lines.push(t('msg.type') + ': ' + t('svc.rescue.t'));
      if (hasCoords(x)) lines.push(t('msg.location') + ': ' + mapsLink(x.lat, x.lon));
      else if (rescueSpot(x)) lines.push(t('msg.location') + ': ' + rescueSpot(x).near);
      if (x.landmark) lines.push(t('rs.landmark').replace(/ \(.*\)$/, '') + ': ' + x.landmark);
      if (x.kind) lines.push(t('rs.kind') + ': ' + t('rs.' + x.kind));
      lines.push(t('rs.vehicle') + ': ' + vehLabel(x) + ' · ' + t('people', { n: x.people }));
      if (x.notes) lines.push(t('msg.details') + ': ' + x.notes);
    }
    if (kind !== 'ready') {
      var to = userById(x.toHostId);
      lines.push(to ? t('pv.business', { n: nameOf(to) }) : t(kind === 'rescue' ? 'pv.toAllHelpers' : 'pv.toAll'));
      if (Number(x.voucherAed) > 0) lines.push(t('pt.voucher', { a: aed(Number(x.voucherAed)) }));
      if (x.askHostId && userById(x.askHostId)) lines.push(t('sp.askedLine', { n: firstName(nameOf(userById(x.askHostId))) }));
      lines.push(priceLine(x));
    }
    lines.push(t('pay.direct'));
    lines.push(t('msg.name') + ': ' + nameOf(user));
    lines.push(t('msg.phone') + ': ' + showPhone(user.phone));
    return lines.join('\n');
  }
  function screenDone(kind, id) {
    var list = kind === 'tyre' ? db.tyres : kind === 'rescue' ? db.rescues : db.storage;
    var x = list.find(function (r) { return r.id === id; });
    if (!x) return screenHome(me());
    var text = summaryText(kind, x, me()), wait = unsent(x), head = t(wait > 1 ? 'ok.notSent' : wait ? 'ok.sending' : 'ok.title');
    var wa = CONFIG.TEAM_WHATSAPP.replace(/\D/g, ''), host = waitingOn(kind, x), hostWa = waToHost(kind, x);
    var hostSms = kind === 'rescue' && host ? smsUrl(host.phone, text) : '';   // a text message often gets through when the internet doesn't
    return {
      title: head, back: 'home', open: kind === 'storage' || kind === 'ready',
      body: '<div class="done-screen">' + (kind === 'storage' || kind === 'ready' ? '<div class="hero low">' + sceneOf(x, 160) + '</div>' : '') + '<div class="tick' + (wait ? ' wait' : '') + '">' + icon(wait ? 'clock' : 'check') + '</div><h2>' + esc(head) + '</h2><p class="muted" role="status">' + esc(t(wait > 1 ? 'ok.noNet' : wait ? 'ok.wait' : 'ok.saved')) + '</p></div>' +
        (wait > 1 && kind === 'rescue' ? callNow(x, text) : '') + '<div class="summary">' + esc(text) + '</div>' +
        (hostWa ? '<a class="btn block green" target="_blank" rel="noopener" href="' + esc(hostWa) + '">' + icon('send') + esc(t('ok.waHost', { n: nameOf(host) })) + '</a>' +
          '<p class="small muted" style="text-align:center;margin:8px 0 14px">' + esc(t('ok.waHostHint')) + '</p>' : '') +
        (wa ? '<a class="btn block green" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent(text) + '">' + esc(t('ok.wa')) + '</a><p class="small muted" style="text-align:center;margin-top:8px">' + esc(t('ok.waHint')) + '</p>'
          : (CLOUD_ON || PHONE ? '' : '<div class="notice teal">' + icon('info') + '<span>' + esc(t('ok.live')) + '</span></div>')) +
        (hostSms ? '<a class="btn ghost block" href="' + esc(hostSms) + '">' + icon('send') + esc(t('sms.btn')) + '</a><p class="small muted" style="text-align:center;margin:8px 0 14px">' + esc(t('sms.hint')) + '</p>' : '') +
        '<div class="btn-row"><a class="btn ghost" style="flex:1" href="#/requests">' + esc(t('ok.view')) + '</a><a class="btn ghost" style="flex:1" href="#/home">' + esc(t('ok.back')) + '</a></div>'
    };
  }

  // ---------------- request cards (shared by visitor and host) ----------------
  function photosOf(id) { return db.photos.filter(function (p) { return p.bookingId === id; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }); }
  function photoStrip(id, emptyText) {
    var ph = photosOf(id);
    if (!ph.length) return emptyText ? '<p class="small muted" style="margin:8px 0 0">' + esc(emptyText) + '</p>' : '';
    ph = ph.filter(function (p) { return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(String(p.src)); });
    if (!ph.length) return emptyText ? '<p class="small muted" style="margin:8px 0 0">' + esc(emptyText) + '</p>' : '';
    return '<div class="photos">' + ph.map(function (p) { return '<figure><img src="' + esc(p.src) + '" alt=""><figcaption>' + esc(fmtDate(p.date)) + '</figcaption></figure>'; }).join('') + '</div>';
  }
  // the demo's sample numbers aren't real, so the demo never offers to call or message them
  function callBtn(phone) { return phone && !noCall(phone) ? '<a class="btn ghost sm" href="tel:' + esc(phone) + '">' + icon('phone') + esc(t('act.call')) + '</a>' : ''; }
  // A WhatsApp message to a business reaches them even when the app is closed.
  // Phones are saved as +9715..., and wa.me wants the digits only.
  function waUrl(phone, text) {
    if (noCall(phone)) return '';
    var d = String(phone || '').replace(/\D/g, '');
    if (/^05\d{8}$/.test(d)) d = '971' + d.slice(1);
    return d ? 'https://wa.me/' + d + '?text=' + encodeURIComponent(text) : '';
  }
  // the business a request is waiting on: the one the visitor chose, or for "get it ready" the host who stores it
  function waitingOn(kind, x) {
    var id = kind === 'ready' ? x.hostId : x.toHostId;
    var u = id ? userById(id) : null;
    return u && u.role === 'host' && u.phone ? u : null;
  }
  // the request as a WhatsApp message to that business, with a link to open the app and answer it
  function waToHost(kind, x) {
    var host = waitingOn(kind, x), owner = userById(x.userId) || me();
    if (!host || !owner) return '';
    return waUrl(host.phone, summaryText(kind, x, owner) + '\n' + t('msg.openApp') + ': ' + location.href.split('#')[0]);
  }
  // still waiting for the chosen business to answer?
  function awaiting(kind, x) {
    return kind === 'storage' ? x.status === 'requested' : kind === 'tyre' ? x.status === 'booked' && !x.hostId : x.status === 'open';
  }
  function waBtn(kind, x) {
    var url = awaiting(kind, x) ? waToHost(kind, x) : '';
    return url ? '<a class="btn ghost sm" target="_blank" rel="noopener" href="' + esc(url) + '">' + icon('send') + esc(t('act.wa')) + '</a>' : '';
  }

  // ---------------- the condition record ----------------
  // When a vehicle arrives, the business writes its condition with a few taps, and the owner agrees or adds
  // what is missing. When they get it back, the owner says so, or reports a problem. The answers are saved as
  // choices, not text, so each side reads them in their own language.
  var COND = { marks: ['none', 'some'], fuel: ['full', 'half', 'low'], keys: ['1', '2'] };
  function condRows(c) {
    var out = [], one = function (k) { return COND[k].indexOf(String(c[k])) >= 0 ? String(c[k]) : ''; };
    if (one('marks')) out.push(t('co.l.' + one('marks')));
    if (one('fuel')) out.push(t('co.l.fuel', { v: t('co.fuel.' + one('fuel')) }));
    if (one('keys')) out.push(t('co.l.keys', { n: one('keys') }));
    return out;
  }
  function condTiles(c) {
    var words = condRows(c);
    return '<ul class="checks">' + ['marks', 'fuel', 'keys'].filter(function (k) { return COND[k].indexOf(String(c[k])) >= 0; }).map(function (k, i) { return '<li>' + PIC.check(k, String(c[k])) + esc(words[i]) + '</li>'; }).join('') + '</ul>';
  }
  function justNow(iso) { var ms = nowMs() - Date.parse(iso); return ms >= 0 && ms < 1500; }
  function checkinForm(b) {
    var d = checkin[b.id], id = esc(b.id);
    return '<div class="cond record"><p class="c-head"><b>' + esc(t('co.title')) + '</b></p><p class="small muted">' + esc(t('co.lead')) + '</p>' +
      Object.keys(COND).map(function (k) {
        return '<div class="c-row"><span>' + esc(t('co.' + k)) + '</span><div class="seg" role="group" aria-label="' + esc(t('co.' + k)) + '">' + COND[k].map(function (v) {
          return '<button type="button" class="' + (d[k] === v ? 'on' : '') + '" aria-pressed="' + (d[k] === v) + '" data-act="co-set" data-id="' + id + '" data-k="' + k + '" data-v="' + v + '">' + esc(t('co.' + k + '.' + v)) + '</button>';
        }).join('') + '</div></div>';
      }).join('') +
      '<textarea id="co-' + id + '" data-co="' + id + '" rows="2" maxlength="200" placeholder="' + esc(t('co.notePh')) + '" aria-label="' + esc(t('co.notePh')) + '">' + esc(d.note || '') + '</textarea>' +
      '<p class="err" id="co-err-' + id + '" role="alert"></p>' +
      '<div class="btn-row" style="margin-top:4px"><button class="btn sm" type="button" data-act="co-save" data-id="' + id + '">' + esc(t('co.save')) + '</button>' +
      '<button class="btn ghost sm" type="button" data-act="co-cancel" data-id="' + id + '">' + esc(t('common.cancel')) + '</button></div>' +
      '<p class="small muted" style="margin:8px 0 0">' + esc(t('co.photos')) + '</p></div>';
  }
  // a box where the owner writes what is missing (co) or what is wrong (bk)
  function answerBox(b) {
    var a = answer[b.id], id = esc(b.id);
    return '<textarea id="an-' + id + '" data-an="' + id + '" rows="2" maxlength="300" placeholder="' + esc(t(a.kind + '.ph')) + '" aria-label="' + esc(t(a.kind + '.ph')) + '">' + esc(a.text || '') + '</textarea>' +
      '<p class="err" id="an-err-' + id + '" role="alert"></p><div class="btn-row" style="margin-top:4px"><button class="btn sm" type="button" data-act="an-send" data-id="' + id + '">' + esc(t('co.send')) + '</button>' +
      '<button class="btn ghost sm" type="button" data-act="an-cancel" data-id="' + id + '">' + esc(t('common.cancel')) + '</button></div>';
  }
  function askRow(b, kind, no) {   // a question to the owner with two answers
    var id = esc(b.id);
    return '<p class="c-ask"><b>' + esc(t(kind === 'bk' && b.handedAt ? 'bk.askDone' : kind + '.ask')) + '</b></p>' + (answer[b.id] && answer[b.id].kind === kind ? answerBox(b)
      : '<div class="btn-row" style="margin-top:6px"><button class="btn teal sm" type="button" data-act="an-yes" data-k="' + kind + '" data-id="' + id + '">' + icon('check') + esc(t(kind + '.yes')) + '</button>' +
        '<button class="btn ghost sm" type="button" data-act="an-no" data-k="' + kind + '" data-id="' + id + '">' + esc(t(no)) + '</button></div>');
  }
  function said(cls, ic, text, note) {
    return '<p class="small note-line ' + cls + '">' + icon(ic) + '<span>' + esc(text) + (note ? '<br><q>' + esc(note) + '</q>' : '') + '</span></p>';
  }
  function conditionBox(b, hostView) {
    if (!b.conditionAt || !b.condition || typeof b.condition !== 'object') return '';
    var owner = userById(b.userId), n = owner ? firstName(nameOf(owner)) : t('live.owner'), side = hostView ? 'H' : 'V', c = b.condition;
    var past = Array.isArray(b.past) ? b.past : [];
    var out = '<div class="cond record"><p class="c-head"><b>' + esc(t('co.record')) + '</b><span>' + esc(fmtDateTime(b.conditionAt)) + '</span></p>' + condTiles(c) +
      (c.note ? '<p class="small" style="margin-top:8px"><q>' + esc(String(c.note).slice(0, 200)) + '</q></p>' : '');
    if (b.conditionOk === 'yes') out += said('ok stamp' + (justNow(b.conditionOkAt) ? ' fresh' : ''), 'check', t('co.agreed' + side, { n: n, d: fmtDateTime(b.conditionOkAt) }));
    else if (b.conditionOk === 'note') out += said('', 'info', t('co.added' + side, { n: n, d: fmtDateTime(b.conditionOkAt) }), b.conditionNote);
    else out += hostView ? '<p class="small muted" style="margin:8px 0 0">' + esc(t('co.waitH', { n: n })) + '</p>' : askRow(b, 'co', 'co.no');
    if (past.length) {
      out += '<details class="reviews"><summary>' + esc(t('co.past', { n: past.length })) + '</summary><ul>' + past.slice().reverse().map(function (p) {
        return '<li class="review small">' + esc(fmtDateTime(p.conditionAt) + ': ' + condRows(p.condition || {}).join(' · ')) +
          (p.condition && p.condition.note ? ' <q>' + esc(p.condition.note) + '</q>' : '') + (p.conditionNote ? ' <q>' + esc(p.conditionNote) + '</q>' : '') + (p.backNote ? ' <q>' + esc(p.backNote) + '</q>' : '') + '</li>';
      }).join('') + '</ul></details>';
    }
    return out + '</div>';
  }
  // after "Mark ready": the business hands the vehicle over and marks the job done. The owner says it is all fine, or
  // reports a problem. Either of them can be first, and once one has done it the job is finished.
  function handBack(b, hostView) {
    var owner = userById(b.userId), host = userById(b.hostId), n = owner ? firstName(nameOf(owner)) : t('live.owner'), side = hostView ? 'H' : 'V';
    if (b.status !== 'ready') return '';
    var given = !b.handedAt ? '' : said('ok', 'check', t('hd.done' + side, { n: hostView ? n : host ? firstName(nameOf(host)) : t('sp.host'), d: fmtDateTime(b.handedAt) }));
    var small = function (key) { return '<p class="small muted" style="margin:6px 0 0">' + esc(t(key, { n: n, p: rideEnd(b) })) + '</p>'; };
    var next = !hostView ? '' : small(b.deliverTo ? 'hd.nextBring' : 'hd.next');
    if (!b.backAt) return !hostView ? '<div class="cond">' + given + askRow(b, 'bk', 'bk.no') + '</div>' : given ? given + next : '';
    if (b.backOk === 'yes') return said('ok', 'check', t('bk.ok' + side, { n: n, d: fmtDateTime(b.backAt) })) + next;
    return said('declined', 'alert', t('bk.bad' + side, { n: n, d: fmtDateTime(b.backAt) }), b.backNote) + '<p class="small muted" style="margin:4px 0 0">' + esc(t('bk.help')) + '</p>';
  }

  // ---------------- "Back by": the garage knows when to expect you ----------------
  // There is often no signal in the dunes. So before driving in, the owner tells the business that handed over the
  // vehicle where they are going and when they will be back. From then on the business's phone watches the time: if
  // the owner isn't back, it turns red and says what to do. Each outing is a record of its own, and in shared mode only
  // the two people in it can read it (firebase/firestore.rules). It is a reminder, not a rescue service, and says so.
  var outDraft = {};                        // booking id -> { to, day, time } while the owner fills it in
  var sending = {};                         // outing id -> true until the database has it (shared mode)
  var lateTold = {}, clockTimer = null;     // the late outings this phone has spoken up about, and its next wake-up
  function outingOf(x) {                    // the newest outing with this vehicle or tyre booking
    return db.outings.filter(function (o) { return o.bookingId === x.id; }).sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); }).pop() || null;
  }
  function bookingOf(o) { return find(db[o.kind] || [], o.bookingId) || null; }
  function isOut(o) { return !!o && !o.back; }
  function isLate(o) { return isOut(o) && nowMs() >= Date.parse(o.by); }
  function outName(id) { var u = userById(id); return u ? firstName(nameOf(u)) : t('live.owner'); }
  // "17:30" today, "27 Dec, 10:00" on any other day
  function whenText(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var time = d.toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' }).replace(/\s/g, '\u00a0');
    return dayStr(d) === todayStr() ? time : d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' }) + (lang === 'ar' ? '، ' : ', ') + time;
  }
  // the owner has the vehicle: handed over after storage, or at a tyre point today
  function canGoOut(kind, x) {
    if (!x.hostId || cloudState.noOutings) return false;
    return kind === 'storage' ? x.status === 'ready' && !!x.backAt && x.backOk === 'yes'
      : (x.status === 'booked' || x.status === 'done') && String(x.when).slice(0, 10) === todayStr();
  }
  function outStart(kind, x) {              // what the boxes start with: the riding place of this trip, and about two hours
    var d = new Date(Math.floor((nowMs() + 2 * 3600e3) / 18e5) * 18e5);
    var to = kind !== 'storage' ? '' : x.byTaxi ? x.deliverTo : x.deliverThen, time = pad(d.getHours()) + ':' + pad(d.getMinutes());
    return { to: rideName(to || (PHONE ? CONFIG.RIDE_PLACES[0].en : '')), day: dayStr(d), time: PHONE && kind === 'storage' && time === '18:00' ? '17:30' : time };   // the sample trip: back before sunset
  }
  function sunsetText(day) {                // that day's sunset in Liwa, to the nearest five minutes
    var h = Math.round(PIC.sun(Date.parse(day + 'T12:00:00+04:00')).set * 12) / 12, d = new Date(day + 'T00:00');
    d.setMinutes(Math.round(h * 60));
    return d.toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' }).replace(/\s/g, '\u00a0');
  }
  function outForm(kind, x) {
    var id = esc(x.id), n = outName(x.hostId), d = Object.assign(outStart(kind, x), outDraft[x.id] || {}), days = '';
    for (var i = 0; i < 7; i++) {
      var day = addDays(i);
      days += '<option value="' + day + '"' + (day === d.day ? ' selected' : '') + '>' + esc(i === 0 ? t('out.today') : i === 1 ? t('out.tomorrow')
        : new Date(day + 'T12:00').toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' })) + '</option>';
    }
    return '<div class="cond out"><p class="c-head">' + icon('dune') + '<b>' + esc(t('out.t')) + '</b></p><p class="small">' + esc(t(kind === 'storage' && x.deliverTo ? 'out.dBring' : 'out.d', { n: n })) + '</p>' +
      '<label class="field"><span>' + esc(t('out.to')) + '</span><input type="text" id="out-to-' + id + '" data-out="' + id + '" data-k="to" maxlength="80" placeholder="' + esc(t('out.toPh')) + '" value="' + esc(d.to) + '"></label>' +
      '<div class="cols"><label class="field"><span>' + esc(t('out.by')) + '</span><select id="out-day-' + id + '" data-out="' + id + '" data-k="day">' + days + '</select></label>' +
      '<label class="field"><span>' + esc(t('out.time')) + '</span><input type="time" id="out-time-' + id + '" data-out="' + id + '" data-k="time" value="' + esc(d.time) + '"></label></div>' +
      '<p class="small" id="out-sun-' + id + '" style="margin:-2px 0 10px">' + esc(t('out.sunset', { t: sunsetText(d.day) })) + '</p>' +
      '<button class="btn teal block" type="button" data-act="out-save" data-id="' + id + '">' + esc(t('out.send', { n: n })) + '</button>' +
      '<p class="err" id="out-err-' + id + '" role="alert"></p><p class="small muted">' + esc(t('out.not')) + '</p></div>';
  }
  // on a small screen, move the page so the whole question and its button can be seen
  function showOut() {
    var btn = app.querySelector('[data-act=out-save]'), nav = app.querySelector('.tabs');
    if (btn && btn.getBoundingClientRect().bottom > window.innerHeight - (nav ? nav.offsetHeight : 0) - 8) window.scrollTo(0, btn.closest('.out').getBoundingClientRect().top + window.scrollY - 70);
  }
  // "My requests" with a question waiting under the picture: move the page so its answers can be seen
  function showAsk() {
    var at = route()[0] || 'home', nav = app.querySelector('.tabs');
    var btn = at === 'requests' ? app.querySelector('.cond.late [data-act=out-back]') || app.querySelector('[data-act=an-yes]')
      : PHONE && at === 'home' ? app.querySelector('.item:not(.late) [data-act=hand-over], .item [data-act=mark-ready]') : null;   // on the two-phones page: the garage's next button
    if (!btn) return;
    var below = btn.closest('.btn-row').getBoundingClientRect().bottom + 14 - (window.innerHeight - (nav ? nav.offsetHeight : 0));
    if (below > 0) window.scrollBy(0, below);
  }
  // under the owner's own vehicle: ask before the dunes, show the plan while they are out, and say it was closed after
  function goingOut(kind, x) {
    var o = outingOf(x), id = esc(x.id);
    if (isOut(o)) return (route()[0] || 'home') === 'home' ? '' : outMine(o);   // the home screen shows it at the top
    if (!canGoOut(kind, x)) return '';
    var now2 = kind === 'storage' ? dayStr(new Date(x.backAt)) === todayStr() : x.status === 'done';   // just handed over: ask straight away
    var was = !o ? '' : sending[o.id] ? sendingLine(o.hostId) : said('ok', 'check', t('out.wasBack', { t: whenText(o.back), n: outName(o.hostId) }));
    if (outDraft[x.id] || (now2 && !o)) return was + outForm(kind, x);
    return was + '<button class="btn ghost block out-open" type="button" data-act="out-open" data-id="' + id + '">' + icon('dune') + '<span>' + esc(t(o ? 'out.again' : 'out.open', { n: outName(x.hostId) })) + '</span></button>';
  }
  function sendingLine(id) { return '<p class="small note-line">' + icon('clock') + '<span>' + esc(t('out.sending', { n: outName(id) })) + '</span></p>'; }
  // the owner's side of an outing
  function outMine(o) {
    var id = esc(o.id), n = outName(o.hostId), late = isLate(o), v = { n: n, p: rideName(o.to), t: whenText(o.by) };
    var btn = function (cls, act, key, ic) { return '<button class="btn ' + cls + ' sm" type="button" data-act="' + act + '" data-id="' + id + '">' + (ic ? icon(ic) : '') + esc(t(key, v)) + '</button>'; };
    var line = sending[o.id] ? sendingLine(o.hostId)
      : late ? '<p class="small">' + esc(t('out.lateVd', v)) + '</p>'
      : o.seen ? said('ok', 'check', t('out.seen', v))
      : '<p class="small note-line">' + icon('send') + '<span>' + esc(t(DEMO ? 'out.sentD' : 'out.sent', v)) + '</span></p>';
    var host = userById(o.hostId), wa = host && !o.seen && !late ? waUrl(host.phone, outText(o)) : '';
    return '<div class="cond out' + (late ? ' late' : '') + '"><p class="c-head">' + icon(late ? 'alert' : 'dune') + '<b>' + esc(late ? t('out.lateV', v) : t('out.head', v)) + '</b></p>' + line + sunOf(o) +
      '<div class="btn-row">' + btn('teal', 'out-back', 'out.back', 'check') + btn('ghost', 'out-more', 'out.more', '') +
      (late ? '<a class="btn red sm" href="#/rescue">' + esc(t('out.help')) + '</a>' : '') +
      (wa ? '<a class="btn ghost sm" target="_blank" rel="noopener" href="' + esc(wa) + '">' + icon('send') + esc(t('act.wa')) + '</a>' : '') +
      (DEMO || late ? '' : '<a class="btn ghost sm" target="_blank" rel="noopener" href="' + esc('https://wa.me/?text=' + encodeURIComponent(outText(o))) + '">' + icon('user') + esc(t('out.friend')) + '</a>') + '</div></div>';
  }
  // the plan as a message, for the business's WhatsApp or a friend
  function outText(o) {
    var x = bookingOf(o);
    return t('out.msg', { p: rideName(o.to), v: x ? x.nickname || vehLabel(x) : '', t: fmtDateTime(o.by) });
  }
  // the business's side: who is out, until when, and what to do if they are late
  function outRow(o) {
    var x = bookingOf(o), owner = userById(o.userId), n = outName(o.userId), id = esc(o.id), late = isLate(o);
    var v = { n: n, p: rideName(o.to), t: whenText(o.by), s: whenText(o.at) }, veh = x ? x.nickname || vehLabel(x) : '';
    var btn = function (cls, act, key, ic) { return '<button class="btn ' + cls + ' sm" type="button" data-act="' + act + '" data-id="' + id + '">' + (ic ? icon(ic) : '') + esc(t(key, v)) + '</button>'; };
    // the demo's people aren't real, so its buttons say what they would do instead of calling
    var tel = function (cls, num, key) {
      return DEMO ? btn(cls, 'demo-call', key, 'phone') : num ? '<a class="btn ' + cls + ' sm" href="tel:' + esc(num) + '">' + icon('phone') + esc(t(key, v)) + '</a>' : '';
    };
    return '<div class="item out-item' + (late ? ' late' : '') + '"><div class="item-head">' + (x ? thumbOf(x) : picBox(PIC.pic('pin'))) +
      '<div class="grow"><b>' + esc(late ? t('out.lateH', v) : t('out.outH', v)) + '</b><span class="meta">' + esc((veh ? veh + ' · ' : '') + t('out.head', v)) + '</span></div>' +
      '<span class="pill ' + (late ? 'declined' : 'onway') + '">' + esc(t(late ? 'out.pillLate' : 'out.pill')) + '</span></div>' +
      (late ? '<ol class="out-steps"><li>' + esc(t('out.step1', v)) + '</li><li>' + esc(t('out.step2')) + '</li><li>' + esc(t('out.step3', v)) + '</li></ol>'
        : sunOf(o) + (x && x.deliverTo ? '<p class="small note-line">' + icon('truck') + '<span>' + esc(t('out.collect', v)) + '</span></p>' : '') + (sending[o.id] ? sendingLine(o.userId) : o.seen ? said('ok', 'check', t('out.gotDone', v)) : '')) +
      '<div class="btn-row">' + (late ? tel('red', owner && owner.phone, 'out.call') + tel('ghost', '999', 'out.call999')
        : (o.seen ? '' : btn('teal', 'out-seen', 'out.got', 'check')) + tel('ghost', owner && owner.phone, 'act.call') + (PHONE ? '' : btn('ghost', 'out-cal', 'cal.add', 'bell'))) +
      btn('ghost', 'out-closed', 'out.isBack', '') + '</div></div>';
  }
  // everyone this person is waiting for, or their own outing; the late ones first
  function outingsFor(user) {
    return db.outings.filter(function (o) { return isOut(o) && (user.role === 'host' ? o.hostId : o.userId) === user.id; })
      .sort(function (a, b) { return String(a.by).localeCompare(String(b.by)); });
  }
  // save an outing. In shared mode, "sent" shows only once the database has it: this has to be true
  function saveOuting(o, fresh, then) {
    calm();
    if (!CLOUD_ON) { save(); render(); if (then) then(); return; }
    sending[o.id] = true;
    render();
    if (cloud) cloud.write('outings', o).then(function (ok) {
      delete sending[o.id];
      if (ok && then) then();
      if (!ok) { if (fresh) db.outings = db.outings.filter(function (y) { return y.id !== o.id; }); if (fresh) toast(t('out.fail', { n: outName(o.hostId) }), 8000, '', 'urgent'); else toast(t('err.late'), 6000); }
      refresh();
    });
  }
  // The next moment this phone has to speak up by itself: someone is late, or nobody answered a call for help.
  var NO_ANSWER = 5 * 60e3;
  function watchClock() {
    clearTimeout(clockTimer);
    var user = me(), next = Infinity, notes = [];
    if (!user) return;
    outingsFor(user).forEach(function (o) {
      var by = Date.parse(o.by), key = o.id + o.by;
      if (nowMs() < by) { next = Math.min(next, by); return; }
      if (lateTold[key]) return;
      lateTold[key] = true;
      notes.push(user.role === 'host' ? t('live.outLate', { n: outName(o.userId), t: whenText(o.by) }) : t('out.lateV', { t: whenText(o.by) }));
    });
    db.rescues.forEach(function (x) {
      var at = Date.parse(x.created) + NO_ANSWER;
      if (x.userId === user.id && x.status === 'open' && nowMs() < at) next = Math.min(next, at);
    });
    if (next < Infinity) clockTimer = setTimeout(function () { refresh(); watchClock(); }, Math.min(next - nowMs() + 400, 2e9));
    if (notes.length) { liveAlert(notes, true); toast.late = true; }
  }

  function storageItem(b, full, hostView) {
    var owner = userById(b.userId), host = userById(b.hostId), id = esc(b.id);
    var actions = '', kept = ['stored', 'preparing', 'ready'].indexOf(b.status) >= 0;
    var btn = function (cls, act, key) { return '<button class="btn ' + cls + ' sm" type="button" data-act="' + act + '" data-id="' + id + '">' + esc(t(key)) + '</button>'; };
    if (hostView) {
      if (!checkin[b.id]) {
        // a request for a later day: say yes now, and check the vehicle in when it arrives
        var later = !!b.start && b.start > todayStr();
        if (b.status === 'requested') actions += (later ? btn('', 'say-yes', 'act.accept') : btn('', 'check-in', 'act.checkin') + btn('ghost', 'say-yes', 'act.accept')) + declineBtn(b);
        if (b.status === 'accepted') actions += btn('', 'check-in', 'act.checkin');
        if (b.status === 'preparing') actions += btn('green', 'mark-ready', 'act.markReady') + (b.readyTime && !PHONE ? btn('ghost', 'trip-cal', 'cal.add') : '');
        if (b.status === 'ready' && !gone(b)) actions += btn('green', 'hand-over', 'act.done') + (b.readyTime && !PHONE && b.readyFor >= todayStr() ? btn('ghost', 'trip-cal', 'cal.add') : '');
        if (gone(b) || (b.status === 'ready' && b.readyFor < todayStr())) actions += btn(gone(b) ? '' : 'ghost', 'check-in', 'act.checkinAgain');   // or the day has passed and nobody came
        if (kept) actions += '<label class="btn ghost sm photo-btn">' + icon('camera') + esc(t('act.photo')) + '<input type="file" accept="image/*" capture="environment" data-photo="' + id + '"></label>';
        if (owner) actions += callBtn(owner.phone);
      }
    } else {
      if (b.byTaxi && (b.status === 'preparing' || b.status === 'ready') && CONFIG.TAXI_PHONE) actions += DEMO ? '<button class="btn ghost sm" type="button" data-act="demo-call">' + icon('taxi') + esc(t('act.taxi')) + '</button>'
        : '<a class="btn ghost sm" href="tel:' + esc(CONFIG.TAXI_PHONE) + '">' + icon('taxi') + esc(t('act.taxi')) + '</a>';
      if (b.status === 'stored' || (b.status === 'ready' && b.backAt)) actions += '<a class="btn sm" href="#/ready/' + encodeURIComponent(b.id) + '">' + esc(t('rq.ready')) + '</a>' +
        (hadTrip(b) ? '<a class="btn ghost sm" href="#/ready/' + encodeURIComponent(b.id) + '/again">' + icon('again') + esc(t('rd.again')) + '</a>' : '');
      else if (!gone(b) && (b.status === 'preparing' || b.status === 'ready')) actions += '<a class="btn ghost sm" href="#/ready/' + encodeURIComponent(b.id) + '">' + esc(t('rq.change')) + '</a>';
      if (b.status === 'requested') actions += waBtn('storage', b);
      if (b.status === 'requested' || b.status === 'accepted') actions += btn('ghost', 'cancel-storage', 'rq.cancel');
      if (b.status === 'declined') actions += '<a class="btn sm" href="#/storage">' + esc(t('pv.another')) + '</a>';
      if (host) actions += callBtn(host.phone);
    }
    var meta = [spotOf('storage', b).name, planTitle(b.plan, b.days)];
    if (hostView && kept && host && b.location === host.area && b.location !== 'other') meta.shift();   // in its own yard: it knows where that is
    if (hostView && owner) meta.unshift(t('from', { n: nameOf(owner) }));
    if (!hostView && host) meta.push(t('rq.host', { n: nameOf(host) }) + (ratingText(host.id) ? ' ' + ratingText(host.id) : ''));
    // in the business's list of jobs in progress the price stands next to the name, so the whole card fits on a small phone
    var brief = hostView && !full && (b.status === 'preparing' || b.status === 'ready');
    if (brief && priceNum(b.priceAed) !== null) meta.push(priceText(b.priceAed).replace(/ /g, '\u00a0'));
    var extra = '', end = lastDay(b);
    // the business's own list of jobs leaves the dates out once the owner is coming: where and when is what counts
    if (end && b.start && (kept || b.status === 'requested' || b.status === 'accepted') && !brief) extra += '<p class="small muted" style="margin:6px 0 0">' + esc(t('rq.dates', { a: fmtDate(b.start), b: fmtDate(end) })) + '</p>';
    if (b.status === 'accepted') extra += said('ok', 'check', t(hostView ? 'st.yesH' : 'st.yes', { n: host ? firstName(nameOf(host)) : t('sp.host'), d: fmtDate(b.start) }));
    if (b.readyFor && (b.status === 'preparing' || (b.status === 'ready' && !gone(b)))) {
      extra += '<div class="trip">' + PIC.route(b.byTaxi ? 'taxi' : b.deliverStation ? 'train' : b.deliverTo ? 'camp' : 'garage', b.vehicle, colourOf(b)) + '<div class="t"><b>' + esc(t('rq.readyFor', { d: tripWhen(b) })) + '</b><span>' +
        esc(tripLine(b)) + '</span>' + (b.byTaxi ? '<span>' + esc(taxiLine(b, hostView ? 'H' : 'V')) + '</span>' : '') + (extrasOf(b).length ? '<span>' + esc(extrasLine(b)) + '</span>' : '') +
        '<div class="t-end">' + (b.deliverTo ? '<span>' + esc(bringLine(b)) + '</span>' : '') +
        ((hostView && b.deliverStation) || b.byTaxi ? '<a class="dir-link" target="_blank" rel="noopener" href="' + esc(tripUrl(b)) + '">' + icon('pin') + esc(t('loc.dir')) + '</a>' : '') + '</div></div></div>';
    }
    var state = gone(b) ? '<span class="pill done">' + esc(t(hostView ? 'status.handed' : 'status.withYou')) + '</span>' : pill(b.status), open = b.status !== 'cancelled' && b.status !== 'declined';
    var strip = full && !hostView && open && route()[0] === 'requests';   // "My requests": the card opens with the picture itself
    return '<div class="item">' + (strip ? '<div class="strip">' + sceneOf(b, 136) + state + '</div>' : '') + '<div class="item-head">' + (strip ? '' : thumbOf(b)) +
      '<div class="grow"><b>' + esc(b.nickname || vehLabel(b)) + '</b><span class="meta">' + esc(meta.join(' · ')) + '</span></div>' + (strip ? '' : state) + '</div>' +
      (hostView ? '' : goingOut('storage', b)) + extra + handBack(b, hostView) + bookingNotes(b, hostView, brief && priceNum(b.priceAed) !== null) +
      (full && kept ? conditionBox(b, hostView) + photoStrip(b.id, hostView ? '' : t('rq.noPhotos')) : '') +
      (!hostView && (b.backAt || starsOf(b)) ? reviewBlock('storage', b) : '') +   // first "did you get it back?", then the review
      (hostView && checkin[b.id] ? checkinForm(b) : '') +
      (actions ? '<div class="btn-row">' + actions + '</div>' : '') +
      (hostView && b.status === 'ready' && !b.handedAt && !b.backAt ? '<p class="small muted" style="margin:8px 0 0">' + esc(t('hd.hint', { n: owner ? firstName(nameOf(owner)) : t('live.owner') })) + '</p>' : '') + '</div>';
  }
  function tyreItem(x, hostView) {
    var owner = userById(x.userId), host = userById(x.hostId), actions = '', sp = spotOf('tyres', x);
    if (x.status === 'booked' && (sp.lat !== null || x.point === 'other')) actions += '<a class="btn ghost sm" target="_blank" rel="noopener" href="' + esc(spotUrl(sp)) + '">' + icon('pin') + esc(t('loc.dir')) + '</a>';
    if (hostView) {
      if (!x.hostId && x.status === 'booked') actions = '<button class="btn teal sm" type="button" data-act="accept-tyre" data-id="' + esc(x.id) + '">' + esc(t('act.accept')) + '</button>' + declineBtn(x) + actions;
      if (x.hostId === db.session && x.status === 'booked') actions = '<button class="btn green sm" type="button" data-act="done-tyre" data-id="' + esc(x.id) + '">' + esc(t('act.done')) + '</button>' + actions;
      if (owner) actions += callBtn(owner.phone);
    } else {
      if (x.status === 'booked' && !x.hostId) actions += waBtn('tyre', x) + '<button class="btn ghost sm" type="button" data-act="cancel-tyre" data-id="' + esc(x.id) + '">' + esc(t('rq.cancel')) + '</button>';
      if (x.status === 'declined') actions += '<a class="btn teal sm" href="#/tyre">' + esc(t('pv.another')) + '</a>';
      if (x.status === 'done') actions += '<a class="btn ghost sm" href="#/tyre/' + encodeURIComponent(x.id) + '">' + icon('again') + esc(t('ty.again')) + '</a>';
      if (host) actions += callBtn(host.phone);
    }
    var meta = [sp.name, fmtDateTime(x.when)];
    if (hostView && owner) meta.unshift(t('from', { n: nameOf(owner) }));
    if (!hostView && host) meta.push(t('rq.host', { n: nameOf(host) }) + (ratingText(host.id) ? ' ' + ratingText(host.id) : ''));
    return '<div class="item"><div class="item-head">' + picBox(PIC.pic(TYRE_PIC[x.service] || 'tyreBoth')) + '<div class="grow"><b>' + esc(t('ty.' + x.service)) + '</b><span class="meta">' + esc(vehLabel(x) + ' · ' + meta.join(' · ')) + '</span></div>' + pill(x.status) + '</div>' +
      (hostView ? '' : goingOut('tyres', x)) + bookingNotes(x, hostView) + (!hostView ? reviewBlock('tyres', x) : '') +
      (actions ? '<div class="btn-row">' + actions + '</div>' : '') + '</div>';
  }
  // Stuck in the sand, and this phone has no internet: the call for help is still here, so show who to call and text now.
  // The one they chose comes first, then the nearest
  function callNow(x, text) {
    var list = providers('rescue', rescueSpot(x), x.kind || 'pull').sort(function (a, b) { return (b.user.id === x.toHostId ? 1 : 0) - (a.user.id === x.toHostId ? 1 : 0) || byDistance(a, b) || byPrice(a, b); }).slice(0, 4);
    return '<div class="cond out late"><p class="c-head">' + icon('phone') + '<b>' + esc(t(list.length ? 'ok.callNow' : 'na.none')) + '</b></p>' + list.map(function (h) {
      var sms = smsUrl(h.user.phone, text);
      return '<div class="na-row"><span><b>' + esc(firstName(nameOf(h.user)) + ' · ' + hostShort(h.user)) + '</b><small>' + esc(h.dist !== null ? (h.dist < 1 ? t('sp.kmNear') : t('sp.km', { d: Math.round(h.dist) })) : priceText(h.q.price)) + '</small></span>' +
        '<span class="na-two">' + (sms ? '<a class="btn ghost sm" href="' + esc(sms) + '">' + icon('send') + esc(t('nosig.sms')) + '</a>' : '') + callBtn(h.user.phone) + '</span></div>';
    }).join('') + '<div class="btn-row"><a class="btn ghost sm" href="tel:999">' + icon('phone') + esc(t('out.call999')) + '</a></div></div>';
  }
  // five minutes without an answer: don't leave them waiting, show who else to call and ask every helper
  function noAnswer(x) {
    var waited = nowMs() - Date.parse(x.created);
    if (x.status !== 'open' || waited < NO_ANSWER || waited > 12 * 3600e3) return '';
    var list = providers('rescue', rescueSpot(x), x.kind || 'pull').sort(function (a, b) { return byDistance(a, b) || byPrice(a, b); }).slice(0, 4);
    return '<div class="cond out late"><p class="c-head">' + icon('alert') + '<b>' + esc(t('na.t')) + '</b></p><p class="small">' + esc(t(list.length ? 'na.d' : 'na.none')) + '</p>' +
      list.map(function (h) {
        return '<div class="na-row"><span><b>' + esc(firstName(nameOf(h.user)) + ' · ' + hostShort(h.user)) + '</b><small>' + esc((h.dist !== null ? (h.dist < 1 ? t('sp.kmNear') : t('sp.km', { d: Math.round(h.dist) })) + ' · ' : '') + priceText(h.q.price)) + '</small></span>' +
          (DEMO ? '<button class="btn ghost sm" type="button" data-act="demo-call">' + icon('phone') + esc(t('act.call')) + '</button>' : callBtn(h.user.phone)) + '</div>';
      }).join('') +
      '<div class="btn-row">' + (x.toHostId && list.length ? '<button class="btn red sm" type="button" data-act="ask-all" data-id="' + esc(x.id) + '">' + esc(t('na.all')) + '</button>' : '') +
      (DEMO ? '' : '<a class="btn ghost sm" href="tel:999">' + icon('phone') + esc(t('out.call999')) + '</a>') + '</div></div>';
  }
  function rescueItem(x, hostView) {
    var owner = userById(x.userId), helper = userById(x.helperId), actions = '';
    var spot = rescueSpot(x), base = hostView && spot && me() ? hostPlace(me()) : null;
    if (spot && ['done', 'cancelled', 'declined'].indexOf(x.status) < 0) actions += '<a class="btn ghost sm" target="_blank" rel="noopener" href="' + (spot.near ? dirUrl(spot) : mapsLink(x.lat, x.lon)) + '">' + icon('pin') + esc(t('act.map')) + '</a>';
    if (hostView) {
      if (x.status === 'open') actions = '<button class="btn red sm" type="button" data-act="onway" data-id="' + esc(x.id) + '">' + esc(t('act.onway')) + '</button>' + declineBtn(x) + actions;
      if (x.status === 'onway' && x.helperId === db.session) actions = '<button class="btn green sm" type="button" data-act="done-rescue" data-id="' + esc(x.id) + '">' + esc(t('act.done')) + '</button>' + actions;
      if (owner && x.status !== 'done') actions += callBtn(owner.phone);
    } else {
      if (x.status === 'open') actions += waBtn('rescue', x) + '<button class="btn ghost sm" type="button" data-act="cancel-rescue" data-id="' + esc(x.id) + '">' + esc(t('rq.cancel')) + '</button>';
      if (x.status === 'declined') actions += '<a class="btn red sm" href="#/rescue">' + esc(t('pv.another')) + '</a>';
      if (helper && x.status === 'onway') actions += callBtn(helper.phone);
    }
    var meta = [t(x.kind === 'tow' ? 'rs.towShort' : x.kind === 'pull' ? 'rs.pullShort' : 'svc.rescue.t'), vehLabel(x), t('people', { n: x.people }), fmtDateTime(x.created)];
    if (spot && spot.near && x.landmark) meta.unshift(spot.near);
    if (base && base.lat !== null) meta.unshift(km(base, spot) < 1 ? t('sp.kmNear') : t('sp.km', { d: Math.round(km(base, spot)) }));
    if (hostView && owner) meta.unshift(t('from', { n: nameOf(owner) }));
    if (!hostView && helper) meta.push(t('rq.helper', { n: nameOf(helper) }) + (ratingText(helper.id) ? ' ' + ratingText(helper.id) : ''));
    return '<div class="item"><div class="item-head">' + picBox(PIC.pic(x.kind === 'tow' ? 'tow' : 'pull')) + '<div class="grow"><b>' + esc(x.landmark || (spot && spot.near) || t('svc.rescue.t')) + '</b><span class="meta">' + esc(meta.join(' · ')) + '</span></div>' + pill(x.status) + '</div>' +
      (x.notes ? '<p class="small" style="margin:8px 0 0">' + esc(x.notes) + '</p>' : '') +
      (hostView ? '' : x.status === 'open' && unsent(x) > 1 ? callNow(x, summaryText('rescue', x, me())) : noAnswer(x)) + bookingNotes(x, hostView) +
      (!hostView ? reviewBlock('rescues', x) : '') +
      (actions ? '<div class="btn-row">' + actions + '</div>' : '') + '</div>';
  }

  function declineBtn(x) {
    return x.toHostId && x.toHostId === db.session && !providerOf(x)
      ? '<button class="btn ghost sm" type="button" data-act="decline" data-id="' + esc(x.id) + '">' + esc(t('act.decline')) + '</button>' : '';
  }
  function byNewest(a, b) { return String(b.created).localeCompare(String(a.created)); }
  function screenRequests(user) {
    var lists = {
      storage: mine(db.storage, user).sort(byNewest).map(function (b) { return storageItem(b, true); }),
      tyre: mine(db.tyres, user).sort(byNewest).map(function (x) { return tyreItem(x); }),
      rescue: mine(db.rescues, user).sort(byNewest).map(function (x) { return rescueItem(x); })
    };
    var seg = ['storage', 'tyre', 'rescue'].map(function (k) {
      return '<button type="button" role="tab" aria-selected="' + (reqTab === k) + '" class="' + (reqTab === k ? 'on' : '') + '" data-act="req-tab" data-v="' + k + '">' + esc(t('rq.' + k)) + '</button>';
    }).join('');
    return {
      tabs: true, tab: 'requests', title: t('rq.title'),
      body: '<div class="seg" role="tablist">' + seg + '</div>' + (lists[reqTab].length ? lists[reqTab].join('') : '<div class="empty">' + esc(t('rq.none')) + '</div>')
    };
  }

  // ---------------- host ----------------
  function offers(user, s) { return (user.services || []).indexOf(s) >= 0; }
  function screenHostHome(user) {
    var newReq = [], mineReq = [];
    // recovery calls: those sent to this helper, and those sent to every available helper
    db.rescues.filter(function (x) {
      return x.status === 'open' && (x.toHostId ? x.toHostId === user.id : offers(user, 'rescue') && taking(user));
    }).sort(byNewest).forEach(function (x) { newReq.push(rescueItem(x, true)); });
    var nearFirst = function (a, b) { return (nearHost(spotOf('storage', a), user) ? 0 : 1) - (nearHost(spotOf('storage', b), user) ? 0 : 1) || byNewest(a, b); };
    // requests a visitor offered to another host first stay hidden until that host's time is up
    var vis = function (x) { return visibleTo(x, user); };
    var chosenFirst = function (a, b) {
      var mineA = a.toHostId === user.id || a.askHostId === user.id, mineB = b.toHostId === user.id || b.askHostId === user.id;
      return (mineB ? 1 : 0) - (mineA ? 1 : 0);
    };
    var asked = offers(user, 'storage') ? db.storage.filter(function (b) { return b.status === 'requested' && vis(b); }) : [];
    asked.sort(function (a, b) { return chosenFirst(a, b) || nearFirst(a, b); }).forEach(function (b) { newReq.push(storageItem(b, false, true)); });
    if (offers(user, 'tyre')) db.tyres.filter(function (x) { return x.status === 'booked' && !x.hostId && vis(x); }).sort(function (a, b) { return chosenFirst(a, b) || byNewest(a, b); }).forEach(function (x) { newReq.push(tyreItem(x, true)); });
    waitForOpening(user);
    db.rescues.filter(function (x) { return x.helperId === user.id && x.status === 'onway'; }).forEach(function (x) { mineReq.push(rescueItem(x, true)); });
    db.storage.filter(function (b) { return b.hostId === user.id && (b.status === 'preparing' || b.status === 'accepted' || (b.status === 'ready' && !gone(b))); })
      .sort(function (a, b) { return (a.status === 'accepted' ? 1 : 0) - (b.status === 'accepted' ? 1 : 0) || String(a.readyFor || a.start).localeCompare(String(b.readyFor || b.start)) || String(a.readyTime || '').localeCompare(String(b.readyTime || '')); })
      .forEach(function (b) { mineReq.push(storageItem(b, false, true)); });
    db.tyres.filter(function (x) { return x.hostId === user.id && x.status === 'booked'; }).forEach(function (x) { mineReq.push(tyreItem(x, true)); });
    // a vehicle its owner has taken out isn't in storage until it is checked in again
    var storedCount = db.storage.filter(function (b) { return b.hostId === user.id && ['stored', 'preparing', 'ready'].indexOf(b.status) >= 0 && !gone(b); }).length;
    var doneCount = jobsDone(user.id);
    var income = incomeFor(function (hostField, x) { return x[hostField] === user.id; });
    var rt = ratingText(user.id);
    // work waiting comes first on the screen, above the numbers: new requests, then jobs in progress
    var section = function (title, list, none) { return '<div class="section-title"><h3>' + esc(t(title)) + '</h3></div>' + (list.length ? list.join('') : '<div class="empty">' + esc(t(none)) + '</div>'); };
    var todo = [section('hh.newReq', newReq, 'hh.none'), section('hh.mine', mineReq, 'hh.noMine')];
    todo = (mineReq.length && !newReq.length ? todo.reverse() : todo).join('');
    // someone who isn't back in time comes before everything else
    var out = outingsFor(user), late = out.filter(isLate).map(outRow).join(''), onTime = out.filter(function (o) { return !isLate(o); }).map(outRow).join('');
    onTime = onTime ? '<div class="section-title"><h3>' + esc(t('out.titleH')) + '</h3></div>' + onTime : '';
    return {
      tabs: true, tab: 'home', title: t('app.name'), open: true,
      body: '<div class="hero is-yard">' + yardOf(user, asked) + '<div class="hello"><h2>' + esc(t('home.hi', { n: firstName(nameOf(user)) })) + '</h2><p>' + esc(t('hh.title')) + ' · ' + esc(hostShort(user)) + (rt ? ' · ' + esc(rt) : '') + '</p></div></div>' +
        late + (newReq.length || mineReq.length ? todo : '') + onTime +
        '<div class="stats"><div><b>' + storedCount + '</b><span>' + esc(t('hh.stored')) + '</span></div><div><b>' + doneCount + '</b><span>' + esc(t('hh.jobs')) + '</span></div><div><b>' + newReq.length + '</b><span>' + esc(t('hh.open')) + '</span></div></div>' +
        (income.known && income.total > 0 ? '<p class="small muted" style="margin:8px 0 0">' + esc(t('hh.income', { p: aed(income.total) })) + '</p>' : '') +
        '<div class="rows" style="margin:12px 0 0"><div class="row"><label for="avail-home"><b>' + esc(t('pf.available')) + '</b></label>' +
        '<span class="switch"><input type="checkbox" id="avail-home" data-act="avail"' + (taking(user) ? ' checked' : '') + '><i></i></span></div></div>' +
        (taking(user) ? '<p class="small muted" style="margin:6px 2px 0">' + esc(t('hh.takingOn')) + '</p>'
          : '<div class="notice amber" style="margin-top:8px">' + icon('info') + '<span>' + esc(t('hh.takingOff')) + '</span></div>') +
        (newReq.length || mineReq.length ? '' : todo) +
        (CLOUD_ON || PHONE ? '' : '<div class="notice teal" style="margin-top:16px">' + icon('info') + '<span>' + esc(t('demo.host')) + '</span></div>')
    };
  }
  // when a request offered to another host opens up for everyone, redraw this host's list
  function waitForOpening(user) {
    clearTimeout(askTimer);
    var next = Infinity;
    db.storage.concat(db.tyres).forEach(function (x) {
      if (providerOf(x) || x.askHostId === user.id || askOpen(x)) return;
      if (x.status !== 'requested' && x.status !== 'booked') return;
      next = Math.min(next, Date.parse(x.askUntil));
    });
    if (next === Infinity) return;
    askTimer = setTimeout(function () {
      var u = me(), page = route()[0] || 'home';
      if (u && u.role === 'host' && page === 'home') render();
    }, Math.max(0, next - Date.now()) + 500);
  }
  function screenHostVehicles(user) {
    var list = db.storage.filter(function (b) { return b.hostId === user.id && ['stored', 'preparing', 'ready'].indexOf(b.status) >= 0; }).sort(byNewest);
    return {
      tabs: true, tab: 'vehicles', title: t('hv.title'),
      body: list.length ? list.map(function (b) { return storageItem(b, true, true); }).join('') : '<div class="empty">' + esc(t('hv.none')) + '</div>'
    };
  }

  // ---------------- profile ----------------
  function screenProfile(user) {
    var host = user.role === 'host';
    var rows = '<div class="row"><span>' + esc(t('pf.nameEn')) + '</span><b dir="ltr" style="text-align:end">' + esc(nameIn(user, 'en')) + '</b></div>' +
      '<div class="row"><span>' + esc(t('pf.nameAr')) + '</span><b dir="rtl" lang="ar" style="text-align:end">' + esc(nameIn(user, 'ar')) + '</b></div>' +
      '<div class="row"><span>' + esc(t('pf.phone')) + '</span><b dir="ltr">' + esc(showPhone(user.phone)) + '</b></div>';
    if (host) {
      rows += '<div class="row"><span>' + esc(t('pf.area')) + '</span><b style="text-align:end">' + esc(hostPlace(user).name) + '</b></div>';
      rows += '<div class="row"><span>' + esc(t('pf.services')) + '</span><b style="text-align:end">' + esc(user.services.map(function (s) { return t('off.' + s); }).join(lang === 'ar' ? '، ' : ', ')) + '</b></div>';
      rows += '<div class="row"><span>' + esc(t('pf.rating')) + '</span><b>' + esc(ratingText(user.id) || t('rate.none')) + '</b></div>';
      rows += '<div class="row"><label for="avail">' + esc(t('pf.available')) + '</label><span class="switch"><input type="checkbox" id="avail" data-act="avail"' + (taking(user) ? ' checked' : '') + '><i></i></span></div>';
      var pct = offerPct(user);
      rows += '<div class="row"><span>' + esc(t('pr.offerNow')) + '</span><b>' + esc(pct ? t('sp.off', { n: pct }) + (user.offer.until ? ' · ' + t('pr.untilShort', { d: fmtDate(user.offer.until) }) : '') : t('pr.noOffer')) + '</b></div>';
    } else {
      rows += '<div class="row"><span>' + esc(t('pf.points')) + '</span><b>' + esc(t('pt.have', { b: pointsOf(user).balance })) + '</b></div>';
    }
    var myReviews = host ? reviewsOf(user.id) : [];
    rows += '<div class="row"><span>' + esc(t('pf.lang')) + '</span><button class="btn ghost sm" type="button" data-act="toggle-lang">' + esc(t('lang.switch')) + '</button></div>';
    var promote = !host ? '' : '<a class="svc wide pf-poster" href="#/poster"><div class="v-icon">' + icon('qr') + '</div><div class="words"><b>' + esc(t('ps.title')) + '</b><small>' + esc(t('ps.short')) + '</small></div></a>' +
      ((user.services || []).indexOf('storage') >= 0 ? '<a class="svc wide pf-poster" href="#/earn"><div class="v-icon">' + icon('calc') + '</div><div class="words"><b>' + esc(t('en.title')) + '</b><small>' + esc(t('en.short')) + '</small></div></a>' : '');
    return {
      tabs: true, tab: 'profile', title: t('pf.title'),
      body: '<div class="profile-head">' + picBox(PIC.pic(host ? 'host' : 'user')) + '<div><h2 style="margin:0">' + esc(nameOf(user)) + '</h2><span class="pill ' + (host ? 'stored' : 'booked') + '">' + esc(t('pf.role.' + user.role)) + '</span></div></div>' +
        '<div class="rows">' + rows + '</div>' + promote +
        (host ? '<form data-form="place" class="card prices-card" novalidate><h3>' + esc(t('pl.title')) + '</h3>' + placeFields('pf', user) +
          '<button class="btn ghost block" type="submit">' + esc(t('pl.save')) + '</button><p class="err" id="pl-err" role="alert"></p></form>' : '') +
        (host ? '<form data-form="prices" class="card prices-card" novalidate><h3>' + esc(t('pr.title')) + '</h3><p class="small muted" style="margin:0 0 10px">' + esc(t('pr.lead')) + '</p>' +
          priceInputs('pf', user.services || [], pricesOf(user), false) + offerInputs('pf', user.offer) +
          '<button class="btn block" type="submit">' + esc(t('pr.save')) + '</button><p class="err" id="pr-err" role="alert"></p></form>' : '') +
        (host ? '<div class="card"><h3>' + esc(t('rv.title')) + '</h3><p class="small muted" style="margin:0 0 6px">' + esc(t('rv.hostNote')) + '</p>' +
          (myReviews.length ? '<ul class="review-list">' + reviewItems(myReviews, 5) + '</ul>' : '<p class="small muted" style="margin:0">' + esc(t('rv.none')) + '</p>') + '</div>' : '') +
        (nameEditArmed
          ? '<form data-form="names" class="card" novalidate>' + nameFields('pf', false, { en: nameIn(user, 'en'), ar: nameIn(user, 'ar') }) +
            '<div class="btn-row" style="margin-top:0"><button class="btn" style="flex:1" type="submit">' + esc(t('pf.saveName')) + '</button>' +
            '<button class="btn ghost" style="flex:1" type="button" data-act="edit-name-cancel">' + esc(t('common.cancel')) + '</button></div><p class="err" id="err" role="alert"></p></form>'
          : '<button class="btn ghost block" type="button" data-act="edit-name" style="margin-bottom:12px">' + esc(t('pf.editName')) + '</button>') +
        (installEvent ? '<button class="btn teal block" type="button" data-act="install" style="margin-bottom:12px">' + esc(t('common.install')) + '</button>' : '') +
        '<div class="card"><h3>' + esc(t('pf.about')) + '</h3><p class="small muted" style="margin:0">' + esc(t('pf.aboutD')) + '</p></div>' +
        '<a class="btn ghost block" href="#/stats" style="margin-bottom:10px">' + esc(t('pf.stats')) + '</a>' +
        '<button class="btn ghost block" type="button" data-act="logout">' + esc(t('pf.logout')) + '</button>' +
        (CLOUD_ON && deleteArmed
          ? '<form data-form="delete" class="card" style="margin-top:12px" novalidate><label class="field"><span>' + esc(t('del.pass')) + '</span><input type="password" id="del-pass" autocomplete="current-password"></label>' +
            '<button class="btn red block" type="submit">' + esc(t('del.confirm')) + '</button><p class="err" id="err" role="alert"></p></form>'
          : '<button class="btn link block" type="button" data-act="delete" style="color:var(--stop);margin-top:6px">' + esc(deleteArmed ? t('pf.deleteConfirm') : t('pf.delete')) + '</button>')
    };
  }

  // ---------------- activity summary (no names, for proof) ----------------
  // the agreed price on a request, or for older requests the price the app had then
  function planPrice(b) { return priceNum(b.priceAed) !== null ? b.priceAed : planCost(b.plan, b.days); }
  function jobPrice(kind, x) {
    if (priceNum(x.priceAed) !== null) return x.priceAed;
    return kind === 'tyres' ? tyrePrice(x.service) : kind === 'rescues' ? CONFIG.RESCUE_PRICE_AED : planPrice(x);
  }
  // Income for hosts from the services they accepted: one plan period per stored vehicle,
  // plus each finished tyre and recovery job. known is false if a needed price is not set yet.
  function hostVoucher(x) { return CONFIG.REWARDS.voucherPaidBy === 'host' ? Number(x.voucherAed) || 0 : 0; }
  function incomeFor(match) {
    var total = 0, known = true;
    db.storage.forEach(function (b) {
      if (!b.hostId || ['stored', 'preparing', 'ready'].indexOf(b.status) < 0 || !match('hostId', b)) return;
      var p = priceNum(planPrice(b)); if (p === null) known = false; else total += p - hostVoucher(b);
      // and the trips where the business brought the vehicle: this one, and the ones before it
      if (b.deliverTo && b.status !== 'stored') total += priceNum(b.bringAed) || 0;
      if (Array.isArray(b.past)) b.past.forEach(function (o) { total += priceNum(o.bringAed) || 0; });
    });
    db.tyres.forEach(function (x) {
      if (x.status !== 'done' || !match('hostId', x)) return;
      var tp = priceNum(jobPrice('tyres', x)); if (tp === null) known = false; else total += tp - hostVoucher(x);
    });
    db.rescues.forEach(function (x) {
      if (x.status !== 'done' || !match('helperId', x)) return;
      var rp = priceNum(jobPrice('rescues', x)); if (rp === null) known = false; else total += rp;
    });
    return { total: total, known: known };
  }
  function serviceCounts() {
    return {
      storage: {
        total: db.storage.length,
        accepted: db.storage.filter(function (b) { return !!b.hostId; }).length,
        completed: db.storage.filter(wasHanded).length,
        cancelled: db.storage.filter(function (b) { return b.status === 'cancelled'; }).length
      },
      tyres: {
        total: db.tyres.length,
        accepted: db.tyres.filter(function (x) { return !!x.hostId; }).length,
        completed: db.tyres.filter(function (x) { return x.status === 'done'; }).length,
        cancelled: db.tyres.filter(function (x) { return x.status === 'cancelled'; }).length
      },
      rescues: {
        total: db.rescues.length,
        accepted: db.rescues.filter(function (x) { return !!x.helperId; }).length,
        completed: db.rescues.filter(function (x) { return x.status === 'done'; }).length,
        cancelled: db.rescues.filter(function (x) { return x.status === 'cancelled'; }).length
      }
    };
  }
  function screenStats() {
    var c = serviceCounts();
    var visitors = db.users.filter(function (u) { return u.role === 'visitor'; }).length;
    var hosts = db.users.filter(function (u) { return u.role === 'host'; }).length;
    var total = c.storage.total + c.tyres.total + c.rescues.total;
    var completed = c.storage.completed + c.tyres.completed + c.rescues.completed;
    var ratings = [].concat(db.storage, db.tyres, db.rescues).map(function (x) { return Number(x.rating); }).filter(function (r) { return r >= 1 && r <= 5; });
    var avg = ratings.length ? (ratings.reduce(function (a, b) { return a + b; }, 0) / ratings.length).toFixed(1) + ' ★ (' + ratings.length + ')' : '–';
    var income = incomeFor(function () { return true; });
    var reviewed = jobsWithKind().filter(function (j) { return starsOf(j.x) && providerOf(j.x); });
    var written = reviewed.filter(function (j) { return String(j.x.review || '').trim(); }).length;
    var vouchers = jobsWithKind().filter(function (j) { return Number(j.x.voucherAed) > 0 && j.x.status !== 'cancelled' && j.x.status !== 'declined'; });
    var voucherTotal = vouchers.reduce(function (a, j) { return a + Number(j.x.voucherAed); }, 0);
    var row = function (key, label) {
      var r = c[key];
      return '<tr><th scope="row">' + esc(label) + '</th><td>' + r.total + '</td><td>' + r.accepted + '</td><td>' + r.completed + '</td><td>' + r.cancelled + '</td></tr>';
    };
    return {
      title: t('sx.title'), back: 'profile',
      body: '<p class="muted">' + esc(t('sx.lead')) + '</p>' +
        '<div class="stats stats-2">' +
        '<div><b>' + visitors + '</b><span>' + esc(t('sx.visitors')) + '</span></div>' +
        '<div><b>' + hosts + '</b><span>' + esc(t('sx.hosts')) + '</span></div>' +
        '<div><b>' + total + '</b><span>' + esc(t('sx.requests')) + '</span></div>' +
        '<div><b>' + completed + '</b><span>' + esc(t('sx.completed')) + '</span></div>' +
        '<div><b>' + esc(avg) + '</b><span>' + esc(t('sx.rating')) + '</span></div>' +
        '<div><b>' + (income.known ? esc(aed(income.total)) : '–') + '</b><span>' + esc(t('sx.income')) + '</span></div>' +
        '<div><b>' + reviewed.length + '</b><span>' + esc(t('sx.reviews', { n: written })) + '</span></div>' +
        '<div><b>' + vouchers.length + '</b><span>' + esc(t('sx.vouchers', { p: aed(voucherTotal) })) + '</span></div>' +
        '</div>' +
        (income.known ? '' : '<p class="small muted">' + esc(t('sx.incomeNote')) + '</p>') +
        '<div class="table-wrap" tabindex="0" role="region" aria-label="' + esc(t('sx.title')) + '"><table class="stat-table"><thead><tr><th scope="col">' + esc(t('sx.service')) + '</th><th scope="col">' + esc(t('sx.requests')) +
        '</th><th scope="col">' + esc(t('sx.accepted')) + '</th><th scope="col">' + esc(t('sx.completed')) + '</th><th scope="col">' + esc(t('sx.cancelled')) + '</th></tr></thead><tbody>' +
        row('storage', t('svc.storage.t')) + row('tyres', t('svc.tyre.t')) + row('rescues', t('svc.rescue.t')) +
        '</tbody></table></div>' +
        '<p class="small">' + esc(t('sx.poster', { n: jobsWithKind().filter(function (j) { return j.x.via === 'poster'; }).length })) + '</p>' +
        '<p class="small muted">' + esc(t('sx.storageNote')) + '</p>' +
        '<button class="btn block" type="button" data-act="export">' + esc(t('sx.download')) + '</button>' +
        '<div class="notice teal" style="margin-top:14px">' + icon('info') + '<span>' + esc(t(CLOUD_ON ? 'sx.cloud' : 'sx.local')) + '</span></div>'
    };
  }
  function exportCsv() {
    var rows = [['service', 'status', 'created', 'vehicle', 'place', 'detail', 'host_assigned', 'rating', 'written_review', 'voucher_aed', 'price_aed', 'offer_pct', 'chosen_business', 'from_poster', 'delivery', 'delivery_aed', 'condition_record']];
    var day = function (s) { return String(s || '').slice(0, 10); };
    var extra = function (x) {
      return [String(x.review || '').trim() ? 'yes' : 'no', Number(x.voucherAed) || '', priceNum(x.priceAed) !== null ? x.priceAed : '', Number(x.offerPct) || '', x.toHostId ? 'yes' : 'no', x.via === 'poster' ? 'yes' : 'no'];
    };
    db.storage.forEach(function (b) { rows.push(['storage', b.status, day(b.created), b.vehicle, b.location, b.plan + (b.plan === 'other' && b.days ? ' ' + b.days + ' days' : ''), b.hostId ? 'yes' : 'no', b.rating || ''].concat(extra(b), [!b.readyFor ? '' : b.byTaxi ? 'desert, train to ' + b.deliverStation + ' and taxi' : b.deliverStation ? 'station ' + b.deliverStation : b.deliverTo ? 'camp or other place' : 'picked up', b.deliverTo && priceNum(b.bringAed) !== null ? b.bringAed : '', !b.conditionAt ? '' : b.conditionOk === 'yes' ? 'agreed' : b.conditionOk ? 'owner added a note' : 'waiting'])); });
    db.tyres.forEach(function (x) { rows.push(['tyre', x.status, day(x.created), x.vehicle, x.point, x.service, x.hostId ? 'yes' : 'no', x.rating || ''].concat(extra(x))); });
    db.rescues.forEach(function (x) { rows.push(['recovery', x.status, day(x.created), x.vehicle, hasCoords(x) ? 'gps' : x.near ? 'near ' + x.near : 'landmark', (x.kind || 'pull') + ', people: ' + (x.people || ''), x.helperId ? 'yes' : 'no', x.rating || ''].concat(extra(x))); });
    var csv = rows.map(function (r) { return r.map(function (v) { return '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'dhafra_dock_activity.csv';
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------------- photos ----------------
  function addPhoto(bookingId, file) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 800, scale = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var p = { id: uid(), bookingId: bookingId, by: db.session, date: now(), src: c.toDataURL('image/jpeg', 0.6) };
        db.photos.push(p);
        if (!save()) { db.photos.pop(); toast(t('err.photoFull'), 6000); return; }
        render();
      };
      img.onerror = function () { toast(t('err.photo'), 5000); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // a business can check in a vehicle sent to it, one it said yes to, or one that is back from a trip
  function canCheckIn(x) {
    return !!x && (x.hostId ? x.hostId === db.session && (x.status === 'accepted' || x.status === 'ready') : x.status === 'requested' && visibleTo(x, me()));
  }

  // ---------------- events ----------------
  function find(list, id) { return list.find(function (x) { return x.id === id; }); }
  // a tap on a business: choose it, then ask before anything is sent
  app.addEventListener('click', function (e) {
    var row = e.target.closest('label.pick-opt'), box = row && e.target.tagName !== 'INPUT' ? row.querySelector('input[name=pv]') : null;
    if (!box) return;
    e.preventDefault();
    box.checked = true;
    drawRide();
    askSure(document.getElementById('pv-box').getAttribute('data-service'));
  });
  app.addEventListener('click', function (e) {
    // working on the screen again: a live message that has been up for a moment gives way
    if (!toastEl.hidden && toastEl.className.indexOf('live') > 0 && Date.now() - toast.at > 800) toastEl.hidden = true;
    var el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'INPUT') return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id'), v = el.getAttribute('data-v');
    var x;
    switch (act) {
      case 'set-lang':
        lang = v; db.lang = v; save(); go(me() ? 'home' : 'welcome'); return;
      case 'help-locate': helpLocate(); return;
      case 'demo-reset':      // demo only: forget everything in this browser and start again
        if (DEMO) { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); }
        return;
      case 'toggle-lang':
        var vals = snapshot();
        lang = lang === 'ar' ? 'en' : 'ar'; db.lang = lang; save(); render(); restore(vals); return;
      case 'locate': locate(); return;
      case 'edit-name': nameEditArmed = true; render(); focusEl('pf-name-' + lang); return;
      case 'edit-name-cancel': nameEditArmed = false; render(); return;
      case 'req-tab': reqTab = v; render(); return;
      case 'to-storage': reqTab = 'storage'; return;      // the link itself opens "My requests"
      case 'reload': location.reload(); return;
      case 'export': exportCsv(); return;
      case 'rv-star':   // choosing stars only changes the draft; nothing is saved until Post
      case 'rv-edit':
        x = find(db[el.getAttribute('data-kind')] || [], id);
        if (!canReview(el.getAttribute('data-kind'), x)) { render(); return; }
        var draft = reviewDraft[id] || { text: x.review || '', stars: starsOf(x) };
        draft.open = true;
        if (act === 'rv-star') draft.stars = Number(v);
        reviewDraft[id] = draft;
        render(); focusEl(act === 'rv-edit' ? 'rv-' + id : ''); return;
      case 'rv-cancel':
        delete reviewDraft[id]; render(); return;
      case 'rv-post':
        var kind = el.getAttribute('data-kind');
        x = find(db[kind] || [], id);
        if (!canReview(kind, x)) { render(); return; }
        var d = reviewDraft[id] || { stars: starsOf(x) };
        var box = document.getElementById('rv-' + id);
        var text = (box ? box.value : (d.text || x.review || '')).replace(/\s+/g, ' ').trim().slice(0, REVIEW_MAX);
        if (!(d.stars >= 1 && d.stars <= 5)) { var er = document.getElementById('rv-err-' + id); if (er) er.textContent = t('rv.pickStars'); return; }
        var first = !starsOf(x);
        x.rating = d.stars; x.review = text; x.reviewedAt = now(); x.ratedAt = x.reviewedAt;
        delete reviewDraft[id];
        save(); render();
        toast(first ? t('rv.thanks', { p: CONFIG.REWARDS.pointsPerReview }) : t('rv.updated'));
        return;
      case 'say-yes':     // the business agrees to store it; the vehicle comes later
        x = find(db.storage, id);
        if (!x || x.status !== 'requested' || x.hostId || !visibleTo(x, me())) { render(); return; }   // someone else may have taken it
        takePrice(x, 'storage', { plan: x.plan, days: x.days });
        x.hostId = db.session; x.status = 'accepted'; x.acceptedOn = now(); break;
      case 'check-in':    // the vehicle is here: open the condition record
        x = find(db.storage, id);
        if (canCheckIn(x)) checkin[id] = { note: '' };
        render();
        var form = document.getElementById('co-' + id);
        if (form) form.parentNode.scrollIntoView({ block: 'nearest' });
        return;
      case 'co-set':
        if (checkin[id]) { checkin[id][el.getAttribute('data-k')] = v; render(); } return;
      case 'co-cancel': delete checkin[id]; render(); return;
      case 'co-save':
        x = find(db.storage, id);
        var co = checkin[id];
        if (!co || !canCheckIn(x)) { delete checkin[id]; render(); return; }
        var note = String(co.note || '').replace(/\s+/g, ' ').trim().slice(0, 200), bad = document.getElementById('co-err-' + id);
        if (!co.marks || !co.fuel || !co.keys) { if (bad) bad.textContent = t('err.cond'); return; }
        if (co.marks === 'some' && !note) { if (bad) bad.textContent = t('err.condNote'); focusEl('co-' + id); return; }
        if (!x.hostId) { takePrice(x, 'storage', { plan: x.plan, days: x.days }); x.hostId = db.session; }
        if (x.conditionAt) {   // back from a trip: keep the last record, and start a new one
          x.past = (Array.isArray(x.past) ? x.past : []).concat([{ condition: x.condition, conditionAt: x.conditionAt, conditionOk: x.conditionOk || '', conditionNote: x.conditionNote || '',
            handedAt: x.handedAt || '', backAt: x.backAt || '', backOk: x.backOk || '', backNote: x.backNote || '', bringAed: x.deliverTo ? priceNum(x.bringAed) : null }]).slice(-10);
          x.conditionOk = ''; x.conditionOkAt = ''; x.conditionNote = '';
          x.backAt = ''; x.backOk = ''; x.backNote = ''; x.handedAt = '';
        }
        x.condition = { marks: co.marks, fuel: co.fuel, keys: Number(co.keys), note: note };
        x.conditionAt = now(); x.storedOn = x.conditionAt; x.status = 'stored';
        delete checkin[id];
        save(); render(true);
        var openOut = outingOf(x);   // the vehicle is here again, so its driver is back too
        if (isOut(openOut)) { openOut.back = now(); openOut.backBy = 'host'; saveOuting(openOut); }
        return;
      case 'an-no':       // the owner wants to add something, or has a problem: open a box for the words
        answer[id] = { kind: el.getAttribute('data-k'), text: '' }; render(); focusEl('an-' + id); return;
      case 'an-cancel': delete answer[id]; render(); return;
      case 'an-yes':
      case 'an-send':
        x = find(db.storage, id);
        var yes = act === 'an-yes', an = answer[id], k = yes ? el.getAttribute('data-k') : an ? an.kind : '';
        if (!x || x.userId !== db.session || (k === 'co' ? !x.conditionAt || x.conditionOkAt : k === 'bk' ? x.status !== 'ready' || x.backAt : true)) { delete answer[id]; render(); return; }
        var words = yes ? '' : String(an.text || '').replace(/\s+/g, ' ').trim().slice(0, 300);
        if (!yes && !words) { var ae = document.getElementById('an-err-' + id); if (ae) ae.textContent = t('err.write'); return; }
        if (k === 'co') { x.conditionOk = yes ? 'yes' : 'note'; x.conditionOkAt = now(); x.conditionNote = words; }
        else { x.backOk = yes ? 'yes' : 'problem'; x.backAt = now(); x.backNote = words; }
        delete answer[id];
        if (k !== 'bk' || !yes) break;
        save(); render(); showOut(); return;   // they have the vehicle: next comes "Going into the dunes?"
      case 'out-open': outDraft[id] = {}; render(); focusEl('out-to-' + id); showOut(); return;
      case 'out-save':    // the owner is going into the dunes: tell the business where and until when
        var okind = find(db.storage, id) ? 'storage' : 'tyres';
        x = find(db[okind], id);
        if (!x || x.userId !== db.session || !canGoOut(okind, x) || isOut(outingOf(x))) { delete outDraft[id]; render(); return; }
        var ov = function (k) { var b = document.getElementById('out-' + k + '-' + id); return b ? b.value : ''; }, oerr = document.getElementById('out-err-' + id);
        var oto = ov('to').replace(/\s+/g, ' ').trim(), oby = new Date(ov('day') + 'T' + ov('time'));
        if (!oto) { oerr.textContent = t('err.outTo'); focusEl('out-to-' + id); return; }
        if (isNaN(oby)) { oerr.textContent = t('err.outTime'); focusEl('out-time-' + id); return; }
        if (oby.getTime() <= nowMs()) { oerr.textContent = t('err.timePast'); focusEl('out-time-' + id); return; }
        delete outDraft[id];
        var oNew = { id: uid(), kind: okind, bookingId: x.id, userId: db.session, hostId: x.hostId, to: oto.slice(0, 80), by: oby.toISOString(), at: now(), seen: '', back: '', backBy: '' };
        db.outings.push(oNew); saveOuting(oNew, true); return;
      case 'out-more':    // one hour more, from now if the time has already passed
      case 'out-back':
      case 'out-seen':
      case 'out-closed':
        x = find(db.outings, id);
        var owns = act === 'out-more' || act === 'out-back';
        if (!isOut(x) || (owns ? x.userId : x.hostId) !== db.session) { render(); return; }
        if (act === 'out-more') x.by = new Date(Math.ceil((Math.max(nowMs(), Date.parse(x.by)) + 3600e3) / 3e5) * 3e5).toISOString();
        else if (act === 'out-seen') x.seen = now();
        else { x.back = now(); x.backBy = owns ? 'owner' : 'host'; }
        saveOuting(x, false, act === 'out-back' ? function () { toast(t('out.welcome', { n: outName(x.hostId) })); } : null);
        return;
      case 'ask-all':     // nobody answered: close this request and send the same one to every helper
        x = find(db.rescues, id);
        if (!x || x.userId !== db.session || x.status !== 'open') { render(); return; }
        x.status = 'cancelled';
        var wide = { id: uid(), userId: x.userId, lat: x.lat, lon: x.lon, landmark: x.landmark || '', kind: x.kind || 'pull', people: x.people, notes: x.notes || '', vehicle: x.vehicle, status: 'open', created: now() };
        if (x.vehicleOther) wide.vehicleOther = x.vehicleOther;
        if (x.near) wide.near = x.near;
        db.rescues.push(wide); save(); render(); toast(told('na.sent')); return;
      case 'out-cal':     // the business wants its own phone to ring when the time is up
        x = find(db.outings, id); if (!x) { render(); return; }
        var who = userById(x.userId), cv = { n: outName(x.userId), p: rideName(x.to), t: whenText(x.by), m: who && who.phone && !DEMO ? showPhone(who.phone) : '' };
        addToCalendar({ id: x.id, at: Date.parse(x.by), title: t('cal.out', cv), more: t('cal.outD', cv) + (cv.m ? ' ' + cv.m : '') }); return;
      case 'trip-cal':    // the business wants a reminder an hour before it has to be at the station or the camp
        x = find(db.storage, id); if (!x || !x.readyFor || !x.readyTime) { render(); return; }
        addToCalendar({ id: x.id, at: new Date(x.readyFor + 'T' + x.readyTime).getTime(), early: 60, title: t('cal.trip', { v: x.nickname || vehLabel(x), p: tripPlace(x) }), more: [tripLine(x), taxiLine(x, 'M'), bringLine(x), extrasLine(x)].filter(Boolean).join('. ') }); return;
      case 'pick':        // on a garage's page: go on to the booking, through sign-up if they have no account yet
        setPick(PAGE, v, 'poster'); if (!db.lang) { db.lang = lang; } save();
        go(me() ? v : 'signup'); return;
      case 'earn-join': joinHint = { p: earn.p }; go('signup'); return;
      case 'poster-print': window.print(); return;
      case 'poster-share': sharePoster(); return;
      case 'demo-call': toast(t('demo.call'), 4000); return;
      case 'mark-ready':
        x = find(db.storage, id); if (!x || x.hostId !== db.session || x.status !== 'preparing') { render(); return; }
        x.status = 'ready'; break;
      case 'hand-over':   // the owner has the vehicle: the business finishes the job itself, without waiting for the owner
        x = find(db.storage, id); if (!x || x.hostId !== db.session || x.status !== 'ready' || gone(x)) { render(); return; }
        x.handedAt = now(); save(); render(); toast(told('hd.toast', { n: outName(x.userId) }), 4000); return;
      case 'cancel-storage':
        x = find(db.storage, id); if (!x || (x.status !== 'requested' && x.status !== 'accepted')) { render(); return; }
        x.status = 'cancelled'; break;
      case 'accept-tyre':
        x = find(db.tyres, id); if (!x || x.hostId || x.status !== 'booked' || !visibleTo(x, me())) { render(); return; }
        takePrice(x, 'tyre', x.service);
        x.hostId = db.session; break;
      case 'done-tyre':
        x = find(db.tyres, id); if (!x) { render(); return; }
        x.status = 'done'; break;
      case 'cancel-tyre':
        x = find(db.tyres, id); if (!x || x.status !== 'booked' || x.hostId) { render(); return; }
        x.status = 'cancelled'; break;
      case 'onway':
        x = find(db.rescues, id); if (!x || x.status !== 'open' || x.helperId || !visibleTo(x, me())) { render(); return; }
        takePrice(x, 'rescue', x.kind || 'pull');
        x.helperId = db.session; x.status = 'onway'; break;
      case 'done-rescue':
        x = find(db.rescues, id); if (!x) { render(); return; }
        x.status = 'done'; break;
      case 'cancel-rescue':
        x = find(db.rescues, id); if (!x || x.status !== 'open') { render(); return; }
        x.status = 'cancelled'; break;
      case 'decline':   // the business a request was sent to can't take it: the visitor chooses another
        x = find(db.storage, id) || find(db.tyres, id) || find(db.rescues, id);
        if (!x || x.toHostId !== db.session || providerOf(x) || ['requested', 'booked', 'open'].indexOf(x.status) < 0) { render(); return; }
        x.status = 'declined'; x.declinedAt = now(); break;
      case 'place-locate': placeLocate(v); return;
      case 'pv-sort':
        pvSort = v; sortPrices(el); return;
      case 'pv-where':    // sorted by distance, but nobody knows from where
        var at = document.getElementById(v === 'rescue' ? 'rs-near' : v === 'storage' ? 'st-place' : 'ty-place');
        if (at) { at.scrollIntoView({ block: 'center' }); at.focus({ preventScroll: true }); if (at.id === 'rs-near') document.getElementById('rs-near-f').classList.add('look'); }
        return;
      case 'logout':
        if (CLOUD_ON) { if (cloud) cloud.logOut(); go('welcome'); return; }
        db.session = null; save(); go('welcome'); return;
      case 'delete':
        if (!deleteArmed) { deleteArmed = true; render(); return; }
        if (CLOUD_ON) return;   // shared mode deletes through the password form
        var uidMe = db.session;
        ['storage', 'tyres', 'rescues'].forEach(function (k) { db[k] = db[k].filter(function (r) { return r.userId !== uidMe; }); });
        var ids = db.storage.map(function (b) { return b.id; });
        db.photos = db.photos.filter(function (p) { return ids.indexOf(p.bookingId) >= 0; });
        db.outings = db.outings.filter(function (o) { return o.userId !== uidMe && o.hostId !== uidMe; });
        db.users = db.users.filter(function (u) { return u.id !== uidMe; });
        db.session = null; deleteArmed = false; save(); go('welcome'); return;
      case 'install':
        if (installEvent) { installEvent.prompt(); installEvent.userChoice.then(function () { installEvent = null; render(); }, function () {}); }
        return;
      default: return;
    }
    save(); render();
  });
  app.addEventListener('input', function (e) {
    var er = document.getElementById('err'); if (er && er.textContent) er.textContent = '';
    if (e.target && e.target.closest && e.target.closest('form[data-form=prices], form[data-form=place]')) {
      pricesDirty = true;
      ['pr-err', 'pl-err'].forEach(function (eid) { var pe = document.getElementById(eid); if (pe) pe.textContent = ''; });
    }
    if (e.target && e.target.id) autoName(e.target);
    if (e.target && e.target.id === 'st-days') showDaysTotal();
    if (e.target && (e.target.id === 'st-nick' || e.target.id === 'st-vehicle-other')) drawRide();
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-earn')) showEarn();
    if (e.target && (e.target.id === 'st-place' || e.target.id === 'ty-place')) refreshPrices();
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-rv')) {
      var rid = e.target.getAttribute('data-rv');
      reviewDraft[rid] = Object.assign(reviewDraft[rid] || {}, { text: e.target.value, open: true });
      var rer = document.getElementById('rv-err-' + rid); if (rer) rer.textContent = '';
    }
    // the condition record and the owner's answer: keep the words if the screen is redrawn
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-out')) {
      var ob = e.target.getAttribute('data-out'), oe = document.getElementById('out-err-' + ob);
      outDraft[ob] = Object.assign(outDraft[ob] || {});
      outDraft[ob][e.target.getAttribute('data-k')] = e.target.value;
      if (oe) oe.textContent = '';
      if (e.target.getAttribute('data-k') === 'day') document.getElementById('out-sun-' + ob).textContent = t('out.sunset', { t: sunsetText(e.target.value) });
    }
    [['data-co', checkin, 'note', 'co-err-'], ['data-an', answer, 'text', 'an-err-']].forEach(function (f) {
      var bid = e.target && e.target.getAttribute ? e.target.getAttribute(f[0]) : null;
      if (!bid || !f[1][bid]) return;
      f[1][bid][f[2]] = e.target.value;
      var fe = document.getElementById(f[3] + bid); if (fe) fe.textContent = '';
    });
  });
  app.addEventListener('focusout', function (e) {   // done choosing: now show what came in (after a tap on the button had its turn)
    if (e.target.hasAttribute && e.target.hasAttribute('data-out') && redrawLater) setTimeout(function () { if (redrawLater) refresh(); }, 500);
  });
  // back on this screen after a while: the phone may have slept through someone's time
  document.addEventListener('visibilitychange', function () { if (!document.hidden && me() && db.outings.some(isLate)) { refresh(); watchClock(); } });
  app.addEventListener('change', function (e) {
    var el = e.target;
    if (el.name === 'role') toggleHostFields(el.value);
    if (/^off-(storage|tyre|rescue)$/.test(el.id)) syncPriceGroups();
    if (el.hasAttribute('data-place')) { syncPlace(el); if (el.value === 'other') focusEl(el.getAttribute('data-place') + '-place'); pricesDirty = true; }
    if (el.hasAttribute('data-offer-for')) { syncOfferFor(el); pricesDirty = true; }
    if (el.name === 'rdWhere') { syncReady(); if (el.value === 'camp') focusEl('rd-place'); else showRest(); }
    if (el.name === 'rdGo') {   // the time means something else now, and another station may be nearer
      var sel = document.getElementById('rd-station'), own = find(db.storage, el.form.getAttribute('data-id'));
      document.getElementById('rd-time').value = !PHONE ? '' : goesByTaxi() ? '16:15' : '15:30';
      if (own && !sel.hasAttribute('data-mine')) sel.value = bestStation(own, goesByTaxi());
      syncReady();
    }
    if (el.id === 'rd-station') { el.setAttribute('data-mine', '1'); syncReady(); }
    if (el.id === 'st-vehicle' || el.name === 'pv') drawRide();
    if (el.hasAttribute('data-veh')) { syncVehicle(el); if (el.value === 'other') focusEl(el.id + '-other'); }
    if (el.id === 'st-loc') { setLocDir(el.value); refreshPrices(); }
    if (el.name === 'point') { syncTyrePlace(); if (el.value === 'other') focusEl('ty-place'); }
    if (el.name === 'point' || el.name === 'tyreSvc' || el.name === 'rsKind') refreshPrices();
    if (el.id === 'rs-near') { rescueNear = el.value; document.getElementById('rs-near-f').classList.remove('look'); refreshPrices(); }
    if (el.id === 'st-plan') syncPlan(true);
    if (el.getAttribute('data-act') === 'avail') {
      var u = me();
      if (u) { u.available = el.checked; save(); if ((route()[0] || 'home') === 'home') render(false); }
    }
    if (el.hasAttribute('data-photo') && el.files && el.files[0]) addPhoto(el.getAttribute('data-photo'), el.files[0]);
  });
  app.addEventListener('submit', function (e) {
    var form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    var f = form.getAttribute('data-form');
    if (f === 'signup') doSignup();
    else if (f === 'login') doLogin();
    else if (f === 'storage' || f === 'tyre' || f === 'rescue') { var rq = readRequest(f); if (rq.error) showProblem(rq); else askSure(f); }
    else if (f === 'ready') doReady(form.getAttribute('data-id'));
    else if (f === 'delete') doDeleteCloud();
    else if (f === 'names') doNames();
    else if (f === 'prices') doPrices();
    else if (f === 'place') doPlace();
  });
  function doPlace() {
    var user = me(), er = document.getElementById('pl-err');
    if (!user || user.role !== 'host') return;
    var pl = readPlace('pf');
    if (pl.error) { er.textContent = t(pl.error); focusEl(pl.focus); return; }
    var keep = typedIn('prices');   // prices typed but not saved yet stay in their boxes
    setPlace(user, pl);
    save(); render(); putBack(keep);
    toast(told('pl.saved'));
  }
  // the values typed in one profile form, to put back after the screen is redrawn
  function typedIn(form) {
    var vals = {};
    app.querySelectorAll('form[data-form=' + form + '] input[id], form[data-form=' + form + '] select[id]').forEach(function (el) { vals[el.id] = el.value; });
    return vals;
  }
  function putBack(vals) {
    Object.keys(vals).forEach(function (id) { var el = document.getElementById(id); if (el) el.value = vals[id]; });
    app.querySelectorAll('select[data-place]').forEach(syncPlace);
    app.querySelectorAll('select[data-offer-for]').forEach(syncOfferFor);
  }
  function doPrices() {
    var user = me(), er = document.getElementById('pr-err');
    if (!user || user.role !== 'host') return;
    var pr = readPrices('pf', user.services || []), of = readOffer('pf', user.offer);
    var fail = pr.error ? pr : of.error ? of : null;
    if (fail) { er.textContent = t(fail.error, { m: CONFIG.OFFERS.maxPct }); focusEl(fail.focus); return; }
    var keep = typedIn('place');   // a place typed but not saved yet stays in its boxes
    user.prices = Object.assign({}, user.prices || {}, pr.prices);
    user.offer = of.offer;
    pricesDirty = false;
    save(); render(); putBack(keep);
    toast(told('pr.saved'));
  }
  function doNames() {
    var user = me(), names = readNames('pf');
    if (!user) return;
    if (names.error) { document.getElementById('err').textContent = t(names.error); focusEl(names.focus); return; }
    user.nameEn = names.en; user.nameAr = names.ar;
    user.name = N.hasArabic(user.name) ? names.ar : names.en;
    nameCache = {};
    nameEditArmed = false;
    save(); render();
    toast(t('pf.nameSaved'));
  }
  function doDeleteCloud() {
    var pass = document.getElementById('del-pass').value;
    if (!cloud) { document.getElementById('err').textContent = t('err.net'); return; }
    busy(true);
    cloud.deleteAccount(db, pass).then(function () { busy(false); deleteArmed = false; go('welcome'); }, function (code) {
      busy(false);
      var box = document.getElementById('err');
      if (box) box.textContent = t(code === 'login' ? 'err.login' : code === 'tooMany' ? 'err.tooMany' : 'err.net');
    });
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvent = e; if (route()[0] === 'profile') render(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});

  // ---------------- shared mode (Firebase) ----------------
  var FORM_PAGES = ['signup', 'login', 'storage', 'ready', 'tyre', 'rescue'];
  function refresh() {
    // new data from another phone: redraw, unless the person is filling in a form
    var page = route()[0] || '';
    // on a form, only the price list follows: businesses joining, changing prices or switching to busy
    // (if the form isn't on the screen yet, because the page was opened again on it, draw it now)
    if (FORM_PAGES.indexOf(page) >= 0 && app.querySelector('form[data-form]')) { refreshPrices(); return; }
    if (page === 'profile' && (deleteArmed || nameEditArmed || pricesDirty)) return;
    var el = document.activeElement;
    // someone choosing where they are going or until when: wait until they are done
    if (el && el.hasAttribute && el.hasAttribute('data-out')) { redrawLater = true; return; }
    // someone typing in a box on this screen keeps their place in it
    var id = el && el.tagName === 'TEXTAREA' ? el.id : '', at = id ? el.selectionStart : 0;
    render();
    var again = id ? document.getElementById(id) : null;
    if (again) { again.focus({ preventScroll: true }); try { again.setSelectionRange(at, at); } catch (e) {} }
  }
  // where someone went isn't kept: their own phone deletes an outing a week after it ended
  function tidyOutings(list) {
    list.forEach(function (o) { if (o.userId === db.session && o.back && Date.now() - Date.parse(o.back) > 7 * 864e5) cloud.remove('outings', o.id); });
  }
  function checkProfile() {
    // signed in, every account loaded, but this account has no details: sign out cleanly
    if (db.session && cloudState.usersLoaded && !me() && cloud && !cloud.busy()) {
      flash = 'err.profile';
      cloud.logOut();
    }
  }
  if (CLOUD_ON) {
    import('./cloud.js').then(function (m) {
      cloud = m.start(CONFIG.FIREBASE, {
        onAuth: function (userId) {
          cloudState.authKnown = true;
          if ((userId || null) !== (db.session || null)) { clearLive(); cloudState.noOutings = false; }
          if (!userId) {
            forgetHelpers();
            db.session = null;
            SHARED_COLS.forEach(function (k) { db[k] = []; });
            cloudState.usersLoaded = false;
          } else if (userId !== db.session) {
            db.session = userId;
            cloudState.usersLoaded = false;
          }
          render();
        },
        onData: function (col, list, cached) {
          var notes = liveNotes(col, list, cached);
          db[col] = list;
          // with no signal Firebase hands over an empty copy: that isn't "no such account", so keep waiting
          if (col === 'users' && (!cached || me())) { cloudState.usersLoaded = true; checkProfile(); }
          if (col === 'users' && !cached) { saveHelpers(list); publishCard(); }
          if (col === 'outings' && !cached) tidyOutings(list);
          refresh();
          if (notes.length) liveAlert(notes);
        },
        onProfile: function (p) {
          db.users = db.users.filter(function (u) { return u.id !== p.id; }).concat([p]);
        },
        // the newest database rules aren't published yet: leave "Back by" out instead of showing errors
        onOff: function () { cloudState.noOutings = true; refresh(); },
        // a change has reached the database, or is taking long: the screens that say "sent" follow
        onSent: function (long) { if (long || route()[0] === 'done') refresh(); },
        onError: function (code) { toast(t(code === 'setup' ? 'err.setup' : code === 'late' ? 'err.late' : 'err.net'), code === 'late' ? 6000 : 0); }
      });
    }).catch(function () { cloudState.failed = true; render(); });
    // still waiting after a few seconds: show the saved helpers' numbers instead of only "Loading"
    setTimeout(function () { if (waiting()) { cloudState.slow = true; render(); } }, 7000);
    ['online', 'offline'].forEach(function (e) { window.addEventListener(e, function () { if (me()) refresh(); }); });
  }
  // two phones: hear what the other phone saved, and show it like an update from another phone
  function hearOther() {
    var text = null, d = null, notes = [];
    try { text = localStorage.getItem(KEY); d = JSON.parse(text); } catch (e) {}
    if (!d || text === lastText) return;
    lastText = text;
    LIVE_COLS.forEach(function (c) { notes = notes.concat(liveNotes(c, d[c] || [], false)); });
    SHARED_COLS.forEach(function (k) { db[k] = d[k] || []; });
    refresh();
    if (notes.length) liveAlert(notes);
  }
  if (PHONE) {
    lastText = sharedText(); markSeen();
    // "Skip to the train": the visitor's phone opens on the buggy that is already in storage
    if (PHONE === 'visitor' && !route()[0] && db.storage.length) location.hash = '#/requests';
    window.addEventListener('storage', function (e) { if (e.key === KEY) hearOther(); });
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.dhafraDock === 'look') hearOther();
      if (e.data.dhafraDock === 'time') { readSkip(); hearOther(); render(); showAsk(); }
      if (e.data.dhafraDock === 'shown') showAsk();
    });
  }

  render();
  if (DEMO) seedDemo().then(function () { render(); });
})();
