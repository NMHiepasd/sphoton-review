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
    let opener, policyOpener, scrollY;
    const {syncNeed, clearStatus} = bindForm(form);
    function lockScroll() {
        if (root.classList.contains('spr-drawer-open')) return;
        const sbw = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
        root.style.setProperty('--spr-sbw', sbw + 'px');
        root.classList.add('spr-drawer-open');
    }
    function unlockScroll() {
        if (drawer.open || policy.open) return;
        root.classList.remove('spr-drawer-open');
        root.style.removeProperty('--spr-sbw');
    }
    function openPolicy(trigger) {
        policyOpener = trigger || document.activeElement;
        if (!drawer.open) scrollY = window.scrollY;
        lockScroll();
        policy.showModal();
    }
    function closePolicy() {
        if (policy.open) policy.close();
    }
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
        const inlinePolicyBtn = local.querySelector('[data-spr-policy]');
        inlinePolicyBtn.onclick = () => openPolicy(inlinePolicyBtn);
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
        drawer.style.height = '';
        drawer.style.top = '';
        unlockScroll();
        if (opener?.isConnected) opener.focus({preventScroll:true});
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
        lockScroll();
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
    notice.onclick = () => openPolicy(notice);
    policy.querySelector('button').onclick = closePolicy;
    policy.addEventListener('click', event => {
        if (event.target !== policy) return;
        const r = policy.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closePolicy();
    });
    policy.onclose = () => {
        unlockScroll();
        const target = drawer.open ? notice : policyOpener;
        policyOpener = null;
        if (target?.isConnected) target.focus({preventScroll:true});
        if (!drawer.open && typeof scrollY === 'number') window.scrollTo({top:scrollY, behavior:'instant'});
    };
    window.addEventListener('pagehide', () => {
        if (policy.open) closePolicy();
        if (drawer.open) close();
    });

    for (const dialog of [drawer, policy]) {
        dialog.addEventListener('keydown', event => {
            if (event.key !== 'Tab') return;
            const items = [...dialog.querySelectorAll('button,input:not([type="hidden"]),select,textarea')]
                .filter(el => !el.disabled && el.getClientRects().length > 0);
            if (!items.length) return;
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
        function revealDrawerStatus() {
            // A delayed result must never move the document or interrupt another dialog.
            if (!drawer.open || policy.open || !drawer.contains(form) || document.activeElement !== submit) return;
            const box = form.getBoundingClientRect();
            const bottom = status.getBoundingClientRect().bottom;
            if (bottom > box.bottom) form.scrollTop += Math.ceil(bottom - box.bottom);
        }
        function syncNeed() {
            field('type').value = need.selectedOptions[0]?.dataset.sprType || '';
        }
        function clearStatus() {
            clearTimeout(timer);
            timer = null;
            submit.removeAttribute('aria-disabled');
            status.textContent = '';
            delete status.dataset.sprStatus;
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
            status.dataset.sprStatus = 'loading';
            status.textContent = form.dataset.sprLoading;
            if (drawer.contains(form)) revealDrawerStatus();
            else status.scrollIntoView({block:'nearest'});
            timer = setTimeout(() => {
                timer = null;
                const failed = failOnce || !navigator.onLine;
                failOnce = false;
                if (failed) submit.removeAttribute('aria-disabled');
                status.dataset.sprStatus = failed ? 'error' : 'success';
                status.classList.toggle('spr-drawer__error',failed);
                status.textContent = failed ? form.dataset.sprFailed : form.dataset.sprValid;
                revealDrawerStatus();
            }, 650);
        };
        return {syncNeed, clearStatus};
    }
})();
