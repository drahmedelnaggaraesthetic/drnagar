(function () {
  /* The old top strip was retired. This stub only clears any leftover bar. */
  function clean() {
    var b = document.querySelector('.xmas-bar');
    if (b) b.remove();
    if (document.body && document.body.style.paddingTop) document.body.style.paddingTop = '';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', clean); else clean();
})();
