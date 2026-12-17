(() => {
  const one = s => document.querySelector(s);
  const choices = [...document.querySelectorAll('[data-choice]')];
  const ids = choices.map(b => b.dataset.choice);
  const modal = one('dialog');
  let selected, theme;
  function select(id, update = true) {
    selected = ids.includes(id) ? id : 'b';
    for (const btn of choices) {
      const active = btn.dataset.choice === selected;
      btn.setAttribute('aria-pressed', String(active));
      one('[data-bird=' + btn.dataset.choice + ']').hidden = !active;
    }
    if (update) {
      const url = new URL(location.href);
      url.searchParams.set('bird', selected);
      history.replaceState(null, '', url);
    }
  }
  function display() {
    const section = one('[data-bird=' + selected + ']');
    modal.className = theme;
    one('#large').textContent = section.querySelector('h2').textContent;
    one('#display').replaceChildren(section.querySelector('.portrait svg').cloneNode(true));
  }
  choices.forEach(btn => btn.onclick = () => select(btn.dataset.choice));
  document.querySelectorAll('[data-pick]').forEach(btn => btn.onclick = () => {
    select(btn.dataset.pick);
    one('[data-choice=' + selected + ']').focus({preventScroll:true});
    one('.choices').scrollIntoView({block:'start'});
  });
  document.querySelectorAll('.zoom').forEach(btn => btn.onclick = () => {
    theme = btn.dataset.theme;
    display();
    modal.showModal();
  });
  function zoom(enlarged) {
    one('#double').setAttribute('aria-pressed', String(enlarged));
    one('#double').textContent = enlarged ? '1×' : '2×';
    one('#double').setAttribute('aria-label', enlarged ? 'Thu về kích thước ban đầu' : 'Phóng gấp đôi');
    one('#display').classList.toggle('double', enlarged);
  }
  one('#double').onclick = () => zoom(!one('#display').classList.contains('double'));
  modal.onclose = () => {
    zoom(false);
    one('[data-bird=' + selected + '] .' + theme + ' .zoom').focus({preventScroll:true});
  };
  one('#invert').onclick = () => { theme = theme === 'day' ? 'night' : 'day'; display(); };
  function step(n) { select(ids[(ids.indexOf(selected) + n + ids.length) % ids.length]); display(); }
  one('#prev').onclick = () => step(-1);
  one('#next').onclick = () => step(1);
  modal.onkeydown = e => {
    if (e.target === one('#display') && e.target.classList.contains('double')) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };
  select(new URL(location.href).searchParams.get('bird'), false);
  function size() {
    document.querySelectorAll('.measure').forEach(e => {
      if (e.getClientRects().length) {
        const widths = [...e.parentElement.nextElementSibling.children].filter(n=>n.clientWidth).map(n=>n.clientWidth);
        e.textContent = Math.min(...widths) + '–' + Math.max(...widths) + ' px';
      }
    });
  }
  size();
  window.addEventListener('resize',size);
  document.addEventListener('click',size);
  modal.addEventListener('close',size);
})();
