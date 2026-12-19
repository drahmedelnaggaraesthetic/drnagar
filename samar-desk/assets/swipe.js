/* «اسحبي» — swipe down/left from the top zone to close the desk.
   The gesture lives in each page (touch does not cross iframes) and the
   parent stage follows the finger, then snaps shut or back. Top zone only,
   so calendar drag / notebook typing / screen scroll never conflict. */
(function () {
  var start = null, active = false;
  function excluded(t) {
    return t.closest && t.closest('button,input,textarea,a,.item,.branches,.times,.chip,.day,.back,.go,#closeBtn');
  }
  addEventListener('pointerdown', function (e) {
    if (e.clientY > 118 || excluded(e.target)) { start = null; return; }
    start = { x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0 };
    active = false;
  }, { passive: true });
  addEventListener('pointermove', function (e) {
    if (!start) return;
    var dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!active) {
      if (dy > 10 && dy > Math.abs(dx) * 0.6) active = true;
      else if (dx < -14 && Math.abs(dx) > Math.abs(dy)) active = true;
      else if (Math.abs(dx) + Math.abs(dy) > 26) { start = null; return; }
      else return;
    }
    var now = performance.now(), dt = Math.max(1, now - start.lt);
    start.vx = (e.clientX - start.lx) / dt; start.vy = (e.clientY - start.ly) / dt;
    start.lx = e.clientX; start.ly = e.clientY; start.lt = now;
    parent.postMessage({ type: 'swipe-move', dx: Math.min(0, dx), dy: Math.max(0, dy) }, '*');
  }, { passive: true });
  function end(e) {
    if (!start) return;
    if (active) parent.postMessage({ type: 'swipe-end', dx: Math.min(0, e.clientX - start.x), dy: Math.max(0, e.clientY - start.y), vx: start.vx, vy: start.vy }, '*');
    start = null; active = false;
  }
  addEventListener('pointerup', end, { passive: true });
  addEventListener('pointercancel', end, { passive: true });
  /* lock pinch / double-tap zoom inside the desk: finger moves must never zoom the scene */
  ['gesturestart','gesturechange','gestureend'].forEach(function (t) {
    addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
  });
  addEventListener('touchmove', function (e) {
    if (e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  addEventListener('touchstart', function (e) {
    if (e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
  /* double-tap zoom guard (iOS ignores user-scalable=no) */
  var lastTouchEnd = 0;
  addEventListener('touchend', function (e) {
    var now = Date.now();
    if (now - lastTouchEnd <= 320 && !e.target.closest('input,textarea,button,a')) e.preventDefault();
    lastTouchEnd = now;
  }, { passive: false });
  /* stop the page rubber-banding while the swipe is active */
  addEventListener('touchmove', function (e) { if (active) e.preventDefault(); }, { passive: false });
})();
