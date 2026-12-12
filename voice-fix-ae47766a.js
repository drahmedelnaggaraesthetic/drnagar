/* drex voice playback fix — one shared element, Web Audio route, no first-tap stall.
   Scope: exactly the seven story files. Nothing else on the page is intercepted.
   Everything else on the page keeps the native Audio behaviour. */
(function () {
  if (window.__drexVoiceFix) return;
  window.__drexVoiceFix = 1;

  var NATIVE = window.Audio;
  var SHARED = null, AC = null, GAIN = null, ROUTED = false;
  var WARMED = false;

  /* exactly these seven files, nothing else on the page is touched */
  var VOICES = [
    '/assets/stories/morocco.mp3',
    '/assets/stories/belgium.mp3',
    '/assets/stories/saudi.mp3',
    '/assets/patient-experiences/recording-1.mp3',
    '/assets/patient-experiences/recording-2.mp3',
    '/assets/patient-experiences/recording-3.mp3',
    '/assets/patient-experiences/recording-4.mp3'
  ];

  function norm(u) {
    var s = String(u || '');
    try { s = new URL(s, location.href).pathname; } catch (e) { s = s.split('?')[0].split('#')[0]; }
    return s;
  }
  function isVoice(u) {
    var p = norm(u);
    for (var i = 0; i < VOICES.length; i++) if (VOICES[i] === p) return true;
    return false;
  }

  function shared() {
    if (SHARED) return SHARED;
    SHARED = new NATIVE();
    SHARED.preload = 'auto';
    SHARED.setAttribute('playsinline', '');
    SHARED.setAttribute('webkit-playsinline', '');
    return SHARED;
  }

  function route() {
    if (ROUTED) return true;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return false;
      AC = new C();
      var src = AC.createMediaElementSource(shared());
      GAIN = AC.createGain();
      GAIN.gain.value = 1;
      src.connect(GAIN);
      GAIN.connect(AC.destination);
      ROUTED = true;
      window.__drexAC = AC; window.__drexGain = GAIN;
      return true;
    } catch (e) {
      ROUTED = false;
      return false;
    }
  }

  window.Audio = function (src) {
    if (!isVoice(src)) return new NATIVE(src);
    var a = shared();
    var abs = String(src);
    if (a.getAttribute('src') !== abs) { a.setAttribute('src', abs); }
    return a;
  };

  var nativePlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (this === SHARED) {
      try {
        route();
        if (AC && AC.state === 'suspended') AC.resume();
      } catch (e) {}
    }
    return nativePlay.apply(this, arguments);
  };



  /* Guarantee: a deliberate tap the page marks as playing must actually play,
     even when the page's own handler skips it (the first tap does exactly that today). */
  var cur = -1;
  document.addEventListener('click', function (e) {
    var t = e.target;
    var cell = t && t.closest ? t.closest('.drex-cell') : null;
    if (!cell) return;
    var idx = +cell.dataset.i;
    setTimeout(function () {
      try {
        var a = shared();
        if (idx === cur && !cell.classList.contains('playing')) { cur = -1; return; }  /* tap again = stop */
        var url = VOICES[idx];
        if (!url) return;
        var chosen = norm(a.getAttribute('src') || '');
        /* Fail safe: only ever play the file the page itself chose, and only when it is
           the file this table expects. Anything else = stay silent, never guess. */
        if (chosen !== norm(url)) { window.__drexVoiceMismatch = (window.__drexVoiceMismatch || 0) + 1; return; }
        cur = idx;
        route();
        if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (err) {} }
        if (a.paused) {
          var p = a.play();
          if (p && p.catch) p.catch(function () {});
        }
      } catch (err) {}
    }, 0);
  }, true);

  /* warm metadata for the seven voices */


  function warm() {
    if (WARMED || !document.querySelector('.drex-cell')) return;
    WARMED = true;
    var k = 0;
    (function step() {
      if (k >= VOICES.length) return;
      var u = VOICES[k++];
      var first = (k === 1);
      try {
        var a = new NATIVE();
        /* the first voice gets its audio, not just its header: one file, so the first
           deliberate tap has nothing left to fetch. the other six stay metadata-only. */
        a.preload = first ? 'auto' : 'metadata';
        a.src = u;
        a.load();
        a.addEventListener(first ? 'canplaythrough' : 'loadedmetadata', function () {
          try { a.removeAttribute('src'); a.load(); } catch (e) {}
        });
      } catch (e) {}
      setTimeout(step, 420);
    })();
  }

  function ready() {
    if (warm()) return;
    var sec = document.querySelector('.drex-stats');
    if (sec && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        for (var i = 0; i < es.length; i++) {
          if (es[i].isIntersecting) { warm(); io.disconnect(); }
        }
      }, { rootMargin: '400px' });
      io.observe(sec);
    }
    setTimeout(warm, 3500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ready);
  } else { ready(); }
})();
