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
      a.href = (l === 'en' ? '/en/card/' : '/card/');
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
    if (existing) { if (existing.textContent.indexOf(label) < 0) existing.innerHTML = ICON.cal + '<span>' + label + '</span>'; if (typeof cfxEnglishLinks === 'function') cfxEnglishLinks(); return; }
    var a = document.createElement('a');
    a.className = 'cfx-fab-book';
    a.setAttribute('data-cfx', 'fab-book');
    a.href = BOOK_HREF();
    a.innerHTML = ICON.cal + '<span>' + label + '</span>';
    document.body.appendChild(a);
    if (typeof cfxEnglishLinks === 'function') cfxEnglishLinks();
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

  /* The English app renders its own document, so a script tag in the static HTML is
     dropped on route pages. This sweep lives here because this file survives: on an
     English page every link that has an English route points at it. */
  /* lang() lives in the first IIFE above; this one could not see it, so every page
     threw ReferenceError here and the English link sweep never ran. */
  function cfxLang() {
    return (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
  }

  function cfxEnglishLinks() {
    if (cfxLang() !== 'en') return;
    var ROUTES = ['compass','body','library','face','facelift','rhino','assessment',
                  'consultation','travel','recovery','card','christmas','symbols','samar'];
    var links = document.querySelectorAll('a[href^="/"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i], h = a.getAttribute('href');
      if (!h || h.indexOf('/en') === 0) continue;
      if (a.getAttribute('hreflang') === 'ar') continue;
      if (a.classList && (a.classList.contains('dre-chip') || a.classList.contains('switch') || a.classList.contains('lg'))) continue;
      if ((a.textContent || '').trim() === 'العربية') continue;
      var route = null, q = '';
      var m = h.match(/^\/#\/([a-z-]+)(.*)$/) || h.match(/^\/([a-z-]+)(\/|\?.*)?$/);
      if (m) { route = m[1]; q = (m[2] || ''); }
      if (!route || ROUTES.indexOf(route) < 0) continue;
      if (q.charAt(0) !== '?') q = '';
      a.setAttribute('href', '/en/' + route + '/' + q);
    }
  }
  cfxEnglishLinks();
  setTimeout(cfxEnglishLinks, 600);
  setTimeout(cfxEnglishLinks, 2000);
  try {
    var cfxQueued = false;
    new MutationObserver(function () {
      if (cfxQueued) return;
      cfxQueued = true;
      (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(function () {
        cfxQueued = false; cfxEnglishLinks();
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
  setInterval(cfxEnglishLinks, 2000);

})();
