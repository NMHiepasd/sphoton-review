/* sPhoton v1.4 · U01 One-shot Section Reveal (< 40 lines, zero deps) */
(function () {
  var root = document.documentElement;
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('spr-m14-ready');

  function initReveal(scope) {
    var nodes = (scope || document).querySelectorAll('[data-spr-reveal]:not(.is-in)');
    if (!nodes.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    nodes.forEach(function (el) { io.observe(el); });
  }

  window.sprMotionV14 = {
    refresh: initReveal,
    replay: function () {
      document.querySelectorAll('[data-spr-reveal].is-in').forEach(function (el) {
        el.classList.remove('is-in');
      });
      initReveal(document);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initReveal(document); });
  } else {
    initReveal(document);
  }
})();
