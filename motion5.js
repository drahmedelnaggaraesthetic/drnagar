/* motion5: additive signature motion (ease-out long tail, one lead at a time, calm settle). No hiding, no blur. */
(function () {
  'use strict';
  if (window.__m5) return; window.__m5 = 1;
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  if (rm && rm.matches) return;
  var EASE = 'cubic-bezier(.16,1,.3,1)', GOLD = '#d3ba85';
  var css = document.createElement('style');
  css.id = 'm5-style';
  css.textContent = '.m5-rule{display:block;height:3px;width:150px;margin-top:16px;background:linear-gradient(90deg,#d3ba85,rgba(211,186,133,0));pointer-events:none}' +
    '[dir=rtl] .m5-rule,html[dir=rtl] .m5-rule{background:linear-gradient(270deg,#d3ba85,rgba(211,186,133,0))}' +
    '.m5-prog{display:block;height:1px;width:100%;margin:10px 0 2px;background:linear-gradient(90deg,#d3ba85,rgba(211,186,133,.15));pointer-events:none}';
  document.head.appendChild(css);
  var seen = new WeakSet();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var fn = e.target.__m5; if (fn) { try { fn(e.target); } catch (x) {} }
    });
  }, { threshold: 0.01, rootMargin: '0px 0px -28% 0px' });
  function watch(el, fn) { if (!el || seen.has(el)) return; seen.add(el); el.__m5 = fn; io.observe(el); }
  function rise(el, delay, dy, dur) {
    if (!el) return;
    el.animate([{ opacity: 0, transform: 'translateY(' + (dy || 16) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: dur || 1100, delay: delay || 0, easing: EASE, fill: 'backwards' });
  }
  function isRtl(el) { return getComputedStyle(el).direction === 'rtl'; }
  function scan() {
    // 1. cases: gold rule under heading, then cards one by one
    var cs = document.querySelector('.dre7-cases-sec');
    if (cs) {
      var hd = cs.querySelector('.dre7-sechead');
      var hh = hd && hd.querySelector('h2');
      if (hh && !hd.querySelector('.m5-rule')) {
        var r = document.createElement('i'); r.className = 'm5-rule'; r.setAttribute('aria-hidden', 'true'); hh.insertAdjacentElement('afterend', r);
      }
      var h2 = cs.querySelector('.dre7-sechead');
      watch(h2, function (h) {
        var rule = h.querySelector('.m5-rule');
        if (rule) rule.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
          { duration: 2400, easing: EASE, fill: 'backwards' });
        if (rule) rule.style.transformOrigin = isRtl(h) ? 'right center' : 'left center';
      });
      watch(cs.querySelector('.dre7-cases-grid'), function (g) {
        Array.prototype.forEach.call(g.children, function (c, i) { Array.prototype.forEach.call(c.children.length ? c.children : [c], function (k) { rise(k, 350 + i * 700, 60, 2000); }); });
      });
    }
    // 2. doctor points, one after another
    watch(document.querySelector('.dre7-doctor-points'), function (u) {
      var dx = isRtl(u) ? 64 : -64;
      Array.prototype.forEach.call(u.children, function (li, i) {
        li.animate([{ opacity: 0, transform: 'translateX(' + dx + 'px)' }, { opacity: 1, transform: 'none' }],
          { duration: 2000, delay: 300 + i * 900, easing: EASE, fill: 'backwards' });
      });
    });
    // 3. branches then their link
    watch(document.querySelector('.dre7-branches'), function (b) {
      Array.prototype.forEach.call(b.querySelectorAll('.dre-branch'), function (c, i) {
        rise(c, i * 650, 54, 1900);
        var l = c.querySelector('.dre7-textlink');
        if (l) l.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: i * 650 + 1000, easing: EASE, fill: 'backwards' });
      });
    });
    // 4. FAQ opens with a slow settle
    Array.prototype.forEach.call(document.querySelectorAll('.dre7-faqs details'), function (d) {
      if (seen.has(d)) return; seen.add(d);
      d.addEventListener('toggle', function () {
        if (!d.open) return;
        var body = d.querySelector('.dre-faq-body') || d.children[1];
        if (body) body.animate([{ opacity: 0, transform: 'translateY(-26px)' }, { opacity: 1, transform: 'none' }],
          { duration: 1500, easing: EASE, fill: 'backwards' });
      });
    });
    // 5. journey rail: progress line, then steps light up in order
    Array.prototype.forEach.call(document.querySelectorAll('.dre-rail'), function (rail) {
      var head = rail.querySelector('.dre-rail-head'), track = rail.querySelector('.dre-rail-track');
      if (!head || !track) return;
      if (!rail.querySelector('.m5-prog')) {
        var p = document.createElement('i'); p.className = 'm5-prog'; p.setAttribute('aria-hidden', 'true');
        head.parentNode.insertBefore(p, track);
      }
      watch(rail, function (r) {
        var lis = r.querySelectorAll('.dre-rail-track > li'), n = lis.length;
        var line = r.querySelector('.m5-prog');
        if (line) {
          line.style.transformOrigin = isRtl(r) ? 'right center' : 'left center';
          line.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: n * 800 + 800, easing: EASE, fill: 'backwards' });
        }
        Array.prototype.forEach.call(lis, function (li, i) {
          var d = i * 800;
          var disc = li.querySelector('.dre-rail-disc'), lab = li.querySelector('.dre-rail-label');
          if (disc) disc.animate([{ opacity: 0.1, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 1500, delay: d, easing: EASE, fill: 'backwards' });
          if (lab) lab.animate([{ opacity: 0, transform: 'translateY(22px)', color: GOLD }, { opacity: 1, transform: 'none' }], { duration: 1700, delay: d + 200, easing: EASE, fill: 'backwards' });
        });
      });
    });
  }
  var q = 0;
  function sched() { if (q) return; q = requestAnimationFrame(function () { q = 0; scan(); }); }
  /* 2026-12-20: one scan per quiet moment, not one per mutation. */
  var dq = 0;
  new MutationObserver(function () { clearTimeout(dq); dq = setTimeout(sched, 240); })
    .observe(document.getElementById('root') || document.documentElement, { childList: true, subtree: true });
  scan();
})();
