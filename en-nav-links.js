/* en-nav-links.js — on an English document, the header's section links point at the English routes.
   The home document draws its own masthead inside the app, and every section link in it came out
   as /#/<route> — the Arabic URL — while the prerendered route documents carry /en/<route>/.
   Copying one of those links, or opening it in a new tab, landed a visitor on the Arabic site.
   This puts the home document's header on the same footing as every other English page.
   Only the href is rewritten: no markup, no styles, no wording, and the Arabic document is left
   alone (the guard below stops the script there). */
(function () {
  'use strict';

  var MAP = {
    '/#/': '/en/',
    '/#/compass': '/en/compass/',
    '/#/body': '/en/body/',
    '/#/library': '/en/library/',
    '/#/face': '/en/face/',
    '/#/facelift': '/en/facelift/',
    '/#/rhino': '/en/rhino/',
    '/#/assessment': '/en/assessment/',
    '/#/consultation': '/en/consultation/',
    '/#/travel': '/en/travel/',
    '/#/recovery': '/en/recovery/'
  };

  function english() {
    if (/^\/en(\/|$)/.test(location.pathname)) return true;
    var l = '';
    try { l = sessionStorage.getItem('dre-lang') || ''; } catch (e) {}
    if (!l) l = window.__dreInitialLang || '';
    if (!l) l = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    return l.indexOf('en') === 0;
  }

  function fix() {
    if (!english()) return;
    var scope = document.querySelectorAll('header.dre-masthead a[href], footer a[href]');
    for (var i = 0; i < scope.length; i++) {
      var a = scope[i];
      var h = a.getAttribute('href');
      if (!h || h.charAt(0) !== '/') continue;
      var path = h.replace(/^https?:\/\/[^/]+/, '');
      var to = MAP[path] || MAP[path.replace(/\/$/, '')];
      if (to && h !== to) a.setAttribute('href', to);
    }
    /* links the app draws inside the page body (the endolift card, the section
       text links) kept their Arabic /#/<route> hrefs, so an English visitor
       landed on the Arabic site. Prefix the hash route with /en; the query
       string is kept, so deep links such as /#/face?proc=endolift still work. */
    var body = document.querySelectorAll('main a[href^="/#/"], #root a[href^="/#/"], .dre-root a[href^="/#/"]');
    for (var j = 0; j < body.length; j++) {
      var b = body[j];
      if (b.closest('header.dre-masthead, footer')) continue;
      var bh = b.getAttribute('href');
      if (bh.indexOf('/en/') === 0) continue;
      b.setAttribute('href', '/en' + bh);
    }
  }

  var t = null;
  function soon() {
    if (t) return;
    t = setTimeout(function () { t = null; fix(); }, 60);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix);
  fix();
  setTimeout(fix, 400);
  setTimeout(fix, 1500);
  addEventListener('hashchange', soon);
  addEventListener('popstate', soon);
  try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  /* the app redraws the masthead on every route change; keep the sweep cheap and constant */
  setInterval(fix, 1500);
})();
