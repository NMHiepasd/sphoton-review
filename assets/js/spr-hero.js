(() => {
    if (!('IntersectionObserver' in window)) return;
    const motion = matchMedia('(prefers-reduced-motion:no-preference)');
    const instances = new Map();

    const key = 'sphoton.reduceMotion';
    let reduced = false;
    function readPreference() {
        try { reduced = localStorage.getItem(key) === '1'; }
        catch { /* Keep the live preference if storage is blocked. */ }
    }
    readPreference();

    // Measure only on resize. The same curve drives the stroke and the spark.
    function fitArc(svg) {
        const {width:w, height:h} = svg.getBoundingClientRect();
        if (!w || !h) return;
        const panel = getComputedStyle(svg.parentElement);
        const gutter = parseFloat(panel.paddingRight);
        const gap = parseFloat(panel.paddingBottom);
        const x = w - gutter * .45;
        const y = h - gap * .46;
        const bend = Math.min(w * .24, gap * 3);
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.querySelectorAll('path').forEach((path, i) => {
            const delta = [0,-1,1][i];
            const edge = x + delta * Math.min(5,gutter * .18);
            const curve = 'M0 ' + (y + delta * gap * .28) +
                ' Q' + w * .45 + ' ' + (h - 2) + ' ' + (x - bend) + ' ' + y +
                ' C' + (edge - bend * .16) + ' ' + (y - gap * .12) + ' ' + edge + ' ' + (y - gap * .2) +
                ' ' + edge + ' ' + (y - gap * .68) +
                ' Q' + edge + ' ' + (h * .5) + ' ' + (w + delta * 6) + ' -32';
            path.setAttribute('d', curve);
            if (!i) {
                svg.style.setProperty('--spr-flight', 'path("' + curve + '")');
                svg.querySelector('.spr-spark').setAttribute('transform','translate(' + (x-bend) + ' ' + y + ')');
            }
        });
    }

    function mount(root) {
        if (instances.has(root)) return;
        const art = root.querySelector('[data-spr-motion]');
        const sections = [...root.querySelectorAll('.spr-ai-map, .spr-about__years, #quy-trinh-hop-tac ol, .spr-invite .spr-container')];
        if (art) sections.push(art);
        const metricBlocks = [...root.querySelectorAll('.spr-metrics')].map(el => ({
            el,
            started: false,
            raf: 0,
            items: [...el.querySelectorAll('dd')].map((dd, i) => {
                const original = dd.textContent;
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
        }));
        function restoreMetrics(block) {
            if (block.raf) { cancelAnimationFrame(block.raf); block.raf = 0; }
            for (const item of block.items) item.dd.textContent = item.original;
        }
        function runMetrics(block) {
            const duration = 850;
            const start = performance.now();
            function tick(now) {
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
                block.raf = done ? 0 : requestAnimationFrame(tick);
            }
            tick(start);
        }
        const arc = root.querySelector('.spr-invite .spr-photon');
        const resize = arc && window.ResizeObserver ? new ResizeObserver(() => fitArc(arc)) : null;
        if (arc) fitArc(arc);
        if (resize) resize.observe(arc);
        const image = art?.querySelector('img');
        const visible = new Set();
        const events = new AbortController();
        const options = {signal:events.signal};
        function update() {
            const locked = !motion.matches || root.hasAttribute('data-spr-static');
            const stop = locked || reduced;
            root.classList.toggle('spr-reduced', stop);
            const toggle = root.querySelector('[data-spr-reduce]');
            if (toggle) {
                toggle.checked = stop;
                toggle.disabled = locked;
                toggle.parentElement.title = locked ? toggle.dataset.sprLocked : '';
                toggle.parentElement.hidden = false;
            }
            for (const section of sections) {
                const enabled = !stop && (section !== art || image.naturalWidth > 0);
                section.classList.toggle('spr-moving', enabled && (visible.has(section) || section.classList.contains('spr-moving')));
                section.classList.toggle('spr-running', enabled && visible.has(section) && !document.hidden);
            }
            for (const block of metricBlocks) {
                if (stop) {
                    restoreMetrics(block);
                    block.el.classList.remove('spr-moving');
                } else if (!block.started && visible.has(block.el) && !document.hidden) {
                    block.started = true;
                    block.el.classList.add('spr-moving');
                    runMetrics(block);
                }
            }
        }

        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (entry.intersectionRatio >= .05) visible.add(entry.target);
                else visible.delete(entry.target);
            }
            update();
        }, {threshold:.05});
        for (const section of sections) observer.observe(section);
        for (const block of metricBlocks) observer.observe(block.el);
        // Product navigation replaces the footer without reloading the document.
        root.addEventListener('change', event => {
            if (!event.target.matches('[data-spr-reduce]')) return;
            reduced = event.target.checked;
            try { localStorage.setItem(key, reduced ? '1' : '0'); }
            catch { /* This document still works without storage. */ }
            update();
        }, options);
        root.addEventListener('spr:productchange', update, options);
        window.addEventListener('storage', event => {
            if (event.key === key || event.key === null) { readPreference(); update(); }
        }, options);
        window.addEventListener('pageshow', () => { readPreference(); update(); }, options);
        if (arc && !resize) window.addEventListener('resize', () => fitArc(arc), options);
        image?.addEventListener('load', update, options);
        motion.addEventListener('change', update, options);
        document.addEventListener('visibilitychange', update, options);
        instances.set(root, () => {
            events.abort();
            observer.disconnect();
            resize?.disconnect();
            for (const section of sections) section.classList.remove('spr-moving','spr-running');
            for (const block of metricBlocks) {
                restoreMetrics(block);
                block.el.classList.remove('spr-moving');
            }

            instances.delete(root);
        });
        update();
    }

    function refresh() {
        for (const dispose of instances.values()) dispose();
        document.querySelectorAll('.spr-root').forEach(mount);
    }
    document.addEventListener('spr:motion-refresh', refresh);
    refresh();
})();
