/* Samar desk loader (2026-12-19): single floating icon; desk assets load lazily on first tap. */
(function () {
  if (window.__samarDesk) return;
  var path = location.pathname.replace(/^\/en(?=\/|$)/, '');
  if (/^\/(samar|samar-voice|samar-desk)(\/|$)/.test(path)) return;
  window.__samarDesk = 1;
  var overlay = null, frame = null, seq = 0, savedViewport = null;
  function viewportMeta() {
    var m = document.querySelector('meta[name="viewport"]');
    if (!m) { m = document.createElement('meta'); m.name = 'viewport'; document.head.appendChild(m); }
    return m;
  }
  function lockZoom() {
    var m = viewportMeta();
    if (savedViewport === null) savedViewport = m.getAttribute('content') || '';
    /* Safari pinch-zooms the TOP page (this one), not the iframe: lock its viewport while desk is open */
    m.setAttribute('content', 'width=device-width,initial-scale=1,maximum-scale=1,minimum-scale=1,user-scalable=no,viewport-fit=cover');
  }
  function unlockZoom() {
    if (savedViewport !== null) viewportMeta().setAttribute('content', savedViewport);
    savedViewport = null;
  }
  /* ---- scroll lock, owned by this page (2026-12-20) ---------------------------------
     The lock is derived, never toggled ad hoc: every path calls syncLock(), which is also
     re-run on a timer and on page lifecycle events. The desk inside the iframe can ask to
     close (its own X posts a message), but nothing here depends on that message to unlock:
     the parent releases the lock on close, on Esc, on a tap outside the desk, on history
     back, on page restore, and on any load failure. */
  var deskReady = false, guard = 0, errGuard = 0, lockHeld = false, lockReleased = false;
  var openRoute = '';
  var loadBox = null, loadMsg = null, loadSpin = null, loadEsc = null;

  /* 2026-12-20 (final): the page is never scroll-locked. No overflow:hidden and no
     touch-action on html/body in any path - there is no lock left to forget to release.
     The overlay is a fixed layer with its own scroll, and the page under it stays live. */
  function holdLock() { lockHeld = true; lockZoom(); }
  function dropLock() {
    lockHeld = false;
    if (document.documentElement.classList.contains('dre-desk-open')) {
      document.documentElement.classList.remove('dre-desk-open');
    }
    try { document.documentElement.style.touchAction = ''; } catch (e) {}
    unlockZoom();
  }
  function routeNow() { return location.pathname + location.search + location.hash; }
  function syncLock() {
    if (!overlay) { dropLock(); return; }
    var shown = !!(overlay && overlay.classList.contains('on'));
    /* any navigation - router, back button, hash change - closes the desk and frees the page */
    if (shown && openRoute && routeNow() !== openRoute) { close(); return; }
    if (shown && !lockReleased && !overlay.classList.contains('err')) holdLock();
    else dropLock();
  }

  function resetLoadUI() {
    if (loadSpin) loadSpin.style.display = '';
    if (loadMsg) loadMsg.textContent = 'بيفتح مكتب سمر…';
    if (overlay) overlay.classList.remove('err', 'slow');
  }

  function close() {
    clearTimeout(guard); clearTimeout(errGuard);
    lockReleased = false;
    openRoute = '';
    /* 2026-12-20: a fixed full-screen iframe keeps taking taps on iOS even at opacity 0,
       so the whole layer is removed from the document when the desk closes. Nothing is left
       above the page and nothing is left to forget. */
    if (overlay) {
      overlay.classList.remove('on');
      overlay.style.display = 'none';
      overlay.style.pointerEvents = 'none';
      try { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); } catch (e) {}
    }
    overlay = null; frame = null; loadBox = null; loadMsg = null; loadSpin = null; loadEsc = null;
    deskReady = false;
    dropLock();
  }

  function markReady() {
    if (!overlay) return;
    if (deskReady) return;
    deskReady = true;
    clearTimeout(guard); clearTimeout(errGuard);
    overlay.classList.remove('err', 'slow');
    overlay.classList.add('ready');
    lockReleased = false;
    syncLock();
  }

  function markError() {
    if (!overlay) return;
    if (deskReady) return;
    clearTimeout(guard); clearTimeout(errGuard);
    overlay.classList.add('err');
    overlay.classList.remove('ready');
    if (loadSpin) loadSpin.style.display = 'none';
    if (loadMsg) loadMsg.textContent = 'مكتب سمر ما اتحمّلش. جرّب تاني.';
    lockReleased = true;              /* a failed desk never holds the page */
    syncLock();
  }

  function showEscape() {
    if (!overlay) return;
    overlay.classList.add('slow');
  }

  function ensure() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'dre-desk-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'مكتب سمر');
    /* 2026-12-20: the desk is loaded on demand, so the overlay carries its own loading and
       failure states instead of showing an empty frame. */
    loadBox = document.createElement('div');
    loadBox.className = 'dre-desk-load';
    loadSpin = document.createElement('span');
    loadSpin.className = 'dre-desk-spin';
    loadSpin.setAttribute('aria-hidden', 'true');
    loadMsg = document.createElement('b');
    loadMsg.textContent = 'بيفتح مكتب سمر…';
    loadEsc = document.createElement('button');
    loadEsc.type = 'button';
    loadEsc.className = 'dre-desk-esc';
    loadEsc.textContent = 'إغلاق';
    loadEsc.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    loadBox.appendChild(loadSpin);
    loadBox.appendChild(loadMsg);
    loadBox.appendChild(loadEsc);
    frame = document.createElement('iframe');
    frame.title = 'مكتب سمر';
    frame.className = 'dre-desk-frame';
    overlay.appendChild(frame);
    overlay.appendChild(loadBox);
    /* a tap on the veil itself is a parent-owned way out */
    /* a tap anywhere on the veil (never inside the desk itself) is a parent-owned way out.
       It runs on click, not pointerdown, so the tap cannot fall through to the page below. */
    overlay.addEventListener('click', function (e) { if (e.target !== frame) close(); });
    document.body.appendChild(overlay);
    frame.addEventListener('load', function () {
      /* the first load can be about:blank; only trust a real desk document */
      var tries = 0;
      (function check() {
        var verdict = 'wait';
        var href = '';
        try { href = frame.contentWindow.location.href; } catch (e) { href = 'cross'; }
        if (href === 'cross') {
          verdict = 'ready';                 /* another origin: the load event is all we get */
        } else if (!href || href === 'about:blank') {
          verdict = 'wait';                  /* the blank document every iframe starts with */
        } else {
          try {
            var d = frame.contentDocument;
            if (d && d.readyState === 'complete' && d.body && d.body.children.length > 0) verdict = 'ready';
          } catch (e) { verdict = 'ready'; }
        }
        if (verdict === 'ready') { markReady(); return; }
        if (++tries > 80) { markError(); return; }
        setTimeout(check, 150);
      })();
    });
    frame.src = '/samar-desk/index.html?v=20261220d';
  }

  function open() {
    ensure();
    if (overlay) { overlay.style.display = ''; overlay.style.visibility = ''; overlay.style.pointerEvents = ''; }
    openRoute = routeNow();
    lockReleased = false;
    clearTimeout(guard); clearTimeout(errGuard);
    holdLock();                          /* held from the tap, but only while the overlay is on */
    requestAnimationFrame(function () {
      overlay.classList.add('on');
      syncLock();
      /* the desk gets 3s to appear; after that the page is released and an exit is offered */
      guard = setTimeout(function () {
        if (deskReady) return;
        lockReleased = true;
        showEscape();
        syncLock();
      }, 3000);
      errGuard = setTimeout(function () { if (!deskReady) markError(); }, 12000);
    });
  }

  /* 2026-12-20 kill switch: the floating desk entry is off on the site pages while the
     desk is being fixed. The desk itself still lives at /samar-desk/. Set to true to bring
     the button back. */
  var DESK_ENTRY = true;
  function mount() {
    if (!DESK_ENTRY) return;
    if (document.querySelector('.dre-desk-fab')) return;
    var b = document.createElement('button');
    b.className = 'dre-desk-fab';
    b.type = 'button';
    b.setAttribute('aria-label', 'افتحي مكتب سمر');
    b.addEventListener('click', open);
    b.addEventListener('pointerdown', ensure, { passive: true });
    document.body.appendChild(b);
    /* 2026-12-20: the button must never cover hero text (it used to sit on the
       CAIRO · EST. CLINICS line on short screens). It hides while they overlap. */
    /* 2026-12-20: the icon stays on screen at every height and never sits on a word. It used to
       fade out whenever the CAIRO line came near it. Now it measures the hero's text and steps
       to the nearest spot that is clear of every glyph, shrinking only if the screen leaves no
       room for the full size. */
    var fabInkCache = null, fabInkAt = 0;
    function fabInk() {
      var now = Date.now();
      if (!fabInkCache || now - fabInkAt > 400) {
        var raw = fabInkRaw();
        fabInkCache = raw.map(function (r) {
          return {left: r.left + scrollX, right: r.right + scrollX, top: r.top + scrollY, bottom: r.bottom + scrollY};
        });
        fabInkAt = now;
      }
      var sx = scrollX, sy = scrollY;
      return fabInkCache.map(function (r) {
        return {left: r.left - sx, right: r.right - sx, top: r.top - sy, bottom: r.bottom - sy};
      });
    }
    function fabInkRaw() {
      /* every line of text on the page, not just the hero: the entry must never sit on a word */
      var els = [document.body];
      var out = [];
      for (var i = 0; i < els.length; i++) {
        var w = document.createTreeWalker(els[i], NodeFilter.SHOW_TEXT, {
          acceptNode: function (nd) {
            var p = nd.parentElement;
            if (!p || p.closest('.dre-desk-fab')) return NodeFilter.FILTER_REJECT;
            var cs = getComputedStyle(p);
            if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          }
        }, false), n;
        while ((n = w.nextNode())) {
          if (!n.nodeValue || !n.nodeValue.trim()) continue;
          var rng = document.createRange();
          rng.selectNodeContents(n);
          var rs = rng.getClientRects();
          for (var j = 0; j < rs.length; j++) {
            if (rs[j].width > 2 && rs[j].height > 2) out.push(rs[j]);
          }
        }
      }
      return out;
    }
    function fabClearOfHero() {
      b.style.left = ''; b.style.right = ''; b.style.top = ''; b.style.bottom = '';
      b.style.width = ''; b.style.height = '';
      var full = b.offsetWidth || 58;
      var inks = fabInk();
      var vh = window.innerHeight, vw = window.innerWidth, pad = 12;
      var rtl = (document.documentElement.getAttribute('dir') || 'rtl') !== 'ltr';
      var hits = function (x, y, s) {
        for (var i = 0; i < inks.length; i++) {
          var r = inks[i];
          if (!(x + s <= r.left || x >= r.right || y + s <= r.top || y >= r.bottom)) return true;
        }
        return false;
      };
      var sizes = [full, Math.round(full * 0.86), Math.round(full * 0.76)];
      var baseY = vh - 26 - full;
      var ys = [baseY, baseY - 12, baseY - 24, baseY - 38, baseY - 60, baseY - 84, baseY - 110, baseY - 140, baseY - 175];
      for (var si = 0; si < sizes.length; si++) {
        var s = sizes[si];
        for (var yi = 0; yi < ys.length; yi++) {
          var y = ys[yi];
          if (y < pad) continue;
          var order = [];
          order.push(rtl ? pad + 6 : vw - pad - 6 - s);
          for (var x = pad; x <= vw - s - pad; x += 6) order.push(x);
          for (var oi = 0; oi < order.length; oi++) {
            var x2 = order[oi];
            if (x2 < pad || x2 + s > vw - pad) continue;
            if (hits(x2, y, s)) continue;
            b.style.width = s + 'px'; b.style.height = s + 'px';
            b.style.left = x2 + 'px'; b.style.right = 'auto';
            b.style.top = y + 'px'; b.style.bottom = 'auto';
            return;
          }
        }
      }
      b.style.width = full + 'px'; b.style.height = full + 'px';
    }
    var fabQueued = false;
    function fabTick() {
      if (fabQueued) return;
      var nowT = Date.now();
      if (nowT - (window.__fabAt || 0) < 120) return;
      window.__fabAt = nowT;
      fabQueued = true;
      requestAnimationFrame(function () { fabQueued = false; fabClearOfHero(); });
    }
    addEventListener('scroll', fabTick, { passive: true });
    addEventListener('resize', fabTick);
    setTimeout(fabClearOfHero, 600);
    setTimeout(fabClearOfHero, 2000);
    /* 2026-12-20 scroll-stop fix: the hidden 4s preload of the desk iframe froze the main
       thread for ~2.7s about six seconds after load, while the visitor was only scrolling.
       The iframe now starts loading on pointerdown of the button, before the tap completes. */
  }

  /* the desk's own X posts this; it is a convenience, never the only way out */
  addEventListener('message', function (e) {
    if (e.data && e.data.type === 'samar-desk-close') close();
  });
  addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && overlay && overlay.classList.contains('on')) close();
  });
  addEventListener('popstate', close);
  addEventListener('hashchange', close);
  addEventListener('pagehide', dropLock);
  addEventListener('pageshow', syncLock);
  document.addEventListener('visibilitychange', function () { syncLock(); });
  setInterval(syncLock, 500);

  /* while the desk is open, finger moves must never pinch/double-tap zoom the page */
  function deskOpen() { return document.documentElement.classList.contains('dre-desk-open'); }
  ['gesturestart','gesturechange','gestureend'].forEach(function (t) {
    addEventListener(t, function (e) { if (deskOpen()) e.preventDefault(); }, { passive: false });
  });
  addEventListener('touchmove', function (e) {
    if (deskOpen() && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  addEventListener('touchstart', function (e) {
    if (deskOpen() && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  addEventListener('dblclick', function (e) { if (deskOpen()) e.preventDefault(); }, { passive: false });
  var lastTouchEnd = 0;
  addEventListener('touchend', function (e) {
    if (!deskOpen()) return;
    var now = Date.now();
    if (now - lastTouchEnd <= 320) e.preventDefault(); /* double-tap zoom */
    lastTouchEnd = now;
  }, { passive: false });
  /* Route documents only: the desk entry belongs to the shell, so it mounts when the shell is
     on screen and goes away with it. The opener below is the app's own open(), untouched. */
  function h7Gate() {
    var S = document.getElementById('h7-shell');
    var on = !!S && getComputedStyle(S).display !== 'none';
    var fab = document.querySelector('.dre-desk-fab');
    if (on) {
      if (!fab) { mount(); var f2 = document.querySelector('.dre-desk-fab'); if (f2) f2.dataset.h7 = '1'; }
    } else if (fab && fab.dataset.h7 === '1') {
      fab.remove();
    }
  }
  setInterval(h7Gate, 250);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', h7Gate);
  else h7Gate();
})();
