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
    for (const node of panel.querySelectorAll('[data-hero-src]')) {
      node.setAttribute(node.tagName==='SOURCE'?'srcset':'src',node.dataset.heroSrc);
      node.removeAttribute('data-hero-src');
    }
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


  function recruitment(el){
 if(!el || !el.querySelector('.wf-pause')) return;
 const ctl=new AbortController(), signal=ctl.signal, btn=el.querySelector('.wf-pause');
 const images=[...el.querySelectorAll('.image')], visible=new Set();
 let timer=0, scrolling=false, hold=false;
 function sync(){
   const ok=!reduced()&&!paused()&&!document.hidden&&!doc.querySelector('dialog[open]');
   btn.hidden=reduced();
   el.toggleAttribute('data-play',ok&&!hold&&!scrolling&&visible.size>0);
 }
 const io=new IntersectionObserver(entries=>{
   for(const e of entries){
     const on=e.intersectionRatio>=.48;
     if(on)visible.add(e.target);else visible.delete(e.target);
     e.target.toggleAttribute('data-seen',on);
   }
   sync()
 },{threshold:[0,.48]});
 images.forEach(i=>io.observe(i));
 btn.addEventListener('click',()=>{
   hold=!hold;
   btn.textContent=hold?'▶':'Ⅱ';
   btn.setAttribute('aria-label',hold?'Tiếp tục mô phỏng':'Tạm dừng mô phỏng');sync();
 },{signal});
 const mo=new MutationObserver(sync);
 for(const n of [root,body,...doc.querySelectorAll('dialog')])mo.observe(n,{attributes:true,attributeFilter:['class','open']});
 doc.addEventListener('visibilitychange',sync,{signal});
 mq?.addEventListener('change',sync,{signal});
 let last=scrollY;
 window.addEventListener('scroll',()=>{
   const delta=Math.abs(scrollY-last);last=scrollY;
   if(!visible.size&&!scrolling)return;
   if(delta>24&&!scrolling){scrolling=true;sync()}
   if(scrolling){clearTimeout(timer);timer=setTimeout(()=>{scrolling=false;sync()},160)}
 },{passive:true,signal});
 sync();
 activeCleanups.push(()=>{ctl.abort();io.disconnect();mo.disconnect();clearTimeout(timer);el.removeAttribute('data-play');btn.hidden=true});
}

  function adoption(el){
 const ctl=new AbortController(),signal=ctl.signal, mobile=matchMedia('(max-width:900px)');
 const all=s=>[...el.querySelectorAll(s)], items=all('li'), scenes=all('figure'), stop=el.querySelector('.spr-roadmap-stop'), deck=el.querySelector('.spr-roadmap-deck');
 let idx=0,hold=false,pick=false,stage=0,hover=0,scroll=0,fast=false,last=scrollY,visible=new Map();
 function paint(i){
  idx=i;
  items.forEach((e,j)=>{
   e.classList.toggle('on',j===i);
   const key=e.querySelector('button');
   key.disabled=mobile.matches;
   key.setAttribute('aria-pressed',String(i===j));
  });
  scenes.forEach((e,j)=>e.classList.toggle('active',j%3===i));
 }
 function sync(){
  clearTimeout(stage);
  const small=mobile.matches;
  let showing=(visible.get(deck)||0)>=.4;
  if(small){
   let best=0,index=-1;
   scenes.slice(3).forEach((e,j)=>{let v=visible.get(e)||0;if(v>best){best=v;index=j}});
   showing=best>=.38;
   if(showing&&idx!==index)paint(index);
  }
  const live=showing&&!paused()&&!fast&&!hold&&!doc.querySelector('dialog[open]');
  stop.hidden=reduced();
  el.toggleAttribute('data-play',live);
  if(live&&!small&&!pick)stage=setTimeout(()=>{paint((idx+1)%3);sync()},[3000,4300,8300][idx]);
 }
 function choose(i){clearTimeout(hover);pick=true;paint(i);sync()}
 function release(){clearTimeout(hover);pick=false;sync()}
 items.forEach((e,i)=>{
  e.addEventListener('pointerenter',ev=>{if(!mobile.matches&&ev.pointerType==='mouse'){clearTimeout(hover);hover=setTimeout(()=>choose(i),300)}},{signal});
  e.addEventListener('pointerleave',()=>clearTimeout(hover),{signal});
  e.querySelector('button').addEventListener('click',()=>choose(i),{signal});
 });
 const list=el.querySelector('ol');
 list.addEventListener('pointerleave',()=>{if(!list.contains(doc.activeElement))release()},{signal});
 list.addEventListener('focusout',e=>{if(!list.contains(e.relatedTarget))release()},{signal});
 stop.addEventListener('click',()=>{
  hold=!hold;stop.textContent=hold?'▶':'Ⅱ';stop.setAttribute('aria-label',el.matches('.spr-r7')?doc.querySelector('main').dataset[hold?'resume':'pause']:hold?'Tiếp tục lộ trình':'Tạm dừng lộ trình');release()
 },{signal});
 const io=new IntersectionObserver(es=>{for(const e of es)visible.set(e.target,e.intersectionRatio);sync()},{threshold:[0,.38,.4,.6,.8,1]});
 let middle,resize;
 function watch(){middle?.disconnect();middle=new IntersectionObserver(es=>{for(const e of es)visible.set(e.target,e.intersectionRatio);sync()},{rootMargin:`-${Math.round(innerHeight*.29)}px 0px -${Math.round(innerHeight*.29)}px 0px`,threshold:[0,.38,.6,.8,1]});
 scenes.slice(3).forEach(e=>middle.observe(e))}
 io.observe(deck);watch();window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(watch,180)},{signal});
 mobile.addEventListener('change',()=>{paint(0);release()},{signal});
 mq?.addEventListener('change',sync,{signal});doc.addEventListener('visibilitychange',sync,{signal});
 const mo=new MutationObserver(sync);
 for(const n of [root,body,...doc.querySelectorAll('dialog')])mo.observe(n,{attributes:true,attributeFilter:['class','open']});
 window.addEventListener('scroll',()=>{
  let delta=Math.abs(scrollY-last);last=scrollY;
  if(!fast&&delta>24&&el.hasAttribute('data-play')){fast=true;sync()}
  if(fast){clearTimeout(scroll);scroll=setTimeout(()=>{fast=false;sync()},155)}
 },{signal,passive:true});
 if(el.matches('.spr-r7')){stop.textContent='Ⅱ';stop.setAttribute('aria-label',doc.querySelector('main').dataset.pause)}
 paint(0);sync();
 activeCleanups.push(()=>{ctl.abort();io.disconnect();middle.disconnect();mo.disconnect();[stage,scroll,hover,resize].forEach(clearTimeout);el.removeAttribute('data-play');stop.hidden=true})
}

  function workdone(el) {
    const map=el.querySelector('.wd-map'), stop=el.querySelector('.wd-stop');
    const ctl=new AbortController(), signal=ctl.signal;
    let inView=false, fast=false, timer=0, lastY=scrollY, lastTime=performance.now();
    function sync(){
      const enabled=!reduced()&&inView&&!paused()&&!doc.querySelector('dialog[open]');
      el.toggleAttribute('data-controls',!reduced());
      el.toggleAttribute('data-live',enabled&&!fast);
      el.toggleAttribute('data-running',enabled&&!fast&&!el.hasAttribute('data-hold'));
    }
    stop.addEventListener('click',()=>{
      const hold=el.toggleAttribute('data-hold');
      stop.textContent=hold?'▶':'Ⅱ';
      stop.title=hold?(stop.dataset.resume||'Tiếp tục dòng photon'):(stop.dataset.pause||'Tạm dừng dòng photon');
      stop.setAttribute('aria-label',stop.title);
      sync();
    },{signal});
    function onScroll(){
      const now=performance.now(),dy=Math.abs(scrollY-lastY);
      if(inView&&!fast&&dy>=22&&dy/Math.max(16,now-lastTime)>1.12){
        fast=true;sync();
      }
      lastTime=now;lastY=scrollY;
      if(fast){
        clearTimeout(timer);
        timer=setTimeout(()=>{fast=false;sync()},155);
      }
    }
    window.addEventListener('scroll',onScroll,{signal,passive:true});
    const observer=new IntersectionObserver(entries=>{
      inView=entries.at(-1).intersectionRatio>=.35;sync()
    },{threshold:[0,.35]});
    observer.observe(map);
    const state=new MutationObserver(sync);
    for(const node of [root,body])state.observe(node,{attributes:true,attributeFilter:['class']});
    doc.querySelectorAll('dialog').forEach(d=>state.observe(d,{attributes:true,attributeFilter:['open']}));
    doc.addEventListener('visibilitychange',sync,{signal});
    mq?.addEventListener('change',sync,{signal});
    sync();
    activeCleanups.push(()=>{ctl.abort();clearTimeout(timer);el.removeAttribute("data-live");observer.disconnect();state.disconnect();
      el.removeAttribute('data-running');el.removeAttribute('data-controls')});
  }

