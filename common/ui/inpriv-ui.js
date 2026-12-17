/* Inpriv UI core — icon sprite, theme, backdrop codes, pointer sheen,
   clear-glass lens, liquid pill, app switcher, toast. Source of truth for
   every page: `node common/ui/sync.mjs` copies it into <script id="inpriv-ui-js">.
   No network access, no storage beyond the theme choice. */
(function () {
  'use strict';
  if (window.InprivUI) return;

  var doc = document;
  var root = doc.documentElement;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── icons ──────────────────────────────────────────────────────────────
  // 24-unit grid, drawn at 18px, stroke 1.8 (see .i in inpriv-ui.css)
  var P = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 8 6 8-6"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    outbox: '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    'user-plus': '<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 14 0"/><path d="M19 8v6M16 11h6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    unlock: '<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 7.75-1.4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 8 10 8a13.2 13.2 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3.5 8 10 8a9.74 9.74 0 0 0 5.39-1.61"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="m2 2 20 20"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
    'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    'shield-plus': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="M12 8.5v6M9 11.5h6"/>',
    'shield-x': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9.5 9.5 5 5M14.5 9.5l-5 5"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8"/><path d="m16 7 3 3"/><path d="m19 4 2 2"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    'arrow-left': '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    'arrow-up-right': '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    external: '<path d="M14 4h6v6"/><path d="M10 14 20 4"/><path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v1"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/>',
    reply: '<path d="M9 17 4 12l5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
    trash: '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="m6 7 1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
    rich: '<path d="M4 7V5h16v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
    plain: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4.5"/><path d="M12 16h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    hourglass: '<path d="M6 2h12M6 22h12"/><path d="M7 2v3a5 5 0 0 0 10 0V2"/><path d="M7 22v-3a5 5 0 0 1 10 0v3"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="2.6"/>',
    clip: '<path d="m21 11-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6L15 6.6"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
    sun: '<circle cx="12" cy="12" r="4.2" style="fill:currentColor"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M19.5 15.2A7.8 7.8 0 0 1 9 4.6a7.9 7.9 0 1 0 10.5 10.6Z" style="fill:currentColor"/><path d="M16.6 3.4v3.2M15 5h3.2"/><path d="M20.4 8.6v1.8M19.5 9.5h1.8"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    id: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M6 16a3 3 0 0 1 6 0"/><path d="M15 10h3M15 14h3"/>',
    dots: '<rect x="2" y="6" width="20" height="12" rx="3"/><path d="M7 12h.01M12 12h.01M17 12h.01" stroke-width="2.6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    github: '<path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>',
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v10a2 2 0 0 0 2 2h3v-6h4v6h3a2 2 0 0 0 2-2V9"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1Z"/><path d="M17 9a4 4 0 0 1 0 6"/><path d="M8 14v4a2 2 0 0 0 4 0"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
    'arrow-up': '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>'
  };
  // Material Symbols names still used by page scripts → sprite ids
  var ALIAS = {
    mail_lock: 'mail', mark_email_unread: 'mail', alternate_email: 'at', outgoing_mail: 'send',
    account_circle: 'user', person_add: 'user-plus', lock_open: 'unlock', visibility: 'eye',
    visibility_off: 'eye-off', verified_user: 'shield-check', shield_locked: 'shield',
    add_moderator: 'shield-plus', remove_moderator: 'shield-x', gpp_bad: 'shield-x',
    vpn_key: 'key', lock_reset: 'key', password: 'dots', arrow_forward: 'arrow-right',
    arrow_back: 'arrow-left', arrow_outward: 'arrow-up-right', open_in_new: 'external',
    content_copy: 'copy', delete: 'trash', delete_forever: 'trash', public: 'globe',
    palette: 'rich', subject: 'plain', memory: 'cpu', check_circle: 'check', error: 'alert',
    schedule: 'clock', casino: 'dice', attach_file: 'clip', block: 'ban', light_mode: 'sun',
    dark_mode: 'moon', devices: 'monitor', bolt: 'zap', hub: 'link', badge: 'id',
    visibility_lock: 'lock', person: 'user',
    shield_lock: 'shield', tune: 'sliders', campaign: 'megaphone', apps: 'grid', upgrade: 'arrow-up',
    monitor_heart: 'activity', privacy_tip: 'shield', check: 'check', progress_activity: 'refresh'
  };
  function iconId(name) { name = ALIAS[name] || name; return P[name] ? name : 'info'; }
  function icon(name, cls) {
    return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + iconId(name) + '"/></svg>';
  }
  var LOGO = '<svg class="logo" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4 18 11.4H6Z"/><path d="M6 12.6h12L12 21.6Z"/></svg>';

  function injectSprite() {
    if (doc.getElementById('inpriv-sprite')) return;
    var s = '<svg id="inpriv-sprite" xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">';
    for (var k in P) s += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + P[k] + '</symbol>';
    doc.body.insertAdjacentHTML('afterbegin', s + '</svg>');
  }
  // static markup can use <i data-icon="name"></i> placeholders
  function hydrateIcons(scope) {
    (scope || doc).querySelectorAll('i[data-icon]').forEach(function (el) {
      el.outerHTML = icon(el.getAttribute('data-icon'), el.className);
    });
    (scope || doc).querySelectorAll('[data-logo]').forEach(function (el) {
      el.innerHTML = LOGO; el.removeAttribute('data-logo');
    });
  }

  // ── theme (system by default; the toggle stores an explicit choice) ────
  var THEME_KEY = 'inpriv_theme';
  var mqLight = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
  function effectiveTheme() {
    return root.dataset.theme || (mqLight && mqLight.matches ? 'light' : 'dark');
  }
  function syncTheme() {
    var eff = effectiveTheme();
    doc.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.innerHTML = icon(eff === 'dark' ? 'sun' : 'moon');
      b.setAttribute('aria-label', eff === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      b.title = b.getAttribute('aria-label');
    });
    doc.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      if (root.dataset.theme) m.setAttribute('content', eff === 'dark' ? '#0c0c0b' : '#ebe9e4');
      else m.setAttribute('content', m.media && m.media.indexOf('light') > -1 ? '#ebe9e4' : '#0c0c0b');
    });
  }
  function setTheme(t) {
    if (t === 'light' || t === 'dark') {
      root.dataset.theme = t;
      try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    } else {
      delete root.dataset.theme;
      try { localStorage.removeItem(THEME_KEY); } catch (e) {}
    }
    syncTheme();
    window.dispatchEvent(new CustomEvent('inpriv:theme', { detail: effectiveTheme() }));
  }
  // Animated change: the new theme spreads out from whatever was tapped as a
  // soft-edged circle of ink (View Transitions), while the old page settles
  // back a touch. Without View Transitions the colours cross-fade; with
  // reduced motion the switch is instant.
  var fadeTimer = 0;
  function changeTheme(t, from) {
    if (t === effectiveTheme() && root.dataset.theme) return;
    var spin = function () {
      doc.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
        b.classList.remove('swap'); void b.offsetWidth; b.classList.add('swap');
      });
    };
    if (reduced) { setTheme(t); return; }
    if (!doc.startViewTransition) {
      root.classList.add('theme-fade');
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(function () { root.classList.remove('theme-fade'); }, 700);
      setTheme(t); spin();
      return;
    }
    var x = innerWidth / 2, y = 0;
    if (from && from.getBoundingClientRect) {
      var r = from.getBoundingClientRect();
      if (r.width) { x = r.left + r.width / 2; y = r.top + r.height / 2; }
    }
    // + room for the address bar area the Android snapshot also covers
    var reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 160;
    root.style.setProperty('--vt-x', x + 'px');
    root.style.setProperty('--vt-yb', (innerHeight - y) + 'px');
    root.style.setProperty('--vt-reach', reach + 'px');
    root.classList.add('vt-theme');
    var ripple = doc.createElement('div');
    ripple.className = 'theme-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    var done = function () { root.classList.remove('vt-theme'); ripple.remove(); };
    try {
      var tr = doc.startViewTransition(function () { setTheme(t); spin(); doc.body.appendChild(ripple); });
      tr.finished.then(done, done);
    } catch (e) { done(); setTheme(t); spin(); }
  }
  function toggleTheme(from) { changeTheme(effectiveTheme() === 'dark' ? 'light' : 'dark', from); }
  if (mqLight && mqLight.addEventListener) mqLight.addEventListener('change', syncTheme);

  // ── backdrop: two rows of huge, faint, drifting codes ─────────────────
  function fillTicker() {
    var abc = 'abcdefghjkmnpqrstuvwxyz23456789';
    doc.querySelectorAll('.ticker .track').forEach(function (track) {
      var codes = [];
      for (var i = 0; i < 6; i++) {
        var c = '';
        for (var j = 0; j < 4; j++) c += abc[Math.floor(Math.random() * abc.length)];
        codes.push(c);
      }
      var run = codes.join(' ');
      track.innerHTML = '<span>' + run + '</span><span>' + run + '</span>';
    });
  }

  // ── pointer sheen on glass (mouse only, one update per frame) ──────────
  function bindSheen() {
    if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var px = 0, py = 0, target = null, lit = null, pending = false;
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY;
      target = e.target && e.target.closest ? e.target.closest('.glass') : null;
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        var g = doc.documentElement.classList.contains('lite') ? null : target;
        if (lit && lit !== g) lit.style.setProperty('--sheen', '0');
        if (g) {
          var r = g.getBoundingClientRect();
          g.style.setProperty('--mx', (px - r.left) + 'px');
          g.style.setProperty('--my', (py - r.top) + 'px');
          if (lit !== g) g.style.setProperty('--sheen', '1');
        }
        lit = g;
      });
    }, { passive: true });
  }

  // ── performance tiers ──────────────────────────────────────────────────
  // Clear glass is the expensive part: the backdrop codes move, so every
  // panel's lens is filtered again each time they step. Three tiers:
  //   full    lens with a rainbow rim (three displacements per panel)
  //   simple  the same lens without the rim (one displacement), and the
  //           codes step 20 times a second instead of 30 (html.lens-simple)
  //   lite    no backdrop filters (html.lite): clear glass stays clear and
  //           only stops bending, frosted glass turns solid with still codes
  // and html.still, which is lite with the codes held, for clear glass on
  // computers without graphics hardware and wherever lite is still too slow.
  // Device hints pick the starting tier: 2 GB of memory or 2 cores or Data
  // Saver start at lite, 4 GB or 4 cores at simple. A frame-time check after
  // the page settles then steps down one tier at a time and checks again:
  // a median frame over 18 ms (under ~55 fps) drops the rim, over 24 ms
  // (under ~42 fps) drops to lite. The result is kept on the device for 7
  // days. Pages without clear glass only have the lite step.
  // v2: verdicts from before clear glass don't count, so every device checks again
  var PERF_KEY = 'inpriv_perf_v2';
  try { localStorage.removeItem('inpriv_perf'); } catch (e) {}
  var lensTier = 'full', lensOn = false;
  function savePerf() {
    var v = { lite: root.classList.contains('lite'), still: root.classList.contains('still'), lens: lensTier, until: Date.now() + 7 * 864e5 };
    try { localStorage.setItem(PERF_KEY, JSON.stringify(v)); } catch (e) {}
  }
  function setLite(on) {
    root.classList.toggle('lite', !!on);
    savePerf();
  }
  function setStill() {
    root.classList.add('lite', 'still');
    savePerf();
  }
  function setLensTier(tier) {
    if (tier === lensTier) return;
    lensTier = tier;
    root.classList.toggle('lens-simple', tier === 'simple');
    redrawLenses();
    savePerf();
  }
  function medianFrame(span, done) {
    var times = [], last = 0, end = 0;
    requestAnimationFrame(function tick(now) {
      if (last) times.push(now - last);
      last = now;
      if (!end) end = now + span;
      if (now < end && !doc.hidden) { requestAnimationFrame(tick); return; }
      if (times.length < 20) { done(null); return; } // hidden or throttled: no verdict
      times.sort(function (a, b) { return a - b; });
      done(times[times.length >> 1]);
    });
  }
  function checkFrames(delay) {
    setTimeout(function () {
      if (doc.hidden) return;
      medianFrame(2000, function (m) {
        if (m === null) return;
        if (root.classList.contains('lite')) { if (m > 30) setStill(); return; }
        if (lensOn && lensTier === 'full' && m > 18) { setLensTier('simple'); checkFrames(1500); return; }
        if (m > 24) { setLite(true); if (root.classList.contains('liquid')) checkFrames(1500); return; }
        savePerf();
      });
    }, delay);
  }
  // No graphics hardware means the processor draws every frame. The renderer's
  // name gives it away, or the browser refuses when asked for a fast one.
  function drawsInSoftware() {
    var ask = function (o) { try { return doc.createElement('canvas').getContext('webgl', o); } catch (e) { return null; } };
    var drop = function (g) { var x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
    var gl = ask({});
    if (!gl) return false; // WebGL is switched off: the frame check decides
    var info = gl.getExtension('WEBGL_debug_renderer_info');
    var name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    drop(gl);
    if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(name)) return true;
    var fast = ask({ failIfMajorPerformanceCaveat: true });
    drop(fast);
    return !fast;
  }
  function detectTier() {
    if (/Firefox\//.test(navigator.userAgent)) root.classList.add('calm');
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(PERF_KEY) || 'null'); } catch (e) {}
    if (saved && saved.until > Date.now()) {
      root.classList.toggle('lite', !!saved.lite);
      root.classList.toggle('still', !!saved.still && root.classList.contains('liquid'));
      lensTier = saved.lens === 'simple' ? 'simple' : 'full';
      root.classList.toggle('lens-simple', lensTier === 'simple');
      return;
    }
    var n = navigator, c = n.connection || {};
    if ((n.deviceMemory && n.deviceMemory <= 2) || (n.hardwareConcurrency && n.hardwareConcurrency <= 2) || c.saveData === true) {
      setLite(true);
      if (root.classList.contains('liquid')) checkFrames(2500);
      return;
    }
    if (root.classList.contains('liquid')) {
      window.addEventListener('load', function () { setTimeout(function () { if (drawsInSoftware()) setStill(); }, 1200); });
    }
    if ((n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4)) {
      lensTier = 'simple';
      root.classList.add('lens-simple');
    }
    checkFrames(2500);
  }

  // ── clear glass: lens ──────────────────────────────────────────────────
  // On pages with <html class="liquid">, every .glass gets its own SVG filter
  // as backdrop-filter. A displacement map magnifies the middle slightly and
  // pulls the backdrop inward along the rounded edge, so the codes behind
  // bend like they would under a thick lens; at the full tier red, green and
  // blue are displaced by slightly different amounts for a faint rainbow
  // rim. Only Chromium takes url() in backdrop-filter; elsewhere the CSS blur
  // in inpriv-ui.css stays.
  // Cost control: maps are smooth, so they are drawn at half resolution and
  // stretched; panels get a lens only once they come near the viewport; and
  // while a panel resizes (an opening question, a growing card) its map is
  // stretched and redrawn once the size settles.
  var LENS_RANGE = 120;   // px covered by a map value of 0..255
  var LENS_MAG = 0.07;    // centre magnification
  var LENS_RES = 0.5;     // map resolution relative to the panel
  var lensMaps = new Map(), lensSvg = null, lensSeq = 0, lensTimers = new WeakMap(), lensEls = new Set();
  var SVG_NS = 'http://www.w3.org/2000/svg';
  function svgEl(name, attrs) {
    var el = doc.createElementNS(SVG_NS, name);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  function lensMap(w, h, r) {
    var key = w + 'x' + h + 'x' + r;
    if (lensMaps.has(key)) return lensMaps.get(key);
    r = Math.min(r, w / 2, h / 2);
    var band = Math.min(44, Math.max(18, Math.min(w, h) * 0.32));
    var bend = Math.min(30, band * 0.9);
    var hw = w / 2 - r, hh = h / 2 - r;
    // signed distance to the rounded rectangle, negative inside
    function sd(x, y) {
      var qx = Math.abs(x) - hw, qy = Math.abs(y) - hh;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }
    var mw = Math.max(8, Math.ceil(w * LENS_RES)), mh = Math.max(8, Math.ceil(h * LENS_RES));
    var sx = w / mw, sy = h / mh;
    var canvas = doc.createElement('canvas');
    canvas.width = mw; canvas.height = mh;
    var ctx = canvas.getContext('2d'), img = ctx.createImageData(mw, mh), d = img.data;
    var k = 255 / LENS_RANGE;
    for (var j = 0, i4 = 0; j < mh; j++) {
      var y = (j + 0.5) * sy - h / 2;
      for (var i = 0; i < mw; i++, i4 += 4) {
        var x = (i + 0.5) * sx - w / 2;
        var dx = -x * LENS_MAG, dy = -y * LENS_MAG;
        var t = 1 - Math.min(1, Math.max(0, -sd(x, y) / band));
        if (t > 0) {
          t = t * t * (3 - 2 * t); t *= t;
          var nx = sd(x + 2, y) - sd(x - 2, y), ny = sd(x, y + 2) - sd(x, y - 2), nl = Math.hypot(nx, ny) || 1;
          dx -= nx / nl * bend * t;
          dy -= ny / nl * bend * t;
        }
        d[i4] = 128 + dx * k;
        d[i4 + 1] = 128 + dy * k;
        d[i4 + 2] = 128;
        d[i4 + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    if (lensMaps.size > 32) lensMaps.clear();
    var url = canvas.toDataURL();
    lensMaps.set(key, url);
    return url;
  }
  // Pills that change width (a button whose label changes, a counter) would
  // show the swap from a stretched map to a fresh one: the bend jumps, and
  // phones can leave part of the pill flat. Their map is made of two fixed
  // round ends over a middle that is the same all along, so it fits every
  // width and is never swapped.
  function isPill(w, h, r) { return r >= h / 2 && w >= h + 8 && h <= 80; }
  function pillMaps(h) {
    var key = 'pill' + h;
    if (lensMaps.has(key)) return lensMaps.get(key);
    var r = h / 2, W = Math.ceil(r / 2 + 1), H = Math.ceil(h / 2), k = 255 / LENS_RANGE;
    var band = Math.min(44, Math.max(18, h * 0.32)), bend = Math.min(30, band * 0.9);
    // side: -1 left end, 0 middle, 1 right end
    var draw = function (cols, side) {
      var canvas = doc.createElement('canvas');
      canvas.width = cols; canvas.height = H;
      var ctx = canvas.getContext('2d'), img = ctx.createImageData(cols, H), d = img.data;
      for (var j = 0, p = 0; j < H; j++) {
        var y = (j + 0.5) * h / H - r;
        for (var i = 0; i < cols; i++, p += 4) {
          var x = side * Math.max(0, r - 2 * ((side < 0 ? i : cols - 1 - i) + 0.5));
          var len = Math.hypot(x, y) || 1;
          var t = 1 - Math.min(1, Math.max(0, r - len) / band);
          t = t * t * (3 - 2 * t); t *= t;
          d[p] = 128 - (x * LENS_MAG + x / len * bend * t) * k;
          d[p + 1] = 128 - (y * LENS_MAG + y / len * bend * t) * k;
          d[p + 2] = 128; d[p + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      return canvas.toDataURL();
    };
    var maps = { cap: W * 2, left: draw(W, -1), middle: draw(2, 0), right: draw(W, 1) };
    lensMaps.set(key, maps);
    return maps;
  }
  function addMap(f, w, h, r) {
    var image = function (href, x, width, result) {
      return f.appendChild(svgEl('feImage', { href: href, x: x, y: 0, width: width, height: h, preserveAspectRatio: 'none', result: result }));
    };
    f._pill = null;
    if (!isPill(w, h, r)) { image(lensMap(w, h, r), 0, w, 'map'); return; }
    var m = pillMaps(h);
    f._pill = { h: h, cap: m.cap, middle: image(m.middle, 0, w, 'middle') };
    image(m.left, 0, m.cap, 'left');
    f._pill.right = image(m.right, w - m.cap, m.cap, 'right');
    var merge = f.appendChild(svgEl('feMerge', { result: 'map' }));
    ['middle', 'left', 'right'].forEach(function (n) { merge.appendChild(svgEl('feMergeNode', { in: n })); });
  }
  // full tier: R, G and B each displaced on their own, then put back together
  var LENS_CHANNELS = [
    ['r', 1.03, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
    ['g', 1, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
    ['b', 0.97, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0']
  ];
  function drawLens(el) {
    if (!el._lensNear) { el._lensDirty = true; return; }
    el._lensDirty = false;
    var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (!w || !h || root.classList.contains('lite')) return;
    var f = el._lens;
    if (!f) {
      f = el._lens = svgEl('filter', {
        id: 'lens-' + (++lensSeq), x: 0, y: 0,
        filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB'
      });
      lensSvg.appendChild(f);
    }
    f.textContent = '';
    f.setAttribute('width', w);
    f.setAttribute('height', h);
    var r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    addMap(f, w, h, r);
    if (lensTier === 'full') {
      LENS_CHANNELS.forEach(function (c) {
        f.appendChild(svgEl('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: LENS_RANGE * c[1], xChannelSelector: 'R', yChannelSelector: 'G', result: c[0] + '-moved' }));
        f.appendChild(svgEl('feColorMatrix', { in: c[0] + '-moved', type: 'matrix', values: c[2], result: c[0] }));
      });
      f.appendChild(svgEl('feComposite', { in: 'r', in2: 'g', operator: 'arithmetic', k2: 1, k3: 1, result: 'rg' }));
      f.appendChild(svgEl('feComposite', { in: 'rg', in2: 'b', operator: 'arithmetic', k2: 1, k3: 1, result: 'rgb' }));
      // Alpha is left as it comes. Forcing it to 1 painted panels black while
      // something around them was fading in, when there is no backdrop to bend.
    } else {
      f.appendChild(svgEl('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: LENS_RANGE, xChannelSelector: 'R', yChannelSelector: 'G' }));
    }
    f.appendChild(svgEl('feColorMatrix', { type: 'saturate', values: 1.45 }));
    el.style.backdropFilter = 'url(#' + f.id + ')';
  }
  // maps are drawn a few at a time, ~8 ms per task, so a page full of
  // panels never blocks a tap on a slow phone
  var lensQueue = [], lensFlushing = false;
  function queueLens(el) {
    if (lensQueue.indexOf(el) < 0) lensQueue.push(el);
    if (!lensFlushing) { lensFlushing = true; setTimeout(flushLens, 0); }
  }
  function flushLens() {
    var end = performance.now() + 8;
    while (lensQueue.length && performance.now() < end) drawLens(lensQueue.shift());
    if (lensQueue.length) setTimeout(flushLens, 0);
    else lensFlushing = false;
  }
  // a panel added near the screen gets its lens at once, before it first
  // paints, when its map is already drawn (a re-rendered list row) or small;
  // otherwise it shows the plain blur until its turn in the queue
  function primeLens(el) {
    var rect = el.getBoundingClientRect(), margin = innerHeight / 2;
    if (!rect.width || rect.bottom < -margin || rect.top > innerHeight + margin) return;
    el._lensNear = true;
    var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    var r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    // small maps (a list row is ~6k map pixels) cost well under a millisecond
    if (lensMaps.has(w + 'x' + h + 'x' + r) || w * h * LENS_RES * LENS_RES < 20000) drawLens(el);
    else queueLens(el);
  }
  function redrawLenses() {
    lensEls.forEach(function (el) { if (el._lens || el._lensDirty) queueLens(el); });
  }
  function stretchLens(el) {
    var f = el._lens;
    if (!f) { queueLens(el); return; }
    var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    var pill = f._pill;
    if (pill && pill.h === h && isPill(w, h, h)) {
      f.setAttribute('width', w);
      pill.middle.setAttribute('width', w);
      pill.right.setAttribute('x', w - pill.cap);
      return;
    }
    f.setAttribute('width', w);
    f.setAttribute('height', h);
    var map = f.firstChild;
    if (map) { map.setAttribute('width', w); map.setAttribute('height', h); }
    clearTimeout(lensTimers.get(el));
    lensTimers.set(el, setTimeout(function () { queueLens(el); }, 160));
  }
  function dropLens(el) {
    lensEls.delete(el);
    var q = lensQueue.indexOf(el);
    if (q >= 0) lensQueue.splice(q, 1);
    if (!el._lens) return;
    el._lens.remove();
    el._lens = null;
    el.style.backdropFilter = '';
  }
  function bindLens() {
    if (!root.classList.contains('liquid') || !/Chrome\//.test(navigator.userAgent)) return;
    if (!window.ResizeObserver || !window.IntersectionObserver) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-transparency: reduce)').matches) return;
    lensOn = true;
    lensSvg = svgEl('svg', { width: 0, height: 0, 'aria-hidden': 'true' });
    lensSvg.style.position = 'absolute';
    doc.body.appendChild(lensSvg);
    var ro = new ResizeObserver(function (entries) {
      entries.forEach(function (e) { stretchLens(e.target); });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        e.target._lensNear = e.isIntersecting;
        if (e.isIntersecting && e.target._lensDirty) queueLens(e.target);
      });
    }, { rootMargin: '50% 0px' });
    var watch = function (el) { lensEls.add(el); io.observe(el); ro.observe(el); primeLens(el); };
    var each = function (node, fn) {
      if (node.nodeType !== 1) return;
      if (node.classList.contains('glass')) fn(node);
      node.querySelectorAll('.glass').forEach(fn);
    };
    doc.querySelectorAll('.glass').forEach(watch);
    new MutationObserver(function (recs) {
      recs.forEach(function (rec) {
        rec.addedNodes.forEach(function (n) { each(n, watch); });
        rec.removedNodes.forEach(function (n) {
          each(n, function (el) { if (!el.isConnected) { io.unobserve(el); ro.unobserve(el); dropLens(el); } });
        });
      });
    }).observe(doc.body, { childList: true, subtree: true });
  }

  // ── liquid pill ────────────────────────────────────────────────────────
  // Turns any segmented control into one with a spring-driven thumb. Pages
  // keep their own selection logic (classes .on/.active, aria-selected or
  // aria-current); the thumb follows whatever is selected. The thumb can be
  // pressed and dragged; release picks the nearest option via a click.
  var STEP = 1 / 240;
  function isOn(el) {
    return el.classList.contains('on') || el.classList.contains('active') ||
      el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-current') === 'page';
  }
  function enhance(seg) {
    if (seg._liquid) return;
    seg._liquid = true;
    seg.classList.add('liquid');
    var thumb = doc.createElement('span');
    thumb.className = 'liquid-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    seg.insertBefore(thumb, seg.firstChild);

    var x = 0, w = 0, y = 0, h = 0, vx = 0, vw = 0, tx = 0, tw = 0;
    var s = 1, vs = 0, ts = 1;
    var placed = false, raf = 0, last = 0, drag = null, swallowUntil = 0;
    var lo = 0, right = 0; // first option's left edge, last option's right edge

    function options() {
      var out = [];
      for (var i = 0; i < seg.children.length; i++) {
        var el = seg.children[i];
        if (el !== thumb && el.offsetWidth > 0 && el.matches('button, a, [role="tab"], [role="radio"]')) out.push(el);
      }
      return out;
    }
    function current() {
      var o = options();
      for (var i = 0; i < o.length; i++) if (isOn(o[i])) return o[i];
      return null;
    }
    function render() {
      var stretch = Math.min(0.16, Math.abs(vx) / 6000);
      thumb.style.width = w + 'px';
      thumb.style.height = h + 'px';
      thumb.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + (s * (1 + stretch)) + ',' + (s * (1 - stretch / 2)) + ')';
    }
    function settle(snap) {
      var el = current();
      if (!el) { thumb.style.opacity = '0'; placed = false; return; }
      thumb.style.opacity = '1';
      tx = el.offsetLeft; tw = el.offsetWidth; y = el.offsetTop; h = el.offsetHeight;
      var o = options();
      lo = o[0].offsetLeft; right = o[o.length - 1].offsetLeft + o[o.length - 1].offsetWidth;
      if (snap || !placed || reduced) { x = tx; w = tw; vx = vw = 0; placed = true; render(); return; }
      kick();
    }
    function step(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 1 / 60);
      last = now;
      while (dt > 0) {
        var d = Math.min(dt, STEP);
        dt -= d;
        if (!drag || !drag.active) {
          vx += (520 * (tx - x) - 28 * vx) * d; x += vx * d;
          // the pill's ends are walls: bounce back instead of sliding past
          if (x < lo) { x = lo; vx = -vx * 0.3; }
          else if (x > right - w) { x = right - w; vx = -vx * 0.3; }
        }
        vw += (520 * (tw - w) - 28 * vw) * d; w += vw * d;
        vs += (700 * (ts - s) - 22 * vs) * d; s += vs * d;
      }
      render();
      var still = !(drag && drag.active) &&
        Math.abs(tx - x) < 0.3 && Math.abs(vx) < 2 && Math.abs(tw - w) < 0.3 && Math.abs(vw) < 2 &&
        Math.abs(ts - s) < 0.002 && Math.abs(vs) < 0.02;
      if (still) { x = tx; w = tw; s = ts; vx = vw = vs = 0; render(); raf = 0; return; }
      raf = requestAnimationFrame(step);
    }
    function kick() {
      if (reduced) { x = tx; w = tw; s = ts; render(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    }

    seg.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || !placed) return;
      var r = seg.getBoundingClientRect();
      var lx = e.clientX - r.left;
      if (lx < x || lx > x + w) return;           // only the thumb itself drags
      drag = { id: e.pointerId, sx: e.clientX, x0: x, lx: e.clientX, lt: performance.now(), active: false };
      ts = 1.05; kick();
    });
    seg.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx;
      if (!drag.active) {
        if (Math.abs(dx) < 4) return;
        drag.active = true;
        seg.classList.add('dragging');
        try { seg.setPointerCapture(e.pointerId); } catch (err) {}
      }
      var o = options();
      if (!o.length) return;
      var min = o[0].offsetLeft, max = o[o.length - 1].offsetLeft + o[o.length - 1].offsetWidth - w;
      // the thumb stops at the ends of the pill instead of sliding past them
      var raw = drag.x0 + dx, nx = Math.max(min, Math.min(max, raw));
      var now = performance.now();
      vx = (e.clientX - drag.lx) / Math.max(1, now - drag.lt) * 1000;
      drag.lx = e.clientX; drag.lt = now;
      if (nx !== raw) vx = 0; // pressed against a wall: no stretch
      x = nx;
      // width follows the option underneath
      var mid = x + w / 2, best = o[0], bd = Infinity;
      o.forEach(function (el) { var c = el.offsetLeft + el.offsetWidth / 2, dd = Math.abs(c - mid); if (dd < bd) { bd = dd; best = el; } });
      tw = best.offsetWidth;
      kick();
    });
    function release(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var wasActive = drag.active;
      drag = null;
      ts = 1;
      seg.classList.remove('dragging');
      if (wasActive) {
        swallowUntil = performance.now() + 80;
        var o = options(), mid = x + w / 2 + vx * 0.08, best = null, bd = Infinity;
        o.forEach(function (el) { var c = el.offsetLeft + el.offsetWidth / 2, dd = Math.abs(c - mid); if (dd < bd) { bd = dd; best = el; } });
        if (best && !isOn(best)) best.click();
        else settle(false);
      }
      kick();
    }
    seg.addEventListener('pointerup', release);
    seg.addEventListener('pointercancel', release);
    // desktop: stop the browser from picking up the link itself (a native
    // link drag cancels the pointer and the thumb never moves)
    seg.addEventListener('dragstart', function (e) { e.preventDefault(); });
    options().forEach(function (el) { el.setAttribute('draggable', 'false'); });
    seg.addEventListener('click', function (e) {
      if (e.isTrusted && performance.now() < swallowUntil) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    // keyboard: arrows move between options
    seg.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var o = options(), i = o.indexOf(current());
      if (i < 0) return;
      var n = o[Math.max(0, Math.min(o.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)))];
      if (n && n !== o[i]) { e.preventDefault(); n.focus(); n.click(); }
    });

    new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) if (recs[i].target !== thumb) { settle(false); return; }
    }).observe(seg, { attributes: true, subtree: true, childList: true, attributeFilter: ['class', 'aria-selected', 'aria-current', 'hidden'] });
    if (window.ResizeObserver) new ResizeObserver(function () { settle(true); }).observe(seg);
    settle(true);
  }
  var liquidSelectors = [];
  function liquid(selector) {
    liquidSelectors.push(selector);
    doc.querySelectorAll(selector).forEach(enhance);
  }
  function watchLiquid() {
    new MutationObserver(function (recs) {
      if (!liquidSelectors.length) return;
      var sel = liquidSelectors.join(',');
      recs.forEach(function (r) {
        r.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.matches(sel)) enhance(n);
          n.querySelectorAll(sel).forEach(enhance);
        });
      });
    }).observe(doc.body, { childList: true, subtree: true });
  }

  // ── app switcher: the pill moves first, then the page changes ──────────
  function bindSwitcher() {
    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.switcher a');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      if (a.getAttribute('aria-current') === 'page') return;
      var nav = a.parentNode;
      nav.querySelectorAll('a').forEach(function (x) {
        if (x.getAttribute('aria-current') === 'page') x.setAttribute('data-was-current', '');
        x.removeAttribute('aria-current');
      });
      a.setAttribute('aria-current', 'page');
      setTimeout(function () { location.href = a.href; }, reduced ? 0 : 200);
    });
    // coming back through the back/forward cache: restore the real page
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      doc.querySelectorAll('.switcher').forEach(function (nav) {
        var was = nav.querySelector('[data-was-current]');
        if (!was) return;
        nav.querySelectorAll('a').forEach(function (x) { x.removeAttribute('aria-current'); });
        was.setAttribute('aria-current', 'page');
        was.removeAttribute('data-was-current');
      });
    });
  }

  // ── toast: one glass pill at the bottom ────────────────────────────────
  function toast(title, opts) {
    opts = opts || {};
    var host = doc.getElementById('toaster');
    if (!host) {
      host = doc.createElement('div');
      host.id = 'toaster';
      host.className = 'toaster';
      host.setAttribute('role', 'status');
      host.setAttribute('aria-live', 'polite');
      doc.body.appendChild(host);
    }
    var el = doc.createElement('div');
    el.className = 'toast glass' + (opts.error ? ' error' : '');
    var text = doc.createElement('div');
    text.className = 'toast-text';
    var t = doc.createElement('div');
    t.className = 'toast-title';
    t.textContent = title;
    text.appendChild(t);
    if (opts.desc) {
      var d = doc.createElement('div');
      d.className = 'toast-desc';
      d.textContent = opts.desc;
      text.appendChild(d);
    }
    el.innerHTML = icon(opts.icon || (opts.error ? 'alert' : 'check'));
    el.appendChild(text);
    while (host.children.length > 2) host.removeChild(host.firstChild);
    host.appendChild(el);
    var gone = false, timer = 0, sw = null;
    function dismiss() {
      if (gone) return;
      gone = true;
      el.classList.add('out');
      setTimeout(function () { el.remove(); }, 280);
    }
    timer = setTimeout(dismiss, opts.error ? 4500 : 2200 + (opts.desc ? 1200 : 0));
    // swipe down or sideways to dismiss; held toasts don't time out
    el.addEventListener('pointerdown', function (e) {
      if (gone) return;
      sw = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      clearTimeout(timer);
      el.style.transition = 'none';
    });
    el.addEventListener('pointermove', function (e) {
      if (!sw || e.pointerId !== sw.id) return;
      sw.dx = e.clientX - sw.x;
      sw.dy = Math.max(0, e.clientY - sw.y);
      var side = Math.abs(sw.dx) > sw.dy;
      el.style.transform = side ? 'translateX(' + sw.dx + 'px)' : 'translateY(' + sw.dy + 'px)';
      el.style.opacity = String(Math.max(0.2, 1 - (side ? Math.abs(sw.dx) / 220 : sw.dy / 120)));
    });
    function swipeEnd(e) {
      if (!sw || (e && e.pointerId !== sw.id)) return;
      var s = sw;
      sw = null;
      el.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease';
      if (Math.abs(s.dx) > 70 || s.dy > 36) {
        gone = true;
        el.style.transform = Math.abs(s.dx) > s.dy ? 'translateX(' + (s.dx > 0 ? 130 : -130) + '%)' : 'translateY(160%)';
        el.style.opacity = '0';
        setTimeout(function () { el.remove(); }, 280);
      } else {
        el.style.transform = '';
        el.style.opacity = '';
        timer = setTimeout(dismiss, 1800);
      }
    }
    el.addEventListener('pointerup', swipeEnd);
    el.addEventListener('pointercancel', swipeEnd);
    return el;
  }

  // ── motion: headlines and counters ─────────────────────────────────────
  var OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  function resting(el) { return reduced || doc.hidden || !el.animate; }
  // A headline that arrives word by word. Text and markup stay as they were.
  function words(h) {
    // arriving from Mail or Temp, the whole page already slides in
    if (!h || h._words || resting(h) || 'modeArrival' in root.dataset || 'modeEntering' in root.dataset) return;
    h._words = true;
    (function split(node) {
      Array.from(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) { split(n); return; }
        if (n.nodeType !== 3) return;
        var parts = n.textContent.split(/(\s+)/).filter(Boolean).map(function (t) {
          if (/^\s/.test(t)) return t;
          var s = doc.createElement('span');
          s.className = 'word'; s.textContent = t;
          return s;
        });
        n.replaceWith.apply(n, parts);
      });
    })(h);
    h.style.animation = 'none';
    var lite = root.classList.contains('lite');
    h.querySelectorAll('.word').forEach(function (w, i) {
      var from = { opacity: 0, transform: 'translateY(0.7em) rotate(5deg)' }, to = { opacity: 1, transform: 'none' };
      if (!lite) { from.filter = 'blur(8px)'; to.filter = 'none'; }
      w.animate([from, to], { duration: 720, delay: 80 + i * 65, easing: OUT, fill: 'backwards' });
    });
  }
  // Sets a counter's text; only the digits that changed turn over.
  function roll(el, text) {
    text = String(text);
    var old = el.dataset.t || '';
    if (old === text) return;
    el.dataset.t = text;
    if (resting(el)) { el.textContent = text; return; }
    var same = el.children.length === text.length && old.replace(/\d/g, '0') === text.replace(/\d/g, '0');
    if (!same) {
      el.replaceChildren.apply(el, Array.from(text).map(function (c) {
        var s = doc.createElement('span');
        s.className = 'ch'; s.textContent = c;
        return s;
      }));
      return;
    }
    Array.from(text).forEach(function (c, i) {
      if (c === old[i]) return;
      var s = doc.createElement('span'), now = doc.createElement('span');
      s.className = 'ch turn'; s.dataset.old = old[i]; now.textContent = c;
      s.appendChild(now);
      el.children[i].replaceWith(s);
    });
  }

  window.InprivUI = {
    icon: icon, logo: LOGO, toast: toast, liquid: liquid, enhance: enhance,
    setTheme: function (t, from) { if (t === 'light' || t === 'dark') changeTheme(t, from); else setTheme(t); },
    words: words, roll: roll,
    toggleTheme: toggleTheme, theme: effectiveTheme, syncTheme: syncTheme, hydrate: hydrateIcons
  };

  function boot() {
    detectTier();
    injectSprite();
    hydrateIcons(doc);
    fillTicker();
    syncTheme();
    bindSheen();
    bindLens();
    watchLiquid();
    liquid('.switcher');
    bindSwitcher();
    if (root.classList.contains('liquid')) words(doc.querySelector('.hero h1'));
    doc.addEventListener('click', function (e) {
      var tb = e.target.closest && e.target.closest('[data-theme-toggle]');
      if (tb) toggleTheme(tb);
    });
    // Escape closes the topmost dialog (pages close theirs on a scrim click)
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var open = doc.querySelectorAll('.modal-overlay.open, .modal-backdrop.open');
      if (open.length) open[open.length - 1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
