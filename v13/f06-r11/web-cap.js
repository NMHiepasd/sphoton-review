(() => {
  const mobile = matchMedia('(max-width: 864px)');
  for (const section of document.querySelectorAll('.spr-webcap')) {
    const buttons = [...section.querySelectorAll('button[aria-controls]')];
    let active = buttons.find(button => button.getAttribute('aria-expanded') === 'true');

    const figure = button => document.getElementById(button.getAttribute('aria-controls'));

    const layout = section.querySelector('.spr-webcap-layout--six');
    const follow = () => {
      if (!layout || mobile.matches || !layout.clientHeight) return;
      const panel = figure(active);
      const progress = buttons.indexOf(active) / (buttons.length - 1);
      const space = Math.max(0, layout.clientHeight - panel.offsetHeight);
      const travel = Math.max(0, innerHeight - panel.offsetHeight - 146);
      panel.style.setProperty('--spr-follow', Math.round(space * progress * .72) + 'px');
      panel.style.setProperty('--spr-pin', Math.round(106 + Math.min(160, travel) * progress) + 'px');
    };
    if (layout) {
      if ('ResizeObserver' in window) new ResizeObserver(follow).observe(layout);
      window.addEventListener('resize', follow);
      follow();
    }

    for (const button of buttons) {
      button.disabled = false;
      button.addEventListener('click', () => {
        if (button === active) return;

        const top = button.getBoundingClientRect().top;
        const previous = figure(active);
        const dy = buttons.indexOf(button) > buttons.indexOf(active) ? -1 : 1;
        const oldTop = previous.getBoundingClientRect().top;
        previous.hidden = true;
        previous.classList.remove('spr-webcap-picked');
        active.setAttribute('aria-expanded', 'false');

        const selected = figure(button);
        selected.style.setProperty('--spr-entry', dy * (mobile.matches ? 7 : 13) + 'px');
        selected.hidden = false;
        selected.classList.add('spr-webcap-picked');
        button.setAttribute('aria-expanded', 'true');
        active = button;
        follow();
        if (layout && !mobile.matches && selected.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const delta = Math.max(-48, Math.min(48, oldTop - selected.getBoundingClientRect().top));
          selected.animate([{ transform: 'translateY(' + delta + 'px)' }, { transform: 'none' }],
            { duration: 380, easing: 'cubic-bezier(.22,.68,.32,1)' });
        }

        if (mobile.matches && top >= 0 && top < innerHeight) {
          const shift = button.getBoundingClientRect().top - top;
          if (Math.abs(shift) > 1) scrollBy({ top: shift, behavior: 'instant' });
        }
      });
    }
  }
})();
