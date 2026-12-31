/* lang-sync.js — one language, everywhere.
   The site keeps its language in the router (dre-lang in sessionStorage and
   __dreInitialLang), not in <html lang>. On the Arabic document the switch turned the
   header English and left lang="ar", so anything that read document.lang (the hero
   cover above all) stayed Arabic. This reads the router's language, writes it to
   <html lang dir>, and rewrites the cover, the journey cards and the header CTA in
   that language, both ways, whenever the language changes. */
(function () {
  'use strict';

  var EN = {
    'عيادات القاهرة': 'Cairo Clinics',
    'جراحة التجميل والإصلاح وتنسيق القوام': 'Plastic, Reconstructive & Aesthetic Surgery',
    'قرار تجميلي واعٍ،': 'An informed decision',
    'يبدأ من فهم': 'begins with understanding',
    'الإجراء.': 'the procedure.',
    'قارن التقنيات وافهم البدائل وحدودها، وحضّر أسئلتك قبل أن تقابل الطبيب.':
      'Compare techniques, understand each option and its limits, and prepare your questions before you meet the surgeon.',
    'رتّب استشارتك الأونلاين': 'Arrange your online consultation',
    'ابدأ من حالتك': 'Start from your case',
    'مرافقتك الذكية · 0:20': 'Your smart companion · 0:20',
    'د. أحمد النجار · جراح التجميل والإصلاح': 'Dr. Ahmed Elnagar · Plastic and Reconstructive Surgeon',
    'استكشف الرحلات ↓': 'Explore ↓',
    'بدون مشاركة أي بيانات': 'No data shared',
    'مرر': 'Scroll',
    'رحلتك في ثلاث كلمات': 'Your journey in three words',
    'افهم': 'Understand',
    'حضّر': 'Prepare',
    'تعافَ': 'Recover',
    'الوجه والرقبة · القوام · الأنف · المكتبة': 'Face & Neck · Body · Nose · Library',
    'الوجه والرقبة': 'Face & Neck',
    '15 تقنية موثقة': '15 documented techniques',
    'تنسيق القوام': 'Body contouring',
    'الفيزر 4D وشد البطن': '⁨4D VASER⁩ and abdominoplasty',
    'تجميل الأنف': 'Rhinoplasty',
    'التحفظي والبيزو': 'Preservation and piezo',
    'المكتبة الطبية': 'Medical library',
    '١٥٨ موضوعاً': '158 topics',
    'التقييم الذكي · أونلاين · رحلة القاهرة': 'Smart assessment · Online · Cairo journey',
    'التقييم الذكي': 'Smart assessment',
    'مؤشر الأمان والبدائل': 'Safety index and alternatives',
    'الاستشارة الأونلاين': 'Online consultation',
    'خصوصية تامة': 'Full privacy',
    'رحلة القاهرة': 'Cairo journey',
    'طيران آمن وإقامة التعافي': 'Safe flights and recovery stay',
    'جواز التعافي · سمر · متابعة يومية': 'Recovery passport · Samar · Daily follow-up',
    'مساعد رحلة التعافي': 'Recovery companion',
    'متابعة يومية': 'Daily follow-up',
    'احجز استشارة ↗': 'Book a consultation ↗',
    'افتح محادثة سمر': "Open Samar's chat",
    'اسمع سمر': 'Hear Samar',
    'د. أحمد النجار بالبالطو الأبيض أمام علم مصر، الصورة الرسمية للبوابة':
      "Dr. Ahmed Elnagar in a white coat in front of the Egyptian flag, the portal's official portrait"
  };

  /* the same table, read backwards */
  var AR = {};
  for (var k in EN) if (Object.prototype.hasOwnProperty.call(EN, k)) AR[EN[k]] = k;

  function routed() {
    var l = '';
    try { l = sessionStorage.getItem('dre-lang') || ''; } catch (e) {}
    if (!l) l = window.__dreInitialLang || '';
    if (!l) {
      var p = location.pathname;
      if (/^\/en(\/|$)/.test(p)) l = 'en';
    }
    if (!l) l = (document.documentElement.getAttribute('lang') || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
    return l.indexOf('en') === 0 ? 'en' : 'ar';
  }

  function stamp(lang) {
    var h = document.documentElement;
    if (h.getAttribute('lang') !== lang) h.setAttribute('lang', lang);
    var dir = lang === 'en' ? 'ltr' : 'rtl';
    if (h.getAttribute('dir') !== dir) h.setAttribute('dir', dir);
  }

  function mapFor(lang) { return lang === 'en' ? EN : AR; }

  function walk(root, M) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var n, list = [];
    while ((n = w.nextNode())) {
      if (n.parentNode && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.nodeName)) continue;
      list.push(n);
    }
    for (var i = 0; i < list.length; i++) {
      var t = list[i].nodeValue, key = t.trim();
      if (!key || !M[key]) continue;
      var out = t.replace(key, M[key]);
      if (out !== t) list[i].nodeValue = out;
    }
    var els = root.querySelectorAll('[aria-label],[alt],[title]');
    for (var j = 0; j < els.length; j++) {
      ['aria-label', 'alt', 'title'].forEach(function (a) {
        var v = els[j].getAttribute(a);
        if (!v) return;
        var key2 = v.trim();
        if (!M[key2]) return;
        els[j].setAttribute(a, M[key2]);
      });
    }
  }

  var last = null;
  function sync() {
    var lang = routed();
    stamp(lang);
    if (lang === last) return;
    last = lang;
    var M = mapFor(lang);
    walk(document.getElementById('h7-shell'), M);
    walk(document.getElementById('journeys'), M);
    walk(document.querySelector('header.dre-masthead'), M);
  }

  var t = null;
  function soon() {
    if (t) return;
    t = setTimeout(function () { t = null; sync(); }, 100);
  }

  document.addEventListener('click', function (e) {
    var chip = e.target && e.target.closest && e.target.closest('.dre-chip');
    if (!chip) return;
    var lang = chip.textContent.trim() === 'EN' ? 'en' : 'ar';
    window.__dreInitialLang = lang;
    try { sessionStorage.setItem('dre-lang', lang); } catch (x) {}
    last = null;
    setTimeout(sync, 0);
    setTimeout(sync, 260);
    setTimeout(sync, 900);
  }, true);

  addEventListener('hashchange', soon);
  addEventListener('popstate', soon);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  sync();
  setTimeout(sync, 400);
  setTimeout(sync, 1500);
  try {
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
