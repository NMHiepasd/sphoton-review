(() => {
    for (const sample of document.querySelectorAll('.spr-root [data-spr-sample]')) {
        const toggle = sample.querySelector('[data-spr-toggle]');
        if (!toggle || !toggle.hidden) continue;

        const labels = Array.from(sample.querySelectorAll('[data-spr-long]'), node => ({
            node, short: node.textContent, long: node.dataset.sprLong
        }));

        toggle.addEventListener('click', () => {
            const active = toggle.getAttribute('aria-pressed') !== 'true';
            toggle.setAttribute('aria-pressed', String(active));
            for (const label of labels) {
                label.node.textContent = active ? label.long : label.short;
            }
        });
        toggle.hidden = false;
    }
})();
