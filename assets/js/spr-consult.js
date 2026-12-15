(() => {
    const root = document.querySelector('.spr-root');
    const drawer = root?.querySelector('#spr-advice');
    if (!drawer?.showModal || drawer.dataset.sprReady) return;
    drawer.dataset.sprReady = 'true';
    const policy = root.querySelector('#spr-data-policy');
    const form = drawer.querySelector('form');
    const field = key => form.elements.namedItem(key);
    const need = field('need');
    const notice = form.querySelector('[data-spr-policy]');
    const references = () => [...form.querySelectorAll('[data-spr-reference]')];
    const viewport = window.visualViewport;
    let opener, scrollY;
    const {syncNeed, clearStatus} = bindForm(form);
    const inline = root.querySelector('.spr-inline');
    if (inline) {
        // Reuse the same fields, labels and validation without sharing input values.
        const local = form.cloneNode(true);
        local.querySelectorAll('[data-spr-reference],option[data-spr-type]:not([data-spr-type="service"])').forEach(el => el.remove());
        local.querySelectorAll('optgroup').forEach(group => { if (!group.childElementCount) group.remove(); });
        local.querySelector('option[value=""]').disabled = true;
        local.querySelector('[autofocus]')?.removeAttribute('autofocus');
        for (const attr of ['id','for','aria-describedby']) {
            local.querySelectorAll('[' + attr + ']').forEach(el => el.setAttribute(attr, 'inline-' + el.getAttribute(attr)));
        }
        local.elements.namedItem('source').value = 'services';
        local.querySelector('[data-spr-policy]').onclick = () => policy.showModal();
        const controls = bindForm(local);
        inline.append(local);
        window.addEventListener('pagehide', () => {
            local.reset();
            controls.clearStatus();
        });
    }

    // Preserve the local links and disclosures when native modal dialogs are unavailable.
    function prepareTriggers(scope) {
        scope.querySelectorAll('[data-spr-consult]').forEach(node => {
            if (node.matches('button')) return;
            const button = document.createElement('button');
            button.type = 'button';
            for (const {name, value} of node.attributes) {
                if (name !== 'href') button.setAttribute(name, value);
            }
            button.append(...node.childNodes);
            (node.closest('details') || node).replaceWith(button);
        });
        scope.querySelectorAll('[data-spr-consult]').forEach(button => {
            button.setAttribute('aria-haspopup', 'dialog');
            button.setAttribute('aria-controls', drawer.id);
        });
    }
    prepareTriggers(root);
    root.addEventListener('spr:productchange', event => prepareTriggers(event.target));

    function reset() {
        clearStatus();
        form.reset();
        for (const key of ['source', 'project', 'type']) field(key).value = '';
        references().forEach(ref => ref.hidden = true);
        form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
        form.querySelectorAll('.spr-drawer__error').forEach(el => el.hidden = true);
    }
    function fit() {
        if (!viewport || !drawer.open) return;
        drawer.style.height = viewport.height + 'px';
        drawer.style.top = viewport.offsetTop + 'px';
        if (form.contains(document.activeElement)) {
            document.activeElement.scrollIntoView({block:'nearest'});
        }
    }
    function close() {
        if (policy.open) policy.close();
        if (drawer.open) drawer.close();
        reset();
        viewport?.removeEventListener('resize', fit);
        viewport?.removeEventListener('scroll', fit);
        root.classList.remove('spr-drawer-open');
        opener?.focus({preventScroll:true});
        window.scrollTo({top:scrollY, behavior:'instant'});
        opener = null;
    }
    root.addEventListener('click', event => {
        const button = event.target.closest('[data-spr-consult]');
        if (!button || drawer.open) return;
        event.preventDefault();
        opener = button;
        scrollY = window.scrollY;
        reset();
        const {sprSource, sprProject, sprNeed} = button.dataset;
        field('source').value = sprSource || 'general';
        const ref = references().find(el => el.dataset.sprReference === sprProject);
        if (ref) {
            field('project').value = sprProject;
            ref.hidden = false;
        }
        need.value = sprNeed || '';
        if (need.selectedIndex < 0) need.selectedIndex = 0;
        syncNeed();
        root.classList.add('spr-drawer-open');
        drawer.showModal();
        viewport?.addEventListener('resize', fit);
        viewport?.addEventListener('scroll', fit);
        fit();
        form.scrollTop = 0;
    });
    drawer.querySelector('[data-spr-close]').onclick = close;
    drawer.oncancel = event => { event.preventDefault(); close(); };
    drawer.addEventListener('click', event => {
        if (event.target === drawer && event.clientX < drawer.getBoundingClientRect().left) close();
    });
    notice.onclick = () => policy.showModal();
    policy.querySelector('button').onclick = () => policy.close();
    policy.onclose = () => { if (drawer.open) notice.focus(); };
    window.addEventListener('pagehide', () => { if (drawer.open) close(); });

    for (const dialog of [drawer, policy]) {
        dialog.addEventListener('keydown', event => {
            if (event.key !== 'Tab') return;
            const items = [...dialog.querySelectorAll('button,input:not([type="hidden"]),select,textarea')];
            const first = items[0], last = items.at(-1);
            if (event.target === (event.shiftKey ? first : last)) {
                event.preventDefault();
                (event.shiftKey ? last : first).focus();
            }
        });
    }
    function bindForm(form) {
        const field = key => form.elements.namedItem(key);
        const need = field('need');
        let timer;
        let failOnce = new URLSearchParams(location.search).get('consult') === 'offline';
        const status = form.querySelector('[role="status"]');
        const submit = form.querySelector('[type="submit"]');
        function syncNeed() {
            field('type').value = need.selectedOptions[0]?.dataset.sprType || '';
        }
        function clearStatus() {
            clearTimeout(timer);
            timer = null;
            submit.removeAttribute('aria-disabled');
            status.textContent = '';
            status.classList.remove('spr-drawer__error');
        }
        function validate(el) {
            const value = el.value.trim();
            const phone = value.replace(/[\s().-]/g, '');
            const valid = el === field('contact')
                ? (/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value) || /^\+?[0-9]{8,15}$/.test(phone))
                : Boolean(value);
            el.setAttribute('aria-invalid', String(!valid));
            document.getElementById(el.getAttribute('aria-describedby')).hidden = valid;
            return valid;
        }
        form.oninput = event => {
            clearStatus();
            if (event.target === need) syncNeed();
            if (event.target.hasAttribute('aria-invalid')) validate(event.target);
        };
        need.onchange = syncNeed;
        form.onsubmit = event => {
            event.preventDefault();
            if (timer || submit.hasAttribute('aria-disabled')) return;
            clearStatus();
            syncNeed();
            const invalid = [field('name'),field('contact'),need].filter(el => !validate(el));
            if (invalid.length) {
                invalid[0].focus();
                return;
            }
            // Simulate latency only. No serialization, network, analytics or persistence.
            submit.setAttribute('aria-disabled','true');
            status.textContent = form.dataset.sprLoading;
            status.scrollIntoView({block:'nearest'});
            timer = setTimeout(() => {
                timer = null;
                const failed = failOnce || !navigator.onLine;
                failOnce = false;
                if (failed) submit.removeAttribute('aria-disabled');
                status.classList.toggle('spr-drawer__error',failed);
                status.textContent = failed ? form.dataset.sprFailed : form.dataset.sprValid;
                status.scrollIntoView({block:'nearest'});
            }, 650);
        };
        return {syncNeed, clearStatus};
    }
})();
