/* F04-r03 · 4-Product Switcher + Lazy Media + Calibrated Slow Photonic Guide */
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
  var activeCleanups = [];

  for (var p = 0; p < PRODUCTS.length; p++) {
    panels[PRODUCTS[p]] = doc.querySelector('.f04-panel[data-product="' + PRODUCTS[p] + '"]');
  }

  function reduced() {
    return (mq && mq.matches) || body.classList.contains('spr-reduced') || root.classList.contains('spr-reduced');
  }

  function paused() {
    return reduced() || doc.hidden || body.classList.contains('spr-drawer-open') || body.classList.contains('spr-locked');
  }

  function clearActive() {
    for (var i = 0; i < observers.length; i++) observers[i].disconnect();
    observers.length = 0;
    for (var j = 0; j < activeCleanups.length; j++) activeCleanups[j]();
    activeCleanups.length = 0;
  }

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
    /* 1. Hero Optical Architecture — 1.75s slow pulse + conditional 3s-rest breathing cycle */
    var arch = panel.querySelector('.f04-arch');
    if (arch) {
      var nodes = arch.querySelectorAll('.f04-node');
      var orbs = arch.querySelectorAll('.f04-orb');
      var core = arch.querySelector('.f04-core');
      var coreTimer = 0;
      var breathTimer = 0;
      var introTimer = 0;
      var userPicked = false;
      var inView = true;
      var breathIdx = 1;

      function pulseCore(delay) {
        if (!core || paused()) return;
        clearTimeout(coreTimer);
        coreTimer = setTimeout(function () {
          if (paused()) return;
          core.classList.remove('is-pulse');
          void core.offsetWidth;
          core.classList.add('is-pulse');
        }, delay);
      }

      var mobDesc = arch.querySelector('.f04-mobile-desc');

      function syncMobileDesc(idx) {
        if (!mobDesc || !nodes[idx]) return;
        var title = nodes[idx].querySelector('strong');
        var desc = nodes[idx].querySelector('span:last-child');
        if (title && desc) {
          mobDesc.textContent = '';
          var b = doc.createElement('strong');
          b.textContent = title.textContent + ': ';
          mobDesc.appendChild(b);
          mobDesc.appendChild(doc.createTextNode(desc.textContent));
        }
      }

      function activateBranch(idx, fire) {
        arch.setAttribute('data-active', String(idx));
        for (var i = 0; i < nodes.length; i++) {
          nodes[i].setAttribute('aria-pressed', i === idx ? 'true' : 'false');
        }
        syncMobileDesc(idx);
        if (!fire || paused()) return;
        var orb = orbs[idx];
        if (orb) {
          orb.classList.remove('is-intro', 'is-fire');
          void orb.getBoundingClientRect();
          orb.classList.add('is-fire');
          pulseCore(1350);
        }
      }

      function scheduleBreath(waitMs) {
        clearTimeout(breathTimer);
        if (userPicked || !inView || reduced()) return;
        breathTimer = setTimeout(function () {
          if (userPicked || !inView) return;
          if (!paused()) {
            activateBranch(breathIdx, true);
            breathIdx = (breathIdx + 1) % nodes.length;
          }
          scheduleBreath(4750); /* 1.75s travel + 3.0s calm rest */
        }, waitMs);
      }

      if (!arch.dataset.bound) {
        arch.dataset.bound = '1';
        for (var i = 0; i < nodes.length; i++) {
          (function (idx) {
            nodes[idx].addEventListener('click', function () {
              userPicked = true;
              clearTimeout(breathTimer);
              activateBranch(idx, true);
            });
            nodes[idx].addEventListener('mouseenter', function () {
              if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
                userPicked = true;
                clearTimeout(breathTimer);
                activateBranch(idx, true);
              }
            });
          })(i);
        }
      }

      /* Delay 350ms so user's eyes settle before intro convergence */
      if (!reduced()) {
        introTimer = setTimeout(function () {
          if (paused() || userPicked) return;
          for (var k = 0; k < orbs.length; k++) {
            orbs[k].classList.remove('is-intro', 'is-fire');
            void orbs[k].getBoundingClientRect();
            orbs[k].classList.add('is-intro');
          }
          pulseCore(1650);
          scheduleBreath(4800);
        }, 350);
      }

      if ('IntersectionObserver' in window) {
        var ioHero = new IntersectionObserver(function (entries) {
          inView = !!(entries[0] && entries[0].isIntersecting);
          arch.setAttribute('data-inview', inView ? '1' : '0');
          if (inView && !userPicked) scheduleBreath(3000);
          else clearTimeout(breathTimer);
        }, { threshold: 0.35 });
        ioHero.observe(arch);
        observers.push(ioHero);
      }

      activeCleanups.push(function () {
        clearTimeout(coreTimer);
        clearTimeout(breathTimer);
        clearTimeout(introTimer);
      });
    }

    /* 1b. Hero Left-Column Sync Slide: travels smoothly down to align bottom with right diagram */
    var heroGrid = panel.querySelector('.f04-hero__grid');
    var leftCol = heroGrid && heroGrid.children[0];
    var rightCol = heroGrid && heroGrid.children[1];
    if (leftCol && rightCol) {
      var maxShift = 0;
      var lastDy = -1;
      function measureShift() {
        if (window.innerWidth < 1100 || reduced()) {
          maxShift = 0;
          leftCol.style.transform = '';
          lastDy = 0;
          return;
        }
        maxShift = Math.max(0, Math.round(rightCol.offsetHeight - leftCol.offsetHeight));
        applyShift();
      }
      function applyShift() {
        if (maxShift <= 0 || window.innerWidth < 1100 || reduced()) {
          if (lastDy !== 0) { leftCol.style.transform = ''; lastDy = 0; }
          return;
        }
        var dy = Math.max(0, Math.min(maxShift, Math.round(window.scrollY * 0.78)));
        if (dy !== lastDy) {
          leftCol.style.transform = 'translate3d(0,' + dy + 'px,0)';
          lastDy = dy;
        }
      }
      measureShift();
      window.addEventListener('scroll', applyShift, { passive: true });
      window.addEventListener('resize', measureShift, { passive: true });
      activeCleanups.push(function () {
        window.removeEventListener('scroll', applyShift);
        window.removeEventListener('resize', measureShift);
        leftCol.style.transform = '';
      });
    }

    /* 2. Flow Optical Data Relay — 01 -> 02 -> 03 -> Feedback Loop + Hover/Tap Trigger */
    var flow = panel.querySelector('.f04-flow');
    if (flow) {
      var steps = flow.querySelectorAll('.f04-step');
      var conns = flow.querySelectorAll('.f04-conn');
      var fb = flow.querySelector('.f04-flow__fb');
      var flowTimers = [];
      var flowInView = false;
      var flowUserActive = false;
      var flowStarted = false;

      function clearFlowTimers() {
        for (var t = 0; t < flowTimers.length; t++) clearTimeout(flowTimers[t]);
        flowTimers.length = 0;
      }

      function pulseStep(idx, withConn) {
        if (paused() || !steps[idx]) return;
        steps[idx].classList.remove('is-lit');
        void steps[idx].offsetWidth;
        steps[idx].classList.add('is-lit');
        if (withConn && conns[idx]) {
          conns[idx].classList.remove('is-pulse');
          void conns[idx].offsetWidth;
          conns[idx].classList.add('is-pulse');
        }
        flowTimers.push(setTimeout(function () {
          steps[idx].classList.remove('is-lit');
          if (withConn && conns[idx]) conns[idx].classList.remove('is-pulse');
        }, 920));
      }

      function runFlowCycle(isAuto) {
        if (paused()) return;
        var stepMs = window.innerWidth <= 980 ? 740 : 820;
        for (var s = 0; s < steps.length; s++) {
          (function (idx) {
            flowTimers.push(setTimeout(function () {
              if (paused()) return;
              pulseStep(idx, true);
            }, idx * stepMs));
          })(s);
        }
        /* Closed-loop feedback pulse 03 -> 01 on desktop */
        if (fb && window.innerWidth > 980) {
          flowTimers.push(setTimeout(function () {
            if (paused()) return;
            fb.classList.remove('is-fb');
            void fb.offsetWidth;
            fb.classList.add('is-fb');
            flowTimers.push(setTimeout(function () { fb.classList.remove('is-fb'); }, 1400));
          }, steps.length * stepMs - 140));
        }
        /* Gentle desktop-only auto-repeat every ~5.4s while visible and idle */
        if (isAuto && window.innerWidth > 980) {
          flowTimers.push(setTimeout(function () {
            if (flowInView && !flowUserActive && !paused()) runFlowCycle(true);
          }, steps.length * stepMs + 4200));
        }
      }

      if (!flow.dataset.relayBound) {
        flow.dataset.relayBound = '1';
        for (var fs = 0; fs < steps.length; fs++) {
          (function (idx) {
            var triggerInteractive = function () {
              flowUserActive = true;
              clearFlowTimers();
              if (paused()) return;
              if (idx > 0 && conns[idx - 1]) {
                conns[idx - 1].classList.remove('is-pulse');
                void conns[idx - 1].offsetWidth;
                conns[idx - 1].classList.add('is-pulse');
                flowTimers.push(setTimeout(function () { conns[idx - 1].classList.remove('is-pulse'); }, 840));
              }
              pulseStep(idx, idx < conns.length);
            };
            steps[idx].addEventListener('click', triggerInteractive);
            steps[idx].addEventListener('mouseenter', function () {
              if (window.matchMedia && window.matchMedia('(hover: hover)').matches) triggerInteractive();
            });
          })(fs);
        }
      }

      if ('IntersectionObserver' in window) {
        var ioF = new IntersectionObserver(function (entries) {
          flowInView = !!(entries[0] && entries[0].isIntersecting);
          if (flowInView && !flowStarted) {
            flowStarted = true;
            flowTimers.push(setTimeout(function () { runFlowCycle(true); }, 240));
          } else if (flowInView && !flowUserActive && window.innerWidth > 980) {
            clearFlowTimers();
            flowTimers.push(setTimeout(function () { runFlowCycle(true); }, 2400));
          } else if (!flowInView) {
            clearFlowTimers();
          }
        }, { threshold: 0.42 });
        ioF.observe(flow);
        observers.push(ioF);
      }

      activeCleanups.push(clearFlowTimers);
    }

    /* 3. Setup Optical Blueprint Calibration — Sequential Spine + 3 Mini Blueprints + Hover/Tap Replay */
    var setup = panel.querySelector('.f04-setup');
    if (setup) {
      var items = setup.querySelectorAll('.f04-setup__item');
      var setupTimers = [];

      function clearSetupTimers() {
        for (var t = 0; t < setupTimers.length; t++) clearTimeout(setupTimers[t]);
        setupTimers.length = 0;
      }

      function pulseSetupItem(idx) {
        if (paused() || !items[idx]) return;
        items[idx].classList.remove('is-lit');
        void items[idx].offsetWidth;
        items[idx].classList.add('is-lit');
        setupTimers.push(setTimeout(function () {
          items[idx].classList.remove('is-lit');
        }, 1150));
      }

      if (!setup.dataset.bpBound) {
        setup.dataset.bpBound = '1';
        for (var si = 0; si < items.length; si++) {
          (function (idx) {
            items[idx].addEventListener('click', function () { pulseSetupItem(idx); });
            items[idx].addEventListener('mouseenter', function () {
              if (window.matchMedia && window.matchMedia('(hover: hover)').matches) pulseSetupItem(idx);
            });
          })(si);
        }
      }

      if (!setup.dataset.setupDone) {
        var runSetup = function () {
          if (setup.dataset.setupDone || reduced()) return;
          setup.dataset.setupDone = '1';
          setupTimers.push(setTimeout(function () {
            if (paused()) return;
            setup.classList.add('is-run');
            var delays = [520, 1140, 1760];
            for (var m = 0; m < items.length; m++) {
              (function (idx) {
                setupTimers.push(setTimeout(function () {
                  pulseSetupItem(idx);
                }, delays[idx] || 520));
              })(m);
            }
          }, 220));
        };
        if ('IntersectionObserver' in window) {
          var ioS = new IntersectionObserver(function (entries) {
            if (entries[0] && entries[0].isIntersecting) { runSetup(); ioS.disconnect(); }
          }, { threshold: 0.42 });
          ioS.observe(setup);
          observers.push(ioS);
        }
      }

      activeCleanups.push(clearSetupTimers);
    }
  }

  function showProduct(key, scrollTop, pushHash) {
    if (!panels[key]) key = 'workdone';
    clearActive();
    for (var i = 0; i < PRODUCTS.length; i++) {
      var k = PRODUCTS[i];
      if (panels[k]) panels[k].hidden = (k !== key);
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
