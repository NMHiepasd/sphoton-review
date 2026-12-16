(() => {
  const body = document.body;
  const lab = document.getElementById('lab');
  if (!lab) return;
  const options = document.getElementById('options');
  const note = lab.querySelector('.lab-note');
  const fold = document.getElementById('fold');
  const freeze = document.getElementById('freeze');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);
  const valid = ['R', 'P1', 'P2'];
  let mode = valid.includes(params.get('v')) ? params.get('v') : 'P2';

  const notes = {
    R: 'Hiện tại E02-r01 (trùng keyframes)',
    P1: '2 hạt dọc cổ + hồi đáp mắt nhẹ',
    P2: '2 hạt + xung mạch cổ & viền đầu',
  };

  function sync() {
    body.dataset.e02 = mode;
    lab.querySelectorAll('[data-v]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.v === mode));
    });
    if (note) note.textContent = notes[mode] || '';
    const frozen = reduce.matches || body.classList.contains('lab-static');
    if (freeze) {
      freeze.disabled = reduce.matches;
      freeze.setAttribute('aria-pressed', String(frozen));
    }
    const q = '?v=' + mode;
    try { history.replaceState(null, '', location.pathname + q + location.hash); } catch {}
    document.querySelectorAll('a[href^="/v13/e02-r02"]').forEach(a => { a.search = q; });
  }

  lab.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b === fold) {
      const closed = lab.classList.toggle('closed');
      options.hidden = closed;
      fold.textContent = closed ? 'E02' : 'Ẩn';
      fold.setAttribute('aria-expanded', String(!closed));
      return;
    }
    if (b === freeze) {
      const frozen = body.classList.toggle('lab-static');
      body.toggleAttribute('data-spr-static', frozen);
      window.sprMotion?.refresh?.();
      sync();
      return;
    }
    if (b.dataset.v && valid.includes(b.dataset.v)) {
      mode = b.dataset.v;
      sync();
    }
  });

  reduce.addEventListener('change', sync);
  sync();
})();
