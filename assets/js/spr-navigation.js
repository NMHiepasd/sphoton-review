(() => {
    const header = document.querySelector('[data-spr-header]');
    if (!header || header.dataset.sprReady) return;
    header.dataset.sprReady = 'true';
    const toggle = header.querySelector('.spr-toggle');
    const nav = header.querySelector('nav');
    const mobile = matchMedia('(max-width: 68rem)');
    const controls = [...header.querySelectorAll('.spr-group button')];
    const expanded = button => button.getAttribute('aria-expanded') === 'true';
    function panel(button, open) {
        button.setAttribute('aria-expanded', String(open));
        document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
    }
    function collapse() {
        controls.forEach(button => panel(button, false));
    }
    function menu(open) {
        collapse();
        panel(toggle, open);
        nav.hidden = mobile.matches && !open;
        toggle.setAttribute('aria-label', open ? toggle.dataset.sprClose : toggle.dataset.sprOpen);
        for (const el of document.querySelectorAll('main, footer, .spr-skip')) el.inert = open;
        document.body.classList.toggle('spr-locked', open);
        header.dataset.sprMenuOpen = open ? 'true' : '';
    }
    let wasScrolled = null;
    function syncScrolled() {
        const scrolled = window.scrollY > 12;
        if (scrolled === wasScrolled) return;
        wasScrolled = scrolled;
        if (scrolled) header.dataset.sprScrolled = 'true';
        else delete header.dataset.sprScrolled;
    }
    window.addEventListener('scroll', syncScrolled, { passive: true });
    window.addEventListener('pageshow', () => {
        menu(false);
        syncScrolled();
    });
    syncScrolled();
    toggle.onclick = () => menu(!expanded(toggle));
    controls.forEach(button => {
        button.onclick = () => {
            const open = !expanded(button);
            if (!nav.contains(button)) menu(false);
            collapse();
            panel(button, open);
        };
    });
    document.addEventListener('click', event => {
        if (!header.contains(event.target) || event.target.closest('a, [data-spr-consult]')) menu(false);
        else if (!event.target.closest('.spr-group, .spr-toggle')) collapse();
    });
    header.addEventListener('focusout', event => {
        const group = event.target.closest('.spr-group');
        if (group && !group.contains(event.relatedTarget)) collapse();
    });
    header.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            const active = controls.find(expanded);
            if (active) {
                collapse();
                active.focus();
            } else if (expanded(toggle)) {
                menu(false);
                toggle.focus();
            }
        }
        if (event.key === 'Tab' && expanded(toggle)) {
            const items = [...header.querySelectorAll('a, button')].filter(el => el.getClientRects().length);
            if (event.target === (event.shiftKey ? items[0] : items.at(-1))) {
                event.preventDefault();
                (event.shiftKey ? items.at(-1) : items[0]).focus();
            }
        }
    });
    // One set of localized links, expanded and usable even without scripting.
    const compactFooter = matchMedia('(max-width:42rem)');
    const groups = [...document.querySelectorAll('[data-spr-foot-group]')].map(section => {
        const title = section.querySelector('h2');
        const links = section.querySelector('.spr-foot__links');
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        details.append(summary);
        return () => {
            const focus = document.activeElement;
            if (compactFooter.matches) {
                if (links.contains(focus)) details.open = true;
                summary.append(title);
                details.append(links);
                section.append(details);
            } else {
                section.replaceChildren(title, links);
            }
            if (links.contains(focus)) focus.focus({preventScroll:true});
            if (focus === summary && !compactFooter.matches) {
                links.querySelector('a')?.focus({preventScroll:true});
            }
        };
    });
    const layoutFooter = () => groups.forEach(render => render());
    compactFooter.addEventListener('change', layoutFooter);
    layoutFooter();

    const about = document.querySelector('.spr-about');
    const overview = header.querySelector('nav a[href$="#gioi-thieu"]');
    const ecosystem = document.querySelector('footer a[href$="#he-sinh-thai"]');
    if (about) {
        const links = [...document.querySelectorAll('footer a[href*="section=about#"]')];
        const languages = header.querySelectorAll('.spr-lang a[hreflang]');
        function syncAbout() {
            const hash = location.hash;
            const target = hash && document.getElementById(hash.slice(1));
            const section = target && about.contains(target) ? target.closest('[data-spr-about]') : null;
            const active = section ? '#' + section.id : '#gioi-thieu';
            for (const link of links) {
                if (link.hash === active) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            }
            for (const link of languages) link.hash = section ? hash : active;
        }
        syncAbout();
        window.addEventListener('hashchange', syncAbout);
        window.addEventListener('pageshow', syncAbout);
    } else if (document.getElementById('home') && overview && ecosystem) {
        function redirectLegacy() {
            if (location.hash === '#he-sinh-thai') location.replace(ecosystem.href);
            if (location.hash === '#ve-sphoton') location.replace(overview.href);
        }
        redirectLegacy();
        window.addEventListener('hashchange', redirectLegacy);
    }
    // Keep the current reading position across locale changes on the home page.
    const anchors = document.querySelector('.spr-products__legacy')
            ? ['#du-an', '#lo-trinh', '#nang-luc-ai', '#giai-phap-ai']
            : [];
    if (anchors.length) {
        const languages = [...header.querySelectorAll('.spr-lang a[hreflang]')];
        const syncAnchor = () => {
            const hash = anchors.includes(location.hash) ? location.hash : '';
            for (const link of languages) link.hash = hash;
        };
        syncAnchor();
        window.addEventListener('hashchange', syncAnchor);
    }
    // The HTTP redirect keeps legacy fragments. Resolve them only on the matching page.
    const aliases = new Map([
        ['modules-ecosystem','san-pham'], ['erp-solutions','product-workdone'],
        ['ecommerce-solutions','product-ecom'], ['sphoton-chat','product-chat'],
        ['tu-van-san-pham','lien-he'], ['services-hud-showcase','spr-choose'],
        ['danh-sach-viec-lam','spr-openings'], ['van-hoa-sphoton','spr-culture'],
        ['ban-sao-so','spr-detail-flow'], ['loyalty','spr-detail-flow'],
        ['tong-quan-giai-phap','chi-tiet'], ['loi-ich','spr-detail-flow'],
        ['dang-ky-tu-van','spr-detail-contact'], ['dang-ky-trai-nghiem','spr-detail-contact']
    ]);
    function resolveAnchor() {
        const key = location.hash.slice(1);
        const picker = document.querySelector('.spr-products--catalog');
        const id = key === 'smartclinic' ? 'product-smartclinic' : aliases.get(key) || key;
        if (picker) {
            const option = [...picker.querySelectorAll('a[data-spr-explore]')].find(a => a.dataset.sprExplore === id);
            if (option && option.pathname !== location.pathname) {
                location.replace(option.href);
                return;
            }
        }
        if (key === 'ivenzi' && picker) {
            const dest = new URL(location.href);
            dest.searchParams.delete('detail');
            dest.searchParams.set('product','ivenzi');
            dest.hash = 'san-pham';
            location.replace(dest);
            return;
        }
        const apply = key === 'ung-tuyen-ngay' && document.getElementById(key);
        if (apply) {
            apply.scrollIntoView({block:'center'});
            apply.focus({preventScroll:true});
        }
        const target = aliases.get(key);
        if (target && document.getElementById(target)) location.replace('#' + target);
    }
    resolveAnchor();
    window.addEventListener('hashchange', resolveAnchor);
    // Read the final fragment after page-specific navigation has updated its links.
    const preserve = new Set(['lien-he','san-pham','giai-phap','cau-chuyen','quy-trinh-hop-tac',
        'home','product-workdone','product-ecom','product-chat','spr-detail-flow','spr-detail-contact',
        'vi-du-trien-khai','spr-openings','spr-culture','ung-tuyen-ngay','spr-choose']);
    const isPreservedAnchor = key => preserve.has(key) || /^muc-\d+$/.test(key);
    function syncPosition() {
        const key = location.hash.slice(1);
        for (const link of header.querySelectorAll('.spr-lang a[hreflang]')) {
            if ((isPreservedAnchor(key) && document.getElementById(key)) || key === 'ung-tuyen-ngay' ||
                (key === 'tu-van' && document.getElementById('home'))) link.hash = key;
            else if (isPreservedAnchor(link.hash.slice(1))) link.hash = '';
        }
    }
    syncPosition();
    window.addEventListener('load', () => {
        syncPosition();
        if (location.hash === '#ung-tuyen-ngay') resolveAnchor();
    });
    window.addEventListener('popstate', () => queueMicrotask(syncPosition));
    window.addEventListener('pageshow', () => queueMicrotask(syncPosition));
    window.addEventListener('hashchange', () => queueMicrotask(syncPosition));
    mobile.addEventListener('change', () => menu(false));
    menu(false);
})();
