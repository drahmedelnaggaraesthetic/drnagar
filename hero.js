/* hero.js — restyles-in-place for the app's own .dre7-cover.
   It never replaces the cover: it rewrites the four strings the frame needs, adds the
   five nodes the app does not have, and re-applies after React re-renders the cover.
   The app keeps ownership of every element and every destination. */
(function () {
  'use strict';
  if (window.__h7) return; window.__h7 = 1;

  var EN = {
    h1: 'begins with understanding<br>the procedure.',
    l1: 'An informed decision', l2: 'begins with understanding', l3: 'the procedure.',
    lead: 'Compare techniques, understand each option and its limits, and prepare your questions before you meet the surgeon.',
    ov: ['Cairo Clinics', 'Plastic, Reconstructive & Aesthetic Surgery'],
    cta: 'Arrange your online consultation',
    quiet: 'No data shared',
    scroll: 'Scroll',
    comp: 'Your smart companion · 0:20'
  };
  var AR = {
    h1: 'يبدأ من فهم<br>الإجراء.',
    l1: 'قرار تجميلي واعٍ،', l2: 'يبدأ من فهم', l3: 'الإجراء.',
    lead: 'قارن التقنيات وافهم البدائل وحدودها، وحضّر أسئلتك قبل أن تقابل الطبيب.',
    ov: ['عيادات القاهرة', 'جراحة التجميل والإصلاح وتنسيق القوام'],
    cta: null,
    quiet: 'بدون مشاركة أي بيانات',
    scroll: 'مرر',
    comp: 'مرافقتك الذكية · 0:20'
  };

  /* The page rewrites <link> URLs against its configured host, so on a staging copy the
     stylesheet can 404. Load the same file same-origin and inline it in that case. */
  function ensureCss() {
    for (var i = 0; i < document.styleSheets.length; i++) {
      var s = document.styleSheets[i];
      if ((s.href || '').indexOf('/hero.css') < 0) continue;
      try { if (s.cssRules && s.cssRules.length) return; } catch (e) {}
    }
    if (document.getElementById('h7-css')) return;
    /* window.fetch on this page is routed through the File gateway, so use XHR. */
    var x = new XMLHttpRequest();
    x.open('GET', '/hero.css', true);
    x.onload = function () {
      if (document.getElementById('h7-css')) return;
      if (x.status !== 200 || x.responseText.indexOf('.dre7-cover') < 0) return;
      var st = document.createElement('style'); st.id = 'h7-css'; st.textContent = x.responseText;
      document.head.appendChild(st);
    };
    x.send();
  }

  function L() { return (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? EN : AR; }
  function txt(el, s) { if (el && s != null && el.textContent !== s) el.textContent = s; }

  var busy = false, queued = false;

  function node(cover, cls, tag) {
    var el = cover.querySelector('.' + cls);
    if (!el) { el = document.createElement(tag || 'div'); el.className = cls; cover.appendChild(el); }
    return el;
  }

  function apply() {
    /* 2026-12-20: the boot shell also carries a .dre7-cover, and it sits before #root in the
       DOM, so a plain querySelector styled the shell and left the app's own cover unstyled
       (no CAIRO line). Target the app cover first. */
    var cover = document.querySelector('#root .dre7-cover') || document.querySelector('.dre7-cover');
    if (!cover) return;
    /* 2026-12-20: the app's .dre7-cover-wall still carried its Luxor wall photograph in Arabic
       (the English page had it at opacity 0). It read as a band of carved hieroglyphs behind
       the title, below the portrait. The picture is removed from the DOM, not covered. */
    var wallShot = cover.querySelector('.dre7-cover-wall img');
    if (wallShot && wallShot.parentNode) wallShot.parentNode.removeChild(wallShot);
    var t = L();
    busy = true;
    try {
      var h1 = cover.querySelector('h1');
      if (h1) {
        /* the app sets inline left/width on the source h1 to measure it, and paints the
           visible copy through the aria-hidden layer; give the source a normal box and
           keep it invisible so the layer is the only ink. */
        if (h1.style.left || h1.style.width || h1.style.position) { h1.style.left = ''; h1.style.width = ''; h1.style.position = ''; }
        if (h1.style.color) h1.style.color = '';
      }
      var em = cover.querySelector('h1 > em');
      if (em && em.innerHTML !== t.h1) em.innerHTML = t.h1;
      if (em && em.style.color) em.style.color = '';

      var dup = cover.querySelector('h1 .dre-mo-title');
      if (dup) {
        var sig = (t.l1 + t.l2 + t.l3);
        if (dup.getAttribute('data-sig') !== sig) dup.setAttribute('data-sig', sig);
        var ln = dup.querySelectorAll('.dre-mo-in');
        if (ln[0] && ln[0].textContent !== t.l1) ln[0].textContent = t.l1;
        if (ln[1]) {
          var want = t.l2 + '<br>' + t.l3;
          if (ln[1].innerHTML !== want) ln[1].innerHTML = want;
        }
      }

      var g = cover.querySelector('.dre5-btn-gold span');
      if (g && t.cta && g.textContent !== t.cta) g.textContent = t.cta;

      var lead = cover.querySelector('.dre7-lead');
      if (lead && lead.textContent.trim() !== t.lead) lead.textContent = t.lead;

      var ov = cover.querySelector('.dre7-overline');
      /* the app's live dot has to survive a language switch: the app rewrites the clinic line's
         text on the fly, which wipes whatever was inside it, so it is put back if it is gone. */
      function ensureDot(line){
        if (!line || line.querySelector('.dre7-disc')) return;
        var b = document.createElement('b'); b.className = 'dre7-disc'; b.setAttribute('aria-hidden','true');
        line.insertBefore(b, line.firstChild);
      }
      if (ov && !ov.querySelector('.h7-l1')) {
        var disc = ov.querySelector('.dre7-disc');
        var keep = disc ? disc.cloneNode(true) : null;
        ov.textContent = '';
        var a = document.createElement('span'); a.className = 'h7-l1'; a.textContent = t.ov[0];
        /* the app's own live dot goes back where it belongs: the first thing in the clinic line,
           so it reads before the words with the app's own gap, look and dreMoPulse animation. */
        if (keep) a.insertBefore(keep, a.firstChild);
        ensureDot(a);
        var b = document.createElement('span'); b.className = 'h7-l2'; b.textContent = t.ov[1];
        ov.appendChild(a); ov.appendChild(b);
      } else if (ov) {
        var l1 = ov.querySelector('.h7-l1');
        txt(l1, t.ov[0]);
        txt(ov.querySelector('.h7-l2'), t.ov[1]);
        ensureDot(l1);
      }

      var lb = document.querySelector('#smr-vn .lb');
      if (lb && lb.textContent !== t.comp) lb.textContent = t.comp;

      /* dock: a mirror of the app's Samar pill, forwarding taps to the real control */
      var dock = document.getElementById('h7-dock');
      if (!dock) { dock = document.createElement('div'); dock.id = 'h7-dock'; document.body.appendChild(dock); }
      var src = document.querySelector('#smr-vn');
      var comp = dock.querySelector('.h7-comp');
      if (!comp && src) {
        comp = src.cloneNode(true);
        comp.removeAttribute('id');
        comp.className = 'h7-comp';
        comp.setAttribute('role', 'button');
        comp.setAttribute('tabindex', '0');
        comp.setAttribute('aria-label', 'Listen to Samar');
        comp.addEventListener('click', function (ev) {
          ev.preventDefault();
          var real = document.querySelector('#smr-vn .bub');
          if (real) real.click();
        });
        dock.appendChild(comp);
      }
      var clb = comp && comp.querySelector('.lb');
      if (clb && clb.textContent !== t.comp) clb.textContent = t.comp;

      var cairo = node(cover, 'h7-cairo');
      if (cairo.textContent !== 'CAIRO · EST. CLINICS') cairo.textContent = 'CAIRO · EST. CLINICS';
      node(cover, 'h7-rule');
      node(cover, 'h7-dia');

      var q = node(cover, 'h7-quiet');
      if (!q.querySelector('span')) {
        q.innerHTML = '<svg width="9" height="8" viewBox="0 0 12 10" fill="none" stroke="#a3947b" stroke-width="1.5"><path d="M1 5l3.5 3.5L11 1.5"></path></svg><span></span>';
      }
      txt(q.querySelector('span'), t.quiet);

      var sc = node(cover, 'h7-scroll');
      if (!sc.querySelector('span')) sc.innerHTML = '<i></i><span></span>';
      txt(sc.querySelector('span'), t.scroll);
    } finally { busy = false; }
  }

  function queue() {
    if (queued || busy) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; apply(); });
  }

  /* review harness: ?h7=1|2|3 picks a photo treatment */
  (function () {
    var m = /[?&]h7=([123])/.exec(location.search);
    if (m) document.documentElement.classList.add('h7v' + m[1]);
  })();

  function start() {
    ensureCss();
    apply();
    var inCover = function (n) {
      if (!n) return false;
      var el = n.nodeType === 3 ? n.parentElement : n;
      return !!(el && el.closest && el.closest('.dre7-cover'));
    };
    var mo = new MutationObserver(function (recs) {
      if (busy) return;
      /* 2026-12-20: only mutations that touch the hero are work. Watching the whole page and
         re-running on every unrelated text or child change was paying for the entire site. */
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (inCover(r.target)) { queue(); return; }
        var add = r.addedNodes, rem = r.removedNodes, j;
        for (j = 0; j < add.length; j++) if (add[j].classList && add[j].classList.contains('dre7-cover')) { queue(); return; }
        for (j = 0; j < rem.length; j++) if (rem[j].classList && rem[j].classList.contains('dre7-cover')) { queue(); return; }
      }
    });
    /* 2026-12-20: content only. Watching attributes meant every class or style change anywhere
       (scroll header, reveal animations) re-ran apply(), which writes styles and fired the
       observer again. */
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    /* node-restoration net only, same shape as giftbox.js */
    setInterval(function () {
      var cover = document.querySelector('#root .dre7-cover') || document.querySelector('.dre7-cover');
      if (!cover) return;
      if (!cover.querySelector('.h7-quiet') || !cover.querySelector('.h7-l1') || !cover.querySelector('.h7-cairo')) apply();
    }, 2500);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { ensureCss(); apply(); } });
  }

  /* the photograph's grade: an SVG transfer curve, not a flat brightness cut.
     Toe lifted so the wall and the haze sit at the reference's black point, mids pulled
     down, highlights held so his coat and face stay where they are. */
  function ensureGrade() {
    if (document.getElementById('h7-grade') || !document.body) return;
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    var f = document.createElementNS(NS, 'filter');
    f.setAttribute('id', 'h7-grade');
    f.setAttribute('color-interpolation-filters', 'sRGB');
    var t = document.createElementNS(NS, 'feComponentTransfer');
    var table = '0.0235 0.038 0.0655 0.108 0.174 0.269 0.3686 0.4576 0.5306 0.6027 0.687 0.8431';
    ['feFuncR', 'feFuncG', 'feFuncB'].forEach(function (tag) {
      var fn = document.createElementNS(NS, tag);
      fn.setAttribute('type', 'table');
      fn.setAttribute('tableValues', table);
      t.appendChild(fn);
    });
    f.appendChild(t); svg.appendChild(f); document.body.appendChild(svg);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  ensureGrade();
  document.addEventListener('DOMContentLoaded', ensureGrade, { once: true });
  window.addEventListener('load', ensureGrade);
})();
