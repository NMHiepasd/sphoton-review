// Real links remain usable offline, in a new tab, or without JavaScript.
(() => {
    const root = document.querySelector('.spr-root');
    const explorer = root?.querySelector('[data-spr-explorer]');
    if (!explorer) return;
    if (!location.hash && !explorer.hasAttribute('data-spr-overview')) explorer.querySelector('.spr-picker')?.scrollIntoView({block:'start'});
    if (location.protocol === 'file:' ||
        root.dataset.sprPickerReady || !window.AbortController || !window.fetch) return;
    root.dataset.sprPickerReady = 'true';
    let pending;
    const route = url => url.pathname + url.search;
    let rendered = route(location);
    function markSelection() {
        const id = root.querySelector('[data-spr-choice][aria-current]')?.dataset.sprChoice;
        for (const link of root.querySelectorAll('[data-spr-explore]')) {
            if (link.dataset.sprExplore === id) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        }
    }
    markSelection();

    async function select(url, push) {
        pending?.abort();
        const request = new AbortController();
        pending = request;
        const picker = root.querySelector('[data-spr-explorer]');
        picker.setAttribute('aria-busy', 'true');
        const timeout = setTimeout(() => request.abort(), 8000);
        try {
            const lang = document.documentElement.lang;
            const {default: panels} = await import('/assets/js/catalog-' + lang + '.js');
            const markup = panels[url.pathname];
            if (!markup) throw new Error('Unknown route');
            const doc = new DOMParser().parseFromString(markup, 'text/html');
            const main = doc.querySelector('[data-spr-explorer]');
            if (!main || !doc.querySelector('#spr-advice')) {
                throw new Error('Product view missing');
            }
            if (pending !== request) return;
            if (request.signal.aborted) throw new Error('Product request timed out');
            if (push) history.pushState(null, '', url);
            rendered = route(url);
            document.title = doc.title;
            document.querySelector('meta[name="description"]').content = doc.querySelector('meta[name="description"]').content;
            // Keep the header controls and consultation listeners mounted.
            // Only the active product changes. Preserve open groups and footer controls.
            for (const selector of ['#spr-languages', '[data-spr-foot-group="products"] .spr-foot__links']) {
                root.querySelector(selector).replaceChildren(...doc.querySelector(selector).children);
            }
            const form = root.querySelector('#spr-advice form');
            form.querySelectorAll('[data-spr-reference]').forEach(node => node.remove());
            form.prepend(...doc.querySelectorAll('#spr-advice [data-spr-reference]'));
            root.querySelector('.spr-products__notice')?.remove();
            const notice = doc.querySelector('.spr-products__notice');
            if (notice) root.querySelector('.spr-products__grid').before(notice);
            picker.replaceWith(main);
            markSelection();
            main.dispatchEvent(new CustomEvent('spr:productchange', {bubbles:true}));
            const overview = main.hasAttribute('data-spr-overview');
            const target = document.getElementById(url.hash.slice(1)) ||
                (!overview && main.querySelector('.spr-picker')) || root.querySelector('#san-pham');
            target.scrollIntoView({block:'start', behavior:'instant'});
            const active = main.querySelector('[data-spr-choice][aria-current]');
            (overview ? target : active || target).focus({preventScroll:true});
        } catch {
            if (pending !== request) return;
            if (push && location.href !== url.href) location.assign(url);
            else location.reload();
        } finally {
            clearTimeout(timeout);
            picker.removeAttribute('aria-busy');
            if (pending === request) pending = null;
        }
    }

    root.addEventListener('click', event => {
        if (pending && event.target.closest('[data-spr-consult]')) {
            pending.abort();
            pending = null;
        }
        const link = event.target.closest('a[data-spr-choice], a[data-spr-explore]');
        if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
            event.shiftKey || event.altKey || link.target) return;
        event.preventDefault();
        if (link.hasAttribute('aria-current') || route(link) === rendered) {
            const active = root.querySelector('[data-spr-choice][aria-current]');
            if (active) {
                active.closest('.spr-picker').scrollIntoView({block:'start',behavior:'instant'});
                active.focus({preventScroll:true});
            }
            pending?.abort();
            pending = null;
            return;
        }
        select(new URL(link.href), true);
    });
    window.addEventListener('popstate', () => {
        if (route(location) !== rendered) {
            const drawer = root.querySelector('#spr-advice[open]');
            if (drawer) {
                root.querySelector('#spr-data-policy[open]')?.close();
                drawer.querySelector('[data-spr-close]').click();
            }
            select(new URL(location.href), false);
        }
        else {
            pending?.abort();
            pending = null;
        }
    });
    window.addEventListener('pagehide', () => {
        pending?.abort();
        pending = null;
    });
})();
