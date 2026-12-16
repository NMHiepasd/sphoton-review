(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const join = $('.spr-join'), origin = join?.querySelector('svg'), story = $('.spr-story'), products = $('.spr-products--home');
const root = $('.spr-root');
if (!join || !origin || !story || !products) return;

const ns = 'http://www.w3.org/2000/svg', svg = tag => document.createElementNS(ns, tag);
const art = svg('svg');
art.classList.add('r06-art');
art.setAttribute('aria-hidden', 'true');
art.dataset.r06Inview = '1';
join.append(art);

// Locked T1 (Thấm mép) localized card rim SVGs inside the 3 dark cards (strictly behind text & photos, zero rim on <figure>)
const valuesEl = $('.spr-values');
const offerSurfaces = $$('.spr-products--home .spr-offer__surface');
const cardTargets = [
  { key: 'val', el: valuesEl },
  ...offerSurfaces.map((el, i) => ({ key: 'c' + i, el })),
].filter(t => t.el);

for (const t of cardTargets) {
  const xray = svg('svg');
  xray.classList.add('r06-xray');
  xray.setAttribute('aria-hidden', 'true');
  xray.dataset.r06Inview = '1';
  t.el.prepend(xray);
  t.xray = xray;
}

const lang = (document.documentElement.lang || 'vi').slice(0, 2);
const dict = {
  vi: ['Tĩnh lặng', 'Bay nhẹ', 'Điện ảnh', 'Tạm dừng', 'Tiếp tục', 'Thu gọn', 'Mở bảng', 'Giảm chuyển động'],
  en: ['Still', 'Gentle flight', 'Cinematic', 'Pause', 'Resume', 'Minimize', 'Expand', 'Reduced motion'],
  zh: ['静谧', '轻盈飞升', '电影感', '暂停', '继续', '收起', '展开', '减弱动效'],
  ja: ['静謐', '軽やか上昇', 'シネマ', '一時停止', '再開', '縮小', '展開', '視差効果低減'],
  ko: ['정적', '가벼운 비상', '시네마틱', '일시정지', '재생', '접기', '펼치기', '동작 줄임'],
};
const words = dict[lang] || dict.vi;
const names = ['01', '02', '03'];

// Locked T1 (Thấm mép) parameters from accepted E04-r05
const T1 = { rimDesk: 46, rimMob: 34, textDim: 0.88, strandOp: 0.34, haloOp: 0.09, haloW: 22 };

const bar = document.createElement('aside');
bar.id = 'r06';
bar.setAttribute('aria-label', 'E04-r06');
bar.innerHTML = '<small aria-live="polite"></small>'
  + names.map((n, i) => '<button type="button" data-pick="' + i + '" aria-label="' + n + ' · ' + words[i] + '">' + n + '<span> · ' + words[i] + '</span></button>').join('')
  + '<button type="button" class="pause">' + words[3] + '</button>'
  + '<button type="button" class="fold">−</button>';
document.body.append(bar);

const url = new URL(location.href);
const rawParam = (url.searchParams.get('motion') || '02').padStart(2, '0');
let mode = names.includes(rawParam) ? names.indexOf(rawParam) : 1; // Default 02 · Bay nhẹ
let userPaused = false;
let frame = 0;

const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
const fmt = x => Number(x.toFixed(2));
const pt = (x, y) => fmt(x) + ' ' + fmt(y);
const PI = Math.PI;
const inBox = (x, y, b, inset = 0) => x >= b.x + inset && x <= b.X - inset && y >= b.y + inset && y <= b.Y - inset;
const distBox = (x, y, b) => Math.hypot(Math.max(b.x - x, 0, x - b.X), Math.max(b.y - y, 0, y - b.Y));
const reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener() {} };

function isReduced() {
  return Boolean(reduceMq.matches || root?.classList.contains('spr-reduced') || root?.hasAttribute('data-spr-static'));
}

