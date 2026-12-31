/* build-guard.js — one check, one reload, no loop.
   A phone can hold a document and every asset it points at, so a fix that shipped can
   sit behind a cached page for days: the inline build check compared the token inside
   the stored document with the token inside the stored document. This asks the site
   itself for /build.json, never from cache, and reloads the page the visitor is on
   when the answer differs. Once it has reloaded for a given build in this session it
   stays quiet, so a stale CDN copy cannot put it in a loop. */
(function () {
  'use strict';
  var B = document.documentElement.getAttribute('data-build') || '';
  if (!B) return;

  /* the document's own address: the router rewrites location, a canonical link does not */
  var P = location.pathname;
  var link = document.querySelector('link[rel="canonical"]');
  if (link && link.href) {
    try {
      var u = new URL(link.href, location.href);
      if (u.origin === location.origin) P = u.pathname;
    } catch (e) {}
  }

  function seen(build) {
    try { return sessionStorage.getItem('dre-guard-' + build) === '1'; } catch (e) { return false; }
  }
  function markSeen(build) {
    try { sessionStorage.setItem('dre-guard-' + build, '1'); } catch (e) {}
  }

  var busy = false;
  function check() {
    if (busy) return;
    if (document.visibilityState === 'hidden') return;
    if (!window.fetch) return;
    busy = true;
    fetch('/build.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var live = j && j.build;
        busy = false;
        if (!live || live === B || seen(live)) return;
        markSeen(live);
        try {
          location.replace(P + (P.indexOf('?') < 0 ? '?' : '&') + 'v=' + encodeURIComponent(live) + location.hash);
        } catch (e) { location.reload(); }
      })
      .catch(function () { busy = false; });
  }

  addEventListener('pageshow', function (e) { if (!e.persisted) setTimeout(check, 600); });
  addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(check, 600); });
  addEventListener('focus', function () { setTimeout(check, 600); });
  if (document.readyState === 'complete') setTimeout(check, 600);
  else addEventListener('load', function () { setTimeout(check, 600); });
})();
