(() => {
  const root = document.body;
  const initial = new URL(location.href).searchParams.get('scene');
  if (['r02','a','b','c'].includes(initial)) root.dataset.scene = initial;
  document.addEventListener('DOMContentLoaded', () => {
  const buttons = [...document.querySelectorAll('[data-option]')];
  const labels = {r02:'Gốc · A', a:'Di sản', b:'Hồn Việt', c:'Sắc cờ'};
  function title() { document.querySelector('.study-name strong').textContent = labels[root.dataset.scene]; }
  function show(id, update) {
    if (!buttons.some(b => b.dataset.option === id)) id = 'c';
    root.dataset.scene = id;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.option === id)));
    title();
    if (update) {
      const url = new URL(location.href);
      url.searchParams.set('scene', id);
      url.hash = '';
      history.replaceState(null, '', url);
      window.scrollTo({top:0, behavior:'instant'});
    }
  }
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.option, true)));
  show(root.dataset.scene, false);
  }, {once:true});
})();
