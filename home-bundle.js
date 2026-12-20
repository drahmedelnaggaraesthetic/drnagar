/* ==== h7-cards.js ==== */
/* journey cards (01/02/03) — one behaviour file, no markup strings, no whole-page observer.
   Mounts the <template id="h7-cards"> into the app's #journeys slot, once, and keeps the accordion. */
(function () {
  var MOUNTED = 'h7CardsMounted';

  function mount() {
    var tpl = document.getElementById('h7-cards');
    var slot = document.getElementById('journeys');
    if (!tpl || !slot) return false;
    if (slot.dataset.h7Cards === '1') return true;
    var node = tpl.content.firstElementChild.cloneNode(true);
    node.id = 'journeys';
    node.dataset.h7Cards = '1';
    slot.replaceWith(node);
    return true;
  }

  function closeAll() {
    var open = document.querySelectorAll('.dre-m3-card.open');
    for (var i = 0; i < open.length; i++) {
      open[i].classList.remove('open');
      open[i].setAttribute('aria-expanded', 'false');
    }
  }

  function toggle(card) {
    var was = card.classList.contains('open');
    closeAll();
    if (!was) {
      card.classList.add('open');
      card.setAttribute('aria-expanded', 'true');
      setTimeout(function () {
        try { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
      }, 80);
    }
  }

  document.addEventListener('click', function (e) {
    var card = e.target.closest && e.target.closest('.dre-m3-card');
    if (!card || (e.target.closest && e.target.closest('.dre-m3-tile'))) return;
    toggle(card);
  });

  document.addEventListener('keydown', function (e) {
    var card = e.target.closest && e.target.closest('.dre-m3-card');
    if (!card || (e.target.closest && e.target.closest('.dre-m3-tile'))) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(card); }
  });

  /* mount once at load, and again if the app re-renders the home (a route change) */
  if (!mount()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (mount() || tries > 40) clearInterval(t);
    }, 250);
  } else {
    var lastPath = location.pathname + location.hash;
    setInterval(function () {
      var now = location.pathname + location.hash;
      if (now !== lastPath) { lastPath = now; setTimeout(mount, 60); setTimeout(mount, 400); }
    }, 250);
  }
})();

;
/* ==== header.js ==== */
/* Mobile masthead controller resolves the current node after React replaces the prerender. */
/* Early taps: the prerendered header is visible before main.js mounts. Keep taps made in that window instead of losing them. */
const early={menu:false};const live=el=>!!el&&Object.keys(el).some(k=>k.indexOf('__react')===0);
document.addEventListener('click',e=>{const chip=e.target.closest&&e.target.closest('.dre-chip');if(!chip||live(chip))return;e.preventDefault();const lang=chip.textContent.trim()==='EN'?'en':'ar';window.__dreInitialLang=lang;try{sessionStorage.setItem('dre-lang',lang)}catch(x){}chip.parentElement.querySelectorAll('.dre-chip').forEach(c=>c.setAttribute('aria-pressed',String(c===chip)))},true);
document.addEventListener('toggle',e=>{const n=e.target;if(n&&n.classList&&n.classList.contains('dre-navigation')&&!live(n.querySelector('a')))early.menu=n.open},true);
(()=>{let last=scrollY,travel=0,direction=0,queued=false,header=null,openAt=scrollY;const bound=new WeakSet();
const hide=v=>{if(header)header.classList.toggle('dre-mh-away',v)};
function current(){const next=document.querySelector('.dre-masthead');if(next!==header){header=next;last=Math.max(0,scrollY);travel=0;direction=0;}if(!header)return null;const nav=header.querySelector('.dre-navigation');if(nav&&!bound.has(nav)){bound.add(nav);if(early.menu&&live(nav.querySelector('a'))&&!nav.open){early.menu=false;nav.open=true}nav.addEventListener('toggle',()=>{if(nav.open){openAt=Math.max(0,scrollY);last=openAt;travel=0;direction=0;hide(false)}})}return nav;}
function update(){queued=false;const nav=current();if(!header)return;const max=Math.max(0,document.documentElement.scrollHeight-innerHeight),raw=scrollY,y=Math.max(0,Math.min(raw,max));if(!matchMedia('(max-width:767px)').matches){hide(false);last=y;travel=0;return}if(raw<0||raw>max){last=y;return}const delta=y-last;last=y;if(nav&&nav.open){hide(false);if(Math.abs(y-openAt)>8)nav.open=false;else return}if(y<=80){hide(false);travel=0;direction=0;return}if(Math.abs(delta)<1)return;const next=delta>0?1:-1;if(next!==direction){travel=0;direction=next}travel+=Math.abs(delta);if(direction===1&&travel>=28&&y>170)hide(true);if(direction===-1&&travel>=20)hide(false);}
function schedule(){if(!queued){queued=true;requestAnimationFrame(update)}}
addEventListener('scroll',schedule,{passive:true});let width=innerWidth;addEventListener('resize',()=>{if(width!==innerWidth){width=innerWidth;last=Math.max(0,scrollY);travel=0;direction=0;schedule()}},{passive:true});addEventListener('hashchange',()=>{current();hide(false);last=Math.max(0,scrollY);travel=0;direction=0});document.addEventListener('focusin',e=>{current();if(header&&header.contains(e.target))hide(false)});new MutationObserver(()=>{if(document.querySelector('.dre-masthead')!==header)current()}).observe(document.getElementById('root')||document.documentElement,{childList:true,subtree:true});current();})();

;
/* ==== motion5.js ==== */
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

