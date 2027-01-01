/* /consultation/ + /en/consultation/ — patient testimonial, two columns at >=1280px.
   Adds a text column beside the card. Never removes, moves or restyles a React node;
   below 1280px the added column is display:none, so mobile stays identical. */
(function () {
  var T = {
    ar: {
      h: 'تقييم طبي مباشر عبر الفيديو، بسرّية تامة',
      p: 'تخطيط تشريحي دقيق لحالتك قبل اتخاذ القرار أو السفر إلى القاهرة.',
      n: 'الاستشارة أونلاين · توقيت يناسب الخليج وأوروبا · تحضير واضح قبل المكالمة'
    },
    en: {
      h: 'Direct video evaluation, in full privacy',
      p: 'Precise anatomical planning for your case before you decide or fly to Cairo.',
      n: 'Online consultation · Gulf & EU time sync · Prepare before your call'
    }
  };
  var lang = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
  var t = T[lang];

  function add(sec) {
    if (sec.querySelector('#drexn-copy')) return;
    var box = document.createElement('div');
    box.id = 'drexn-copy';
    var h = document.createElement('h2'); h.className = 'drexn-h'; h.textContent = t.h;
    var p = document.createElement('p'); p.className = 'drexn-p'; p.textContent = t.p;
    var n = document.createElement('p'); n.className = 'drexn-note'; n.textContent = t.n;
    box.appendChild(h); box.appendChild(p); box.appendChild(n);
    sec.appendChild(box);
  }

  var mounted = false;
  function tryMount() {
    var sec = document.getElementById('drexn-sec');
    if (!sec) return false;
    add(sec);
    if (!mounted) {
      mounted = true;
      new MutationObserver(function () { add(sec); }).observe(sec, { childList: true });
    }
    return true;
  }

  tryMount();
  document.addEventListener('DOMContentLoaded', tryMount);
  window.addEventListener('load', tryMount);
  var tries = 0;
  (function tick() {
    if (mounted || tryMount()) return;
    if (++tries < 450) requestAnimationFrame(tick);
  })();
})();
