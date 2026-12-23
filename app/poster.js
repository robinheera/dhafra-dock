/* Dhafra Dock: a garage's poster for its gate, drawn on its own phone. No service, no cost, works offline.
   First a QR code encoder (byte mode, error correction level M, versions 1 to 10), written from the rules in the
   QR code standard, ISO/IEC 18004. Then the A4 poster around the code, in Arabic and English. */
(function () {
  'use strict';

  // ---------------- QR code ----------------
  // for each version: error correction bytes per block, the number of blocks, and all bytes together
  var SIZES = [null, [10, 1, 26], [16, 1, 44], [26, 1, 70], [18, 2, 100], [24, 2, 134], [16, 4, 172], [18, 4, 196], [22, 4, 242], [22, 5, 292], [26, 5, 346]];
  var ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  var MASKS = [
    function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; },
    function (x) { return x % 3 === 0; }, function (x, y) { return (x + y) % 3 === 0; },
    function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; }, function (x, y) { return (x * y) % 2 + (x * y) % 3 === 0; },
    function (x, y) { return ((x * y) % 2 + (x * y) % 3) % 2 === 0; }, function (x, y) { return ((x + y) % 2 + (x * y) % 3) % 2 === 0; }
  ];
  // the number field the error correction works in: 256 values, built from the polynomial 0x11D
  var EXP = [], LOG = [];
  for (var i = 0, v = 1; i < 255; i++) { EXP[i] = v; LOG[v] = i; v = v * 2 ^ (v > 127 ? 0x11D : 0); }
  function times(a, b) { return a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0; }
  function correction(data, n) {   // n error correction bytes for one block
    var gen = [1], rest = [], a, b;
    for (a = 0; a < n; a++) {
      var next = gen.concat(0);
      for (b = 0; b < gen.length; b++) next[b + 1] ^= times(gen[b], EXP[a]);
      gen = next;
    }
    for (a = 0; a < n; a++) rest.push(0);
    data.forEach(function (d) {
      var f = d ^ rest.shift();
      rest.push(0);
      for (var k = 0; k < n; k++) rest[k] ^= times(gen[k + 1], f);
    });
    return rest;
  }
  function utf8(text) { return unescape(encodeURIComponent(text)).split('').map(function (c) { return c.charCodeAt(0); }); }
  function room(ver) { return SIZES[ver][2] - SIZES[ver][0] * SIZES[ver][1]; }   // bytes left for data

  // the code as rows of true (dark) and false (light), without the quiet border
  function qr(text) {
    var bytes = utf8(text), ver = 1;
    while (ver < 10 && bytes.length + 2 > room(ver)) ver++;
    if (bytes.length + (ver > 9 ? 3 : 2) > room(ver)) throw new Error('This address is too long for the QR code');
    var bits = [], put = function (value, n) { for (var k = n - 1; k >= 0; k--) bits.push(value >> k & 1); };
    put(4, 4); put(bytes.length, ver > 9 ? 16 : 8); bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, room(ver) * 8 - bits.length)); put(0, (8 - bits.length % 8) % 8);
    var data = [];
    for (var p = 0; p < bits.length; p += 8) data.push(parseInt(bits.slice(p, p + 8).join(''), 2));
    for (var fill = 0xEC; data.length < room(ver); fill ^= 0xEC ^ 0x11) data.push(fill);

    // split into blocks, add error correction to each, and mix them
    var ecLen = SIZES[ver][0], count = SIZES[ver][1], total = SIZES[ver][2], small = Math.floor(total / count) - ecLen, longFrom = count - total % count, blocks = [], at = 0;
    for (var b = 0; b < count; b++) { var len = small + (b >= longFrom ? 1 : 0), part = data.slice(at, at + len); at += len; blocks.push({ d: part, e: correction(part, ecLen) }); }
    var all = [], c;
    for (c = 0; c <= small; c++) blocks.forEach(function (k) { if (c < k.d.length) all.push(k.d[c]); });
    for (c = 0; c < ecLen; c++) blocks.forEach(function (k) { all.push(k.e[c]); });

    // the fixed patterns
    var n = 17 + 4 * ver, m = [], fixed = [], x, y;
    for (y = 0; y < n; y++) { m.push([]); fixed.push([]); for (x = 0; x < n; x++) { m[y].push(false); fixed[y].push(false); } }
    var set = function (px, py, on) { if (px >= 0 && py >= 0 && px < n && py < n) { m[py][px] = !!on; fixed[py][px] = true; } };
    for (x = 0; x < n; x++) { set(x, 6, x % 2 === 0); set(6, x, x % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (f) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var far = Math.max(Math.abs(dx), Math.abs(dy)); set(f[0] + dx, f[1] + dy, far !== 2 && far !== 4); }
    });
    var last = ALIGN[ver].length - 1;
    ALIGN[ver].forEach(function (cx, ix) {
      ALIGN[ver].forEach(function (cy, iy) {
        if ((ix === 0 && iy === 0) || (ix === 0 && iy === last) || (ix === last && iy === 0)) return;
        for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      });
    });
    var format = function (mask) {   // which mask and which correction level, written twice
      var rem = mask, bit, k;        // level M is 00, so only the mask's three bits are left
      for (k = 0; k < 10; k++) rem = rem << 1 ^ (rem >> 9) * 0x537;
      var code = (mask << 10 | rem) ^ 0x5412;
      for (k = 0; k < 15; k++) {
        bit = code >> k & 1;
        if (k < 6) set(8, k, bit); else if (k < 8) set(8, k + 1, bit); else if (k === 8) set(7, 8, bit); else set(14 - k, 8, bit);
        if (k < 8) set(n - 1 - k, 8, bit); else set(8, n - 15 + k, bit);
      }
      set(8, n - 8, true);
    };
    format(0);
    if (ver > 6) {
      var rv = ver, q;
      for (q = 0; q < 12; q++) rv = rv << 1 ^ (rv >> 11) * 0x1F25;
      var vcode = ver << 12 | rv;
      for (q = 0; q < 18; q++) { set(n - 11 + q % 3, Math.floor(q / 3), vcode >> q & 1); set(Math.floor(q / 3), n - 11 + q % 3, vcode >> q & 1); }
    }

    // the data, in a zigzag from the bottom right corner
    var bitAt = 0;
    for (var right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var step = 0; step < n; step++) {
        for (var side = 0; side < 2; side++) {
          x = right - side; y = (right + 1 & 2) === 0 ? n - 1 - step : step;
          if (!fixed[y][x] && bitAt < all.length * 8) { m[y][x] = (all[bitAt >> 3] >> 7 - (bitAt & 7) & 1) === 1; bitAt++; }
        }
      }
    }

    // try all eight masks and keep the one that is easiest to read
    var flip = function (mask) { for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++) if (!fixed[yy][xx] && MASKS[mask](xx, yy)) m[yy][xx] = !m[yy][xx]; };
    var best = 0, low = Infinity;
    for (var k = 0; k < 8; k++) { flip(k); format(k); var s = harder(m); if (s < low) { low = s; best = k; } flip(k); }
    flip(best); format(best);
    return m;
  }
  function harder(m) {   // the standard's penalty points: long runs, blocks, lookalikes of the corner squares, uneven light and dark
    var n = m.length, points = 0, dark = 0, x, y;
    var line = function (get) {
      var run = 0, was = null, text = '';
      for (var k = 0; k < n; k++) {
        var on = get(k);
        if (on === was) { run++; if (run === 5) points += 3; else if (run > 5) points++; } else { run = 1; was = on; }
        text += on ? '1' : '0';
      }
      for (var p = 0; p + 11 <= n; p++) { var part = text.substr(p, 11); if (part === '10111010000' || part === '00001011101') points += 40; }
    };
    for (y = 0; y < n; y++) { line(function (k) { return m[y][k]; }); line(function (k) { return m[k][y]; }); }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      if (m[y][x]) dark++;
      if (x + 1 < n && y + 1 < n && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) points += 3;
    }
    return points + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
  }

  // ---------------- the poster: A4 at 200 dots per inch ----------------
  // The garage itself: its painted sign over an open door, and in the door the code. The picture is drawn by scene.js.
  var W = 1654, H = 2339, FACE = 'Changa, Rubik, "Segoe UI", Tahoma, sans-serif';
  function say(g, text, x, y, room, size, color, arabic, align) {   // one line, smaller if it wouldn't fit
    g.direction = arabic ? 'rtl' : 'ltr'; g.textAlign = align || 'center'; g.fillStyle = color;
    do { g.font = '700 ' + size + 'px ' + FACE; size -= 2; } while (g.measureText(text).width > room && size > 24);
    g.fillText(text, x, y);
  }
  function box(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function paint(canvas, o, logo, back) {
    canvas.width = W; canvas.height = H;
    var g = canvas.getContext('2d'), sg = window.DDScene.signOf(o.id || '');
    if (back) g.drawImage(back, 0, 0, W, H);
    else { g.fillStyle = '#33226b'; g.fillRect(0, 0, W, H); g.fillStyle = sg[0]; g.fillRect(90, 640, W - 180, 210); g.fillStyle = '#ffc070'; g.fillRect(0, 1880, W, H - 1880); }

    if (o.storage) {
      say(g, 'لا تقطرها إلى البيت. اتركها هنا.', W / 2, 148, W - 150, 118, '#ffffff', true);
      say(g, 'Don’t tow it home.', W / 2, 306, W - 150, 140, '#ffffff', false);
      say(g, 'Leave it here.', W / 2, 452, W - 150, 140, '#ffc629', false);
    } else {
      say(g, 'مساعدة لمركبتك، هنا.', W / 2, 190, W - 150, 136, '#ffffff', true);
      say(g, 'Help for your vehicle, right here.', W / 2, 372, W - 150, 112, '#ffc629', false);
    }
    // the sign over the door, as on the garage's page in the app
    var place = function (s) { return String(s || '').split(/[,،]/)[0]; }, bare = function (s) { return String(s || '').replace(/\s*\((sample|تجريبي)\)/i, ''); };
    say(g, bare(o.nameEn), 150, 750, 640, 104, '#ffffff', false, 'left'); say(g, bare(o.nameAr), W - 150, 750, 640, 108, '#ffffff', true, 'right');
    say(g, place(o.placeEn), 150, 812, 640, 44, '#ffffff', false, 'left'); say(g, place(o.placeAr), W - 150, 812, 640, 46, '#ffffff', true, 'right');

    // the code on a white card in the open door, with the quiet border it needs around it
    var m = qr(o.url), card = 800, cx = (W - card) / 2, cy = 1052, cell = Math.floor(card * 0.84 / m.length), side = cell * m.length, qx = Math.round(W / 2 - side / 2), qy = Math.round(cy + card / 2 - side / 2);
    g.save(); g.shadowColor = 'rgba(12,8,40,.5)'; g.shadowBlur = 60; g.shadowOffsetY = 16; g.fillStyle = '#ffffff'; box(g, cx, cy, card, card, 44); g.fill(); g.restore();
    g.fillStyle = '#1b1740';
    m.forEach(function (row, ry) { row.forEach(function (on, rx) { if (on) g.fillRect(qx + rx * cell, qy + ry * cell, cell, cell); }); });

    say(g, 'امسح الرمز لترى الأسعار وتحجز', 90, 2018, 960, 82, '#1b1740', true, 'left');
    say(g, 'Scan to see prices and book', 90, 2110, 960, 74, '#1b1740', false, 'left');

    // who it is by, and that it costs nothing to use
    g.fillStyle = '#1b1740'; g.fillRect(0, 2166, W, H - 2166);
    if (logo) g.drawImage(logo, 90, 2192, 122, 122);
    say(g, 'Dhafra Dock', 240, 2250, 560, 58, '#ffffff', false, 'left'); say(g, 'مرسى الظفرة', W - 90, 2250, 560, 58, '#ffffff', true, 'right');
    g.font = '400 34px Rubik, "Segoe UI", Tahoma, sans-serif'; g.fillStyle = '#d5d3ea';
    g.direction = 'ltr'; g.textAlign = 'left'; g.fillText('The app is free. Nothing to install.', 240, 2302);
    g.direction = 'rtl'; g.textAlign = 'right'; g.fillText('التطبيق مجاني، ولا يحتاج إلى تثبيت', W - 90, 2302);
  }
  // o: { url, storage, id, nameEn, nameAr, placeEn, placeAr } -> the poster as a picture address
  function make(o) {
    var soon = function (p, ms) { return Promise.race([p, new Promise(function (ok) { setTimeout(ok, ms); })]).catch(function () {}); };
    var fonts = document.fonts && document.fonts.load ? Promise.all(['700 60px Changa', '400 34px Rubik'].map(function (f) { return Promise.all([document.fonts.load(f, 'Scan'), document.fonts.load(f, 'مرسى')]); })) : Promise.resolve();
    var picture = function (src) { return new Promise(function (ok) { var img = new Image(); img.onload = function () { ok(img); }; img.onerror = function () { ok(null); }; img.src = src; }); };
    var back = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(window.DDScene.poster(W, H, o.id || ''));
    return Promise.all([soon(picture('icons/icon-192.png'), 3000), soon(picture(back), 3000), soon(fonts, 3000)]).then(function (r) {
      var canvas = document.createElement('canvas');
      paint(canvas, o, r[0] || null, r[1] || null);
      return canvas.toDataURL('image/png');
    });
  }
  var api = { qr: qr, make: make };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.DDPoster = api;
})();
