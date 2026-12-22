/* F07 · 1-shot sequential circuit pulse 01 -> 05 (instance-scoped, zero rAF) */
(() => {
  const instances = new WeakMap();
  const mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function isReduced() {
    return (
      document.documentElement.classList.contains('spr-reduced') ||
      document.body.classList.contains('spr-reduced') ||
      Boolean(mqReduce && mqReduce.matches)
    );
  }

  function isBlocked() {
    return document.hidden || Boolean(document.querySelector('dialog[open]'));
  }

  function initSection(root) {
    if (!root || instances.has(root)) return;
    if (!('IntersectionObserver' in window)) return;

    let observer = null;
    let done = false;

    const stop = () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    };

    const start = () => {
      if (done || observer || isReduced()) return;
      observer = new IntersectionObserver(
        (entries) => {
          if (done || isReduced() || isBlocked()) return;
          for (const entry of entries) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
              done = true;
              root.classList.add('is-flowing');
              stop();
              break;
            }
          }
        },
        { threshold: [0.35] }
      );
      observer.observe(root);
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    document.addEventListener('visibilitychange', onVisibility);
    if (mqReduce && mqReduce.addEventListener) mqReduce.addEventListener('change', onVisibility);

    start();

    instances.set(root, {
      dispose() {
        stop();
        document.removeEventListener('visibilitychange', onVisibility);
        if (mqReduce && mqReduce.removeEventListener) mqReduce.removeEventListener('change', onVisibility);
        instances.delete(root);
      },
    });
  }

  function initAll(container = document) {
    container.querySelectorAll('[data-spr-f07-road]').forEach(initSection);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initAll(), { once: true });
  } else {
    initAll();
  }

  window.sprF07 = {
    init: initAll,
    dispose(root) {
      const inst = instances.get(root);
      if (inst) inst.dispose();
    },
  };
})();
