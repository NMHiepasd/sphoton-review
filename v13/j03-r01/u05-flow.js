/* sPhoton v1.4 · U05-r03 Products Smooth 240ms Tab Transition */
(function () {
  var tabsWrap = document.querySelector('.f04-tabs');
  if (!tabsWrap) return;
  var activeInitial = document.querySelector('.f04-panel:not([hidden])');
  var lastKey = activeInitial ? activeInitial.dataset.product : '';
  var obs = new MutationObserver(function () {
    var activeTab = tabsWrap.querySelector('.f04-tab[aria-selected="true"]');
    if (!activeTab) return;
    var key = activeTab.getAttribute('data-pick');
    if (!key || key === lastKey) return;
    lastKey = key;
    var panel = document.querySelector('.f04-panel[data-product="' + key + '"]');
    if (!panel) return;
    panel.classList.remove('spr-panel-enter');
    void panel.offsetWidth;
    panel.classList.add('spr-panel-enter');
    if (window.scrollY > 80) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    if (window.sprMotionV14) {
      requestAnimationFrame(function () {
        if (window.scrollY > 80) window.scrollTo({ top: 0, behavior: 'instant' });
        panel.querySelectorAll('[data-spr-reveal].is-in').forEach(function (el) {
          el.classList.remove('is-in');
        });
        var guidance = document.querySelector('#spr-product-guidance [data-spr-reveal].is-in');
        if (guidance) guidance.classList.remove('is-in');
        window.sprMotionV14.refresh(document);
      });
    }
  });
  obs.observe(tabsWrap, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
})();
