(() => {
  const root = document.body;
  const initial = new URL(location.href).searchParams.get('layout');
  if (['r01','a','b','c'].includes(initial)) root.dataset.layout = initial;
  document.addEventListener('DOMContentLoaded', () => {
  const buttons = [...document.querySelectorAll('[data-option]')];
  const labels = {r01:'Đối chứng', a:'Toàn cảnh', b:'Cân bằng', c:'Điện ảnh'};
  const mobile = matchMedia('(max-width:42.5rem)');
  const mobileNames = {r01:'Đối chứng', a:'Nằm ngang', b:'Lệch trục', c:'Xếp dọc'};
  function title() { document.querySelector('.study-name strong').textContent = (mobile.matches ? mobileNames : labels)[root.dataset.layout]; }
  mobile.addEventListener('change', title);
  function show(id, update) {
    if (!buttons.some(b => b.dataset.option === id)) id = 'c';
    root.dataset.layout = id;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.option === id)));
    title();
    if (update) {
      const url = new URL(location.href);
      url.searchParams.set('layout', id);
      url.hash = '';
      history.replaceState(null, '', url);
      window.scrollTo({top:0, behavior:'instant'});
    }
  }
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.option, true)));
  show(root.dataset.layout, false);
  }, {once:true});
})();
