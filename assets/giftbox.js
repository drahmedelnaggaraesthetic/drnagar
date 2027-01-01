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

  /* Keep the hanging card clear of edge text - one rule for every page and every width.
     If any visible text box on screen sits inside the card's band at the viewport edge, move
     the card inward by the smallest 4px step that clears it. If nothing collides, it stays
     exactly on the edge. The result is published on the element as data-gb-inset. */
  function gbTextRects() {
    var els = document.querySelectorAll('h1,h2,h3,h4,p,li,blockquote,figcaption,a,span,label,small,strong,em,b,td,th,summary,button');
    var out = [], i, el, cs, r, k, rng, lines;
    for (i = 0; i < els.length; i++) {
      el = els[i];
      if (wrap.contains(el)) continue;
      if (!el.textContent || !el.textContent.trim()) continue;
      cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0) continue;
      r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 6) continue;
      if (r.bottom < 0 || r.top > window.innerHeight) continue;
      /* measure the glyph boxes, not the container: a full-width paragraph must not read as
         a collision when its words sit well inside the edge */
      try {
        rng = document.createRange();
        rng.selectNodeContents(el);
        lines = rng.getClientRects();
      } catch (e) { lines = null; }
      if (!lines || !lines.length) { out.push(r); continue; }
      for (k = 0; k < lines.length; k++) {
        var L = lines[k];
        if (L.width < 6 || L.height < 4) continue;
        if (L.bottom < 0 || L.top > window.innerHeight) continue;
        out.push(L);
      }
    }
    return out;
  }
  var gbPrevSig = null, gbSame = 0, gbTries = 0, gbDone = false;
  function gbSig(rects) {
    var out = [], i;
    for (i = 0; i < rects.length; i++) {
      out.push([Math.round(rects[i].left), Math.round(rects[i].top),
                Math.round(rects[i].right), Math.round(rects[i].bottom)].join(','));
    }
    return out.join('|');
  }
  function gbNudge() {
    if (gbDone || !wrap.isConnected) return;
    var hc = wrap.querySelector('.gb-hcard');
    if (!hc) return;
    var rtl = (document.documentElement.getAttribute('dir') || 'ltr') === 'rtl';
    var W = document.documentElement.clientWidth;
    var cr = hc.getBoundingClientRect();
    if (cr.width < 10) return;
    var rects = gbTextRects();
    /* Only decide on a page that has stopped moving: the same text boxes in two consecutive
       reads. Entry animations and late layout would otherwise read as collisions. */
    var sig = gbSig(rects);
    if (sig !== gbPrevSig) {
      gbPrevSig = sig; gbSame = 0;
      if (++gbTries < 60) gbQueue();
      else { wrap.setAttribute('data-gb-settled', '0'); }
      return;
    }
    if (++gbSame < 2) { gbQueue(); return; }
    var cap = Math.min(160, Math.round(W * 0.25));
    function hits(inset) {
      var left = rtl ? inset : (W - inset - cr.width), right = left + cr.width, i, e;
      for (i = 0; i < rects.length; i++) {
        e = rects[i];
        if (e.left < right && e.right > left && e.top < cr.bottom && e.bottom > cr.top) return true;
      }
      return false;
    }
    var chosen = null, d;
    for (d = 6; d <= cap; d += 4) { if (!hits(d)) { chosen = d; break; } }
    var inset = chosen === null ? 6 : chosen;
    if (chosen !== null && inset !== 6) wrap.style.setProperty(rtl ? 'left' : 'right', inset + 'px', 'important');
    wrap.setAttribute('data-gb-inset', String(inset));
    wrap.setAttribute('data-gb-clear', chosen === null ? '0' : '1');
    /* Nothing horizontal clears it (the text runs the full width at this edge): let the card
       hang lower, 20px at a time, until it sits below the text band. Never move it sideways
       in this case, and never touch a page that is already clear. */
    var drop = 0;
    if (chosen === null) {
      var edgeL = rtl ? 6 : (W - 6 - cr.width), edgeR = edgeL + cr.width;
      function hitsY(extra) {
        var top = cr.top + extra, bottom = cr.bottom + extra, i, e;
        for (i = 0; i < rects.length; i++) {
          e = rects[i];
          if (e.left < edgeR && e.right > edgeL && e.top < bottom && e.bottom > top) return true;
        }
        return false;
      }
      var capY = Math.min(120, Math.round((window.innerHeight || 800) * 0.45));
      for (d = 0; d <= capY; d += 20) { if (!hitsY(d)) { drop = d; break; } }
      if (drop) {
        var th = wrap.querySelector('.gb-thread'), pin = wrap.querySelector('.gb-pin'),
            sw = wrap.querySelector('.gb-swing');
        if (th) th.style.setProperty('height', (th.getBoundingClientRect().height + drop) + 'px', 'important');
        if (pin) pin.style.setProperty('top', (parseFloat(getComputedStyle(pin).top) + drop) + 'px', 'important');
        if (sw) sw.style.setProperty('top', (parseFloat(getComputedStyle(sw).top) + drop) + 'px', 'important');
      }
    }
    wrap.setAttribute('data-gb-drop', String(drop));
    wrap.setAttribute('data-gb-settled', '1');
    gbDone = true;
  }
  var gbTimer = null;
  function gbQueue() { clearTimeout(gbTimer); gbTimer = setTimeout(gbNudge, 300); }
  addEventListener('resize', function () { gbDone = false; gbPrevSig = null; gbSame = 0; gbTries = 0; gbQueue(); });
  addEventListener('hashchange', function () { gbDone = false; gbPrevSig = null; gbSame = 0; gbTries = 0; gbQueue(); });
  gbQueue();

})();
