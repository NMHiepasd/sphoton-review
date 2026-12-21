(() => {
    // Idempotent guard: safe if script is re-evaluated (e.g. Elementor preview refresh).
    if (window.sprMotion && typeof window.sprMotion.destroy === 'function') {
        window.sprMotion.destroy();
    }

    const STORAGE_KEY = 'sphoton.reduceMotion';
    const SECTION_SEL = '.spr-ai-summary, .spr-about__years, .spr-invite .spr-container, [data-spr-motion]';
    const REST_SEL = '.spr-space-rest, #quy-trinh-hop-tac, .spr-foot, .spr-inline';
    const motionQuery = typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: no-preference)')
        : { matches: false, addEventListener() {} };

    let storedReduced = false;
    function readPreference() {
        try { storedReduced = localStorage.getItem(STORAGE_KEY) === '1'; }
        catch { /* Keep live state if storage is blocked. */ }
    }
    function writePreference(val) {
        storedReduced = Boolean(val);
        try { localStorage.setItem(STORAGE_KEY, storedReduced ? '1' : '0'); }
        catch { /* Document remains functional without storage. */ }
    }
    readPreference();

    function fitArc(svg) {
        if (!svg || !svg.parentElement) return;
        const { width: w, height: h } = svg.getBoundingClientRect();
        if (!w || !h) return;
        const panel = getComputedStyle(svg.parentElement);
        const gutter = parseFloat(panel.paddingRight) || 0;
        const gap = parseFloat(panel.paddingBottom) || 0;
        // D2 replaces this legacy arc. Keep its viewport in sync without redrawing hidden paths.
        if (svg.closest('.spr-tail-ready')) {
            const view = '0 0 ' + w + ' ' + h;
            if (svg.getAttribute('viewBox') !== view) svg.setAttribute('viewBox', view);
            return;
        }
        // E07: the closing panel follows the measured end of the cooperation spine.
        // Other templates retain their original arc.
        if (svg.closest('#tu-van') && svg.dataset.tailX) {
            const entry = Math.max(24, Math.min(w - 12, Number(svg.dataset.tailX) - svg.getBoundingClientRect().left));
            const left = Math.min(22, gutter * .43);
            const y = h - gap * .44, x = w - Math.max(48, Math.min(w * .22, 190));
            svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
            const trace = svg.querySelector('linearGradient');
            trace.setAttribute('gradientUnits', 'userSpaceOnUse');
            trace.setAttribute('x2', w);
            const stops = trace.querySelectorAll('stop');
            for (const [i, alpha] of [.78,.52,1,0].entries()) stops[i].setAttribute('stop-opacity', alpha);
            stops[2].setAttribute('offset', x / w);
            svg.querySelectorAll('path').forEach((path, i) => {
                const delta = [0, -1, 1][i] || 0;
                const edge = left + delta * Math.min(4, gutter * .14);
                const mid = h * .53, bottom = y + delta * 4;
                const neck = Math.min(26, (entry - edge) * .32);
                const turn = Math.min(28, gap * .37);
                const tilt = Math.min(18, neck * Number(svg.dataset.tailSlope));
                const shoulder = Math.min(48, h * .18);
                path.setAttribute('d', 'M' + (entry + delta * 2) + ' 0' +
                    ' C' + (entry - neck) + ' ' + tilt + ' ' + edge + ' 6 ' + edge + ' ' + shoulder +
                    ' C' + edge + ' ' + mid + ' ' + edge + ' ' + (bottom - turn - 12) + ' ' + (edge + 8) + ' ' + (bottom - turn) +
                    ' C' + (edge + 26) + ' ' + (bottom + 9) + ' ' + (x * .67) + ' ' + (bottom + 7) + ' ' + x + ' ' + y +
                    ' Q' + (w - 16) + ' ' + (y - 4) + ' ' + w + ' ' + (y - 30));
            });
            svg.querySelector('.spr-spark').setAttribute('transform', 'translate(' + x + ' ' + y + ')');
            return;
        }
        const x = w - gutter * 0.45;
        const y = h - gap * 0.46;
        const bend = Math.min(w * 0.24, gap * 3);
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.querySelectorAll('path').forEach((path, i) => {
            const delta = [0, -1, 1][i] ?? 0;
            const edge = x + delta * Math.min(5, gutter * 0.18);
            const curve = 'M0 ' + (y + delta * gap * 0.28) +
                ' Q' + (w * 0.45) + ' ' + (h - 2) + ' ' + (x - bend) + ' ' + y +
                ' C' + (edge - bend * 0.16) + ' ' + (y - gap * 0.12) + ' ' + edge + ' ' + (y - gap * 0.2) +
                ' ' + edge + ' ' + (y - gap * 0.68) +
                ' Q' + (edge) + ' ' + (h * 0.5) + ' ' + (w + delta * 6) + ' -32';
            path.setAttribute('d', curve);
            if (!i) {
                svg.style.setProperty('--spr-flight', 'path("' + curve + '")');
                const spark = svg.querySelector('.spr-spark');
                if (spark) spark.setAttribute('transform', 'translate(' + (x - bend) + ' ' + y + ')');
            }
        });
    }

    const instances = new Map();
    const globalEvents = new AbortController();

    // The artwork moves with the document. Only the copy receives the bounded E01 offset.
    function homeJoin(root, sig) {
        root.dataset.sprDragon='e04'; // B1 layout switch
        const hero = root.querySelector('[data-spr-capacity]');
        const lead = hero?.querySelector('.spr-hero__lead');
        const copy = lead?.querySelector('[data-spr-hero-copy]');
        const metrics = hero?.querySelector('[data-spr-metrics]');
        if (!copy || !metrics || !window.ResizeObserver || !window.IntersectionObserver) return;
        let limit = 0, last = 0, pending = 0;
        function move() {
            pending = 0;
            const dy = root.classList.contains('spr-reduced') ? 0 : Math.min(limit, Math.max(0, scrollY * .2));
            if (dy !== last) copy.style.transform = dy ? 'translateY(' + dy + 'px)' : '';
            last = dy;
        }
        const rect = el => el.getBoundingClientRect();
        function fit() {
            if (sig.signal.aborted) return;
            if (!lead.isConnected || !metrics.isConnected || !metrics.getClientRects().length) {
                limit = 0;
                move();
                return;
            }
            const numbers=rect(metrics);
            limit = innerWidth < 1100 ? 0 : Math.max(0, Math.min(innerWidth >= 1440 ? 64 : 52,
                Math.floor(numbers.top - rect(copy).bottom + last - 64)));
            move();
        }
        const ro=new ResizeObserver(fit);
        [lead,copy,metrics].forEach(e=>ro.observe(e));
        const sparks=root.querySelectorAll('.spr-story__photons .spr-sp');
        const watch=new IntersectionObserver(entries=>{
            for (const e of entries) e.target.toggleAttribute('data-spr-offscreen',!e.isIntersecting);
        },{rootMargin:'32px 0px'});
        sparks.forEach(e=>watch.observe(e));
        window.addEventListener('scroll',()=>{if(limit && !pending && (last<limit || scrollY*.2<limit)) pending=requestAnimationFrame(move)}, {...sig,passive:true});
        window.addEventListener('resize',fit,sig);
        document.fonts.ready.then(fit);
        sig.signal.addEventListener('abort',()=>{ro.disconnect();watch.disconnect();cancelAnimationFrame(pending);copy.style.transform=''}, {once:true});
        fit();
        return move;
    }

    function mount(root) {
        if (!root || !(root instanceof Element)) return null;
        if (instances.has(root)) dispose(root);

        const events = new AbortController();
        const sig = { signal: events.signal };
        const syncCopy=homeJoin(root,sig);
        const visible = new Set();
        const restCovered = new Set();
        const metricMap = new Map();
        const pendingReveals = new Set();
        const revealTimers = new Set();
        let sections = [];
        let allowedZones = [];
        let restZones = [];
        let reveals = [];
        let observed = new Set();
        let activeArc = null;
        let activeImage = null;
        let imageCtrl = null;
        let mobileAiMap = null;
        let mobileAiDeep = false;
        let mobileAiTimer = 0;
        let coopSection = null;
        let rescanScheduled = false;
        let disposed = false;
        let activeRafCount = 0;
        let prevOverlayOpen = false;
        let prevToggleKey = '';
        const lightDeviceQuery = typeof window.matchMedia === 'function'
            ? window.matchMedia('(max-width: 900px), (hover: none), (pointer: coarse)')
            : { matches: false };

        function cancelMetricRaf(block) {
            if (block.raf) {
                cancelAnimationFrame(block.raf);
                block.raf = 0;
                activeRafCount = Math.max(0, activeRafCount - 1);
            }
        }
        function writeMetric(dd, value) {
            const text = dd.firstChild;
            if (text && text.nodeType === 3 && !text.nextSibling) {
                if (text.data !== value) text.data = value;
            } else if (dd.textContent !== value) {
                dd.textContent = value;
            }
        }
        function restoreMetrics(block) {
            clearTimeout(block.wait);
            block.wait = 0;
            cancelMetricRaf(block);
            for (const item of block.items) {
                writeMetric(item.dd, item.original);
            }
        }
        function runMetrics(block) {
            if (block.raf || disposed) return;
            if (block.el.dataset.sprCounted) return;
            block.el.dataset.sprCounted = '1';
            const duration = 700;
            const start = performance.now();
            activeRafCount++;
            function tick(now) {
                if (disposed) {
                    block.raf = 0;
                    activeRafCount = Math.max(0, activeRafCount - 1);
                    return;
                }
                let done = true;
                for (const item of block.items) {
                    if (item.target <= 1) continue;
                    const elapsed = now - start;
                    if (elapsed <= 0) {
                        writeMetric(item.dd, item.prefix + '0' + item.suffix);
                        done = false;
                        continue;
                    }
                    const progress = Math.min(1, elapsed / duration);
                    if (progress < 1) {
                        const eased = 1 - Math.pow(1 - progress, 3);
                        writeMetric(item.dd, item.prefix + Math.round(item.target * eased) + item.suffix);
                        done = false;
                    } else {
                        writeMetric(item.dd, item.original);
                    }
                }
                if (done) {
                    block.raf = 0;
                    activeRafCount = Math.max(0, activeRafCount - 1);
                } else {
                    block.raf = requestAnimationFrame(tick);
                }
            }
            block.raf = requestAnimationFrame(tick);
        }

        // Watch the whole pair. Do not conceal content already on screen at startup.
        const compactMetrics = matchMedia('(max-width:899px)');
        function settleMetric(block) {
            restoreMetrics(block);
            block.started = true;
            block.el.dataset.sprCounted = '1';
            block.el.removeAttribute('data-spr-wait');
            block.el.classList.remove('spr-moving');
            numberIO?.unobserve(block.el);
        }
        const numberIO = window.IntersectionObserver ? new IntersectionObserver(entries => {
            for (const entry of entries) {
                const block = metricMap.get(entry.target);
                if (!block || block.started) continue;
                if (entry.boundingClientRect.bottom <= 0) {
                    settleMetric(block);
                    continue;
                }
                block.ratio = entry.intersectionRatio;
            }
            if (!disposed) update();
        }, {rootMargin:'-77px 0px 0px', threshold:[0,.5,.55]}) : null;

        function createMetricBlock(el) {
            return {
                el,
                started: false,
                raf: 0,
                items: [...el.querySelectorAll('dd')].map((dd, i) => {
                    const original = dd.dataset.sprOrig ?? dd.textContent;
                    dd.dataset.sprOrig = original;
                    const match = original.match(/^([^\d]*)(\d+)(.*)$/);
                    return {
                        dd,
                        original,
                        prefix: match ? match[1] : '',
                        target: match ? parseInt(match[2], 10) : 0,
                        suffix: match ? match[3] : '',

                    };
                }),
            };
        }

        function finishReveal(el) {
            if (!el) return;
            el.dataset.sprRevealed = '1';
            el.dataset.sprRevealState = 'done';
            pendingReveals.delete(el);
        }

        function triggerReveal(el, instant) {
            if (!el || el.dataset.sprRevealed === '1') return;
            el.dataset.sprRevealed = '1';
            pendingReveals.delete(el);
            if (instant || computeState().reduced) {
                el.dataset.sprRevealState = 'done';
                return;
            }
            el.dataset.sprRevealState = 'in';
            const onEnd = () => {
                if (!disposed && el.dataset.sprRevealState === 'in') {
                    el.dataset.sprRevealState = 'done';
                }
            };
            el.addEventListener('animationend', onEnd, { once: true, signal: events.signal });
            const tid = setTimeout(() => {
                revealTimers.delete(tid);
                onEnd();
            }, 1250);
            revealTimers.add(tid);
        }

        const hasIO = typeof window.IntersectionObserver === 'function';
        const io = hasIO ? new IntersectionObserver(entries => {
            if (disposed) return;
            const vh = window.innerHeight || 1;
            let stateDirty = false;
            for (const entry of entries) {
                const target = entry.target;
                if (pendingReveals.has(target)) {
                    if (entry.isIntersecting && entry.intersectionRatio >= 0.05) {
                        triggerReveal(target, false);
                        if (!sections.includes(target) && !metricMap.has(target) && !allowedZones.includes(target) && !restZones.includes(target)) {
                            io.unobserve(target);
                            observed.delete(target);
                        }
                    } else if (entry.boundingClientRect && entry.boundingClientRect.bottom <= 0) {
                        triggerReveal(target, true);
                        if (!sections.includes(target) && !metricMap.has(target) && !allowedZones.includes(target) && !restZones.includes(target)) {
                            io.unobserve(target);
                            observed.delete(target);
                        }
                    }
                }
                if (entry.intersectionRatio >= (target.classList.contains('spr-hero__art') ? 0.5 : 0.05)) { visible.add(target); stateDirty = true; }
                else { visible.delete(target); stateDirty = true; }

                if (target === coopSection && coopSection.dataset.sprCoopRelay === 'armed') {
                    if (entry.isIntersecting && entry.intersectionRatio >= 0.05) {
                        coopSection.dataset.sprCoopPlayed = '1';
                        if (computeState().reduced || lightDeviceQuery.matches) {
                            coopSection.dataset.sprCoopRelay = 'done';
                        } else {
                            coopSection.dataset.sprCoopRelay = 'in';
                            const tid = setTimeout(() => {
                                revealTimers.delete(tid);
                                if (!disposed && coopSection?.dataset.sprCoopRelay === 'in') {
                                    coopSection.dataset.sprCoopRelay = 'done';
                                }
                            }, 1250);
                            revealTimers.add(tid);
                        }
                    } else if (entry.boundingClientRect && entry.boundingClientRect.bottom <= 0) {
                        coopSection.dataset.sprCoopPlayed = '1';
                        coopSection.dataset.sprCoopRelay = 'done';
                    }
                }

                if (restZones.includes(target)) {
                    const ratioOfViewport = (entry.intersectionRect?.height || 0) / vh;
                    const coopCalm = !lightDeviceQuery.matches
                        && target.id === 'quy-trinh-hop-tac'
                        && entry.intersectionRatio >= 0.85
                        && entry.boundingClientRect.top <= vh * 0.36
                        && entry.boundingClientRect.bottom >= vh * 0.45;
                    if (entry.isIntersecting && (ratioOfViewport >= 0.85 || coopCalm)) restCovered.add(target);
                    else restCovered.delete(target);
                    stateDirty = true;
                }
            }
            if (pendingReveals.size) {
                for (const el of [...pendingReveals]) {
                    if (el.getBoundingClientRect().bottom <= 0) {
                        triggerReveal(el, true);
                        if (!sections.includes(el) && !metricMap.has(el) && !allowedZones.includes(el) && !restZones.includes(el)) {
                            io.unobserve(el);
                            observed.delete(el);
                        }
                    }
                }
            }
            if (stateDirty) update();
        }, { threshold: [0, 0.05, 0.5, 0.85] }) : null;

        const ro = typeof window.ResizeObserver === 'function'
            ? new ResizeObserver(() => { if (!disposed && activeArc) fitArc(activeArc); })
            : null;

        function disarmMobileAi(dropMoving = false) {
            if (mobileAiTimer) {
                clearTimeout(mobileAiTimer);
                mobileAiTimer = 0;
            }
            if (!mobileAiMap) return;
            mobileAiMap.classList.remove('spr-running');
            if (dropMoving) mobileAiMap.classList.remove('spr-moving');
        }
        function syncMobileAi() {
            if (disposed || !mobileAiMap || !lightDeviceQuery.matches) return;
            const st = computeState();
            if (!mobileAiDeep || st.reduced || st.hidden || st.modalOpen) {
                disarmMobileAi(st.reduced);
                return;
            }
            if (mobileAiTimer) clearTimeout(mobileAiTimer);
            mobileAiTimer = setTimeout(() => {
                mobileAiTimer = 0;
                if (disposed || !mobileAiMap || !mobileAiDeep || !lightDeviceQuery.matches) return;
                const cur = computeState();
                if (cur.reduced || cur.hidden || cur.modalOpen) return;
                mobileAiMap.classList.add('spr-moving', 'spr-running');
            }, 220);
        }
        const mobileAiIo = hasIO ? new IntersectionObserver(entries => {
            if (disposed) return;
            for (const entry of entries) {
                if (entry.target === mobileAiMap) {
                    mobileAiDeep = entry.isIntersecting && entry.intersectionRatio >= 0.35;
                    syncMobileAi();
                }
            }
        }, { threshold: [0, 0.35] }) : null;
        window.addEventListener('scroll', () => {
            if (!mobileAiDeep || !mobileAiMap || !lightDeviceQuery.matches) return;
            if (mobileAiMap.classList.contains('spr-running')) {
                mobileAiMap.classList.remove('spr-running');
            }
            syncMobileAi();
        }, { ...sig, passive: true });

        function bindImage(img) {
            if (activeImage === img) return;
            imageCtrl?.abort();
            imageCtrl = null;
            activeImage = img || null;
            if (activeImage) {
                imageCtrl = new AbortController();
                activeImage.addEventListener('load', update, { signal: imageCtrl.signal });
            }
        }

        function syncTargets() {
            if (disposed) return;
            prevToggleKey = '';
            // Home invitation keeps its responsive arc and resting spark, without a motion observer.
            // E05 keeps Services->AI pulses and AI chip static on touch/mobile devices (Priority 5 budget).
            sections = [...root.querySelectorAll(SECTION_SEL)].filter(el => {
                if (root.dataset.sprDragon === 'e04' && el.closest('#tu-van')) return false;
                if (root.dataset.sprDragon === 'e04' && lightDeviceQuery.matches && el.matches('.spr-ai-summary')) return false;
                return true;
            });
            const explicitZones = [...root.querySelectorAll('[data-spr-space-zone]')];
            const mainEl = root.querySelector('main');
            allowedZones = explicitZones.length ? explicitZones : (mainEl ? [mainEl] : [root]);
            restZones = [...root.querySelectorAll(REST_SEL)];

            // Reconcile metrics blocks: cancel & drop detached, add new
            const currentMetrics = new Set(root.querySelectorAll('.spr-metrics > div'));
            for (const [el, block] of metricMap.entries()) {
                if (!currentMetrics.has(el)) {
                    restoreMetrics(block);
                    numberIO?.unobserve(el);
                    el.removeAttribute('data-spr-wait');
                    metricMap.delete(el);
                }
            }
            for (const el of currentMetrics) {
                if (!metricMap.has(el)) {
                    const block = createMetricBlock(el);
                    metricMap.set(el, block);
                    if (!numberIO || el.dataset.sprCounted || el.getBoundingClientRect().top < innerHeight - 1) {
                        settleMetric(block);
                    } else {
                        numberIO.observe(el);
                        el.setAttribute('data-spr-wait', '');
                    }
                }
            }

            // Reconcile invite SVG ResizeObserver
            const nextArc = root.querySelector('.spr-invite .spr-photon');
            if (nextArc !== activeArc) {
                if (ro && activeArc) ro.unobserve(activeArc);
                activeArc = nextArc;
                if (activeArc) {
                    fitArc(activeArc);
                    if (ro) ro.observe(activeArc);
                }
            }

            // Reconcile hero art image load listener (without leaking)
            const art = root.querySelector('[data-spr-motion]');
            bindImage(art?.querySelector('img') || null);

            // Reconcile mobile settle-activated AI chip observer (zero cost during fast fling)
            const nextMobileAi = (root.dataset.sprDragon === 'e04' && lightDeviceQuery.matches)
                ? root.querySelector('.spr-ai-map')
                : null;
            if (nextMobileAi !== mobileAiMap) {
                if (mobileAiIo && mobileAiMap) mobileAiIo.unobserve(mobileAiMap);
                disarmMobileAi(true);
                mobileAiDeep = false;
                mobileAiMap = nextMobileAi;
                if (mobileAiMap && mobileAiIo) mobileAiIo.observe(mobileAiMap);
            }

            // Reconcile one-shot desktop Cooperation connector relay (never hides steps, runs once, never replays on scroll back)
            coopSection = root.dataset.sprDragon === 'e04' ? root.querySelector('#quy-trinh-hop-tac') : null;
            const vh = window.innerHeight || 1;
            const stNow = computeState();
            if (coopSection) {
                if (coopSection.dataset.sprCoopPlayed === '1' || stNow.reduced || !io || lightDeviceQuery.matches) {
                    coopSection.dataset.sprCoopRelay = 'done';
                    coopSection.dataset.sprCoopPlayed = '1';
                } else if (coopSection.dataset.sprCoopRelay !== 'in' && coopSection.dataset.sprCoopRelay !== 'done') {
                    const cr = coopSection.getBoundingClientRect();
                    if (cr.bottom <= 0) {
                        coopSection.dataset.sprCoopPlayed = '1';
                        coopSection.dataset.sprCoopRelay = 'done';
                    } else {
                        coopSection.dataset.sprCoopRelay = 'armed';
                    }
                }
            }

            // Reconcile one-shot reveal elements (never hide above-the-fold or under reduced motion)
            reveals = [...root.querySelectorAll('[data-spr-reveal]')];
            const revealSet = new Set(reveals);
            for (const el of [...pendingReveals]) {
                if (!revealSet.has(el)) pendingReveals.delete(el);
            }
            const siblingCount = new Map();
            for (const el of reveals) {
                const kind = el.dataset.sprReveal;
                if ((kind === 'card' || kind === 'process') && el.parentElement) {
                    const idx = siblingCount.get(el.parentElement) || 0;
                    siblingCount.set(el.parentElement, idx + 1);
                    if (idx > 0 && !el.style.getPropertyValue('--spr-reveal-delay')) {
                        el.style.setProperty('--spr-reveal-delay', 'calc(' + Math.min(idx, 4) + ' * var(--spr-stagger, 70ms))');
                    }
                }
                if (el.dataset.sprRevealed === '1') continue;
                if (stNow.reduced || !io || (root.dataset.sprDragon === 'e04' && lightDeviceQuery.matches)) {
                    finishReveal(el);
                    continue;
                }
                if (el.dataset.sprRevealState === 'armed' || el.dataset.sprRevealState === 'in') {
                    if (el.dataset.sprRevealState === 'armed') pendingReveals.add(el);
                    continue;
                }
                const rect = el.getBoundingClientRect();
                if (rect.top < vh * 0.96) {
                    finishReveal(el);
                } else {
                    el.dataset.sprRevealState = 'armed';
                    pendingReveals.add(el);
                }
            }

            // Reconcile IntersectionObserver targets
            const nextObserved = new Set([...sections, ...allowedZones, ...restZones, ...pendingReveals]);
            if (io) {
                for (const el of observed) {
                    if (!nextObserved.has(el)) {
                        io.unobserve(el);
                        visible.delete(el);
                        restCovered.delete(el);
                    }
                }
                for (const el of nextObserved) {
                    if (!observed.has(el)) io.observe(el);
                }
            } else {
                visible.clear();
                for (const el of nextObserved) visible.add(el);
            }
            observed = nextObserved;
        }

        function computeState() {
            const osLocked = !motionQuery.matches;
            const attrStatic = root.hasAttribute('data-spr-static');
            const locked = osLocked || attrStatic;
            const stop = locked || storedReduced;
            const modalOpen = root.classList.contains('spr-drawer-open') ||
                root.classList.contains('spr-locked') ||
                Boolean(root.querySelector('dialog[open]'));
            const templateAllowsFar = root.dataset.sprSpaceDensity !== 'none' &&
                !root.hasAttribute('data-spr-space-static');
            const zoneVisible = !hasIO || allowedZones.some(z => visible.has(z));
            const fullyInRest = restCovered.size > 0;
            const farAllowed = templateAllowsFar && zoneVisible && !fullyInRest;
            const farRunning = !stop && !document.hidden && !modalOpen && farAllowed;
            return { osLocked, attrStatic, locked, reduced: stop, hidden: document.hidden, modalOpen, templateAllowsFar, zoneVisible, fullyInRest, farAllowed, farRunning };
        }

        function update() {
            if (disposed) return;
            const st = computeState();
            if (st.reduced || st.hidden || st.modalOpen || lightDeviceQuery.matches) {
                root.querySelector('.spr-tail-rise')?.getAnimations().forEach(anim => anim.cancel());
            }
            root.classList.toggle('spr-reduced', st.reduced);
            syncCopy?.();
            const nextSpaceState = st.farRunning ? 'running' : 'paused';
            if (root.dataset.sprSpaceState !== nextSpaceState) {
                root.dataset.sprSpaceState = nextSpaceState;
            }

            const photons = root.querySelector('.spr-space__photons');
            if (photons) photons.classList.toggle('spr-running', st.farRunning);

            // Sync footer motion toggles only when reduced/locked state changes (avoids DOM churn on scroll)
            const toggleKey = (st.reduced ? '1' : '0') + (st.locked ? '1' : '0');
            if (toggleKey !== prevToggleKey) {
                prevToggleKey = toggleKey;
                root.querySelectorAll('[data-spr-reduce]').forEach(toggle => {
                    toggle.checked = st.reduced;
                    toggle.disabled = st.locked;
                    toggle.setAttribute('aria-disabled', String(st.locked));
                    if (toggle.parentElement) {
                        toggle.parentElement.title = st.locked ? (toggle.dataset.sprLocked || '') : '';
                        toggle.parentElement.hidden = false;
                    }
                });
            }

            const art = root.querySelector('[data-spr-motion]');
            const img = activeImage;
            for (const section of sections) {
                const imgReady = section !== art || !img || img.naturalWidth > 0;
                const enabled = !st.reduced && imgReady;
                const isVis = visible.has(section);
                section.classList.toggle('spr-moving', enabled && (isVis || section.classList.contains('spr-moving')));
                section.classList.toggle('spr-running', enabled && isVis && !st.hidden && !st.modalOpen);
            }
            syncMobileAi();

            if (st.reduced) {
                if (coopSection && coopSection.dataset.sprCoopRelay !== 'done') {
                    coopSection.dataset.sprCoopPlayed = '1';
                    coopSection.dataset.sprCoopRelay = 'done';
                }
                for (const el of reveals) {
                    if (el.dataset.sprRevealState === 'armed' || el.dataset.sprRevealState === 'in') {
                        finishReveal(el);
                    }
                }
            }

            for (const block of metricMap.values()) {
                if (st.reduced || (block.started && block.raf && (st.hidden || st.modalOpen))) {
                    if (!block.started || block.raf || block.el.classList.contains('spr-moving')) settleMetric(block);
                    continue;
                }
                if (block.started) continue;
                const mobile = compactMetrics.matches;
                if (st.hidden || st.modalOpen || !(block.ratio >= (mobile ? .55 : .5))) {
                    if (block.wait) restoreMetrics(block);
                    continue;
                }
                if (block.wait) continue;
                const index = Array.prototype.indexOf.call(block.el.parentElement.children, block.el);
                block.wait = setTimeout(() => {
                    block.wait = 0;
                    if (disposed || block.started || !block.el.isConnected) return;
                    const now = computeState();
                    if (now.reduced || now.hidden || now.modalOpen) return;
                    if (mobile !== compactMetrics.matches) { update(); return; }
                    block.started = true;
                    numberIO.unobserve(block.el);
                    for (const item of block.items) {
                        if (item.target > 1) writeMetric(item.dd, item.prefix + '0' + item.suffix);
                    }
                    block.el.classList.add('spr-moving');
                    block.el.removeAttribute('data-spr-wait');
                    runMetrics(block);
                }, mobile ? 120 + (index % 2) * 60 : 100 + index * 80);
            }
        }

        function scheduleRescan() {
            if (disposed || rescanScheduled) return;
            rescanScheduled = true;
            queueMicrotask(() => {
                rescanScheduled = false;
                if (disposed) return;
                syncTargets();
                update();
            });
        }

        // Observe DOM replacements (product switches, Elementor re-renders, modal/overlay state)
        const mo = typeof window.MutationObserver === 'function' ? new MutationObserver(records => {
            if (disposed) return;
            for (const rec of records) {
                if (rec.type === 'childList') {
                    let hasEl = false;
                    for (const n of rec.addedNodes) { if (n.nodeType === 1) { hasEl = true; break; } }
                    if (!hasEl) for (const n of rec.removedNodes) { if (n.nodeType === 1) { hasEl = true; break; } }
                    if (hasEl) {
                        scheduleRescan();
                        return;
                    }
                    continue;
                }
                if (rec.type === 'attributes') {
                    if (rec.attributeName === 'open' && rec.target?.tagName === 'DIALOG') {
                        scheduleRescan();
                        return;
                    }
                    if (rec.target === root) {
                        if (rec.attributeName === 'class') {
                            const overlayNow = root.classList.contains('spr-drawer-open') || root.classList.contains('spr-locked');
                            if (overlayNow !== prevOverlayOpen) {
                                prevOverlayOpen = overlayNow;
                                scheduleRescan();
                                return;
                            }
                            continue;
                        }
                        if (rec.attributeName !== 'data-spr-space-state') {
                            scheduleRescan();
                            return;
                        }
                    }
                }
            }
        }) : null;
        if (mo) {
            prevOverlayOpen = root.classList.contains('spr-drawer-open') || root.classList.contains('spr-locked');
            mo.observe(root, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['class', 'open', 'data-spr-static', 'data-spr-space-density', 'data-spr-space-static']
            });
        }

        compactMetrics.addEventListener('change', update, sig);
        // ALL listeners bound with AbortController signal — zero leaks on dispose/refresh!
        root.addEventListener('change', event => {
            if (!event.target?.matches?.('[data-spr-reduce]')) return;
            writePreference(event.target.checked);
            for (const ctrl of instances.values()) ctrl.update();
        }, sig);
        root.addEventListener('spr:productchange', scheduleRescan, sig);
        window.addEventListener('storage', event => {
            if (event.key === STORAGE_KEY || event.key === null) {
                readPreference();
                update();
            }
        }, sig);
        window.addEventListener('pageshow', () => {
            readPreference();
            scheduleRescan();
        }, sig);
        if (!ro) {
            window.addEventListener('resize', () => { if (activeArc) fitArc(activeArc); }, sig);
        }
        motionQuery.addEventListener('change', update, sig);
        document.addEventListener('visibilitychange', update, sig);

        const controller = {
            root,
            update,
            rescan: () => { syncTargets(); update(); },
            replayReveals: () => {
                if (disposed || computeState().reduced) return 0;
                const targets = [...root.querySelectorAll('[data-spr-reveal]')];
                const vh = window.innerHeight || 1;
                let count = 0;
                for (const el of targets) {
                    delete el.dataset.sprRevealed;
                    el.dataset.sprRevealState = 'armed';
                    pendingReveals.add(el);
                    count++;
                }
                requestAnimationFrame(() => {
                    if (disposed) return;
                    for (const el of targets) {
                        const rect = el.getBoundingClientRect();
                        if (rect.bottom > 0 && rect.top < vh * 0.98) {
                            triggerReveal(el, false);
                        } else if (rect.bottom <= 0) {
                            triggerReveal(el, true);
                        } else if (io) {
                            io.observe(el);
                            observed.add(el);
                        }
                    }
                });
                return count;
            },
            state: () => ({
                mounted: !disposed,
                ...computeState(),
                activeRafCount,
                observedCount: observed.size,
                sectionCount: sections.length,
                metricCount: metricMap.size,
                revealPendingCount: pendingReveals.size,
                revealTotalCount: reveals.length,
            }),
            dispose: () => {
                if (disposed) return;
                disposed = true;
                events.abort();
                imageCtrl?.abort();
                io?.disconnect();
                numberIO?.disconnect();
                mobileAiIo?.disconnect();
                disarmMobileAi(true);
                mobileAiMap = null;
                mobileAiDeep = false;
                ro?.disconnect();
                mo?.disconnect();
                for (const tid of revealTimers) clearTimeout(tid);
                revealTimers.clear();
                if (coopSection) coopSection.dataset.sprCoopRelay = 'done';
                coopSection = null;
                for (const el of reveals) {
                    el.dataset.sprRevealState = 'done';
                    el.dataset.sprRevealed = '1';
                }
                pendingReveals.clear();
                for (const section of sections) section.classList.remove('spr-moving', 'spr-running');
                for (const block of metricMap.values()) {
                    restoreMetrics(block);
                    block.el.removeAttribute('data-spr-wait');
                    block.el.classList.remove('spr-moving');
                }
                metricMap.clear();
                visible.clear();
                restCovered.clear();
                observed.clear();
                root.removeAttribute('data-spr-space-state');
                root.classList.remove('spr-reduced');
                instances.delete(root);
            }
        };

        instances.set(root, controller);
        syncTargets();
        update();
        return controller;
    }

    function dispose(root) {
        const ctrl = instances.get(root);
        if (ctrl) ctrl.dispose();
    }

    function refresh(target) {
        if (target instanceof Element) {
            return mount(target);
        }
        const roots = [...document.querySelectorAll('.spr-root')];
        for (const existing of [...instances.keys()]) {
            if (!roots.includes(existing)) dispose(existing);
        }
        for (const root of roots) mount(root);
        return instances.size;
    }

    function destroy() {
        globalEvents.abort();
        for (const ctrl of [...instances.values()]) ctrl.dispose();
    }

    document.addEventListener('spr:motion-refresh', () => refresh(), { signal: globalEvents.signal });

    window.sprMotion = {
        version: 'v1.3-D03',
        mount,
        dispose,
        refresh,
        destroy,
        replayReveals: root => {
            const target = root || document.querySelector('.spr-root');
            return instances.get(target)?.replayReveals() ?? 0;
        },
        count: () => instances.size,
        state: root => {
            const target = root || document.querySelector('.spr-root');
            return instances.get(target)?.state() || null;
        }
    };

    refresh();
})();