;
/* ==== facecards.js ==== */
/* facecards v2: face & neck technique items as interactive cards matching the reference video (Dec 1, b3711d19): gradient cards with diamond pattern, big gold index numbers, horizontal snap carousel with a progress line, tap to expand details. Additive; no text changes. */
(function () {
  'use strict';
  if (window.__fc) return; window.__fc = 1;
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = document.createElement('style'); css.id = 'fc-style';
  var CHEV = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23b8924c\' stroke-width=\'2.4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M6 9l6 6 6-6\'/%3E%3C/svg%3E")';
  css.textContent =
    '.dre-stack.fc{display:flex;align-items:stretch;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:12px 18px 10px;scroll-padding-inline:18px;scrollbar-width:none;counter-reset:fcc}' +
    '.dre-stack.fc::-webkit-scrollbar{display:none}' +
    '.dre-root .dre-stack.fc>.dre-proc{flex:0 0 min(312px,80%);scroll-snap-align:center;display:flex;flex-direction:column;border-radius:22px;position:relative;overflow:hidden;background:linear-gradient(165deg,#fbf6ec 0%,#f3e9d2 55%,#eadbb8 100%);box-shadow:0 14px 34px -18px rgba(120,86,30,.45),inset 0 0 0 1px rgba(184,146,76,.28);transition:box-shadow .6s cubic-bezier(.16,1,.3,1),transform .6s cubic-bezier(.16,1,.3,1);-webkit-tap-highlight-color:transparent}' +
    '.dre-root .dre-stack.fc>.dre-proc>button::before{counter-increment:fcc;content:counter(fcc,decimal-leading-zero);position:absolute;top:8px;inset-inline-end:14px;inset-inline-start:auto;font-size:54px;line-height:1;font-weight:800;letter-spacing:-1px;color:rgba(184,146,76,.26);-webkit-text-stroke:1px rgba(184,146,76,.5);pointer-events:none;z-index:0}' +
    '.dre-root .dre-stack.fc>.dre-proc::after{content:"";position:absolute;inset:0;background-image:repeating-linear-gradient(45deg,rgba(184,146,76,.09) 0 1px,transparent 1px 26px),repeating-linear-gradient(-45deg,rgba(184,146,76,.09) 0 1px,transparent 1px 26px);pointer-events:none;z-index:0}' +
    '.dre-root .dre-stack.fc>.dre-proc>button{position:relative;z-index:1;display:flex;flex-direction:column;justify-content:flex-end;width:100%;flex:1 1 auto;min-height:296px;padding-top:66px!important;padding-bottom:52px!important}' +
    '.dre-root .dre-stack.fc>.dre-proc>button::after{content:"";position:absolute;inset-inline-end:14px;bottom:12px;width:32px;height:32px;border-radius:50%;border:1px solid rgba(184,146,76,.55);background:' + CHEV + ' center/16px no-repeat;transition:transform .7s cubic-bezier(.16,1,.3,1),background-color .4s}' +
    '.dre-root .dre-stack.fc>.dre-proc:has(>button+*){box-shadow:0 22px 46px -18px rgba(120,86,30,.55),inset 0 0 0 1.5px rgba(184,146,76,.65)}' +
    '.dre-root .dre-stack.fc>.dre-proc:has(>button+*)>button::after{transform:rotate(180deg);background-color:rgba(211,186,133,.35)}' +
    '.dre-root .dre-stack.fc>.dre-proc>:not(button){position:relative;z-index:1;max-height:46vh;overflow-y:auto;scrollbar-width:none}'
+'.dre-root .dre-stack.fc>.dre-proc>:not(button)>*{border-inline-start:3px solid rgba(184,146,76,.65)}'
+'.dre-root .dre-stack.fc .dre-chips .dre-badge-gold{display:none}' +
    '.dre-root .dre-stack.fc>.dre-proc:active{transform:scale(.98)}' +
    '.fc-prog{height:2px;margin:2px 30px 12px;background:rgba(184,146,76,.22);border-radius:2px;direction:ltr}' +
    '.fc-prog>i{display:block;height:100%;width:15%;background:linear-gradient(90deg,#d3ba85,#b8924c);border-radius:2px;transition:width .3s ease-out}' +
    '@media (prefers-reduced-motion: reduce){.dre-stack.fc>.dre-proc,.dre-stack.fc>.dre-proc>button::after,.fc-prog>i{transition:none}.dre-stack.fc>.dre-proc:active{transform:none}}';
  document.head.appendChild(css);

  /* fc sound: quiet feedback via runtime-synthesized WAV in an HTMLAudio element (plays on iOS even with the silent switch; Web Audio would be muted). Gesture-gated unlock, silent with reduced motion, nothing on load. */
  window.__fcSnd = { snap: 0, open: 0, close: 0 };
  var sndMap = null;
  function wavUrl(notes, dur) {
    var sr = 22050, n = Math.floor(sr * dur), data = new Float32Array(n);
    for (var k = 0; k < notes.length; k++) {
      var f = notes[k][0], t0 = notes[k][1], peak = notes[k][2] * 0.9, dec = notes[k][3];
      var s0 = Math.floor(t0 * sr), s1 = Math.min(n, Math.floor((t0 + dec + 0.05) * sr));
      for (var i = s0; i < s1; i++) {
        var t = i / sr - t0;
        var env = t < 0.008 ? 0.0001 + (peak - 0.0001) * (t / 0.008) : peak * Math.pow(0.0001 / peak, (t - 0.008) / (dec - 0.008));
        data[i] += env * Math.sin(2 * Math.PI * f * t);
      }
    }
    var buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    function wstr(o, st) { for (var j = 0; j < st.length; j++) v.setUint8(o + j, st.charCodeAt(j)); }
    wstr(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); wstr(8, 'WAVE'); wstr(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    wstr(36, 'data'); v.setUint32(40, n * 2, true);
    for (var q = 0; q < n; q++) { var x = Math.max(-1, Math.min(1, data[q])); v.setInt16(44 + q * 2, Math.round(x * 32767), true); }
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  function sndInit() {
    if (sndMap || rm) return;
    try {
      sndMap = {
        snap: new Audio(wavUrl([[1975.5, 0, 0.045, 0.09], [2960, 0, 0.018, 0.06]], 0.2)),
        open: new Audio(wavUrl([[659.26, 0, 0.05, 0.34], [987.77, 0.07, 0.045, 0.36], [1318.5, 0.07, 0.012, 0.3]], 0.55)),
        close: new Audio(wavUrl([[987.77, 0, 0.04, 0.26], [659.26, 0.06, 0.036, 0.28]], 0.45))
      };
      sndMap.snap.preload = sndMap.open.preload = sndMap.close.preload = 'auto';
    } catch (e) { sndMap = null; }
  }
  function unlock() {
    if (rm) return;
    sndInit();
    if (!sndMap) return;
    ['snap', 'open', 'close'].forEach(function (k) {
      var a = sndMap[k];
      if (a.__fcUn) return;
      a.__fcUn = true;
      a.volume = 0;
      var pr;
      try { pr = a.play(); } catch (e) { a.volume = 1; a.__fcUn = false; return; }
      if (pr && pr.then) pr.then(function () { a.pause(); try { a.currentTime = 0; } catch (e) {} a.volume = 1; })
        .catch(function () { a.volume = 1; a.__fcUn = false; });
      else { a.pause(); try { a.currentTime = 0; } catch (e) {} a.volume = 1; }
    });
  }
  function play(kind) {
    if (rm || !sndMap) return;
    var a = sndMap[kind];
    if (!a || !a.__fcUn) return;
    try { a.currentTime = 0; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); window.__fcSnd[kind]++; } catch (e) {}
  }

  function upd(stack) {
    var bar = stack.__fcBar; if (!bar) return;
    var max = stack.scrollWidth - stack.clientWidth;
    var p = max > 2 ? Math.abs(stack.scrollLeft) / max : 0;
    bar.style.width = (15 + p * 85) + '%';
  }
  function arm(stack) {
    if (stack.classList.contains('fc') || !stack.querySelector('.dre-proc')) return;
    stack.classList.add('fc');
    var prog = document.createElement('div'); prog.className = 'fc-prog'; prog.appendChild(document.createElement('i'));
    stack.insertAdjacentElement('afterend', prog);
    stack.__fcBar = prog.firstChild;
    stack.addEventListener('scroll', function () {
      upd(stack);
      clearTimeout(stack.__fcSnapT);
      stack.__fcSnapT = setTimeout(function () {
        if (!stack.isConnected) return;
        var cs = stack.querySelectorAll('.dre-proc'); if (cs.length < 2) return;
        var stride = cs[0].offsetWidth + 14;
        var idx = Math.round(Math.abs(stack.scrollLeft) / stride);
        if (stack.__fcIdx === undefined) { stack.__fcIdx = idx; return; }
        if (idx !== stack.__fcIdx) { stack.__fcIdx = idx; play('snap'); }
      }, 140);
    }, { passive: true });
    stack.addEventListener('pointerdown', unlock, { passive: true });
    stack.addEventListener('touchstart', unlock, { passive: true });
    upd(stack);
    if (rm) return;
    var cards = stack.querySelectorAll('.dre-proc');
    Array.prototype.forEach.call(cards, function (el, i) {
      el.animate([{ opacity: 0, transform: 'translateY(42px) scale(.97)' }, { opacity: 1, transform: 'none' }],
        { duration: 1400, delay: (i % 4) * 120, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
    setTimeout(function () {
      if (!stack.isConnected) return;
      var dir = (document.documentElement.dir === 'rtl') ? -1 : 1;
      stack.scrollTo({ left: dir * 80, behavior: 'smooth' });
      setTimeout(function () { if (stack.isConnected) stack.scrollTo({ left: 0, behavior: 'smooth' }); }, 700);
    }, 1600);
  }
  function faceRoute() {
    return document.documentElement.classList.contains('drex-face-route') || /^\/(en\/)?face\//.test(location.pathname);
  }
  function disarm(stack) {
    if (!stack.classList.contains('fc')) return;
    stack.classList.remove('fc');
    if (stack.__fcBar) { var pr = stack.__fcBar.parentElement; if (pr && pr.classList.contains('fc-prog')) pr.remove(); stack.__fcBar = null; }
  }
  function sweep() {
    var isFace = faceRoute();
    document.querySelectorAll('.fc-prog').forEach(function (p) {
      var s = p.previousElementSibling;
      if (!s || !s.classList || !s.classList.contains('fc')) p.remove();
    });
    document.querySelectorAll('.dre-stack').forEach(function (st) { if (isFace) arm(st); else disarm(st); });
  }
  new MutationObserver(sweep).observe(document.documentElement, { childList: true, subtree: true });
  /* 2026-12-20: class changes are constant on scroll; sweep once per frame at most. */
  var sq = 0;
  new MutationObserver(function () { if (sq) return; sq = requestAnimationFrame(function () { sq = 0; sweep(); }); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  sweep();

  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.dre-root .dre-stack.fc>.dre-proc>button') : null;
    if (!btn) return;
    var card = btn.parentElement, stack = card.parentElement;
    unlock();
    setTimeout(function () {
      if (card.isConnected) play(card.children.length > 1 ? 'open' : 'close');
    }, 260);
    setTimeout(function () {
      if (!card.isConnected) return;
      if (!rm) {
        var target = card.offsetLeft - (stack.clientWidth - card.offsetWidth) / 2;
        stack.scrollTo({ left: target, behavior: 'smooth' });
        var det = card.children[1];
        if (det) det.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      }
      upd(stack);
    }, 60);
  }, true);
})();

;
/* ==== msgcards.js ==== */
/* msgcards: doctor-section patient-message images as pinned-note cards on a swipe rail (Dec 3 preview, approved "نفذ"). Additive: re-parents the two existing message figures inside .dre7-mediagrid, injects its own CSS. OR videos and everything else untouched. */
(function () {
  'use strict';
  if (window.__mc) return; window.__mc = 1;
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = document.createElement('style'); css.id = 'mc-style';
  css.textContent =
    '.dre-root .dre7-msghead{grid-column:1/-1;margin:26px 0 0}' +
    '.dre-root .dre7-msghead h3{font-family:"Plex Arabic Display","Cairo",sans-serif;font-size:24px;font-weight:700;color:#241b0e;margin:0 0 6px}' +
    'html[dir="ltr"] .dre-root .dre7-msghead h3{font-family:"Season Mix",Georgia,serif;font-weight:400;font-size:28px}' +
    '.dre-root .dre7-msghead p{font-size:13.5px;color:#6d5f4b;line-height:1.9;margin:0;max-width:340px}' +
    '.dre-root .dre7-msgrail{grid-column:1/-1;display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding:24px 2px 8px;scrollbar-width:none}' +
    '.dre-root .dre7-msgrail::-webkit-scrollbar{display:none}' +
    '.dre-root .dre7-msgcard{flex:0 0 min(80%,340px);scroll-snap-align:center;position:relative;isolation:isolate}' +
    '.dre-root .dre7-msgcard::before,.dre-root .dre7-msgcard::after{content:"";position:absolute;inset:0;background:#fbf6ea;border:1px solid rgba(138,106,61,.22);border-radius:20px;z-index:-1}' +
    '.dre-root .dre7-msgcard::before{transform:rotate(2deg) translateY(3px)}' +
    '.dre-root .dre7-msgcard::after{transform:rotate(-1.6deg) translateY(2px)}' +
    '.dre-root .dre7-msgcard .dre7-testimonial{position:relative;overflow:visible;background:#fbf6ea;border:1px solid rgba(138,106,61,.35)!important;border-radius:20px;box-shadow:0 16px 34px -22px rgba(36,27,14,.35);padding:26px 16px 16px;display:flex;flex-direction:column;align-items:center;margin:0;max-width:none}' +
    '.dre-root .dre7-msgcard .dre7-testimonial::before{display:none}' +
    '.dre-root .dre7-msgcard .dre7-testimonial img{width:auto!important;max-width:100%;max-height:380px;height:auto;aspect-ratio:auto!important;object-fit:contain;border-radius:12px;border:1px solid rgba(138,106,61,.25)}' +
    '.dre-root .dre7-msgcard .dre7-testimonial figcaption{margin-top:14px;padding:0;background:none!important;border:0!important;color:#8a6a3d;font-weight:700;font-size:12px;text-align:center;line-height:1.8}' +
    '.dre-root .dre7-msgpin{position:absolute;top:-9px;left:50%;transform:translateX(-50%);width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d3af6d,#8a6a3d);z-index:2}' +
    '.dre-root .dre7-msgpin::after{content:"";position:absolute;top:14px;left:50%;transform:translateX(-50%);width:2px;height:9px;background:#8a6a3d;border-radius:2px}' +
    '.dre-root .dre7-msgprog{grid-column:1/-1;height:2px;margin:6px 60px 4px;background:rgba(138,106,61,.2);border-radius:2px;direction:ltr}' +
    '.dre-root .dre7-msgprog>i{display:block;height:100%;width:50%;background:linear-gradient(90deg,#d3af6d,#b08a4f);border-radius:2px;transition:width .3s ease-out}' +
    '.dre7-msgov{position:fixed;inset:0;z-index:999999;background:rgba(26,19,10,.72);display:none;align-items:center;justify-content:center;padding:20px}' +
    '.dre7-msgov.on{display:flex}' +
    '.dre7-msgov img{max-width:100%;max-height:88vh;border-radius:14px;border:1px solid rgba(211,175,109,.5)}' +
    '.dre7-msgov button{position:absolute;top:18px;inset-inline-end:18px;width:38px;height:38px;border-radius:50%;border:1px solid rgba(211,175,109,.7);background:transparent;color:#d3af6d;font-size:16px;cursor:pointer}' +
    '@media (prefers-reduced-motion: reduce){.dre-root .dre7-msgprog>i{transition:none}}';
  document.head.appendChild(css);
  function init() {
    var grid = document.querySelector('.dre-root .dre7-mediagrid');
    if (!grid || grid.querySelector('.dre7-msgrail')) return;
    var figs = Array.prototype.slice.call(grid.querySelectorAll(':scope > .dre7-testimonial:not(.dre7-orvideo)'));
    if (figs.length < 2) return;
    var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
    var head = document.createElement('div'); head.className = 'dre7-msghead';
    head.innerHTML = '<h3>' + (en ? 'Patient messages, as they arrived' : 'رسائل المرضى، كما وصلت') + '</h3><p>' +
      (en ? 'Real screenshots from patient conversations, shown as sent. Tap any message to view it in full.'
          : 'لقطات حقيقية من محادثات المرضى، تظهر كما أُرسلت. اضغط على أي رسالة لعرضها كاملة.') + '</p>';
    grid.insertBefore(head, grid.firstChild);
    var rail = document.createElement('div'); rail.className = 'dre7-msgrail';
    grid.insertBefore(rail, head.nextSibling);
    figs.slice(0, 2).forEach(function (fig) {
      var wrap = document.createElement('div'); wrap.className = 'dre7-msgcard';
      rail.appendChild(wrap); wrap.appendChild(fig);
      var pin = document.createElement('i'); pin.className = 'dre7-msgpin'; pin.setAttribute('aria-hidden', 'true');
      fig.appendChild(pin);
    });
    var prog = document.createElement('div'); prog.className = 'dre7-msgprog'; prog.innerHTML = '<i></i>';
    grid.insertBefore(prog, rail.nextSibling);
    var bar = prog.firstChild;
    rail.addEventListener('scroll', function () {
      var m = rail.scrollWidth - rail.clientWidth;
      var p = m > 2 ? Math.abs(rail.scrollLeft) / m : 0;
      bar.style.width = (50 + p * 50) + '%';
    }, { passive: true });
    var ov = null;
    rail.querySelectorAll('img').forEach(function (im) {
      im.style.cursor = 'zoom-in';
      im.addEventListener('click', function () {
        if (!ov) {
          ov = document.createElement('div'); ov.className = 'dre7-msgov';
          ov.innerHTML = '<button type="button" aria-label="' + (en ? 'Close' : 'إغلاق') + '">✕</button><img alt="">';
          document.body.appendChild(ov);
          ov.addEventListener('click', function (e) { if (e.target === ov || e.target.tagName === 'BUTTON') ov.classList.remove('on'); });
          document.addEventListener('keydown', function (e) { if (e.key === 'Escape') ov.classList.remove('on'); });
        }
        ov.querySelector('img').src = im.currentSrc || im.src;
        ov.classList.add('on');
      });
    });
  }
  function boot() { try { init(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  /* 2026-12-20: debounce; this ran a document query on every mutation. */
  var mq = 0;
  new MutationObserver(function () { clearTimeout(mq); mq = setTimeout(function () { if (!document.querySelector('.dre7-msgrail')) boot(); }, 250); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();

;
/* ==== christmas.js ==== */
(function () {
  /* The old top strip was retired. This stub only clears any leftover bar. */
  function clean() {
    var b = document.querySelector('.xmas-bar');
    if (b) b.remove();
    if (document.body && document.body.style.paddingTop) document.body.style.paddingTop = '';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', clean); else clean();
})();

;
/* ==== stage.js ==== */
/* drelnajar.online - home only. (1) "Numbers, then calm" finale before the contact block:
   four real figures count up with a long ease-out, a calm beat, then the CTA appears.
   (2) A fixed soft gold "stage" glow that follows the dark chapters and is hidden over the ivory sheet.
   Vanilla, no libs, no blur, reduced-motion aware. Adds one section + one fixed div; touches nothing else. */
(() => {
  'use strict';
  if (window.__dreStage) return;
  window.__dreStage = 1;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = {
    ar: { lab: 'بالأرقام', a: 'ما تراه هنا حقيقي،', b: 'ومثبت بالأرقام.', cta: 'ابدأ من حالتك',
      it: [[158, 'موضوعاً في المكتبة الطبية'], [15, 'تقنية موثقة للوجه والرقبة'], [3, 'عيادات في القاهرة والجيزة'], [5, 'نجوم من 5 في تقييم جوجل']] },
    en: { lab: 'BY THE NUMBERS', a: 'What you see here is real,', b: 'and backed by numbers.', cta: 'Start from your case',
      it: [[158, 'topics in the medical library'], [15, 'documented techniques for face and neck'], [3, 'clinics in Cairo and Giza'], [5, 'stars out of 5 on Google']] }
  };
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'ar');
  const css = document.createElement('style');
  css.textContent = `
.dre-sg{--o:cubic-bezier(.22,1,.36,1);position:relative;margin:56px 0 44px;padding:8px 6px 0;overflow-x:clip}
.dre-sg-lab{display:block;font-size:11px;letter-spacing:.14em;color:#b8924c;margin-bottom:10px}
.dre-sg h2{margin:0;font-weight:300;font-size:30px;line-height:1.42;color:#fff}
.dre-sg h2:before,.dre-sg h2:after{display:none!important}
.dre-sg h2 em{display:block;font-style:normal;color:#d3ba85}
.dre-sg-rule{display:block;height:1px;margin:16px 0 0;background:linear-gradient(90deg,#d3ba85,rgba(211,186,133,0))}
[dir="rtl"] .dre-sg-rule{background:linear-gradient(270deg,#d3ba85,rgba(211,186,133,0))}
.dre-sg-g{display:grid;grid-template-columns:1fr 1fr;gap:34px 18px;margin-top:34px}
.dre-sg-g>div{border-top:1px solid rgba(211,186,133,.35);padding-top:14px}
.dre-sg-g b{display:block;font-weight:200;font-size:58px;line-height:1;color:#fff;font-variant-numeric:tabular-nums;direction:ltr;text-align:start}
[dir="rtl"] .dre-sg-g b{text-align:right}
.dre-sg-g span{display:block;margin-top:8px;font-size:13px;line-height:1.6;color:#cdbf9f}
.dre-sg-cta{margin-top:40px;display:flex;justify-content:center;opacity:0;transform:translateY(16px);transition:opacity 1.1s var(--o),transform 1.1s var(--o)}
.dre-sg.calm .dre-sg-cta{opacity:1;transform:none}
.dre-sg-btn{display:inline-block;padding:15px 30px;border-radius:999px;background:linear-gradient(180deg,#e0cd9d,#b8924c);color:#1a1209;font-weight:600;font-size:16px;text-decoration:none;font-family:inherit}
.dre-sg-btn span{display:inline;margin:0;color:inherit;font-size:inherit}
.dre-sg-o{position:absolute;border-radius:50%;border:1px solid rgba(211,186,133,.32);opacity:0;pointer-events:none}
@keyframes dre-sg-d{from{transform:translate(0,0)}to{transform:translate(14px,-26px)}}
#dre-stage-glow{position:fixed;left:0;top:0;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;background:radial-gradient(closest-side,rgba(184,146,76,.30),rgba(184,146,76,0));z-index:0;pointer-events:none;opacity:0;transition:transform 1.6s cubic-bezier(.22,1,.36,1),opacity 1.1s cubic-bezier(.22,1,.36,1)}
@media (prefers-reduced-motion: reduce){.dre-sg-cta{transition:none;opacity:1;transform:none}.dre-sg-o{display:none}#dre-stage-glow{transition:none}}
`;
  document.head.appendChild(css);

  let sec = null, counted = false, io = null;
  const build = (final) => {
    const L = T[lang()];
    sec.setAttribute('lang', lang());
    sec.innerHTML = '<span class="dre-sg-lab">' + L.lab + '</span><h2>' + L.a + '<em>' + L.b + '</em></h2><span class="dre-sg-rule"></span>' +
      '<div class="dre-sg-g">' + L.it.map((a, i) => '<div role="text" aria-label="' + a[0] + (i === 3 ? '.0' : '') + ' ' + a[1] + '"><b data-i="' + i + '" aria-hidden="true">' + (final ? (i === 3 ? '5.0' : a[0]) : (i === 3 ? '0.0' : '0')) + '</b><span aria-hidden="true">' + a[1] + '</span></div>').join('') + '</div>' +
      '<div class="dre-sg-cta"><a href="#journeys" class="dre-sg-btn"><span>' + L.cta + '</span></a></div>' +
      ''
    if (final) sec.classList.add('calm');
  };
  const ease = t => 1 - Math.pow(1 - t, 3);
  const arm = () => {
    if (io) io.disconnect();
    const g = sec.querySelector('.dre-sg-g');
    const runCount = () => {
      if (counted) return;
      counted = true; if (io) io.disconnect(); removeEventListener('scroll', onScroll);
      var gr = g.getBoundingClientRect();
      var instant = gr.bottom < 0 || gr.top > innerHeight;
      const bs = [...sec.querySelectorAll('b[data-i]')];
      setTimeout(() => {
        bs.forEach((b, i) => {
          const to = T[lang()].it[i][0], fl = i === 3, t0 = performance.now() + i * 160;
          if (instant) { b.textContent = fl ? to.toFixed(1) : to; return; }
          const f = (now) => {
            const k = Math.max(0, Math.min(1, (now - t0) / 2300));
            const v = to * ease(k);
            b.textContent = fl ? v.toFixed(1) : Math.round(v);
            if (k < 1) requestAnimationFrame(f); else b.textContent = fl ? to.toFixed(1) : to;
          };
          requestAnimationFrame(f);
        });
        setTimeout(() => sec.classList.add('calm'), 2300 + 3 * 160 + 1300);
      }, 500);
    };
    io = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) runCount(); }, { threshold: 0.12 });
    io.observe(g);
    function onScroll(){ var r = g.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > -300) runCount(); }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  };

  const glow = document.createElement('div');
  glow.id = 'dre-stage-glow';
  glow.setAttribute('aria-hidden', 'true');

  const place = () => {
    const cover = document.querySelector('section.dre7-cover');
    const contact = document.querySelector('.dre5-contact');
    if (!cover || !contact) { sec && sec.isConnected && sec.remove(); glow.style.opacity = 0; return; }
    /* Numbers section removed at the doctor's request (2026-12-19): it crowded
       the page. Only the stage glow remains. */
    if (sec && sec.isConnected) sec.remove();
    if (!glow.isConnected) document.body.appendChild(glow);
  };

  let updQueued = false;
  const updNow = () => {
    updQueued = false;
    if (!glow.isConnected || getComputedStyle(glow).display === 'none') return;
    const sheet = document.querySelector('.dre7-sheet');
    const vh = innerHeight, vw = innerWidth;
    let x = 0.5, y = 0.45, o = 0.8;
    if (sheet) {
      const r = sheet.getBoundingClientRect();
      if (r.top < vh + 40 && r.bottom > -40) { glow.style.opacity = 0; return; }
      if (r.top >= vh + 40) {
        const t = Math.max(0, Math.min(1, scrollY / Math.max(1, scrollY + r.top - vh)));
        x = 0.8 - 0.6 * t; y = 0.25 + 0.35 * t; o = 0.9;
      }
    }
    if (sec && sec.isConnected) {
      const s = sec.getBoundingClientRect();
      if (s.top < vh * 0.7 && s.bottom > vh * 0.2) { x = 0.5; y = 0.5; o = 1; }
    }
    glow.style.opacity = o;
    glow.style.transform = 'translate(' + Math.round(x * vw) + 'px,' + Math.round(y * vh) + 'px)';
  };
  const upd = () => { if (!updQueued) { updQueued = true; requestAnimationFrame(updNow); } };

  const start = () => {
    place(); upd();
    addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd, { passive: true });
    let q = 0;
    new MutationObserver(() => { if (q) return; q = setTimeout(() => { q = 0; place(); upd(); }, 250); }).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(() => { if (sec) { build(true); counted = true; } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  };
  const go = () => setTimeout(start, 1500);
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
})();

;
/* ==== clinic-tracker.js ==== */
(()=>{
 'use strict';
 const script=document.currentScript;
 const endpoint=script?.dataset.endpoint;
 if(!endpoint || window.__clinicAggregateTracker || navigator.doNotTrack==='1' || navigator.globalPrivacyControl===true)return;
 let parsed;try{parsed=new URL(endpoint);}catch{return;}
 if(parsed.protocol!=='https:')return;
 window.__clinicAggregateTracker=true;
 const codes=new Set(['whatsapp_click','consultation_click','assessment_start']);
 const classify=()=>{
  let source='direct_unknown';
  const utm=new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
  const tagged={facebook:'facebook',fb:'facebook',instagram:'instagram',ig:'instagram',google:'google'};
  if(tagged[utm]) source=tagged[utm];
  else if(document.referrer){try{const h=new URL(document.referrer).hostname.toLowerCase();const match=d=>h===d||h.endsWith('.'+d);source=match('facebook.com')||match('fb.com')?'facebook':match('instagram.com')?'instagram':match('google.com')?'google':h===location.hostname?'direct_unknown':'other';}catch{}}
  const ua=navigator.userAgent;
  const device=/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?'tablet':/Mobi|iPhone/i.test(ua)?'mobile':'desktop';
  return {source,device};
 };
 const dimensions=classify();
 const send=event=>{
  const p=event==='page_open'?{event,...dimensions}:{event};
  // No URL, link text, form values, click IDs or user identifier in this payload.
  fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p),credentials:'omit',mode:'cors',keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{});
 };
 send('page_open');
 let lastRoute=location.hash.startsWith('#/')?location.hash:'#/';
 const routeChanged=()=>{const route=location.hash.startsWith('#/')?location.hash:'#/';if(route!==lastRoute){lastRoute=route;send('page_open');}};
 window.addEventListener('hashchange',routeChanged);window.addEventListener('popstate',routeChanged);
 // The existing router uses pushState rather than hashchange. Preserve its behavior.
 if(window.history)for(const method of ['pushState','replaceState']){const original=window.history[method];window.history[method]=function(...args){const result=original.apply(this,args);routeChanged();return result;};}

 document.addEventListener('click',event=>{
  const node=event.target instanceof Element?event.target.closest('[data-clinic-event],a[href]'):null;
  let code=node?.getAttribute('data-clinic-event');
  if(!code&&node?.tagName==='A'){
   try{const link=new URL(node.getAttribute('href'),location.href);
    if(link.protocol==='https:'&&link.hostname==='wa.me')code='whatsapp_click';
    else if(link.origin===location.origin&&link.hash==='#/consultation')code='consultation_click';
    else if(link.origin===location.origin&&(link.hash==='#/assessment'||(link.hash==='#journeys'&&['ابدأ من حالتك','Start from your own case'].includes(node.textContent.trim()))))code='assessment_start';
   }catch{}
  }
  if(codes.has(code))send(code);
 },{capture:true,passive:true});
})();

;
/* ==== search.js ==== */
/* drelnajar.online instant search. Self-contained: no dependencies, injects its own CSS.
   Loads /search-index.json lazily on first open. Mounts (a) a search bar in the home hero and
   (b) a magnifier button in the masthead; both open the same full-screen sheet.
   Config (optional, set before this script runs):
     window.DRE_SEARCH = { index:'/search-index.json', pins:{ 'b-gynecomastia': '/#/body' } }
   pins override the destination URL of an entry id. */
(function () {
  if (window.__dreSearch) return; window.__dreSearch = true;
  var CFG = window.DRE_SEARCH || {};
  var INDEX_URL = CFG.index || '/search-index.json';
  var PINS = CFG.pins || {};
  var data = null, loading = null, sheet, input, list, open = false, sel = 0, cur = [], previousFocus;

  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'ar'; }
  var T = {
    ar: { ph: 'ابحث: التثدي، الأنف، الفيزر…', bar: 'ابحث عن إجراء أو سؤال', none: 'لا توجد نتيجة مطابقة. جرّب كلمة أبسط أو اسم الإجراء.', close: 'إغلاق', pop: 'الأكثر بحثاً', go: 'افتح',
      kinds: { sec: 'قسم', b: 'إجراء', a: 'إجراء', f: 'إجراء', t: 'رحلة السفر', rc: 'التعافي', m: 'معلومة شائعة', q: 'سؤال', n: 'الأنف', rf: 'الأنف', other: 'مقال' },
      chips: [['التثدي', 'تثدي'], ['الأنف', 'انف'], ['الفيزر', 'فيزر'], ['شد البطن', 'شد البطن'], ['الجفون', 'جفون'], ['التعافي', 'تعافي']] },
    en: { ph: 'Search: gynecomastia, rhinoplasty…', bar: 'Search a procedure or question', none: 'No match. Try a simpler word or the procedure name.', close: 'Close', pop: 'Popular', go: 'Open',
      kinds: { sec: 'Section', b: 'Procedure', a: 'Procedure', f: 'Procedure', t: 'Travel', rc: 'Recovery', m: 'Common belief', q: 'Question', n: 'Nose', rf: 'Nose', other: 'Article' },
      chips: [['Gynecomastia', 'gynecomastia'], ['Rhinoplasty', 'rhinoplasty'], ['VASER', 'vaser'], ['Tummy tuck', 'abdominoplasty'], ['Eyelids', 'eyelid'], ['Recovery', 'recovery']] }
  };
  var WEIGHT = { sec: 3, b: 5, f: 5, a: 4, t: 3, rc: 2, n: 1.5, rf: 1, m: 1, q: 1, other: 1 };

  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[ؤ]/g, 'و').replace(/[ئ]/g, 'ي')
      .replace(/[^a-z0-9\u0600-\u06FF\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function stripAl(w) { return w.length > 3 && w.indexOf('ال') === 0 ? w.slice(2) : w; }
  function kindOf(e) { if (e.sec) return 'sec'; var m = /^([a-z]+)-/.exec(e.id); var k = m ? m[1] : 'other'; return T.ar.kinds[k] ? k : 'other'; }

  function prep(raw) {
    raw.forEach(function (e) {
      e.kind = kindOf(e);
      ['ar', 'en'].forEach(function (L) {
        var x = e[L]; if (!x) return;
        x._t = norm(x.t); x._s = norm(x.s); x._d = norm(x.d); x._k = norm(x.k);
        x._a = norm((e.al || '') + ' ' + (L === 'en' ? ((e.ar && e.ar.t) || '') : ((e.en && e.en.t) || '')));
      });
    });
    return raw;
  }
  function score(e, L, toks) {
    var x = e[L] || e[L === 'ar' ? 'en' : 'ar']; if (!x) return 0;
    var total = 0;
    for (var i = 0; i < toks.length; i++) {
      var q = toks[i], q2 = stripAl(q), s = 0;
      if (hasWord(x._t, q) || hasWord(x._t, q2)) s = 12;
      else if (x._t.indexOf(q2) > -1) s = 8;
      else if (x._a.indexOf(q) > -1 || x._a.indexOf(q2) > -1) s = 9;
      else if (x._s.indexOf(q) > -1) s = 6;
      else if (x._d.indexOf(q2) > -1) s = 3;
      else if (x._k.indexOf(q2) > -1) s = 1;
      if (!s) return 0; // every word must match
      total += s;
    }
    if (x._t.indexOf(toks.join(' ')) === 0) total += 4;
    return total * (WEIGHT[e.kind] || 1);
  }
  function hasWord(h, w) { return (' ' + h + ' ').indexOf(' ' + w) > -1 || (' ' + h).indexOf(' ال' + w) > -1; }

  function search(qs) {
    var L = lang(), q = norm(qs); if (!q) return [];
    var toks = q.split(' ').filter(Boolean), out = [];
    data.forEach(function (e) { var s = score(e, L, toks); if (s > 0) out.push([s, e]); });
    out.sort(function (a, b) { return b[0] - a[0]; });
    return out.slice(0, 8).map(function (p) { return p[1]; });
  }
  function urlOf(e) {
    var u = PINS[e.id] || e.u, L = lang();
    if (/^\/#\//.test(u)) return L === 'en' ? '/en' + u : u;
    return L === 'en' && u.indexOf('/en/') !== 0 ? '/en' + u : u;
  }

  /* ---------- UI ---------- */
  var css = '' +
    '.dsr-bar{display:flex;align-items:center;gap:12px;width:100%;max-width:560px;min-height:52px;padding:0 18px;margin:18px 0 0;border:1px solid rgba(201,178,124,.38);border-radius:999px;background:rgba(18,14,9,.55);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:rgba(236,226,202,.78);font:inherit;font-size:15px;text-align:start;cursor:text}' +
    '.dsr-bar:hover,.dsr-bar:focus-visible{border-color:rgba(214,190,134,.75);outline:0}' +
    '.dsr-bar svg,.dsr-ico svg{width:20px;height:20px;flex:none;stroke:#d6be86;fill:none;stroke-width:1.7;stroke-linecap:round}' +
    '.dsr-ico{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;border:1px solid rgba(201,178,124,.45);background:transparent;cursor:pointer;padding:0;flex:none}' +
    '.dsr-sheet{position:fixed;inset:0;z-index:2147483000;display:none;background:rgba(8,6,4,.94);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}.dsr-sheet::-webkit-scrollbar{display:none}' +
    '.dsr-sheet.on{display:block}' +
    '.dsr-wrap{max-width:640px;margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 16px) 16px 40px}' +
    '.dsr-top{display:flex;align-items:center;gap:10px}' +
    '.dsr-field{flex:1;display:flex;align-items:center;gap:10px;height:54px;padding:0 16px;border:1px solid rgba(214,190,134,.6);border-radius:999px;background:rgba(255,255,255,.04)}' +
    '.dsr-field svg{width:20px;height:20px;stroke:#d6be86;fill:none;stroke-width:1.7;stroke-linecap:round;flex:none}' +
    '.dsr-in{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:#f3ead4;font:inherit;font-size:16px}' +
    '.dsr-in::-webkit-search-cancel-button,.dsr-in::-webkit-search-decoration{-webkit-appearance:none;display:none}.dsr-in::placeholder{color:rgba(236,226,202,.45)}' +
    '.dsr-x{width:44px;height:44px;border-radius:50%;border:1px solid rgba(201,178,124,.35);background:transparent;color:#d6be86;font-size:20px;line-height:1;cursor:pointer;flex:none}' +
    '.dsr-label{margin:22px 4px 10px;font-size:12px;letter-spacing:.06em;color:rgba(214,190,134,.7)}' +
    '.dsr-chips{display:flex;flex-wrap:wrap;gap:8px}' +
    '.dsr-chip{padding:10px 16px;border-radius:999px;border:1px solid rgba(201,178,124,.35);background:transparent;color:#eadfc3;font:inherit;font-size:14px;cursor:pointer}' +
    '.dsr-list{list-style:none;margin:18px 0 0;padding:0}' +
    '.dsr-item{display:block;padding:14px 16px;margin:0 0 8px;border:1px solid rgba(201,178,124,.18);border-radius:16px;background:rgba(255,255,255,.035);text-decoration:none;color:#f3ead4}' +
    '.dsr-item[aria-selected=true],.dsr-item:hover{border-color:rgba(214,190,134,.7);background:rgba(214,190,134,.09)}' +
    '.dsr-kind{display:inline-block;font-size:11px;color:#d6be86;margin-bottom:4px;letter-spacing:.04em}' +
    '.dsr-t{display:block;font-size:16px;line-height:1.5}' +
    '.dsr-t mark{background:none;color:#d6be86;font-weight:700}' +
    '.dsr-d{display:block;margin-top:3px;font-size:13px;line-height:1.55;color:rgba(236,226,202,.6);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}' +
    '.dsr-none{margin:28px 4px;color:rgba(236,226,202,.7);line-height:1.7}' +
    'html.dsr-lock,html.dsr-lock body{overflow:hidden}';
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hl(t, q) {
    var toks = norm(q).split(' ').filter(Boolean).map(stripAl).filter(function (w) { return w.length > 1; });
    var out = esc(t); if (!toks.length) return out;
    var low = norm(t);
    if (low.length !== t.length) return out; // normalisation changed length; skip highlight
    var ranges = [];
    toks.forEach(function (w) { var i = low.indexOf(w); if (i > -1) ranges.push([i, i + w.length]); });
    if (!ranges.length) return out;
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var res = '', p = 0;
    ranges.forEach(function (r) { if (r[0] < p) return; res += esc(t.slice(p, r[0])) + '<mark>' + esc(t.slice(r[0], r[1])) + '</mark>'; p = r[1]; });
    return res + esc(t.slice(p));
  }

  function build() {
    if (sheet) return;
    var st = document.createElement('style'); st.id = 'dsr-css'; st.textContent = css; document.head.appendChild(st);
    sheet = document.createElement('div'); sheet.className = 'dsr-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
    sheet.innerHTML = '<div class="dsr-wrap"><div class="dsr-top"><label class="dsr-field">' + ICON + '<input class="dsr-in" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false"></label><button class="dsr-x" type="button">×</button></div><div class="dsr-body"></div></div>';
    document.body.appendChild(sheet);
    input = sheet.querySelector('.dsr-in'); list = sheet.querySelector('.dsr-body');
    sheet.querySelector('.dsr-x').addEventListener('click', close);
    sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!cur.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + cur.length) % cur.length; mark(); }
      if (e.key === 'Enter') { e.preventDefault(); if (cur[sel]) go(cur[sel]); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && !open && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); openSheet(); }
    });
  }
  function mark() {
    var els = list.querySelectorAll('.dsr-item');
    for (var i = 0; i < els.length; i++) els[i].setAttribute('aria-selected', i === sel ? 'true' : 'false');
    if (els[sel] && els[sel].scrollIntoView) els[sel].scrollIntoView({ block: 'nearest' });
  }
  function go(e) { close(); var u = urlOf(e); if (/^\/#\//.test(u) && location.pathname === '/') { location.hash = u.slice(1); } else { location.href = u; } }

  function render() {
    var L = lang(), tx = T[L], q = input.value;
    sheet.setAttribute('dir', L === 'ar' ? 'rtl' : 'ltr'); input.placeholder = tx.ph; sheet.querySelector('.dsr-x').setAttribute('aria-label', tx.close);
    if (!data) { list.innerHTML = ''; return; }
    if (!norm(q)) {
      cur = []; var h = '<div class="dsr-label">' + tx.pop + '</div><div class="dsr-chips">';
      tx.chips.forEach(function (c) { h += '<button type="button" class="dsr-chip" data-q="' + esc(c[1]) + '">' + esc(c[0]) + '</button>'; });
      list.innerHTML = h + '</div>';
      Array.prototype.forEach.call(list.querySelectorAll('.dsr-chip'), function (b) { b.addEventListener('click', function () { input.value = b.getAttribute('data-q'); render(); input.focus(); }); });
      return;
    }
    cur = search(q); sel = 0;
    if (!cur.length) { list.innerHTML = '<p class="dsr-none">' + esc(tx.none) + '</p>'; return; }
    var html = '<ul class="dsr-list" role="listbox">';
    cur.forEach(function (e, i) {
      var x = e[L] || e.ar || e.en;
      html += '<li><a class="dsr-item" role="option" href="' + esc(urlOf(e)) + '" data-i="' + i + '" aria-selected="' + (i === 0) + '"><span class="dsr-kind">' + esc(tx.kinds[e.kind] || tx.kinds.other) + '</span><span class="dsr-t">' + hl(x.t, q) + '</span>' + (x.d && x.d !== x.t && x.d.length > 20 ? '<span class="dsr-d">' + esc(x.d) + '</span>' : '') + '</a></li>';
    });
    list.innerHTML = html + '</ul>';
    Array.prototype.forEach.call(list.querySelectorAll('.dsr-item'), function (a) {
      a.addEventListener('click', function (ev) { ev.preventDefault(); go(cur[+a.getAttribute('data-i')]); });
    });
  }
  function load() {
    if (data) return Promise.resolve(); if (loading) return loading;
    // XHR on purpose: the site wraps window.fetch for its asset leases.
    loading = new Promise(function (res, rej) {
      var x = new XMLHttpRequest(); x.open('GET', INDEX_URL); x.onload = function () { try { res(JSON.parse(x.responseText)); } catch (e) { rej(e); } }; x.onerror = rej; x.send();
    }).then(function (j) { data = prep(j); if (open) render(); }).catch(function () { loading = null; });
    return loading;
  }
  function openSheet(prefill) {
    previousFocus=document.activeElement;build(); open = true; sheet.classList.add('on'); document.documentElement.classList.add('dsr-lock');
    input.value = prefill || ''; render(); input.focus(); load();
  }
  function close() { if (!sheet) return; open = false; sheet.classList.remove('on'); document.documentElement.classList.remove('dsr-lock');if(previousFocus&&previousFocus.isConnected)previousFocus.focus(); }

  /* ---------- mounting (React re-renders, so re-check) ---------- */
  function mountBar() {
    var onHome = /^#?\/?$/.test(location.hash.replace('#', '')) || location.hash === '#/' || location.hash === '';
    var host = document.querySelector('.dre5-hero-ctas');
    var ex = document.getElementById('dsr-bar');
    if (!onHome || !host) { if (ex && !onHome) ex.remove(); }
    else if (!ex) {
      var b = document.createElement('button'); b.type = 'button'; b.id = 'dsr-bar'; b.className = 'dsr-bar';
      b.innerHTML = ICON + '<span></span>'; b.firstElementChild.nextSibling.textContent = T[lang()].bar;
      b.addEventListener('click', function () { openSheet(); });
      var wrap = host.parentNode; wrap.parentNode.insertBefore(b, wrap.nextSibling);
    } else { ex.lastChild.textContent = T[lang()].bar; }
    var line = document.querySelector('.dre-brandline');
    if (line && !document.getElementById('dsr-ico')) {
      var i = document.createElement('button'); i.type = 'button'; i.id = 'dsr-ico'; i.className = 'dsr-ico'; i.innerHTML = ICON; i.setAttribute('aria-label', T[lang()].bar);
      i.addEventListener('click', function () { openSheet(); });
      var chips = line.querySelector('.dre-chips'); line.insertBefore(i, chips || line.lastChild);
    }
  }
  function init() {
    var st = document.createElement('style'); st.textContent = css; st.id = 'dsr-css'; document.head.appendChild(st);
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(mountBar, 120); }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', function () { mountBar(); close(); });new MutationObserver(function(){mountBar();if(open)render()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});document.addEventListener('keydown',function(e){if(!open||e.key!=='Tab')return;var els=Array.prototype.slice.call(sheet.querySelectorAll('button,input,a'));if(!els.length)return;var f=els[0],l=els[els.length-1];if(e.shiftKey&&document.activeElement===f){e.preventDefault();l.focus()}else if(!e.shiftKey&&document.activeElement===l){e.preventDefault();f.focus()}});
    mountBar();
    window.DreSearch = { open: openSheet, close: close };
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();

;
/* ==== samar/samar-embed.js ==== */
(function(){
 if(window.__samarInline)return;window.__samarInline=1;
 var CHAT_URL=window.SAMAR_CHAT_URL||'/samar/',IMG=window.SAMAR_IMG||'/samar/samar.png';
 var EN=(window.SAMAR_LANG||document.documentElement.lang||'').toLowerCase().indexOf('en')===0;
 var L=EN?{name:'Samar',sub:'Your smart companion',line:'Whatever is on your mind, I am here. Take your time.',q:['Preparing for surgery','Recovery period','Travelling from outside Egypt'],ask:'Questions? Ask Samar',vn:'Listen to Samar',lb:'Your smart companion',vc:'Open Samar chat',vr:'↻ Try again',al:'Open Samar, your smart companion',close:'Close'}
 :{name:'سمر',sub:'مرافقتك الذكية',line:'أهلًا بحضرتك. خد وقتك، وأنا سامعاك.',q:['التحضير قبل العملية','فترة التعافي','السفر من برّه مصر'],ask:'عندك سؤال؟ اسألي سمر',vn:'اسمع سمر',lb:'مرافقتك الذكية',vc:'افتح محادثة سمر',vr:'↻ جرّب تاني',al:'افتح سمر، مرافقتك الذكية',close:'إغلاق'};
 var dir=EN?'ltr':'rtl',KEYS=['prep','recovery','travel'];
 var css=document.createElement('style');css.id='samar-inline-css';
 css.textContent=
 '.smr-hbtn{position:relative;padding:0!important;overflow:visible!important;width:34px!important;height:34px!important;min-width:0!important;flex:none}.dre-brandline:has(.smr-hbtn){gap:4px!important}html[lang^=en] .dre-brandline:has(.smr-hbtn) .dre-wordmark>span{font-size:20px!important}.smr-hbtn img{width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:50% 18%;display:block}'+
 '.smr-hbtn .smr-dot{position:absolute;right:1px;bottom:1px;width:10px;height:10px;border-radius:50%;background:#3ccf7a;border:2px solid #14110c}'+
 '.smr-hcard{position:fixed;top:78px;left:12px;right:12px;max-width:340px;margin:0 auto;z-index:99999;direction:'+dir+';background:linear-gradient(180deg,#1b160e,#100d08);border:1px solid rgba(211,175,109,.45);border-radius:20px;padding:14px;color:#f1e7d3;box-shadow:0 22px 60px rgba(0,0,0,.55);transform-origin:top center;transform:scale(.94) translateY(-10px);opacity:0;pointer-events:none;transition:transform .35s cubic-bezier(.2,.9,.25,1.05),opacity .22s}'+
 '.smr-hcard.on{transform:none;opacity:1;pointer-events:auto}'+
 '.smr-hd{display:flex;gap:10px;align-items:center;margin-bottom:10px}.smr-hd img{width:38px;height:38px;border-radius:50%;object-fit:cover;object-position:50% 18%;border:1px solid #d3af6d}.smr-hd b{display:block;font-size:14px;color:#d3af6d}.smr-hd span{font-size:11px;color:#a89873}'+
 '.smr-x{all:unset;cursor:pointer;margin-inline-start:auto;color:#a89873;font-size:22px;padding:4px 8px}'+
 '.smr-g{font-size:14px;line-height:1.8;margin:0 0 8px;color:#f1e7d3}'+
 '.smr-q{all:unset;cursor:pointer;display:block;width:100%;box-sizing:border-box;font-size:13.5px;color:#f1e7d3;border:1px solid rgba(211,175,109,.4);border-radius:14px;padding:10px 12px;margin-top:7px;transition:background .2s,transform .12s;touch-action:manipulation}'+
 '.smr-q:active{transform:scale(.97)}.smr-q:hover{background:rgba(211,175,109,.12)}.smr-q:focus-visible,.smr-x:focus-visible{outline:2px solid #d3af6d;outline-offset:2px}'+
 '.smr-sec{direction:'+dir+';margin:22px auto;padding:18px;border:1px solid rgba(211,175,109,.35);border-radius:24px;background:radial-gradient(120% 140% at 100% 0%,rgba(211,175,109,.10),transparent 55%),linear-gradient(180deg,#15110a,#0e0b07);color:#f1e7d3;max-width:760px;width:calc(100% - 28px);box-sizing:border-box}'+
 '.smr-sec .smr-hd img{width:56px;height:56px;border:1.5px solid #d3af6d}.smr-sec .smr-hd b{font-size:16px}.smr-sec .smr-hd span{font-size:12px}'+
 '.smr-row{display:flex;flex-wrap:wrap;gap:8px}.smr-row .smr-q{width:auto;flex:1 1 140px;text-align:center;margin-top:4px}'+
 '.smr-ln{direction:'+dir+';display:flex;align-items:center;gap:12px;margin:26px auto;padding:10px 14px;max-width:560px;border-top:1px solid rgba(211,175,109,.25);border-bottom:1px solid rgba(211,175,109,.25);color:#cdbd98;font-size:14px;cursor:pointer;background:none;text-align:start;width:calc(100% - 28px)}'+
 '.smr-ln img{width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:50% 18%;border:1px solid #d3af6d;flex:none}.smr-ln b{color:#d3af6d;font-weight:600}.smr-ln .ar{margin-inline-start:auto;color:#d3af6d}'+
 '.smr-ln.lt{color:#4a3d24;border-color:rgba(138,106,42,.35)}.smr-ln.lt b,.smr-ln.lt .ar{color:#8a6a2a}.smr-ln.lt img{border-color:#8a6a2a}'+
 '@keyframes smrRing{0%{box-shadow:0 0 0 0 rgba(211,175,109,.35)}70%{box-shadow:0 0 0 9px rgba(211,175,109,0)}100%{box-shadow:0 0 0 0 rgba(211,175,109,0)}}@keyframes smrWave{0%,100%{transform:scaleY(.5)}50%{transform:scaleY(1)}}@keyframes smrIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'+
 '#smr-vn{position:absolute;left:10px;bottom:10px;z-index:4;display:flex;flex-direction:column;align-items:flex-start;gap:5px;direction:ltr;animation:smrIn .8s .4s both;font-family:inherit}'+
 '#smr-vn .rw{display:flex;align-items:center;gap:7px}#smr-vn .lb{display:block;padding-left:3px;font-size:11px;letter-spacing:.3px;color:#d8c9a6;text-decoration:none;text-shadow:0 1px 6px rgba(0,0,0,.8);opacity:.9;direction:'+dir+'}'+
 '#smr-vn .av{display:block;width:40px;height:40px;border-radius:50%;flex:none;border:1px solid rgba(211,175,109,.6);animation:smrRing 3.2s ease-out infinite;-webkit-tap-highlight-color:transparent}#smr-vn .av img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:50% 18%}'+
 '#smr-vn .bub{display:flex;align-items:center;gap:9px;padding:5px 13px 5px 5px;margin:0;border:0;border-radius:20px;border-bottom-left-radius:6px;background:rgba(16,13,8,.58);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:inset 0 0 0 1px rgba(211,175,109,.28);cursor:pointer;color:#e6c88a;font:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}'+
 '#smr-vn .p{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#e2c47f,#b98e4a);display:flex;align-items:center;justify-content:center;flex:none}#smr-vn .w{display:flex;align-items:center;gap:2px;height:18px}#smr-vn .w i{display:block;width:2px;border-radius:2px;background:#d3af6d;opacity:.35;transform-origin:center}'+
 '#smr-vn .w i.on{opacity:.95}#smr-vn.pl .w i{animation:smrWave 1.2s ease-in-out infinite}#smr-vn.pl .w i:nth-child(2n){animation-delay:.18s}#smr-vn.pl .w i:nth-child(3n){animation-delay:.4s}'+
 '#smr-vn .d{font-size:11.5px;color:#cdbf9f;font-variant-numeric:tabular-nums;min-width:28px;text-align:left}#smr-vn.er .d{color:#e2c47f}#smr-vn .bub:focus-visible,#smr-vn .av:focus-visible{outline:2px solid #d3af6d;outline-offset:2px}'+
 '@media (prefers-reduced-motion:reduce){*{transition-duration:.01ms!important}#smr-vn *{animation:none!important}}';
 document.head.appendChild(css);
 function go(k){location.href=CHAT_URL+(CHAT_URL.indexOf('?')<0?'?':'&')+'topic='+k}
 function btns(){return L.q.map(function(t,i){return '<button class="smr-q" data-k="'+KEYS[i]+'">'+t+'</button>'}).join('')}
 function bind(root){root.querySelectorAll('.smr-q').forEach(function(q){q.onclick=function(){go(q.dataset.k)}})}
 var card=null;
 function ensureCard(){if(card)return;card=document.createElement('div');card.className='smr-hcard';card.setAttribute('role','dialog');card.setAttribute('aria-label',L.name);
  card.innerHTML='<div class="smr-hd"><img src="'+IMG+'" alt=""><div><b>'+L.name+'</b><span>'+L.sub+'</span></div><button class="smr-x" aria-label="'+L.close+'">×</button></div><p class="smr-g">'+L.line+'</p>'+btns();
  document.body.appendChild(card);bind(card);card.querySelector('.smr-x').onclick=function(){tog(false)}}
 function tog(on){ensureCard();card.classList.toggle('on',on);var b=document.getElementById('smr-hbtn');if(b)b.setAttribute('aria-expanded',on)}
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&card)tog(false)});
 document.addEventListener('click',function(e){if(card&&card.classList.contains('on')&&!card.contains(e.target)&&!(e.target.closest&&e.target.closest('#smr-hbtn')))tog(false)});

 var VSRC=CHAT_URL.split('?')[0].replace(/\/?$/,'/')+'audio/samar/o-open.mp3',vA=null,vTotal=0;
 function vfmt(x){x=Math.max(0,Math.round(x));return Math.floor(x/60)+':'+('0'+x%60).slice(-2)}
 function vnStop(){if(vA){try{vA.pause()}catch(e){}}}
 function ensureVN(frame){
  if(document.getElementById('smr-vn'))return;
  if(getComputedStyle(frame).position==='static')frame.style.position='relative';
  var el=document.createElement('div');el.id='smr-vn';
  var hs=[45,75,100,60,85,50,95,65,80,55,90,60];
  el.innerHTML='<div class="rw"><a class="av" href="'+CHAT_URL+'" aria-label="'+L.vc+'"><img src="'+IMG+'" alt=""></a><button type="button" class="bub" aria-label="'+L.vn+'"><span class="p"><svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path class="ic" d="M8 5v14l11-7z" fill="#141a24"/></svg></span><span class="w" aria-hidden="true">'+hs.map(function(h){return '<i style="height:'+h+'%"></i>'}).join('')+'</span><span class="d">'+(vTotal?vfmt(vTotal):'0:20')+'</span></button></div><a class="lb" href="'+CHAT_URL+'">'+L.lb+'</a>';
  frame.appendChild(el);
  var b=el.querySelector('.bub'),ic=el.querySelector('.ic'),d=el.querySelector('.d'),bars=[].slice.call(el.querySelectorAll('.w i'));
  function icon(p){ic.setAttribute('d',p?'M7 5h4v14H7zM13 5h4v14h-4z':'M8 5v14l11-7z')}
  function prog(){if(!vA)return;var f=vTotal?vA.currentTime/vTotal:0;bars.forEach(function(x,i){x.className=i<f*bars.length?'on':''});if(vTotal)d.textContent=vfmt(vTotal-vA.currentTime)}
  function reset(){el.classList.remove('pl');icon(false);bars.forEach(function(x){x.className=''});if(vTotal)d.textContent=vfmt(vTotal)}
  function fail(){el.classList.remove('pl');el.classList.add('er');icon(false);d.textContent=L.vr;vA=null}
  function init(){vA=new Audio();vA.preload='auto';vA.src=VSRC;
   vA.addEventListener('loadedmetadata',function(){if(isFinite(vA.duration)){vTotal=vA.duration;d.textContent=vfmt(vTotal)}});
   vA.addEventListener('timeupdate',prog);vA.addEventListener('ended',reset);
   vA.addEventListener('pause',function(){var c=document.getElementById('smr-vn');if(c){c.classList.remove('pl')}icon(false)});
   vA.addEventListener('playing',function(){el.classList.add('pl');icon(true)});
   vA.addEventListener('error',fail)}
  b.addEventListener('click',function(){el.classList.remove('er');if(vA&&!vA.paused){vA.pause();return}if(!vA)init();var r=vA.play();if(r&&r.catch)r.catch(fail)});
  if(!vTotal){try{var m=new Audio();m.preload='metadata';m.src=VSRC;m.addEventListener('loadedmetadata',function(){if(isFinite(m.duration)&&!vTotal){vTotal=m.duration;d.textContent=vfmt(vTotal)}})}catch(e){}}
 }
 var PROC=/#\/(rhino|facelift|face|body|recovery|travel)(\?|$|\/)/;
 function apply(){
  var ico=document.getElementById('dsr-ico');
  if(ico&&!document.getElementById('smr-hbtn')){var b=document.createElement('button');b.type='button';b.id='smr-hbtn';b.className=ico.className+' smr-hbtn';b.setAttribute('aria-label',L.al);b.setAttribute('aria-expanded','false');b.innerHTML='<img src="'+IMG+'" alt=""><span class="smr-dot"></span>';ico.parentNode.insertBefore(b,ico.nextSibling);b.onclick=function(e){e.stopPropagation();tog(!(card&&card.classList.contains('on')))}}
  var h=location.hash||'#/';
  var home=(h==='#/'||h===''||h==='#');
  var oldSec=document.getElementById('smr-sec');if(oldSec)oldSec.remove();
  var frame=document.querySelector('.dre7-cover-frame');
  if(home&&frame)ensureVN(frame);
  if(!home){vnStop();var vn=document.getElementById('smr-vn');if(vn)vn.remove()}
  var ln=document.getElementById('smr-ln');
  if(PROC.test(h)&&!ln){var route=document.querySelector('.dre-route');var anchor=route||document.querySelector('aside.dre-clinical-note');if(anchor){ln=document.createElement('button');ln.id='smr-ln';ln.className='smr-ln';ln.type='button';ln.innerHTML='<img src="'+IMG+'" alt=""><span><b>'+L.ask.split('؟')[0]+(EN?'':'؟')+'</b> '+(EN?'':'اسألي سمر')+'</span><span class="ar">'+(EN?'→':'←')+'</span>';
    if(EN)ln.querySelector('span').innerHTML='<b>Questions?</b> Ask Samar';(route?route.appendChild(ln):anchor.parentNode.insertBefore(ln,anchor));ln.onclick=function(){tog(true);window.scrollTo({top:0,behavior:'smooth'})}}}
  var rt=document.querySelector('.dre-route');
  if(ln&&rt){if(ln.parentNode!==rt||rt.lastElementChild!==ln)rt.appendChild(ln);ln.classList.toggle('lt',rt.classList.contains('dre-ivory'))}
  if(!PROC.test(h)&&ln)ln.remove();
 }
 var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(apply,120)}).observe(document.body,{childList:true,subtree:true});
 window.addEventListener('hashchange',function(){setTimeout(apply,200)});apply();
 var __n=0,__iv=setInterval(function(){apply();if(++__n>30)clearInterval(__iv)},500);window.addEventListener('load',function(){setTimeout(apply,300)});
 window.__samarToggle=tog;
})();

;
/* ==== assets/giftbox.js ==== */
(function () {
  if (window.__giftBoxLoaded) return;
  window.__giftBoxLoaded = 1;

  // Captured at parse time: the SPA router may later rewrite the URL to /#/ and drop the query.
  var SEARCH_AT_LOAD = location.search || '';

  // The site's own procedure list (assessment page) and its three branches.
  var PROCEDURES = [
    ['vaser4d', 'نحت القوام الديناميكي بالفيزر رباعي الأبعاد', 'Dynamic 4D VASER Body Contouring'],
    ['lipoabdominoplasty', 'شد البطن الكلي مع إصلاح العضلات ونحت الخصر', 'Full Abdominoplasty with Muscle Repair and Waist Sculpting'],
    ['mini_tummy', 'شد البطن المصغّر مع نحت الخصر بالفيزر', 'Mini abdominoplasty with VASER waist sculpting'],
    ['fat_grafting', 'نحت القوام مع حقن الدهون الذاتية الآمن المغلق', 'Body Contouring with Closed-Loop Autologous Fat Transfer'],
    ['endolift', 'إندوليفت هجين لشد خط الفك واللغلوغ مع محفزات الكولاجين', 'Hybrid Endolift for the jawline and double chin, with collagen stimulators'],
    ['smas', 'شد الوجه والرقبة الجراحي العميق', 'Deep Surgical Face and Neck Lift'],
    ['biostim', 'محفزات الكولاجين (Olidia) وتقنية Jovena لشد وجودة البشرة', 'Collagen Stimulators (Olidia) and Jovena Technology for Skin Firmness and Quality'],
    ['threads', 'الخيوط التجميلية مع بروتوكول تحسين جودة الجلد', 'Cosmetic Threads with a Skin-Quality Protocol'],
    ['gyno_12', 'علاج التثدي (الدرجة ١ – ٢): شفط بالفيزر + استئصال الغدة الليفية', 'Gynecomastia Treatment (Grade 1 – 2): VASER Liposuction + Fibrous Gland Excision'],
    ['gyno_34', 'علاج التثدي المتقدم مع شد جلد الصدر', 'Advanced Gynecomastia Treatment with Chest Skin Tightening'],
    ['rhinoplasty', 'تجميل الأنف التحفظي (أو الوظيفي)', 'Preservation (or Functional) Rhinoplasty'],
    ['facial_fat', 'حقن الدهون الذاتية والنانوفات التجديدي للوجه', 'Autologous Fat Transfer and Regenerative Nanofat for the Face']
  ];
  var BRANCHES = [
    ['heliopolis', 'مصر الجديدة', 'Heliopolis'],
    ['newcairo', 'التجمع الخامس', 'New Cairo'],
    ['haram', 'الهرم', 'Haram']
  ];
  // Per-procedure line: wording awaiting Dr. Ahmed's own approval, so the map ships empty.
  // When he approves the drafts, each entry becomes value -> ['ar line','en line'].
  var PROC_LINES = {
    'vaser4d': ['خطة نحت قوامك تبدأ بكلام صريح عن جسمك وهدفك، وهذا الكارت أول خطوة.', 'خطة نحت قوامك تبدأ بكلام صريح عن جسمك وهدفك، وهذا الكارت أول خطوة.'],
    'lipoabdominoplasty': ['شد البطن قرار كبير، ويستاهل تقييم هادي يجاوب على كل أسئلتك.', 'شد البطن قرار كبير، ويستاهل تقييم هادي يجاوب على كل أسئلتك.'],
    'mini_tummy': ['التغيير الصغير كمان محتاج خطة واضحة تناسب حالتك.', 'التغيير الصغير كمان محتاج خطة واضحة تناسب حالتك.'],
    'fat_grafting': ['نحت القوام وحقن الدهون الذاتية خطة واحدة مدروسة، تفاصيلها تتحدد في التقييم.', 'نحت القوام وحقن الدهون الذاتية خطة واحدة مدروسة، تفاصيلها تتحدد في التقييم.'],
    'endolift': ['خط الفك واللغلوغ ليهم حلول هادية من غير جراحة، نعرف الأنسب في التقييم.', 'خط الفك واللغلوغ ليهم حلول هادية من غير جراحة، نعرف الأنسب في التقييم.'],
    'smas': ['شد الوجه والرقبة قرار دقيق، وخطته تتبني على ملامحك أنت.', 'شد الوجه والرقبة قرار دقيق، وخطته تتبني على ملامحك أنت.'],
    'biostim': ['جودة البشرة تتحسن بخطة ثابتة وصابرة، نرسمها مع بعض.', 'جودة البشرة تتحسن بخطة ثابتة وصابرة، نرسمها مع بعض.'],
    'threads': ['الخيوط التجميلية اختيار دقيق، ومكانها الصح يتحدد بعد فحص ملامحك.', 'الخيوط التجميلية اختيار دقيق، ومكانها الصح يتحدد بعد فحص ملامحك.'],
    'gyno_12': ['علاج التثدي خطوة مهمة، وتفاصيلها تتقال بخصوصية تامة في التقييم.', 'علاج التثدي خطوة مهمة، وتفاصيلها تتقال بخصوصية تامة في التقييم.'],
    'gyno_34': ['الحالات المتقدمة ليها خطة خاصة، نحطها مع بعض خطوة بخطوة.', 'الحالات المتقدمة ليها خطة خاصة، نحطها مع بعض خطوة بخطوة.'],
    'rhinoplasty': ['أنفك جزء من ملامحك، وخطة تجميلها تحافظ على شكلك الطبيعي.', 'أنفك جزء من ملامحك، وخطة تجميلها تحافظ على شكلك الطبيعي.'],
    'facial_fat': ['الدهون الذاتية والنانوفات خيارات تجديد طبيعية، وخطة وجهك تتحدد في التقييم.', 'الدهون الذاتية والنانوفات خيارات تجديد طبيعية، وخطة وجهك تتحدد في التقييم.']
  };

  var AR = {
    tag1: 'لديك هدية',
    card: 'خطة 2027',
    to: 'مُهداة إلى:',
    pr: 'الإجراء:',
    br: 'الفرع:',
    dt: 'تاريخ الإصدار:',
    vu: 'صالحة حتى ديسمبر 2027',
    cd: 'كود الكارت:',
    close: 'إغلاق',
    cta: 'اطلب كارتك',
    ph: 'اكتب اسمك',
    phPr: 'اختر الإجراء',
    phBr: 'اختر الفرع'
  };
  var EN = {
    tag1: 'You have a gift',
    card: 'Plan 2027',
    to: 'For:',
    pr: 'Procedure:',
    br: 'Branch:',
    dt: 'Issued:',
    vu: 'Valid until December 2027',
    cd: 'Card code:',
    close: 'Close',
    cta: 'Get your card',
    ph: 'Your name',
    phPr: 'Choose a procedure',
    phBr: 'Choose a branch'
  };

  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  var lang = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
  var T = lang === 'en' ? EN : AR;
  var rtl = lang === 'ar';

  // picked colour: deep burgundy with ivory type and frame (not from the site theme)
  var CC = { bg: 'rgba(94,18,36,.85)', frame: '#f2ead6', type: '#f2ead6', sub: '#ddd3b6', thread: '#f2ead6' };

  var miniAr = '<div class="gb-mk">رسالة</div><div class="gb-mn">2027</div><div class="gb-mcr"></div><div class="gb-mcs">المسها لتفتحها</div>';
  var miniEn = '<div class="gb-mk">Letter</div><div class="gb-mn">2027</div><div class="gb-mcr"></div><div class="gb-mcs">Tap to open</div>';

  var css = ''
    + '.gb-wrap{display:block!important;direction:ltr;position:fixed;top:0;' + (rtl ? 'left:6px' : 'right:6px') + ';width:72px;height:0;z-index:40;pointer-events:none;'
    + 'transition:opacity .6s ease}'
    + '.gb-wrap.gb-in{opacity:1}'
    + '.gb-wrap.gb-pre{opacity:0}'
    + '.gb-thread{position:absolute;left:36px;top:0;width:1px;height:' + (rtl ? '38vh' : '52vh') + ';'
    + 'background:linear-gradient(180deg,' + CC.thread + '00,' + CC.thread + ' 25%,' + CC.thread + ')}'
    + '.gb-pin{position:absolute;left:33px;top:calc(' + (rtl ? '38vh' : '52vh') + ' - 4px);width:7px;height:7px;border-radius:50%;border:1px solid ' + CC.frame + ';box-sizing:border-box;background:transparent;z-index:2}'
    + '.gb-swing{position:absolute;left:0;top:' + (rtl ? '38vh' : '52vh') + ';width:72px;transform-origin:36px 0;'
    + 'animation:gb-pend 10s ease-in-out infinite}'
    + '@keyframes gb-pend{0%,100%{transform:rotate(-5deg) scale(1)}25%,75%{transform:rotate(0) scale(1.018)}50%{transform:rotate(5deg) scale(1)}}'
    + '.gb-hcard{pointer-events:auto;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;text-align:center;'
    + 'width:72px;height:100px;box-sizing:border-box;padding-top:21px;cursor:pointer;-webkit-tap-highlight-color:transparent;'
    + 'background:' + CC.bg + ';border:1px solid ' + CC.frame + ';border-radius:36px 36px 3px 3px;'
    + 'backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);'
    + 'animation:gb-shad 10s ease-in-out infinite}'
    + '@keyframes gb-shad{0%,100%{box-shadow:7px 10px 22px rgba(0,0,0,.4)}25%,75%{box-shadow:0 12px 22px rgba(0,0,0,.42)}50%{box-shadow:-7px 10px 22px rgba(0,0,0,.4)}}'
    + '.gb-mk{font:500 8px/1 "Plex Arabic Display","GT America","Cairo",serif;letter-spacing:.16em;padding-left:.16em;color:' + CC.sub + ';text-transform:uppercase}'
    + '.gb-mn{font:400 22px/1 "Season Mix","GT America",Georgia,serif;color:' + CC.type + ';margin-top:6px;letter-spacing:.03em}'
    + '.gb-mcs{font:400 7.5px/1.4 "Cairo","GT America",sans-serif;color:' + CC.sub + '}'
    + 'html[lang^=en] .gb-mk{font-family:"GT America","Helvetica Neue",Arial,sans-serif;font-size:6px;letter-spacing:.32em;padding-left:.32em;color:' + CC.type + '}'
    + 'html[lang^=en] .gb-mcs{font-family:"GT America","Helvetica Neue",Arial,sans-serif;font-size:5.5px;letter-spacing:.28em;padding-left:.28em;text-transform:uppercase}'
    + '.gb-mcr{width:16px;height:1px;background:' + CC.frame + ';margin:8px 0 7px;opacity:.9}'
    + '.gb-veil{position:fixed;inset:0;z-index:2147482990;background:rgba(4,9,18,.72);opacity:0;'
    + 'pointer-events:none;visibility:hidden;transition:opacity .4s ease,visibility .4s;}'
    + '.gb-veil.gb-show{opacity:1;visibility:visible;pointer-events:auto}'
    + '.gb-card{position:fixed;left:50%;top:50%;z-index:2147483001;width:min(86vw,340px);'
    + 'transform:translate(-50%,-46%) scale(.94);opacity:0;pointer-events:none;'
    + 'visibility:hidden;transition:transform .45s cubic-bezier(.2,.9,.25,1),opacity .35s ease,visibility .45s}'
    + '.gb-card.gb-show{transform:translate(-50%,-50%) scale(1);opacity:1;visibility:visible;pointer-events:auto}'
    + '.gb-cardin{position:relative;border-radius:14px;padding:18px 18px 16px;overflow:hidden;'
    + 'background:radial-gradient(120% 100% at 22% 0%,#132c52 0%,#0a1830 55%,#050b18 100%);'
    + 'border:1px solid rgba(217,183,111,.55);box-shadow:0 18px 50px rgba(0,0,0,.6)}'
    + '.gb-cardin:before{content:"";position:absolute;inset:8px;border:1px solid rgba(217,183,111,.26);border-radius:9px;pointer-events:none}'
    + '.gb-ct{font:600 19px/1.2 "Plex Arabic Display","Cairo",serif;color:#e8c886;margin:0 0 14px}'
    + '.gb-lbl{font:500 10px/1.2 "Tajawal","Cairo",sans-serif;color:#a9bad3;margin:0 0 4px}'
    + '.gb-name{font:600 20px/1.25 "Cairo",system-ui,sans-serif;color:#f0e2c0;margin:0 0 10px;min-height:24px}'
    + '.gb-row{font:500 12.5px/1.5 "Cairo",system-ui,sans-serif;color:#e9dcc0;margin:0 0 6px}'
    + '.gb-row b{font-weight:600;color:#a9bad3;margin-' + (rtl ? 'left' : 'right') + ':6px}'
    + '.gb-pl{font:400 12px/1.7 "Cairo",system-ui,sans-serif;color:#ddd3b6;margin:8px 0 0;display:none}'
    + '.gb-foot{display:flex;align-items:flex-end;justify-content:space-between;margin-top:14px;gap:10px;direction:ltr}'
    + '.gb-dt{font:700 10px/1.2 "Cairo",sans-serif;color:#8b9bb8}'+ '.gb-foot>span{text-align:left}'+ 'html[lang^=ar] .gb-foot>span{text-align:right}'
    + '.gb-vu{font:500 10px/1.2 "Cairo",sans-serif;color:#8b9bb8;margin-top:3px}'
    + '.gb-cd{font:600 10px/1.2 "GT America","Cairo",sans-serif;color:#a9bad3;letter-spacing:.08em;margin-top:3px}'
    + '.gb-sig{flex:0 0 auto;width:104px;height:auto;display:block;opacity:.92}'
    + '.gb-x{position:absolute;top:8px;' + (rtl ? 'left' : 'right') + ':10px;width:26px;height:26px;border:0;border-radius:50%;'
    + 'background:rgba(255,255,255,.08);color:#e9dcc0;font:400 15px/1 system-ui;cursor:pointer}'
    + '.gb-field,select.gb-field{width:100%;box-sizing:border-box;margin:0 0 10px;padding:9px 11px;border-radius:8px;'
    + 'border:1px solid rgba(217,183,111,.4);background:rgba(255,255,255,.05);color:#f0e2c0;'
    + 'font:500 14px/1.2 "Cairo",system-ui,sans-serif;outline:none;display:none}'
    + 'select.gb-field option{color:#20160a;background:#fdf8ec}'
    + '.gb-field::placeholder{color:#8b9bb8}'
    + '.gb-go{display:block;margin:14px auto 0;border:0;border-radius:999px;padding:10px 18px;'
    + 'font:700 12.5px/1 "Cairo",sans-serif;color:#20160a;cursor:pointer;'
    + 'background:linear-gradient(180deg,#f0d49a,#c9a24b)}'
    + '@media (prefers-reduced-motion:reduce){.gb-swing,.gb-hcard{animation:none}}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var wrap = document.createElement('div');
  wrap.className = 'gb-wrap gb-pre';
  wrap.innerHTML = '<div class="gb-thread"></div><div class="gb-pin"></div>'
    + '<div class="gb-swing"><div class="gb-hcard" role="button" tabindex="0" aria-label="' + T.tag1 + '">'
    + (rtl ? miniAr : miniEn)
    + '</div></div>';
  document.body.appendChild(wrap);

  var veil = document.createElement('div');
  veil.className = 'gb-veil';
  document.body.appendChild(veil);

  var card = document.createElement('div');
  card.className = 'gb-card';
  card.innerHTML = ''
    + '<div class="gb-cardin">'
    + '<button class="gb-x" aria-label="' + T.close + '">&times;</button>'
    // gb-art is the visual slot: the generated 2027 card design drops in here, replacing the placeholder markup.
    // Wiring contract: setFields() fills #gb-name (name), #gb-pr (procedure), #gb-br (branch),
    // #gb-dt (issue date), #gb-vu (valid until), #gb-cd (card code), #gb-pl (per-procedure line),
    // and .gb-sig carries the doctor's real signature artwork.
    + '<div class="gb-art" id="gb-art">'
    + '<p class="gb-ct">' + T.card + '</p>'
    + '<p class="gb-lbl" id="gb-tolbl">' + T.to + '</p>'
    + '<p class="gb-name" id="gb-name"></p>'
    + '<p class="gb-row" id="gb-prrow"><b id="gb-prlbl">' + T.pr + '</b><span id="gb-pr"></span></p>'
    + '<p class="gb-row" id="gb-brrow"><b id="gb-brlbl">' + T.br + '</b><span id="gb-br"></span></p>'
    + '<p class="gb-pl" id="gb-pl"></p>'
    + '<div class="gb-foot"><span><span class="gb-dt" id="gb-dt"></span><br><span class="gb-vu" id="gb-vu">' + T.vu + '</span><br><span class="gb-cd" id="gb-cd"></span></span>'
    + '<img class="gb-sig" src="/assets/signature-dr-ahmed.png" alt="Dr. Ahmed Elnagar"></div>'
    + '</div>'
    + '<input class="gb-field" id="gb-in" type="text" maxlength="30" autocomplete="off">'
    + '<select class="gb-field" id="gb-selpr"></select>'
    + '<select class="gb-field" id="gb-selbr"></select>'
    + '<button class="gb-go">' + T.cta + '</button>'
    + '</div>';
  document.body.appendChild(card);

  var box = wrap.querySelector('.gb-hcard');

  function fillSelect(sel, items, phText, L) {
    var prev = sel.value;
    sel.innerHTML = '';
    var o0 = document.createElement('option');
    o0.value = ''; o0.textContent = phText;
    sel.appendChild(o0);
    items.forEach(function (it) {
      var o = document.createElement('option');
      o.value = it[0]; o.textContent = L === 'en' ? it[2] : it[1];
      sel.appendChild(o);
    });
    sel.value = prev || '';
  }
  function fmtDate(L) {
    var d = new Date();
    if (L === 'en') return EN_MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function cardCode() {
    try {
      var k = localStorage.getItem('gb-code');
      if (k) return k;
    } catch (e) {}
    var s = '', chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    for (var i = 0; i < 4; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    k = '2027-' + s;
    try { localStorage.setItem('gb-code', k); } catch (e) {}
    return k;
  }

  function applyLang() {
    var L = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
    var t = L === 'en' ? EN : AR;
    box.setAttribute('aria-label', t.tag1);
    box.innerHTML = L === 'en' ? miniEn : miniAr;
    card.querySelector('.gb-ct').textContent = t.card;
    card.querySelector('#gb-tolbl').textContent = t.to;
    card.querySelector('#gb-prlbl').textContent = t.pr;
    card.querySelector('#gb-brlbl').textContent = t.br;
    card.querySelector('#gb-vu').textContent = t.vu;
    card.querySelector('.gb-go').textContent = t.cta;
    card.querySelector('.gb-x').setAttribute('aria-label', t.close);
    card.querySelector('#gb-in').placeholder = t.ph;
    fillSelect(card.querySelector('#gb-selpr'), PROCEDURES, t.phPr, L);
    fillSelect(card.querySelector('#gb-selbr'), BRANCHES, t.phBr, L);
    setFields(readFields(L));
  }
  function urlParams() {
    try {
      var q = location.search || SEARCH_AT_LOAD || '';
      if (!q && location.hash && location.hash.indexOf('?') >= 0) q = location.hash.slice(location.hash.indexOf('?'));
      return new URLSearchParams(q);
    } catch (e) { return { get: function () { return null; } }; }
  }
  function readFields(L) {
    var u = urlParams();
    return {
      name: (u.get('to') || u.get('name') || card.querySelector('#gb-in').value || '').trim(),
      proc: (u.get('p') || card.querySelector('#gb-selpr').value || ''),
      branch: (u.get('b') || card.querySelector('#gb-selbr').value || ''),
      date: (u.get('d') || fmtDate(L)),
      code: (u.get('c') || cardCode())
    };
  }
  function labelOf(list, v, L) {
    for (var i = 0; i < list.length; i++) if (list[i][0] === v) return L === 'en' ? list[i][2] : list[i][1];
    return '';
  }
  function setFields(f) {
    var L = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
    var nm = card.querySelector('#gb-name'), lb = card.querySelector('#gb-tolbl');
    if (f.name) { nm.textContent = f.name; nm.style.display = ''; lb.style.display = ''; }
    else { nm.textContent = ''; nm.style.display = 'none'; lb.style.display = 'none'; }
    var prr = card.querySelector('#gb-prrow'), brr = card.querySelector('#gb-brrow');
    var pl = labelOf(PROCEDURES, f.proc, L);
    card.querySelector('#gb-pr').textContent = pl;
    prr.style.display = pl ? '' : 'none';
    var bl = labelOf(BRANCHES, f.branch, L);
    card.querySelector('#gb-br').textContent = bl;
    brr.style.display = bl ? '' : 'none';
    card.querySelector('#gb-dt').textContent = (L === 'en' ? EN : AR).dt + ' ' + f.date;
    card.querySelector('#gb-cd').innerHTML = (L === 'en' ? EN : AR).cd + ' <bdo dir="ltr">' + f.code + '</bdo>';
    var plEl = card.querySelector('#gb-pl');
    var line = PROC_LINES[f.proc];
    if (line && L === 'ar') { plEl.textContent = line[0]; plEl.style.display = 'block'; }
    else { plEl.textContent = ''; plEl.style.display = 'none'; }
  }
  function show() {
    applyLang();
    var u = urlParams();
    var inp = card.querySelector('#gb-in'), sp = card.querySelector('#gb-selpr'), sb = card.querySelector('#gb-selbr');
    var hasUrl = !!(u.get('to') || u.get('name'));
    inp.style.display = hasUrl ? 'none' : 'block';
    inp.value = hasUrl ? '' : inp.value;
    sp.style.display = u.get('p') ? 'none' : 'block';
    sb.style.display = u.get('b') ? 'none' : 'block';
    veil.classList.add('gb-show');
    card.classList.add('gb-show');
    card.querySelector('.gb-x').focus({ preventScroll: true });
  }
  function hide() {
    veil.classList.remove('gb-show');
    card.classList.remove('gb-show');
  }

  // Tap goes straight to the December campaign page. The modal (show/hide above) stays in the code, out of the tap path.
  function goChristmas() { location.href = rtl ? '/christmas/' : '/en/christmas/'; }
  box.addEventListener('click', function (e) { e.stopPropagation(); goChristmas(); });
  box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goChristmas(); } });
  card.querySelector('#gb-in').addEventListener('input', function () {
    var L = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
    setFields(readFields(L));
  });
  card.querySelector('#gb-selpr').addEventListener('change', function () {
    var L = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
    setFields(readFields(L));
  });
  card.querySelector('#gb-selbr').addEventListener('change', function () {
    var L = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
    setFields(readFields(L));
  });
  card.querySelector('.gb-go').addEventListener('click', function () {
    var L = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
    var f = readFields(L);
    var q = new URLSearchParams();
    if (f.name) q.set('to', f.name);
    if (f.proc) q.set('p', f.proc);
    if (f.branch) q.set('b', f.branch);
    if (f.code) q.set('c', f.code);
    location.href = (L === 'en' ? '/en/card/' : '/card/') + '?' + q.toString();
  });
  veil.addEventListener('click', hide);
  card.querySelector('.gb-x').addEventListener('click', hide);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });

  function keepAttached() {
    var root = document.documentElement;
    if (!wrap.isConnected && root) root.appendChild(wrap);
    if (!veil.isConnected && root) root.appendChild(veil);
    if (!card.isConnected && root) root.appendChild(card);
    if (!st.isConnected && document.head) document.head.appendChild(st);
  }
  setInterval(keepAttached, 700);
  setTimeout(function () { wrap.classList.remove('gb-pre'); wrap.classList.add('gb-in'); }, 1200);
})();

