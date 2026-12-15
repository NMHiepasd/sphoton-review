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
        const links = [...root.querySelectorAll('.spr-blog__reading nav a')];
        const sections = links.map(link => root.querySelector(link.hash));
        let frame;
        const update = () => {
            frame = null;
            const top = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 4;
            const current = Math.max(0, sections.findLastIndex(section => section.getBoundingClientRect().top <= top));
            links.forEach((link,i) => {
                if (i === current) link.setAttribute('aria-current','location');
                else link.removeAttribute('aria-current');
            });
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        const controller = new AbortController();
        for (const type of ['scroll','resize','load','pageshow']) {
            window.addEventListener(type,schedule,{passive:true,signal:controller.signal});
        }
        const observer = new MutationObserver(() => {
            if (!root.isConnected) {
                controller.abort();
                cancelAnimationFrame(frame);
                observer.disconnect();
            }
        });
        observer.observe(document.body,{childList:true,subtree:true});
        schedule();
    }
})();
