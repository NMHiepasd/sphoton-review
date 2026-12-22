(() => {
    const root = document.currentScript.closest('.spr-options');
    if (!root || !window.MutationObserver) return;
    const tabs = [...root.querySelectorAll('.spr-switch [data-service]')];
    const target = tabs.find(a => a.hash === location.hash)
        || tabs.find(a => a.dataset.service === history.state?.service)
        || tabs[0];
    if (!target) return;

    // Observe only sibling panels during parsing. closing.js owns all later navigation.
    const initial = target.hash.slice(1);
    const pending = [];
    const observer = new MutationObserver(records => {
        for (const record of records) {
            for (const node of record.addedNodes) {
                if (!node.matches?.('.spr-capabilities')) continue;
                if (node.id !== initial) node.hidden = true;
                pending.push(node);
            }
        }
        if (pending.length >= tabs.length) observer.disconnect();
    });
    observer.observe(root, {childList: true});
    document.addEventListener('DOMContentLoaded', () => {
        observer.disconnect();
        // Preserve the readable, anchor-based fallback if the deferred controller failed.
        if (!root.classList.contains('spr-f6-live')) {
            for (const panel of pending) panel.hidden = false;
        }
    }, {once: true});
})();
