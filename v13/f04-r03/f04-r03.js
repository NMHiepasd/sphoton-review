/* F04-r03 · 4-Product Switcher + Lazy Media + Pure-Compositor 1-Shot Photonic Guide */
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var PRODUCTS = ['workdone', 'ecom', 'chat', 'smartclinic'];
  var tabs = doc.querySelectorAll('.f04-tab[data-pick]');
  var panels = {};
  var observers = [];

  for (var p = 0; p < PRODUCTS.length; p++) {
    panels[PRODUCTS[p]] = doc.querySelector('.f04-panel[data-product="' + PRODUCTS[p] + '"]');
  }

  function reduced() {
    return (mq && mq.matches) || body.classList.contains('spr-reduced') || root.classList.contains('spr-reduced');
  }

  function clearObservers() {
    for (var i = 0; i < observers.length; i++) observers[i].disconnect();
    observers.length = 0;
  }

  /* Hydrate lazy images only inside the active product panel */
  function hydrateMedia(panel) {
    var imgs = panel.querySelectorAll('img[data-src]');
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      if (im.getAttribute('data-srcset')) {
        im.setAttribute('srcset', im.getAttribute('data-srcset'));
        im.removeAttribute('data-srcset');
      }
      im.setAttribute('src', im.getAttribute('data-src'));
      im.removeAttribute('data-src');
    }
  }

  function initPanelMotion(panel) {
    /* 1. Hero Optical Architecture */
    var arch = panel.querySelector('.f04-arch');
    if (arch && !arch.dataset.bound) {
      arch.dataset.bound = '1';
      var nodes = arch.querySelectorAll('.f04-node');
      var orbs = arch.querySelectorAll('.f04-orb');
      var core = arch.querySelector('.f04-core');
      var coreTimer = 0;

      function pulseCore(delay) {
        if (!core || reduced()) return;
        clearTimeout(coreTimer);
        coreTimer = setTimeout(function () {
          core.classList.remove('is-pulse');
          void core.offsetWidth;
          core.classList.add('is-pulse');
        }, delay);
      }

      function activateBranch(idx, fire) {
        arch.setAttribute('data-active', String(idx));
        for (var i = 0; i < nodes.length; i++) {
          nodes[i].setAttribute('aria-pressed', i === idx ? 'true' : 'false');
        }
        if (!fire || reduced()) return;
        var orb = orbs[idx];
        if (orb) {
          orb.classList.remove('is-intro', 'is-fire');
          void orb.getBoundingClientRect();
          orb.classList.add('is-fire');
          pulseCore(820);
        }
      }

      for (var i = 0; i < nodes.length; i++) {
        (function (idx) {
          nodes[idx].addEventListener('click', function () { activateBranch(idx, true); });
          nodes[idx].addEventListener('mouseenter', function () {
            if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
              activateBranch(idx, true);
            }
          });
        })(i);
      }
      arch._runIntro = function () {
        if (arch.dataset.introDone || reduced()) return;
        arch.dataset.introDone = '1';
        for (var k = 0; k < orbs.length; k++) orbs[k].classList.add('is-intro');
        pulseCore(1150);
      };
    }
    if (arch && arch._runIntro) arch._runIntro();

    /* 2. Flow 3 Cards + 2 Optical Connectors (1-shot) */
    var flow = panel.querySelector('.f04-flow');
    if (flow && !flow.dataset.flowDone) {
      var steps = flow.querySelectorAll('.f04-step');
      var conns = flow.querySelectorAll('.f04-conn');
      var runFlow = function () {
        if (flow.dataset.flowDone) return;
        flow.dataset.flowDone = '1';
        if (reduced()) return;
        var stepMs = window.innerWidth <= 980 ? 520 : 620;
        for (var s = 0; s < steps.length; s++) {
          (function (idx) {
            setTimeout(function () {
              if (reduced()) return;
              steps[idx].classList.add('is-lit');
              if (conns[idx]) conns[idx].classList.add('is-pulse');
              setTimeout(function () {
                steps[idx].classList.remove('is-lit');
                if (conns[idx]) conns[idx].classList.remove('is-pulse');
              }, stepMs + 140);
            }, idx * stepMs);
          })(s);
        }
      };
      if ('IntersectionObserver' in window) {
        var ioF = new IntersectionObserver(function (entries) {
          if (entries[0] && entries[0].isIntersecting) { runFlow(); ioF.disconnect(); }
        }, { threshold: 0.25 });
        ioF.observe(flow);
        observers.push(ioF);
      }
    }

    /* 3. Setup Layer Separation + Bridge Pulse -> Badges (1-shot) */
    var setup = panel.querySelector('.f04-setup');
    if (setup && !setup.dataset.setupDone) {
      var items = setup.querySelectorAll('.f04-setup__item');
      var runSetup = function () {
        if (setup.dataset.setupDone || reduced()) return;
        setup.dataset.setupDone = '1';
        setup.classList.add('is-run');
        var delays = [480, 780, 1080];
        for (var m = 0; m < items.length; m++) {
          (function (idx) {
            setTimeout(function () {
              if (reduced()) return;
              items[idx].classList.add('is-lit');
              setTimeout(function () { items[idx].classList.remove('is-lit'); }, 620);
            }, delays[idx] || 480);
          })(m);
        }
      };
      if ('IntersectionObserver' in window) {
        var ioS = new IntersectionObserver(function (entries) {
          if (entries[0] && entries[0].isIntersecting) { runSetup(); ioS.disconnect(); }
        }, { threshold: 0.25 });
        ioS.observe(setup);
        observers.push(ioS);
      }
    }
  }

  function showProduct(key, scrollTop, pushHash) {
    if (!panels[key]) key = 'workdone';
    clearObservers();
    for (var i = 0; i < PRODUCTS.length; i++) {
      var k = PRODUCTS[i];
      var isCur = k === key;
      if (panels[k]) panels[k].hidden = !isCur;
    }
    for (var t = 0; t < tabs.length; t++) {
      tabs[t].setAttribute('aria-selected', tabs[t].getAttribute('data-pick') === key ? 'true' : 'false');
    }
    var cur = panels[key];
    hydrateMedia(cur);
    initPanelMotion(cur);
    if (pushHash && history.replaceState) {
      history.replaceState(null, '', '#' + key);
    }
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' });
    }
  }

  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function () {
      showProduct(this.getAttribute('data-pick'), false, true);
    });
  }

  doc.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest && e.target.closest('.f04-other__card[data-pick]');
    if (btn) showProduct(btn.getAttribute('data-pick'), true, true);
  });

  var initial = (location.hash || '').replace(/^#/, '');
  showProduct(panels[initial] ? initial : 'workdone', false, false);
})();
