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

    function mount(root) {
        if (instances.has(root)) return;
        const art = root.querySelector('[data-spr-motion]');
        if (!art) return;
        const sections = [art, ...root.querySelectorAll('.spr-ai-map')];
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

        }

        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (entry.intersectionRatio >= .05) visible.add(entry.target);
                else visible.delete(entry.target);
            }
            update();
        }, {threshold:.05});
        for (const section of sections) observer.observe(section);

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

        image?.addEventListener('load', update, options);
        motion.addEventListener('change', update, options);
        document.addEventListener('visibilitychange', update, options);
        instances.set(root, () => {
            events.abort();
            observer.disconnect();

            for (const section of sections) section.classList.remove('spr-moving','spr-running');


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
