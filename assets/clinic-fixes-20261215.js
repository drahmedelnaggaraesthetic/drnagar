/* clinic-fixes-20261215.js
   Development-report batch 1: contact block in the footer (item 3), floating
   elements that stop covering content (item 9). Additive: it renders into the
   existing footer and never touches the app's own state. */
(function () {
  if (window.__clinicFixes) return;
  window.__clinicFixes = 1;

  // Deployment settings. Change them here only; nothing is hardcoded in the app.
  window.DRE_INTAKE_URL = window.DRE_INTAKE_URL || 'https://clinic-analytics-production.drahmedelnaggar90.workers.dev/intake';
  window.DRE_CLINIC_EMAIL = window.DRE_CLINIC_EMAIL || ''; // set once the doctor confirms the address

  var CONTACT = {
    phone: '+201210304060',
    phoneDisplay: '0121 030 4060',
    whatsapp: '201210304060',
    email: (window.DRE_CLINIC_EMAIL || '').trim(),
    branches: [
      { ar: 'مصر الجديدة', en: 'Heliopolis', aAr: '٨٣ شارع الميرغني', aEn: '83 El-Merghany St', map: 'https://maps.app.goo.gl/6reVpWCjq7KdHFNa8' },
      { ar: 'التجمع الخامس', en: 'Fifth Settlement', aAr: 'شمال التسعين، جوار مسجد حسن الشربتلي، مركز UMC، الدور الثاني، عيادة ٢٢٦', aEn: 'North 90th St, next to Hassan El-Sharbatly mosque, UMC center, 2nd floor, clinic 226', map: 'https://maps.app.goo.gl/TCCpTL85uMBjSYqu9' },
      { ar: 'عيادة المتحف المصري الجديد', en: 'Grand Egyptian Museum clinic', aAr: 'شارع المنصورية، جوار Superior Pyramids Inn، الهرم', aEn: 'El-Mansoureya St, next to Superior Pyramids Inn, Haram', map: 'https://share.google/KtIsIQYK7mWtealQf' }
    ]
  };

  var T = {
    ar: {
      title: 'تواصل مع العيادة',
      call: 'اتصال مباشر', callSub: 'خط الحجز والتنسيق',
      wa: 'واتساب', waSub: 'رسالة مكتوبة',
      mail: 'بريد العيادة', mailSub: 'للتأكيد المكتوب والتقارير',
      hours: 'الرد على المرضى: يوميًا ما عدا الجمعة، من ٢ م إلى ١٠ م بتوقيت القاهرة.',
      branches: 'الفروع الثلاثة',
      map: 'الخريطة ↗'
    },
    en: {
      title: 'Contact the clinic',
      call: 'Call the clinic', callSub: 'Booking and coordination line',
      wa: 'WhatsApp', waSub: 'Written message',
      mail: 'Clinic email', mailSub: 'Written confirmation and reports',
      hours: 'Patient replies: daily except Friday, 2 pm to 10 pm Cairo time.',
      branches: 'The three clinics',
      map: 'Map ↗'
    }
  };

  function lang() {
    return (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
  }

  var ICON = {
    phone: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.6 10.8c1.1 2.2 2.9 4 5.1 5.1l1.7-1.7c.2-.2.5-.3.8-.2 1 .3 2 .5 3.1.5.4 0 .7.3.7.7V18c0 .4-.3.7-.7.7C9.6 18.7 5.3 14.4 5.3 8.4c0-.4.3-.7.7-.7h2.8c.4 0 .7.3.7.7 0 1.1.2 2.1.5 3.1.1.3 0 .6-.2.8l-1.7 1.7z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 00-8.6 15L2 22l5.1-1.3A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1112 20zm4.5-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1-1.2-.5-2.2-1.5-2.7-2.7-.1-.2-.1-.4.1-.5l.9-.7c.2-.1.2-.3.1-.5l-.8-1.6c-.1-.2-.3-.3-.5-.3h-.5c-.2 0-.5.1-.7.4-.7.8-.7 1.9 0 3 .9 1.6 2.2 2.9 3.8 3.8 1.1.7 2.2.7 3 0 .3-.2.4-.5.4-.7v-.5c0-.2-.1-.4-.3-.5z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zm1.4 2L12 11.6 18.6 7H5.4zM19 9.2l-6.4 4.5a1 1 0 01-1.2 0L5 9.2V17h14V9.2z"/></svg>'
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
  }

  function build() {
    var l = lang();
    var t = T[l];
    var wrap = document.createElement('div');
    wrap.className = 'cfx-foot';
    wrap.setAttribute('data-cfx', 'foot');
    var branches = CONTACT.branches.map(function (b) {
      return '<a class="cfx-foot-branch" href="' + b.map + '" target="_blank" rel="noreferrer">' +
        '<b>' + esc(l === 'ar' ? b.ar : b.en) + '</b>' +
        '<span>' + esc(l === 'ar' ? b.aAr : b.aEn) + ' · ' + t.map + '</span></a>';
    }).join('');
    wrap.innerHTML =
      '<div><p class="cfx-foot-title">' + t.title + '</p>' +
      '<div class="cfx-foot-quick">' +
        '<a href="tel:' + CONTACT.phone + '">' + ICON.phone + '<span><b dir="ltr">' + CONTACT.phoneDisplay + '</b><small>' + t.callSub + '</small></span></a>' +
        '<a href="https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(l === 'ar' ? 'مرحبًا، أوّد حجز استشارة مع د. أحمد النجار.' : 'Hello, I would like to book a consultation with Dr. Ahmed Elnagar.') + '" target="_blank" rel="noreferrer">' + ICON.wa + '<span><b>' + t.wa + '</b><small>' + t.waSub + '</small></span></a>' +
        (CONTACT.email ? '<a href="mailto:' + CONTACT.email + '">' + ICON.mail + '<span><b dir="ltr">' + CONTACT.email + '</b><small>' + t.mailSub + '</small></span></a>' : '') +
      '</div>' +
      '<p class="cfx-foot-hours">' + t.hours + '</p></div>' +
      '<div><p class="cfx-foot-title">' + t.branches + '</p><div class="cfx-foot-branches">' + branches + '</div></div>';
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

  function start() {
    mount();
    navLink();
    var root = document.getElementById('root') || document.body;
    new MutationObserver(function () { mount(); navLink(); }).observe(root, { childList: true, subtree: true });
    new MutationObserver(function () { mount(); navLink(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
