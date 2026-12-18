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
  var KEY = DEMO ? 'dhafraDock.demo' : 'dhafraDock.v2';
  var app = document.getElementById('app');
  var CLOUD_ON = !DEMO && !!(CONFIG.FIREBASE && CONFIG.FIREBASE.apiKey && CONFIG.FIREBASE.projectId);
  // the demo's sample businesses: the suggested prices, and an opening offer on the second
  var DEMO_PASS = 'demo123';
  var DEMO_HOSTS = [
    { phone: '+971500000001', nameEn: 'Garage (sample)', nameAr: 'كراج (تجريبي)', area: 'liwa', services: ['storage', 'tyre', 'rescue'] },
    { phone: '+971500000002', nameEn: 'Tyres (sample)', nameAr: 'إطارات (تجريبي)', area: 'hameem', services: ['tyre', 'rescue'], offer: { pct: 20 } }
  ];
  var cloud = null;                       // the shared-mode connection, once loaded
  var cloudState = { authKnown: false, usersLoaded: false, failed: false };
  var flash = '';                         // a message to show once on the welcome or login screen
  var db = CLOUD_ON ? cloudBlank() : load();
  var reqTab = 'storage';
  var rescueLoc = null;
  var deleteArmed = false;
  var nameEditArmed = false;
  var nameTyped = {};                     // sign-up name boxes the person typed in themselves
  var reviewDraft = {};                   // request id -> { stars, text, open } while a review is being written
  var askTimer = null;                    // redraws a host's list when a request offered to another host opens up
  var pvSort = 'price';                   // how the price list on a request form is sorted
  var pricesDirty = false;                // a host is changing their prices: don't redraw over it
  var installEvent = null;

  function blank() { return { lang: null, session: null, users: [], storage: [], tyres: [], rescues: [], photos: [] }; }
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.users)) { var b = blank(); Object.keys(b).forEach(function (k) { if (d[k] === undefined) d[k] = b[k]; }); return d; }
    } catch (e) {}
    return blank();
  }
  function cloudBlank() {
    var b = blank();
    try { b.lang = localStorage.getItem(KEY + '.lang') || null; } catch (e) {}
    return b;
  }
  function save() {
    if (CLOUD_ON) {
      try { localStorage.setItem(KEY + '.lang', db.lang || ''); } catch (e) {}
      if (cloud) cloud.push(db);
      return true;
    }
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { return false; }
  }

  // ---------------- helpers ----------------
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
  function now() { return new Date().toISOString(); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  // the next full hour, as a date-time box value (an hour after 11 pm falls on the next day)
  function nowLocal() { var d = new Date(Date.now() + 3600e3); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':00'; }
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
      .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  }
  function jobsDone(hostId) {
    return db.storage.filter(function (b) { return b.hostId === hostId && b.status === 'ready'; }).length +
      db.tyres.filter(function (x) { return x.hostId === hostId && x.status === 'done'; }).length +
      db.rescues.filter(function (x) { return x.helperId === hostId && x.status === 'done'; }).length;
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
  var PRICE_FIELDS = { storage: ['day', 'month', 'festival'], tyre: ['deflate', 'inflate', 'both'], rescue: ['pull', 'tow'] };
  var OPTIONAL_PRICES = ['month', 'festival'];   // empty = the day price for each day
  function suggestedPrices() {
    var m = planById('month'), f = planById('festival'), ty = CONFIG.TYRE_PRICES || {}, rs = CONFIG.RESCUE_PRICES || {};
    return {
      storage: { day: priceNum(CONFIG.STORAGE_DAY_AED), month: m ? priceNum(m.priceAed) : null, festival: f ? priceNum(f.priceAed) : null },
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
    return out;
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
  function askOpen(x) { return !x.askHostId || !x.askUntil || Date.now() >= Date.parse(x.askUntil); }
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
        '<span class="small muted">' + esc(kindName(r.kind) + ' · ' + monthYear(r.date)) + ' · <span class="verified">' + icon('check') + esc(t('rv.verified')) + '</span></span></li>';
    }).join('');
  }

  // ---------------- the price list on the request forms ----------------
  function quoteHtml(q) {
    if (q.price === null) return '<span class="q-price"><b>' + esc(t('price.tbc')) + '</b></span>';
    return '<span class="q-price">' + (q.pct ? '<s>' + esc(aed(q.list)) + '</s>' : '') + '<b>' + esc(q.price === 0 ? t('price.free') : aed(q.price)) + '</b></span>';
  }
  function providerRow(h, suggested, sel) {
    var u = h.user, rv = reviewsOf(u.id);
    var bits = [h.n ? t('rate.avg', { r: h.avg.toFixed(1), n: h.n }) : t('sp.noReviews')];
    if (h.dist !== null) bits.push(h.dist < 1 ? t('sp.kmNear') : t('sp.km', { d: Math.round(h.dist) }));
    if (h.jobs) bits.push(t('sp.jobs', { j: h.jobs }));
    var tags = (suggested ? '<span class="tag">' + esc(t('sp.pick')) + '</span>' : '') +
      (h.fresh ? '<span class="tag new">' + esc(t('sp.new')) + '</span>' : '') +
      (h.q.pct ? '<span class="tag offer">' + esc(t('sp.off', { n: h.q.pct })) + '</span>' : '');
    return '<label class="option pick-opt"><input type="radio" name="pv" id="pv-' + esc(u.id) + '" value="' + esc(u.id) + '"' + (sel === u.id ? ' checked' : '') + '>' +
      '<div class="avatar sm">' + esc(initials(nameOf(u))) + '</div>' +
      '<div class="grow"><span class="pick-name"><b>' + esc(firstName(nameOf(u)) + ' · ' + hostShort(u)) + '</b>' + tags + '</span>' +
      '<small>' + esc(bits.join(' · ')) + '</small></div>' + quoteHtml(h.q) + '</label>' +
      (rv.length ? '<details class="reviews"><summary>' + esc(t('sp.reviews', { n: rv.length })) + '</summary><ul>' + reviewItems(rv, 3) + '</ul></details>' : '');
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
    return { place: rescueLoc, name: t('pv.you'), opt: radio('rsKind') || 'pull' };
  }
  // the list of businesses with their prices, the suggestion and its reasons. Nothing is chosen
  // for the visitor: keep is only set when the list redraws on the same form, to keep their choice.
  function priceBox(service, keep) {
    var ctx = formContext(service), list = providers(service, ctx.place, ctx.opt);
    var was = keep ? document.querySelector('#pv-box input[name=pv]:checked') : null, sel = was ? was.value : '';
    var head = '<div class="pick-head"><h3>' + icon('tag') + esc(t('pv.title')) + '</h3><details class="how"><summary>' + esc(t('sp.how')) + '</summary>' +
      '<p class="small">' + esc(t('sp.howD')) + '</p></details></div>';
    var open = '<div class="pick" id="pv-box" data-service="' + service + '">' + head;
    if (!list.length) return open + '<p class="small muted" style="margin:0">' + esc(t(service === 'rescue' ? 'pv.noneRescue' : 'pv.none')) + '</p></div>';
    var sg = suggestion(list, service, ctx.name), first = pvSort === 'distance' ? byDistance : pvSort === 'reviews' ? byReviews : byPrice;
    var sorted = list.slice().sort(function (a, b) { return first(a, b) || byPrice(a, b) || byDistance(a, b) || String(a.user.id).localeCompare(String(b.user.id)); });
    var card = '';
    if (sg) {
      var sh = list.filter(function (h) { return h.user.id === sg.id; })[0];
      card = '<div class="suggest"><p class="s-head">' + icon('spark') + '<span>' + esc(t('sp.suggests', { n: firstName(nameOf(sh.user)) + ' · ' + hostShort(sh.user) })) + '</span></p>' +
        '<ul class="why-list">' + sg.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' +
        '<p class="small muted" style="margin:4px 0 0">' + esc(t('sp.onlySuggest')) + '</p></div>';
    }
    var sorts = list.length > 1 ? '<div class="chips" role="group" aria-label="' + esc(t('pv.sort')) + '"><span class="small muted">' + esc(t('pv.sort')) + '</span>' +
      ['price', 'distance', 'reviews'].map(function (k) {
        return '<button type="button" class="chip' + (pvSort === k ? ' on' : '') + '" data-act="pv-sort" data-v="' + k + '" aria-pressed="' + (pvSort === k) + '">' + esc(t('pv.by.' + k)) + '</button>';
      }).join('') + '</div>' : '';
    var any = service === 'rescue'
      ? '<label class="option pick-opt"><input type="radio" name="pv" id="pv-any" value="*"' + (sel === '*' ? ' checked' : '') + '><div class="o-icon">' + icon('rescue') + '</div>' +
        '<div class="grow"><b>' + esc(t('pv.any')) + '</b><small>' + esc(t('pv.anyD', { r: priceRange(list) })) + '</small></div></label>'
      : '';
    return open + card + sorts + '<div class="options">' +
      sorted.map(function (h) { return providerRow(h, sg && sg.id === h.user.id, sel); }).join('') + any + '</div>' +
      '<p class="small muted" style="margin:10px 0 0">' + esc(t('pv.note')) + '</p></div>';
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
  // The business the visitor chose and the price they agreed, to save with the request:
  // {} when it goes to every business (or nobody offers it yet), null after showing an error.
  function chosenFor(service, opt) {
    var box = document.getElementById('pv-box'), el = document.querySelector('input[name=pv]:checked'), err = document.getElementById('err');
    if (!box || !box.querySelector('input[name=pv]')) return {};
    if (!el) { err.textContent = t('err.pickHost'); box.scrollIntoView({ block: 'center' }); return null; }
    if (el.value === '*') return {};
    var u = userById(el.value);
    if (!u || u.role !== 'host') { refreshPrices(); err.textContent = t('err.pickHost'); return null; }
    if (!taking(u)) { refreshPrices(); err.textContent = t('err.hostBusy'); return null; }
    var q = quote(u, service, opt), out = { toHostId: u.id };
    if (q.price !== null) { out.priceAed = q.price; out.listAed = q.list; if (q.pct) out.offerPct = q.pct; }
    return out;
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
  function bookingNotes(x, hostView) {
    var out = '';
    if (x.status !== 'cancelled') {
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
    return '<div class="points-card">' + icon('gift') + '<div><b>' + esc(t('pt.title') + ': ' + t('pt.have', { b: p.balance })) + '</b>' +
      '<span>' + esc(need <= 0 ? t('pt.ready', { a: aed(R.voucherAed) }) : t('pt.more', { m: need, a: aed(R.voucherAed), p: R.pointsPerReview })) + '</span></div></div>';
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
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    list: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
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
    truck: '<path d="M2 16V7h11v9"/><path d="M13 10h4l4 4v2h-8"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/>',
    tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  // ---------------- routing ----------------
  function go(path) { if (location.hash === '#/' + path) render(); else location.hash = '#/' + path; }
  function route() { return (location.hash || '').replace(/^#\/?/, '').split('/'); }
  window.addEventListener('hashchange', function () { deleteArmed = false; nameEditArmed = false; nameTyped = {}; pricesDirty = false; delete placeLoc.st; delete placeLoc.ty; render(true); });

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
    else if (!user) view = page === 'signup' ? screenSignup() : page === 'login' ? screenLogin() : screenWelcome();
    else if (page === 'stats') view = screenStats();
    else if (user.role === 'host') {
      view = page === 'vehicles' ? screenHostVehicles(user) : page === 'profile' ? screenProfile(user) : screenHostHome(user);
    } else {
      view = page === 'services' ? screenServices()
        : page === 'storage' ? screenStorage()
        : page === 'ready' ? screenReady(r[1])
        : page === 'tyre' ? screenTyre()
        : page === 'rescue' ? screenRescue()
        : page === 'requests' ? screenRequests(user)
        : page === 'profile' ? screenProfile(user)
        : page === 'done' ? screenDone(r[1], r[2])
        : screenHome(user);
    }
    baseTitle = (view.title ? view.title + ' · ' : '') + t('app.name');
    showTitle();

    if (view.plain) { app.innerHTML = view.body; }
    else {
      var top = '<header class="topbar">' +
        (view.back ? '<a class="icon-btn" href="#/' + view.back + '" aria-label="' + esc(t('common.back')) + '">' + icon('back', 'flip') + '</a><h1>' + esc(view.title) + '</h1>'
          : '<div class="brand-mini"><img src="icons/icon-192.png" alt=""><b>' + esc(view.title || t('app.name')) + '</b></div>') +
        '<button class="lang-pill" type="button" data-act="toggle-lang" lang="' + (lang === 'ar' ? 'en' : 'ar') + '">' + esc(t('lang.switch')) + '</button></header>';
      app.innerHTML = top + '<main class="' + (view.tabs ? '' : 'no-tabs') + '">' + view.body + '</main>' + (view.tabs ? tabs(user, view.tab) : '');
    }
    if (scrollTop) window.scrollTo(0, 0);
    if (view.after) view.after();
  }

  function tabs(user, active) {
    var items = user.role === 'host'
      ? [['home', 'wrench', 'nav.jobs'], ['vehicles', 'car', 'nav.vehicles'], ['profile', 'user', 'nav.profile']]
      : [['home', 'home', 'nav.home'], ['services', 'grid', 'nav.services'], ['requests', 'list', 'nav.requests'], ['profile', 'user', 'nav.profile']];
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
    toastEl.hidden = false;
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
  var lastSeen = {};   // collection -> { items: { id: { status, by } }, cached } from the previous update
  function liveNotes(col, list, cached) {
    var prev = lastSeen[col], user = me(), notes = [], items = {};
    list.forEach(function (x) { items[x.id] = { status: x.status, by: x.hostId || x.helperId || '' }; });
    lastSeen[col] = { items: items, cached: !!cached };
    // the first update, or one after an offline copy, only sets the starting point
    if (!prev || prev.cached || !user || ['storage', 'tyres', 'rescues'].indexOf(col) < 0) return notes;
    list.forEach(function (x) {
      var before = prev.items[x.id];
      if (user.role === 'host') {
        if (before) return;   // only brand-new requests
        var chose = x.toHostId === user.id || x.askHostId === user.id;
        if (col === 'rescues' && x.status === 'open' && (x.toHostId ? x.toHostId === user.id : offers(user, 'rescue') && taking(user))) notes.push(t(chose ? 'live.chosenRescue' : 'live.rescue'));
        else if (col === 'storage' && x.status === 'requested' && offers(user, 'storage') && visibleTo(x, user)) notes.push(t(chose ? 'live.chosen' : 'live.storage'));
        else if (col === 'tyres' && x.status === 'booked' && !x.hostId && offers(user, 'tyre') && visibleTo(x, user)) notes.push(t(chose ? 'live.chosen' : 'live.tyre'));
        return;
      }
      if (x.userId !== user.id || !before) return;
      var by = x.hostId || x.helperId || '';
      if (x.status === before.status && by === before.by) return;
      var helper = userById(by);
      if (x.status === 'declined' && before.status !== 'declined') {
        var to = userById(x.toHostId);
        notes.push(t('live.declined', { n: to ? firstName(nameOf(to)) : t('sp.host') }));
      }
      else if (col === 'rescues' && x.status === 'onway') notes.push(t('live.onway', { n: helper ? firstName(nameOf(helper)) : t('live.helper') }));
      else if (col === 'storage' && x.status === 'stored' && before.status === 'requested') notes.push(t('live.stored'));
      else if (col === 'storage' && x.status === 'ready' && before.status !== 'ready') notes.push(t('live.ready'));
      else if (col === 'tyres' && x.status === 'booked' && by && !before.by) notes.push(t('live.tyreAccepted'));
      else if ((col === 'tyres' || col === 'rescues') && x.status === 'done' && before.status !== 'done') notes.push(t('live.done'));
    });
    return notes;
  }
  function clearLive() {
    // someone signed in or out on this phone: forget the last person's updates
    lastSeen = {};
    liveCount = 0;
    clearTimeout(toast.timer);
    toastEl.hidden = true;
    showTitle();
  }
  function liveAlert(notes) {
    var user = me(), urgent = notes.indexOf(t('live.rescue')) >= 0;
    liveCount += notes.length;
    showTitle();
    toast(notes.length === 1 ? notes[0] : t('live.many', { n: notes.length }), 6000,
      user && user.role === 'host' ? 'home' : 'requests', urgent ? 'urgent' : 'info');
    try { if (navigator.vibrate) navigator.vibrate([150, 80, 150]); } catch (e) {}
  }

  // ---------------- shared mode: waiting and loading ----------------
  function waiting() {
    if (!CLOUD_ON) return false;
    if (cloudState.failed) return true;
    if (!cloudState.authKnown) return true;
    return !!db.session && !me() && !cloudState.usersLoaded;
  }
  function screenLoading() {
    return {
      plain: true,
      body: '<div class="splash"><img class="logo" src="icons/icon-192.png" alt=""><h1>' + esc(t('app.name')) + '</h1>' +
        (cloudState.failed
          ? '<p class="tag">' + esc(t('err.cloud')) + '</p><div class="lang-choices"><button type="button" data-act="reload">' + esc(t('retry')) + '</button></div>'
          : '<p class="tag" role="status">' + esc(t('loading')) + '</p>') + '</div>'
    };
  }
  function flashNotice() {
    if (!flash) return '';
    var msg = flash; flash = '';
    return '<div class="notice red">' + icon('alert') + '<span>' + esc(t(msg)) + '</span></div>';
  }
  // demo only: what the demo is, the sample businesses' log-ins, and a way to start again
  function demoNotice() {
    if (!DEMO) return '';
    return '<div class="notice teal">' + icon('info') + '<span>' + esc(t('demo.banner')) +
      ' <button class="btn link" type="button" data-act="demo-reset">' + esc(t('demo.reset')) + '</button></span></div>';
  }
  // demo only: add the sample businesses the first time the demo opens in this browser
  async function seedDemo() {
    if (!DEMO || db.users.length) return;
    for (var i = 0; i < DEMO_HOSTS.length; i++) {
      var h = DEMO_HOSTS[i], salt = uid();
      var u = { id: uid(), role: 'host', name: h.nameEn, nameEn: h.nameEn, nameAr: h.nameAr, phone: h.phone, salt: salt,
        pass: await hashPass(DEMO_PASS, salt), created: now(), area: h.area, services: h.services.slice(), available: true, prices: null };
      if (h.offer) u.offer = { pct: h.offer.pct };
      db.users.push(u);
    }
    save();
  }

  // ---------------- language and welcome ----------------
  function screenLang() {
    return {
      plain: true,
      body: '<div class="splash"><img class="logo" src="icons/icon-192.png" alt="">' +
        '<h1><span>Dhafra Dock</span><span lang="ar">مرسى الظفرة</span></h1>' +
        '<p class="tag">Desert vehicle services in Liwa<br><span lang="ar" dir="rtl">خدمات مركبات الصحراء في ليوا</span></p>' +
        '<p class="lang-title">Choose your language · <span lang="ar">اختر لغتك</span></p>' +
        '<div class="lang-choices"><button type="button" data-act="set-lang" data-v="en">English</button>' +
        '<button type="button" data-act="set-lang" data-v="ar" lang="ar">العربية</button></div></div>'
    };
  }

  function feature(ic, cls, key) {
    return '<div class="feature"><div class="f-icon ' + cls + '">' + icon(ic) + '</div><div><b>' + esc(t(key + '.t')) + '</b><p>' + esc(t(key + '.d')) + '</p></div></div>';
  }
  function screenWelcome() {
    return {
      plain: true,
      body: '<div class="welcome"><div class="welcome-hero">' +
        '<button class="lang-pill" type="button" data-act="toggle-lang">' + esc(t('lang.switch')) + '</button>' +
        '<img class="logo" src="icons/icon-192.png" alt=""><h1>' + esc(t('app.name')) + '</h1><p>' + esc(t('app.tag')) + '</p></div>' +
        '<div class="features">' + feature('garage', 'i-brand', 'welcome.s1') + feature('tyre', 'i-teal', 'welcome.s2') + feature('rescue', 'i-red', 'welcome.s3') + '</div>' +
        '<div class="welcome-actions">' + flashNotice() + demoNotice() + '<a class="btn block" href="#/signup">' + esc(t('welcome.create')) + '</a>' +
        '<a class="btn ghost block" href="#/login">' + esc(t('welcome.login')) + '</a></div></div>'
    };
  }

  // ---------------- sign up and log in ----------------
  function screenSignup() {
    var offers = ['storage', 'tyre', 'rescue'].map(function (o) {
      return '<label class="option check"><input type="checkbox" id="off-' + o + '" value="' + o + '"><span><b>' + esc(t('off.' + o)) + '</b></span></label>';
    }).join('');
    return {
      title: t('su.title'), back: 'welcome',
      body: '<form data-form="signup" novalidate>' +
        '<label class="field"><span>' + esc(t('su.role')) + '</span></label>' +
        '<div class="options" style="margin-top:-6px;margin-bottom:16px">' +
        '<label class="option"><input type="radio" name="role" id="role-visitor" value="visitor"><div class="o-icon">' + icon('car') + '</div><div><b>' + esc(t('su.visitor')) + '</b><small>' + esc(t('su.visitorD')) + '</small></div></label>' +
        '<label class="option"><input type="radio" name="role" id="role-host" value="host"><div class="o-icon">' + icon('garage') + '</div><div><b>' + esc(t('su.host')) + '</b><small>' + esc(t('su.hostD')) + '</small></div></label></div>' +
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
        '<details class="terms"><summary>' + esc(t('su.terms')) + '</summary><p style="margin-top:6px">' + esc(t('su.termsD')) + '</p></details>' +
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
      '<p class="small" id="' + prefix + '-place-status" style="margin:8px 0 4px;color:var(--green);font-weight:600">' + esc(had ? t('pl.located') : '') + '</p>' +
      '<p class="small muted" style="margin:0 0 14px">' + esc(t('pl.locateHint')) + '</p></div>';
  }
  // On the storage and tyre forms: the name of the place the visitor typed, and their location if they share it
  function visitorPlaceBox(prefix, hintKey) {
    return '<div id="' + prefix + '-place-other" hidden>' +
      '<label class="field"><span>' + esc(t('pl.vName')) + '</span><input type="text" id="' + prefix + '-place" maxlength="60" aria-required="true" placeholder="' + esc(t('pl.vNamePh')) + '"></label>' +
      '<button class="btn ghost block" type="button" data-act="place-locate" data-v="' + prefix + '">' + icon('pin') + esc(t('pl.locate')) + '</button>' +
      '<p class="small" id="' + prefix + '-place-status" style="margin:8px 0 4px;color:var(--green);font-weight:600">' + esc(placeLoc[prefix] ? t('pl.located') : '') + '</p>' +
      '<p class="small muted" style="margin:0 0 14px">' + esc(t(hintKey)) + '</p></div>';
  }
  function syncTyrePlace() {
    var box = document.getElementById('ty-place-other'), el = document.querySelector('input[name=point]:checked');
    if (box) box.hidden = !el || el.value !== 'other';
  }
  // the place a visitor typed: { placeName, placeLat?, placeLon? }, or null after showing the error
  function readVisitorPlace(prefix) {
    var box = document.getElementById(prefix + '-place'), name = box.value.replace(/\s+/g, ' ').trim();
    if (!name) { document.getElementById('err').textContent = t('err.vPlace'); box.focus(); return null; }
    var out = { placeName: name }, g = placeLoc[prefix];
    if (g) { out.placeLat = Math.round(g.lat * 1e5) / 1e5; out.placeLon = Math.round(g.lon * 1e5) / 1e5; }
    return out;
  }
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
    var st = document.getElementById(prefix + '-place-status'), fail = prefix === 'st' || prefix === 'ty' ? 'pl.vLocFail' : 'pl.locFail';
    if (!st) return;
    if (!navigator.geolocation) { st.style.color = 'var(--red)'; st.textContent = t(fail); return; }
    st.style.color = 'var(--muted)'; st.textContent = t('pl.locWait');
    navigator.geolocation.getCurrentPosition(function (pos) {
      placeLoc[prefix] = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      var s2 = document.getElementById(prefix + '-place-status');
      if (s2) { s2.style.color = 'var(--green)'; s2.textContent = t('pl.located'); }
      refreshPrices();   // distances from each business to this place
    }, function () {
      var s2 = document.getElementById(prefix + '-place-status');
      if (s2) { s2.style.color = 'var(--red)'; s2.textContent = t(fail); }
    }, { enableHighAccuracy: true, timeout: 12000 });
  }
  // A host's price boxes, one group per service. values: pricesOf(user), or the suggested prices.
  function priceInputs(prefix, services, values, hideUnchecked) {
    return ['storage', 'tyre', 'rescue'].filter(function (sv) { return hideUnchecked || services.indexOf(sv) >= 0; }).map(function (sv) {
      return '<fieldset class="prices" id="' + prefix + '-pr-' + sv + '"' + (services.indexOf(sv) < 0 ? ' hidden' : '') + '><legend>' + esc(t('off.' + sv)) + '</legend>' +
        PRICE_FIELDS[sv].map(function (k) {
          var v = values[sv][k], opt = OPTIONAL_PRICES.indexOf(k) >= 0, id = prefix + '-' + sv + '-' + k;
          return '<label class="field price-f"><span>' + esc(t('pr.' + sv + '.' + k)) + '</span>' +
            '<span class="unit-in"><input type="number" id="' + id + '" min="0" max="100000" step="1" inputmode="numeric" value="' + (v === null ? '' : esc(v)) + '"' + (opt ? '' : ' aria-required="true"') + '><i>' + esc(t('pr.aed')) + '</i></span>' +
            (opt ? '<small class="hint">' + esc(t('pr.optional')) + '</small>' : '') + '</label>';
        }).join('') + '</fieldset>';
    }).join('');
  }
  // the special offer: how much off, and for how long (1 day, 1 week, 1 month, or until turned off)
  var OFFER_DAYS = { day: 1, week: 7, month: 30 };
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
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
    var o = { pct: Number(raw) };
    if (until) o.until = until;
    return { offer: o };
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
      cloud.signUp(phone, pass, profile).then(function () { busy(false); go('home'); }, function (code) {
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
    go('home');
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
      cloud.logIn(phone, pass).then(function () { busy(false); go('home'); }, function (code) {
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
    go('home');
  }

  // ---------------- visitor: home and services ----------------
  function mine(list, user) { return list.filter(function (x) { return x.userId === user.id; }); }
  function svcCard(href, ic, cls, key, wide) {
    return '<a class="svc' + (wide ? ' wide' : '') + '" href="#/' + href + '"><div class="v-icon ' + cls + '">' + icon(ic) + '</div><div><b>' + esc(t(key + '.t')) + '</b><br><small>' + esc(t(key + '.d')) + '</small></div></a>';
  }
  function sosCard() {
    return '<a class="sos" href="#/rescue"><div class="s-icon">' + icon('rescue') + '</div><div><b>' + esc(t('sos.t')) + '</b><span>' + esc(t('sos.d')) + '</span></div><span class="go">' + esc(t('sos.btn')) + '</span></a>';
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
      .concat(mine(db.storage, user).filter(function (b) { return b.status === 'requested'; }).map(function (b) { return storageItem(b, false); }))
      .concat(mine(db.tyres, user).filter(function (x) { return x.status === 'booked'; }).map(function (x) { return tyreItem(x, false); }))
      .concat(mine(db.rescues, user).filter(function (x) { return x.status === 'open' || x.status === 'onway'; }).map(function (x) { return rescueItem(x, false); }))
      .concat(declinedFor(user));
    return {
      tabs: true, tab: 'home', title: t('app.name'),
      body: '<div class="hello"><h2>' + esc(t('home.hi', { n: firstName(nameOf(user)) })) + '</h2><p class="muted">' + esc(t('home.sub')) + '</p></div>' +
        sosCard() + pointsCard(user) +
        '<div class="section-title"><h3>' + esc(t('svc.title')) + '</h3></div>' +
        '<div class="svc-grid">' + svcCard('storage', 'garage', 'i-brand', 'svc.storage') + svcCard('tyre', 'tyre', 'i-teal', 'svc.tyre') + '</div>' +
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
        svcCard('storage', 'garage', 'i-brand', 'svc.storage', true) +
        svcCard('tyre', 'tyre', 'i-teal', 'svc.tyre', true) +
        svcCard('rescue', 'rescue', 'i-red', 'svc.rescue', true) + '</div>'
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
  // {vehicle, vehicleOther} from a vehicle field, or null after showing the error
  function readVehicle(id) {
    var v = document.getElementById(id).value;
    if (v !== 'other') return { vehicle: v };
    var box = document.getElementById(id + '-other'), text = box.value.replace(/\s+/g, ' ').trim();
    if (!text) { document.getElementById('err').textContent = t('err.vehOther'); box.focus(); return null; }
    return { vehicle: v, vehicleOther: text };
  }

  function screenStorage() {
    return {
      title: t('st.title'), back: 'home',
      body: '<p class="muted">' + esc(t('st.lead')) + '</p><form data-form="storage" novalidate>' +
        vehicleField('st-vehicle', 'st.vehicle') +
        '<label class="field"><span>' + esc(t('st.nick')) + '</span><input type="text" id="st-nick" placeholder="' + esc(t('st.nickPh')) + '"></label>' +
        '<label class="field"><span>' + esc(t('st.loc')) + '</span><select id="st-loc" data-place="st">' + options(locIds(), locName) +
        '<option value="other">' + esc(t('pl.other')) + '</option></select>' +
        '<small class="hint loc-dir" id="st-loc-dir">' + dirLink(CONFIG.LOCATIONS[0]) + '<span>' + esc(t('st.locHint')) + '</span></small></label>' +
        visitorPlaceBox('st', 'pl.vLocateHint') +
        '<label class="field"><span>' + esc(t('st.plan')) + '</span><select id="st-plan">' + options(planIds(), planOption) + '</select></label>' +
        '<label class="field" id="st-days-f" hidden><span>' + esc(t('st.days')) + '</span>' +
        '<input type="number" id="st-days" min="1" max="365" step="1" inputmode="numeric" aria-required="true">' +
        '<small class="hint" id="st-days-total">' + esc(t('st.daysHint')) + '</small></label>' +
        '<label class="field"><span>' + esc(t('st.start')) + '</span><input type="date" id="st-start" value="' + todayStr() + '" min="' + todayStr() + '"></label>' +
        priceBox('storage') + voucherField() +
        '<p class="small muted">' + esc(t('pay.direct')) + '</p>' +
        '<button class="btn block" type="submit">' + esc(t('st.submit')) + '</button><p class="err" id="err" role="alert"></p></form>'
    };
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
  function doStorage() {
    var veh = readVehicle('st-vehicle');
    if (!veh) return;
    var plan = document.getElementById('st-plan').value, days = null;
    if (plan === 'other') {
      days = readDays();
      if (!days) { document.getElementById('err').textContent = t('err.days'); focusEl('st-days'); return; }
    }
    var start = document.getElementById('st-start').value;
    if (!start) { document.getElementById('err').textContent = t('err.date'); return; }
    var where = document.getElementById('st-loc').value, place = {};
    if (where === 'other') { place = readVisitorPlace('st'); if (!place) return; }
    var chosen = chosenFor('storage', { plan: plan, days: days });
    if (!chosen) return;
    var voucher = voucherFor(chosen.priceAed);
    if (voucher === false) { document.getElementById('err').textContent = t('pt.noPrice'); return; }
    var b = Object.assign({
      id: uid(), userId: db.session,
      nickname: document.getElementById('st-nick').value.trim(), location: where,
      plan: plan, start: start, status: 'requested', created: now()
    }, place, veh, chosen, voucher || {});
    if (days) b.days = days;
    db.storage.push(b); save();
    go('done/storage/' + b.id);
  }

  function screenReady(id) {
    var b = db.storage.find(function (x) { return x.id === id && x.userId === db.session; });
    if (!b) return screenHome(me());
    return {
      title: t('rd.title'), back: 'home',
      body: '<div class="item"><div class="item-head"><div class="v-icon i-brand">' + icon('garage') + '</div><div class="grow"><b>' + esc(b.nickname || vehLabel(b)) + '</b><span class="meta">' + esc(spotOf('storage', b).name) + '</span></div>' + pill(b.status) + '</div></div>' +
        '<p class="muted">' + esc(t('rd.lead')) + '</p><form data-form="ready" data-id="' + esc(b.id) + '" novalidate>' +
        '<label class="field"><span>' + esc(t('rd.when')) + '</span><input type="date" id="rd-date" value="' + todayStr() + '" min="' + todayStr() + '"></label>' +
        '<label class="checkline"><input type="checkbox" id="rd-deliver"><span>' + esc(t('rd.deliver')) + '</span></label>' +
        '<label class="field" id="campField" hidden><span>' + esc(t('rd.camp')) + '</span><input type="text" id="rd-camp" maxlength="80"></label>' +
        // Coming by train: the host brings the vehicle to Liwa station
        '<button class="btn ghost block" type="button" data-act="ready-station">' + icon('pin') + esc(t('rd.station.btn')) + '</button>' +
        '<p class="small muted" style="margin:8px 0 16px">' + esc(t('rd.station.hint')) + '</p>' +
        '<button class="btn block" type="submit">' + esc(t('rd.submit')) + '</button><p class="err" id="err" role="alert"></p></form>'
    };
  }
  function doReady(id) {
    var b = db.storage.find(function (x) { return x.id === id; });
    var date = document.getElementById('rd-date').value;
    if (!date) { document.getElementById('err').textContent = t('err.date'); return; }
    b.readyFor = date;
    b.deliverTo = document.getElementById('rd-deliver').checked ? document.getElementById('rd-camp').value.trim() : '';
    b.status = 'preparing';
    save();
    go('done/ready/' + b.id);
  }

  function screenTyre() {
    var points = CONFIG.TYRE_POINTS.map(function (p, i) {
      return '<label class="option"><input type="radio" name="point" id="ty-' + p.id + '" value="' + p.id + '"' + (i === 0 ? ' checked' : '') + '><div class="o-icon">' + icon('pin') + '</div><div><b>' + esc(p[lang] || p.en) + '</b>' + dirLink(p) + '</div></label>';
    }).join('') +
      '<label class="option"><input type="radio" name="point" id="ty-other" value="other"><div class="o-icon">' + icon('pin') + '</div><div><b>' + esc(t('pl.other')) + '</b><small>' + esc(t('ty.otherD')) + '</small></div></label>';
    var services = ['deflate', 'inflate', 'both'].map(function (s, i) {
      var from = fromPrice('tyre', s);
      return '<label class="option"><input type="radio" name="tyreSvc" id="tys-' + s + '" value="' + s + '"' + (i === 0 ? ' checked' : '') + '><div><b>' + esc(t('ty.' + s)) + '</b>' + (from ? '<small>' + esc(from) + '</small>' : '') + '</div></label>';
    }).join('');
    return {
      title: t('ty.title'), back: 'home',
      body: '<p class="muted">' + esc(t('ty.lead')) + '</p><form data-form="tyre" novalidate>' +
        '<label class="field"><span>' + esc(t('ty.point')) + '</span></label><div class="options" style="margin:-6px 0 6px">' + points + '</div>' +
        visitorPlaceBox('ty', 'ty.otherHint') +
        '<p class="small muted" style="margin:0 0 16px">' + esc(t('ty.sample')) + '</p>' +
        '<label class="field"><span>' + esc(t('ty.service')) + '</span></label><div class="options" style="margin:-6px 0 16px">' + services + '</div>' +
        vehicleField('ty-vehicle', 'ty.vehicle', '4x4') +
        '<label class="field"><span>' + esc(t('ty.when')) + '</span><input type="datetime-local" id="ty-when" value="' + nowLocal() + '"></label>' +
        '<div class="notice amber">' + icon('info') + '<span>' + esc(t('ty.safety')) + '</span></div>' +
        priceBox('tyre') + voucherField() +
        '<p class="small muted">' + esc(t('pay.direct')) + '</p>' +
        '<button class="btn block teal" type="submit">' + esc(t('ty.submit')) + '</button><p class="err" id="err" role="alert"></p></form>'
    };
  }
  function doTyre() {
    var veh = readVehicle('ty-vehicle');
    if (!veh) return;
    var when = document.getElementById('ty-when').value;
    if (!when) { document.getElementById('err').textContent = t('err.date'); return; }
    var service = document.querySelector('input[name=tyreSvc]:checked').value;
    var point = document.querySelector('input[name=point]:checked').value, place = {};
    if (point === 'other') { place = readVisitorPlace('ty'); if (!place) return; }
    var chosen = chosenFor('tyre', service);
    if (!chosen) return;
    var voucher = voucherFor(chosen.priceAed);
    if (voucher === false) { document.getElementById('err').textContent = t('pt.noPrice'); return; }
    var x = Object.assign({
      id: uid(), userId: db.session, point: point,
      service: service, when: when, status: 'booked', created: now()
    }, place, veh, chosen, voucher || {});
    db.tyres.push(x); save();
    go('done/tyre/' + x.id);
  }

  function screenRescue() {
    var locText = rescueLoc ? t('rs.locOk', { c: rescueLoc.lat.toFixed(5) + ', ' + rescueLoc.lon.toFixed(5) }) : '';
    return {
      title: t('rs.title'), back: 'home',
      body: '<div class="notice red">' + icon('alert') + '<span><b>' + esc(t('rs.emergency')) + '</b></span></div>' +
        '<form data-form="rescue" novalidate>' +
        '<label class="field"><span>' + esc(t('rs.loc')) + '</span></label>' +
        '<button class="btn ghost block" type="button" data-act="locate">' + icon('pin') + esc(t('rs.useLoc')) + '</button>' +
        '<p class="small" id="locStatus" style="margin:8px 0 14px;color:var(--green);font-weight:600">' + esc(locText) + '</p>' +
        '<label class="field"><span>' + esc(t('rs.kind')) + '</span></label><div class="options" style="margin:-6px 0 16px">' +
        ['pull', 'tow'].map(function (k, i) {
          var from = fromPrice('rescue', k);
          return '<label class="option"><input type="radio" name="rsKind" id="rsk-' + k + '" value="' + k + '"' + (i === 0 ? ' checked' : '') + '><div class="o-icon">' + icon(k === 'tow' ? 'truck' : 'rescue') + '</div>' +
            '<div><b>' + esc(t('rs.' + k)) + '</b><small>' + esc(t('rs.' + k + 'D')) + (from ? ' · ' + esc(from) : '') + '</small></div></label>';
        }).join('') + '</div>' +
        '<label class="field"><span>' + esc(t('rs.landmark')) + '</span><input type="text" id="rs-landmark" placeholder="' + esc(t('rs.landmarkPh')) + '"></label>' +
        vehicleField('rs-vehicle', 'rs.vehicle', '4x4') +
        '<label class="field"><span>' + esc(t('rs.people')) + '</span><input type="number" id="rs-people" min="1" max="20" value="2" inputmode="numeric"></label>' +
        '<label class="field"><span>' + esc(t('rs.notes')) + '</span><textarea id="rs-notes" rows="3"></textarea></label>' +
        '<div class="notice amber">' + icon('sun') + '<span>' + esc(t('rs.stay')) + '</span></div>' +
        priceBox('rescue') +
        '<p class="small muted">' + esc(t('pay.direct')) + '</p>' +
        '<button class="btn block red" type="submit">' + esc(t('rs.submit')) + '</button><p class="err" id="err" role="alert"></p></form>'
    };
  }
  function locate() {
    var st = document.getElementById('locStatus');
    if (!navigator.geolocation) { st.style.color = 'var(--red)'; st.textContent = t('rs.locFail'); return; }
    st.style.color = 'var(--muted)'; st.textContent = t('rs.locWait');
    navigator.geolocation.getCurrentPosition(function (pos) {
      rescueLoc = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      var s = document.getElementById('locStatus');
      var er = document.getElementById('err'); if (er) er.textContent = '';
      if (s) { s.style.color = 'var(--green)'; s.textContent = t('rs.locOk', { c: rescueLoc.lat.toFixed(5) + ', ' + rescueLoc.lon.toFixed(5) }); }
      refreshPrices();   // distances from the helpers to you
    }, function () {
      var s = document.getElementById('locStatus');
      if (s) { s.style.color = 'var(--red)'; s.textContent = t('rs.locFail'); }
    }, { enableHighAccuracy: true, timeout: 12000 });
  }
  function doRescue() {
    var landmark = document.getElementById('rs-landmark').value.trim();
    if (!rescueLoc && !landmark) { document.getElementById('err').textContent = t('err.loc'); return; }
    var veh = readVehicle('rs-vehicle');
    if (!veh) return;
    var kindEl = document.querySelector('input[name=rsKind]:checked'), rk = kindEl ? kindEl.value : 'pull';
    var chosen = chosenFor('rescue', rk);
    if (!chosen) return;
    var x = Object.assign({
      id: uid(), userId: db.session, lat: rescueLoc ? rescueLoc.lat : null, lon: rescueLoc ? rescueLoc.lon : null,
      landmark: landmark, kind: rk,
      people: Math.max(1, parseInt(document.getElementById('rs-people').value, 10) || 1),
      notes: document.getElementById('rs-notes').value.trim(), status: 'open', created: now()
    }, veh, chosen);
    db.rescues.push(x); save();
    rescueLoc = null;
    go('done/rescue/' + x.id);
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
      else { lines.push(t('msg.when') + ': ' + fmtDate(x.readyFor)); if (x.deliverTo) lines.push(t('rq.deliverTo', { c: x.deliverTo })); }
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
    var text = summaryText(kind, x, me());
    var wa = CONFIG.TEAM_WHATSAPP.replace(/\D/g, ''), host = waitingOn(kind, x), hostWa = waToHost(kind, x);
    return {
      title: t('ok.title'), back: 'home',
      body: '<div class="done-screen"><div class="tick">' + icon('check') + '</div><h2>' + esc(t('ok.title')) + '</h2><p class="muted">' + esc(t('ok.saved')) + '</p></div>' +
        '<div class="summary">' + esc(text) + '</div>' +
        (hostWa ? '<a class="btn block green" target="_blank" rel="noopener" href="' + esc(hostWa) + '">' + icon('send') + esc(t('ok.waHost', { n: nameOf(host) })) + '</a>' +
          '<p class="small muted" style="text-align:center;margin:8px 0 14px">' + esc(t('ok.waHostHint')) + '</p>' : '') +
        (wa ? '<a class="btn block green" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent(text) + '">' + esc(t('ok.wa')) + '</a><p class="small muted" style="text-align:center;margin-top:8px">' + esc(t('ok.waHint')) + '</p>'
          : (CLOUD_ON ? '' : '<div class="notice teal">' + icon('info') + '<span>' + esc(t('ok.live')) + '</span></div>')) +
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
  function callBtn(phone) { return phone && !DEMO ? '<a class="btn ghost sm" href="tel:' + esc(phone) + '">' + icon('phone') + esc(t('act.call')) + '</a>' : ''; }
  // A WhatsApp message to a business reaches them even when the app is closed.
  // Phones are saved as +9715..., and wa.me wants the digits only.
  function waUrl(phone, text) {
    if (DEMO) return '';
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

  function storageItem(b, full, hostView) {
    var owner = userById(b.userId), host = userById(b.hostId);
    var actions = '';
    if (hostView) {
      if (b.status === 'requested') actions += '<button class="btn sm" type="button" data-act="accept-storage" data-id="' + esc(b.id) + '">' + esc(t('act.checkin')) + '</button>' + declineBtn(b);
      if (b.status === 'preparing') actions += '<button class="btn green sm" type="button" data-act="mark-ready" data-id="' + esc(b.id) + '">' + esc(t('act.markReady')) + '</button>';
      if (b.status !== 'requested') actions += '<label class="btn ghost sm photo-btn">' + icon('camera') + esc(t('act.photo')) + '<input type="file" accept="image/*" capture="environment" data-photo="' + esc(b.id) + '"></label>';
      if (owner) actions += callBtn(owner.phone);
    } else {
      if (b.status === 'stored' || b.status === 'ready') actions += '<a class="btn sm" href="#/ready/' + encodeURIComponent(b.id) + '">' + esc(t('rq.ready')) + '</a>';
      if (b.status === 'requested') actions += waBtn('storage', b) + '<button class="btn ghost sm" type="button" data-act="cancel-storage" data-id="' + esc(b.id) + '">' + esc(t('rq.cancel')) + '</button>';
      if (b.status === 'declined') actions += '<a class="btn sm" href="#/storage">' + esc(t('pv.another')) + '</a>';
      if (host) actions += callBtn(host.phone);
    }
    var meta = [spotOf('storage', b).name, planTitle(b.plan, b.days)];
    if (hostView && owner) meta.unshift(t('from', { n: nameOf(owner) }));
    if (!hostView && host) meta.push(t('rq.host', { n: nameOf(host) }) + (ratingText(host.id) ? ' ' + ratingText(host.id) : ''));
    var extra = '';
    if (b.readyFor && b.status !== 'stored') extra += '<p class="small" style="margin:8px 0 0">' + esc(t('rq.readyFor', { d: fmtDate(b.readyFor) })) + (b.deliverTo ? '<br>' + esc(t('rq.deliverTo', { c: b.deliverTo })) : '') + '</p>';
    return '<div class="item"><div class="item-head"><div class="v-icon i-brand">' + icon('garage') + '</div><div class="grow"><b>' + esc(b.nickname || vehLabel(b)) + '</b><span class="meta">' + esc(meta.join(' · ')) + '</span></div>' + pill(b.status) + '</div>' +
      extra + bookingNotes(b, hostView) + (full && ['requested', 'cancelled', 'declined'].indexOf(b.status) < 0 ? photoStrip(b.id, hostView ? '' : t('rq.noPhotos')) : '') +
      (!hostView ? reviewBlock('storage', b) : '') +
      (actions ? '<div class="btn-row">' + actions + '</div>' : '') + '</div>';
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
      if (host) actions += callBtn(host.phone);
    }
    var meta = [sp.name, fmtDateTime(x.when)];
    if (hostView && owner) meta.unshift(t('from', { n: nameOf(owner) }));
    if (!hostView && host) meta.push(t('rq.host', { n: nameOf(host) }) + (ratingText(host.id) ? ' ' + ratingText(host.id) : ''));
    return '<div class="item"><div class="item-head"><div class="v-icon i-teal">' + icon('tyre') + '</div><div class="grow"><b>' + esc(t('ty.' + x.service)) + '</b><span class="meta">' + esc(vehLabel(x) + ' · ' + meta.join(' · ')) + '</span></div>' + pill(x.status) + '</div>' +
      bookingNotes(x, hostView) + (!hostView ? reviewBlock('tyres', x) : '') +
      (actions ? '<div class="btn-row">' + actions + '</div>' : '') + '</div>';
  }
  function rescueItem(x, hostView) {
    var owner = userById(x.userId), helper = userById(x.helperId), actions = '';
    if (hasCoords(x) && ['done', 'cancelled', 'declined'].indexOf(x.status) < 0) actions += '<a class="btn ghost sm" target="_blank" rel="noopener" href="' + mapsLink(x.lat, x.lon) + '">' + icon('pin') + esc(t('act.map')) + '</a>';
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
    if (hostView && owner) meta.unshift(t('from', { n: nameOf(owner) }));
    if (!hostView && helper) meta.push(t('rq.helper', { n: nameOf(helper) }) + (ratingText(helper.id) ? ' ' + ratingText(helper.id) : ''));
    return '<div class="item"><div class="item-head"><div class="v-icon i-red">' + icon('rescue') + '</div><div class="grow"><b>' + esc(x.landmark || t('svc.rescue.t')) + '</b><span class="meta">' + esc(meta.join(' · ')) + '</span></div>' + pill(x.status) + '</div>' +
      (x.notes ? '<p class="small" style="margin:8px 0 0">' + esc(x.notes) + '</p>' : '') +
      bookingNotes(x, hostView) +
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
      return '<button type="button" class="' + (reqTab === k ? 'on' : '') + '" data-act="req-tab" data-v="' + k + '">' + esc(t('rq.' + k)) + '</button>';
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
    if (offers(user, 'storage')) db.storage.filter(function (b) { return b.status === 'requested' && vis(b); }).sort(function (a, b) { return chosenFirst(a, b) || nearFirst(a, b); }).forEach(function (b) { newReq.push(storageItem(b, false, true)); });
    if (offers(user, 'tyre')) db.tyres.filter(function (x) { return x.status === 'booked' && !x.hostId && vis(x); }).sort(function (a, b) { return chosenFirst(a, b) || byNewest(a, b); }).forEach(function (x) { newReq.push(tyreItem(x, true)); });
    waitForOpening(user);
    db.rescues.filter(function (x) { return x.helperId === user.id && x.status === 'onway'; }).forEach(function (x) { mineReq.push(rescueItem(x, true)); });
    db.storage.filter(function (b) { return b.hostId === user.id && b.status === 'preparing'; }).forEach(function (b) { mineReq.push(storageItem(b, false, true)); });
    db.tyres.filter(function (x) { return x.hostId === user.id && x.status === 'booked'; }).forEach(function (x) { mineReq.push(tyreItem(x, true)); });
    var storedCount = db.storage.filter(function (b) { return b.hostId === user.id && ['stored', 'preparing', 'ready'].indexOf(b.status) >= 0; }).length;
    var doneCount = jobsDone(user.id);
    var income = incomeFor(function (hostField, x) { return x[hostField] === user.id; });
    var rt = ratingText(user.id);
    return {
      tabs: true, tab: 'home', title: t('app.name'),
      body: '<div class="hello"><h2>' + esc(t('home.hi', { n: firstName(nameOf(user)) })) + '</h2><p class="muted">' + esc(t('hh.title')) + ' · ' + esc(hostPlace(user).name) + (rt ? ' · ' + esc(rt) : '') + '</p></div>' +
        '<div class="stats"><div><b>' + storedCount + '</b><span>' + esc(t('hh.stored')) + '</span></div><div><b>' + doneCount + '</b><span>' + esc(t('hh.jobs')) + '</span></div><div><b>' + newReq.length + '</b><span>' + esc(t('hh.open')) + '</span></div></div>' +
        (income.known && income.total > 0 ? '<p class="small muted" style="margin:8px 0 0">' + esc(t('hh.income', { p: aed(income.total) })) + '</p>' : '') +
        '<div class="rows" style="margin:12px 0 0"><div class="row"><label for="avail-home"><b>' + esc(t('pf.available')) + '</b></label>' +
        '<span class="switch"><input type="checkbox" id="avail-home" data-act="avail"' + (taking(user) ? ' checked' : '') + '><i></i></span></div></div>' +
        (taking(user) ? '<p class="small muted" style="margin:6px 2px 0">' + esc(t('hh.takingOn')) + '</p>'
          : '<div class="notice amber" style="margin-top:8px">' + icon('info') + '<span>' + esc(t('hh.takingOff')) + '</span></div>') +
        '<div class="section-title"><h3>' + esc(t('hh.newReq')) + '</h3></div>' + (newReq.length ? newReq.join('') : '<div class="empty">' + esc(t('hh.none')) + '</div>') +
        '<div class="section-title"><h3>' + esc(t('hh.mine')) + '</h3></div>' + (mineReq.length ? mineReq.join('') : '<div class="empty">' + esc(t('hh.noMine')) + '</div>') +
        (CLOUD_ON ? '' : '<div class="notice teal" style="margin-top:16px">' + icon('info') + '<span>' + esc(t('demo.host')) + '</span></div>')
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
    return {
      tabs: true, tab: 'profile', title: t('pf.title'),
      body: '<div class="profile-head"><div class="avatar">' + esc(initials(nameOf(user))) + '</div><div><h2 style="margin:0">' + esc(nameOf(user)) + '</h2><span class="pill ' + (host ? 'stored' : 'booked') + '">' + esc(t('pf.role.' + user.role)) + '</span></div></div>' +
        '<div class="rows">' + rows + '</div>' +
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
          : '<button class="btn link block" type="button" data-act="delete" style="color:var(--red);margin-top:6px">' + esc(deleteArmed ? t('pf.deleteConfirm') : t('pf.delete')) + '</button>')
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
        completed: db.storage.filter(function (b) { return b.status === 'ready'; }).length,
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
        '<div class="table-wrap"><table class="stat-table"><thead><tr><th scope="col">' + esc(t('sx.service')) + '</th><th scope="col">' + esc(t('sx.requests')) +
        '</th><th scope="col">' + esc(t('sx.accepted')) + '</th><th scope="col">' + esc(t('sx.completed')) + '</th><th scope="col">' + esc(t('sx.cancelled')) + '</th></tr></thead><tbody>' +
        row('storage', t('svc.storage.t')) + row('tyres', t('svc.tyre.t')) + row('rescues', t('svc.rescue.t')) +
        '</tbody></table></div>' +
        '<p class="small muted">' + esc(t('sx.storageNote')) + '</p>' +
        '<button class="btn block" type="button" data-act="export">' + esc(t('sx.download')) + '</button>' +
        '<div class="notice teal" style="margin-top:14px">' + icon('info') + '<span>' + esc(t(CLOUD_ON ? 'sx.cloud' : 'sx.local')) + '</span></div>'
    };
  }
  function exportCsv() {
    var rows = [['service', 'status', 'created', 'vehicle', 'place', 'detail', 'host_assigned', 'rating', 'written_review', 'voucher_aed', 'price_aed', 'offer_pct', 'chosen_business']];
    var day = function (s) { return String(s || '').slice(0, 10); };
    var extra = function (x) {
      return [String(x.review || '').trim() ? 'yes' : 'no', Number(x.voucherAed) || '', priceNum(x.priceAed) !== null ? x.priceAed : '', Number(x.offerPct) || '', x.toHostId ? 'yes' : 'no'];
    };
    db.storage.forEach(function (b) { rows.push(['storage', b.status, day(b.created), b.vehicle, b.location, b.plan + (b.plan === 'other' && b.days ? ' ' + b.days + ' days' : ''), b.hostId ? 'yes' : 'no', b.rating || ''].concat(extra(b))); });
    db.tyres.forEach(function (x) { rows.push(['tyre', x.status, day(x.created), x.vehicle, x.point, x.service, x.hostId ? 'yes' : 'no', x.rating || ''].concat(extra(x))); });
    db.rescues.forEach(function (x) { rows.push(['recovery', x.status, day(x.created), x.vehicle, hasCoords(x) ? 'gps' : 'landmark', (x.kind || 'pull') + ', people: ' + (x.people || ''), x.helperId ? 'yes' : 'no', x.rating || ''].concat(extra(x))); });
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
        if (!save()) { db.photos.pop(); toast('Storage full'); return; }
        render();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // ---------------- events ----------------
  function find(list, id) { return list.find(function (x) { return x.id === id; }); }
  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'INPUT') return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id'), v = el.getAttribute('data-v');
    var x;
    switch (act) {
      case 'set-lang':
        lang = v; db.lang = v; save(); go(me() ? 'home' : 'welcome'); return;
      case 'demo-reset':      // demo only: forget everything in this browser and start again
        if (DEMO) { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); }
        return;
      case 'ready-station':   // deliver the stored vehicle to Liwa train station
        var dl = document.getElementById('rd-deliver'), cf = document.getElementById('campField'), cp = document.getElementById('rd-camp');
        if (dl && cf && cp) { dl.checked = true; cf.hidden = false; cp.value = t('rd.station.place'); }
        return;
      case 'toggle-lang':
        var vals = snapshot();
        lang = lang === 'ar' ? 'en' : 'ar'; db.lang = lang; save(); render(); restore(vals); return;
      case 'locate': locate(); return;
      case 'edit-name': nameEditArmed = true; render(); focusEl('pf-name-' + lang); return;
      case 'edit-name-cancel': nameEditArmed = false; render(); return;
      case 'req-tab': reqTab = v; render(); return;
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
      case 'accept-storage':
        x = find(db.storage, id);
        if (!x || x.status !== 'requested' || x.hostId || !visibleTo(x, me())) { render(); return; }   // someone else may have taken it
        takePrice(x, 'storage', { plan: x.plan, days: x.days });
        x.hostId = db.session; x.status = 'stored'; x.storedOn = now(); break;
      case 'mark-ready':
        x = find(db.storage, id); if (!x) { render(); return; }
        x.status = 'ready'; break;
      case 'cancel-storage':
        x = find(db.storage, id); if (!x || x.status !== 'requested') { render(); return; }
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
        pvSort = v; refreshPrices(); return;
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
    if (e.target && (e.target.id === 'st-place' || e.target.id === 'ty-place')) refreshPrices();
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-rv')) {
      var rid = e.target.getAttribute('data-rv');
      reviewDraft[rid] = Object.assign(reviewDraft[rid] || {}, { text: e.target.value, open: true });
      var rer = document.getElementById('rv-err-' + rid); if (rer) rer.textContent = '';
    }
  });
  app.addEventListener('change', function (e) {
    var el = e.target;
    if (el.name === 'role') toggleHostFields(el.value);
    if (/^off-(storage|tyre|rescue)$/.test(el.id)) syncPriceGroups();
    if (el.hasAttribute('data-place')) { syncPlace(el); if (el.value === 'other') focusEl(el.getAttribute('data-place') + '-place'); pricesDirty = true; }
    if (el.hasAttribute('data-offer-for')) { syncOfferFor(el); pricesDirty = true; }
    if (el.id === 'rd-deliver') document.getElementById('campField').hidden = !el.checked;
    if (el.hasAttribute('data-veh')) { syncVehicle(el); if (el.value === 'other') focusEl(el.id + '-other'); }
    if (el.id === 'st-loc') { setLocDir(el.value); refreshPrices(); }
    if (el.name === 'point') { syncTyrePlace(); if (el.value === 'other') focusEl('ty-place'); }
    if (el.name === 'point' || el.name === 'tyreSvc' || el.name === 'rsKind') refreshPrices();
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
    else if (f === 'storage') doStorage();
    else if (f === 'ready') doReady(form.getAttribute('data-id'));
    else if (f === 'tyre') doTyre();
    else if (f === 'rescue') doRescue();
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
    toast(t('pl.saved'));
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
    toast(t('pr.saved'));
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
    if (FORM_PAGES.indexOf(page) >= 0) { refreshPrices(); return; }
    if (page === 'profile' && (deleteArmed || nameEditArmed || pricesDirty)) return;
    render();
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
          if ((userId || null) !== (db.session || null)) clearLive();
          if (!userId) {
            db.session = null;
            ['users', 'storage', 'tyres', 'rescues', 'photos'].forEach(function (k) { db[k] = []; });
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
          if (col === 'users') { cloudState.usersLoaded = true; checkProfile(); }
          refresh();
          if (notes.length) liveAlert(notes);
        },
        onProfile: function (p) {
          db.users = db.users.filter(function (u) { return u.id !== p.id; }).concat([p]);
        },
        onError: function (code) { toast(t(code === 'setup' ? 'err.setup' : 'err.net')); }
      });
    }).catch(function () { cloudState.failed = true; render(); });
  }

  render();
  if (DEMO) seedDemo().then(function () { render(); });
})();