;
/* ==== hero.js ==== */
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
    /* 2026-12-20: the hero is the static boot shell in the document now. hero.js no longer
       touches, restyles, re-nodes or watches the app's cover - it only guarantees the
       stylesheet is present. */
    ensureCss();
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

;
/* ==== inject2-final-fe1338c1-f83ca2cd.js ==== */
(function(){var css="/* Section 2 restyle — CSS only, no nodes added.\n   Targets the app's own .drex-stats section. */\n\n/* ---- frame ---- */\n.drex-stats{\n  display:block !important;\n  position:relative !important;\n  width:100% !important;\n  max-width:393px !important;\n  height:537px !important;\n  margin:0 auto !important;\n  padding:0 !important;\n  align-items:stretch !important;\n  background:radial-gradient(150% 58% at 50% 18%, rgba(122,94,45,.13), rgba(20,14,9,0) 68%);\n}\n\n/* ---- kicker (added text, no node) ---- */\n.drex-stats .drex-hear{\n  position:absolute !important;\n  left:0 !important; right:0 !important;\n  top:18px !important;\n  width:100% !important;\n  height:62px !important;\n  margin:0 !important;\n  display:flex !important;\n  align-items:center !important;\n  justify-content:center !important;\n  font-family:Amiri, \"Amiri Quran\", Georgia, serif !important;\n  font-weight:700 !important;\n  font-size:40px !important;\n  line-height:62px !important;\n  color:#dfc180 !important;\n  letter-spacing:0 !important;\n  filter:drop-shadow(0 0 12px rgba(211,175,109,.30));\n}\n.drex-stats .drex-hear::before{\n  content:\"رسائل صوتية\";\n  position:absolute; left:0; right:0; top:-18px;\n  font-family:Cairo, \"Readex Pro\", system-ui, sans-serif;\n  font-weight:400; font-size:13px; line-height:15px;\n  color:#c9a86c; letter-spacing:.02em; text-align:center;\n}\n.drex-stats .drex-hear::after{\n  content:\"\";\n  position:absolute; left:50%; top:63px; width:167px; height:7px;\n  transform:translateX(-50%);\n  background:\n    radial-gradient(circle at 50% 50%, #d8b877 0 2.4px, transparent 2.6px),\n    linear-gradient(to right, rgba(190,160,105,.05), rgba(205,175,120,.95) 30%, rgba(205,175,120,.95) 70%, rgba(190,160,105,.05));\n  background-size:100% 100%, 100% 1px;\n  background-position:50% 50%, 0 50%;\n  background-repeat:no-repeat;\n}\n.drex-stats .drex-hear .drex-eq{display:none !important;}\nhtml[lang=\"en\"] .drex-hear::before{content:\"Voice notes\";}\n\n/* ---- map panel ---- */\n.drex-stats .drex-mwrap{\n  position:absolute !important;\n  left:50% !important; transform:translateX(-50%) !important;\n  top:105px !important;\n  width:366px !important;\n  max-width:calc(100vw - 27px) !important;\n  height:341px !important;\n  margin:0 !important;\n  border-radius:22px !important;\n  overflow:hidden !important;\n  border:1px solid rgba(198,166,104,.20) !important;\n  background:radial-gradient(120% 90% at 50% 0%, #171208 0%, #100c08 55%, #0d0a07 100%) !important;\n  box-shadow:inset 0 1px 0 rgba(230,205,150,.06) !important;\n}\n.drex-stats .drex-mwrap img{\n  display:block !important;\n  width:100% !important;\n  height:100% !important;\n  object-fit:cover !important;\n  object-position:50% 50% !important;\n  opacity:1 !important;\n  filter:none !important;\n  -webkit-mask-image:linear-gradient(180deg,#000 0%,#000 62%,rgba(0,0,0,.55) 84%,transparent 100%);\n          mask-image:linear-gradient(180deg,#000 0%,#000 62%,rgba(0,0,0,.55) 84%,transparent 100%);\n}\n/* the arcs keep the page's own box: only their colour is restyled here */\n/* the arcs are the beams' rails; their svg fills the whole panel, so their\n   curves land below the dots. The frame shows no rails, only the pulses. */\n.drex-stats .drex-mwrap .drex-arc path{\n  stroke:#e2bc7e !important;\n  stroke-opacity:0 !important;\n}\n/* the travelling pulses exist already; only display:none is undone, nothing is moved */\n.drex-stats .drex-beam{\n  display:block !important;\n  background:#fff6dc !important;\n  box-shadow:0 0 10px 3px rgba(255,220,140,.75) !important;\n}\n.drex-stats .drex-cpulse{\n  display:block !important;\n  border-color:rgba(255,217,138,.85) !important;\n}\n\n/* ---- the patient voice, said on the map ----\n   The plate is gone: a soft dark foot of the panel carries the quote, the flag stands as a\n   46px disc on the point itself, and a 1px hairline drops from the disc to the quote. The\n   counter keeps its own space at the left and the waveform starts after it. */\n.drex-stats .drex-qstack{\n  position:absolute !important;\n  left:50% !important; transform:translateX(-50%) !important;\n  top:240px !important;\n  width:310px !important;\n  max-width:calc(100vw - 50px) !important;\n  height:100px !important;\n  min-height:0 !important;\n  margin:0 !important;\n  border-radius:14px !important;\n  background:linear-gradient(180deg, rgba(20,16,12,0), rgba(16,12,9,.94) 34%) !important;\n  border:0 !important;\n  box-shadow:none !important;\n  counter-reset:q;\n}\n.drex-stats .drex-qstack::before{\n  content:\"\";\n  position:absolute; left:175px; top:-17px; width:1px; height:17px;\n  background:linear-gradient(180deg, rgba(214,182,120,.15), rgba(214,182,120,.70));\n}\n.drex-stats .drex-q{\n  position:absolute !important;\n  left:0 !important; right:0 !important;\n  top:0 !important;\n  padding:0 !important;\n  counter-increment:q;\n}\n.drex-stats .drex-q p{\n  position:absolute; left:18px; right:54px; top:51px; transform:translateY(-50%);\n  margin:0 !important;\n  font-family:Amiri, \"Amiri Quran\", Georgia, serif !important;\n  font-size:16.5px !important; line-height:24px !important;\n  color:#f6f1e8 !important;\n  text-align:right;\n}\n.drex-stats .drex-q small{\n  position:absolute; right:14px; top:14px;\n  font-family:Cairo, \"Readex Pro\", system-ui, sans-serif !important;\n  font-size:9.6px !important; line-height:13px !important;\n  color:#9c9081 !important; opacity:1 !important;\n  margin:0 !important; text-align:right;\n}\n/* waveform + counter, drawn by CSS on the quote itself */\n.drex-stats .drex-q::before{\n  content:\"\";\n  position:absolute; left:56px; top:76px; width:122px; height:13px;\n  background:repeating-linear-gradient(90deg,\n     rgba(233,207,149,.90) 0 1.5px, transparent 1.5px 3.5px,\n     rgba(233,207,149,.45) 3.5px 5px, transparent 5px 7.5px);\n  -webkit-mask-image:linear-gradient(180deg, transparent 8%, #000 30%, #000 70%, transparent 92%);\n          mask-image:linear-gradient(180deg, transparent 8%, #000 30%, #000 70%, transparent 92%);\n  opacity:.85;\n}\n.drex-stats .drex-q::after{\n  content:\"1 / 7\";\n  position:absolute; left:18px; top:75px;\n  font-family:Arial, \"Liberation Sans\", sans-serif;\n  font-size:10.5px; line-height:12px; font-weight:500;\n  color:#8d8375; letter-spacing:.01em; direction:ltr;\n}\n/* static per-cell number: always matches data-i, in both languages */\n.drex-stats .drex-q[data-i=\"1\"]::after{content:\"2 / 7\";}\n.drex-stats .drex-q[data-i=\"2\"]::after{content:\"3 / 7\";}\n.drex-stats .drex-q[data-i=\"3\"]::after{content:\"4 / 7\";}\n.drex-stats .drex-q[data-i=\"4\"]::after{content:\"5 / 7\";}\n.drex-stats .drex-q[data-i=\"5\"]::after{content:\"6 / 7\";}\n.drex-stats .drex-q[data-i=\"6\"]::after{content:\"7 / 7\";}\nhtml[lang=\"en\"] .drex-q p{text-align:left;}\nhtml[lang=\"en\"] .drex-q small{right:auto; left:64px; text-align:left;}\n\n/* ---- voice row ---- */\n.drex-stats .drex-srow{\n  position:absolute !important;\n  left:50% !important; transform:translateX(-50%) !important;\n  top:467px !important;\n  width:393px !important;\n  max-width:100vw !important;\n  height:70px !important;\n  margin:0 !important;\n  padding:0 !important;\n  display:flex !important;\n  justify-content:center !important;\n  align-items:flex-start !important;\n  gap:4px !important;\n  overflow:visible !important;\n  -webkit-mask-image:none !important; mask-image:none !important;\n}\n.drex-stats .drex-cell{width:52px !important;height:70px !important;}\n.drex-stats .drex-cell .drex-ring{left:4px !important;top:2px !important;width:44px !important;height:44px !important;inset:auto !important;opacity:.55 !important;}\n.drex-stats .drex-cell .drex-thumb{width:40px !important;height:40px !important;margin:2px auto 0 !important;}\n.drex-stats .drex-cell span{font-size:10px !important;line-height:12px !important;margin-top:6px !important;color:#bfa677 !important;}\n.drex-stats .drex-cell.home .drex-ring, .drex-stats .drex-cell.playing .drex-ring{opacity:1 !important;border-color:#e6cb8b !important;box-shadow:0 0 16px rgba(230,203,139,.30) !important;}\n\n/* ---- the frame has none of these ---- */\n.drex-stats .drex-stateline, .drex-stats .drex-fline, .drex-stats .drex-avl{display:none !important;}\n\n/* English heading is wider than the Arabic one; keep it inside the frame */\nhtml[lang=\"en\"] .drex-stats .drex-hear{font-size:34px !important;letter-spacing:-.01em !important;}\nhtml[lang=\"en\"] .drex-stats .drex-cell span{font-size:9px !important;line-height:11px !important;}\n\n/* ---- the two nodes (avatar + card play button), injected only when missing ---- */\n.drex-stats .drex-qstack .dn-av{\n  position:absolute; right:auto; left:152px; top:-63px; width:46px; height:46px; border-radius:50%;\n  overflow:hidden; display:flex; align-items:center; justify-content:center; background:#241d15;\n  box-shadow:0 0 0 3px rgba(16,12,9,.92), 0 0 20px rgba(214,182,120,.55);\n}\n.drex-stats .drex-qstack .dn-av svg{width:100%;height:100%;display:block;filter:brightness(.84) saturate(.92);}\n.drex-stats .drex-qstack .dn-pb{\n  position:absolute; left:auto; right:16px; top:58px; width:32px; height:32px; border-radius:50%;\n  border:0; padding:0; cursor:pointer;\n  background:radial-gradient(circle at 36% 30%, #fbe9bb, #d2a75d 62%, #ab813e 100%);\n  box-shadow:0 6px 16px rgba(0,0,0,.5), inset 0 0 0 1px rgba(255,240,200,.32), 0 0 20px rgba(230,190,120,.28);\n}\n.drex-stats .drex-qstack .dn-pb::after{\n  content:\"\"; position:absolute; left:12px; top:10px; width:0; height:0;\n  border-left:11px solid #2b2010; border-top:7px solid transparent; border-bottom:7px solid transparent;\n}\n.drex-stats .drex-qstack .dn-pb.on::after{\n  left:11px; top:9px; width:12px; height:16px; border:0;\n  background:linear-gradient(90deg,#2b2010 0 4px, transparent 4px 10px, #2b2010 10px 14px);\n}\nhtml[lang=\"en\"] .drex-stats .drex-qstack .dn-pb{left:auto;right:16px;}\n";var st=document.getElementById("drex-restyle");if(!st){st=document.createElement("style");st.id="drex-restyle";document.head.appendChild(st);}st.textContent=css;
(function(){
  if (window.__drexNodes) return; window.__drexNodes = 1;
  /* the app never sets a class on the live quote; it cross-fades opacity,
     so the visible quote is the one with the highest computed opacity.
     While a note is held the timeline is only paused, and a paused animation still
     applies its current keyframe: the held slide is the one that paints. */
  function currentIdx(stack){
    var held = stack.querySelector('.drex-q.on');
    if (held && stack.classList.contains('drex-hold')) return held.getAttribute('data-i');
    var qs = stack.querySelectorAll('.drex-q'), best = null, bo = -1;
    for (var i = 0; i < qs.length; i++){
      var cs = getComputedStyle(qs[i]);
      if (cs.visibility === 'hidden') continue;
      var o = parseFloat(cs.opacity) || 0;
      if (o > bo){ bo = o; best = qs[i]; }
    }
    if (best && bo > 0.35) return best.getAttribute('data-i');
    var on = stack.querySelector('.drex-q.on');
    if (on) return on.getAttribute('data-i');
    return best ? best.getAttribute('data-i') : '0';
  }
  function ensure(){
    var stack = document.querySelector('.drex-qstack');
    if (!stack) return;
    var idx = currentIdx(stack);
    var av = stack.querySelector('.dn-av');
    if (!av){ av = document.createElement('i'); av.className = 'dn-av'; av.setAttribute('aria-hidden','true'); stack.appendChild(av); }
    if (av.dataset.i !== idx){
      var flag = document.querySelector('.drex-cell[data-i="' + idx + '"] .drex-flag');
      if (flag){ av.innerHTML = flag.innerHTML; av.dataset.i = idx; }
    }
    var pb = stack.querySelector('.dn-pb');
    if (!pb){
      pb = document.createElement('button');
      pb.type = 'button'; pb.className = 'dn-pb'; pb.setAttribute('aria-label','play or stop this voice');
      pb.addEventListener('click', function(){
        var playing = document.querySelector('.drex-cell.playing');
        var cell = playing || document.querySelector('.drex-cell[data-i="' + currentIdx(stack) + '"]');
        if (cell) cell.click();
      });
      stack.appendChild(pb);
    }
    pb.classList.toggle('on', !!document.querySelector('.drex-cell.playing'));
  }
  ensure();
  new MutationObserver(ensure).observe(document.body, {childList:true, subtree:true});
  setInterval(ensure, 300);
})();

var s=document.querySelector(".drex-stats");if(s)s.scrollIntoView({block:"center"});return "ok";})()
;
/* ==== voice-fix-ae47766a.js ==== */
/* drex voice playback fix — one shared element, Web Audio route, no first-tap stall.
   Scope: exactly the seven story files. Nothing else on the page is intercepted.
   Everything else on the page keeps the native Audio behaviour. */
