/* sPhoton v1.4 · U05-r02 Products Offscreen Photon Pause & Smooth 240ms Tab Transition */
(function () {
  var flows = document.querySelectorAll('section.spr-u05-flow');
  if (flows.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.dataset.paused = entry.isIntersecting ? 'false' : 'true';
      });
    }, { rootMargin: '120px 0px' });
    flows.forEach(function (sec) { io.observe(sec); });
  }

  var tabsWrap = document.querySelector('.f04-tabs');
  if (tabsWrap) {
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
      if (window.sprMotionV14) window.sprMotionV14.refresh(panel);
    });
    obs.observe(tabsWrap, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
  }
})();
