/* J09 · 1-shot golden corner & photon node ignition (instance-scoped, zero rAF) */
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
    const items = [...root.querySelectorAll('.spr-j09__item')];
    if (!items.length || !('IntersectionObserver' in window)) return;

    let observer = null;
    const pending = new Set(items);

    const stop = () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    };

    const start = () => {
      if (observer || !pending.size || isReduced()) return;
      observer = new IntersectionObserver(
        (entries) => {
          if (isReduced() || isBlocked()) return;
          for (const entry of entries) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
              const el = entry.target;
              el.classList.add('is-ignited');
              pending.delete(el);
              observer.unobserve(el);
            }
          }
          if (!pending.size) stop();
        },
        { threshold: [0.45] }
      );
      pending.forEach((el) => observer.observe(el));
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
    container.querySelectorAll('[data-spr-j09]').forEach(initSection);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initAll(), { once: true });
  } else {
    initAll();
  }

  window.sprJ09 = {
    init: initAll,
    dispose(root) {
      const inst = instances.get(root);
      if (inst) inst.dispose();
    },
  };
})();
