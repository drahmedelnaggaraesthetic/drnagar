/* en-nav-links.js — on an English document, the header's section links point at the English routes.
   The home document draws its own masthead inside the app, and every section link in it came out
   as /#/<route> — the Arabic URL — while the prerendered route documents carry /en/<route>/.
   Copying one of those links, or opening it in a new tab, landed a visitor on the Arabic site.
   This puts the home document's header on the same footing as every other English page.
   Only the href is rewritten: no markup, no styles, no wording, and the Arabic document is left
   alone (the guard below stops the script there). */
(function () {
  'use strict';

  /* Routes that exist in both languages. A link to any of them on an English page
     points at the English route: the header's hash routes (/#/face), the plain
     paths the app draws inside the page (/face/), and both with a query string. */
  var ROUTES = ['compass', 'body', 'library', 'face', 'facelift', 'rhino', 'assessment',
                'consultation', 'travel', 'recovery', 'card', 'christmas', 'symbols', 'samar'];

  function english() {
    if (/^\/en(\/|$)/.test(location.pathname)) return true;
    var l = '';
    try { l = sessionStorage.getItem('dre-lang') || ''; } catch (e) {}
    if (!l) l = window.__dreInitialLang || '';
    if (!l) l = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    return l.indexOf('en') === 0;
  }

  /* The language switch itself must keep pointing at the Arabic page: it is the
     one link on an English page that is meant to leave English. */
  function isLanguageSwitch(a) {
    if (a.getAttribute('hreflang') === 'ar') return true;
    if (a.classList && (a.classList.contains('dre-chip') || a.classList.contains('switch') || a.classList.contains('lg'))) return true;
    if ((a.textContent || '').trim() === 'العربية') return true;
    if (a.hasAttribute('data-lang') && a.getAttribute('data-lang') !== 'en') return true;
    var g = a.closest('[role="group"][aria-label="Language"], .dre-langswitch');
    return !!g;
  }

  function toEnglish(h) {
    if (!h || h.charAt(0) !== '/' || h.charAt(1) === '/') return null;
    if (h.indexOf('/en/') === 0 || h === '/en') return null;
    var route = null, rest = '';
    var m = h.match(/^\/#\/([a-z-]+)(.*)$/);          /* /#/face?proc=endolift */
    if (m) { route = m[1]; rest = m[2]; }
    else {
      m = h.match(/^\/([a-z-]+)(\/.*|\?.*)?$/);      /* /face/ , /face?x */
      if (m) { route = m[1]; rest = m[2] || ''; }
    }
    if (!route || ROUTES.indexOf(route) < 0) return null;
    if (rest.charAt(0) === '?') rest = rest;            /* keep the query */
    else rest = '';
    return '/en/' + route + '/' + rest;
  }

  function fix() {
    if (!english()) return;
    var links = document.querySelectorAll('a[href^="/"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (isLanguageSwitch(a)) continue;
      var h = a.getAttribute('href');
      var to = toEnglish(h);
      if (to && to !== h) a.setAttribute('href', to);
    }
  }

  var queued = false;
  function soon() {
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(function () {
      queued = false;
      fix();
    });
  }

  window.__enNavLinksLoaded = true;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix);
  fix();
  setTimeout(fix, 400);
  setTimeout(fix, 1500);
  addEventListener('hashchange', soon);
  addEventListener('popstate', soon);
  /* React redraws the masthead and the page body after load, so the sweep has to
     follow the DOM rather than run once. Batched on a frame: many mutations in
     one paint cost one pass, and the pass only ever rewrites an href. */
  try {
    new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
  setInterval(fix, 2000);
})();
