(() => {
    // Idempotent guard: safe if script is re-evaluated (e.g. Elementor preview refresh).
    if (window.sprMotion && typeof window.sprMotion.destroy === 'function') {
        window.sprMotion.destroy();
    }

    const STORAGE_KEY = 'sphoton.reduceMotion';
    const SECTION_SEL = '.spr-ai-map, .spr-about__years, #quy-trinh-hop-tac ol, .spr-invite .spr-container, [data-spr-motion]';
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

    // Measure only on resize / mount. The same curve drives both stroke and spark.
    function fitArc(svg) {
        if (!svg || !svg.parentElement) return;
        const { width: w, height: h } = svg.getBoundingClientRect();
        if (!w || !h) return;
        const panel = getComputedStyle(svg.parentElement);
        const gutter = parseFloat(panel.paddingRight) || 0;
        const gap = parseFloat(panel.paddingBottom) || 0;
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
        const svg = root.querySelector('.spr-join svg');
        if (!svg) return;
        const lead = root.querySelector('.spr-hero__lead'), copy = lead.firstElementChild;
        const metrics = root.querySelector('.spr-metrics'), story = root.querySelector('#cau-chuyen');
        const art = lead.querySelector('.spr-e01'), spine = art.querySelector('g').children[3];
        if (!story || !spine) return;
        const storySvg = story.querySelector('.spr-story__spine');
        const storyIntro = story.querySelector('.spr-story__intro');
        const storyValues = story.querySelector('.spr-values');
        const prodSec = root.querySelector('.spr-products--home');
        const prodSvg = prodSec?.querySelector('.spr-products__spine');
        const prodTitle = prodSec?.querySelector('#spr-products-title');
        const prodGrid = prodSec?.querySelector('.spr-products__grid');
        const prodAll = prodSec?.querySelector('.spr-products__all');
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
            const box = rect(art), numbers = rect(metrics), row = rect(lead);
            const seam = rect(svg.parentElement).top;
            const cells = [...metrics.children];
            const wide = cells[2].offsetTop === cells[0].offsetTop;
            const left = rect(cells[wide ? 2 : 0]), right = rect(cells[wide ? 3 : 1]);
            const center = (left.right + right.left) / 2;
            limit = innerWidth < 1100 ? 0 : Math.max(0, Math.min(innerWidth >= 1440 ? 64 : 52,
                Math.floor(numbers.top - rect(copy).bottom + last - 64)));
            move();
            if (!box.width) return;
            // Sample the lower arc before it fades, then follow its tangent into the grid gutter.
            const length = spine.getTotalLength();
            let lo = 0, hi = length;
            for (let j = 0; j < 14; j++) {
                const mid = (lo + hi) / 2;
                if (spine.getPointAtLength(mid).y < 492) lo = mid;
                else hi = mid;
            }
            const p = spine.getPointAtLength(hi), q = spine.getPointAtLength(hi - 1);
            const x = box.left + p.x * box.width / 500, top = box.top + p.y * box.height / 500;
            const end = seam - top, start = numbers.top - top, pad = left.top - numbers.top;
            const reach = start + pad - 5;
            const tail = Math.min(78, parseFloat(getComputedStyle(story).paddingTop) - 5);
            const height = end + tail, curve = Math.min(44, reach * .32);
            const sr = rect(story), ir = storyIntro ? rect(storyIntro) : null, vr = storyValues ? rect(storyValues) : null;
            const twoCol = Boolean(storySvg && ir && vr && vr.left > ir.right + 16);
            const gx = twoCol ? (ir.right + vr.left) / 2 : 0;
            const run = twoCol ? Math.max(60, Math.min(row.width * .36, center - gx))
                : (storySvg ? Math.min(row.width * .26, 150) : Math.min(row.width * .32, 355));
            const joinEndX = twoCol ? gx : center - run;
            svg.style.top = -end + 'px';
            svg.style.height = height + 'px';
            const ink = svg.querySelector('linearGradient');
            ink.setAttribute('y2',height);
            const offsets = [0,reach*.45,reach,end-26,end,end,height];
            [...ink.children].forEach((s,i)=>s.setAttribute('offset',offsets[i]/height));
            if (ink.children[6]) ink.children[6].setAttribute('stop-opacity', storySvg ? (twoCol ? '.62' : '.38') : '0');
            const point = (a,b) => a.toFixed(2)+' '+b.toFixed(2);
            const spread = innerWidth <= 700 ? 1.7 : 3.3;
            [...svg.querySelectorAll('g:first-of-type path')].forEach((el,i)=>{
                const n = (i-2)*spread, c = center+n, ex = joinEndX+n;
                if (storySvg) {
                    el.setAttribute('d','M'+point(x+n,0)+' C'+point(x+n+(p.x-q.x)*curve,(p.y-q.y)*curve)
                        +' '+point(c,reach*.46)+' '+point(c,reach)+' L'+point(c,end-24)
                        +' C'+point(c,end+tail*.66)+' '+point(ex,end+tail*.26)
                        +' '+point(ex,end+tail));
                } else {
                    el.setAttribute('d','M'+point(x+n,0)+' C'+point(x+n+(p.x-q.x)*curve,(p.y-q.y)*curve)
                        +' '+point(c,reach*.46)+' '+point(c,reach)+' L'+point(c,end-24)
                        +' C'+point(c,end+tail*.76)+' '+point(center-run*.68,end+tail*.16+n)
                        +' '+point(center-run,end+tail));
                }
            });
            const [ring,dots,axis] = svg.lastElementChild.children;
            const r = tail*.32, cx = storySvg ? (center + joinEndX) * .5 : center-run*.34, cy = end+tail*.51;
            for (const el of [ring,dots]) {
                el.setAttribute('cx',cx); el.setAttribute('cy',cy); el.setAttribute('r',r*(el===ring?1:1.28));
            }
            axis.setAttribute('d','M'+point(cx-r*2,cy)+'h'+r*4+' M'+point(cx,end+3)+'v'+(tail-6));

            // E03 · Continue the 5-strand bronze body cleanly through Story/Values negative space.
            let storyExitViewportX = 0;
            if (storySvg && sr.width > 0 && sr.height > 0 && ir && vr) {
                const sw = sr.width, sh = sr.height;
                storySvg.setAttribute('viewBox', '0 0 ' + sw.toFixed(1) + ' ' + sh.toFixed(1));
                const endOp = prodSvg ? '.54' : '0';
                const sInk = storySvg.querySelector('#spr-story-ink');
                if (sInk) {
                    sInk.setAttribute('y1', tail.toFixed(1));
                    sInk.setAttribute('y2', sh.toFixed(1));
                    const stops = [...sInk.children];
                    if (twoCol) {
                        const vals = [[0, '.62'], [.24, '.54'], [.58, '.66'], [.86, '.54'], [1, endOp]];
                        vals.forEach(([o, op], idx) => { if (stops[idx]) { stops[idx].setAttribute('offset', o); stops[idx].setAttribute('stop-opacity', op); } });
                    } else {
                        const span = Math.max(1, sh - tail);
                        const t1 = Math.max(.02, Math.min(.22, ((ir.top - sr.top - 16) - tail) / span));
                        const t2 = Math.max(t1 + .08, Math.min(.72, ((ir.bottom - sr.top + 4) - tail) / span));
                        const t3 = Math.max(t2 + .05, Math.min(.92, ((vr.top - sr.top + 8) - tail) / span));
                        const vals = [[0, '.38'], [t1, '.04'], [t2, '.04'], [t3, '.52'], [1, endOp]];
                        vals.forEach(([o, op], idx) => { if (stops[idx]) { stops[idx].setAttribute('offset', o.toFixed(3)); stops[idx].setAttribute('stop-opacity', op); } });
                    }
                }
                const strands = [...storySvg.querySelectorAll('.spr-story__strands path')];
                const [sRing, sDots, sAxis] = storySvg.querySelector('.spr-story__draft')?.children || [];
                const scales = [...storySvg.querySelectorAll('.spr-story__scales path')];
                const x0 = joinEndX - sr.left;
                if (twoCol) {
                    const introBot = ir.bottom - sr.top;
                    const roomBelow = sh - introBot;
                    const midY = Math.min(sh - 44, Math.max(tail + 96, introBot + 22));
                    const exitX = roomBelow >= 58
                        ? Math.max(ir.left - sr.left + 32, Math.min(x0 - 40, sw * 0.31))
                        : Math.max(ir.right - sr.left + 12, x0 - 28);
                    storyExitViewportX = sr.left + exitX;
                    strands.forEach((el, i) => {
                        const n = (i - 2) * spread;
                        const sx = x0 + n, ex = exitX + n;
                        el.setAttribute('d',
                            'M' + point(sx, tail)
                            + ' C' + point(sx, tail + (midY - tail) * .42)
                            + ' ' + point(sx, tail + (midY - tail) * .78)
                            + ' ' + point(sx, midY)
                            + ' C' + point(sx, midY + (sh - midY) * .56)
                            + ' ' + point(ex, midY + (sh - midY) * .42)
                            + ' ' + point(ex, sh));
                    });
                    // Subtle Đông Sơn drafting ring + scale arcs in the lower open pocket beneath intro.
                    if (sRing && sDots && sAxis) {
                        const rx = roomBelow >= 58 ? (x0 + exitX) * .5 : x0;
                        const ry = roomBelow >= 58 ? Math.min(sh - 34, introBot + roomBelow * .46) : sh * .54;
                        const rr = Math.min(24, Math.max(15, (vr.left - ir.right) * .28));
                        sRing.setAttribute('cx', rx.toFixed(1)); sRing.setAttribute('cy', ry.toFixed(1)); sRing.setAttribute('r', rr.toFixed(1));
                        sDots.setAttribute('cx', rx.toFixed(1)); sDots.setAttribute('cy', ry.toFixed(1)); sDots.setAttribute('r', (rr * 1.32).toFixed(1));
                        sAxis.setAttribute('d', 'M' + point(rx - rr * 1.9, ry) + 'h' + (rr * 3.8).toFixed(1) + ' M' + point(rx, ry - rr * 1.55) + 'v' + (rr * 3.1).toFixed(1));
                    }
                    scales.forEach((el, idx) => {
                        const sy = tail + (midY - tail) * (.32 + idx * .18);
                        const srR = 9 + idx * 1.5;
                        el.setAttribute('d', 'M' + point(x0 - srR, sy - 6) + ' Q' + point(x0 - srR * 1.65, sy) + ' ' + point(x0 - srR * .75, sy + 7));
                    });
                } else {
                    const gapY = Math.min(vr.top - sr.top - 10, (ir.bottom - sr.top + vr.top - sr.top) * .5);
                    const marginX = sw - 16;
                    const exitX = Math.min(sw - 24, sw * .86);
                    storyExitViewportX = sr.left + exitX;
                    strands.forEach((el, i) => {
                        const n = (i - 2) * spread;
                        el.setAttribute('d',
                            'M' + point(x0 + n, tail)
                            + ' C' + point(x0 + n, tail + 88)
                            + ' ' + point(marginX + n, Math.max(tail + 76, gapY - 96))
                            + ' ' + point(marginX + n, gapY)
                            + ' C' + point(marginX + n, gapY + (sh - gapY) * .45)
                            + ' ' + point(exitX + n, sh - 60)
                            + ' ' + point(exitX + n, sh));
                    });
                    if (sRing && sDots && sAxis) {
                        const rx = Math.max(sw - 42, sw * .82), ry = gapY;
                        const rr = 14;
                        sRing.setAttribute('cx', rx.toFixed(1)); sRing.setAttribute('cy', ry.toFixed(1)); sRing.setAttribute('r', rr);
                        sDots.setAttribute('cx', rx.toFixed(1)); sDots.setAttribute('cy', ry.toFixed(1)); sDots.setAttribute('r', (rr * 1.32).toFixed(1));
                        sAxis.setAttribute('d', 'M' + point(rx - rr * 1.7, ry) + 'h' + (rr * 3.4).toFixed(1) + ' M' + point(rx, ry - rr * 1.45) + 'v' + (rr * 2.9).toFixed(1));
                    }
                    scales.forEach(el => el.setAttribute('d', ''));
                }
            }

            // E04 · Continue the 5-strand bronze body cleanly through the Products card gutter toward Services (Anchor 5).
            if (prodSvg && prodSec && prodGrid && storyExitViewportX > 0) {
                const pr = rect(prodSec), gr = rect(prodGrid);
                const cards = [...prodGrid.querySelectorAll('.spr-offer')];
                if (pr.width > 0 && pr.height > 0 && cards.length >= 2) {
                    const pw = pr.width, ph = pr.height;
                    prodSvg.setAttribute('viewBox', '0 0 ' + pw.toFixed(1) + ' ' + ph.toFixed(1));
                    const pInk = prodSvg.querySelector('#spr-products-ink');
                    if (pInk) {
                        pInk.setAttribute('y1', '0');
                        pInk.setAttribute('y2', ph.toFixed(1));
                    }
                    const pStrands = [...prodSvg.querySelectorAll('.spr-products__strands path')];
                    const [pRing, pDots, pAxis] = prodSvg.querySelector('.spr-products__draft')?.children || [];
                    const pScales = [...prodSvg.querySelectorAll('.spr-products__scales path')];
                    const c1 = rect(cards[0]), c2 = rect(cards[1]);
                    const tr = prodTitle ? rect(prodTitle) : null;
                    const ar = prodAll ? rect(prodAll) : null;
                    const entryX = storyExitViewportX - pr.left;
                    const sideBySide = c2.left > c1.right + 10;

                    if (sideBySide) {
                        const gutterX = (c1.right + c2.left) / 2 - pr.left;
                        const gridTop = gr.top - pr.top;
                        const gridBot = gr.bottom - pr.top;
                        const titleRight = tr ? (tr.right - pr.left) : 0;
                        // Stay safely clear of #spr-products-title before settling dead-center in the 32px card gutter.
                        const bendY = Math.max(24, Math.min(gridTop - 10, tr ? Math.max(26, tr.top - pr.top - 10) : gridTop * .45));
                        const clearX = Math.max(gutterX, Math.min(gutterX, titleRight + 32));
                        const exitX = Math.min(pw - 48, Math.max(gutterX + 110, pw * 0.70));
                        const exitAnchorY = ar ? Math.min(ph - 16, ar.bottom - pr.top + 14) : ph - 24;
                        pStrands.forEach((el, i) => {
                            const n = (i - 2) * spread;
                            const ex0 = entryX + n, gx = clearX + n, ex1 = exitX + n;
                            el.setAttribute('d',
                                'M' + point(ex0, 0)
                                + ' C' + point(ex0, bendY * .65)
                                + ' ' + point(gx, Math.max(12, gridTop * .22))
                                + ' ' + point(gx, gridTop)
                                + ' L' + point(gx, gridBot)
                                + ' C' + point(gx, gridBot + (ph - gridBot) * .62)
                                + ' ' + point(ex1 - 42, Math.min(ph - 6, exitAnchorY))
                                + ' ' + point(ex1, ph));
                        });
                        // Đông Sơn drafting ring resting cleanly in the open ivory pocket right of "Tất cả sản phẩm".
                        if (pRing && pDots && pAxis) {
                            const btnRight = ar ? (ar.right - pr.left) : pw * .56;
                            const rx = Math.min(pw - 64, Math.max(btnRight + 74, (gutterX + exitX) * .54));
                            const ry = Math.min(ph - 28, gridBot + (ph - gridBot) * .56);
                            const rr = Math.min(22, Math.max(14, (ph - gridBot) * .22));
                            pRing.setAttribute('cx', rx.toFixed(1)); pRing.setAttribute('cy', ry.toFixed(1)); pRing.setAttribute('r', rr.toFixed(1));
                            pDots.setAttribute('cx', rx.toFixed(1)); pDots.setAttribute('cy', ry.toFixed(1)); pDots.setAttribute('r', (rr * 1.32).toFixed(1));
                            pAxis.setAttribute('d', 'M' + point(rx - rr * 1.85, ry) + 'h' + (rr * 3.7).toFixed(1) + ' M' + point(rx, ry - rr * 1.5) + 'v' + (rr * 3).toFixed(1));
                        }
                        // 3 restrained scale arcs tucked cleanly in the upper open approach above the gutter
                        pScales.forEach((el, idx) => {
                            const t = .34 + idx * .18;
                            const sy = gridTop * t;
                            const sx = entryX + (gutterX - entryX) * t;
                            const srR = 8 + idx * 1.2;
                            el.setAttribute('d', 'M' + point(sx + srR, sy - 5) + ' Q' + point(sx + srR * 1.6, sy + 1) + ' ' + point(sx + srR * .65, sy + 6));
                        });
                    } else {
                        // Single-column mobile: curve cleanly down right edge behind Card 1, across 28px gap, exit bottom-left toward Anchor 5.
                        const gapY = (c1.bottom + c2.top) / 2 - pr.top;
                        const exitX = Math.max(24, pw * 0.14);
                        const rEdge = Math.min(pw - 18, pw * 0.86);
                        pStrands.forEach((el, i) => {
                            const n = (i - 2) * spread;
                            el.setAttribute('d',
                                'M' + point(entryX + n, 0)
                                + ' C' + point(entryX + n, Math.max(48, gapY * .32))
                                + ' ' + point(rEdge + n, Math.max(64, gapY - 72))
                                + ' ' + point(rEdge * .74 + n, gapY)
                                + ' C' + point(pw * .32 + n, gapY + 26)
                                + ' ' + point(exitX + n, ph - 96)
                                + ' ' + point(exitX + n, ph));
                        });
                        if (pRing && pDots && pAxis) {
                            const rx = pw * .74, ry = gapY, rr = 12;
                            pRing.setAttribute('cx', rx.toFixed(1)); pRing.setAttribute('cy', ry.toFixed(1)); pRing.setAttribute('r', rr);
                            pDots.setAttribute('cx', rx.toFixed(1)); pDots.setAttribute('cy', ry.toFixed(1)); pDots.setAttribute('r', (rr * 1.32).toFixed(1));
                            pAxis.setAttribute('d', 'M' + point(rx - rr * 1.6, ry) + 'h' + (rr * 3.2).toFixed(1) + ' M' + point(rx, ry - rr * 1.4) + 'v' + (rr * 2.8).toFixed(1));
                        }
                        pScales.forEach(el => el.setAttribute('d', ''));
                    }
                }
            }
        }
        const ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
        [lead,copy,metrics,story,prodSec,root.querySelector('.spr-hero')].filter(Boolean).forEach(el=>ro?.observe(el));
        window.addEventListener('scroll',()=>{if(limit && !pending) pending=requestAnimationFrame(move)}, {...sig,passive:true});
        window.addEventListener('resize',fit,sig);
        window.addEventListener('pageshow',fit,sig);
        document.fonts?.ready.then(fit);
        sig.signal.addEventListener('abort',()=>{
            ro?.disconnect(); cancelAnimationFrame(pending); copy.style.transform='';
        },{once:true});
        fit();
        return move;
    }


    function mount(root) {
        if (!root || !(root instanceof Element)) return null;
        if (instances.has(root)) dispose(root);

        const events = new AbortController();
        const sig = { signal: events.signal };
        const syncCopy = homeJoin(root, sig);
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
        let rescanScheduled = false;
        let disposed = false;
        let activeRafCount = 0;
        let prevOverlayOpen = false;

        function cancelMetricRaf(block) {
            if (block.raf) {
                cancelAnimationFrame(block.raf);
                block.raf = 0;
                activeRafCount = Math.max(0, activeRafCount - 1);
            }
        }
        function restoreMetrics(block) {
            cancelMetricRaf(block);
            for (const item of block.items) {
                if (item.dd.textContent !== item.original) item.dd.textContent = item.original;
            }
        }
        function runMetrics(block) {
            if (block.raf || disposed) return;
            const duration = 850;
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
                    const elapsed = now - start - item.delay;
                    if (elapsed <= 0) {
                        item.dd.textContent = item.prefix + '0' + item.suffix;
                        done = false;
                        continue;
                    }
                    const progress = Math.min(1, elapsed / duration);
                    if (progress < 1) {
                        const eased = 1 - Math.pow(1 - progress, 3);
                        item.dd.textContent = item.prefix + Math.round(item.target * eased) + item.suffix;
                        done = false;
                    } else {
                        item.dd.textContent = item.original;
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
                        delay: i * 70,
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
            sections = [...root.querySelectorAll(SECTION_SEL)];
            const explicitZones = [...root.querySelectorAll('[data-spr-space-zone]')];
            const mainEl = root.querySelector('main');
            allowedZones = explicitZones.length ? explicitZones : (mainEl ? [mainEl] : [root]);
            restZones = [...root.querySelectorAll(REST_SEL)];

            // Reconcile metrics blocks: cancel & drop detached, add new
            const currentMetrics = new Set(root.querySelectorAll('.spr-metrics'));
            for (const [el, block] of metricMap.entries()) {
                if (!currentMetrics.has(el)) {
                    restoreMetrics(block);
                    metricMap.delete(el);
                }
            }
            for (const el of currentMetrics) {
                if (!metricMap.has(el)) metricMap.set(el, createMetricBlock(el));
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

            // Reconcile one-shot reveal elements (never hide above-the-fold or under reduced motion)
            reveals = [...root.querySelectorAll('[data-spr-reveal]')];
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
                if (rect.top < vh * 0.96) {
                    finishReveal(el);
                } else {
                    el.dataset.sprRevealState = 'armed';
                    pendingReveals.add(el);
                }
            }

            // Reconcile IntersectionObserver targets
            const nextObserved = new Set([...sections, ...currentMetrics, ...allowedZones, ...restZones, ...pendingReveals]);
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
            root.classList.toggle('spr-reduced', st.reduced);
            syncCopy?.();
            const nextSpaceState = st.farRunning ? 'running' : 'paused';
            if (root.dataset.sprSpaceState !== nextSpaceState) {
                root.dataset.sprSpaceState = nextSpaceState;
            }

            const photons = root.querySelector('.spr-space__photons');
            if (photons) photons.classList.toggle('spr-running', st.farRunning);

            // Sync all footer motion toggles within this root
            root.querySelectorAll('[data-spr-reduce]').forEach(toggle => {
                toggle.checked = st.reduced;
                toggle.disabled = st.locked;
                toggle.setAttribute('aria-disabled', String(st.locked));
                if (toggle.parentElement) {
                    toggle.parentElement.title = st.locked ? (toggle.dataset.sprLocked || '') : '';
                    toggle.parentElement.hidden = false;
                }
            });

            const art = root.querySelector('[data-spr-motion]');
            const img = activeImage;
            for (const section of sections) {
                const imgReady = section !== art || !img || img.naturalWidth > 0;
                const enabled = !st.reduced && imgReady;
                const isVis = visible.has(section);
                section.classList.toggle('spr-moving', enabled && (isVis || section.classList.contains('spr-moving')));
                section.classList.toggle('spr-running', enabled && isVis && !st.hidden && !st.modalOpen);
            }

            if (st.reduced) {
                for (const el of reveals) {
                    if (el.dataset.sprRevealState === 'armed' || el.dataset.sprRevealState === 'in') {
                        finishReveal(el);
                    }
                }
            }

            for (const block of metricMap.values()) {
                if (st.reduced) {
                    restoreMetrics(block);
                    block.el.classList.remove('spr-moving');
                } else if (st.hidden || st.modalOpen) {
                    cancelMetricRaf(block);
                } else if (!block.started && visible.has(block.el)) {
                    block.started = true;
                    block.el.classList.add('spr-moving');
                    runMetrics(block);
                }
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
                ro?.disconnect();
                mo?.disconnect();
                for (const tid of revealTimers) clearTimeout(tid);
                revealTimers.clear();
                for (const el of reveals) {
                    el.dataset.sprRevealState = 'done';
                    el.dataset.sprRevealed = '1';
                }
                pendingReveals.clear();
                for (const section of sections) section.classList.remove('spr-moving', 'spr-running');
                for (const block of metricMap.values()) {
                    restoreMetrics(block);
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

