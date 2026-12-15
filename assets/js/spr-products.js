(() => {
    const controllers = new WeakMap();

    function destroy(root) {
        controllers.get(root)?.abort();
        controllers.delete(root);
    }

    function init(root) {
        destroy(root);
        const list = root.querySelector('.spr-products__tabs');
        const tabs = [...list.querySelectorAll('[data-spr-key]')];
        const panels = [...root.querySelectorAll('[data-spr-product]')];
        if (!tabs.length || panels.length !== tabs.length) return;
        const controller = new AbortController();
        controllers.set(root, controller);
        const options = { signal: controller.signal };

        list.setAttribute('role', 'tablist');
        list.setAttribute('aria-labelledby', root.id + '-title');
        tabs.forEach((tab, i) => {
            tab.id = root.id + '-tab-' + tab.dataset.sprKey;
            panels[i].id = root.id + '-panel-' + tab.dataset.sprKey;
            tab.setAttribute('role', 'tab');
            tab.setAttribute('aria-controls', panels[i].id);
            panels[i].setAttribute('role', 'tabpanel');
            panels[i].setAttribute('aria-labelledby', tab.id);
        });

        function select(i, focus) {
            const id = tabs[i].dataset.sprKey;
            root.dataset.sprSelected = id;
            tabs.forEach((tab, n) => {
                tab.tabIndex = i === n ? 0 : -1;
                tab.setAttribute('aria-selected', String(i === n));
                panels[n].hidden = i !== n;
                if (i !== n) panels[n].querySelector('details')?.removeAttribute('open');
            });
            if (focus) {
                tabs[i].focus();
                if (root.id === 'san-pham' && /^https?:$/.test(location.protocol)) syncPage(id);
            }
        }

        list.addEventListener('click', event => {
            const i = tabs.indexOf(event.target.closest('[role="tab"]'));
            if (i >= 0) select(i, true);
        }, options);

        list.addEventListener('keydown', event => {
            const i = tabs.indexOf(event.target);
            if (i < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
            const count = tabs.length;
            const cols = getComputedStyle(list).gridTemplateColumns.split(' ').length;
            let next;
            switch (event.key) {
                case 'Home': next = 0; break;
                case 'End': next = count - 1; break;
                case 'ArrowLeft': next = (i + count - 1) % count; break;
                case 'ArrowRight': next = (i + 1) % count; break;
                case 'ArrowUp':
                case 'ArrowDown': {
                    if (cols >= count) return;
                    const column = tabs.map((_, n) => n).filter(n => n % cols === i % cols);
                    const step = event.key === 'ArrowUp' ? -1 : 1;
                    next = column[(column.indexOf(i) + step + column.length) % column.length];
                    break;
                }
                default: return;
            }
            event.preventDefault();
            select(next, true);
        }, options);

        select(Math.max(0, tabs.findIndex(tab => tab.dataset.sprKey === root.dataset.sprSelected)), false);
        list.hidden = false;
    }

    // Only the homepage instance owns navigation, never embedded copies.
    function syncPage(id) {
        const url = new URL(location.href);
        url.searchParams.set('product', id);
        url.hash = 'san-pham';
        history.replaceState(history.state, '', url);
        for (const link of document.querySelectorAll('.spr-lang a[hreflang]')) {
            const translated = new URL(url);
            translated.searchParams.set('lang', link.hreflang);
            link.href = translated.href;
        }
        const header = document.querySelector('[data-spr-header]');
        if (!header) return;
        const target = [...header.querySelectorAll('#spr-products a')].find(link =>
            new URL(link.href).searchParams.get('product') === id);
        if (!target) return;
        header.querySelector('nav [aria-current]')?.removeAttribute('aria-current');
        target.setAttribute('aria-current', 'page');
        header.querySelector('[aria-controls="spr-products"]').classList.add('spr-active');
        document.title = target.textContent.trim() + ' · sPhoton';
    }

    window.sprProducts = { init, destroy };
    document.querySelectorAll('[data-spr-products]').forEach(init);
})();
