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
