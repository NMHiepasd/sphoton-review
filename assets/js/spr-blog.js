(() => {
    for (const root of document.querySelectorAll('.spr-blog')) {
        if (root.dataset.sprReady) continue;
        root.dataset.sprReady = 'true';
        const news = root.querySelector('.spr-blog__news form');
        if (news) {
            let failOnce = new URLSearchParams(location.search).get('newsletter') === 'offline';
            const email = news.querySelector('input');
            // Text inputs can match :focus-visible even after a pointer click.
            email.addEventListener('pointerdown', () => email.setAttribute('data-spr-pointer', ''));
            email.addEventListener('blur', () => email.removeAttribute('data-spr-pointer'));
            const status = news.querySelector('[role=status]');
            news.addEventListener('input', () => {
                status.textContent = '';
                email.removeAttribute('aria-invalid');
            });
            news.addEventListener('submit', event => {
                event.preventDefault();
                if (!email.validity.valid || !email.value.split('@')[1]?.includes('.')) {
                    email.setAttribute('aria-invalid','true');
                    email.focus();
                    status.textContent = news.dataset.sprInvalid;
                } else if (failOnce) {
                    failOnce = false;
                    status.textContent = news.dataset.sprFail;
                } else {
                    status.textContent = news.dataset.sprSuccess;
                    news.reset();
                }
            });
            news.hidden = false;
        }
        const copy = root.querySelector('[data-spr-copy]');
        if (!copy) continue;
        copy.hidden = false;
        copy.addEventListener('click', async () => {
            const url = new URL(copy.dataset.sprUrl,location.href).href;
            const status = copy.nextElementSibling;
            const fallback = status.nextElementSibling;
            try {
                await navigator.clipboard.writeText(url);
                fallback.hidden = true;
                status.textContent = copy.dataset.sprOk;
            } catch {
                status.textContent = copy.dataset.sprManual;
                fallback.value = url;
                fallback.hidden = false;
                fallback.select();
            }
        });
        const toc = root.querySelector('.spr-toc');
        if (!toc) continue;
        const details = toc.querySelector('details');
        const links = [...toc.querySelectorAll('nav a')];
        const sections = links.map(link => root.querySelector(link.hash));
        if (!links.length || sections.some(section => !section)) continue;
        const photon = toc.querySelector('.spr-toc__photon');
        const compact = matchMedia('(max-width:60rem)');
        const controller = new AbortController();
        const {signal} = controller;
        let frame, active = -1;
        function update() {
            frame = 0;
            if (!details.open) return;
            const top = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 4;
            let index = 0;
            for (let i = 1; i < sections.length; i++) {
                if (sections[i].getBoundingClientRect().top <= top) index = i;
            }
            if (active !== index) {
                if (active >= 0) links[active].removeAttribute('aria-current');
                active = index;
                links[index].setAttribute('aria-current','location');
            }
            const item = links[index];
            const y = item.offsetTop + (item.offsetHeight - 11) / 2;
            const position = 'translateY(' + y + 'px)';
            if (photon.style.transform !== position) photon.style.transform = position;
            photon.hidden = false;
        }
        function schedule() {
            if (!frame && details.open) frame = requestAnimationFrame(update);
        }
        function layout() {
            const tools = root.querySelector('.spr-toc__copy');
            if (compact.matches) root.querySelector('article').append(tools);
            else toc.append(tools);
            toc.toggleAttribute('data-wide', !compact.matches);
            details.open = !compact.matches;
            schedule();
        }
        compact.addEventListener('change', layout, {signal});
        details.addEventListener('toggle', schedule, {signal});
        details.addEventListener('click', event => {
            if (compact.matches && event.target.closest('a') && !event.defaultPrevented &&
                !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) details.open = false;
        }, {signal});
        details.addEventListener('keydown', event => {
            if (event.key === 'Escape' && compact.matches && details.open) {
                details.open = false;
                details.querySelector('summary').focus({preventScroll:true});
            }
        }, {signal});
        layout();
        for (const type of ['scroll','resize','load','pageshow']) {
            window.addEventListener(type, schedule, {passive:true, signal});
        }
        const size = window.ResizeObserver && new ResizeObserver(schedule);
        size?.observe(toc.querySelector('.spr-toc__links'));
        const observer = new MutationObserver(() => {
            if (!root.isConnected) {
                controller.abort();
                cancelAnimationFrame(frame);
                size?.disconnect();
                observer.disconnect();
            }
        });
        observer.observe(document.body,{childList:true,subtree:true});

    }
})();