// Locked E04-r04 trajectory: Desktop/Tablet Q2 (Đan xen) + Mobile Q1 (Lướt góc)
function buildLockedTrajectory(m) {
  const { W, top, start, mid, intro, introText, introLink, val, title, one, two, button, end, wide, pair } = m;
  let d = start + ' L' + pt(mid, -top - 22);
  const C = (a, b, c, f, x, y) => { d += ' C' + pt(a, b - top) + ' ' + pt(c, f - top) + ' ' + pt(x, y - top); };

  const gx = (intro.X + val.x) / 2;
  const gap = (one.X + two.x) / 2;
  const edgeL = Math.max(8, Math.min(18, val.x * 0.58));
  const edgeR = W - edgeL;
  const valH = val.Y - val.y;
  const oneH = one.Y - one.y;
  const twoH = two.Y - two.y;
  const exitDesktopX = Math.min(W - 44, Math.max(button.X + 78, W * 0.70));

  if (wide && pair) {
    const minPkX = Math.max(title.X + 42, introLink.X + 80);
    const maxPkX = Math.max(minPkX + 10, gap - 110);
    const pkX = clamp(W * 0.32, minPkX, maxPkX);
    const pkY = clamp((Math.max(intro.Y + 68, val.Y + 18) + (title.y - 52)) * 0.5, intro.Y + 52, title.y - 42) + 8;
    const vX = val.x + clamp((val.X - val.x) * 0.098, 34, 58);
    const vY = val.y + 32;
    const midGX = Math.max(intro.X + 22, gx - 12);
    const midGY = val.y + valH * 0.60;
    const c1X = one.X - clamp((one.X - one.x) * 0.08, 28, 48);
    const c1Y = one.y + 28;
    const gX = gap - 6;
    const gY = one.y + oneH * 0.375;
    const c2X = two.x + clamp((two.X - two.x) * 0.056, 22, 34);
    const c2Y = one.y + oneH * 0.815;

    C(mid, 44, (mid + vX) * 0.55, vY - 72, vX, vY);
    C(vX - 54, vY + 50, midGX + 28, midGY - 116, midGX, midGY);
    C(midGX - 28, midGY + 116, pkX + 18, pkY - 82, pkX, pkY);
    C(pkX - 14, pkY + 66, c1X - 68, c1Y - 88, c1X, c1Y);
    C(c1X + 38, c1Y + 50, gX - 10, gY - 92, gX, gY);
    C(gX + 10, gY + 92, c2X - 38, c2Y - 94, c2X, c2Y);
    C(c2X + 42, c2Y + 94, exitDesktopX - 106, end.Y - 108, exitDesktopX, end.Y);

    return {
      d,
      fins: [[34, 1, 96], [midGY + 24, -1, 90], [pkY - 56, -1, 120], [one.y - 54, 1, 100], [gY + 34, -1, 66], [two.Y + 46, 1, 98]],
      rings: [[(mid + vX) * 0.52, 42, Math.min(82, W * 0.056), PI], [pkX + 46, pkY + 44, 56, -1.28], [exitDesktopX - 58, button.y + 34, 48, 0.78]],
    };
  }

  const safeRight = Math.max(edgeR, introText.X + 4);
  const safeLeft = Math.min(edgeL, val.x - 4);
  const titleRoomRight = W - title.X;
  const openProdX = titleRoomRight >= 74
    ? clamp(Math.max(title.X + 40, W * 0.84), title.X + 34, edgeR - 8)
    : clamp(W * 0.66, safeLeft + 44, edgeR - 14);
  const openProdY = titleRoomRight >= 74
    ? clamp(title.y - 2, val.Y + 34, one.y - 36)
    : clamp((val.Y + title.y) * 0.54, val.Y + 24, title.y - 18);

  const p1Y = Math.min(intro.y + 8, 78);
  const p2Y = Math.max(introText.Y + 2, p1Y + 80);
  const linkPocketX = clamp(Math.max(introLink.X + 38, W * 0.52), introLink.X + 24, safeRight - 36);
  const linkPocketY = (introText.Y + val.y) * 0.5 + 14;
  const vTopX = val.x + clamp(W * 0.055, 16, 26);
  const vTopY = val.y + Math.min(92, valH * 0.17);
  const vMidY = val.y + valH * 0.56;
  const vBotX = val.x + clamp(W * 0.065, 18, 28);
  const vBotY = val.Y + 14;

  C(mid, 28, safeRight - 20, p1Y - 52, safeRight, p1Y);
  C(safeRight + 5, p1Y + 22, safeRight + 5, p2Y - 66, safeRight - 2, p2Y);
  C(safeRight - 10, p2Y + 64, linkPocketX + 78, linkPocketY - 18, linkPocketX, linkPocketY);
  C(linkPocketX - 80, linkPocketY + 18, vTopX + 18, vTopY - 58, vTopX, vTopY);
  C(vTopX - 22, vTopY + 70, safeLeft - 3, vMidY - 96, safeLeft + 1, vMidY);
  C(safeLeft + 5, vMidY + 84, vBotX - 40, vBotY - 36, vBotX + 38, vBotY);

  if (pair) {
    const c1X = one.X - 42, c1Y = one.y + 28;
    const gX = gap - 6, gY = one.y + oneH * 0.38;
    const c2X = two.x + 30, c2Y = one.y + oneH * 0.81;
    C(vBotX + 94, vBotY + 46, c1X - 70, one.y - 68, c1X, c1Y);
    C(c1X + 36, c1Y + 50, gX - 10, gY - 90, gX, gY);
    C(gX + 10, gY + 90, c2X - 36, c2Y - 90, c2X, c2Y);
    C(c2X + 40, c2Y + 90, exitDesktopX - 96, end.Y - 98, exitDesktopX, end.Y);
    return {
      d,
      fins: [[28, 1, 68], [linkPocketY - 16, 1, 64], [val.Y + 34, 1, 76], [gY + 30, -1, 56], [two.Y + 36, 1, 74]],
      rings: [[W * 0.76, 32, 42, 2.3], [W * 0.56, val.Y + 48, 38, -1.2]],
    };
  }

  const c1TopX = one.X - clamp(W * 0.048, 14, 24);
  const c1TopY = one.y + Math.min(88, oneH * 0.19);
  const c1MidY = one.y + oneH * 0.56;
  const c1BotX = one.X - clamp(W * 0.105, 28, 44);
  const c1BotY = one.Y - 24;
  const cy = (one.Y + two.y) * 0.5;
  const c2TopX = two.x + clamp(W * 0.115, 30, 48);
  const c2TopY = two.y + 18;
  const c2MidY = two.y + twoH * 0.35;
  const c2BotX = two.x + clamp(W * 0.042, 12, 22);
  const c2BotY = two.Y - 68;
  const btnMidX = W * 0.53;
  const btnMidY = (button.y + button.Y) * 0.5;
  const exitMobX = W * 0.66;

  C(vBotX + 94, vBotY + 42, openProdX - 56, openProdY - 62, openProdX, openProdY);
  C(openProdX + 28, openProdY + 34, c1TopX - 6, c1TopY - 56, c1TopX, c1TopY);
  C(c1TopX + 8, c1TopY + 72, safeRight + 2, c1MidY - 64, safeRight, c1MidY);
  C(safeRight - 2, c1MidY + 68, c1BotX + 30, c1BotY - 46, c1BotX, c1BotY);
  C(c1BotX - 34, cy + 16, c2TopX + 58, cy - 14, c2TopX, c2TopY);
  C(c2TopX - 36, c2TopY + 28, safeLeft + 5, c2MidY - 78, safeLeft, c2MidY);
  C(safeLeft - 5, c2MidY + 82, c2BotX - 18, c2BotY - 90, c2BotX, c2BotY);
  C(c2BotX + 18, c2BotY + 82, btnMidX - 70, btnMidY - 40, btnMidX, btnMidY);
  C(btnMidX + 36, btnMidY + 20, exitMobX + 2, end.Y - 20, exitMobX, end.Y);

  return {
    d,
    fins: [[32, 1, 62], [linkPocketY - 14, 1, 60], [openProdY - 38, 1, 68], [cy - 2, -1, 44], [button.Y + 8, 1, 44]],
    rings: [[W * 0.75, 34, 34, 2.35], [clamp(openProdX - 48, 56, W - 56), Math.max(val.Y + 46, openProdY - 26), 34, -1.25], [W * 0.50, cy, 22, 0.5]],
  };
}

