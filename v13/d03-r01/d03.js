'use strict';
// v1.3 D03-r01 · Unified D02+D03 motion controller + approved C01/C04 14-particle CSS/SVG field + D03 showcase controls.
(() => {
    const root = document.querySelector('.spr-root');
    const photonField = document.getElementById('d03-photons');

    // 1. Mount locked C01/C02/C04 14-particle CSS/SVG photon field (8 far / 4 mid / 2 near; 13/1 moving on mobile <=700px)
    if (photonField && !photonField.childElementCount) {
        const dots = [
            [8, 36, 2, 44, 7], [26, 74, 2, 50, 34], [46, 24, 1.8, 38, 17], [63, 88, 2, 55, 14],
            [93, 59, 1.8, 46, 31], [39, 91, 2, 53, 40], [16, 54, 1.6, 48, 22], [81, 32, 2, 42, 32],
            [35, 51, 3, 26, 8], [85, 78, 2.8, 31, 20], [56, 62, 2.5, 23, 16], [12, 93, 3, 29, 4],
            [23, 81, 4, 18, 6], [75, 66, 4, 18, 15]
        ];
        const frag = document.createDocumentFragment();
        dots.forEach(([x, y, d, duration, phase], i) => {
            const node = document.createElement('div');
            node.className = i < 8 ? 'far' : i < 12 ? 'mid' : 'near';
            node.style.left = x + '%';
            node.style.top = y + '%';
            node.style.animationDuration = duration + 's';
            node.style.animationDelay = (-phase) + 's';
            const r = d / 2;
            const ns = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(ns, 'svg');
            svg.setAttribute('viewBox', '-8 -8 16 16');
            svg.setAttribute('aria-hidden', 'true');
            if (i >= 12) {
                const halo = document.createElementNS(ns, 'circle');
                halo.setAttribute('r', '5');
                halo.setAttribute('fill', '#e8bd51');
                halo.setAttribute('opacity', '.15');
                const tail = document.createElementNS(ns, 'path');
                tail.setAttribute('d', 'M0 1L1 8');
                tail.setAttribute('stroke', '#e8bd51');
                tail.setAttribute('opacity', '.55');
                svg.append(halo, tail);
            }
            const core = document.createElementNS(ns, 'circle');
            core.setAttribute('r', String(r));
            core.setAttribute('fill', '#e8bd51');
            core.setAttribute('stroke', '#855806');
            core.setAttribute('stroke-width', '.65');
            svg.append(core);
            if (i >= 12) {
                const glint = document.createElementNS(ns, 'circle');
                glint.setAttribute('r', '.9');
                glint.setAttribute('fill', '#faf7f0');
                svg.append(glint);
            }
            node.append(svg);
            frag.append(node);
        });
        photonField.append(frag);
    }

    // 2. Exact D02 + D03 window.sprMotion controller (same contract as remake/public/assets/js/spr-hero.js)
    if (window.sprMotion && typeof window.sprMotion.destroy === 'function') {
        window.sprMotion.destroy();
    }

    const STORAGE_KEY = 'sphoton.reduceMotion';
    const SECTION_SEL = '[data-spr-motion]';
    const REST_SEL = '.spr-space-rest, .spr-foot';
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

    const instances = new Map();
    const globalEvents = new AbortController();
    let onStateSync = null;

    function mount(elRoot) {
        if (!elRoot || !(elRoot instanceof Element)) return null;
        if (instances.has(elRoot)) dispose(elRoot);

        const events = new AbortController();
        const sig = { signal: events.signal };
        const visible = new Set();
        const restCovered = new Set();
        const pendingReveals = new Set();
        const revealTimers = new Set();
        let sections = [];
        let allowedZones = [];
        let restZones = [];
        let reveals = [];
        let observed = new Set();
        let rescanScheduled = false;
        let disposed = false;
        let prevOverlayOpen = false;

        function computeState() {
            const osLocked = !motionQuery.matches;
            const attrStatic = elRoot.hasAttribute('data-spr-static');
            const locked = osLocked || attrStatic;
            const stop = locked || storedReduced;
            const modalOpen = elRoot.classList.contains('spr-drawer-open') ||
                elRoot.classList.contains('spr-locked') ||
                Boolean(elRoot.querySelector('dialog[open]'));
            const templateAllowsFar = elRoot.dataset.sprSpaceDensity !== 'none' &&
                !elRoot.hasAttribute('data-spr-space-static');
            const zoneVisible = !hasIO || allowedZones.some(z => visible.has(z));
            const fullyInRest = restCovered.size > 0;
            const farAllowed = templateAllowsFar && zoneVisible && !fullyInRest;
            const farRunning = !stop && !document.hidden && !modalOpen && farAllowed;
            return { osLocked, attrStatic, locked, reduced: stop, hidden: document.hidden, modalOpen, templateAllowsFar, zoneVisible, fullyInRest, farAllowed, farRunning };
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
                        if (!sections.includes(target) && !allowedZones.includes(target) && !restZones.includes(target)) {
                            io.unobserve(target);
                            observed.delete(target);
                        }
                    } else if (entry.boundingClientRect && entry.boundingClientRect.bottom <= 0) {
                        triggerReveal(target, true);
                        if (!sections.includes(target) && !allowedZones.includes(target) && !restZones.includes(target)) {
                            io.unobserve(target);
                            observed.delete(target);
                        }
                    }
                }
                if (entry.intersectionRatio >= 0.05) { visible.add(target); stateDirty = true; }
                else { visible.delete(target); stateDirty = true; }

                if (restZones.includes(target)) {
                    const ratioOfViewport = (entry.intersectionRect?.height || 0) / vh;
                    if (entry.isIntersecting && ratioOfViewport >= 0.85) restCovered.add(target);
                    else restCovered.delete(target);
                    stateDirty = true;
                }
            }
            if (pendingReveals.size) {
                for (const el of [...pendingReveals]) {
                    if (el.getBoundingClientRect().bottom <= 0) {
                        triggerReveal(el, true);
                        if (!sections.includes(el) && !allowedZones.includes(el) && !restZones.includes(el)) {
                            io.unobserve(el);
                            observed.delete(el);
                        }
                    }
                }
            }
            if (stateDirty) update();
        }, { threshold: [0, 0.05, 0.5, 0.85] }) : null;

        function syncTargets() {
            if (disposed) return;
            sections = [...elRoot.querySelectorAll(SECTION_SEL)];
            const explicitZones = [...elRoot.querySelectorAll('[data-spr-space-zone]')];
            const mainEl = elRoot.querySelector('main');
            allowedZones = explicitZones.length ? explicitZones : (mainEl ? [mainEl] : [elRoot]);
            restZones = [...elRoot.querySelectorAll(REST_SEL)];

            reveals = [...elRoot.querySelectorAll('[data-spr-reveal]')];
            const revealSet = new Set(reveals);
            for (const el of [...pendingReveals]) {
                if (!revealSet.has(el)) pendingReveals.delete(el);
            }
            const vh = window.innerHeight || 1;
            const stNow = computeState();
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
                if (stNow.reduced || !io) {
                    finishReveal(el);
                    continue;
                }
                if (el.dataset.sprRevealState === 'armed' || el.dataset.sprRevealState === 'in') {
                    if (el.dataset.sprRevealState === 'armed') pendingReveals.add(el);
                    continue;
                }
                const rect = el.getBoundingClientRect();
                if (rect.top < vh * 0.96) finishReveal(el);
                else {
                    el.dataset.sprRevealState = 'armed';
                    pendingReveals.add(el);
                }
            }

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

        function update() {
            if (disposed) return;
            const st = computeState();
            elRoot.classList.toggle('spr-reduced', st.reduced);
            const nextSpaceState = st.farRunning ? 'running' : 'paused';
            if (elRoot.dataset.sprSpaceState !== nextSpaceState) {
                elRoot.dataset.sprSpaceState = nextSpaceState;
            }
            const photons = elRoot.querySelector('.spr-space__photons');
            if (photons) photons.classList.toggle('spr-running', st.farRunning);

            elRoot.querySelectorAll('[data-spr-reduce]').forEach(toggle => {
                toggle.checked = st.reduced;
                toggle.disabled = st.locked;
                toggle.setAttribute('aria-disabled', String(st.locked));
                if (toggle.parentElement) {
                    toggle.parentElement.title = st.locked ? (toggle.dataset.sprLocked || '') : '';
                    toggle.parentElement.hidden = false;
                }
            });

            if (st.reduced) {
                for (const el of reveals) {
                    if (el.dataset.sprRevealState === 'armed' || el.dataset.sprRevealState === 'in') {
                        finishReveal(el);
                    }
                }
            }
            for (const section of sections) {
                const enabled = !st.reduced;
                const isVis = visible.has(section);
                section.classList.toggle('spr-moving', enabled && (isVis || section.classList.contains('spr-moving')));
                section.classList.toggle('spr-running', enabled && isVis && !st.hidden && !st.modalOpen);
            }
            if (onStateSync) onStateSync(st);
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

        const mo = typeof window.MutationObserver === 'function' ? new MutationObserver(records => {
            if (disposed) return;
            for (const rec of records) {
                if (rec.type === 'childList') {
                    let hasEl = false;
                    for (const n of rec.addedNodes) { if (n.nodeType === 1) { hasEl = true; break; } }
                    if (!hasEl) for (const n of rec.removedNodes) { if (n.nodeType === 1) { hasEl = true; break; } }
                    if (hasEl) { scheduleRescan(); return; }
                    continue;
                }
                if (rec.type === 'attributes') {
                    if (rec.attributeName === 'open' && rec.target?.tagName === 'DIALOG') {
                        scheduleRescan();
                        return;
                    }
                    if (rec.target === elRoot) {
                        if (rec.attributeName === 'class') {
                            const overlayNow = elRoot.classList.contains('spr-drawer-open') || elRoot.classList.contains('spr-locked');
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
            prevOverlayOpen = elRoot.classList.contains('spr-drawer-open') || elRoot.classList.contains('spr-locked');
            mo.observe(elRoot, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['class', 'open', 'data-spr-static', 'data-spr-space-density', 'data-spr-space-static']
            });
        }

        elRoot.addEventListener('change', event => {
            if (!event.target?.matches?.('[data-spr-reduce]')) return;
            writePreference(event.target.checked);
            for (const ctrl of instances.values()) ctrl.update();
        }, sig);
        elRoot.addEventListener('spr:productchange', scheduleRescan, sig);
        window.addEventListener('storage', event => {
            if (event.key === STORAGE_KEY || event.key === null) {
                readPreference();
                update();
            }
        }, sig);
        window.addEventListener('pageshow', () => { readPreference(); scheduleRescan(); }, sig);
        motionQuery.addEventListener('change', update, sig);
        document.addEventListener('visibilitychange', update, sig);

        const controller = {
            root: elRoot,
            update,
            rescan: () => { syncTargets(); update(); },
            setReduced: val => { writePreference(val); for (const ctrl of instances.values()) ctrl.update(); },
            replayReveals: () => {
                if (disposed || computeState().reduced) return 0;
                const targets = [...elRoot.querySelectorAll('[data-spr-reveal]')];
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
                activeRafCount: 0,
                observedCount: observed.size,
                revealPendingCount: pendingReveals.size,
                revealTotalCount: reveals.length,
            }),
            dispose: () => {
                if (disposed) return;
                disposed = true;
                events.abort();
                io?.disconnect();
                mo?.disconnect();
                for (const tid of revealTimers) clearTimeout(tid);
                revealTimers.clear();
                for (const el of reveals) {
                    el.dataset.sprRevealState = 'done';
                    el.dataset.sprRevealed = '1';
                }
                pendingReveals.clear();
                for (const section of sections) section.classList.remove('spr-moving', 'spr-running');
                visible.clear();
                restCovered.clear();
                observed.clear();
                elRoot.removeAttribute('data-spr-space-state');
                elRoot.classList.remove('spr-reduced');
                instances.delete(elRoot);
            }
        };

        instances.set(elRoot, controller);
        syncTargets();
        update();
        return controller;
    }

    function dispose(elRoot) { const ctrl = instances.get(elRoot); if (ctrl) ctrl.dispose(); }
    function refresh(target) {
        if (target instanceof Element) return mount(target);
        const roots = [...document.querySelectorAll('.spr-root')];
        for (const existing of [...instances.keys()]) { if (!roots.includes(existing)) dispose(existing); }
        for (const r of roots) mount(r);
        return instances.size;
    }
    function destroy() { globalEvents.abort(); for (const ctrl of [...instances.values()]) ctrl.dispose(); }

    document.addEventListener('spr:motion-refresh', () => refresh(), { signal: globalEvents.signal });

    window.sprMotion = {
        version: 'v1.3-D03',
        mount,
        dispose,
        refresh,
        destroy,
        replayReveals: target => instances.get(target || document.querySelector('.spr-root'))?.replayReveals() ?? 0,
        count: () => instances.size,
        state: target => instances.get(target || document.querySelector('.spr-root'))?.state() || null
    };

    // 3. D03 Showcase Controls (rhythm switcher, legend, native dialog, keyboard tabs, chips)
    const rhythmBtns = [...document.querySelectorAll('[data-rhythm]')];
    const replayBtn = document.getElementById('d03-replay');
    const legendBtn = document.getElementById('d03-legend-btn');
    const legendPanel = document.getElementById('d03-legend');
    const legendClose = document.getElementById('d03-legend-close');
    const liveStateEl = document.getElementById('d03-live-state');
    const liveMetaEl = document.getElementById('d03-live-meta');
    const modal = document.getElementById('d03-modal');
    const modalClose = document.getElementById('d03-modal-close');
    const modalOk = document.getElementById('d03-modal-ok');
    let lastRhythm = 'standard';
    let lastModalTrigger = null;

    const qs = new URLSearchParams(location.search);
    if (qs.get('rhythm') === 'crisp') lastRhythm = 'crisp';

    onStateSync = st => {
        const activeMode = st.reduced ? 'still' : lastRhythm;
        if (activeMode === 'crisp') root.dataset.sprRhythm = 'crisp';
        else delete root.dataset.sprRhythm;

        rhythmBtns.forEach(btn => {
            const m = btn.dataset.rhythm;
            btn.disabled = st.locked && m !== 'still';
            btn.setAttribute('aria-pressed', String(activeMode === m));
        });
        if (replayBtn) replayBtn.disabled = st.reduced;
        if (liveStateEl) {
            if (st.reduced) liveStateEl.textContent = st.locked ? 'tĩnh (theo hệ điều hành)' : 'tĩnh (công tắc)';
            else if (st.modalOpen) liveStateEl.textContent = 'tạm dừng (hộp thoại đang mở)';
            else if (st.fullyInRest) liveStateEl.textContent = 'tạm dừng (vùng nghỉ cuối trang)';
            else if (st.hidden) liveStateEl.textContent = 'tạm dừng (tab ẩn)';
            else liveStateEl.textContent = 'đang chạy · ' + (lastRhythm === 'crisp' ? 'Nhịp Gọn hơn' : 'Nhịp Vừa đủ');
        }
        if (liveMetaEl) {
            const s = window.sprMotion.state(root);
            liveMetaEl.textContent = '0 rAF · ' + window.sprMotion.count() + ' root · ' + (s ? s.revealTotalCount + ' khối vào 1 lượt' : '');
        }
    };

    refresh();

    if (qs.get('rhythm') === 'still') {
        instances.get(root)?.setReduced(true);
    }

    rhythmBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.rhythm;
            const ctrl = instances.get(root);
            if (!ctrl) return;
            if (mode === 'still') {
                ctrl.setReduced(true);
            } else {
                lastRhythm = mode;
                if (mode === 'crisp') root.dataset.sprRhythm = 'crisp';
                else delete root.dataset.sprRhythm;
                ctrl.setReduced(false);
            }
        }, { signal: globalEvents.signal });
    });

    if (replayBtn) {
        replayBtn.addEventListener('click', () => {
            window.sprMotion.replayReveals(root);
        }, { signal: globalEvents.signal });
    }

    function setLegend(open) {
        if (!legendBtn || !legendPanel) return;
        legendPanel.hidden = !open;
        legendBtn.setAttribute('aria-expanded', String(open));
        legendBtn.setAttribute('aria-pressed', String(open));
        if (open) {
            const s = window.sprMotion.state(root);
            if (s && onStateSync) onStateSync(s);
            legendClose?.focus();
        }
    }
    legendBtn?.addEventListener('click', () => setLegend(legendPanel.hidden), { signal: globalEvents.signal });
    legendClose?.addEventListener('click', () => { setLegend(false); legendBtn?.focus(); }, { signal: globalEvents.signal });
    window.addEventListener('keydown', e => {
        if (e.key === 'Escape' && legendPanel && !legendPanel.hidden) {
            setLegend(false);
            legendBtn?.focus();
        }
    }, { signal: globalEvents.signal });

    // Toggle buttons & filter chips
    document.querySelectorAll('#d03-toggle-btn, #d03-bookmark, [data-ivory-toggle]').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true'));
        }, { signal: globalEvents.signal });
    });
    document.querySelectorAll('[data-chip-group="dark"]').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('[data-chip-group="dark"]').forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
        }, { signal: globalEvents.signal });
    });

    // Accessible segmented tabs (click + ArrowLeft/ArrowRight/Home/End + dispatches spr:productchange)
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    const panels = [...document.querySelectorAll('[role="tabpanel"]')];
    function activateTab(tab, moveFocus) {
        tabs.forEach(t => {
            const on = t === tab;
            t.setAttribute('aria-selected', String(on));
            t.tabIndex = on ? 0 : -1;
        });
        const panelId = tab.getAttribute('aria-controls');
        panels.forEach(p => { p.hidden = p.id !== panelId; });
        if (moveFocus) tab.focus();
        root.dispatchEvent(new CustomEvent('spr:productchange', { bubbles: true, detail: { tab: tab.id } }));
    }
    tabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => activateTab(tab, false), { signal: globalEvents.signal });
        tab.addEventListener('keydown', e => {
            let next = -1;
            if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
            else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
            else if (e.key === 'Home') next = 0;
            else if (e.key === 'End') next = tabs.length - 1;
            if (next >= 0) {
                e.preventDefault();
                activateTab(tabs[next], true);
            }
        }, { signal: globalEvents.signal });
    });

    // Native <dialog> modal (pauses D02 automatically, Escape closes & restores focus)
    function openModal(trigger) {
        if (!modal || modal.open) return;
        lastModalTrigger = trigger;
        if (typeof modal.showModal === 'function') modal.showModal();
        else modal.setAttribute('open', '');
    }
    function closeModal() {
        if (!modal || !modal.open) return;
        if (typeof modal.close === 'function') modal.close();
        else modal.removeAttribute('open');
    }
    document.querySelectorAll('#d03-open-modal, [data-open-modal-trigger]').forEach(btn => {
        btn.addEventListener('click', () => openModal(btn), { signal: globalEvents.signal });
    });
    modalClose?.addEventListener('click', closeModal, { signal: globalEvents.signal });
    modalOk?.addEventListener('click', closeModal, { signal: globalEvents.signal });
    modal?.addEventListener('click', e => {
        if (e.target === modal) closeModal();
    }, { signal: globalEvents.signal });
    modal?.addEventListener('close', () => {
        lastModalTrigger?.focus();
    }, { signal: globalEvents.signal });
})();
