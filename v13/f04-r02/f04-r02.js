/* F04-r02 · Pure-compositor 1-shot photonic guide controller (0 idle rAF) */
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

  function reduced() {
    return (mq && mq.matches) || body.classList.contains('spr-reduced') || root.classList.contains('spr-reduced');
  }

  /* 1. Hero Optical Convergence — interactive branch + 1-shot intro */
  var arch = doc.getElementById('f04-arch');
  if (arch) {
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

    function activateBranch(idx, firePulse) {
      arch.setAttribute('data-active', String(idx));
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].setAttribute('aria-pressed', i === idx ? 'true' : 'false');
      }
      if (!firePulse || reduced()) return;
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
        var btn = nodes[idx];
        btn.addEventListener('click', function () { activateBranch(idx, true); });
        btn.addEventListener('mouseenter', function () {
          if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
            activateBranch(idx, true);
          }
        });
      })(i);
    }

    /* 1-shot intro convergence on first view */
    var introDone = false;
    function runIntro() {
      if (introDone || reduced()) return;
      introDone = true;
      for (var k = 0; k < orbs.length; k++) {
        orbs[k].classList.add('is-intro');
      }
      pulseCore(1150);
    }
    if ('IntersectionObserver' in window) {
      var ioHero = new IntersectionObserver(function (entries) {
        if (entries[0] && entries[0].isIntersecting) {
          runIntro();
          ioHero.disconnect();
        }
      }, { threshold: 0.25 });
      ioHero.observe(arch);
    } else {
      runIntro();
    }
  }

  /* 2. Flow 3 Steps — 1-shot propagation synced with step highlights */
  var flow = doc.getElementById('f04-flow');
  if (flow) {
    var steps = flow.querySelectorAll('.f04-step');
    var flowDone = false;
    function runFlow() {
      if (flowDone) return;
      flowDone = true;
      if (reduced()) {
        flow.classList.add('is-done');
        return;
      }
      var mobile = window.innerWidth <= 720;
      var stepMs = mobile ? 520 : 640;
      flow.classList.add('is-run');
      for (var s = 0; s < steps.length; s++) {
        (function (idx) {
          setTimeout(function () {
            if (reduced()) return;
            steps[idx].classList.add('is-lit');
            setTimeout(function () { steps[idx].classList.remove('is-lit'); }, stepMs + 160);
          }, idx * stepMs);
        })(s);
      }
      setTimeout(function () {
        flow.classList.remove('is-run');
        flow.classList.add('is-done');
      }, stepMs * 3 + 220);
    }
    if ('IntersectionObserver' in window) {
      var ioFlow = new IntersectionObserver(function (entries) {
        if (entries[0] && entries[0].isIntersecting) {
          runFlow();
          ioFlow.disconnect();
        }
      }, { threshold: 0.3 });
      ioFlow.observe(flow);
    } else {
      flow.classList.add('is-done');
    }
  }

  /* 3. Setup 3 Steps — 1-shot layer separation + bridge photon -> badges */
  var setup = doc.getElementById('f04-setup');
  if (setup) {
    var items = setup.querySelectorAll('.f04-setup__item');
    var setupDone = false;
    function runSetup() {
      if (setupDone || reduced()) return;
      setupDone = true;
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
    }
    if ('IntersectionObserver' in window) {
      var ioSetup = new IntersectionObserver(function (entries) {
        if (entries[0] && entries[0].isIntersecting) {
          runSetup();
          ioSetup.disconnect();
        }
      }, { threshold: 0.28 });
      ioSetup.observe(setup);
    }
  }
})();
