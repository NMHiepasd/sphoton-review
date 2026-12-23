/* sPhoton v1.4 · U05 Products Smooth Tab Transition & Line Reveal Sync */
(function () {
  var tabsWrap = document.querySelector('.f04-tabs');
  var rowObserver = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        rowObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 }) : null;

  function observeRows(scope) {
    var rows = (scope || document).querySelectorAll('.spr-u05-row');
    rows.forEach(function (row) {
      if (!rowObserver) {
        row.classList.add('is-in');
        return;
      }
      row.classList.remove('is-in');
      rowObserver.observe(row);
    });
  }

  var initialPanel = document.querySelector('.f04-panel:not([hidden])');
  if (initialPanel) observeRows(initialPanel);

  if (tabsWrap) {
    var lastProduct = initialPanel ? initialPanel.dataset.product : '';
    var obs = new MutationObserver(function () {
      var activeTab = tabsWrap.querySelector('.f04-tab[aria-selected="true"]');
      if (!activeTab) return;
      var key = activeTab.getAttribute('data-pick');
      if (!key || key === lastProduct) return;
      lastProduct = key;
      var panel = document.querySelector('.f04-panel[data-product="' + key + '"]');
      if (!panel) return;
      panel.classList.remove('spr-panel-enter');
      void panel.offsetWidth;
      panel.classList.add('spr-panel-enter');
      observeRows(panel);
      if (window.sprMotionV14) window.sprMotionV14.refresh(panel);
    });
    obs.observe(tabsWrap, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
  }
})();
