// Keep the document and native disclosure controls usable without scripts.
(() => {
    const toc = document.querySelector('.spr-info__toc');
    if (!toc) return;
    const side = toc.closest('.spr-info__side');
    const grid = side.parentElement;
    const header = document.querySelector('.spr-head');
    const links = [...toc.querySelectorAll('a')];
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    const narrow = matchMedia('(max-width:52rem)');
    const notes = side.querySelector('details:not(.spr-info__toc)');
    let observer, current, line;

    function markSection() {
        // The reading line sits just below the sticky header and anchor offset.
        let index = 0;
        for (let i = 1; i < sections.length; i++) {
            if (sections[i].getBoundingClientRect().top > line) break;
            index = i;
        }
        // On tall screens several final anchors can share the same scroll limit.
        if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight) {
            const target = sections.findIndex(section => '#' + section.id === location.hash);
            index = target >= 0 && sections[target].getBoundingClientRect().top >= line - 25
                ? target : sections.length - 1;
        }
        if (current === links[index]) return;
        current?.removeAttribute('aria-current');
        current = links[index];
        current.setAttribute('aria-current', 'location');
        // Keep the highlighted entry visible without scrolling the document.
        if (toc.open && side.hasAttribute('data-pinned') && side.scrollHeight > side.clientHeight) {
            const box = side.getBoundingClientRect();
            const item = current.getBoundingClientRect();
            if (item.top < box.top) side.scrollTop -= box.top - item.top;
            else if (item.bottom > box.bottom) side.scrollTop += item.bottom - box.bottom;
        }
    }

    function fit() {
        const top = header.offsetHeight + 16;
        grid.style.setProperty('--spr-reading-top', top + 'px');
        // Use the same viewport threshold for both documents, regardless of label length.
        const available = innerHeight - top - 16;
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
        side.toggleAttribute('data-pinned', !narrow.matches && !notes.open &&
            available >= 25 * rem);
    }

    function measure() {
        fit();
        if (!('IntersectionObserver' in window)) return;
        line = Math.min(innerHeight - 2, header.offsetHeight + 40);
        observer?.disconnect();
        observer = new IntersectionObserver(markSection, {
            rootMargin: '-' + line + 'px 0px -' + (innerHeight - line - 2) + 'px 0px'
        });
        sections.forEach(section => observer.observe(section));
        markSection();
    }

    function layout() {
        toc.open = !narrow.matches;
        measure();
    }

    toc.addEventListener('click', event => {
        if (!narrow.matches || event.defaultPrevented || event.button ||
            event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        if (event.target.closest('a[href^="#"]')) toc.open = false;
    });
    side.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        const group = event.target.closest('details[open]');
        if (!group) return;
        group.open = false;
        group.querySelector('summary').focus();
    });

    notes.addEventListener('toggle', fit);
    layout();
    if ('IntersectionObserver' in window) {
        const footer = document.querySelector('footer');
        if (footer) new IntersectionObserver(markSection, {threshold:1}).observe(footer);
        window.addEventListener('hashchange', markSection);
        document.addEventListener('scrollend', markSection);
    }
    narrow.addEventListener('change', layout);
    window.addEventListener('resize', measure);
    if ('ResizeObserver' in window) {
        new ResizeObserver(fit).observe(side);
        new ResizeObserver(measure).observe(header);
    }
})();
