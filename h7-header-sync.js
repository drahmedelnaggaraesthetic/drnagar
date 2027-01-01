/* In a route document the app draws its own masthead, without the search button and the
   Samar avatar that the home document has, and with the shorter CTA label. While the shell
   is on screen (the route is the home) this puts the home's three pieces back, wired to the
   app's own openers. When the shell is hidden everything it added is removed again. */
(function () {
  var CTA = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0
    ? 'Book a consultation ↗' : 'احجز استشارة ↗';

  function shellOn() {
    var S = document.getElementById('h7-shell');
    return !!S && getComputedStyle(S).display !== 'none';
  }

  function mark() {
    /* the shell being on screen is the only state in which the home is drawn inside a
       route document; the route document still carries the old home stack, which must
       not come back in that state (it shifted the page by 331px after a back navigation) */
    var on = shellOn();
    var root = document.documentElement;
    if (root.getAttribute('data-h7shell') !== (on ? 'on' : 'off')) root.setAttribute('data-h7shell', on ? 'on' : 'off');
  }

  function ensure() {
    mark();
    var hd = document.querySelector('header.dre-masthead');
    if (!hd) return;
    var line = hd.querySelector('.dre-brandline');
    var dsr = document.getElementById('dsr-ico');
    var smr = document.getElementById('smr-hbtn');
    var cta = hd.querySelector('.dre-brandcta');

    if (shellOn()) {
      /* the shell carries its own #smr-vn inside the cover frame (it is part of the figure's
         layout); only the app's copy outside the shell is the dock that has to step aside */
      var S0 = document.getElementById('h7-shell');
      var vns = document.querySelectorAll('#smr-vn');
      for (var vi = 0; vi < vns.length; vi++) {
        var vn = vns[vi];
        if (S0 && S0.contains(vn)) {
          /* the shell's own copy: hide it without collapsing the figure it sits in */
          if (vn.dataset.h7vis !== '1') { vn.dataset.h7vis = '1'; vn.style.setProperty('visibility','hidden','important'); }
          continue;
        }
        if (vn.dataset.h7hid !== '1') { vn.dataset.h7hid = '1'; vn.dataset.h7d = vn.style.display || ''; vn.style.setProperty('display','none','important'); }
      }
      if (!dsr && line) {
        var b = document.createElement('button');
        b.type = 'button';
        b.id = 'dsr-ico';
        b.className = 'dsr-ico';
        b.setAttribute('aria-label', 'ابحث عن إجراء أو سؤال');
        b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="M16 16l4.5 4.5"></path></svg>';
        b.dataset.h7 = '1';
        b.addEventListener('click', function () {
          if (window.DreSearch && typeof window.DreSearch.open === 'function') window.DreSearch.open();
        });
        line.insertBefore(b, line.querySelector('.dre-chips') || null);
        dsr = b;
      }
      if (!smr && line) {
        var s = document.createElement('button');
        s.type = 'button';
        s.id = 'smr-hbtn';
        s.className = 'dsr-ico smr-hbtn';
        s.setAttribute('aria-label', 'افتح سمر، مرافقتك الذكية');
        s.setAttribute('aria-expanded', 'false');
        s.innerHTML = '<img src="/samar/samar.png" alt=""><span class="smr-dot"></span>';
        s.dataset.h7 = '1';
        s.addEventListener('click', function () {
          if (typeof window.__samarToggle === 'function') window.__samarToggle();
        });
        if (dsr && dsr.parentNode === line) line.insertBefore(s, dsr.nextSibling);
        else line.insertBefore(s, line.querySelector('.dre-chips') || null);
        smr = s;
      }
      if (cta && cta.dataset.h7 !== '1') {
        cta.dataset.h7 = '1';
        cta.dataset.h7t = cta.textContent;
        cta.textContent = CTA;
      }
    } else {
      var vns2 = document.querySelectorAll('#smr-vn');
      for (var vj = 0; vj < vns2.length; vj++) {
        var vn2 = vns2[vj];
        if (vn2.dataset.h7hid === '1') { vn2.style.removeProperty('display'); if (vn2.dataset.h7d) vn2.style.display = vn2.dataset.h7d; delete vn2.dataset.h7hid; }
        if (vn2.dataset.h7vis === '1') { vn2.style.removeProperty('visibility'); delete vn2.dataset.h7vis; }
      }
      if (dsr && dsr.dataset.h7 === '1') dsr.remove();
      if (smr && smr.dataset.h7 === '1') smr.remove();
      if (cta && cta.dataset.h7 === '1') {
        if (cta.dataset.h7t) cta.textContent = cta.dataset.h7t;
        delete cta.dataset.h7;
      }
    }
  }

  setInterval(ensure, 250);
  if (document.readyState !== 'loading') ensure();
  else document.addEventListener('DOMContentLoaded', ensure);
})();