(function () {
  if (window.__drexVoiceFix) return;
  window.__drexVoiceFix = 1;

  var NATIVE = window.Audio;
  var SHARED = null, AC = null, GAIN = null, ROUTED = false;
  var WARMED = false;

  /* exactly these seven files, nothing else on the page is touched */
  var VOICES = [
    '/assets/stories/morocco.mp3',
    '/assets/stories/belgium.mp3',
    '/assets/stories/saudi.mp3',
    '/assets/patient-experiences/recording-1.mp3',
    '/assets/patient-experiences/recording-2.mp3',
    '/assets/patient-experiences/recording-3.mp3',
    '/assets/patient-experiences/recording-4.mp3'
  ];

  function norm(u) {
    var s = String(u || '');
    try { s = new URL(s, location.href).pathname; } catch (e) { s = s.split('?')[0].split('#')[0]; }
    return s;
  }
  function isVoice(u) {
    var p = norm(u);
    for (var i = 0; i < VOICES.length; i++) if (VOICES[i] === p) return true;
    return false;
  }

  function shared() {
    if (SHARED) return SHARED;
    SHARED = new NATIVE();
    SHARED.preload = 'auto';
    SHARED.setAttribute('playsinline', '');
    SHARED.setAttribute('webkit-playsinline', '');
    return SHARED;
  }

  function route() {
    if (ROUTED) return true;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return false;
      AC = new C();
      var src = AC.createMediaElementSource(shared());
      GAIN = AC.createGain();
      GAIN.gain.value = 1;
      src.connect(GAIN);
      GAIN.connect(AC.destination);
      ROUTED = true;
      window.__drexAC = AC; window.__drexGain = GAIN;
      return true;
    } catch (e) {
      ROUTED = false;
      return false;
    }
  }

  window.Audio = function (src) {
    if (!isVoice(src)) return new NATIVE(src);
    var a = shared();
    var abs = String(src);
    if (a.getAttribute('src') !== abs) { a.setAttribute('src', abs); }
    return a;
  };

  var nativePlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (this === SHARED) {
      try {
        route();
        if (AC && AC.state === 'suspended') AC.resume();
      } catch (e) {}
    }
    return nativePlay.apply(this, arguments);
  };



  /* Guarantee: a deliberate tap the page marks as playing must actually play,
     even when the page's own handler skips it (the first tap does exactly that today). */
  var cur = -1;
  document.addEventListener('click', function (e) {
    var t = e.target;
    var cell = t && t.closest ? t.closest('.drex-cell') : null;
    if (!cell) return;
    var idx = +cell.dataset.i;
    setTimeout(function () {
      try {
        var a = shared();
        if (idx === cur && !cell.classList.contains('playing')) { cur = -1; return; }  /* tap again = stop */
        var url = VOICES[idx];
        if (!url) return;
        var chosen = norm(a.getAttribute('src') || '');
        /* Fail safe: only ever play the file the page itself chose, and only when it is
           the file this table expects. Anything else = stay silent, never guess. */
        if (chosen !== norm(url)) { window.__drexVoiceMismatch = (window.__drexVoiceMismatch || 0) + 1; return; }
        cur = idx;
        route();
        if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (err) {} }
        if (a.paused) {
          var p = a.play();
          if (p && p.catch) p.catch(function () {});
        }
      } catch (err) {}
    }, 0);
  }, true);

  /* warm metadata for the seven voices */


  function warm() {
    if (WARMED || !document.querySelector('.drex-cell')) return;
    WARMED = true;
    var k = 0;
    (function step() {
      if (k >= VOICES.length) return;
      var u = VOICES[k++];
      var first = (k === 1);
      try {
        var a = new NATIVE();
        /* the first voice gets its audio, not just its header: one file, so the first
           deliberate tap has nothing left to fetch. the other six stay metadata-only. */
        a.preload = first ? 'auto' : 'metadata';
        a.src = u;
        a.load();
        a.addEventListener(first ? 'canplaythrough' : 'loadedmetadata', function () {
          try { a.removeAttribute('src'); a.load(); } catch (e) {}
        });
      } catch (e) {}
      setTimeout(step, 420);
    })();
  }

  function ready() {
    if (warm()) return;
    var sec = document.querySelector('.drex-stats');
    if (sec && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        for (var i = 0; i < es.length; i++) {
          if (es[i].isIntersecting) { warm(); io.disconnect(); }
        }
      }, { rootMargin: '400px' });
      io.observe(sec);
    }
    setTimeout(warm, 3500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ready);
  } else { ready(); }
})();

