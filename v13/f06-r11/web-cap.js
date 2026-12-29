(() => {
  const mobile = matchMedia('(max-width: 864px)');
  for (const section of document.querySelectorAll('.spr-webcap')) {
    const buttons = [...section.querySelectorAll('button[aria-controls]')];
    let active = buttons.find(button => button.getAttribute('aria-expanded') === 'true');

    const figure = button => document.getElementById(button.getAttribute('aria-controls'));

    for (const button of buttons) {
      button.disabled = false;
      button.addEventListener('click', () => {
        if (button === active) return;

        const top = button.getBoundingClientRect().top;
        const previous = figure(active);
        previous.hidden = true;
        previous.classList.remove('spr-webcap-picked');
        active.setAttribute('aria-expanded', 'false');

        const selected = figure(button);
        selected.hidden = false;
        selected.classList.add('spr-webcap-picked');
        button.setAttribute('aria-expanded', 'true');
        active = button;

        if (mobile.matches && top >= 0 && top < innerHeight) {
          const shift = button.getBoundingClientRect().top - top;
          if (Math.abs(shift) > 1) scrollBy({ top: shift, behavior: 'instant' });
        }
      });
    }
  }
})();
