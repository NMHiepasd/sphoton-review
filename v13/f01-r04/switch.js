(() => {
  const root = document.body;
  const labels = {r03:'Tĩnh', m1:'Nhịp sáng', mix:'Sáng và trôi'};
  const initial = new URL(location.href).searchParams.get('mode');
  if (Object.hasOwn(labels, initial)) root.dataset.mode = initial;
  document.addEventListener('DOMContentLoaded', () => {
    const buttons = [...root.querySelectorAll('[data-option]')];
    const word = root.querySelector('.word');
    const title = root.querySelector('.study-name strong');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    function sync() {
      const mode = root.dataset.mode;
      const locked = reduced.matches || root.matches('.spr-reduced,[data-spr-static]');
      const enabled = mode !== 'r03' && !locked;
      const blocked = document.hidden || root.matches('.spr-locked,.spr-drawer-open') ||
        root.querySelector('dialog[open],.spr-head [aria-expanded=true]');
      word.toggleAttribute('data-lit', enabled && visible && !blocked);
      const name = locked && mode !== 'r03' ? 'Đã giảm' : labels[mode];
      if (title.textContent !== name) title.textContent = name;
    }
    function select(id, update) {
      root.dataset.mode = id;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.option === id)));
      if (update) {
        const url = new URL(location.href);
        url.searchParams.set('mode', id);
        url.hash = '';
        history.replaceState(null, '', url);
        window.scrollTo({top:0,behavior:'instant'});
      }
      sync();
    }
    const observer = new MutationObserver(sync);
    observer.observe(root, {attributes:true,attributeFilter:['class','data-spr-static']});
    root.querySelectorAll('dialog,.spr-head [aria-expanded]').forEach(e =>
      observer.observe(e, {attributes:true,attributeFilter:['open','aria-expanded']}));
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, {rootMargin:'-120px 0px 0px'}).observe(word);
    buttons.forEach(b => b.addEventListener('click', () => select(b.dataset.option,true)));
    select(root.dataset.mode,false);
  }, {once:true});
})();
