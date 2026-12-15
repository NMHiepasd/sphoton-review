(() => {
    for (const root of document.querySelectorAll('.spr-jobs')) {
        if (root.dataset.sprReady) continue;
        const dialog = root.querySelector('dialog');
        const form = dialog.querySelector('form');
        const status = dialog.querySelector('[role=status]');
        const position = form.querySelector('#spr-position');
        const cv = form.querySelector('#spr-cv');
        const fields = [...form.querySelectorAll('[required]')];
        const submit = form.querySelector('[type=submit]');
        let trigger, timer, fail;
        const busy = active => {
            form.inert = active;
            submit.disabled = active;
            if (active) form.setAttribute('aria-busy','true');
            else form.removeAttribute('aria-busy');
        };
        const reset = () => {
            clearTimeout(timer);
            form.reset();
            form.hidden = false;
            busy(false);
            for (const field of fields) field.removeAttribute('aria-invalid');
            status.textContent = '';
            delete dialog.dataset.sprJob;
        };
        for (const button of root.querySelectorAll('[data-spr-apply]')) {
            button.addEventListener('click', () => {
                trigger = button;
                reset();
                fail = new URLSearchParams(location.search).get('apply') === 'offline';
                position.value = button.dataset.sprTitle;
                dialog.dataset.sprJob = button.dataset.sprApply;
                dialog.showModal();
                dialog.scrollTop = 0;
            });
        }
        dialog.querySelector('[data-spr-dismiss]').addEventListener('click', () => dialog.close());
        dialog.addEventListener('close', () => {
            if (dialog.open) return;
            reset();
            trigger?.focus({preventScroll:true});
        });
        dialog.addEventListener('keydown', event => {
            if (event.key !== 'Tab') return;
            const nodes = [...dialog.querySelectorAll('button:enabled,input,textarea')].filter(el=>el.offsetHeight && !el.closest('[inert]'));
            const edge = event.shiftKey ? nodes[0] : nodes.at(-1);
            if (document.activeElement === edge || document.activeElement === status) {
                event.preventDefault();
                (event.shiftKey ? nodes.at(-1) : nodes[0]).focus();
            }
        });
        form.querySelector('[data-spr-fill]').addEventListener('click', () => {
            for (const field of fields) {
                field.value = field.placeholder;
                field.removeAttribute('aria-invalid');
            }
            status.textContent = '';
            submit.focus();
        });
        form.addEventListener('input', event => {
            event.target.removeAttribute('aria-invalid');
            status.textContent = '';
        });
        form.addEventListener('submit', event => {
            event.preventDefault();
            if (submit.disabled || !dialog.open) return;
            const invalid = fields.filter(field => !field.value.trim() || !field.validity.valid ||
                (field === cv && field.value !== cv.placeholder));
            if (invalid.length) {
                invalid.forEach(field => field.setAttribute('aria-invalid','true'));
                status.textContent = form.dataset.sprInvalid;
                invalid[0].focus();
                return;
            }
            // Local simulation only. Do not serialize, fetch or persist candidate data.
            busy(true);
            status.textContent = form.dataset.sprBusy;
            status.focus();
            timer = setTimeout(() => {
                if (!dialog.open) return;
                busy(false);
                if (fail) {
                    fail = false;
                    status.textContent = form.dataset.sprError;
                    submit.focus();
                } else {
                    status.textContent = form.dataset.sprSuccess + ' · ' + position.value;
                    form.reset();
                    form.hidden = true;
                    status.focus();
                }
            }, 650);
        });
        const share = root.querySelector('[data-spr-share]');
        share?.addEventListener('click', async () => {
            const url = new URL(share.dataset.sprShare, location.href).href;
            const result = share.nextElementSibling;
            const fallback = result.nextElementSibling;
            try {
                await navigator.clipboard.writeText(url);
                result.textContent = share.dataset.sprOk;
                fallback.hidden = true;
            } catch {
                result.textContent = share.dataset.sprManual;
                fallback.hidden = false;
                fallback.value = url;
                fallback.select();
            }
        });
        root.dataset.sprReady = 'true';
    }
})();
