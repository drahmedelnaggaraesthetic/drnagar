/* Christmas 2026 top announcement bar - links to the standalone December experience.
   Self-contained module: injects own DOM + CSS, persistent re-injection (SPA wipes late nodes). */
(function () {
  'use strict';
  var H = 46;
  var CSS =
    '.xmas-bar{position:fixed;top:0;left:0;right:0;z-index:99998;display:flex;align-items:center;justify-content:center;min-height:' + H + 'px;padding:8px 44px;background:#0b0703;border-bottom:1px solid rgba(211,175,109,.28);text-decoration:none;-webkit-tap-highlight-color:transparent;box-sizing:border-box}' +
    '.xmas-bar span{font-family:"Cairo","GT America",sans-serif;font-weight:700;font-size:12.5px;line-height:1.65;color:#d3af6d;text-align:center}' +
    '.xmas-bar em{font-style:normal;color:#ede4d2;font-weight:500}' +
    '.xmas-bar .xarr{color:#d3af6d;margin:0 2px}' +
    '.xmas-x{position:absolute;top:50%;inset-inline-end:10px;transform:translateY(-50%);width:28px;height:28px;border:1px solid rgba(211,175,109,.3);border-radius:50%;background:transparent;color:#9b8f78;font-size:13px;line-height:1;cursor:pointer;font-family:inherit}';

  var T = {
    ar: { html: 'بدون عروض آخر السنة.. <em>رسالة خاصة من د. أحمد النجار عن خطتك في 2027</em> · اقرأ الرسالة <span class="xarr">←</span>', href: '/christmas/' },
    en: { html: 'No year-end flash sales.. <em>A personal note from Dr. Ahmed Elnajar about your 2027 plan</em> · Read the letter <span class="xarr">→</span>', href: '/en/christmas/' }
  };

  function dismissed() { try { return sessionStorage.getItem('xmasbar1') === '1'; } catch (e) { return false; } }

  function build() {
    var lang = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
    var t = T[lang];
    if (!document.getElementById('xmas-bar-style')) {
      var st = document.createElement('style');
      st.id = 'xmas-bar-style';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var a = document.createElement('a');
    a.className = 'xmas-bar';
    a.href = t.href;
    a.innerHTML = '<span>' + t.html + '</span>';
    var x = document.createElement('button');
    x.className = 'xmas-x';
    x.setAttribute('aria-label', 'close');
    x.textContent = '×';
    x.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      try { sessionStorage.setItem('xmasbar1', '1'); } catch (err) {}
      teardown();
    });
    a.appendChild(x);
    return a;
  }

  function teardown() {
    var b = document.querySelector('.xmas-bar');
    if (b) b.remove();
    document.body.style.paddingTop = '';
  }

  function inject() {
    if (dismissed()) { teardown(); return true; }
    if (document.querySelector('.xmas-bar')) return true;
    if (!document.body) return false;
    var el = build();
    document.body.appendChild(el);
    var pad = function () {
      var b = document.querySelector('.xmas-bar');
      if (b) document.body.style.paddingTop = b.getBoundingClientRect().height + 'px';
    };
    pad();
    setTimeout(pad, 600);
    window.addEventListener('resize', pad);
    return true;
  }

  function watch() {
    inject();
    var mo = new MutationObserver(function () {
      if (dismissed()) { teardown(); return; }
      if (!document.querySelector('.xmas-bar')) inject();
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setInterval(function () {
      if (!dismissed() && !document.querySelector('.xmas-bar')) inject();
    }, 2000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', watch);
  } else {
    watch();
  }
})();
