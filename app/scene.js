/* Dhafra Dock: the drawings. Every vehicle, the garages with their painted signs and rolling shutters, and the dunes
   under the sky of Liwa at this moment. All of it is drawn here as SVG, by us: nothing to download, and it works with
   no signal. The app only says what to show, for example DDScene.where({ state: 'stored', kind: 'buggy', … }). */
window.DDScene = (function () {
  'use strict';
  var INK = '#1b1740', TYRE = '#26223f', FRAME = '#4a4568', STEEL = '#8a90a6', RIM = '#e6e8ef', GLASS = '#23315e', SHINE = '#7fb6e6', LAMP = '#ffe48a';
  var count = 0;                                    // every gradient and clip needs a name of its own
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fx(v) { return Number(v).toFixed(1); }
  function G(x, y, k, inner, cls) { return '<g transform="translate(' + fx(x) + ' ' + fx(y) + ')' + (k && k !== 1 ? ' scale(' + k + ')' : '') + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + inner + '</g>'; }
  function P(d, fill, more) { return '<path d="' + d + '" fill="' + (fill || 'none') + '"' + (more || '') + '/>'; }
  function L(d, stroke, w, more) { return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (more || '') + '/>'; }
  function R(x, y, w, h, fill, r, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (r ? ' rx="' + r + '"' : '') + (more || '') + '/>'; }
  function C(x, y, r, fill, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (more || '') + '/>'; }
  function see(v) { return ' opacity="' + v + '"'; }
  function hash(s) { var h = 7; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

  // ---------- the colour of a vehicle: the one in its name ("Red buggy", "كواد أزرق"), or else one of its own ----------
  var PAINT = {
    red: ['#e23b34', '#a81f2c'], blue: ['#2a7de1', '#1a4fa3'], green: ['#2f9e58', '#1b6a3c'], yellow: ['#ffc629', '#d9930f'], orange: ['#f47a28', '#b94c14'], black: ['#3d3a55', '#232038'],
    white: ['#f7f7fb', '#c3c8d8'], grey: ['#a9b0c2', '#737b92'], purple: ['#8a55d0', '#5a3296'], pink: ['#f0709b', '#b33f69'], sand: ['#d9b27a', '#a57c45']
  };
  var WORDS = [['red', /\bred\b|أحمر|احمر|حمرا/i], ['blue', /\bblue\b|أزرق|ازرق|زرقا/i], ['green', /\bgreen\b|أخضر|اخضر|خضرا/i], ['yellow', /\byellow\b|أصفر|اصفر|صفرا/i], ['orange', /\borange\b|برتقال/i],
    ['black', /\bblack\b|أسود|اسود|سودا/i], ['white', /\bwhite\b|أبيض|ابيض|بيضا/i], ['grey', /\bgr[ea]y\b|\bsilver\b|رمادي|فضي/i], ['purple', /\bpurple\b|بنفسج/i], ['pink', /\bpink\b|وردي/i], ['sand', /\bbrown\b|\bbeige\b|\bsand\b|بني|بيج/i]];
  function paint(name, id) {
    for (var i = 0; i < WORDS.length; i++) if (WORDS[i][1].test(name || '')) return PAINT[WORDS[i][0]];
    var own = ['orange', 'blue', 'green', 'red', 'purple', 'yellow'];
    return PAINT[own[hash(id || name || '') % own.length]];
  }

  // ---------- the vehicles, from the side, facing right, standing on y = 0. c: their colour, light and shaded ----------
  function wheel(x, r, knobs) {
    var ring = 2 * Math.PI * (r - .6) / (knobs || 1) / 2;
    return C(x, -r, r, TYRE) + (knobs ? C(x, -r, fx(r - .6), 'none', ' stroke="' + TYRE + '" stroke-width="3" stroke-dasharray="' + ring.toFixed(2) + '"') : '') +
      C(x, -r, fx(r * .52), RIM, ' stroke="#8d93a8" stroke-width="1.2"') + C(x, -r, fx(r * .17), '#6d7389');
  }
  function whip(x, y) { return L('M' + x + ' ' + y + 'q-3 -24 -1 -47', '#565173', 1.3) + P('M' + (x - 1) + ' ' + (y - 47) + 'l17 4.5l-16.6 6z', '#ff7a1f'); }   // the flag every buggy carries in the dunes
  var DRAW = {
    buggy: { w: 104, h: 58, art: function (c) {
      return whip(17, -26) + L('M28 -17L20 -14M34 -17L22 -13M74 -17L84 -13M70 -18L84 -12', '#6d7389', 2.6) +
        P('M9 -27h17v9h-17z', STEEL) + P('M9 -27h17v3h-17z', '#b9bfd0') + L('M10 -20q-6 -1 -7 -6', '#6d7389', 2.4) +
        P('M40 -27l5 -17q1 -3 4 -2.4l2 .6q2.6 .8 2 3.4l-3.4 12l12 1.6l-1 4.6h-21z', '#37325a') +
        L('M31 -27L39 -53H62L76 -25M39 -53L20 -26M62 -53L58 -26', INK, 3.4) + L('M39 -53H62', INK, 4.6) +
        P('M20 -16L24 -27L36 -29L66 -27.5L95 -21.5Q99 -20.5 98 -17.5L96 -14L30 -12.5Z', c[0]) + P('M21.6 -20L97.6 -17L96 -14L30 -12.5L20 -16Z', c[1]) +
        P('M66 -27.5L95 -21.5L86 -21L64 -24.4Z', '#fff', see(.28)) + L('M63 -31l5 -4', INK, 2.6) + C(95, -19.4, 2.7, LAMP) + wheel(21, 14, 14) + wheel(86, 12, 12);
    } },
    quad: { w: 86, h: 46, art: function (c) {
      return whip(13, -30) + L('M22 -16L34 -20L52 -20L64 -14', '#6d7389', 4) + P('M26 -20h26l6 6h-34z', FRAME) +
        P('M3 -27Q8 -34 20 -33.5L33 -32L36 -26L30 -22Q24 -29 12 -26.5Z', c[0]) + P('M46 -30L58 -36Q72 -37 81 -28L83 -23.4Q72 -30.6 62 -26L56 -20H44Z', c[0]) + P('M46 -30L58 -36L62 -26L56 -20H44Z', c[1]) +
        P('M16 -35Q28 -39.5 42 -36.5L47 -31L33 -31.6L18 -33Z', '#37325a') + L('M58 -35L53 -46M49 -47.5L58 -45', INK, 3) + L('M66 -36h13M4 -35h11', STEEL, 2.4) + C(80, -29, 2.6, LAMP) + wheel(17, 13, 13) + wheel(68, 13, 13);
    } },
    '4x4': { w: 128, h: 58, art: function (c) {
      return R(-1, -39, 8, 19, TYRE, 3) + R(1, -36, 3, 13, '#8d93a8', 1.5) +
        P('M7 -13V-33Q7 -36 10 -36.4L16 -37L22 -52Q23 -55 26.4 -55H70Q73 -55 75 -52.6L87 -37.6L112 -34.6Q118 -33.6 119 -28L120 -13Z', c[0]) + P('M7 -21H119.6L120 -13H7Z', c[1]) +
        P('M21.6 -38L26.6 -50.4H45.6V-38ZM49 -38V-50.4H67.6Q69.4 -50.4 70.6 -49L79.6 -38Z', GLASS) + P('M30 -50.4h7l-5 12.4h-7zM55 -50.4h6l-5 12.4h-6z', SHINE, see(.5)) +
        R(24, -60, 46, 3.4, FRAME, 1.7) + L('M28 -57v2.4M46 -57v2.4M66 -57v2.4', FRAME, 2) + L('M81 -39V-55h-3', FRAME, 2.6) + L('M47.4 -36V-15M80 -35V-15', '#000', 1, see(.28)) + R(52, -32.6, 7, 2, '#fff', 1, see(.7)) + R(28, -32.6, 7, 2, '#fff', 1, see(.7)) +
        P('M113 -33h6q1.6 0 1.8 1.6l.6 4.4h-7.4z', '#ffe9a6') + L('M122.4 -29V-12', FRAME, 3) + R(40, -12.6, 44, 3.2, FRAME, 1.6) + R(3, -17, 5, 6, FRAME, 2) +
        P('M13 -13a15 15 0 0 1 30 0zM84 -13a15 15 0 0 1 30 0z', '#2f2b4c') + wheel(28, 12.4) + wheel(99, 12.4);
    } },
    moto: { w: 88, h: 52, art: function (c) {
      var spokes = function (x) {
        return C(x, -14.4, 14.4, 'none', ' stroke="' + TYRE + '" stroke-width="4.4"') + C(x, -14.4, 11.6, 'none', ' stroke="#aab0c4" stroke-width="1.4"') +
          L('M' + x + ' -26v23M' + (x - 11.5) + ' -14.4h23M' + (x - 8) + ' -22.4l16 16M' + (x + 8) + ' -22.4l-16 16', '#aab0c4', .8) + C(x, -14.4, 3, '#6d7389');
      };
      return spokes(17) + spokes(72) + L('M17 -14.4L38 -20L33 -33', STEEL, 3.2) + L('M72 -14.4L59 -45', STEEL, 3.6) + P('M34 -27h19l3 11q-8 5 -18 2z', '#6d7389') + L('M42 -14q-14 6 -27 2', '#b9bfd0', 3) +
        P('M36 -34Q46 -31 51 -41Q58 -43 61 -38L58 -27L50 -22L38 -25Z', c[0]) + P('M50 -22L58 -27L61 -38L55 -34Z', c[1]) + P('M8 -39Q22 -37 38 -37Q46 -37 50 -40L49 -34Q42 -31 34 -32Z', '#37325a') +
        P('M60 -35Q74 -36 85 -29Q74 -31.6 63 -29Z', c[0]) + P('M58 -46l7 -1l2 9l-6 1z', '#fff') + L('M60 -46L54 -50M54 -51.4l-4 1.4', INK, 3);
    } },
    caravan: { w: 134, h: 64, art: function (c) {
      return L('M118 -12H131', FRAME, 4) + L('M126 -12V-1', '#6d7389', 3) + C(126, -3, 3, TYRE) + P('M4 -12V-50Q4 -61 15 -61H96Q112 -61 117 -46L121 -32Q123 -24 121 -12Z', '#f7f7fb') +
        P('M4 -30H121.6Q122.4 -22 121 -12H4Z', c[0]) + P('M4 -17H121.6L121 -12H4Z', c[1]) + R(4, -33, 118, 2, c[1]) + R(15, -52, 27, 15, GLASS, 3) + R(86, -52, 21, 15, GLASS, 3) + P('M20 -52h8l-6 15h-7z', SHINE, see(.5)) +
        R(52, -53, 23, 41, '#e4e7f0', 2) + R(56, -49, 15, 14, GLASS, 2) + C(71, -29, 1.4, FRAME) + R(14, -56.6, 32, 3, c[1], 1.5) + P('M27 -12a14 14 0 0 1 28 0z', '#2f2b4c') + wheel(41, 11) + L('M10 -12v11M7 -.6h6', '#6d7389', 2.4);
    } },
    other: { w: 116, h: 50, art: function (c) {        // whatever it is, it waits under its cover
      return wheel(26, 11) + wheel(88, 11) + P('M5 -9Q3 -26 14 -30L28 -33Q36 -48 50 -48.6H66Q80 -48 90 -34L104 -30Q113 -26 111 -9Q104 -12 99 -7Q92 -12 82 -8Q70 -12 58 -8Q46 -12 34 -8Q22 -12 14 -7Q9 -11 5 -9Z', '#8fa3c7') +
        P('M66 -48.6Q80 -48 90 -34L104 -30Q113 -26 111 -9Q104 -12 99 -7Q96 -26 66 -48.6Z', '#6d80a6') + L('M28 -33Q34 -22 30 -10M50 -48Q50 -26 58 -9M90 -34Q82 -22 82 -9', '#5a6c92', 1.6) + L('M8 -18Q56 -24 109 -18', c[0], 2.6);
    } }
  };
  function vehicle(kind, c) { var v = DRAW[kind] || DRAW.other; return { w: v.w, h: v.h, art: v.art(c || PAINT.orange) }; }

  // ---------- the garage's pickup and trailer, a taxi, a train, a tent and a palm ----------
  function pickup(c) {
    c = c || PAINT.white;
    return P('M2 -14V-31Q2 -33 4 -33H45V-46Q45 -49.6 48.6 -49.6H69Q72 -49.6 74 -47L85 -33L106 -30.4Q112 -29.4 113 -24L114 -14Z', c[0]) + P('M2 -21H113.6L114 -14H2Z', c[1]) +
      P('M51 -33V-45H67.4Q69 -45 70 -43.6L77.6 -33Z', GLASS) + P('M57 -45h6l-5 12h-6z', SHINE, see(.5)) + L('M47.4 -31.6V-16M79.6 -31.6V-16', '#000', 1, see(.25)) + R(52, -28.6, 7, 2, '#8d93a8', 1) +
      P('M107 -29.6h5q1.6 0 1.9 1.7l.7 4.3h-7.6z', '#ffe9a6') + R(1, -28, 3, 6, '#e0403a', 1) + L('M4 -33H45', c[1], 2) + P('M12 -14a14 14 0 0 1 28 0zM80 -14a14 14 0 0 1 28 0z', '#2f2b4c') + wheel(26, 11.6) + wheel(94, 11.6);
  }
  function trailer(w) {                               // its hitch is at x = w + 14, where the pickup starts
    var m = w / 2;
    return L('M' + w + ' -12L' + (w + 15) + ' -13', FRAME, 3.4) + R(0, -18.4, w, 4.6, FRAME, 2) + R(0, -19.4, w, 2, '#8a86ab', 1) + R(-2, -27, 3, 12, FRAME, 1) + R(-2, -17, 4, 4, '#e0403a', 1) +
      wheel(m - 11.5, 8.4) + wheel(m + 11.5, 8.4) + P('M' + (m - 23) + ' -11.4q1 -8.4 11 -8.4h24q10 0 11 8.4h-5q-.6 -4 -5.4 -4h-25.2q-4.8 0 -5.4 4z', FRAME);
  }
  function towed(kind, c, k) {                        // the pickup with this vehicle on its trailer
    var v = kind ? vehicle(kind, c) : { w: 0, art: '' }, w = kind ? Math.max(84, v.w * k + 10) : 84;
    return { w: w + 130, art: trailer(w) + G((w - v.w * k) / 2, -19, k, v.art) + G(w + 14, 0, 1, pickup()) };
  }
  function taxi() {
    return P('M4 -11V-22Q4 -25 8 -25.6L20 -27L30 -38Q32 -40 35 -40H56Q59 -40 61.6 -38L73 -27.4L88 -25Q93 -24 93.6 -19L94 -11Z', '#e6e9f1') + P('M4 -16H93.8L94 -11H4Z', '#b7bdcf') + P('M27 -27L34.4 -36H46V-27ZM49.4 -27V-36H56.6L66 -27Z', GLASS) +
      R(38, -46, 18, 6.4, '#ffc629', 1.6) + R(41, -44, 12, 2.2, INK, 1) + L('M4 -21H92', '#ffc629', 2.4) + R(88, -23, 6, 4, '#ffe9a6', 1) + P('M13 -11a11.4 11.4 0 0 1 23 0zM66 -11a11.4 11.4 0 0 1 23 0z', '#2f2b4c') + wheel(24.5, 9.4) + wheel(77.5, 9.4);
  }
  function train() {
    return P('M0 -7V-40Q0 -44 4 -44H96Q124 -43 138 -18Q142 -9 134 -7Z', '#eef1f7') + P('M0 -17H138.6Q141 -9 134 -7H0Z', '#8d2331') + P('M0 -20H137l1.6 3H0Z', '#c9a15a') + P('M104 -39Q118 -36 127 -25H104Z', GLASS) +
      R(6, -37, 14, 12, GLASS, 2) + R(24, -37, 14, 12, GLASS, 2) + R(62, -37, 14, 12, GLASS, 2) + R(80, -37, 14, 12, GLASS, 2) + R(43, -38, 14, 28, '#cfd5e2', 2) + L('M50 -38V-10', '#9aa2b8', 1) + C(131, -14, 2.4, LAMP) + R(-6, -3.4, 156, 2.4, FRAME, 1) +
      [14, 30, 78, 94].map(function (x) { return C(x, -5.4, 3.8, TYRE); }).join('');
  }
  function tent() {
    return P('M4 0L40 -36L84 -36L112 0Z', '#f4e3c4') + P('M4 0L40 -36L58 0Z', '#5c3b28') + P('M31 0L40 -36L50 0Z', '#ffd98a') + L('M58 0L40 -36H84L112 0M70 -36L88 0', '#5c3b28', 2.4) + L('M40 -36v-5M84 -36v-5M2 0l-6 2M114 0l6 2', '#5c3b28', 2);
  }
  function palm(x, y, k) {
    return G(x, y, k, L('M0 0Q3 -24 -2 -48', '#7a5238', 4.6) + L('M0 -8l4 -1M1 -18l3.4 -1M.6 -28l3.4 -1M-.6 -38l3.4 -1', '#5c3b28', 1.4) +
      L('M-2 -48Q-14 -62 -30 -50M-2 -48Q-20 -52 -28 -36M-2 -48Q6 -64 24 -56M-2 -48Q14 -52 26 -38M-2 -48Q-4 -66 -14 -70M-2 -48Q2 -66 12 -70M-2 -48Q4 -42 12 -30M-2 -48Q-10 -42 -16 -28', '#2c7a4b', 3.4) +
      L('M-2 -48Q-14 -62 -30 -50M-2 -48Q6 -64 24 -56M-2 -48Q2 -66 12 -70', '#46a066', 1.8) + C(0, -46, 2.6, '#c7762c') + C(-5, -45, 2.4, '#a85f22'), 'dd-palm');
  }
  function flagpole(k) { return L('M0 0V-40', FRAME, 2.6) + P('M1 -40L27 -33L1 -25Z', k || '#e23b34') + C(0, -41, 2.2, FRAME); }

  // ---------- the garages: a painted sign in both languages, in the garage's own colours, over a rolling shutter ----------
  var SIGNS = [['#0b57a4', '#ffc629'], ['#0b7a4b', '#ffd95a'], ['#a81f2c', '#ffd95a'], ['#5a3296', '#ffc629'], ['#0a6f7c', '#ffd95a'], ['#2b2a5e', '#ff9a4d']];
  function signOf(id) { return SIGNS[id ? hash(id) % SIGNS.length : 0]; }
  function board(x, y, w, h, en, ar, sg, one) {
    var pad = h * .42, half = (one ? w - pad * 2 : (w - pad * 2) / 2 - 3), size = function (s, big, k) { return Math.min(h * big, half / (Math.max(1, String(s).length) * k)); };   // a long name gets smaller letters
    var a = size(en, .62, .6), b = size(ar, .66, .52), mid = y + h * .5 - 1;
    return R(x, y, w, h, sg[0], 2.5) + R(x, y + h - 3.4, w, 3.4, sg[1]) + R(x, y, w, 1.6, '#fff', 0, see(.22)) + '<g fill="#fff" font-family="Changa, sans-serif" font-weight="700">' +
      (one === 'ar' ? '' : '<text x="' + fx(one ? x + w / 2 : x + pad) + '" y="' + fx(mid + a * .33) + '" font-size="' + fx(a) + '" direction="ltr" text-anchor="' + (one ? 'middle' : 'start') + '">' + esc(en) + '</text>') +
      (one === 'en' ? '' : '<text x="' + fx(one ? x + w / 2 : x + w - pad) + '" y="' + fx(mid + b * .33) + '" font-size="' + fx(b) + '" direction="rtl" text-anchor="' + (one ? 'middle' : 'start') + '" lang="ar">' + esc(ar) + '</text>') + '</g>';
  }
  function slats(w, h) {
    var out = '', i;
    for (i = 0; i < h / 6; i++) out += R(0, i * 6, w, 6, i % 2 ? '#c9cfdd' : '#d7dce7') + R(0, i * 6 + 5, w, 1, '#9aa2b8');
    return out + R(0, h - 4, w, 4, '#6d7389') + R(w / 2 - 6, h - 9, 12, 3, '#6d7389', 1.5);
  }
  // one door. open: 0 closed … 1 rolled up; lit: somebody is in; inside: what stands there; was: how open it was a moment ago
  function bay(x, y, w, h, o) {
    var id = 'dd' + (++count), up = function (k) { return fx(-h * .9 * k); }, moving = o.was !== undefined && o.was !== o.open;
    return '<defs><clipPath id="' + id + '"><rect width="' + w + '" height="' + h + '"/></clipPath><linearGradient id="' + id + 'i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2452"/><stop offset="1" stop-color="' + (o.lit ? '#7a5a66' : '#3b3464') + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'l"><stop offset="0" stop-color="#ffd98a" stop-opacity=".62"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' +
      G(x, y, 1, R(-3, -3, w + 6, h + 3, '#8a7a72', 1) + '<g clip-path="url(#' + id + ')">' + R(0, 0, w, h, 'url(#' + id + 'i)') +
        (o.lit ? '<ellipse cx="' + w / 2 + '" cy="' + fx(h * .42) + '" rx="' + fx(w * .62) + '" ry="' + fx(h * .66) + '" fill="url(#' + id + 'l)"/>' : '') + R(0, h - 7, w, 7, '#8c7a84') + (o.inside || '') +
        '<g transform="translate(0 ' + up(o.open) + ')"><g' + (moving ? ' class="dd-roll" style="--dd-was:' + fx(h * .9 * (o.open - o.was)) + 'px"' : '') + '>' + slats(w, h) + '</g></g></g>');
  }
  function empty(w, h) {                              // a place that is free: a dashed line around it, and a plus
    var x = w / 2, y = h * .56;
    return R(fx(w * .1), fx(h * .24), fx(w * .8), fx(h * .66), 'none', 6, ' stroke="#fff" stroke-width="1.6" stroke-dasharray="5 5"' + see(.6)) + L('M' + fx(x - 7) + ' ' + fx(y) + 'h14M' + fx(x) + ' ' + fx(y - 7) + 'v14', '#fff', 2.6, see(.85));
  }
  function parked(v, w, h, cls) {                    // cls moves the group inside, so its place in the garage stays
    var k = Math.min(1, (w - 10) / v.w, (h - 16) / v.h);
    return G((w - v.w * k) / 2, h - 3, 1, '<g' + (cls ? ' class="' + cls + '"' : '') + '>' + G(0, 0, k, v.art) + '</g>');
  }
  function dim(sk, x, y, w, h) { return sk && sk.night > 0 ? R(x, y, w, h, sk.c[0], 0, see((sk.night * .5).toFixed(2))) : ''; }   // walls go dark after sunset, the inside doesn't
  function garage(o, sk) {                            // 176 wide, standing on y = 0
    var w = 176;
    return R(-2, -108, w + 4, 6, '#fff3dc', 1.5) + R(0, -104, w, 104, '#f6dfb8') + R(w - 20, -104, 20, 104, '#dcbb8b') + R(0, -8, w, 8, '#c79c69') + R(w - 16, -62, 12, 9, '#eef1f7', 1.5) + C(w - 11.6, -57.4, 3, '#aab0c4') +
      G(8, 0, 1, wheel(4, 6) + G(0, -11, 1, wheel(4, 6)) + G(0, -22, 1, wheel(4, 6))) + dim(sk, -2, -108, w + 4, 108) +
      bay(24, -66, 122, 66, { open: o.open, was: o.was, lit: o.lit, inside: o.vehicle ? parked(o.vehicle, 122, 66, o.arrives ? 'dd-in' : '') : o.empty ? empty(122, 66) : '' }) + board(8, -101, w - 16, 27, o.en, o.ar, o.sign);
  }

  // ---------- the sky over Liwa: the time it is now, and that day's sunrise and sunset ----------
  var LAT = 23.0, LON = 53.79, RAD = Math.PI / 180;
  function sun(ms) {                                  // in hours, UAE time; right to about two minutes
    var d = new Date(ms + 4 * 3600e3), day = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5, b = 360 / 365 * (day - 81) * RAD;
    var late = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b), tilt = 23.45 * RAD * Math.sin(360 / 365 * (284 + day) * RAD);
    var half = Math.acos((Math.sin(-.833 * RAD) - Math.sin(LAT * RAD) * Math.sin(tilt)) / (Math.cos(LAT * RAD) * Math.cos(tilt))) / RAD / 15, noon = 12 - (LON - 60) * 4 / 60 - late / 60;
    return { now: d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600, rise: noon - half, set: noon + half };
  }
  //           sky: top, middle, low             sun, its glow          far dune: light, shade  big dune: light, shade  sand in front: light, shade
  var SKY = {
    night:  ['#0c1140', '#262a68', '#574a86', '#f4efff', '#8d86c9', '#3c3870', '#2c295a', '#4c4480', '#2b2756', '#5b5190', '#3a3468'],
    dawn:   ['#27337c', '#b0668f', '#ffc79a', '#fff1c4', '#ffd29b', '#c98a86', '#8d5e7c', '#dc7f5c', '#8c4763', '#eba676', '#b5695f'],
    day:    ['#0f62b0', '#3f9fe0', '#c4e8f7', '#fff6cf', '#fff3c0', '#f0b67c', '#d9945c', '#f28f45', '#c65a2a', '#fbc27a', '#e39345'],
    later:  ['#1c63b3', '#86c0ec', '#ffe9c0', '#fff4c4', '#ffeaa6', '#efad72', '#d08453', '#f38539', '#b84e28', '#fdbd70', '#de8440'],
    gold:   ['#3556a4', '#f0a28c', '#ffd98a', '#fff0b0', '#ffdc82', '#eda267', '#c4734f', '#f47c33', '#a93f28', '#ffb765', '#d9763a'],
    sunset: ['#33226b', '#d64a63', '#ffb04e', '#ffe28a', '#ffb347', '#b4566a', '#7a3767', '#e4532d', '#701f3f', '#f28b4a', '#a83f43'],
    dusk:   ['#191a58', '#6a3f8a', '#f08a72', '#ffd9a0', '#ff9d7a', '#7a4a80', '#4f3270', '#94465f', '#432458', '#a9637a', '#653f6e'],
    late:   ['#5a0a24', '#c0152f', '#ff8a3c', '#ffe08a', '#ff7a3c', '#7d1630', '#520d2a', '#a81d2c', '#3f0a24', '#c8402f', '#74152c']   // someone isn't back
  };
  function mix(a, b, k) { return '#' + [1, 3, 5].map(function (i) { return ('0' + Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16)).slice(-2); }).join(''); }
  function sky(ms, late) {
    var s = sun(ms), t = s.now, i = 0;
    var k = [[0, 'night'], [s.rise - 1.2, 'night'], [s.rise, 'dawn'], [s.rise + 1.4, 'day'], [s.set - 2.6, 'day'], [s.set - 1.8, 'later'], [s.set - .9, 'gold'], [s.set - .1, 'sunset'], [s.set + .6, 'dusk'], [s.set + 1.4, 'night'], [24, 'night']];
    while (i < k.length - 2 && t >= k[i + 1][0]) i++;
    var f = Math.max(0, Math.min(1, (t - k[i][0]) / (k[i + 1][0] - k[i][0])));
    var c = late ? SKY.late.slice() : SKY[k[i][1]].map(function (v, j) { return mix(v, SKY[k[i + 1][1]][j], f); });
    return { c: c, up: (t - s.rise) / (s.set - s.rise), night: Math.max(0, Math.min(1, t < 12 ? (s.rise + .3 - t) / .9 : (t - s.set + .1) / .9)), late: !!late, sun: s };
  }
  // The sky with the sun where it stands now, or the moon and the stars. ground: how far down the sand starts
  function heaven(sk, W, ground) {
    var c = sk.c, id = 'dd' + (++count), up = Math.max(0, Math.min(1, sk.late ? .985 : sk.up)), x, y, r = 11, i;
    var out = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="' + c[4] + '" stop-opacity=".8"/><stop offset=".5" stop-color="' + c[4] + '" stop-opacity=".22"/><stop offset="1" stop-color="' + c[4] + '" stop-opacity="0"/></radialGradient></defs>' + R(0, 0, W, ground + 30, 'url(#' + id + ')');
    if (sk.night > .55 && !sk.late) {
      for (i = 0; i < 38; i++) { r = (r * 16807) % 2147483647; x = r % W; r = (r * 16807) % 2147483647; y = r % Math.round(ground * .8); out += C(x, y, i % 6 ? .8 : 1.4, '#fff', see((.35 + (i % 4) * .18).toFixed(2))); }
      return out + C(fx(W * .76), fx(ground * .3), 12, '#fbf4d9') + C(fx(W * .76 + 5.4), fx(ground * .3 - 3.4), 10.6, mix(c[0], c[1], .35));
    }
    x = W * (.08 + .84 * up); y = ground + 6 - Math.sin(Math.PI * up) * ground * .8;
    return out + C(fx(x), fx(y), sk.late ? 96 : 78, 'url(#' + id + 'g)') + C(fx(x), fx(y), sk.late ? 25 : 17, c[3]);
  }
  // The dunes behind. The big one stands for Tal Moreeb: one sharp crest, sun on one side and shade on the other
  function dunes(sk, W, y0) {
    var c = sk.c, k = W / 390, at = function (d) { var i = 0; return d.replace(/-?\d+(\.\d+)?/g, function (v) { return i++ % 2 ? fx(y0 + Number(v)) : fx(v * k); }); };
    return P(at('M0 -4 C40 -18 80 -26 112 -28 C150 -20 190 -6 250 -10 C310 -16 350 -30 390 -34 L390 40 L0 40 Z'), c[5]) + P(at('M112 -28 C124 -14 118 0 136 16 L250 16 L250 -10 C190 -6 150 -20 112 -28 Z'), c[6]) +
      P(at('M60 26 C130 20 196 -22 262 -58 C300 -34 346 -8 390 2 L390 60 L60 60 Z'), c[7]) + P(at('M262 -58 C276 -34 252 -18 278 2 C296 16 286 30 306 44 L390 44 L390 2 C346 -8 300 -34 262 -58 Z'), c[8]);
  }
  function sand(sk, W, H, y0) {
    var c = sk.c, k = W / 390, at = function (d) { var i = 0; return d.replace(/-?\d+(\.\d+)?/g, function (v) { return i++ % 2 ? fx(y0 + Number(v)) : fx(v * k); }); };
    return P(at('M0 16 C70 6 150 8 220 18 S340 26 390 14') + 'V' + H + 'H0Z', c[9]) + P(at('M0 46 C90 34 150 56 250 50 S350 38 390 48') + 'V' + H + 'H0Z', c[10], see(.45));
  }
  function shade(x, y, w) { return '<ellipse cx="' + fx(x) + '" cy="' + fx(y) + '" rx="' + fx(w / 2) + '" ry="3.4" fill="' + INK + '"' + see(.2) + '/>'; }
  function track(x, y, w) { return L('M' + x + ' ' + fx(y) + 'q' + w / 2 + ' -9 ' + w + ' -2M' + x + ' ' + fx(y + 7) + 'q' + w / 2 + ' -9 ' + w + ' -2', INK, 2.6, ' stroke-dasharray="5 4"' + see(.2)); }
  // ago: how many ms ago it changed, so that a redraw goes on with the movement instead of starting it again
  // keep: the side that is never cut off on a narrow phone
  function frame(W, H, inner, cls, ago, keep) { return '<svg class="' + cls + '"' + (ago ? ' style="--dd-at:-' + Math.round(ago) + 'ms"' : '') + ' viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="x' + (keep || 'Mid') + 'YMax slice" aria-hidden="true" focusable="false">' + inner + '</svg>'; }

  // ---------- where the vehicle is now ----------
  // o.state: 'none' an empty place, 'asked' waiting at the shutter, 'stored' inside, 'preparing', 'bringing' on the
  // trailer, 'yours' handed over, 'out' in the dunes, 'late' not back in time. o.was: the state a moment ago, so it moves.
  // o.ms: the time; o.kind and o.colour: the vehicle; o.id, o.en and o.ar: the garage and its sign; o.w and o.h: the size
  function where(o) {
    var W = o.w || 390, H = o.h || 220, st = o.state, top = H - 74, sk = sky(o.ms, st === 'late'), v = o.kind ? vehicle(o.kind, o.colour) : null, floor = H - 24, out = heaven(sk, W, top) + dunes(sk, W, top), t;
    var fresh = !!o.was && o.was !== st, names = { sign: signOf(o.id || ''), en: o.en || 'Dhafra Dock', ar: o.ar || 'مرسى الظفرة' };
    var place = function (more) { return sand(sk, W, H, top) + palm(206, floor - 4, .9) + shade(102, floor, 190) + G(14, floor, 1, garage(Object.assign({}, names, more), sk)); };
    var stands = function (x, y, k, cls) { return shade(x, floor + y, v.w * k) + G(x - v.w * k / 2, floor + y, 1, '<g' + (cls ? ' class="' + cls + '"' : '') + '>' + G(0, 0, k, v.art) + '</g>'); };
    if (st === 'none') out += place({ open: 1, empty: true });
    else if (st === 'asked') out += place({ open: 0 }) + stands(Math.min(W - v.w / 2 - 14, 292), 7, 1, fresh ? 'dd-in' : '');
    else if (st === 'stored') out += place({ open: .86, was: fresh ? 0 : undefined, lit: true, vehicle: v, arrives: fresh });
    else if (st === 'preparing') out += place({ open: 1, was: fresh ? .86 : undefined, lit: true }) + stands(Math.min(W - v.w / 2 - 14, 262), 8, 1, fresh ? 'dd-out' : '');
    else if (st === 'bringing') { t = towed(o.kind, o.colour, Math.min(.84, 96 / v.w)); out += sand(sk, W, H, top) + track(0, floor + 2, 60) + shade(W / 2, floor + 1, t.w) + G((W - t.w) / 2, floor + 1, 1, '<g class="dd-drive">' + t.art + '</g>'); }
    else if (st === 'yours') out += sand(sk, W, H, top) + track(16, floor + 3, 190) + stands(W * .62, 2, Math.min(1.25, 124 / v.w), fresh ? 'dd-in' : '');
    else out += G(202.5 * W / 390, top - 23, 1, '<g transform="rotate(-28) scale(.5)">' + G(-v.w / 2, 0, 1, v.art) + '</g>', 'dd-far') + sand(sk, W, H, top) + track(16, floor - 8, 190);
    return frame(W, H, out, 'dd-scene is-' + st, o.ago, 'Min');
  }

  // ---------- the garage's own yard: its sign across the whole building, and three doors ----------
  // o.bays: up to three of { state: 'asked' | 'stored' | 'preparing' | 'ready' | 'out' | 'late' | 'none', kind, colour, was }; anything else is a closed door
  function yard(o) {
    var W = 390, H = o.h || 150, floor = H - 15, late = o.bays.some(function (b) { return b && b.state === 'late'; }), sk = sky(o.ms, late), roof = floor - 104, out = heaven(sk, W, floor - 30) + dunes(sk, W, floor - 62) + R(0, floor - 2, W, H - floor + 2, sk.c[9]) + R(0, floor + 5, W, H - floor, sk.c[10], 0, see(.45));
    out += R(6, roof, W - 12, 5, '#fff3dc', 1.5) + R(9, roof + 4, W - 18, 100, '#f6dfb8') + R(9, floor - 7, W - 18, 7, '#c79c69') + dim(sk, 6, roof, W - 12, 104);
    for (var i = 0; i < 3; i++) {
      var b = o.bays[i], x = 17 + i * 121, w = 114, h = 61, v = b && b.kind ? vehicle(b.kind, b.colour) : null, st = b ? b.state : '', fresh = !!b && !!b.was && b.was !== st, d = { open: 0 };
      if (st === 'none') d = { open: 1, inside: empty(w, h) };
      else if (st === 'asked') d = { open: .4, was: fresh ? 0 : undefined, inside: parked(v, w, h, 'dd-ghost') };
      else if (st === 'stored') d = { open: .9, was: fresh ? .4 : undefined, lit: true, inside: parked(v, w, h, fresh ? 'dd-in' : '') };
      else if (st === 'preparing' || st === 'ready') d = { open: 1, was: fresh ? .9 : undefined, lit: true, inside: parked(v, w, h) };
      else if (st === 'out' || st === 'late') d = { open: 1, inside: R(w * .1, h * .22, w * .8, h * .68, 'none', 6, ' stroke="' + (st === 'late' ? '#ff5a4d' : '#ffc629') + '" stroke-width="2" stroke-dasharray="5 5"' + (st === 'late' ? ' class="dd-beat"' : '')) + G(w / 2 - 20, h - 4, .8, flagpole(st === 'late' ? '#ff5a4d' : '#ffc629')) };
      out += bay(x, floor - h, w, h, d);
    }
    return frame(W, H, out + board(13, roof + 7, W - 26, 29, o.en, o.ar, signOf(o.id || '')), 'dd-scene dd-yard' + (late ? ' is-late' : ''), o.ago);
  }

  // ---------- small drawings: a vehicle on its card, and the choices on the forms ----------
  function tile(W, H, k, inner, from, to, land) {
    var id = 'dd' + (++count);
    return frame(W, H, '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (from || '#bfe3f7') + '"/><stop offset="1" stop-color="' + (to || '#fff1d6') + '"/></linearGradient></defs>' + R(0, 0, W, H, 'url(#' + id + ')') +
      P('M0 ' + (H - 15) + 'Q' + W * .3 + ' ' + (H - 21) + ' ' + W * .6 + ' ' + (H - 14) + 'T' + W + ' ' + (H - 17) + 'V' + H + 'H0Z', land || '#f6b36a') + inner, 'dd-tile');
  }
  function thumb(kind, c) {
    var W = 80, H = 60, v = vehicle(kind, c), k = Math.min(.66, 70 / v.w, 48 / v.h);
    return tile(W, H, k, shade(W / 2, H - 7, v.w * k) + G((W - v.w * k) / 2, H - 7, k, v.art));
  }
  var PICS = {
    train: function () { return G(-8, 47, .5, train()); },
    taxi: function () { return G(6, 47, .6, taxi()); },
    lift: function () { return G(2, 47, .56, pickup()); },
    camp: function () { return G(8, 48, .44, tent()) + G(58, 48, .5, flagpole()); },
    garage: function () { return G(7, 49, .31, garage({ open: .5, lit: true, sign: SIGNS[0], en: '', ar: '' })); },
    pin: function () { return P('M34 52C22 38 20 32 20 27a14 14 0 0 1 28 0c0 5 -2 11 -14 25z', '#e23b34') + C(34, 27, 5.4, '#fff'); },
    pull: function () { return '<g transform="translate(36 46) rotate(-12) scale(.4)">' + vehicle('4x4', PAINT.white).art + '</g>' + L('M2 38Q18 46 36 39', '#e23b34', 2.4) + P('M28 60V47Q46 40 80 49V60Z', '#f6b36a'); },
    tow: function () { return G(24, 47, .42, pickup(PAINT.yellow)) + L('M28 37L18 24L8 40', FRAME, 2.6) + '<g transform="translate(-26 49) rotate(-9) scale(.36)">' + vehicle('4x4', PAINT.white).art + '</g>'; },
    any: function () { return G(4, 47, .36, pickup(PAINT.yellow)) + G(38, 51, .36, pickup(PAINT.blue)); },
    tyreDown: function () { return bigTyre(26, 48, 17) + L('M54 20V40M47 34l7 7l7 -7', '#c8202f', 3.6); },
    tyreUp: function () { return bigTyre(26, 48, 17) + L('M54 41V21M47 27l7 -7l7 7', '#0b7a4b', 3.6); },
    tyreBoth: function () { return bigTyre(26, 48, 17) + L('M50 20V38M45 33l5 5l5 -5', '#c8202f', 3.2) + L('M62 41V23M57 28l5 -5l5 5', '#0b7a4b', 3.2); },
    user: function () { return person(34, 60, 1); },
    host: function () { return G(-4, 49, .3, garage({ open: .5, lit: true, sign: SIGNS[1], en: '', ar: '' })) + person(56, 60, .78); }
  };
  function pic(name) { return tile(68, 60, 1, (PICS[name] || PICS.pin)()); }
  function bigTyre(x, y, r) { return C(x, y - r, r, TYRE) + C(x, y - r, r - .8, 'none', ' stroke="#4a4568" stroke-width="2" stroke-dasharray="3 3"') + C(x, y - r, fx(r * .56), RIM, ' stroke="#8d93a8" stroke-width="1.4"') + C(x, y - r, fx(r * .2), '#6d7389') + L('M' + x + ' ' + fx(y - r * 1.5) + 'v' + fx(r) + 'M' + fx(x - r * .5) + ' ' + (y - r) + 'h' + r, '#8d93a8', 1.4); }
  function person(x, y, k) {                          // someone from here: a kandura and a ghutra
    return G(x, y, k, P('M-19 0Q-18 -19 -8 -21H8Q18 -19 19 0Z', '#f7f7fb') + P('M-3 -21L0 -13L3 -21Z', '#c3c8d8') + C(0, -31, 9.4, '#c98d62') + P('M-13 -17Q-15 -44 0 -44.6Q15 -44 13 -17Q8 -22 9 -33Q0 -39 -9 -33Q-8 -22 -13 -17Z', '#e23b34') + L('M-10.6 -36.6Q0 -42.4 10.6 -36.6', INK, 2.6) + P('M-9 -34Q-9.4 -20.4 0 -20Q9.4 -20.4 9 -34Q7.4 -27.4 0 -28Q-7.4 -27.4 -9 -34Z', INK));
  }

  // ---------- the pictures on the home screen ----------
  function stuck(W, H) {                              // a 4x4 up to its axles, and a rope on the way
    return frame(W, H, P('M0 ' + (H - 30) + 'C60 ' + (H - 46) + ' 120 ' + (H - 40) + ' ' + W + ' ' + (H - 58) + 'V' + H + 'H0Z', '#9c1826') + '<g transform="translate(' + (W - 124) + ' ' + (H - 16) + ') rotate(-13) scale(.94)">' + vehicle('4x4', PAINT.white).art + '</g>' +
      L('M0 ' + (H - 34) + 'Q' + (W - 170) / 2 + ' ' + (H - 14) + ' ' + (W - 126) + ' ' + (H - 26), '#ffc629', 3) + P('M' + (W - 150) + ' ' + H + 'C' + (W - 130) + ' ' + (H - 26) + ' ' + (W - 100) + ' ' + (H - 24) + ' ' + (W - 74) + ' ' + (H - 34) + 'S' + (W - 20) + ' ' + (H - 34) + ' ' + W + ' ' + (H - 40) + 'V' + H + 'Z', '#7a0f1d'), 'dd-scene dd-stuck', 0, 'Max');
  }
  function shop(kind) {                               // the two services: a door rolling up on a vehicle, and a tyre with its gauge
    var W = 170, H = 84;
    if (kind === 'storage') return frame(W, H, bay(14, 12, W - 28, H - 12, { open: .55, lit: true, inside: parked(vehicle('buggy', PAINT.red), W - 28, H + 6) }) + R(6, 2, W - 12, 8, '#ffc629', 2), 'dd-scene');
    return frame(W, H, bigTyre(52, H + 8, 40) + L('M92 58Q112 76 122 46', INK, 4.4) + C(130, 34, 22, '#fff', ' stroke="' + INK + '" stroke-width="4"') + needle(130, 34, 16, -.5) + L('M130 56v10', INK, 4), 'dd-scene');
  }
  function needle(x, y, r, v) {                       // v: -1 empty … 1 full
    var a = (v * 105 - 90) * RAD, arc = function (f, t, c) { var p = function (g) { var q = (g * 105 - 90) * RAD; return fx(x + Math.cos(q) * r) + ' ' + fx(y + Math.sin(q) * r); }; return '<path d="M' + p(f) + 'A' + r + ' ' + r + ' 0 0 1 ' + p(t) + '" fill="none" stroke="' + c + '" stroke-width="' + fx(r * .22) + '"/>'; };
    return arc(-1, -.4, '#e23b34') + arc(-.36, .36, '#ffc629') + arc(.4, 1, '#2f9e58') + L('M' + x + ' ' + y + 'L' + fx(x + Math.cos(a) * r * .74) + ' ' + fx(y + Math.sin(a) * r * .74), INK, fx(r * .16)) + C(x, y, fx(r * .16), INK);
  }

  // ---------- the condition record: damage, fuel and keys as pictures ----------
  function check(what, value) {
    var a = '';
    if (what === 'marks') a = P('M22 3L38 8V21Q38 33 22 40Q6 33 6 21V8Z', value === 'none' ? '#0b7a4b' : '#d9930f') + (value === 'none' ? L('M14.6 21l5.4 5.6l10 -11', '#fff', 3.6) : L('M22 12v11', '#fff', 3.8) + C(22, 30, 2.3, '#fff'));
    if (what === 'fuel') a = needle(22, 27, 17, value === 'full' ? .86 : value === 'half' ? 0 : -.72);
    if (what === 'keys') a = [0, 1].slice(0, Number(value) || 1).map(function (i) { return '<g transform="rotate(' + (Number(value) > 1 ? i * 34 - 17 : 0) + ' 22 12)">' + C(22, 12, 8, 'none', ' stroke="' + (i ? '#b97a08' : '#e0a114') + '" stroke-width="4"') + L('M22 20V38M22 31h5.4M22 37h5.4', i ? '#b97a08' : '#e0a114', 4) + '</g>'; }).join('');
    return '<svg class="dd-check" viewBox="0 0 44 42" aria-hidden="true" focusable="false">' + a + '</svg>';
  }

  // ---------- how they meet: the garage's trailer from one side, the owner from the other ----------
  // way: 'taxi' train, taxi and the desert; 'train' at the station; 'camp' at their camp; 'garage' at the garage's door
  function route(way, kind, c) {
    var W = 330, H = 44, y = 38, line = function (x, w) { return L('M' + x + ' ' + (y - 1) + 'h' + w, '#b98a4e', 2, ' stroke-dasharray="1 6"'); }, end = way === 'garage' ? 0 : way === 'taxi' ? 172 : 232;
    var out = L('M0 ' + y + 'H' + W, '#e8c48f', 2.4) + G(2, y, .32, garage({ open: .5, lit: true, sign: SIGNS[0], en: '', ar: '' }));
    if (way !== 'garage') { var t = towed(kind, c, .84); out += line(62, end - 64) + G(70, y, .36, t.art); }
    if (way === 'taxi') out += G(end + 6, y, .86, flagpole()) + line(214, 60) + G(208, y, .4, taxi()) + G(268, y, .4, train());
    else if (way === 'train') out += G(end - 34, y, .86, flagpole()) + G(end + 6, y, .5, train());
    else if (way === 'camp') out += G(end - 26, y, .5, tent()) + G(end + 44, y, .8, flagpole());
    else out += G(70, y, .62, vehicle(kind, c).art) + G(152, y, .86, flagpole());
    return '<svg class="dd-route" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">' + out + '</svg>';
  }

  // ---------- "Back by": the sun goes down from the time they left to the time they said ----------
  // o.part: how much of that time is gone, 0 … 1; o.from and o.by: both times as text; o.late: it has passed
  function sundown(o) {
    var W = 330, H = 62, f = Math.max(0, Math.min(1, o.part)), x = 34 + 250 * f, y = 14 + 36 * f * f, id = 'dd' + (++count), trail = '', i, q;
    for (i = 0; i <= 25; i++) { q = i / 25; trail += (i ? 'L' : 'M') + fx(34 + 250 * q) + ' ' + fx(14 + 36 * q * q); }
    return '<svg class="dd-sundown" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><radialGradient id="' + id + '"><stop offset="0" stop-color="#ffc629" stop-opacity=".75"/><stop offset="1" stop-color="#ffc629" stop-opacity="0"/></radialGradient></defs>' +
      L(trail, '#fff', 1.6, ' stroke-dasharray="1 5"' + see(.65)) + C(fx(x), fx(y), 24, 'url(#' + id + ')') + C(fx(x), fx(y), 9.5, o.late ? '#ff5a4d' : '#ffd95a') +
      P('M0 50C60 42 120 46 170 51S280 56 330 46V62H0Z', o.late ? '#4a0a22' : '#241a55') + P('M0 57C70 50 150 58 210 57S300 52 330 56V62H0Z', o.late ? '#33071a' : '#1b1445') + '</svg>';
  }
  // the desert behind the app, on a computer: a garage on one side, a trailer on its way to the dunes on the other (o.bare: neither)
  function world(o) {
    var W = 640, H = 360, top = 236, sk = sky(o.ms, o.late), t = towed('buggy', PAINT.red, .84), floor = 330;
    return frame(W, H, heaven(sk, W, top) + dunes(sk, W, top) + sand(sk, W, H, top) + (o.bare ? palm(34, 322, 1.7) + palm(74, 338, 1.2) + palm(606, 330, 1.5) : palm(24, 296, 1.1) + palm(8, 312, 1.4) + shade(128, floor, 190) + G(40, floor, 1, garage({ open: .86, lit: true, vehicle: vehicle('4x4', PAINT.white), sign: SIGNS[0], en: 'Dhafra Dock', ar: 'مرسى الظفرة' }, sk)) +
      shade(530, 318, t.w * .8) + G(530 - t.w * .4, 318, .8, t.art)), 'dd-scene');
  }
  // the picture on a garage's poster (poster.js writes the words and the code on it): its own front, at sunset
  function poster(W, H, id) {
    var sk = { c: SKY.sunset, up: .93, night: 0 }, sg = signOf(id), k = 4.24, land = 1700, i, rows = '';
    for (i = 0; i < 5; i++) rows += R(250, 896 + i * 26, 1154, 26, i % 2 ? '#c9cfdd' : '#d7dce7') + R(250, 918 + i * 26, 1154, 4, '#9aa2b8');
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><defs><linearGradient id="pi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2452"/><stop offset="1" stop-color="#7a5a66"/></linearGradient><radialGradient id="pl"><stop offset="0" stop-color="#ffd98a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' +
      '<g transform="scale(' + k + ')">' + heaven(sk, 390, 158) + dunes(sk, 390, 166) + '</g>' + R(0, 700, W, 1300, sk.c[9]) +
      R(40, 584, W - 80, 40, '#fff3dc', 8) + R(64, 612, W - 128, land - 420, '#f6dfb8') + R(W - 204, 612, 140, land - 420, '#dcbb8b') + R(64, 1812, W - 128, 80, '#c79c69') +
      R(90, 640, W - 180, 210, sg[0], 12) + R(90, 832, W - 180, 22, sg[1]) + R(230, 876, 1194, 1016, '#8a7a72', 6) + R(250, 896, 1154, 996, 'url(#pi)') + '<ellipse cx="' + W / 2 + '" cy="1330" rx="760" ry="640" fill="url(#pl)"/>' + rows + R(250, 1026, 1154, 20, '#6d7389') +
      P('M0 1900C300 1866 620 1880 900 1896S1420 1900 ' + W + ' 1868V' + H + 'H0Z', '#ffc070') + P('M0 2060C380 2020 700 2090 1040 2070S1500 2030 ' + W + ' 2052V' + H + 'H0Z', '#e8924a', see(.55)) +
      '<ellipse cx="1356" cy="2122" rx="236" ry="20" fill="' + INK + '" opacity=".22"/>' + G(1112, 2122, 4.7, vehicle('buggy', PAINT.red).art) + '</svg>';
  }
  // what can be seen under the shutter on the first screen: someone is in
  function peek() {
    var id = 'dd' + (++count);
    return frame(390, 118, '<defs><radialGradient id="' + id + '" cx=".5" cy=".1" r=".75"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' + R(0, 0, 390, 118, '#2f2856') + R(0, 0, 390, 118, 'url(#' + id + ')') + R(0, 100, 390, 18, '#7d6c78') +
      shade(200, 107, 230) + G(74, 107, 2.35, vehicle('buggy', PAINT.red).art), 'dd-scene');
  }
  // the strip of dunes under the bar at the top of every screen
  function horizon(sk) {
    var c = sk.c;
    return '<svg class="dd-horizon" viewBox="0 0 390 18" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + P('M0 10C50 2 90 2 130 7S230 14 290 6S360 1 390 4V18H0Z', c[5]) + P('M0 14C60 10 120 6 176 11S300 17 390 9V18H0Z', c[9]) + '</svg>';
  }

  return { vehicle: vehicle, paint: paint, signOf: signOf, sun: sun, sky: sky, where: where, yard: yard, thumb: thumb, pic: pic, stuck: stuck, shop: shop, check: check, route: route, horizon: horizon, sundown: sundown, world: world, peek: peek, poster: poster, mix: mix, KINDS: Object.keys(DRAW) };
})();
