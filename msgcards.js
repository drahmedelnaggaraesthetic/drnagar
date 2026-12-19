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