;
/* ==== assets/clinic-fixes-20261215.js ==== */
/* clinic-fixes-20261215.js
   Development-report batch 1: contact block in the footer (item 3), floating
   elements that stop covering content (item 9). Additive: it renders into the
   existing footer and never touches the app's own state. */
(function () {
  if (window.__clinicFixes) return;
  window.__clinicFixes = 1;

  // Deployment settings. Change them here only; nothing is hardcoded in the app.
  window.DRE_INTAKE_URL = window.DRE_INTAKE_URL || 'https://clinic-intake.drahmedelnaggar90.workers.dev/intake';
  window.DRE_CLINIC_EMAIL = window.DRE_CLINIC_EMAIL || 'nagaraesthetic@gmail.com'; // confirmed by the doctor 15 Dec 2026

  var CONTACT = {
    phone: '+201210304060',
    phoneDisplay: '0121 030 4060',
    whatsapp: '201210304060',
    email: (window.DRE_CLINIC_EMAIL || '').trim(),
    branches: [
      { ar: 'مصر الجديدة', en: 'Heliopolis', aAr: '٨٣ شارع الميرغني', aEn: '83 El-Merghany St', map: 'https://maps.app.goo.gl/6reVpWCjq7KdHFNa8' },
      { ar: 'التجمع الخامس', en: 'Fifth Settlement', aAr: 'شمال التسعين، جوار مسجد حسن الشربتلي، مركز UMC، الدور الثاني، عيادة ٢٢٦', aEn: 'North 90th St, next to Hassan El-Sharbatly mosque, UMC center, 2nd floor, clinic 226', map: 'https://maps.app.goo.gl/TCCpTL85uMBjSYqu9' },
      { ar: 'عيادة المتحف المصري الجديد', en: 'Grand Egyptian Museum clinic', aAr: 'شارع المنصورية، جوار Superior Pyramids Inn، الهرم', aEn: 'El-Mansoureya St, next to Superior Pyramids Inn, Haram', map: '' }
    ]
  };

  var T = {
    ar: {
      title: 'تواصل مع العيادة',
      call: 'اتصال مباشر', callSub: 'خط الحجز والتنسيق',
      wa: 'واتساب', waSub: 'رسالة مكتوبة',
      mail: 'بريد العيادة', mailSub: 'للتأكيد المكتوب والتقارير',
      hours: 'المواعيد بالحجز المسبق، والمواعيد بتتحدد معاك.',
      branches: 'الفروع الثلاثة',
      map: 'الخريطة ↗',
      book: 'احجز استشارة',
      bookSub: 'اختر الوقت اللي يناسبك'
    },
    en: {
      title: 'Contact the clinic',
      call: 'Call the clinic', callSub: 'Booking and coordination line',
      wa: 'WhatsApp', waSub: 'Written message',
      mail: 'Clinic email', mailSub: 'Written confirmation and reports',
      hours: 'By prior booking: your appointment time is arranged with you directly.',
      branches: 'The three clinics',
      map: 'Map ↗',
      book: 'Book a consultation',
      bookSub: 'Pick a time that suits you'
    }
  };

  function lang() {
    return (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
  }

  var ICON = {
    phone: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.6 10.8c1.1 2.2 2.9 4 5.1 5.1l1.7-1.7c.2-.2.5-.3.8-.2 1 .3 2 .5 3.1.5.4 0 .7.3.7.7V18c0 .4-.3.7-.7.7C9.6 18.7 5.3 14.4 5.3 8.4c0-.4.3-.7.7-.7h2.8c.4 0 .7.3.7.7 0 1.1.2 2.1.5 3.1.1.3 0 .6-.2.8l-1.7 1.7z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 00-8.6 15L2 22l5.1-1.3A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1112 20zm4.5-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1-1.2-.5-2.2-1.5-2.7-2.7-.1-.2-.1-.4.1-.5l.9-.7c.2-.1.2-.3.1-.5l-.8-1.6c-.1-.2-.3-.3-.5-.3h-.5c-.2 0-.5.1-.7.4-.7.8-.7 1.9 0 3 .9 1.6 2.2 2.9 3.8 3.8 1.1.7 2.2.7 3 0 .3-.2.4-.5.4-.7v-.5c0-.2-.1-.4-.3-.5z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 2h1.5v2h5V2H16v2h2.5A1.5 1.5 0 0120 5.5v13A1.5 1.5 0 0118.5 20h-13A1.5 1.5 0 014 18.5v-13A1.5 1.5 0 015.5 4H8V2zm10.5 7h-13v9.5h13V9zM9 11h2v2H9v-2zm4 0h2v2h-2v-2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zm1.4 2L12 11.6 18.6 7H5.4zM19 9.2l-6.4 4.5a1 1 0 01-1.2 0L5 9.2V17h14V9.2z"/></svg>'
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
  }

  // Batch 2, item 1: a service page carries its procedure into the consultation,
  // so the patient never lands on an unselected card. Keys are the SPA routes.
  var PROC = {
    '/face': { id: 'facelift', ar: 'شد الوجه والرقبة', en: 'Face and neck lift' },
    '/body': { id: 'vaser', ar: 'نحت القوام بالفيزر', en: '4D VASER body contouring' },
    '/rhino': { id: 'rhino', ar: 'تجميل الأنف', en: 'Rhinoplasty' },
    '/facelift': { id: 'facelift', ar: 'شد الوجه والرقبة', en: 'Face and neck lift' }
  };

  function procOf() {
    return PROC[route()] || null;
  }

  function waText(en) {
    var p = procOf();
    if (!p) return en ? 'Hello, I would like to book a consultation with Dr. Ahmed Elnagar.' : 'مرحبًا، أوّد حجز استشارة مع د. أحمد النجار.';
    return en ? p.en + ' — I would like a consultation with Dr. Ahmed Elnagar.' : p.ar + ' — أطلب استشارة مع د. أحمد النجار.';
  }

  function waHref(en) {
    return 'https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(waText(en));
  }

  function BOOK_HREF() {
    var p = procOf();
    return p ? '/#/consultation?proc=' + p.id : '/#/consultation';
  }

  // The header already carries a request button; make its promise the same booking promise as everywhere else.
  function bookCta() {
    var l = lang();
    var label = l === 'ar' ? 'احجز استشارة ↗' : 'Book a consultation ↗';
    document.querySelectorAll('.dre-brandcta').forEach(function (a) {
      if (a.textContent.trim() !== label) a.textContent = label;
      if (a.getAttribute('href') !== BOOK_HREF()) a.setAttribute('href', BOOK_HREF());
    });
  }

  // A page that already lists the clinics does not need them twice in the footer.
  function pageListsBranches() {
    // Routes that ship their own clinics section (home, consultation): the footer must not repeat it.
    var path = (location.pathname + location.hash).replace(/^\/en(?=\/|#|$)/, '').replace(/\/$/, '');
    if (/(^|\/)consultation(\/|$)/.test(path) || path === '' || path === '/' || path === '#/') return true;
    var inFoot = document.querySelector('[data-cfx="foot"]');
    var cards = [].slice.call(document.querySelectorAll('.dre-branch')).filter(function (el) {
      return !inFoot || !inFoot.contains(el);
    });
    if (cards.length) return true;
    if (document.querySelector('.dre7-branches')) return true;
    var heads = [].slice.call(document.querySelectorAll('h1,h2,h3,.dre-h3,.dre-field-lbl,.cfx-foot-title'));
    return heads.some(function (el) {
      if (inFoot && inFoot.contains(el)) return false;
      return /فروع العيادة|الفروع الثلاثة|Cairo Clinic Branches|Clinic Branches/i.test(el.textContent || '');
    });
  }

  function build() {
    var l = lang();
    var t = T[l];
    var wrap = document.createElement('div');
    wrap.className = 'cfx-foot';
    wrap.setAttribute('data-cfx', 'foot');
    var branches = CONTACT.branches.map(function (b) {
      var inner = '<b>' + esc(l === 'ar' ? b.ar : b.en) + '</b>' +
        '<span>' + esc(l === 'ar' ? b.aAr : b.aEn) + (b.map ? ' · ' + t.map : '') + '</span>';
      return b.map ? '<a class="cfx-foot-branch" href="' + b.map + '" target="_blank" rel="noreferrer">' + inner + '</a>'
                   : '<div class="cfx-foot-branch">' + inner + '</div>';
    }).join('');
    wrap.innerHTML =
      '<div><p class="cfx-foot-title">' + t.title + '</p>' +
      '<a class="cfx-book" href="' + BOOK_HREF() + '" data-cfx="book">' + ICON.cal +
        '<span><b>' + t.book + '</b><small>' + t.bookSub + '</small></span></a>' +
      '<div class="cfx-foot-quick">' +
        '<a href="tel:' + CONTACT.phone + '">' + ICON.phone + '<span><b dir="ltr">' + CONTACT.phoneDisplay + '</b><small>' + t.callSub + '</small></span></a>' +
        '<a href="https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(waText(l === 'en')) + '" target="_blank" rel="noreferrer">' + ICON.wa + '<span><b>' + t.wa + '</b><small>' + t.waSub + '</small></span></a>' +
        (CONTACT.email ? '<a href="mailto:' + CONTACT.email + '">' + ICON.mail + '<span><b dir="ltr">' + CONTACT.email + '</b><small>' + t.mailSub + '</small></span></a>' : '') +
      '</div>' +
      '<p class="cfx-foot-hours">' + t.hours + '</p></div>';
    return wrap;
  }

  function mount() {
    var foot = document.querySelector('.dre6-foot');
    if (!foot) return;
    var existing = foot.querySelector('[data-cfx="foot"]');
    var fresh = build();
    if (existing) {
      if (existing.getAttribute('data-lang') === lang()) return;
      existing.replaceWith(fresh);
    } else {
      var meta = foot.querySelector('.dre6-foot-meta');
      if (meta) foot.insertBefore(fresh, meta); else foot.appendChild(fresh);
    }
    fresh.setAttribute('data-lang', lang());
  }

  // Typing guard: the floating bubble steps aside while a field is focused.
  document.addEventListener('focusin', function (e) {
    var el = e.target;
    if (el && el.closest && el.closest('input, textarea, select, [contenteditable="true"]')) {
      document.documentElement.classList.add('dre-typing');
    }
  }, true);
  document.addEventListener('focusout', function () {
    document.documentElement.classList.remove('dre-typing');
  }, true);


  function navLink() {
    var l = lang();
    var label = l === 'ar' ? 'رسالة 2027 ↗' : '2027 message ↗';
    document.querySelectorAll('nav.file-nav').forEach(function (nav) {
      var old = nav.querySelector('[data-cfx="card"]');
      if (old) { if (old.textContent !== label) old.textContent = label; return; }
      var a = document.createElement('a');
      a.href = '/card/';
      a.setAttribute('data-cfx', 'card');
      a.className = 'cfx-nav-2027';
      a.textContent = label;
      nav.appendChild(a);
    });
  }


  // Any phone number written as plain text becomes tappable (report item 3: no dead number).
  var PHONE_RE = /(\+20\s?121\s?030\s?4060|0121\s?030\s?4060|01210304060)/;
  function linkNumbers() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || p.closest('a,script,style,textarea,select,option,.cfx-num,[data-cfx]')) return NodeFilter.FILTER_REJECT;
        return PHONE_RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var parts = n.nodeValue.split(PHONE_RE);
      if (parts.length < 2) return;
      var frag = document.createDocumentFragment();
      parts.forEach(function (part, i) {
        if (i % 2 === 1) {
          var a = document.createElement('a');
          a.href = 'tel:' + CONTACT.phone;
          a.className = 'cfx-tel';
          a.textContent = part;
          frag.appendChild(a);
        } else if (part) frag.appendChild(document.createTextNode(part));
      });
      n.parentNode.replaceChild(frag, n);
    });
  }

  function cardLink() {
    var path = location.pathname.replace(/\/en(?=\/|$)/, '');
    if (path.indexOf('/symbols') !== 0) return;
    if (document.querySelector('[data-cfx="symbols-card"]')) return;
    var l = lang();
    var a = document.createElement('a');
    a.href = l === 'ar' ? '/card/' : '/en/card/';
    a.className = 'cfx-card-link';
    a.setAttribute('data-cfx', 'symbols-card');
    a.textContent = l === 'ar' ? 'رسالة 2027 ↗' : '2027 message ↗';
    (document.querySelector('main') || document.body).appendChild(a);
  }


  // The Arabic build converts digits to Arabic-Indic everywhere; a phone number must stay Latin.
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function latinDigits() {
    var any = false;
    document.querySelectorAll('.cfx-num').forEach(function (el) {
      var t = el.textContent;
      var out = '';
      for (var i = 0; i < t.length; i++) {
        var k = AR_DIGITS.indexOf(t[i]);
        out += k > -1 ? String(k) : t[i];
      }
      if (out !== t) { el.textContent = out; any = true; }
    });
    return any;
  }




  // Latin runs inside Arabic sentences must not be reordered by bidi (e.g. "4D،" / "1500nm").
  var MIX_SEL = 'h1,h2,h3,h4,p,.dre-h3,.dre-opt-title,.dre-opt-desc,.dre-kv-v,.dre-pass-ref,.dre-tooltag,.dre-badge,figcaption,summary';
  function isolateLatin() {
    document.querySelectorAll(MIX_SEL).forEach(function (el) {
      if (el.querySelector('bdi[data-cfx]')) return;
      var txt = el.textContent || '';
      if (!/[A-Za-z]{2}/.test(txt) || !/[\u0600-\u06FF]/.test(txt)) return;
      var html = el.innerHTML;
      if (/<[a-z]/i.test(html)) return; // only plain-text headings
      var out = txt.replace(/([A-Za-z][A-Za-z0-9+.\-]*(?:\s+[A-Za-z0-9+.\-]+)*)/g, '<bdi dir="ltr" data-cfx="1">$1</bdi>');
      if (out !== txt) el.innerHTML = out;
    });
  }

/* 2026-12-20: only animate what is on screen.
  /* Marquee, shimmer, glow and pulse animations keep the compositor busy on every frame even
     when their section is far off screen, which is what makes the page feel sticky on a phone.
     One observer pauses them off screen and resumes them on the way back. */
  (function quietOffscreen() {
    if (!('IntersectionObserver' in window) || !document.body) return;
    var targets = [];
    function collect() {
      targets = [];
      var sel = '.dre5-mq-track,.dre-mo-shine,.dre-rail-track,.dre7-cases-grid,.drex-stats,.dre5-ba,.bm-stage,.dre7-endolift-media,.dre7-testimonial';
      document.querySelectorAll(sel).forEach(function (el) {
        if (el.dataset.cfxQuiet) return;
        el.dataset.cfxQuiet = '1';
        targets.push(el);
        io.observe(el);
      });
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var on = e.isIntersecting;
        e.target.style.animationPlayState = on ? '' : 'paused';
        Array.prototype.forEach.call(e.target.querySelectorAll('*'), function (k) {
          k.style.animationPlayState = on ? '' : 'paused';
        });
        Array.prototype.forEach.call(e.target.querySelectorAll('video'), function (v) {
          if (on) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else { try { v.pause(); } catch (x) {} }
        });
      });
    }, { rootMargin: '180px 0px' });
    collect();
    var t = 0;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(collect, 400); })
      .observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
  })();

  // Standalone pages (/card/, /symbols/, /samar/, /christmas/) have no site footer:
  // give them the same booking route instead of leaving a page with no way to book.
  /* 2026-12-20: this fallback belongs to pages that have no site footer. On the app routes it
     used to appear for the first second of every load, before the footer existed, and sat over
     the hero's own buttons. Route first, footer second. */
  var STANDALONE = ['/card', '/symbols', '/samar', '/christmas'];
  function isStandalone() {
    var p = (location.hash.slice(1) || location.pathname).replace(/^\/en(?=\/|$)/, '').replace(/\/+$/, '') || '/';
    for (var i = 0; i < STANDALONE.length; i++) {
      if (p === STANDALONE[i] || p.indexOf(STANDALONE[i] + '/') === 0) return true;
    }
    return false;
  }
  function standaloneCta() {
    var existing = document.querySelector('[data-cfx="fab-book"]');
    if (!isStandalone() || document.querySelector('[data-cfx="foot"]')) { if (existing) existing.remove(); return; }
    var l = lang();
    var label = l === 'ar' ? 'احجز استشارة' : 'Book a consultation';
    if (existing) { if (existing.textContent.indexOf(label) < 0) existing.innerHTML = ICON.cal + '<span>' + label + '</span>'; return; }
    var a = document.createElement('a');
    a.className = 'cfx-fab-book';
    a.setAttribute('data-cfx', 'fab-book');
    a.href = BOOK_HREF();
    a.innerHTML = ICON.cal + '<span>' + label + '</span>';
    document.body.appendChild(a);
  }

  // Item 8: the Arabic build prints some section eyebrows and pass labels in English.
  var AR_EYEBROW = {
    '01 · ASSESSMENT': '٠١ · التقييم',
    '01 · WHERE TO BEGIN': '٠١ · من أين تبدأ',
    '02 · FACE & NECK': '٠٢ · الوجه والرقبة',
    '02 · THE SURGEON': '٠٢ · الطبيب',
    '03 · BODY': '٠٣ · القوام',
    '03 · FROM THE CLINIC ARCHIVE': '٠٣ · من أرشيف العيادة',
    '04 · BEFORE YOU ASK': '٠٤ · قبل ما تسأل',
    '04 · RHINOPLASTY': '٠٤ · الأنف',
    '05 · CAIRO CLINICS': '٠٥ · عيادات القاهرة',
    '05 · CAIRO JOURNEY': '٠٥ · رحلة القاهرة',
    '06 · RECOVERY': '٠٦ · التعافي',
    'PRIVATE CONSULTATION': 'استشارة خاصة عن بُعد',
    'PRIVATE VIDEO CONSULTATION PASS': 'بطاقة استشارة فيديو خاصة',
    'PRIVATE VIRTUAL CONSULTATION': 'استشارة افتراضية خاصة',
    'THE PATIENT LIBRARY': 'مكتبة المريض',
    'PATIENT KNOWLEDGE LIBRARY': 'مكتبة المعرفة للمرضى',
    'ADVANCED FACELIFT': 'شد الوجه المتقدم',
    'EXPLORE THE PORTAL': 'استكشف البوابة',
    'NEW AT THE CLINIC': 'جديد في العيادة',
    'NEW TECHNIQUE': 'تقنية جديدة',
    'YOUR NEXT STEP': 'خطوتك التالية',
    'ANOTHER CASE FROM THE CLINIC': 'حالة أخرى من العيادة',
    'CASE VIDEO': 'فيديو الحالة'
  };

  function arabicEyebrows() {
    if (lang() !== 'ar') return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var t = (n.nodeValue || '').trim();
        if (!t || !AR_EYEBROW.hasOwnProperty(t)) return NodeFilter.FILTER_REJECT;
        var p = n.parentElement;
        if (!p || p.closest('script,style,noscript,[data-cfx="foot"]')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var hits = [];
    while (walker.nextNode()) hits.push(walker.currentNode);
    hits.forEach(function (n) { n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), AR_EYEBROW[n.nodeValue.trim()]); });
  }

  // Item 10: internal links should be real URLs, not "/#/route" (crawlable, shareable, openable in a new tab).
  var REAL_ROUTES = { consultation:1, face:1, rhino:1, travel:1, recovery:1, library:1, body:1, assessment:1, facelift:1, compass:1, symbols:1, card:1, christmas:1, samar:1 };

  function realLinks() {
    var en = lang() === 'en';
    document.querySelectorAll('a[href^="/#/"]').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var m = href.match(/^\/#\/([a-z0-9_-]+)([^#]*)$/);
      if (!m || !REAL_ROUTES[m[1]]) return;
      a.setAttribute('href', (en ? '/en/' : '/') + m[1] + '/' + m[2]);
    });
    document.querySelectorAll('a[href="/#/"]').forEach(function (a) {
      a.setAttribute('href', en ? '/en/' : '/');
    });
  }

  // Item 10: breadcrumbs on topic pages, and a way from the library to all its topics.
  function crumbs() {
    var path = location.pathname.replace(/^\/en(?=\/|$)/, '');
    var m = path.match(/^\/library\/topics\/([a-z0-9_-]+)\/?$/);
    if (!m) return;
    if (document.querySelector('[data-cfx="crumbs"]')) return;
    var en = lang() === 'en';
    var nav = document.createElement('nav');
    nav.className = 'cfx-crumbs';
    nav.setAttribute('data-cfx', 'crumbs');
    var h1 = document.querySelector('h1');
    var here = h1 ? h1.textContent.trim().slice(0, 70) : '';
    nav.innerHTML = '<a href="' + (en ? '/en/' : '/') + '">' + (en ? 'Home' : 'الرئيسية') + '</a>' +
      '<span aria-hidden="true">›</span><a href="' + (en ? '/en/library/' : '/library/') + '">' + (en ? 'Medical library' : 'المكتبة الطبية') + '</a>' +
      '<span aria-hidden="true">›</span><span class="here">' + here + '</span>';
    var head = document.querySelector('.dre-masthead');
    if (head && head.parentElement) head.parentElement.insertBefore(nav, head.nextSibling);
    else {
      var main = document.querySelector('main') || document.getElementById('root') || document.body;
      main.insertBefore(nav, main.firstChild);
    }
  }

  function route() {
    return (location.pathname + (location.hash || '')).replace(/#/g, '').replace(/\/+/g, '/').replace(/^\/en(?=\/|$)/, '').replace(/\/$/, '') || '/';
  }

  function libraryAllTopics() {
    var path = route();
    if (path !== '/library') return;
    var existing = document.querySelector('[data-cfx="all-topics"]');
    if (existing) {
      var f0 = document.querySelector('.dre6-foot');
      if (f0 && f0.parentElement && existing.nextElementSibling !== f0) f0.parentElement.insertBefore(existing, f0);
      return;
    }
    var en = lang() === 'en';
    var a = document.createElement('a');
    a.className = 'cfx-all-topics';
    a.setAttribute('data-cfx', 'all-topics');
    a.href = en ? '/en/library/topics/' : '/library/topics/';
    a.innerHTML = '<b>' + (en ? 'All library topics' : 'كل مواضيع المكتبة') + '</b><small>' +
      (en ? 'Every procedure in one index' : 'كل إجراء في فهرس واحد') + ' ↗</small>';
    var foot = document.querySelector('.dre6-foot');
    if (foot && foot.parentElement) foot.parentElement.insertBefore(a, foot);
    else {
      var main = document.querySelector('main') || document.getElementById('root') || document.body;
      main.appendChild(a);
    }
  }

  // Item 13: every service section ends with a booking block, not just a WhatsApp link.
  var SERVICE_ROUTES = { '/body': 1, '/face': 1, '/rhino': 1, '/facelift': 1, '/assessment': 1 };

  function serviceBooking() {
    if (!SERVICE_ROUTES[route()]) return;
    var existing = document.querySelector('[data-cfx="svc-book"]');
    var footNow = document.querySelector('.dre6-foot');
    if (existing) {
      // Keep it directly above the footer even when the page renders the footer after us.
      if (footNow && footNow.parentElement && existing.nextElementSibling !== footNow) footNow.parentElement.insertBefore(existing, footNow);
      return;
    }
    var en = lang() === 'en';
    var wrap = document.createElement('section');
    wrap.className = 'cfx-svc-book';
    wrap.setAttribute('data-cfx', 'svc-book');
    var wa = waHref(en);
    wrap.innerHTML =
      '<p class="cfx-svc-k">' + (en ? 'Next step' : 'الخطوة التالية') + '</p>' +
      '<h2>' + (en ? 'Book your consultation' : 'احجز استشارتك') + '</h2>' +
      '<p class="cfx-svc-s">' + (en ? 'By prior booking: your appointment time is arranged with you directly.' : 'المواعيد بالحجز المسبق، والمواعيد بتتحدد معاك.') + '</p>' +
      '<div class="cfx-svc-actions">' +
        '<a class="cfx-svc-primary" href="' + BOOK_HREF() + '">' + (en ? 'Book a consultation' : 'احجز استشارة') + '</a>' +
        '<a class="cfx-svc-wa" href="' + wa + '" target="_blank" rel="noreferrer">' + (en ? 'WhatsApp' : 'واتساب') + '</a>' +
        '<a class="cfx-svc-tel" href="tel:' + CONTACT.phone + '"><b dir="ltr">' + CONTACT.phoneDisplay + '</b></a>' +
      '</div>';
    var foot = document.querySelector('.dre6-foot');
    if (foot && foot.parentElement) foot.parentElement.insertBefore(wrap, foot);
    else (document.querySelector('main') || document.body).appendChild(wrap);
  }

  // Item 14 (approved wording): no numbers on the site, a reassurance note instead.
  var PRICE_COPY = {
    ar: {
      h: 'التكلفة بتوصلك مكتوبة ومفصّلة',
      l: ['الاستشارة بتحدد اللي محتاجين نعمله، وبعدها التكلفة بتبقى واضحة.',
          'بتعرفها كاملة ومكتوبة قبل أي إجراء.',
          'وكل بند فيها واضح، تعرف إنت بتدفع في إيه.']
    },
    en: {
      h: 'Your cost arrives in writing, itemised',
      l: ['The consultation sets out what needs to be done, and the cost follows from it.',
          'You receive it in full, in writing, before any procedure.',
          'Every item is clear, so you know exactly what you are paying for.']
    }
  };

  // Keep a paragraph from ending on a single orphaned word: glue the last two words.
  function fixOrphan(p) {
    if (!p || !p.firstChild) return;
    for (var pass = 0; pass < 2; pass++) {
      var text = p.textContent;
      var words = text.trim().split(' ');
      if (words.length < 3) return;
      var rg = document.createRange();
      rg.selectNodeContents(p);
      var rects = rg.getClientRects();
      if (!rects.length) return;
      var lastLine = rects[rects.length - 1].width;
      var lastWord = words[words.length - 1];
      var probe = document.createRange();
      var node = p.firstChild;
      var idx = node.nodeValue.lastIndexOf(lastWord);
      if (idx < 0) return;
      probe.setStart(node, idx);
      probe.setEnd(node, idx + lastWord.length);
      var wWord = probe.getBoundingClientRect().width;
      if (!wWord) return;
      if (lastLine > wWord * 1.12) return; // last line already holds more than one word
      var cut = text.lastIndexOf(' ');
      if (cut < 0) return;
      p.textContent = text.slice(0, cut) + '\u00A0' + text.slice(cut + 1);
    }
  }

  function pricingNote() {
    var path = route();
    var onService = !!SERVICE_ROUTES[path];
    var onConsult = path === '/consultation';
    if (!onService && !onConsult) return;
    var en = lang() === 'en';
    var copy = en ? PRICE_COPY.en : PRICE_COPY.ar;
    var svc = document.querySelector('[data-cfx="svc-book"]');
    var foot = document.querySelector('.dre6-foot');
    var note = document.querySelector('[data-cfx="price-note"]');
    if (!note) {
      note = document.createElement('section');
      note.className = 'cfx-price-note';
      note.setAttribute('data-cfx', 'price-note');
      note.innerHTML = '<h2></h2><div class="cfx-price-rule"></div><p></p><p></p><p></p>';
    }
    var h = note.querySelector('h2');
    if (h.textContent !== copy.h) h.textContent = copy.h;
    var ps = note.querySelectorAll('p');
    for (var i = 0; i < 3; i++) {
      var want = copy.l[i].replace(/\u00A0/g, ' ');
      if (ps[i].textContent.replace(/\u00A0/g, ' ') !== want) ps[i].textContent = copy.l[i];
    }
    if (!ps[2].className) ps[2].className = 'cfx-price-promise';
    for (var j = 0; j < 3; j++) fixOrphan(ps[j]);
    if (onService) {
      var before = svc || foot;
      if (before && before.parentElement) {
        if (note.nextElementSibling !== before) before.parentElement.insertBefore(note, before);
      } else if (!note.parentElement) {
        (document.querySelector('main') || document.body).appendChild(note);
      }
      return;
    }
    // Consultation page: under the FAQ, not above the booking pass.
    var faqs = document.querySelectorAll('details.dre-faq');
    if (!faqs.length) return;
    var last = faqs[faqs.length - 1];
    var sec = last.closest('section') || last.parentElement;
    if (sec && sec.parentElement && sec.nextElementSibling !== note) sec.parentElement.insertBefore(note, sec.nextSibling);
  }

  // Item 5: the home page links to real topic pages instead of stopping at the library door.
  var HOME_TOPICS = [
    ['a-rhinoplasty', 'تجميل الأنف', 'Rhinoplasty'],
    ['a-blepharoplasty', 'شد الجفون', 'Eyelid surgery'],
    ['a-smas', 'شد الوجه والرقبة', 'Face and neck lift'],
    ['a-vaser4d', 'نحت القوام بالفيزر', '4D VASER contouring'],
    ['b-full_abdominoplasty', 'شد البطن الكلي', 'Full abdominoplasty'],
    ['b-mommy_makeover', 'باقة ما بعد الولادة', 'Mommy makeover'],
    ['a-botox', 'البوتوكس', 'Botox'],
    ['f-filler', 'الفيلر التشريحي', 'Anatomical filler'],
    ['a-otoplasty', 'تجميل الأذن', 'Ear reshaping'],
    ['b-gynecomastia', 'التثدي للرجال', 'Gynaecomastia']
  ];

  function homeTopics() {
    var path = route();
    if (path !== '/') return;
    var en = lang() === 'en';
    var foot = document.querySelector('.dre6-foot');
    var box = document.querySelector('[data-cfx="home-topics"]');
    if (!box) {
      box = document.createElement('section');
      box.className = 'cfx-home-topics';
      box.setAttribute('data-cfx', 'home-topics');
    }
    var h = en ? 'Start from the procedure' : 'ابدأ من الإجراء نفسه';
    var sub = en ? 'Every procedure has its own page: technique, candidates, recovery.' : 'كل إجراء له صفحة: التقنية، من يناسبه، والتعافي.';
    var items = HOME_TOPICS.map(function (x) {
      var href = (en ? '/en/library/topics/' : '/library/topics/') + x[0] + '/';
      return '<a class="cfx-home-topic" href="' + href + '">' + (en ? x[2] : x[1]) + '<span aria-hidden="true">↗</span></a>';
    }).join('');
    var allHref = en ? '/en/library/' : '/library/';
    var allTxt = en ? 'All topics' : 'كل المواضيع';
    var html = '<h2 class="cfx-home-topics-h">' + h + '</h2><div class="cfx-home-topics-rule"></div>' +
      '<p class="cfx-home-topics-sub">' + sub + '</p>' +
      '<div class="cfx-home-topics-grid">' + items + '</div>' +
      '<a class="cfx-home-topics-all" href="' + allHref + '">' + allTxt + ' <span aria-hidden="true">↗</span></a>';
    if (box.getAttribute('data-lang') !== (en ? 'en' : 'ar')) {
      box.innerHTML = html;
      box.setAttribute('data-lang', en ? 'en' : 'ar');
    }
    var anchor = document.querySelector('[data-cfx="svc-book"]') || foot;
    if (anchor && anchor.parentElement && box.nextElementSibling !== anchor) anchor.parentElement.insertBefore(box, anchor);
  }

  // Item 13 (polish): the existing before/after slider - alignment, RTL direction, one-finger drag.
  function fixCompare() {
    var rtl = (getComputedStyle(document.documentElement).direction === 'rtl');
    var nodes = document.querySelectorAll('.dre5-ba');
    for (var i = 0; i < nodes.length; i++) {
      (function (el) {
        if (el.getAttribute('data-cfx-cmp') === '1') return;
        el.setAttribute('data-cfx-cmp', '1');
        var top = el.querySelector('.dre5-ba-top');
        var line = el.querySelector('.dre5-ba-line');
        var base = el.querySelector('img.dre5-ba-img');
        var tagB = el.querySelector('.dre5-ba-tag-b');
        var tagA = el.querySelector('.dre5-ba-tag-a');
        if (!top || !line || !base) return;
        var applyAspect = function () {
          if (base.naturalWidth && base.naturalHeight) {
            el.style.aspectRatio = base.naturalWidth + ' / ' + base.naturalHeight;
          }
        };
        applyAspect();
        if (!base.complete) base.addEventListener('load', applyAspect, { once: true });
        top.style.left = rtl ? 'auto' : '0';
        top.style.right = rtl ? '0' : 'auto';
        if (tagB) { tagB.style.left = rtl ? 'auto' : '10px'; tagB.style.right = rtl ? '10px' : 'auto'; }
        if (tagA) { tagA.style.left = rtl ? '10px' : 'auto'; tagA.style.right = rtl ? 'auto' : '10px'; }
        var p = 50;
        var apply = function () {
          top.style.setProperty('--ba-p', p + '%');
          line.style.left = rtl ? 'auto' : p + '%';
          line.style.right = rtl ? p + '%' : 'auto';
          el.setAttribute('aria-valuenow', String(Math.round(p)));
        };
        apply();
        var move = function (clientX) {
          var r = el.getBoundingClientRect();
          if (!r.width) return;
          var raw = ((clientX - r.left) / r.width) * 100;
          p = Math.max(2, Math.min(98, rtl ? 100 - raw : raw));
          apply();
        };
        var dragging = false;
        el.addEventListener('pointerdown', function (e) {
          e.stopPropagation();
          dragging = true;
          try { el.setPointerCapture(e.pointerId); } catch (err) {}
          move(e.clientX);
        }, true);
        el.addEventListener('pointermove', function (e) {
          if (!dragging) return;
          e.stopPropagation();
          move(e.clientX);
        }, true);
        el.addEventListener('pointerup', function (e) { dragging = false; e.stopPropagation(); }, true);
        el.addEventListener('pointercancel', function () { dragging = false; }, true);
        /* 2026-12-20: only claim the gesture when it is mostly horizontal, so a
           vertical swipe that starts on the slider still scrolls the page. */
        var t0x = 0, t0y = 0, axis = '';
        el.addEventListener('touchstart', function (e) {
          if (!e.touches || !e.touches[0]) return;
          t0x = e.touches[0].clientX; t0y = e.touches[0].clientY; axis = '';
        }, { passive: true });
        el.addEventListener('touchmove', function (e) {
          if (!e.touches || !e.touches[0]) return;
          var dx = Math.abs(e.touches[0].clientX - t0x), dy = Math.abs(e.touches[0].clientY - t0y);
          if (!axis) { if (dx < 5 && dy < 5) return; axis = dx >= dy ? 'x' : 'y'; }
          if (axis === 'y') return;
          e.preventDefault();
          move(e.touches[0].clientX);
        }, { passive: false });
        el.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          e.stopPropagation();
          var step = (e.key === 'ArrowRight' ? 4 : -4) * (rtl ? -1 : 1);
          p = Math.max(2, Math.min(98, p + step));
          apply();
        }, true);
      })(nodes[i]);
    }
  }

  // Batch 2, item 1: on a service page every WhatsApp entry point opens with the
  // procedure name instead of the generic "I would like to book".
  function procWa() {
    if (!procOf()) return;
    var en = lang() === 'en';
    var txt = waText(en);
    document.querySelectorAll('a[href*="wa.me/"]').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var next = href.split('?')[0] + '?text=' + encodeURIComponent(txt);
      if (a.getAttribute('href') !== next) a.setAttribute('href', next);
    });
  }

  // Batch 2, item 2: the saved consultation draft, so a patient can pick it up again.
  function arDigits(n) {
    return String(n).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; });
  }

  function draftPct() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem('dre-consult-v1') || 'null'); } catch (e) { return 0; }
    if (!d || typeof d !== 'object') return 0;
    if (typeof d.ready === 'number' && isFinite(d.ready)) return Math.max(0, Math.min(100, Math.round(d.ready)));
    var nm = String(d.name || '').trim(), ct = String(d.city || '').trim(), nt = String(d.notes || '').trim();
    var ph = String(d.phone || '').replace(/\D/g, '').replace(/^0+/, '');
    var procs = Array.isArray(d.procs) ? d.procs : [];
    var qs = Array.isArray(d.qs) ? d.qs : [];
    return Math.min(100, (d.flex ? 20 : 0) + (nm.length >= 2 ? 20 : 0) + (ph.length >= 8 ? 20 : 0) +
      (ct.length >= 2 ? 10 : 0) + (procs.length ? 15 : 0) + (qs.length || nt.length > 4 ? 15 : 0));
  }

  function placeResume(bar, onHome) {
    if (onHome) {
      var head = document.querySelector('.dre-masthead');
      var host = (head && head.parentElement) || document.querySelector('main') || document.getElementById('root') || document.body;
      var anchor = head ? head.nextElementSibling : host.firstChild;
      if (bar.parentElement !== host) { if (anchor) host.insertBefore(bar, anchor); else host.appendChild(bar); return; }
      if (anchor && bar.nextElementSibling !== anchor) host.insertBefore(bar, anchor);
      return;
    }
    var consult = document.querySelector('.dre-consultation');
    if (consult && consult.parentElement) {
      if (bar.nextElementSibling !== consult) consult.parentElement.insertBefore(bar, consult);
      return;
    }
    var main = document.querySelector('main') || document.getElementById('root') || document.body;
    if (bar.parentElement !== main) main.insertBefore(bar, main.firstChild);
  }

  var RESUME_TRIES = 0;

  function resumeBar() {
    if (RESUME_TRIES > 8) return;
    RESUME_TRIES++;
    var path = route();
    var onHome = path === '/';
    var onConsult = path === '/consultation';
    if (!onHome && !onConsult) return;
    var pct = draftPct();
    var bar = document.querySelector('[data-cfx="resume"]');
    if (pct <= 0 || pct >= 100) { if (bar) bar.remove(); return; }
    var en = lang() === 'en';
    var label = en ? 'Your file is ' + pct + '% complete — pick up where you left off'
                   : 'عندك ملف ناقص ' + arDigits(pct) + '٪ — كمّل من حيث وقفت';
    if (!bar) {
      bar = document.createElement('a');
      bar.className = 'cfx-resume';
      bar.setAttribute('data-cfx', 'resume');
    }
    bar.href = en ? '/en/consultation/' : '/consultation/';
    if (bar.getAttribute('data-lang') !== lang() || bar.getAttribute('data-pct') !== String(pct)) {
      bar.setAttribute('data-lang', lang());
      bar.setAttribute('data-pct', String(pct));
      bar.innerHTML = '<span class="cfx-resume-dot" aria-hidden="true"></span><span>' + label + '</span>' +
        '<span class="cfx-resume-go" aria-hidden="true">↗</span>';
    }
    placeResume(bar, onHome);
  }

  function start() {
    mount();
    navLink();
    linkNumbers();
    cardLink();
    bookCta();
    standaloneCta();
    realLinks();
    crumbs();
    libraryAllTopics();
    serviceBooking();
    pricingNote();
    procWa();
    resumeBar();
    setTimeout(resumeBar, 900);
    setTimeout(resumeBar, 2600);
    fixCompare();
    arabicEyebrows();
    latinDigits();
    isolateLatin();
    var root = document.getElementById('root') || document.body;
    var moQueued=false;
    new MutationObserver(function () { if(moQueued)return; moQueued=true; setTimeout(function(){ moQueued=false; mount(); navLink(); bookCta(); standaloneCta(); realLinks(); crumbs(); libraryAllTopics(); serviceBooking(); pricingNote(); procWa(); fixCompare(); arabicEyebrows(); linkNumbers(); latinDigits(); isolateLatin(); },250); }).observe(root, { childList: true, subtree: true });
    new MutationObserver(function () { mount(); navLink(); bookCta(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  /* 2026-12-20: the hero title must never depend on the motion layer. This belt removes any
     mo-src state, drops a motion clone and restores the authored colours, on every load,
     on bfcache restore and on every route change. */
  var AUTHORED_TITLE = null;
  try { AUTHORED_TITLE = sessionStorage.getItem('dreAuthoredTitle'); } catch (e) {}
  function cleanHeroTitle() {
    /* 2026-12-20: only the app's own cover. The permanent hero is the static shell, and the
       authored-title belt used to write one language's title into the other language's shell. */
    var hs = document.querySelectorAll('#root .dre7-cover h1.dre7-title');
    /* the app rebuilds the title on a back navigation and drops the <br> inside <em>, which
       turns three authored lines into two. The authored markup is remembered on first paint
       and put back whenever the line count changes. */
    for (var a = 0; a < hs.length; a++) {
      var hh = hs[a];
      var brs = hh.querySelectorAll('br').length;
      if (!AUTHORED_TITLE && brs >= 2) {
        AUTHORED_TITLE = hh.innerHTML;
        try { sessionStorage.setItem('dreAuthoredTitle', AUTHORED_TITLE); } catch (e) {}
      } else if (AUTHORED_TITLE && brs < 2) {
        hh.innerHTML = AUTHORED_TITLE;
      }
    }
    /* the cover photo is revealed by an animation that does not replay after a back
       navigation; without this the wall shows instead of his photo. */
    var cover = document.querySelector('#root .dre7-cover');
    if (cover) {
      var imgs = cover.querySelectorAll('img');
      for (var m = 0; m < imgs.length; m++) {
        var im = imgs[m];
        var ics = getComputedStyle(im);
        if (ics.visibility === 'hidden' || parseFloat(ics.opacity) < 0.9) {
          im.style.setProperty('visibility', 'visible', 'important');
          im.style.setProperty('opacity', '1', 'important');
        }
      }
    }
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      if (h.classList.contains('mo-src')) h.classList.remove('mo-src');
      var clones = h.querySelectorAll('.dre-mo-title');
      for (var j = 0; j < clones.length; j++) { if (clones[j].parentNode) clones[j].parentNode.removeChild(clones[j]); }
      h.style.setProperty('color', '#f7efe0', 'important');
      h.style.setProperty('-webkit-text-fill-color', 'currentColor', 'important');
      h.style.setProperty('opacity', '1', 'important');
      var kids = h.querySelectorAll('*');
      for (var k = 0; k < kids.length; k++) {
        kids[k].style.removeProperty('-webkit-text-fill-color');
        kids[k].style.removeProperty('color');
        kids[k].style.removeProperty('opacity');
      }
      var em = h.querySelector('em');
      if (em) em.style.setProperty('color', '#e9cd8f', 'important');
    }
  }
  /* 2026-12-20: a back navigation inside the app is not a new document, so the boot shell does
     not come back. If the app repaints the home with an incomplete hero, the page reloads once
     for that path so the visitor always lands on a complete page. */
  function heroOk() {
    var c = document.querySelector('#root .dre7-cover');
    if (!c) return false;
    var h = document.querySelector('#root .dre7-title');
    if (!h) return false;
    var cs = getComputedStyle(h);
    if (cs.color === 'rgba(0, 0, 0, 0)' || cs.color === 'transparent') return false;
    if (cs.webkitTextFillColor === 'rgba(0, 0, 0, 0)' || cs.webkitTextFillColor === 'transparent') return false;
    var im = c.querySelector('.dre7-cover-figure img') || c.querySelector('img');
    if (!im || !im.complete || !(im.naturalWidth > 0)) return false;
    return c.getBoundingClientRect().height >= 200;
  }
  function reloadOnceForHero() {
    var key = 'dreHeroFix:' + location.pathname;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch (e) { return; }
    location.reload();
  }
  function guardHome() {
    var p = location.pathname;
    if (!(p === '/' || p === '/en/' || p === '/en')) return;
    var deadline = Date.now() + 3000;
    (function check() {
      if (heroOk()) return;
      if (Date.now() > deadline) { reloadOnceForHero(); return; }
      requestAnimationFrame(check);
    })();
    /* bounded: watch #root for three seconds after the back, then stop */
    var root = document.getElementById('root');
    if (root && window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (heroOk()) { mo.disconnect(); return; }
        if (Date.now() > deadline) { mo.disconnect(); reloadOnceForHero(); }
      });
      mo.observe(root, { childList: true, subtree: true });
      setTimeout(function () { mo.disconnect(); if (!heroOk()) reloadOnceForHero(); }, 3000);
    }
  }
  addEventListener('popstate', function () { setTimeout(guardHome, 0); });

  try {
    cleanHeroTitle();
    document.addEventListener('DOMContentLoaded', cleanHeroTitle);
    addEventListener('pageshow', cleanHeroTitle);
    setInterval(cleanHeroTitle, 1200);
  } catch (e) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
