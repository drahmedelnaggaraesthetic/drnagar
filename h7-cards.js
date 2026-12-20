/* journey cards (01/02/03) — one behaviour file, no markup strings, no whole-page observer.
   Mounts the <template id="h7-cards"> into the app's #journeys slot, once, and keeps the accordion. */
(function () {
  var MOUNTED = 'h7CardsMounted';

  function mount() {
    var tpl = document.getElementById('h7-cards');
    var slot = document.getElementById('journeys');
    if (!tpl || !slot) return false;
    if (slot.dataset.h7Cards === '1') return true;
    var node = tpl.content.firstElementChild.cloneNode(true);
    node.id = 'journeys';
    node.dataset.h7Cards = '1';
    slot.replaceWith(node);
    return true;
  }

  function closeAll() {
    var open = document.querySelectorAll('.dre-m3-card.open');
    for (var i = 0; i < open.length; i++) {
      open[i].classList.remove('open');
      open[i].setAttribute('aria-expanded', 'false');
    }
  }

  function toggle(card) {
    var was = card.classList.contains('open');
    closeAll();
    if (!was) {
      card.classList.add('open');
      card.setAttribute('aria-expanded', 'true');
      setTimeout(function () {
        try { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
      }, 80);
    }
  }

  document.addEventListener('click', function (e) {
    var card = e.target.closest && e.target.closest('.dre-m3-card');
    if (!card || (e.target.closest && e.target.closest('.dre-m3-tile'))) return;
    toggle(card);
  });

  document.addEventListener('keydown', function (e) {
    var card = e.target.closest && e.target.closest('.dre-m3-card');
    if (!card || (e.target.closest && e.target.closest('.dre-m3-tile'))) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(card); }
  });

  /* mount once at load, and again if the app re-renders the home (a route change) */
  if (!mount()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (mount() || tries > 40) clearInterval(t);
    }, 250);
  } else {
    var lastPath = location.pathname + location.hash;
    setInterval(function () {
      var now = location.pathname + location.hash;
      if (now !== lastPath) { lastPath = now; setTimeout(mount, 60); setTimeout(mount, 400); }
    }, 250);
  }
})();
