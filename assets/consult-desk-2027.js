/* consult-desk-2027.js — /consultation/ «الملف الطبي» step, desktop only.
   The form was one 1406px-wide column at 1440: every field stretched edge to edge and the
   three blocks (identity, body metrics, target procedures) stacked as one long scroll.
   Reference for the shape: One Medical / Zocdoc intake — a measured reading column for the
   fields, the clinical context held beside it, headers that state what the block is for.
   Everything here lives inside @media (min-width:1024px) and only applies to the Arabic
   consultation route, so the phone layout is untouched. */
(function () {
  if (window.__cfxConsultDesk) return;
  window.__cfxConsultDesk = 1;

  var CSS = ''
  + 'html.cfx-cons-desk .cfx-med-rail{display:none}'
  + 'html.cfx-cons-desk .cfx-med-wrap{display:block}'
  /* The dark instrument panel inherits the ivory theme's ink (#2e2617), so the booking number in the
     branches panel printed at 1.07:1 on #202226 — invisible in both languages and at both widths.
     Inside the dark instrument the soft panel takes the site's own gold ink instead (10.4:1). */
  + '.dre-instrument .dre-panel-soft{--ds-ink:#e3cf9f}'
  + '@media (min-width:1024px){'
  /* Two columns: the reading column keeps its measure, the rail carries the page's own words.
     The direction is NOT forced: it follows the page (rtl on /consultation/, ltr on /en/). Forcing
     rtl here mirrored the whole English desk — reading column on the right, rail on the left —
     and made every card inside it lay out right-to-left on an LTR page. */
  + 'html.cfx-cons-desk .cfx-med-wrap{display:grid;grid-template-columns:minmax(0,860px) 380px;'
  + 'gap:46px;align-items:start;max-width:1330px;margin-left:auto!important;margin-right:auto!important}'
  /* The rail column is a full-height panel: the surface runs the whole section, and the card
     sticks inside it. No short card with dead space under it. */
  + 'html.cfx-cons-desk .cfx-med-rail{display:block;position:relative;align-self:stretch}'
  + 'html.cfx-cons-desk .cfx-med-rail:before{content:"";position:absolute;inset:0;border-radius:16px;'
  + 'background:rgba(255,255,255,.035);border:1px solid rgba(201,162,39,.22);pointer-events:none}'
  + 'html.cfx-cons-desk .cfx-rail-card{position:static;display:flex!important;flex-direction:column;'
  + 'justify-content:center;gap:16px;min-height:100%;box-sizing:border-box;padding:22px 18px!important;'
  + 'background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important}'
  + 'html.cfx-cons-desk .cfx-rail-card>*{margin-top:0!important}'
  + 'html.cfx-cons-desk .cfx-rail-badge{margin-top:0!important}'
  + 'html.cfx-cons-desk .cfx-rail-card{background:rgba(255,255,255,.035);'
  + 'border:1px solid rgba(201,162,39,.22);border-radius:16px;padding:22px 24px 24px}'
  + 'html.cfx-cons-desk .cfx-rail-eyebrow{font-size:11.5px;letter-spacing:.6px;opacity:.6;margin-bottom:14px}'
  + 'html.cfx-cons-desk .cfx-rail-step{display:flex;align-items:center;gap:12px;padding:10px 0;'
  + 'cursor:pointer;border:0;background:none;width:100%;text-align:start;color:inherit;font:inherit;'
  + 'opacity:.55;transition:opacity .18s ease}'
  + 'html.cfx-cons-desk .cfx-rail-step:hover{opacity:.85}'
  + 'html.cfx-cons-desk .cfx-rail-step.on{opacity:1}'
  + 'html.cfx-cons-desk .cfx-rail-n{flex:0 0 26px;height:26px;border-radius:50%;'
  + 'border:1px solid rgba(201,162,39,.5);display:flex;align-items:center;justify-content:center;'
  + 'font-size:12px;color:#c9a227}'
  + 'html.cfx-cons-desk .cfx-rail-step.on .cfx-rail-n{background:#c9a227;color:#1a1410;border-color:#c9a227}'
  + 'html.cfx-cons-desk .cfx-rail-lbl{font-size:14px;line-height:1.4}'
  + 'html.cfx-cons-desk .cfx-rail-rule{height:1px;background:rgba(201,162,39,.2);margin:16px 0 14px}'
  + 'html.cfx-cons-desk .cfx-rail-quote{font-size:13px;line-height:1.75;opacity:.8}'
  + 'html.cfx-cons-desk .cfx-rail-note{font-size:11.5px;line-height:1.7;opacity:.6;margin-top:12px}'
  + 'html.cfx-cons-desk .cfx-rail-sum{margin-top:2px}'
  + 'html.cfx-cons-desk .cfx-rail-sum-row{display:flex;align-items:baseline;justify-content:space-between;gap:14px;'
  + 'padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)}'
  + 'html.cfx-cons-desk .cfx-rail-sum-row:last-child{border-bottom:0}'
  + 'html.cfx-cons-desk .cfx-rail-sum-k{font-size:11.5px;opacity:.6;white-space:nowrap}'
  + 'html.cfx-cons-desk .cfx-rail-sum-v{font-size:13px;font-weight:600;text-align:left}'
  + 'html.cfx-cons-desk .cfx-rail-badge{display:inline-flex;align-items:center;gap:8px;margin-top:16px;'
  + 'border:1px solid rgba(201,162,39,.35);border-radius:999px;padding:7px 14px;font-size:12px;color:#c9a227}'
  /* one measured column instead of a 1406px stretch: intake forms read at 60-75 characters */
  + 'html.cfx-cons-desk .cfx-med{display:block!important;width:100%!important;max-width:960px!important;'
  + 'margin-left:auto!important;margin-right:auto!important;padding-block:10px 8px}'
  + 'html.cfx-cons-desk .cfx-med>section{max-width:860px;margin-left:auto!important;margin-right:auto!important;background:rgba(255,255,255,.035);'
  + 'border:1px solid rgba(201,162,39,.22);border-radius:16px;padding:28px 34px 30px;margin:0 auto 20px!important;'
  + 'min-width:0}'+ 'html.cfx-cons-desk .cfx-med>section>*:last-child{margin-bottom:0!important}'
  /* a block header states what the block is for: gold hairline, then the name */
  + 'html.cfx-cons-desk .cfx-med .dre-h3{position:relative;padding-top:15px;font-size:20px;line-height:1.4;letter-spacing:.15px}'
  + 'html.cfx-cons-desk .cfx-med .dre-h3:before{content:"";position:absolute;inset-inline-start:0;top:0;'
  + 'width:40px;height:2px;background:#c9a227;border-radius:2px}'
  + 'html.cfx-cons-desk .cfx-med .dre-small{margin-top:7px;max-width:64ch;opacity:.8}'
  /* fields: label sits on its input, the input owns the column */
  + 'html.cfx-cons-desk .cfx-med .dre-field{margin-top:18px!important;width:100%}'
  + 'html.cfx-cons-desk .cfx-med .dre-field-lbl{display:block;margin-bottom:8px;font-size:12.5px;'
  + 'letter-spacing:.2px;opacity:.78}'
  + 'html.cfx-cons-desk .cfx-med .dre-input{width:100%!important;height:52px!important;'
  + 'border-radius:10px!important;transition:border-color .18s ease,box-shadow .18s ease}'
  + 'html.cfx-cons-desk .cfx-med .dre-input:focus{border-color:#c9a227!important;'
  + 'box-shadow:0 0 0 3px rgba(201,162,39,.16)!important;outline:none!important}'
  + 'html.cfx-cons-desk .cfx-med .dre-grid.dre-grid-2{gap:20px 22px!important;margin-top:20px!important}'
  /* النوع: a segmented pair with equal targets instead of two ragged pills */
  + 'html.cfx-cons-desk .cfx-steps .dre-grid.dre-grid-3{display:block!important;margin-top:6px!important}'
  + 'html.cfx-cons-desk .cfx-steps .dre-panel{display:grid!important;grid-template-columns:66px minmax(0,1fr);'
  + 'column-gap:18px;row-gap:3px;align-items:start;padding:18px 20px!important;margin-top:10px!important}'
  + 'html.cfx-cons-desk .cfx-steps .dre-toolnum{grid-row:1 / span 2;font-size:24px!important;line-height:1.1;opacity:.9}'
  + 'html.cfx-cons-desk .cfx-steps .dre-panel>div:nth-child(2){font-size:15px!important;line-height:1.45}'
  + 'html.cfx-cons-desk .cfx-steps .dre-panel>div:nth-child(3){margin-top:0!important;max-width:60ch}'
  + 'html.cfx-cons-desk .cfx-med>section.cfx-a .dre-chips{display:grid!important;grid-template-columns:1fr 1fr;'
  + 'gap:12px;max-width:360px}'
  + 'html.cfx-cons-desk .cfx-med>section.cfx-a .dre-chip{justify-content:center!important;min-height:48px!important;'
  + 'border-radius:10px!important;padding:0 18px!important}'
  /* phone: the country code belongs to the field, not beside it */
  + 'html.cfx-cons-desk .cfx-med .cfx-phone{margin-top:20px}'
  + 'html.cfx-cons-desk .cfx-med .cfx-phone-row{gap:10px;display:flex;align-items:stretch}'
  + 'html.cfx-cons-desk .cfx-med .cfx-cc{width:132px!important;flex:0 0 132px!important}'
  + 'html.cfx-cons-desk .cfx-med .cfx-phone-row .dre-input{flex:1 1 auto!important}'
  + 'html.cfx-cons-desk .cfx-med .cfx-hint{margin-top:9px;font-size:11.5px;opacity:.62;max-width:64ch}'
  /* the procedure rows keep their shape, they just stop being 1400px wide */
  + 'html.cfx-cons-desk .cfx-med .dre-opt{width:100%!important}'
  + 'html.cfx-cons-desk .cfx-med .dre-grid-2{grid-template-columns:1fr 1fr!important}'
  /* section 11 — the FAQ. The rows keep the site's own cream card and round + / – control (those
     colours belong to the site's ivory rules, not to this script); what changes is the reading scale:
     a 16.5px question on a 66px target and a 15px answer with the gold hairline above it, so the
     section reads at the same size as the steps above it instead of a footnote. */
  + 'html.cfx-cons-desk .cfx-faq .dre-stack{gap:12px!important;margin-top:10px!important}'
  + 'html.cfx-cons-desk .cfx-faq .dre-faq summary{font-size:16.5px!important;font-weight:600;line-height:1.65;'
  + 'padding:19px 20px!important;min-height:66px!important;gap:16px;letter-spacing:.1px}'
  + 'html.cfx-cons-desk .cfx-faq .dre-faq summary:after{width:32px!important;height:32px!important;font-size:17px!important}'
  + 'html.cfx-cons-desk .cfx-faq .dre-faq-body,html.cfx-cons-desk .cfx-faq .dre-faq>div:not(.dre-faq-body)'
  + '{font-size:15px!important;line-height:1.95;margin:0 20px!important;padding:17px 0 19px!important}'
  /* section 12 — «فروع العيادة في القاهرة». The card was a bare bordered box: a name, an address and
     up to 70px of nothing underneath, with no cue that tapping it opens a map. It now uses the site's
     OWN branch-card anatomy — the same three parts the «ثلاث عيادات، ومعيار واحد» section on the home
     page already uses (seal beside the name, address, then a directions line with the ↗ at the card's
     foot, `.dre-branch-mark` / `.dre7-branch-addr` / `.dre7-textlink`), sized for the 860 column so
     the card's own content fills its height instead of ending in a void.
     Reference for the shape: the site's own home branch cards, and Aesop / Apple store cards
     (name, address, directions cue pinned to the card foot). */
  + 'html.cfx-cons-desk .cfx-branches .dre-branch{display:grid!important;grid-template-columns:30px minmax(0,1fr);'
  + 'grid-template-rows:auto 1fr auto auto;column-gap:11px;row-gap:0;align-items:start;'
  + 'padding:18px 20px 12px!important;border-radius:18px!important;'
  + 'border:1px solid rgba(201,162,39,.26)!important;'
  + 'background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.014))!important;'
  + 'transition:border-color .22s ease,box-shadow .22s ease,transform .22s ease}'
  + 'html.cfx-cons-desk .cfx-branches .dre-branch:hover{border-color:rgba(201,162,39,.62)!important;'
  + 'box-shadow:0 20px 38px -24px #000c;transform:translateY(-2px)}'
  + 'html.cfx-cons-desk .cfx-branches .dre-branch:before{content:"";grid-area:1/1;align-self:center;'
  + 'width:30px;height:30px;border-radius:50%;'
  + 'background:radial-gradient(circle at 50% 50%,#1d1a15 0 7px,rgba(29,26,21,0) 7.6px),'
  + 'radial-gradient(circle at 34% 30%,#ecd6a2,#b3904f 78%);'
  + 'box-shadow:inset 0 0 0 1px rgba(255,255,255,.5),0 6px 14px -8px #000}'
  + 'html.cfx-cons-desk .cfx-branches .dre-branch-name{grid-area:1/2;font-size:18.5px!important;'
  + 'line-height:1.45!important;font-weight:600!important;text-wrap:balance;color:#efe7d7!important}'
  + 'html.cfx-cons-desk .cfx-branches .dre-branch .dre-small{grid-area:3/1/4/3;margin:0!important;'
  + 'font-size:14px!important;line-height:1.75!important;color:#b3a892!important;opacity:1!important}'
  /* the directions line: the site's own wording for this action (home branch cards) and its own ↗ */
  + 'html.cfx-cons-desk .cfx-branches .dre-branch:after{content:"\u0627\u0644\u0627\u062a\u062c\u0627\u0647\u0627\u062a \u0639\u0644\u0649 \u0627\u0644\u062e\u0631\u064a\u0637\u0629 \u2197";'
  + 'grid-area:4/1/5/3;margin-top:12px;padding-top:11px;'
  + 'border-top:1px solid rgba(201,162,39,.18);font-size:13px;font-weight:600;'
  + 'color:#c9a227;letter-spacing:.2px}'
  + 'html.cfx-cons-desk[dir="ltr"] .cfx-branches .dre-branch:after{content:"Directions \u2197"}'
  /* section 13 — the page's closing notes. Both printed CENTRED (ragged on both sides), and the
     page-wide note ran one 1354px line at 12.5px: the smallest type on the page carrying the legal
     weight. They now read from the start edge at a readable size, on the same 860 measure as the
     reading column above them, and the medical notice keeps a gold accent rule.
     Reference: the closing "important information" blocks at the foot of Cleveland Clinic and Mayo
     Clinic pages — quiet, hairline-separated, start-aligned, never wider than the reading column. */
  + 'html.cfx-cons-desk .cfx-med .dre-alert-note{display:block;text-align:start!important;position:relative;'
  + 'padding:20px 24px!important;font-size:14.5px!important;line-height:1.9!important;border-radius:14px!important}'
  + 'html.cfx-cons-desk .cfx-med .dre-alert-note:before{content:"";position:absolute;inset-inline-start:0;'
  + 'top:16px;bottom:16px;width:2px;background:#c9a227;border-radius:2px}'
  + 'html.cfx-cons-desk aside.dre-clinical-note{display:block;text-align:start!important;max-width:860px;'
  + 'margin-inline-start:calc((100% - 1330px)/2)!important;margin-inline-end:auto!important;'
  + 'padding:26px 0 0!important;margin-top:52px!important;font-size:13.5px!important;'
  + 'line-height:1.9!important;color:#9aa3b0!important}'
  + '}';

  function inject() {
    if (document.getElementById('cfx-cons-desk-css')) return;
    var s = document.createElement('style');
    s.id = 'cfx-cons-desk-css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function routeIsConsultation() {
    var can = document.querySelector('link[rel="canonical"]');
    var p = location.pathname;
    if (can && can.href) { try { p = new URL(can.href).pathname; } catch (e) {} }
    return /(^|\/)consultation(\/|$)/.test(p) || location.hash.indexOf('consultation') > -1;
  }


  /* Rail copy per wizard step. Every string is taken from that step's own text; the marker
     is what we look for on the page, the fallback is the same sentence as it is written today. */
  var RAIL = {
    1: { quote: ['وتخطيط تشريحي دقيق', 'تقييم طبي مباشر عبر الفيديو، وتخطيط تشريحي دقيق لحالتك بسرّية تامة قبل اتخاذ القرار أو السفر إلى القاهرة.'],
         notes: [['رقمك يوصل لفريق التنسيق', 'رقمك يوصل لفريق التنسيق فقط، ويُستخدم لتأكيد الموعد.'],
                 ['يتواصل معك فريق التنسيق', 'يتواصل معك فريق التنسيق لتأكيد أسرع موعد فوري متاح']],
         badge: ['تجربة مجانية', 'تجربة مجانية ١٥ دقيقة'] },
    2: { quote: ['أستوديو حجب العينين', 'أستوديو حجب العينين للخصوصية الكاملة'],
         notes: [['أداة اختيارية', 'أداة اختيارية لتجهيز صورتك بشريط خصوصية قبل إرسالها عبر واتساب'],
                 ['المسافة القياسية', 'المسافة القياسية: قف عُد متر وثبّت هاتفك لعرض الوجه بالكامل']],
         badge: ['إضاءة أمامية ناعمة', 'إضاءة أمامية ناعمة: وجهك مضاء بدون ظلال قاسية من الأعلى'] },
    3: { eyebrow: ['بطاقة استشارة فيديو خاصة', 'بطاقة استشارة فيديو خاصة'],
         summary: [['التاريخ', 'date'], ['التوقيت', 'time'], ['نوع الاستشارة', 'type']] }
  };

  /* The English page gets the same shell; the rail is page copy, so it is written in the page's
     own language instead of dropping the Arabic lines onto an English page. */
  var RAIL_EN = {
    1: { quote: ['A direct assessment and precise anatomical planning', 'A direct medical assessment over video and precise anatomical planning of your case, in full privacy, before you decide or travel to Cairo.'],
         notes: [['Your number reaches the coordination team', 'Your number reaches the coordination team only, and is used to confirm the appointment.'],
                 ['The coordination team contacts you', 'The coordination team contacts you to confirm the earliest available appointment.']],
         badge: ['Free trial', 'Free 15-minute trial'] },
    2: { quote: ['Eye-masking studio', 'Eye-masking studio for full privacy'],
         notes: [['Optional tool', 'An optional tool to prepare your photo with a privacy bar before you send it over WhatsApp'],
                 ['Standard distance', 'Standard distance: stand 1.5 m away and hold the phone so the whole face is in frame']],
         badge: ['Soft front light', 'Soft front light: your face evenly lit, with no harsh shadows from above'] },
    3: { eyebrow: ['Private video consultation pass', 'Private video consultation pass'],
         summary: [['Date', 'date'], ['Time', 'time'], ['Consultation type', 'type']] }
  };

  function pageLine(marker, fallback) {
    var nodes = document.querySelectorAll('.dre-consultation *');
    for (var i = 0; i < nodes.length; i++) {
      var e = nodes[i];
      if (e.children.length) continue;
      var t = (e.textContent || '').replace(/\s+/g, ' ').trim();
      if (t && t.indexOf(marker) >= 0) return t;
    }
    return fallback;
  }

  function txt(e) { return (e && e.textContent ? e.textContent : '').replace(/\s+/g, ' ').trim(); }

  /* The booking summary is read off the page's own booking card, so it follows the date and
     procedure the visitor actually picked instead of a copy that can go stale. */
  function passData() {
    var p = document.querySelector('.dre-pass');
    if (!p) return null;
    var out = {};
    var head = p.querySelector('.dre-pass-head');
    if (head) {
      var divs = head.querySelectorAll('div');
      if (divs.length > 1) out.date = txt(divs[1]);
      var span = head.querySelector('span');
      if (span) {
        var parts = txt(span).split('·').map(function (v) { return v.trim(); }).filter(Boolean);
        /* the same instant can print twice with a different qualifier ("08:00 PM Cairo" / "08:00 PM
           Cairo Time"); compare without the qualifier so the rail shows the time once */
        var seen = {}, keep = [];
        for (var pi = 0; pi < parts.length; pi++) {
          var key = parts[pi].replace(/\s*(time|بتوقيت\s+\S+)\s*$/i, '').trim();
          if (seen[key]) continue;
          seen[key] = 1; keep.push(parts[pi]);
        }
        out.time = keep.join(' · ');
      }
    }
    var items = p.querySelectorAll('.dre-kv-item');
    for (var i = 0; i < items.length; i++) {
      var k = items[i].querySelector('.dre-kv-k'), v = items[i].querySelector('.dre-kv-v');
      if (k && v && /نوع الاستشارة|consultation type/i.test(txt(k))) out.type = txt(v);
    }
    return out;
  }

  /* The rail is built only from lines that already live on this page: the step names come from
     the wizard's own tabs, the quote and the two notes are the page's own privacy and contact
     copy. Nothing is invented, and a click on a step presses the page's own tab. */
  function wrap(st, cfg) {
    if (st.parentNode && st.parentNode.classList && st.parentNode.classList.contains('cfx-med-wrap')) {
      markStep();
      return;
    }
    var tabs = [].slice.call(document.querySelectorAll('.dre-tab'));
    if (tabs.length < 4) return;
    var aside = document.createElement('aside');
    aside.className = 'cfx-med-rail';
    var eyebrow = document.createElement('div');
    eyebrow.className = 'cfx-rail-eyebrow';
    eyebrow.textContent = cfg.eyebrow
      ? pageLine(cfg.eyebrow[0], cfg.eyebrow[1])
      : pageLine('جاهزية ملف الاستشارة', 'ملف الاستشارة');
    var card = document.createElement('div');
    card.className = 'cfx-rail-card';
    card.appendChild(eyebrow);
    for (var i = 1; i < tabs.length; i++) {
      (function (idx) {
        var b = document.createElement('button');
        b.className = 'cfx-rail-step';
        b.setAttribute('data-step', String(idx));
        b.type = 'button';
        var n = document.createElement('span');
        n.className = 'cfx-rail-n';
        n.textContent = ((document.documentElement.getAttribute('dir') === 'rtl') ? ['','١','٢','٣','٤','٥'] : ['','1','2','3','4','5'])[idx] || String(idx);
        var l = document.createElement('span');
        l.className = 'cfx-rail-lbl';
        l.textContent = (tabs[idx].innerText || '').replace(/\s+/g, ' ').trim();
        b.appendChild(n); b.appendChild(l);
        b.addEventListener('click', function () { try { tabs[idx].click(); } catch (e) {} });
        card.appendChild(b);
      })(i);
    }
    var rule = document.createElement('div'); rule.className = 'cfx-rail-rule'; card.appendChild(rule);
    if (cfg.summary) {
      var data = passData() || {};
      var sum = document.createElement('div'); sum.className = 'cfx-rail-sum';
      for (var r = 0; r < cfg.summary.length; r++) {
        var val = data[cfg.summary[r][1]];
        if (!val) continue;
        var row = document.createElement('div'); row.className = 'cfx-rail-sum-row';
        var kk = document.createElement('span'); kk.className = 'cfx-rail-sum-k'; kk.textContent = cfg.summary[r][0];
        var vv = document.createElement('span'); vv.className = 'cfx-rail-sum-v'; vv.textContent = val;
        row.appendChild(kk); row.appendChild(vv);
        sum.appendChild(row);
      }
      card.appendChild(sum);
    }
    if (cfg.quote) {
      var q = document.createElement('p'); q.className = 'cfx-rail-quote';
      q.textContent = pageLine(cfg.quote[0], cfg.quote[1]);
      card.appendChild(q);
    }
    if (cfg.notes) for (var n = 0; n < cfg.notes.length; n++) {
      var pn = document.createElement('p'); pn.className = 'cfx-rail-note';
      pn.textContent = pageLine(cfg.notes[n][0], cfg.notes[n][1]);
      card.appendChild(pn);
    }
    if (cfg.badge) {
      var badge = document.createElement('div'); badge.className = 'cfx-rail-badge';
      badge.textContent = pageLine(cfg.badge[0], cfg.badge[1]);
      card.appendChild(badge);
    }
    aside.appendChild(card);
    var w = document.createElement('div');
    w.className = 'cfx-med-wrap';
    st.parentNode.insertBefore(w, st);
    w.appendChild(st);
    w.appendChild(aside);
    markStep();
    markSections(w);
  }

  /* Sections under the booking card get a class of their own so the desktop rules can reach
     them without guessing by position. */
  function markSections(root) {
    var secs = root.querySelectorAll('section');
    for (var i = 0; i < secs.length; i++) {
      var head = secs[i].querySelector('.dre-h3');
      if (!head) continue;
      var t = (head.textContent || '').replace(/\s+/g, ' ');
      if (/كيف تسير استشارتك|how your virtual consultation works/i.test(t)) secs[i].classList.add('cfx-steps');
      if (/أسئلة شائعة|frequently asked questions/i.test(t)) secs[i].classList.add('cfx-faq');
      if (/فروع العيادة|cairo clinic branches/i.test(t)) secs[i].classList.add('cfx-branches');
    }
  }

  function markStep() {
    var tabs = [].slice.call(document.querySelectorAll('.dre-tab'));
    var cur = -1;
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      if (t.getAttribute('aria-selected') === 'true' || /(^|\s)(on|active|is-active)(\s|$)/.test(t.className)) { cur = i; break; }
    }
    var steps = document.querySelectorAll('.cfx-rail-step');
    for (var k = 0; k < steps.length; k++) {
      var idx = parseInt(steps[k].getAttribute('data-step'), 10);
      steps[k].classList.toggle('on', idx === cur);
    }
  }

  function activeTab() {
    var tabs = [].slice.call(document.querySelectorAll('.dre-tab'));
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      if (t.getAttribute('aria-selected') === 'true' ||
          /(^|\s)(on|active|is-active)(\s|$)/.test(t.className)) return i;
    }
    return -1;
  }

  function unwrapAll() {
    var meds = document.querySelectorAll('.cfx-med, .cfx-a');
    for (var i = 0; i < meds.length; i++) {
      var st = meds[i], w = st.parentNode;
      st.classList.remove('cfx-med');
      st.classList.remove('cfx-a');
      if (w && w.classList && w.classList.contains('cfx-med-wrap')) {
        w.parentNode.insertBefore(st, w);
        w.parentNode.removeChild(w);
      }
    }
  }

  /* The shell is desktop-only. Below 1024px the DOM is left exactly as the page shipped it:
     no wrapper div, no extra classes, so the phone layout cannot move by a single pixel. */
  function desktop() {
    return !window.matchMedia || window.matchMedia('(min-width:1024px)').matches;
  }

  function tag() {
    var rtl = (document.documentElement.getAttribute('dir') === 'rtl');
    var en = !rtl && (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('en') === 0;
    var on = (rtl || en) && routeIsConsultation() && desktop();
    document.documentElement.classList.toggle('cfx-cons-desk', !!on);
    if (!on) { unwrapAll(); return; }
    var cur = activeTab();
    var cfg = (en ? RAIL_EN : RAIL)[cur];
    if (!cfg) { unwrapAll(); return; }
    if (document.querySelector('.cfx-med')) { markStep(); return; }
    var stacks = document.querySelectorAll('.dre-stack.dre-instrument');
    for (var i = 0; i < stacks.length; i++) {
      var st = stacks[i];
      if (st.getBoundingClientRect().height < 80) continue;
      var secs = st.querySelectorAll('section');
      if (!secs.length) continue;
      var head = secs[0].querySelector('.dre-h3');
      if (!head) continue;
      st.classList.add('cfx-med');
      secs[0].classList.add('cfx-a');
      wrap(st, cfg);
      break;
    }
    markStep();
  }

  function boot() { inject(); tag(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  addEventListener('load', boot);
  addEventListener('hashchange', boot);
  addEventListener('resize', tag);
  setInterval(tag, 600);
})();
