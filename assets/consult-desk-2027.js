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
  + '@media (min-width:1024px){'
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
  + 'html.cfx-cons-desk .cfx-med .dre-chips{display:grid!important;grid-template-columns:1fr 1fr;'
  + 'gap:12px;max-width:360px}'
  + 'html.cfx-cons-desk .cfx-med .dre-chip{justify-content:center!important;min-height:48px!important;'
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
    return p.indexOf('/consultation') === 0 || location.hash.indexOf('consultation') > -1;
  }

  function tag() {
    var rtl = (document.documentElement.getAttribute('dir') === 'rtl');
    var on = rtl && routeIsConsultation();
    document.documentElement.classList.toggle('cfx-cons-desk', !!on);
    if (!on) return;
    var stacks = document.querySelectorAll('.dre-stack.dre-instrument');
    for (var i = 0; i < stacks.length; i++) {
      var st = stacks[i];
      if (st.classList.contains('cfx-med')) continue;
      var secs = st.querySelectorAll('section');
      if (secs.length < 3) continue;
      var head = secs[0].querySelector('.dre-h3');
      if (!head || head.textContent.indexOf('البيانات الشخصية') < 0) continue;
      st.classList.add('cfx-med');
      secs[0].classList.add('cfx-a');
    }
  }

  function boot() { inject(); tag(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  addEventListener('load', boot);
  addEventListener('hashchange', boot);
  setInterval(tag, 600);
})();