function productSignals(panel){
 const figures=[...panel.querySelectorAll('.spr-f5-figure')],button=panel.querySelector('.spr-f5-stop');
 const ctl=new AbortController(),signal=ctl.signal,seen=new Set();
 let hold=false;
 function sync(){
   button.hidden=reduced();
   for(const f of figures)f.toggleAttribute('data-live',seen.has(f.querySelector('.wd-map')||f)&&!paused()&&!hold&&!doc.querySelector('dialog[open]'));
 }
 const io=new IntersectionObserver(es=>{for(const e of es){if(e.intersectionRatio>=.38)seen.add(e.target);else seen.delete(e.target)}sync()},{threshold:[0,.38]});
 figures.forEach(f=>io.observe(f.querySelector('.wd-map')||f));
 const state=new MutationObserver(sync);
 for(const n of [root,body,...doc.querySelectorAll('dialog')])state.observe(n,{attributes:true,attributeFilter:['open','class']});
 const label=doc.querySelector('main').dataset;
 function control(){button.textContent=hold?'▶':'Ⅱ';button.setAttribute('aria-label',hold?label.resume:label.pause);sync()}
 button.addEventListener('click',()=>{hold=!hold;control()},{signal});
 doc.addEventListener('visibilitychange',sync,{signal});mq?.addEventListener('change',sync,{signal});control();
 activeCleanups.push(()=>{ctl.abort();io.disconnect();state.disconnect();figures.forEach(f=>f.removeAttribute('data-live'));button.hidden=true});
}
function adaptLinks(key){
 const hash=location.hash.slice(1);
 const anchor=hash?doc.getElementById(hash):null;
 const frag=anchor?.closest('.f04-panel')===panels[key]&&(['chat','ecom','smartclinic'].includes(key)||anchor.matches('.spr-portfolio'))?hash:key;
 doc.querySelectorAll('a[hreflang]').forEach(a=>a.hash=frag);
 doc.querySelector('.f04-invite-wrap [data-spr-consult]').dataset.sprNeed='product-'+key;
}
window.addEventListener('hashchange',()=>{const current=doc.querySelector('.f04-panel:not([hidden])');if(current)adaptLinks(current.dataset.product)});


  function sampleFlow(el){
 if(!el || !el.querySelector('.wf-pause')) return;
 const ctl=new AbortController(), signal=ctl.signal, btn=el.querySelector('.wf-pause');
 const images=[...el.querySelectorAll('.image')], visible=new Map();
 const labels=doc.querySelector('main').dataset;btn.setAttribute('aria-label',labels.pause);btn.textContent='Ⅱ';let timer=0, scrolling=false, hold=false;
 function sync(){
   const ok=!reduced()&&!paused()&&!document.hidden&&!doc.querySelector('dialog[open]');
   btn.hidden=reduced();
   el.toggleAttribute('data-play',ok&&!hold&&!scrolling&&visible.size>0);
 }
 const io=new IntersectionObserver(entries=>{
   for(const e of entries){
     const on=e.intersectionRatio>=.48;
     if(on)visible.set(e.target,e.intersectionRatio);else visible.delete(e.target);

   }
   choose();sync()
 },{threshold:[0,.48,.6,.8,.95,1]});
 function choose(){
   let best=null,min=Infinity;
   if(innerWidth<=850)for(const item of visible.keys()){
     const r=item.getBoundingClientRect(),distance=Math.abs(r.top+r.height/2-innerHeight/2);
     if(distance<min){min=distance;best=item}
   }
   for(const i of images)i.toggleAttribute('data-seen',innerWidth>850?visible.has(i):i===best);
 }
 window.addEventListener('resize',choose,{signal});
 images.forEach(i=>io.observe(i));
 btn.addEventListener('click',()=>{
   hold=!hold;
   btn.textContent=hold?'▶':'Ⅱ';
   btn.setAttribute('aria-label',hold?labels.resume:labels.pause);sync();
 },{signal});
 const mo=new MutationObserver(sync);
 for(const n of [root,body,...doc.querySelectorAll('dialog')])mo.observe(n,{attributes:true,attributeFilter:['class','open']});
 doc.addEventListener('visibilitychange',sync,{signal});
 mq?.addEventListener('change',sync,{signal});
 let last=scrollY;
 window.addEventListener('scroll',()=>{
   const delta=Math.abs(scrollY-last);last=scrollY;
   if(!visible.size&&!scrolling)return;
   if(delta>24&&!scrolling){scrolling=true;sync()}
   clearTimeout(timer);timer=setTimeout(()=>{scrolling=false;choose();sync()},160)
 },{passive:true,signal});
 sync();
 activeCleanups.push(()=>{ctl.abort();io.disconnect();mo.disconnect();clearTimeout(timer);el.removeAttribute('data-play');btn.hidden=true});
}

