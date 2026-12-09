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
    VEHICLES: ['buggy', 'quad', '4x4', 'moto', 'caravan'],
    LOCATIONS: ['liwa', 'mz'],
    // Prices in AED, from your survey results. null = "price to be confirmed", 0 = free.
    PLANS: [
      { id: 'month', priceAed: null },
      { id: 'season', priceAed: null }
    ],
    TYRE_PRICE_AED: null,
    RESCUE_PRICE_AED: null,
    // Optional backup for recovery: a recovery company or rescue team that agreed to be listed.
    // When both are filled in, visitors waiting for a helper see a button to call them.
    BACKUP_RECOVERY: { name: '', phone: '' },
    // Sample tyre points: replace with the real places your hosts agree to use.
    TYRE_POINTS: [
      { id: 'p1', en: 'Point 1: Moreeb Hill road (sample)', ar: 'النقطة ١: طريق تل مرعب (مثال)' },
      { id: 'p2', en: 'Point 2: Liwa town (sample)', ar: 'النقطة ٢: مدينة ليوا (مثال)' }
    ]
  };
  // ----------------------------------------------------------

  var T = window.I18N;
  var KEY = 'dhafraDock.v2';
  var app = document.getElementById('app');
  var CLOUD_ON = !!(CONFIG.FIREBASE && CONFIG.FIREBASE.apiKey && CONFIG.FIREBASE.projectId);
  var cloud = null;                       // the shared-mode connection, once loaded
  var cloudState = { authKnown: false, usersLoaded: false, failed: false };
  var flash = '';                         // a message to show once on the welcome or login screen
  var db = CLOUD_ON ? cloudBlank() : load();
  var reqTab = 'storage';
  var rescueLoc = null;
  var deleteArmed = false;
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
  function nowLocal() { var d = new Date(Date.now() + 3600e3); return todayStr() + 'T' + pad(d.getHours()) + ':00'; }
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
  function locName(l) { return t('loc.' + l); }
  function planName(id) {
    var p = CONFIG.PLANS.find(function (x) { return x.id === id; }) || {};
    return t('plan.' + id) + ' · ' + priceText(p.priceAed);
  }
  function pointName(id) { var p = CONFIG.TYRE_POINTS.find(function (x) { return x.id === id; }); return p ? p[lang] || p.en : id; }
  function hasCoords(x) { return x.lat !== null && x.lat !== undefined && isFinite(Number(x.lat)) && isFinite(Number(x.lon)); }
  function mapsLink(lat, lon) { return 'https://www.google.com/maps?q=' + Number(lat).toFixed(5) + ',' + Number(lon).toFixed(5); }
  function pill(status) { return '<span class="pill ' + esc(status) + '">' + esc(t('status.' + status)) + '</span>'; }
  function priceNum(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = Number(v);
    return isFinite(n) && n >= 0 ? n : null;
  }
  function priceText(aed) { var n = priceNum(aed); return n === null ? t('price.tbc') : n === 0 ? t('price.free') : t('price.aed', { p: n }); }
  function payLine(aed) { return priceNum(aed) === 0 ? t('pay.free') : t('pay.price', { p: priceText(aed) }); }
  function backupPhone() {
    var b = CONFIG.BACKUP_RECOVERY || {}, ph = String(b.phone || '').replace(/[^\d+]/g, '');
    return b.name && ph ? ph : '';
  }
  function backupCall(cls) {
    var ph = backupPhone();
    return ph ? '<a class="btn ghost ' + cls + '" href="tel:' + esc(ph) + '">' + icon('phone') + esc(t('rs.callBackup', { n: CONFIG.BACKUP_RECOVERY.name })) + '</a>' : '';
  }
  function hostRating(hostId) {
    var rs = [];
    db.storage.forEach(function (b) { if (b.hostId === hostId && b.rating) rs.push(Number(b.rating)); });
    db.tyres.forEach(function (x) { if (x.hostId === hostId && x.rating) rs.push(Number(x.rating)); });
    db.rescues.forEach(function (x) { if (x.helperId === hostId && x.rating) rs.push(Number(x.rating)); });
    rs = rs.filter(function (r) { return r >= 1 && r <= 5; });
    if (!rs.length) return null;
    return { avg: rs.reduce(function (a, b) { return a + b; }, 0) / rs.length, n: rs.length };
  }
  function ratingText(hostId) { var r = hostRating(hostId); return r ? t('rate.avg', { r: r.avg.toFixed(1), n: r.n }) : ''; }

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
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  // ---------------- routing ----------------
  function go(path) { if (location.hash === '#/' + path) render(); else location.hash = '#/' + path; }
  function route() { return (location.hash || '').replace(/^#\/?/, '').split('/'); }
  window.addEventListener('hashchange', function () { deleteArmed = false; render(true); });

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
        if (col === 'rescues' && x.status === 'open' && offers(user, 'rescue') && user.available) notes.push(t('live.rescue'));
        else if (col === 'storage' && x.status === 'requested' && offers(user, 'storage')) notes.push(t('live.storage'));
        else if (col === 'tyres' && x.status === 'booked' && !x.hostId && offers(user, 'tyre')) notes.push(t('live.tyre'));
        return;
      }
      if (x.userId !== user.id || !before) return;
      var by = x.hostId || x.helperId || '';
      if (x.status === before.status && by === before.by) return;
      var helper = userById(by);
      if (col === 'rescues' && x.status === 'onway') notes.push(t('live.onway', { n: helper ? firstName(helper.name) : t('live.helper') }));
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
        '<div class="welcome-actions">' + flashNotice() + '<a class="btn block" href="#/signup">' + esc(t('welcome.create')) + '</a>' +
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
        '<label class="field"><span>' + esc(t('su.name')) + '</span><input type="text" id="su-name" autocomplete="name"></label>' +
        '<label class="field"><span>' + esc(t('su.phone')) + '</span><input type="tel" id="su-phone" inputmode="tel" autocomplete="tel" placeholder="05X XXX XXXX"><small class="hint">' + esc(t('su.phoneHint')) + '</small></label>' +
        '<label class="field"><span>' + esc(t('su.pass')) + '</span><input type="password" id="su-pass" autocomplete="new-password"><small class="hint">' + esc(t('su.passHint')) + '</small></label>' +
        '<div id="hostFields" hidden>' +
        '<label class="field"><span>' + esc(t('su.area')) + '</span><select id="su-area">' + CONFIG.LOCATIONS.map(function (l) { return '<option value="' + l + '">' + esc(locName(l)) + '</option>'; }).join('') + '</select></label>' +
        '<label class="field"><span>' + esc(t('su.offer')) + '</span></label><div class="options" style="margin:-6px 0 16px">' + offers + '</div></div>' +
        '<label class="checkline"><input type="checkbox" id="su-agree"><span>' + esc(t('su.agree')) + '</span></label>' +
        '<details class="terms"><summary>' + esc(t('su.terms')) + '</summary><p style="margin-top:6px">' + esc(t('su.termsD')) + '</p></details>' +
        '<button class="btn block" type="submit">' + esc(t('su.submit')) + '</button><p class="err" id="err" role="alert"></p>' +
        '<p style="text-align:center"><a class="btn link" href="#/login">' + esc(t('su.haveAcc')) + '</a></p>' +
        '<div class="notice teal">' + icon('info') + '<span>' + esc(t(CLOUD_ON ? 'su.demoCloud' : 'su.demo')) + '</span></div></form>'
    };
  }
  function toggleHostFields(role) { var h = document.getElementById('hostFields'); if (h) h.hidden = role !== 'host'; }

  async function doSignup() {
    var err = document.getElementById('err');
    var roleEl = document.querySelector('input[name=role]:checked');
    var name = document.getElementById('su-name').value.trim();
    var phone = normPhone(document.getElementById('su-phone').value);
    var pass = document.getElementById('su-pass').value;
    var services = ['storage', 'tyre', 'rescue'].filter(function (o) { return document.getElementById('off-' + o).checked; });
    var fail = !roleEl ? 'err.role' : !name ? 'err.name' : !phone ? 'err.phone' : pass.length < 6 ? 'err.pass'
      : (roleEl.value === 'host' && !services.length) ? 'err.offer'
      : !document.getElementById('su-agree').checked ? 'err.agree'
      : (!CLOUD_ON && db.users.some(function (u) { return u.phone === phone; })) ? 'err.exists' : '';
    if (fail) { err.textContent = t(fail); return; }
    if (CLOUD_ON) {
      var profile = { role: roleEl.value, name: name, phone: phone, created: now() };
      if (profile.role === 'host') { profile.area = document.getElementById('su-area').value; profile.services = services; profile.available = true; }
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
    var user = { id: uid(), role: roleEl.value, name: name, phone: phone, salt: salt, pass: await hashPass(pass, salt), created: now() };
    if (user.role === 'host') { user.area = document.getElementById('su-area').value; user.services = services; user.available = true; }
    db.users.push(user);
    db.session = user.id;
    save();
    go('home');
  }

  function busy(on) {
    app.querySelectorAll('button[type=submit]').forEach(function (b) { b.disabled = on; });
  }
  function screenLogin() {
    return {
      title: t('li.title'), back: 'welcome',
      body: flashNotice() + '<form data-form="login" novalidate>' +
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

  function screenHome(user) {
    var stored = mine(db.storage, user).filter(function (b) { return ['stored', 'preparing', 'ready'].indexOf(b.status) >= 0; });
    var active = []
      .concat(mine(db.storage, user).filter(function (b) { return b.status === 'requested'; }).map(function (b) { return storageItem(b, false); }))
      .concat(mine(db.tyres, user).filter(function (x) { return x.status === 'booked'; }).map(function (x) { return tyreItem(x, false); }))
      .concat(mine(db.rescues, user).filter(function (x) { return x.status === 'open' || x.status === 'onway'; }).map(function (x) { return rescueItem(x, false); }));
    return {
      tabs: true, tab: 'home', title: t('app.name'),
      body: '<div class="hello"><h2>' + esc(t('home.hi', { n: firstName(user.name) })) + '</h2><p class="muted">' + esc(t('home.sub')) + '</p></div>' +
        sosCard() +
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

  function screenStorage() {
    return {
      title: t('st.title'), back: 'home',
      body: '<p class="muted">' + esc(t('st.lead')) + '</p><form data-form="storage" novalidate>' +
        '<label class="field"><span>' + esc(t('st.vehicle')) + '</span><select id="st-vehicle">' + options(CONFIG.VEHICLES, vehName) + '</select></label>' +
        '<label class="field"><span>' + esc(t('st.nick')) + '</span><input type="text" id="st-nick" placeholder="' + esc(t('st.nickPh')) + '"></label>' +
        '<label class="field"><span>' + esc(t('st.loc')) + '</span><select id="st-loc">' + options(CONFIG.LOCATIONS, locName) + '</select></label>' +
        '<label class="field"><span>' + esc(t('st.plan')) + '</span><select id="st-plan">' + options(CONFIG.PLANS.map(function (p) { return p.id; }), planName) + '</select></label>' +
        '<label class="field"><span>' + esc(t('st.start')) + '</span><input type="date" id="st-start" value="' + todayStr() + '" min="' + todayStr() + '"></label>' +
        '<p class="small muted">' + esc(t('pay.direct')) + '</p>' +
        '<button class="btn block" type="submit">' + esc(t('st.submit')) + '</button><p class="err" id="err" role="alert"></p></form>'
    };
  }
  function doStorage() {
    var start = document.getElementById('st-start').value;
    if (!start) { document.getElementById('err').textContent = t('err.date'); return; }
    var b = {
      id: uid(), userId: db.session, vehicle: document.getElementById('st-vehicle').value,
      nickname: document.getElementById('st-nick').value.trim(), location: document.getElementById('st-loc').value,
      plan: document.getElementById('st-plan').value, start: start, status: 'requested', created: now()
    };
    db.storage.push(b); save();
    go('done/storage/' + b.id);
  }

  function screenReady(id) {
    var b = db.storage.find(function (x) { return x.id === id && x.userId === db.session; });
    if (!b) return screenHome(me());
    return {
      title: t('rd.title'), back: 'home',
      body: '<div class="item"><div class="item-head"><div class="v-icon i-brand">' + icon('garage') + '</div><div class="grow"><b>' + esc(b.nickname || vehName(b.vehicle)) + '</b><span class="meta">' + esc(locName(b.location)) + '</span></div>' + pill(b.status) + '</div></div>' +
        '<p class="muted">' + esc(t('rd.lead')) + '</p><form data-form="ready" data-id="' + esc(b.id) + '" novalidate>' +
        '<label class="field"><span>' + esc(t('rd.when')) + '</span><input type="date" id="rd-date" value="' + todayStr() + '" min="' + todayStr() + '"></label>' +
        '<label class="checkline"><input type="checkbox" id="rd-deliver"><span>' + esc(t('rd.deliver')) + '</span></label>' +
        '<label class="field" id="campField" hidden><span>' + esc(t('rd.camp')) + '</span><input type="text" id="rd-camp"></label>' +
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
      return '<label class="option"><input type="radio" name="point" id="ty-' + p.id + '" value="' + p.id + '"' + (i === 0 ? ' checked' : '') + '><div class="o-icon">' + icon('pin') + '</div><div><b>' + esc(p[lang] || p.en) + '</b></div></label>';
    }).join('');
    var services = ['deflate', 'inflate', 'both'].map(function (s, i) {
      return '<label class="option"><input type="radio" name="tyreSvc" id="tys-' + s + '" value="' + s + '"' + (i === 0 ? ' checked' : '') + '><div><b>' + esc(t('ty.' + s)) + '</b></div></label>';
    }).join('');
    return {
      title: t('ty.title'), back: 'home',
      body: '<p class="muted">' + esc(t('ty.lead')) + '</p><form data-form="tyre" novalidate>' +
        '<label class="field"><span>' + esc(t('ty.point')) + '</span></label><div class="options" style="margin:-6px 0 16px">' + points + '</div>' +
        '<label class="field"><span>' + esc(t('ty.service')) + '</span></label><div class="options" style="margin:-6px 0 16px">' + services + '</div>' +
        '<label class="field"><span>' + esc(t('ty.vehicle')) + '</span><select id="ty-vehicle">' + options(CONFIG.VEHICLES, vehName, '4x4') + '</select></label>' +
        '<label class="field"><span>' + esc(t('ty.when')) + '</span><input type="datetime-local" id="ty-when" value="' + nowLocal() + '"></label>' +
        '<div class="notice amber">' + icon('info') + '<span>' + esc(t('ty.safety')) + '</span></div>' +
        '<p class="small muted">' + esc(payLine(CONFIG.TYRE_PRICE_AED)) + '</p>' +
        '<button class="btn block teal" type="submit">' + esc(t('ty.submit')) + '</button><p class="err" id="err" role="alert"></p></form>'
    };
  }
  function doTyre() {
    var when = document.getElementById('ty-when').value;
    if (!when) { document.getElementById('err').textContent = t('err.date'); return; }
    var x = {
      id: uid(), userId: db.session, point: document.querySelector('input[name=point]:checked').value,
      service: document.querySelector('input[name=tyreSvc]:checked').value, vehicle: document.getElementById('ty-vehicle').value,
      when: when, status: 'booked', created: now()
    };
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
        '<label class="field"><span>' + esc(t('rs.landmark')) + '</span><input type="text" id="rs-landmark" placeholder="' + esc(t('rs.landmarkPh')) + '"></label>' +
        '<label class="field"><span>' + esc(t('rs.vehicle')) + '</span><select id="rs-vehicle">' + options(CONFIG.VEHICLES, vehName, '4x4') + '</select></label>' +
        '<label class="field"><span>' + esc(t('rs.people')) + '</span><input type="number" id="rs-people" min="1" max="20" value="2" inputmode="numeric"></label>' +
        '<label class="field"><span>' + esc(t('rs.notes')) + '</span><textarea id="rs-notes" rows="3"></textarea></label>' +
        '<div class="notice amber">' + icon('sun') + '<span>' + esc(t('rs.stay')) + '</span></div>' +
        '<p class="small muted">' + esc(payLine(CONFIG.RESCUE_PRICE_AED)) + '</p>' +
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
    }, function () {
      var s = document.getElementById('locStatus');
      if (s) { s.style.color = 'var(--red)'; s.textContent = t('rs.locFail'); }
    }, { enableHighAccuracy: true, timeout: 12000 });
  }
  function doRescue() {
    var landmark = document.getElementById('rs-landmark').value.trim();
    if (!rescueLoc && !landmark) { document.getElementById('err').textContent = t('err.loc'); return; }
    var x = {
      id: uid(), userId: db.session, lat: rescueLoc ? rescueLoc.lat : null, lon: rescueLoc ? rescueLoc.lon : null,
      landmark: landmark, vehicle: document.getElementById('rs-vehicle').value,
      people: Math.max(1, parseInt(document.getElementById('rs-people').value, 10) || 1),
      notes: document.getElementById('rs-notes').value.trim(), status: 'open', created: now()
    };
    db.rescues.push(x); save();
    rescueLoc = null;
    go('done/rescue/' + x.id);
  }

  // ---------------- request sent ----------------
  function summaryText(kind, x, user) {
    var lines = [t('msg.header')];
    if (kind === 'storage' || kind === 'ready') {
      lines.push(t('msg.type') + ': ' + (kind === 'ready' ? t('rd.title') : t('svc.storage.t')));
      lines.push(t('st.vehicle') + ': ' + vehName(x.vehicle) + (x.nickname ? ' (' + x.nickname + ')' : ''));
      lines.push(t('st.loc') + ': ' + locName(x.location));
      if (kind === 'storage') { lines.push(t('st.plan') + ': ' + planName(x.plan)); lines.push(t('st.start') + ': ' + fmtDate(x.start)); }
      else { lines.push(t('msg.when') + ': ' + fmtDate(x.readyFor)); if (x.deliverTo) lines.push(t('rq.deliverTo', { c: x.deliverTo })); }
    } else if (kind === 'tyre') {
      lines.push(t('msg.type') + ': ' + t('svc.tyre.t') + ' (' + t('ty.' + x.service) + ')');
      lines.push(t('msg.point') + ': ' + pointName(x.point));
      lines.push(t('ty.vehicle') + ': ' + vehName(x.vehicle));
      lines.push(t('msg.when') + ': ' + fmtDateTime(x.when));
    } else if (kind === 'rescue') {
      lines.push(t('msg.type') + ': ' + t('svc.rescue.t'));
      if (hasCoords(x)) lines.push(t('msg.location') + ': ' + mapsLink(x.lat, x.lon));
      if (x.landmark) lines.push(t('rs.landmark').replace(/ \(.*\)$/, '') + ': ' + x.landmark);
      lines.push(t('rs.vehicle') + ': ' + vehName(x.vehicle) + ' · ' + t('people', { n: x.people }));
      if (x.notes) lines.push(t('msg.details') + ': ' + x.notes);
    }
    var price = kind === 'tyre' ? CONFIG.TYRE_PRICE_AED : kind === 'rescue' ? CONFIG.RESCUE_PRICE_AED : null;
    lines.push(priceNum(price) === 0 ? t('pay.free') : t('pay.direct'));
    lines.push(t('msg.name') + ': ' + user.name);
    lines.push(t('msg.phone') + ': ' + showPhone(user.phone));
    return lines.join('\n');
  }
  function screenDone(kind, id) {
    var list = kind === 'tyre' ? db.tyres : kind === 'rescue' ? db.rescues : db.storage;
    var x = list.find(function (r) { return r.id === id; });
    if (!x) return screenHome(me());
    var text = summaryText(kind, x, me());
    var wa = CONFIG.TEAM_WHATSAPP.replace(/\D/g, '');
    return {
      title: t('ok.title'), back: 'home',
      body: '<div class="done-screen"><div class="tick">' + icon('check') + '</div><h2>' + esc(t('ok.title')) + '</h2><p class="muted">' + esc(t('ok.saved')) + '</p></div>' +
        '<div class="summary">' + esc(text) + '</div>' +
        (kind === 'rescue' && backupPhone() ? '<div class="notice teal">' + icon('info') + '<span>' + esc(t('rs.backup', { n: CONFIG.BACKUP_RECOVERY.name })) + '</span></div>' + backupCall('block') + '<div style="height:12px"></div>' : '') +
        (wa ? '<a class="btn block green" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent(text) + '">' + esc(t('ok.wa')) + '</a><p class="small muted" style="text-align:center;margin-top:8px">' + esc(t('ok.waHint')) + '</p>'
          : (CLOUD_ON ? '' : '<div class="notice teal">' + icon('info') + '<span>' + esc(t('ok.live')) + '</span></div>')) +
        '<div class="btn-row"><a class="btn ghost" style="flex:1" href="#/requests">' + esc(t('ok.view')) + '</a><a class="btn ghost" style="flex:1" href="#/home">' + esc(t('ok.back')) + '</a></div>'
    };
  }

  // ---------------- request cards (shared by visitor and host) ----------------
  function photosOf(id) { return db.photos.filter(function (p) { return p.bookingId === id; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }); }
  function rateBlock(kind, x) {
    var stars = [1, 2, 3, 4, 5].map(function (n) {
      return '<button type="button" class="star' + (Number(x.rating) >= n ? ' on' : '') + '" data-act="rate" data-kind="' + kind + '" data-id="' + esc(x.id) + '" data-v="' + n + '" aria-label="' + n + ' / 5">★</button>';
    }).join('');
    return '<div class="rate"><span class="small">' + esc(x.rating ? t('rate.thanks', { n: x.rating }) : t('rate.ask')) + '</span><span class="stars">' + stars + '</span></div>';
  }
  function photoStrip(id, emptyText) {
    var ph = photosOf(id);
    if (!ph.length) return emptyText ? '<p class="small muted" style="margin:8px 0 0">' + esc(emptyText) + '</p>' : '';
    ph = ph.filter(function (p) { return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(String(p.src)); });
    if (!ph.length) return emptyText ? '<p class="small muted" style="margin:8px 0 0">' + esc(emptyText) + '</p>' : '';
    return '<div class="photos">' + ph.map(function (p) { return '<figure><img src="' + esc(p.src) + '" alt=""><figcaption>' + esc(fmtDate(p.date)) + '</figcaption></figure>'; }).join('') + '</div>';
  }
  function callBtn(phone) { return phone ? '<a class="btn ghost sm" href="tel:' + esc(phone) + '">' + icon('phone') + esc(t('act.call')) + '</a>' : ''; }

  function storageItem(b, full, hostView) {
    var owner = userById(b.userId), host = userById(b.hostId);
    var actions = '';
    if (hostView) {
      if (b.status === 'requested') actions += '<button class="btn sm" type="button" data-act="accept-storage" data-id="' + esc(b.id) + '">' + esc(t('act.checkin')) + '</button>';
      if (b.status === 'preparing') actions += '<button class="btn green sm" type="button" data-act="mark-ready" data-id="' + esc(b.id) + '">' + esc(t('act.markReady')) + '</button>';
      if (b.status !== 'requested') actions += '<label class="btn ghost sm photo-btn">' + icon('camera') + esc(t('act.photo')) + '<input type="file" accept="image/*" capture="environment" data-photo="' + esc(b.id) + '"></label>';
      if (owner) actions += callBtn(owner.phone);
    } else {
      if (b.status === 'stored' || b.status === 'ready') actions += '<a class="btn sm" href="#/ready/' + encodeURIComponent(b.id) + '">' + esc(t('rq.ready')) + '</a>';
      if (b.status === 'requested') actions += '<button class="btn ghost sm" type="button" data-act="cancel-storage" data-id="' + esc(b.id) + '">' + esc(t('rq.cancel')) + '</button>';
      if (host) actions += callBtn(host.phone);
    }
    var meta = [locName(b.location), planName(b.plan).split(' · ')[0]];
    if (hostView && owner) meta.unshift(t('from', { n: owner.name }));
    if (!hostView && host) meta.push(t('rq.host', { n: host.name }) + (ratingText(host.id) ? ' ' + ratingText(host.id) : ''));
    var extra = '';
    if (b.readyFor && b.status !== 'stored') extra += '<p class="small" style="margin:8px 0 0">' + esc(t('rq.readyFor', { d: fmtDate(b.readyFor) })) + (b.deliverTo ? '<br>' + esc(t('rq.deliverTo', { c: b.deliverTo })) : '') + '</p>';
    return '<div class="item"><div class="item-head"><div class="v-icon i-brand">' + icon('garage') + '</div><div class="grow"><b>' + esc(b.nickname || vehName(b.vehicle)) + '</b><span class="meta">' + esc(meta.join(' · ')) + '</span></div>' + pill(b.status) + '</div>' +
      extra + (full && b.status !== 'requested' && b.status !== 'cancelled' ? photoStrip(b.id, hostView ? '' : t('rq.noPhotos')) : '') +
      (!hostView && host && b.status === 'ready' ? rateBlock('storage', b) : '') +
      (actions ? '<div class="btn-row">' + actions + '</div>' : '') + '</div>';
  }
  function tyreItem(x, hostView) {
    var owner = userById(x.userId), host = userById(x.hostId), actions = '';
    if (hostView) {
      if (!x.hostId && x.status === 'booked') actions += '<button class="btn teal sm" type="button" data-act="accept-tyre" data-id="' + esc(x.id) + '">' + esc(t('act.accept')) + '</button>';
      if (x.hostId === db.session && x.status === 'booked') actions += '<button class="btn green sm" type="button" data-act="done-tyre" data-id="' + esc(x.id) + '">' + esc(t('act.done')) + '</button>';
      if (owner) actions += callBtn(owner.phone);
    } else {
      if (x.status === 'booked') actions += '<button class="btn ghost sm" type="button" data-act="cancel-tyre" data-id="' + esc(x.id) + '">' + esc(t('rq.cancel')) + '</button>';
      if (host) actions += callBtn(host.phone);
    }
    var meta = [pointName(x.point), fmtDateTime(x.when)];
    if (hostView && owner) meta.unshift(t('from', { n: owner.name }));
    if (!hostView && host) meta.push(t('rq.host', { n: host.name }) + (ratingText(host.id) ? ' ' + ratingText(host.id) : ''));
    return '<div class="item"><div class="item-head"><div class="v-icon i-teal">' + icon('tyre') + '</div><div class="grow"><b>' + esc(t('ty.' + x.service)) + '</b><span class="meta">' + esc(vehName(x.vehicle) + ' · ' + meta.join(' · ')) + '</span></div>' + pill(x.status) + '</div>' +
      (!hostView && host && x.status === 'done' ? rateBlock('tyres', x) : '') +
      (actions ? '<div class="btn-row">' + actions + '</div>' : '') + '</div>';
  }
  function rescueItem(x, hostView) {
    var owner = userById(x.userId), helper = userById(x.helperId), actions = '';
    if (hasCoords(x) && x.status !== 'done' && x.status !== 'cancelled') actions += '<a class="btn ghost sm" target="_blank" rel="noopener" href="' + mapsLink(x.lat, x.lon) + '">' + icon('pin') + esc(t('act.map')) + '</a>';
    if (hostView) {
      if (x.status === 'open') actions = '<button class="btn red sm" type="button" data-act="onway" data-id="' + esc(x.id) + '">' + esc(t('act.onway')) + '</button>' + actions;
      if (x.status === 'onway' && x.helperId === db.session) actions = '<button class="btn green sm" type="button" data-act="done-rescue" data-id="' + esc(x.id) + '">' + esc(t('act.done')) + '</button>' + actions;
      if (owner && x.status !== 'done') actions += callBtn(owner.phone);
    } else {
      if (x.status === 'open') actions += '<button class="btn ghost sm" type="button" data-act="cancel-rescue" data-id="' + esc(x.id) + '">' + esc(t('rq.cancel')) + '</button>' + backupCall('sm');
      if (helper && x.status === 'onway') actions += callBtn(helper.phone);
    }
    var meta = [vehName(x.vehicle), t('people', { n: x.people }), fmtDateTime(x.created)];
    if (hostView && owner) meta.unshift(t('from', { n: owner.name }));
    if (!hostView && helper) meta.push(t('rq.helper', { n: helper.name }) + (ratingText(helper.id) ? ' ' + ratingText(helper.id) : ''));
    return '<div class="item"><div class="item-head"><div class="v-icon i-red">' + icon('rescue') + '</div><div class="grow"><b>' + esc(x.landmark || t('svc.rescue.t')) + '</b><span class="meta">' + esc(meta.join(' · ')) + '</span></div>' + pill(x.status) + '</div>' +
      (x.notes ? '<p class="small" style="margin:8px 0 0">' + esc(x.notes) + '</p>' : '') +
      (!hostView && helper && x.status === 'done' ? rateBlock('rescues', x) : '') +
      (actions ? '<div class="btn-row">' + actions + '</div>' : '') + '</div>';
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
    if (offers(user, 'rescue') && user.available) db.rescues.filter(function (x) { return x.status === 'open'; }).sort(byNewest).forEach(function (x) { newReq.push(rescueItem(x, true)); });
    var nearFirst = function (a, b) { return (a.location === user.area ? 0 : 1) - (b.location === user.area ? 0 : 1) || byNewest(a, b); };
    if (offers(user, 'storage')) db.storage.filter(function (b) { return b.status === 'requested'; }).sort(nearFirst).forEach(function (b) { newReq.push(storageItem(b, false, true)); });
    if (offers(user, 'tyre')) db.tyres.filter(function (x) { return x.status === 'booked' && !x.hostId; }).sort(byNewest).forEach(function (x) { newReq.push(tyreItem(x, true)); });
    db.rescues.filter(function (x) { return x.helperId === user.id && x.status === 'onway'; }).forEach(function (x) { mineReq.push(rescueItem(x, true)); });
    db.storage.filter(function (b) { return b.hostId === user.id && b.status === 'preparing'; }).forEach(function (b) { mineReq.push(storageItem(b, false, true)); });
    db.tyres.filter(function (x) { return x.hostId === user.id && x.status === 'booked'; }).forEach(function (x) { mineReq.push(tyreItem(x, true)); });
    var storedCount = db.storage.filter(function (b) { return b.hostId === user.id && ['stored', 'preparing', 'ready'].indexOf(b.status) >= 0; }).length;
    var doneCount = db.tyres.filter(function (x) { return x.hostId === user.id && x.status === 'done'; }).length +
      db.rescues.filter(function (x) { return x.helperId === user.id && x.status === 'done'; }).length +
      db.storage.filter(function (b) { return b.hostId === user.id && b.status === 'ready'; }).length;
    var income = incomeFor(function (hostField, x) { return x[hostField] === user.id; });
    var rt = ratingText(user.id);
    return {
      tabs: true, tab: 'home', title: t('app.name'),
      body: '<div class="hello"><h2>' + esc(t('home.hi', { n: firstName(user.name) })) + '</h2><p class="muted">' + esc(t('hh.title')) + ' · ' + esc(locName(user.area)) + (rt ? ' · ' + esc(rt) : '') + '</p></div>' +
        '<div class="stats"><div><b>' + storedCount + '</b><span>' + esc(t('hh.stored')) + '</span></div><div><b>' + doneCount + '</b><span>' + esc(t('hh.jobs')) + '</span></div><div><b>' + newReq.length + '</b><span>' + esc(t('hh.open')) + '</span></div></div>' +
        (income.known && income.total > 0 ? '<p class="small muted" style="margin:8px 0 0">' + esc(t('hh.income', { p: t('price.aed', { p: income.total }) })) + '</p>' : '') +
        (offers(user, 'rescue') && !user.available ? '<div class="notice amber" style="margin-top:12px">' + icon('info') + '<span>' + esc(t('hh.offline')) + '</span></div>' : '') +
        '<div class="section-title"><h3>' + esc(t('hh.newReq')) + '</h3></div>' + (newReq.length ? newReq.join('') : '<div class="empty">' + esc(t('hh.none')) + '</div>') +
        '<div class="section-title"><h3>' + esc(t('hh.mine')) + '</h3></div>' + (mineReq.length ? mineReq.join('') : '<div class="empty">' + esc(t('hh.noMine')) + '</div>') +
        (CLOUD_ON ? '' : '<div class="notice teal" style="margin-top:16px">' + icon('info') + '<span>' + esc(t('demo.host')) + '</span></div>')
    };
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
    var rows = '<div class="row"><span>' + esc(t('pf.phone')) + '</span><b dir="ltr">' + esc(showPhone(user.phone)) + '</b></div>';
    if (host) {
      rows += '<div class="row"><span>' + esc(t('pf.area')) + '</span><b>' + esc(locName(user.area)) + '</b></div>';
      rows += '<div class="row"><span>' + esc(t('pf.services')) + '</span><b style="text-align:end">' + esc(user.services.map(function (s) { return t('off.' + s); }).join(lang === 'ar' ? '، ' : ', ')) + '</b></div>';
      rows += '<div class="row"><span>' + esc(t('pf.rating')) + '</span><b>' + esc(ratingText(user.id) || t('rate.none')) + '</b></div>';
      if (offers(user, 'rescue')) rows += '<div class="row"><label for="avail">' + esc(t('pf.available')) + '</label><span class="switch"><input type="checkbox" id="avail" data-act="avail"' + (user.available ? ' checked' : '') + '><i></i></span></div>';
    }
    rows += '<div class="row"><span>' + esc(t('pf.lang')) + '</span><button class="btn ghost sm" type="button" data-act="toggle-lang">' + esc(t('lang.switch')) + '</button></div>';
    return {
      tabs: true, tab: 'profile', title: t('pf.title'),
      body: '<div class="profile-head"><div class="avatar">' + esc(initials(user.name)) + '</div><div><h2 style="margin:0">' + esc(user.name) + '</h2><span class="pill ' + (host ? 'stored' : 'booked') + '">' + esc(t('pf.role.' + user.role)) + '</span></div></div>' +
        '<div class="rows">' + rows + '</div>' +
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
  function planPrice(id) { var p = CONFIG.PLANS.find(function (x) { return x.id === id; }); return p ? p.priceAed : null; }
  // Income for hosts from the services they accepted: one plan period per stored vehicle,
  // plus each finished tyre and recovery job. known is false if a needed price is not set yet.
  function incomeFor(match) {
    var total = 0, known = true;
    db.storage.forEach(function (b) {
      if (!b.hostId || ['stored', 'preparing', 'ready'].indexOf(b.status) < 0 || !match('hostId', b)) return;
      var p = priceNum(planPrice(b.plan)); if (p === null) known = false; else total += p;
    });
    db.tyres.forEach(function (x) {
      if (x.status !== 'done' || !match('hostId', x)) return;
      var tp = priceNum(CONFIG.TYRE_PRICE_AED); if (tp === null) known = false; else total += tp;
    });
    db.rescues.forEach(function (x) {
      if (x.status !== 'done' || !match('helperId', x)) return;
      var rp = priceNum(CONFIG.RESCUE_PRICE_AED); if (rp === null) known = false; else total += rp;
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
        '<div><b>' + (income.known ? esc(t('price.aed', { p: income.total })) : '–') + '</b><span>' + esc(t('sx.income')) + '</span></div>' +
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
    var rows = [['service', 'status', 'created', 'vehicle', 'place', 'detail', 'host_assigned', 'rating']];
    var day = function (s) { return String(s || '').slice(0, 10); };
    db.storage.forEach(function (b) { rows.push(['storage', b.status, day(b.created), b.vehicle, b.location, b.plan, b.hostId ? 'yes' : 'no', b.rating || '']); });
    db.tyres.forEach(function (x) { rows.push(['tyre', x.status, day(x.created), x.vehicle, x.point, x.service, x.hostId ? 'yes' : 'no', x.rating || '']); });
    db.rescues.forEach(function (x) { rows.push(['recovery', x.status, day(x.created), x.vehicle, hasCoords(x) ? 'gps' : 'landmark', 'people: ' + (x.people || ''), x.helperId ? 'yes' : 'no', x.rating || '']); });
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
      case 'toggle-lang':
        var vals = snapshot();
        lang = lang === 'ar' ? 'en' : 'ar'; db.lang = lang; save(); render(); restore(vals); return;
      case 'locate': locate(); return;
      case 'req-tab': reqTab = v; render(); return;
      case 'reload': location.reload(); return;
      case 'export': exportCsv(); return;
      case 'rate':
        x = find(db[el.getAttribute('data-kind')] || [], id);
        if (!x || x.userId !== db.session) { render(); return; }
        x.rating = Number(v); x.ratedAt = now(); break;
      case 'accept-storage':
        x = find(db.storage, id);
        if (!x || x.status !== 'requested') { render(); return; }   // someone else may have taken it
        x.hostId = db.session; x.status = 'stored'; x.storedOn = now(); break;
      case 'mark-ready':
        x = find(db.storage, id); if (!x) { render(); return; }
        x.status = 'ready'; break;
      case 'cancel-storage':
        x = find(db.storage, id); if (!x || x.status !== 'requested') { render(); return; }
        x.status = 'cancelled'; break;
      case 'accept-tyre':
        x = find(db.tyres, id); if (!x || x.hostId || x.status !== 'booked') { render(); return; }
        x.hostId = db.session; break;
      case 'done-tyre':
        x = find(db.tyres, id); if (!x) { render(); return; }
        x.status = 'done'; break;
      case 'cancel-tyre':
        x = find(db.tyres, id); if (!x || x.status !== 'booked' || x.hostId) { render(); return; }
        x.status = 'cancelled'; break;
      case 'onway':
        x = find(db.rescues, id); if (!x || x.status !== 'open') { render(); return; }
        x.helperId = db.session; x.status = 'onway'; break;
      case 'done-rescue':
        x = find(db.rescues, id); if (!x) { render(); return; }
        x.status = 'done'; break;
      case 'cancel-rescue':
        x = find(db.rescues, id); if (!x || x.status !== 'open') { render(); return; }
        x.status = 'cancelled'; break;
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
  app.addEventListener('input', function () { var er = document.getElementById('err'); if (er && er.textContent) er.textContent = ''; });
  app.addEventListener('change', function (e) {
    var el = e.target;
    if (el.name === 'role') toggleHostFields(el.value);
    if (el.id === 'rd-deliver') document.getElementById('campField').hidden = !el.checked;
    if (el.getAttribute('data-act') === 'avail') { var u = me(); if (u) { u.available = el.checked; save(); } }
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
  });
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
    if (FORM_PAGES.indexOf(page) >= 0) return;
    if (page === 'profile' && deleteArmed) return;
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
})();