function draw() {
  frame = 0;
  const W = join.clientWidth;
  const seam = join.getBoundingClientRect().top;
  const top = origin.getBoundingClientRect().top - seam;
  const unshiftBox = e => {
    const r = e.getBoundingClientRect();
    let dy = 0;
    for (let cur = e; cur && cur !== document.body; cur = cur.parentElement) {
      const tr = getComputedStyle(cur).transform;
      if (tr && tr !== 'none') dy += new DOMMatrixReadOnly(tr).m42;
    }
    return { x: r.left, X: r.right, y: r.top - seam - dy, Y: r.bottom - seam - dy };
  };
  const cardsEls = $$('.spr-products--home article');
  if (cardsEls.length < 2) return;
  const [intro, val, title, one, two, button, end] = [
    $('.spr-story__intro'),
    valuesEl,
    $('#spr-products-title'),
    cardsEls[0],
    cardsEls[1],
    $('.spr-products__all'),
    products,
  ].map(unshiftBox);
  const introText = unshiftBox($('.spr-story__intro p:last-of-type'));
  const introLink = unshiftBox($('.spr-story__intro a'));
  const oldPath = origin.querySelector('g path:nth-child(3)')?.getAttribute('d');
  if (!oldPath || top >= 0 || !W) return;

  const H = end.Y - top;
  const wide = val.x > intro.X + 16;
  const pair = two.x > one.X + 10;
  const small = W < 701;
  const start = oldPath.split(' L')[0];
  const mid = Number(start.split(' ').at(-2));

  const spec = buildLockedTrajectory({ W, top, start, mid, intro, introText, introLink, val, title, one, two, button, end, wide, pair });

  // Sample centerline in both seam-relative (y) and viewBox-local 0..H (ly = y - top) coordinates
  const path = svg('path');
  path.setAttribute('d', spec.d);
  const len = path.getTotalLength();
  const step = 3;
  const steps = Math.ceil(len / step);
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const p = path.getPointAtLength((i * len) / steps);
    points.push({ x: p.x, y: p.y + top, ly: p.y });
  }

  const textGuards = [{ ...intro, Y: introText.Y }, introLink, title];
  const cardOccluders = [val, one, two, button];
  const lineRects = (sel, rootEl = document) => [...rootEl.querySelectorAll(sel)].flatMap(el => {
    let dy = 0;
    for (let cur = el; cur && cur !== document.body; cur = cur.parentElement) {
      const tr = getComputedStyle(cur).transform;
      if (tr && tr !== 'none') dy += new DOMMatrixReadOnly(tr).m42;
    }
    const r = document.createRange();
    r.selectNodeContents(el);
    return [...r.getClientRects()].filter(b => b.width > 1 && b.height > 1).map(b => ({ x: b.left, X: b.right, y: b.top - seam - dy, Y: b.bottom - seam - dy }));
  });
  const textLines = lineRects('.spr-story__intro p,.spr-story__intro h2,.spr-story__intro a,#spr-products-title');
  const metrics = lineRects('.spr-metrics dt,.spr-metrics dd');

  function radius(p) {
    let r = small ? 21 : 40;
    if (p.y < 0) r = 6.5 + Math.max(0, 1 + p.y / 44) * (r - 6.5);
    let cl = 999;
    for (const b of textGuards) cl = Math.min(cl, distBox(p.x, p.y, b));
    r = Math.min(r, Math.max(small ? 11 : 18, cl * 0.78));
    return r * (0.82 + 0.15 * Math.cos(p.y / 68 + 0.6) + 0.03 * Math.sin(p.x / 23));
  }

  for (let i = 0; i <= steps; i++) {
    const a = points[Math.max(0, i - 2)], b = points[Math.min(steps, i + 2)], p = points[i];
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    p.nx = (b.y - a.y) / l;
    p.ny = (a.x - b.x) / l;
    p.r = radius(p);
    p.inCard = cardOccluders.some(c => inBox(p.x, p.y, c, 1.5));
  }

  // Local 0..H point helper so viewBox="0 0 W H" matches CSS pixel box 1:1 (required for offset-path & transform-origin!)
  const fXY = (i, n = 0) => {
    const p = points[clamp(Math.round(i), 0, steps)];
    return [p.x + p.nx * n, p.ly + p.ny * n];
  };
  const f = (i, n = 0) => {
    const [x, y] = fXY(i, n);
    return pt(x, y);
  };
  const yAt = y => {
    const i = points.findIndex(p => p.y >= y);
    return i < 0 ? steps : i;
  };
  const fall = (distance, r) => clamp(distance / r, 0, 1);
  const pct = y => ((100 * (y - top)) / H).toFixed(2) + '%';
  const rect = (b, pad, fill, rx = 4, op = 1) =>
    '<rect x="' + fmt(b.x - pad) + '" y="' + fmt(b.y - top - pad) + '" width="' + fmt(b.X - b.x + pad * 2) + '" height="' + fmt(b.Y - b.y + pad * 2) + '" rx="' + rx + '" fill="' + fill + '"' + (op < 1 ? ' opacity="' + op + '"' : '') + '/>';
  const paint = (dp, w, o, cls = '', ink = 'url(#r06-ink)') =>
    '<path' + (cls ? ' class="' + cls + '"' : '') + ' d="' + dp + '" stroke="' + ink + '" stroke-width="' + w + '" opacity="' + o + '"/>';

  // Soft bronze body ribbon underlay on ivory
  const leftEnv = [], rightEnv = [];
  for (let i = 0; i <= steps; i += 2) {
    const p = points[i], z = fall(p.ly, 56);
    leftEnv.push(pt(p.x - p.nx * p.r * 0.92 * z, p.ly - p.ny * p.r * 0.92 * z));
    rightEnv.unshift(pt(p.x + p.nx * p.r * 0.92 * z, p.ly + p.ny * p.r * 0.92 * z));
  }
  const bodyGlow = '<path class="body-glow" d="M' + leftEnv.join(' L') + ' L' + rightEnv.join(' L') + ' Z" fill="url(#r06-fill)" stroke="none"/>';

  // Build 11 locked B+ strands + reversed bottom->top upward conduits for ascending energy flow
  let layers = '', xrayStrands = '', coreD = '';
  let upCoreD = '', upFlankA = '', upFlankB = '', pearlMainPath = '', pearlSubPath = '';
  const count = 5;
  for (let j = -count; j <= count; j++) {
    const u = j / count;
    const coords = [];
    for (let i = 0; i <= steps; i++) {
      const p = points[i], s = i / steps, z = fall(p.ly, 56), tight = fall(p.r - 4, 19);
      const phase = s * PI * 6.2 + u * 1.9;
      let n = p.r * u * (1 - tight * 0.26 * (1 + Math.cos(phase))) + tight * p.r * 0.21 * Math.sin(phase * 1.55) * (1 - u * u);
      if (!j) n = 0;
      if (p.r < 12 && Math.abs(j) > 1) n += tight * 0.3 * Math.sin(i / 22);
      coords.push(f(i, n * z));
    }
    const line = 'M' + coords.join('L');
    if (!j) {
      coreD = line;
      upCoreD = 'M' + [...coords].reverse().join('L');
      // Downsampled smooth upward path (every 4th point) for CSS offset-path pearl
      const ds = [];
      for (let k = coords.length - 1; k >= 0; k -= 4) ds.push(coords[k]);
      if (ds[ds.length - 1] !== coords[0]) ds.push(coords[0]);
      pearlMainPath = 'M' + ds.join(' L');
    } else if (j === -1) {
      upFlankA = 'M' + [...coords].reverse().join('L');
      const ds = [];
      for (let k = coords.length - 1; k >= 0; k -= 4) ds.push(coords[k]);
      if (ds[ds.length - 1] !== coords[0]) ds.push(coords[0]);
      pearlSubPath = 'M' + ds.join(' L');
    } else if (j === 1) {
      upFlankB = 'M' + [...coords].reverse().join('L');
    }
    const sw = !j ? 2.15 : Math.abs(j) === 1 ? 1.15 : 0.84;
    const op = !j ? 0.96 : fmt(0.68 - Math.abs(u) * 0.36);
    layers += paint(line, sw, op, !j ? 'core' : '');
    const xsw = !j ? 2.25 : Math.abs(j) === 1 ? 1.18 : 0.86;
    const xop = !j ? 1 : fmt(0.76 - Math.abs(u) * 0.40);
    xrayStrands += '<path d="' + line + '" stroke="' + (!j ? '#ffdf86' : '#e8bd51') + '" stroke-width="' + xsw + '" opacity="' + xop + '"/>';
  }

  // Locked B+ hybrid fins (5 luminous rays) — anchored strictly at root (0,0) inside translate(stX, stY)!
  let fins = '', xrayFins = '', scales = '', rings = '';
  const finMeta = [];
  function fin(y, side, size, degree = 1) {
    const i = yAt(y), p = points[i];
    const l = (size * 1.14) / step;
    const w = side * size * 0.34 * degree;
    const [stX, stY] = fXY(i, side * p.r * 0.24);
    const [tipX, tipY] = fXY(i + l, w);
    const rays = 4;
    let localRays = '';
    for (let k = 0; k <= rays; k++) {
      const v = k / rays;
      const [ax, ay] = fXY(i + l * 0.24, side * p.r * 0.54 + w * (0.18 + v * 0.68));
      const [bx, by] = fXY(i + l * 0.62, w * (0.56 + v * 0.64));
      // Root-relative path for backdrop fin (0.00px exact root pivot!)
      const relD = 'M0 0 C' + pt(ax - stX, ay - stY) + ' ' + pt(bx - stX, by - stY) + ' ' + pt(tipX - stX, tipY - stY);
      localRays += paint(relD, k === 0 ? 1.25 : 0.76, k === 0 ? 0.86 : 0.46);
      // Global path for static T1 card rim
      const absD = 'M' + pt(stX, stY) + ' C' + pt(ax, ay) + ' ' + pt(bx, by) + ' ' + pt(tipX, tipY);
      xrayFins += '<path d="' + absD + '" stroke="#f4cd6d" stroke-width="' + (k === 0 ? 1.2 : 0.75) + '" opacity="' + (k === 0 ? 0.82 : 0.42) + '"/>';
    }
    const idx = finMeta.length;
    finMeta.push({ side, fdur: fmt(9.4 + (idx % 3) * 1.45) + 's', fdel: fmt(-(idx * 1.9)) + 's' });
    fins += '<g class="r06-fin-anchor" transform="translate(' + pt(stX, stY) + ')">'
      + '<g class="r06-fin-drag"><g class="r06-fin-breath">' + localRays + '</g></g></g>';
  }
  for (const a of spec.fins) fin(...a);

  for (let i = yAt(-15); i < steps - 8;) {
    const p = points[i], r = p.r, side = Math.sin(i * 0.09) > 0 ? 1 : -1;
    if (r > 12 && !p.inCard) {
      for (const j of [0, 1.45]) {
        const a = i + j;
        scales += paint('M' + f(a, -r * 0.94) + ' Q' + f(a + 1, -r * 0.42) + ' ' + f(a + 3.6, side * r * 0.08) + ' Q' + f(a + 1, r * 0.42) + ' ' + f(a, r * 0.94), 0.82, 0.54);
      }
    }
    i += Math.round(15 + r * 0.34);
  }

  function drum(x, y, r, angle) {
    const ly = y - top;
    let piece = '';
    const arc = (a, rad) => pt(x + Math.cos(a + angle) * rad, ly + Math.sin(a + angle) * rad);
    for (const [rad, a, b, w] of [[1, -2.2, 2.46, 1], [0.94, -2.36, 2.47, 0.6], [0.75, -2.1, 1.9, 0.9], [0.70, -2.6, 2.25, 0.6], [0.42, -1.9, 0.97, 0.8]]) {
      piece += paint('M' + arc(a, r * rad) + ' A' + pt(r * rad, r * rad) + ' 0 ' + (b - a > PI ? 1 : 0) + ' 1 ' + arc(b, r * rad), w, 0.46);
    }
    for (let k = -13; k <= 13; k++) {
      const a = k * 0.145;
      piece += paint('M' + arc(a - 0.062, r * 0.91) + 'L' + arc(a, r * 0.77) + 'L' + arc(a + 0.062, r * 0.91), 0.9, 0.62);
      if (k % 3 === 0) piece += paint('M' + arc(a, r * 0.98) + 'L' + arc(a, r * 1.09), 0.9, 0.66);
    }
    rings += '<g opacity=".68">' + piece + '</g>';
  }
  for (const rg of spec.rings) drum(...rg);

  // Ascending energy layers (bottom -> top toward Hero dragon head)
  const upwardPulses =
    '<g class="r06-pulses">'
    + '<path class="r06-pulse r06-pulse--core" pathLength="100" d="' + upCoreD + '" stroke="url(#r06-pulse-ink)" stroke-width="' + (small ? 3.0 : 3.4) + '"/>'
    + '<path class="r06-pulse r06-pulse--flankA" pathLength="100" d="' + upFlankA + '" stroke="url(#r06-pulse-ink)" stroke-width="1.6"/>'
    + '<path class="r06-pulse r06-pulse--flankB" pathLength="100" d="' + upFlankB + '" stroke="url(#r06-pulse-ink)" stroke-width="1.45"/>'
    + '</g>';

  const ascendingPearls =
    '<g class="r06-pearls" stroke="none">'
    + '<g class="r06-pearl r06-pearl--main">'
    + '<circle r="' + (small ? 6.8 : 8.2) + '" fill="url(#r06-pearl-glow)"/>'
    + '<circle r="' + (small ? 2.5 : 3.0) + '" fill="#d6951e"/>'
    + '<circle r="' + (small ? 1.2 : 1.5) + '" fill="#fff6d6"/>'
    + '</g>'
    + '<g class="r06-pearl r06-pearl--sub">'
    + '<circle r="6.2" fill="url(#r06-pearl-glow)"/>'
    + '<circle r="2.1" fill="#c98818"/>'
    + '<circle r="1.0" fill="#fff4cc"/>'
    + '</g>'
    + '</g>';

  // 1. Paint main backdrop dragon SVG (.r06-art) with viewBox="0 0 W H"
  const maskRects = [
    ...textLines.map(b => rect(b, 4, 'black', 4)),
    ...metrics.map(b => rect(b, 3, 'black', 3)),
  ].join('');

  art.style.top = top + 'px';
  art.style.height = H + 'px';
  art.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  art.innerHTML =
    '<defs>'
    + '<linearGradient id="r06-ink" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="' + fmt(H) + '">'
    + [[top, '#f5cf74', 0], [top + 48, '#f3cb66', 0.76], [-1, '#ffda7a', 0.96], [0, '#8d5807', 1], [end.Y - 64, '#986313', 0.94], [end.Y, '#986313', 0]]
      .map(([y, c, o]) => '<stop offset="' + pct(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
    + '</linearGradient>'
    + '<linearGradient id="r06-pulse-ink" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="' + fmt(H) + '">'
    + [[top, '#fff0b8', 0], [top + 44, '#ffe28d', 0.92], [-1, '#ffdf86', 1], [0, '#c98818', 0.96], [end.Y - 64, '#b87612', 0.88], [end.Y, '#b87612', 0]]
      .map(([y, c, o]) => '<stop offset="' + pct(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
    + '</linearGradient>'
    + '<linearGradient id="r06-fill" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="' + fmt(H) + '">'
    + [[top, '#f5cf74', 0], [-1, '#f5cf74', 0.06], [0, '#9a6510', 0.065], [end.Y - 64, '#9a6510', 0.05], [end.Y, '#9a6510', 0]]
      .map(([y, c, o]) => '<stop offset="' + pct(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
    + '</linearGradient>'
    + '<radialGradient id="r06-pearl-glow"><stop offset="0%" stop-color="#ffea9f" stop-opacity=".95"/><stop offset="44%" stop-color="#c98818" stop-opacity=".56"/><stop offset="100%" stop-color="#986313" stop-opacity="0"/></radialGradient>'
    + '<mask id="r06-safe" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + fmt(H) + '"><rect width="' + W + '" height="' + fmt(H) + '" fill="white"/>' + maskRects + '</mask>'
    + '</defs>'
    + '<g fill="none" stroke-linecap="round" stroke-linejoin="round" mask="url(#r06-safe)">'
    + '<g class="r06-rings">' + rings + '</g>'
    + bodyGlow
    + '<g class="threads">' + layers + '</g>'
    + '<g class="fins">' + fins + '</g>'
    + '<g class="r06-scales">' + scales + '</g>'
    + upwardPulses
    + ascendingPearls
    + '</g>';

  // Apply dynamic CSS custom properties via CSSOM (100% compliant with strict CSP style-src 'self')
  art.style.setProperty('--r06-pearl-main', 'path("' + pearlMainPath + '")');
  art.style.setProperty('--r06-pearl-sub', 'path("' + pearlSubPath + '")');
  art.querySelectorAll('.r06-fin-drag').forEach((el, idx) => {
    const fm = finMeta[idx];
    if (!fm) return;
    el.style.setProperty('--r06-side', String(fm.side));
    el.style.setProperty('--r06-fdur', fm.fdur);
    el.style.setProperty('--r06-fdel', fm.fdel);
  });

  // 2. Paint locked T1 (Thấm mép) SVGs inside the 3 dark cards + synchronized upward edge pulse
  for (const t of cardTargets) {
    const cb = unshiftBox(t.el);
    const cw = Math.max(1, cb.X - cb.x), ch = Math.max(1, cb.Y - cb.y);
    const lby = cb.y - top;
    t.xray.setAttribute('viewBox', fmt(cb.x) + ' ' + fmt(lby) + ' ' + fmt(cw) + ' ' + fmt(ch));
    t.xray.setAttribute('preserveAspectRatio', 'none');

    const rim = small ? T1.rimMob : T1.rimDesk;
    const innerW = Math.max(0, cw - rim * 2);
    const innerH = Math.max(0, ch - rim * 2);
    const cardText = lineRects('h2,h3,dt,dd,p,.spr-offer__name,.spr-offer__cta', t.el);
    const textShields = cardText.map(b => rect(b, 5, 'black', 5, T1.textDim)).join('');
    const fId = 'r06-f-' + t.key;
    const mId = 'r06-m-' + t.key;
    const hId = 'r06-h-' + t.key;

    t.xray.innerHTML =
      '<defs>'
      + '<filter id="' + fId + '" filterUnits="userSpaceOnUse" x="' + fmt(cb.x - 48) + '" y="' + fmt(lby - 48) + '" width="' + fmt(cw + 96) + '" height="' + fmt(ch + 96) + '"><feGaussianBlur stdDeviation="' + (small ? 13 : 18) + '"/></filter>'
      + '<filter id="' + hId + '" filterUnits="userSpaceOnUse" x="' + fmt(cb.x - 48) + '" y="' + fmt(lby - 48) + '" width="' + fmt(cw + 96) + '" height="' + fmt(ch + 96) + '"><feGaussianBlur stdDeviation="9"/></filter>'
      + '<mask id="' + mId + '" maskUnits="userSpaceOnUse" x="' + fmt(cb.x) + '" y="' + fmt(lby) + '" width="' + fmt(cw) + '" height="' + fmt(ch) + '">'
      + '<rect x="' + fmt(cb.x) + '" y="' + fmt(lby) + '" width="' + fmt(cw) + '" height="' + fmt(ch) + '" fill="white"/>'
      + (innerW > 4 && innerH > 4 ? '<rect x="' + fmt(cb.x + rim) + '" y="' + fmt(lby + rim) + '" width="' + fmt(innerW) + '" height="' + fmt(innerH) + '" rx="16" fill="black" filter="url(#' + fId + ')"/>' : '')
      + (textShields ? '<g filter="url(#' + hId + ')">' + textShields + '</g>' : '')
      + '</mask>'
      + '</defs>'
      + '<g fill="none" stroke-linecap="round" stroke-linejoin="round" mask="url(#' + mId + ')">'
      + '<path d="' + coreD + '" stroke="#e8bd51" stroke-width="' + T1.haloW + '" opacity="' + T1.haloOp + '" filter="url(#' + hId + ')"/>'
      + '<g opacity="' + T1.strandOp + '">' + xrayStrands + xrayFins + '</g>'
      + '<path class="r06-xpulse r06-xpulse--core" pathLength="100" d="' + upCoreD + '" stroke="#ffea9f" stroke-width="2.6"/>'
      + '</g>';
  }
}

// Event-driven aerodynamic fin inertia on scroll (ZERO continuous rAF loop, ZERO cumulative drift, NEVER flies backward!)
let lastY = scrollY, lastT = performance.now(), scrollRaf = 0, settleTimer = 0;
function resetDrag() {
  art.style.setProperty('--r06-drag', '0');
}
function onScroll() {
  if (mode === 0 || userPaused || isReduced() || document.hidden || art.dataset.r06Inview === '0') {
    resetDrag();
    return;
  }
  if (!scrollRaf) {
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      const now = performance.now();
      const dt = clamp(now - lastT, 16, 75);
      const dy = scrollY - lastY;
      lastY = scrollY;
      lastT = now;
      // Downward scroll: dragon ascends against slipstream -> smooth positive drag (0..1)
      // Upward scroll: NEVER negate into backward flight -> gentle poise settle (0..0.18)
      const vel = dy / dt;
      const drag = dy >= 0 ? clamp(vel * 0.42, 0, 1) : clamp(Math.abs(vel) * 0.08, 0, 0.18);
      art.style.setProperty('--r06-drag', fmt(drag));
      clearTimeout(settleTimer);
      settleTimer = setTimeout(resetDrag, 140);
    });
  }
}
window.addEventListener('scroll', onScroll, { passive: true });

// Viewport visibility gate: pause dragon body animations when scrolled completely out of Story/Products
if ('IntersectionObserver' in window) {
  let storyVis = true, prodVis = true;
  const syncVis = () => {
    const v = (storyVis || prodVis) && !document.hidden ? '1' : '0';
    art.dataset.r06Inview = v;
    for (const t of cardTargets) t.xray.dataset.r06Inview = v;
  };
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.target === story) storyVis = e.isIntersecting;
      if (e.target === products) prodVis = e.isIntersecting;
    }
    syncVis();
  }, { rootMargin: '120px 0px' });
  io.observe(story);
  io.observe(products);
  document.addEventListener('visibilitychange', syncVis);
}

