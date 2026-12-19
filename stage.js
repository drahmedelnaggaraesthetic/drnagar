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
