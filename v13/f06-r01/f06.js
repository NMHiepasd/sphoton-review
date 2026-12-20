(() => {
    const picker = document.querySelector('.spr-switch');
    const target = document.querySelector('.spr-inline');
    const form = target?.querySelector('form');
    if (!picker || !form) return;
    const links = [...picker.querySelectorAll('[data-service]')];
    const need = form.elements.namedItem('need');
    const action = document.querySelector('.spr-service-action');
    const cta = action.querySelector('a');
    const defaultLabel = cta.textContent;
    const byHash = hash => links.find(link => link.hash === hash);
    const byId = id => links.find(link => link.dataset.service === id);
    let active;
    const panels=links.map(a=>document.getElementById(a.hash.slice(1)));
    picker.setAttribute('role','tablist');
    links.forEach((a,i)=>{
      a.id='spr-tab-'+i;
      a.setAttribute('role','tab');a.setAttribute('aria-controls',panels[i].id);
      panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('aria-labelledby',a.id);
      panels[i].tabIndex=0;
    });
    const align=()=>{
      const bar=picker.parentElement.parentElement;
      if(bar.getBoundingClientRect().top<=document.querySelector('.spr-head').getBoundingClientRect().bottom+2)
        document.querySelector('.spr-options').scrollIntoView({block:'start',behavior:'instant'});
    };
    picker.addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      const i=links.indexOf(e.target);if(i<0)return;
      const idx={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3,' ':i}[e.key];
      if(idx===undefined)return;
      e.preventDefault();links[idx].focus({preventScroll:true});choose(links[idx],links[idx].hash);align();
    });

    function render(link) {
        active = link;
        for (const item of links) {
            const selected = item === active;
            document.getElementById(item.hash.slice(1)).hidden = !selected;
            item.tabIndex=selected?0:-1;item.setAttribute('aria-selected',String(selected));if (selected) item.setAttribute('aria-current', 'location');
            else item.removeAttribute('aria-current');
        }
        for (const item of document.querySelectorAll('.spr-lang a[hreflang]')) {
            item.hash = active?.hash || '';
        }
        cta.textContent = active ? document.getElementById(active.hash.slice(1)).dataset.serviceCta : defaultLabel;
        action.classList.toggle('is-ready', Boolean(active));
        const id = active?.dataset.service || '';
        if (need.value !== id || form.elements.namedItem('type').value !== (id ? 'service' : '')) {
            need.value = id;
            need.dispatchEvent(new Event('input', {bubbles:true}));
        }
    }

    // The fragment controls navigation. Each history entry remembers only a public service ID.
    function restore() {
        const explicit = byHash(location.hash);
        const link = explicit || byId(history.state?.service) || active || links[0];
        render(link);
        const service = link?.dataset.service || '';
        if (history.state?.service !== service) {
            history.replaceState({...history.state, service}, '');
        }
    }
    function choose(link, hash) {
        if (active !== link || location.hash !== hash) {
            history.pushState({service:link.dataset.service}, '', hash);
        }
        render(link);
    }
    picker.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (!link || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        choose(link, link.hash);align();
    });
    cta.addEventListener('click', event => {
        if (!active || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        choose(active, '#tu-van');
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start'});
    });
    need.addEventListener('change', () => {
        const link = byId(need.value);
        if (!link) return;
        const top = need.getBoundingClientRect().top;
        choose(link, '#tu-van');
        // Keep the field in place when the preceding panel changes height.
        window.scrollBy({top:need.getBoundingClientRect().top - top, behavior:'instant'});
    });
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    window.addEventListener('pageshow', restore);
    target.hidden = false;
    restore();
    picker.closest('.spr-options').classList.add('spr-f6-live');
})();