function initPanelMotion(panel) {
    if(panel.classList.contains("spr-f5")){if(window.IntersectionObserver){productSignals(panel);sampleFlow(panel.querySelector(".board"));adoption(panel.querySelector(".spr-r7"));}return;}
    const system=panel.querySelector('.wd-system');
    if(system && window.IntersectionObserver)workdone(system);
    const local=new AbortController();
    activeCleanups.push(()=>local.abort());
    function bind(node,type,fn){node.addEventListener(type,fn,{signal:local.signal})}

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

      {
        for (var i = 0; i < nodes.length; i++) {
          (function (idx) {
            bind(nodes[idx],'click', function () {
              userPicked = true;
              clearTimeout(breathTimer);
              activateBranch(idx, true);
            });
            bind(nodes[idx],'mouseenter', function () {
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
    if (!system && leftCol && rightCol) {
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

    /* 2. Flow Borderless Open Photonic Flow (H14 DNA) — Viewport-gated + Interactive 3-Column Sync */
    const wf=panel.querySelector('#f04-flow-workdone');if(wf&&window.IntersectionObserver)recruitment(wf);
    var flow = panel.querySelector('.f04-flow');
    if (flow) {
      var topo = flow.querySelector('.f04-openflow');
      var steps = flow.querySelectorAll('.f04-step');
      var clusters = topo ? topo.querySelectorAll('.f04-of-node') : [];
      var flowTimer = 0;
      var flowInView = false;
      var flowUserPicked = false;
      var flowIdx = 0;

      function setFlowActive(idx) {
        flowIdx = idx;
        if (topo) topo.setAttribute('data-active', String(idx));
        for (var s = 0; s < steps.length; s++) {
          if (s === idx) {
            steps[s].classList.remove('is-lit');
            void steps[s].offsetWidth;
            steps[s].classList.add('is-lit');
          } else {
            steps[s].classList.remove('is-lit');
          }
        }
      }

      function scheduleFlowAuto(waitMs) {
        clearTimeout(flowTimer);
        if (flowUserPicked || !flowInView || reduced()) return;
        flowTimer = setTimeout(function () {
          if (flowUserPicked || !flowInView) return;
          if (!paused()) setFlowActive((flowIdx + 1) % steps.length);
          scheduleFlowAuto(3200);
        }, waitMs);
      }

      setFlowActive(0);

      {
        for (var fs = 0; fs < steps.length; fs++) {
          (function (idx) {
            bind(steps[idx],'click', function () {
              flowUserPicked = true;
              clearTimeout(flowTimer);
              setFlowActive(idx);
            });
            bind(steps[idx],'mouseenter', function () {
              if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
                flowUserPicked = true;
                clearTimeout(flowTimer);
                setFlowActive(idx);
              }
            });
          })(fs);
        }
        for (var fc = 0; fc < clusters.length; fc++) {
          (function (idx) {
            bind(clusters[idx],'click', function () {
              flowUserPicked = true;
              clearTimeout(flowTimer);
              setFlowActive(idx);
            });
          })(fc);
        }
      }

      if ('IntersectionObserver' in window) {
        var ioF = new IntersectionObserver(function (entries) {
          flowInView = !!(entries[0] && entries[0].isIntersecting);
          if (topo) topo.setAttribute('data-inview', flowInView ? '1' : '0');
          if (flowInView && !flowUserPicked) scheduleFlowAuto(2400);
          else clearTimeout(flowTimer);
        }, { threshold: 0.25 });
        ioF.observe(flow);
        observers.push(ioF);
      }

      activeCleanups.push(function () { clearTimeout(flowTimer); });
    }

    /* 3. Setup Dark Band 3-Stage Interactive Optical Stage — 1-to-1 Synced with 01/02/03 */
    const road=panel.querySelector('#wd-road');if(road&&window.IntersectionObserver)adoption(road);
    var setup = panel.querySelector('.f04-setup');
    if (setup) {
      var stagebox = setup.querySelector('.f04-stagebox');
      var items = setup.querySelectorAll('.f04-setup__item');
      var pills = setup.querySelectorAll('.f04-stage-pill');
      var setupTimer = 0;
      var setupInView = false;
      var setupUserPicked = false;
      var setupIdx = 0;

      function setSetupStage(idx) {
        setupIdx = idx;
        setup.setAttribute('data-active', String(idx));
        if (stagebox) stagebox.setAttribute('data-active', String(idx));
        for (var m = 0; m < items.length; m++) {
          items[m].classList.toggle('is-lit', m === idx);
        }
        for (var p = 0; p < pills.length; p++) {
          pills[p].setAttribute('aria-pressed', p === idx ? 'true' : 'false');
        }
      }

      function scheduleSetupAuto(waitMs) {
        clearTimeout(setupTimer);
        if (setupUserPicked || !setupInView || reduced()) return;
        setupTimer = setTimeout(function () {
          if (setupUserPicked || !setupInView) return;
          if (!paused()) setSetupStage((setupIdx + 1) % items.length);
          scheduleSetupAuto(3400);
        }, waitMs);
      }

      setSetupStage(0);

      {
        for (var si = 0; si < items.length; si++) {
          (function (idx) {
            bind(items[idx],'click', function () {
              setupUserPicked = true;
              clearTimeout(setupTimer);
              setSetupStage(idx);
            });
            bind(items[idx],'mouseenter', function () {
              if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
                setupUserPicked = true;
                clearTimeout(setupTimer);
                setSetupStage(idx);
              }
            });
          })(si);
        }
        for (var sp = 0; sp < pills.length; sp++) {
          (function (idx) {
            bind(pills[idx],'click', function () {
              setupUserPicked = true;
              clearTimeout(setupTimer);
              setSetupStage(idx);
            });
          })(sp);
        }
      }

      if ('IntersectionObserver' in window) {
        var ioS = new IntersectionObserver(function (entries) {
          setupInView = !!(entries[0] && entries[0].isIntersecting);
          if (stagebox) stagebox.setAttribute('data-inview', setupInView ? '1' : '0');
          if (setupInView && !setupUserPicked) scheduleSetupAuto(2600);
          else clearTimeout(setupTimer);
        }, { threshold: 0.25 });
        ioS.observe(setup);
        observers.push(ioS);
      }

      activeCleanups.push(function () { clearTimeout(setupTimer); });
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
    const tab=doc.querySelector('.f04-tab[data-pick="'+key+'"]');
    doc.title=tab.textContent.trim()+' · sPhoton';
    if(pushHash && location.hash!=='#'+key) history.pushState(null,'','#'+key);
    adaptLinks(key);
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

  function followProductLink(initial){
    const hash=location.hash.slice(1);
    const target=hash && (doc.getElementById(hash)||(['vi-du-trien-khai','f04-proj-workdone'].includes(hash)?doc.querySelector('[data-product=workdone] .spr-portfolio'):null));
    const owner=target && target.closest('.f04-panel[data-product]');
    const key=PRODUCTS.includes(hash)?hash:owner?owner.dataset.product:!hash?'workdone':null;
    if(!key&&!initial)return;
    if(initial || panels[key].hidden)showProduct(key||'workdone',false,false);
    if(owner){
      requestAnimationFrame(()=>{
        if(location.hash==='#'+hash&&!owner.hidden)target.scrollIntoView({block:'start',behavior:'instant'});
      });
    }else if(!initial)window.scrollTo({top:0,behavior:'instant'});
  }
  window.addEventListener('hashchange',()=>followProductLink(false));
  followProductLink(true);
})();

// The only source used by the viewer is the masked thumbnail.
(()=>{
 const viewer=document.getElementById('spr-project-view'),image=viewer.querySelector('img'),title=viewer.querySelector('strong');
 if(!viewer.showModal)return;
 const close=()=>{if(viewer.open)viewer.close()};
 viewer.querySelector('button').addEventListener('click',close);
 viewer.addEventListener('click',e=>{if(e.target===viewer)close()});
 document.addEventListener('click',e=>{
  const a=e.target.closest('.spr-portfolio a.picture');
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  title.textContent=a.closest('article').querySelector('h3').textContent;
  image.alt=a.querySelector('img').alt;image.src=a.href;
  viewer.showModal();
 });
 window.addEventListener('hashchange',close);
 window.addEventListener('pagehide',close);
 viewer.addEventListener('close',()=>{if(!viewer.open)image.removeAttribute('src')});
})();