function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
function fold(folded) {
  bar.classList.toggle('fold', folded);
  bar.lastElementChild.textContent = folded ? names[mode] + ' +' : '−';
  bar.lastElementChild.setAttribute('aria-label', words[folded ? 6 : 5]);
}
document.addEventListener('focusin', e => {
  if (!bar.contains(e.target) && e.target.matches('a:focus-visible,button:focus-visible,input:focus-visible')) fold(true);
});

function syncBar() {
  const name = names[mode];
  const reduced = isReduced();
  document.body.dataset.r06 = name;
  document.body.dataset.r06Paused = userPaused ? '1' : '0';
  bar.querySelector('small').textContent = 'E04-r06 · ' + name + ' ' + words[mode] + (reduced ? ' (' + words[7] + ')' : '');
  bar.querySelectorAll('[data-pick]').forEach((el, i) => el.setAttribute('aria-pressed', String(i === mode)));
  const pauseBtn = bar.querySelector('.pause');
  pauseBtn.textContent = userPaused ? words[4] : words[3];
  pauseBtn.dataset.paused = userPaused ? '1' : '0';
  pauseBtn.disabled = mode === 0 || reduced;
  if (mode === 0 || userPaused || reduced) resetDrag();
}

function apply() {
  const name = names[mode];
  syncBar();
  const u = new URL(location.href);
  u.searchParams.set('motion', name);
  history.replaceState(history.state, '', u);
  $$('a[href^="/v13/e04-r06"]').forEach(a => {
    const l = new URL(a.href);
    l.searchParams.set('motion', name);
    a.href = l.href;
  });
  schedule();
}

bar.addEventListener('click', e => {
  const el = e.target.closest('button');
  if (!el || el.disabled) return;
  if (el.hasAttribute('data-pick')) {
    mode = +el.dataset.pick;
    if (mode > 0 && userPaused) userPaused = false;
    apply();
  } else if (el.classList.contains('pause')) {
    userPaused = !userPaused;
    syncBar();
  } else {
    fold(!bar.classList.contains('fold'));
  }
});

// React to footer "Giảm chuyển động" toggle & OS prefers-reduced-motion changes
reduceMq.addEventListener?.('change', syncBar);
if (root && 'MutationObserver' in window) {
  new MutationObserver(syncBar).observe(root, { attributes: true, attributeFilter: ['class', 'data-spr-static'] });
}

bar.lastElementChild.setAttribute('aria-label', words[5]);
const ro = new ResizeObserver(schedule);
[story, products, origin, $('.spr-metrics')].forEach(e => e && ro.observe(e));
window.addEventListener('resize', schedule);
window.addEventListener('pageshow', schedule);
document.fonts.ready.then(schedule);
apply();
})();
