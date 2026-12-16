(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const join = $('.spr-join'), origin = join?.querySelector('svg'), story = $('.spr-story'), products = $('.spr-products--home');
if (!join || !origin || !story || !products) return;

const ns = 'http://www.w3.org/2000/svg', svg = tag => document.createElementNS(ns, tag);
const art = svg('svg');
art.classList.add('r05-art');
art.setAttribute('aria-hidden', 'true');
join.append(art);

// Prepare card-internal localized transmission SVGs (strictly aria-hidden, pointer-events: none)
const valuesEl = $('.spr-values');
const offerSurfaces = $$('.spr-products--home .spr-offer__surface');
const cardTargets = [
  { key: 'val', el: valuesEl, fig: null },
  ...offerSurfaces.map((el, i) => ({ key: 'c' + i, el, fig: el.querySelector('figure'), cap: el.querySelector('figcaption') })),
].filter(t => t.el);

for (const t of cardTargets) {
  const xray = svg('svg');
  xray.classList.add('r05-xray');
  xray.setAttribute('aria-hidden', 'true');
  t.el.prepend(xray);
  t.xray = xray;
  if (t.fig) {
    const rim = svg('svg');
    rim.classList.add('r05-rim');
    rim.setAttribute('aria-hidden', 'true');
    t.el.append(rim);
    t.rim = rim;
  }
}

const lang = (document.documentElement.lang || 'vi').slice(0, 2);
const dict = {
  vi: ['Đặc (r04)', 'Thấm mép', 'Kính khói', 'Bán trong sâu', 'Toàn cảnh', 'Đóng', 'Thu gọn', 'Mở bảng', 'Vùng xuyên sáng cục bộ', 'Xuyên sáng chỉ hiện tại nơi thân rồng đi qua thẻ tối'],
  en: ['Solid (r04)', 'Rim seep', 'Smoked glass', 'Deep translucent', 'Overview', 'Close', 'Minimize', 'Expand', 'Localized translucency map', 'Light transmits only where the dragon passes behind dark cards'],
  zh: ['实底(r04)', '边缘微透', '烟熏玻璃', '深度半透', '全景', '关闭', '收起', '展开', '局部透光总览', '仅在龙身经过暗色卡片处局部透光'],
  ja: ['不透明(r04)', '縁にじみ', 'スモーク', '深半透明', '全体図', '閉じる', '縮小', '展開', '局所透過マップ', '龍が背面を通過する箇所のみ局所的に透過'],
  ko: ['불투명(r04)', '가장자리', '스모크', '깊은 반투명', '전체 보기', '닫기', '접기', '펼치기', '국소 투과 지도', '용이 어두운 카드 뒤를 지나는 구간만 국소 투과'],
};
const words = dict[lang] || dict.vi;
const names = ['00', 'T1', 'T2', 'T3'];

const PRESETS = {
  '00': { active: false },
  'T1': { active: true, rimDesk: 46, rimMob: 34, innerFloor: 0.0, textDim: 0.88, strandOp: 0.34, haloOp: 0.09, haloW: 22, rimFigDesk: 0, rimFigMob: 0, rimOp: 0 },
  'T2': { active: true, rimDesk: 54, rimMob: 38, innerFloor: 0.44, textDim: 0.68, strandOp: 0.38, haloOp: 0.12, haloW: 28, rimFigDesk: 20, rimFigMob: 14, rimOp: 0.28 },
  'T3': { active: true, rimDesk: 64, rimMob: 44, innerFloor: 0.68, textDim: 0.52, strandOp: 0.52, haloOp: 0.17, haloW: 34, rimFigDesk: 32, rimFigMob: 22, rimOp: 0.42 },
};

const bar = document.createElement('aside'), dlg = document.createElement('dialog');
bar.id = 'r05';
dlg.id = 'r05-map';
bar.setAttribute('aria-label', 'E04-r05');
bar.innerHTML = '<small aria-live="polite"></small>'
  + names.map((n, i) => '<button type="button" data-pick="' + i + '" aria-label="' + n + ' · ' + words[i] + '">' + n + '<span> · ' + words[i] + '</span></button>').join('')
  + '<button type="button" class="map">' + words[4] + '</button>'
  + '<button type="button" class="fold">−</button>';
dlg.innerHTML = '<div class="map-stage"></div><form method="dialog"><div><strong></strong><div class="map-legend">' + words[9] + '</div></div><button type="submit">' + words[5] + '</button></form>';
document.body.append(bar, dlg);

const url = new URL(location.href);
const rawParam = (url.searchParams.get('glass') || 'T2').toUpperCase();
let mode = names.includes(rawParam) ? names.indexOf(rawParam) : 2;
let frame = 0;

const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
const fmt = x => Number(x.toFixed(2));
const pt = (x, y) => fmt(x) + ' ' + fmt(y);
const PI = Math.PI;
const inBox = (x, y, b, inset = 0) => x >= b.x + inset && x <= b.X - inset && y >= b.y + inset && y <= b.Y - inset;
const distBox = (x, y, b) => Math.hypot(Math.max(b.x - x, 0, x - b.X), Math.max(b.y - y, 0, y - b.Y));

// Locked E04-r04 trajectory: Desktop/Tablet Q2 (Interweave) + Mobile Q1 (Corner-Skimming)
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

  // Desktop (>= 851px): Locked Q2 Đan xen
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

  // Stacked Story (Tablet 760-850 & Mobile <= 759): Locked Q1 Corner-Skimming (with Q2 Products if pair)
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

  // Mobile 1-column Products: Locked Q1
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

  const path = svg('path');
  path.setAttribute('d', spec.d);
  const len = path.getTotalLength();
  const step = 3;
  const steps = Math.ceil(len / step);
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const p = path.getPointAtLength((i * len) / steps);
    points.push({ x: p.x, y: p.y + top });
  }

  const textGuards = [{ ...intro, Y: introText.Y }, introLink, title];
  const cardOccluders = [val, one, two, button];
  const lineRects = (sel, root = document) => [...root.querySelectorAll(sel)].flatMap(el => {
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

  const f = (i, n = 0) => {
    const p = points[clamp(Math.round(i), 0, steps)];
    return pt(p.x + p.nx * n, p.y + p.ny * n);
  };
  const yAt = y => {
    const i = points.findIndex(p => p.y >= y);
    return i < 0 ? steps : i;
  };
  const fall = (distance, r) => clamp(distance / r, 0, 1);
  const pct = y => ((100 * (y - top)) / H).toFixed(2) + '%';
  const rect = (b, pad, fill, rx = 4, op = 1) =>
    '<rect x="' + fmt(b.x - pad) + '" y="' + fmt(b.y - pad) + '" width="' + fmt(b.X - b.x + pad * 2) + '" height="' + fmt(b.Y - b.y + pad * 2) + '" rx="' + rx + '" fill="' + fill + '"' + (op < 1 ? ' opacity="' + op + '"' : '') + '/>';
  const paint = (dp, w, o, cls = '', ink = 'url(#r05-ink)') =>
    '<path' + (cls ? ' class="' + cls + '"' : '') + ' d="' + dp + '" stroke="' + ink + '" stroke-width="' + w + '" opacity="' + o + '"/>';

  // Soft bronze body ribbon underlay on ivory
  const leftEnv = [], rightEnv = [];
  for (let i = 0; i <= steps; i += 2) {
    const p = points[i], z = fall(p.y - top, 56);
    leftEnv.push(pt(p.x - p.nx * p.r * 0.92 * z, p.y - p.ny * p.r * 0.92 * z));
    rightEnv.unshift(pt(p.x + p.nx * p.r * 0.92 * z, p.y + p.ny * p.r * 0.92 * z));
  }
  const bodyGlow = '<path class="body-glow" d="M' + leftEnv.join(' L') + ' L' + rightEnv.join(' L') + ' Z" fill="url(#r05-fill)" stroke="none"/>';

  // Build 11 locked B+ strands (shared between ivory backdrop & obsidian transmission!)
  let layers = '', xrayStrands = '', coreD = '';
  const count = 5;
  for (let j = -count; j <= count; j++) {
    const u = j / count;
    let line = '';
    for (let i = 0; i <= steps; i++) {
      const p = points[i], s = i / steps, z = fall(p.y - top, 56), tight = fall(p.r - 4, 19);
      const phase = s * PI * 6.2 + u * 1.9;
      let n = p.r * u * (1 - tight * 0.26 * (1 + Math.cos(phase))) + tight * p.r * 0.21 * Math.sin(phase * 1.55) * (1 - u * u);
      if (!j) n = 0;
      if (p.r < 12 && Math.abs(j) > 1) n += tight * 0.3 * Math.sin(i / 22);
      line += (i ? 'L' : 'M') + f(i, n * z);
    }
    if (!j) coreD = line;
    const sw = !j ? 2.15 : Math.abs(j) === 1 ? 1.15 : 0.84;
    const op = !j ? 0.96 : fmt(0.68 - Math.abs(u) * 0.36);
    layers += paint(line, sw, op, !j ? 'core' : '');
    // Luminous champagne-gold filaments for behind-obsidian light transmission
    const xsw = !j ? 2.25 : Math.abs(j) === 1 ? 1.18 : 0.86;
    const xop = !j ? 1 : fmt(0.76 - Math.abs(u) * 0.40);
    xrayStrands += '<path d="' + line + '" stroke="' + (!j ? '#ffdf86' : '#e8bd51') + '" stroke-width="' + xsw + '" opacity="' + xop + '"/>';
  }

  // Locked B+ hybrid fins (5 luminous rays)
  let fins = '', xrayFins = '', scales = '', rings = '';
  function fin(y, side, size, degree = 1) {
    const i = yAt(y), p = points[i];
    const l = (size * 1.14) / step;
    const w = side * size * 0.34 * degree;
    const st = f(i, side * p.r * 0.24);
    const tip = f(i + l, w);
    const rays = 4;
    for (let k = 0; k <= rays; k++) {
      const v = k / rays;
      const a = f(i + l * 0.24, side * p.r * 0.54 + w * (0.18 + v * 0.68));
      const b = f(i + l * 0.62, w * (0.56 + v * 0.64));
      const fd = 'M' + st + ' C' + a + ' ' + b + ' ' + tip;
      fins += paint(fd, k === 0 ? 1.25 : 0.76, k === 0 ? 0.86 : 0.46);
      xrayFins += '<path d="' + fd + '" stroke="#f4cd6d" stroke-width="' + (k === 0 ? 1.2 : 0.75) + '" opacity="' + (k === 0 ? 0.82 : 0.42) + '"/>';
    }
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
    let piece = '';
    const arc = (a, rad) => pt(x + Math.cos(a + angle) * rad, y + Math.sin(a + angle) * rad);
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

  // 1. Paint main backdrop dragon SVG (.r05-art)
  const maskRects = [
    ...textLines.map(b => rect(b, 4, 'black', 4)),
    ...metrics.map(b => rect(b, 3, 'black', 3)),
  ].join('');

  art.style.top = top + 'px';
  art.style.height = H + 'px';
  art.setAttribute('viewBox', '0 ' + top + ' ' + W + ' ' + H);
  art.innerHTML =
    '<defs>'
    + '<linearGradient id="r05-ink" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + top + '" y2="' + end.Y + '">'
    + [[top, '#f5cf74', 0], [top + 48, '#f3cb66', 0.76], [-1, '#ffda7a', 0.96], [0, '#8d5807', 1], [end.Y - 64, '#986313', 0.94], [end.Y, '#986313', 0]]
      .map(([y, c, o]) => '<stop offset="' + pct(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
    + '</linearGradient>'
    + '<linearGradient id="r05-fill" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + top + '" y2="' + end.Y + '">'
    + [[top, '#f5cf74', 0], [-1, '#f5cf74', 0.06], [0, '#9a6510', 0.065], [end.Y - 64, '#9a6510', 0.05], [end.Y, '#9a6510', 0]]
      .map(([y, c, o]) => '<stop offset="' + pct(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
    + '</linearGradient>'
    + '<mask id="r05-safe" maskUnits="userSpaceOnUse" x="0" y="' + top + '" width="' + W + '" height="' + H + '"><rect y="' + top + '" width="' + W + '" height="' + H + '" fill="white"/>' + maskRects + '</mask>'
    + '</defs>'
    + '<g fill="none" stroke-linecap="round" stroke-linejoin="round" mask="url(#r05-safe)">'
    + rings + bodyGlow + '<g class="threads">' + layers + '</g><g class="fins">' + fins + '</g>' + scales
    + '</g>';

  // 2. Paint localized obsidian transmission SVGs inside each dark card (sub-pixel aligned!)
  const id = names[mode];
  const preset = PRESETS[id];
  document.body.dataset.r05 = id;

  for (const t of cardTargets) {
    const cb = unshiftBox(t.el);
    const cw = Math.max(1, cb.X - cb.x), ch = Math.max(1, cb.Y - cb.y);
    t.xray.setAttribute('viewBox', fmt(cb.x) + ' ' + fmt(cb.y) + ' ' + fmt(cw) + ' ' + fmt(ch));
    t.xray.setAttribute('preserveAspectRatio', 'none');

    if (!preset.active) {
      t.xray.innerHTML = '';
      if (t.rim) t.rim.innerHTML = '';
      continue;
    }

    const rim = small ? preset.rimMob : preset.rimDesk;
    const innerW = Math.max(0, cw - rim * 2);
    const innerH = Math.max(0, ch - rim * 2);
    const innerDim = fmt(1 - preset.innerFloor);
    const cardText = lineRects('h2,h3,dt,dd,p,.spr-offer__name,.spr-offer__cta', t.el);
    const textShields = cardText.map(b => rect(b, 5, 'black', 5, preset.textDim)).join('');
    const fId = 'r05-f-' + t.key;
    const mId = 'r05-m-' + t.key;
    const hId = 'r05-h-' + t.key;

    t.xray.innerHTML =
      '<defs>'
      + '<filter id="' + fId + '" filterUnits="userSpaceOnUse" x="' + fmt(cb.x - 48) + '" y="' + fmt(cb.y - 48) + '" width="' + fmt(cw + 96) + '" height="' + fmt(ch + 96) + '"><feGaussianBlur stdDeviation="' + (small ? 13 : 18) + '"/></filter>'
      + '<filter id="' + hId + '" filterUnits="userSpaceOnUse" x="' + fmt(cb.x - 48) + '" y="' + fmt(cb.y - 48) + '" width="' + fmt(cw + 96) + '" height="' + fmt(ch + 96) + '"><feGaussianBlur stdDeviation="9"/></filter>'
      + '<mask id="' + mId + '" maskUnits="userSpaceOnUse" x="' + fmt(cb.x) + '" y="' + fmt(cb.y) + '" width="' + fmt(cw) + '" height="' + fmt(ch) + '">'
      + '<rect x="' + fmt(cb.x) + '" y="' + fmt(cb.y) + '" width="' + fmt(cw) + '" height="' + fmt(ch) + '" fill="white"/>'
      + (innerW > 4 && innerH > 4 ? '<rect x="' + fmt(cb.x + rim) + '" y="' + fmt(cb.y + rim) + '" width="' + fmt(innerW) + '" height="' + fmt(innerH) + '" rx="16" fill="black" opacity="' + innerDim + '" filter="url(#' + fId + ')"/>' : '')
      + (textShields ? '<g filter="url(#' + hId + ')">' + textShields + '</g>' : '')
      + '</mask>'
      + '</defs>'
      + '<g fill="none" stroke-linecap="round" stroke-linejoin="round" mask="url(#' + mId + ')">'
      + '<path d="' + coreD + '" stroke="#e8bd51" stroke-width="' + preset.haloW + '" opacity="' + preset.haloOp + '" filter="url(#' + hId + ')"/>'
      + '<g opacity="' + preset.strandOp + '">' + xrayStrands + xrayFins + '</g>'
      + '</g>';

    // Optional delicate perimeter edge gleam on outer frame of figure (T2: 0-20px, T3: 0-32px; center of product photo & caption 100% untouched!)
    if (t.rim && t.fig) {
      t.rim.setAttribute('viewBox', fmt(cb.x) + ' ' + fmt(cb.y) + ' ' + fmt(cw) + ' ' + fmt(ch));
      t.rim.setAttribute('preserveAspectRatio', 'none');
      const rFig = small ? preset.rimFigMob : preset.rimFigDesk;
      if (rFig > 0) {
        const fb = unshiftBox(t.fig);
        const fw = Math.max(1, fb.X - fb.x), fh = Math.max(1, fb.Y - fb.y);
        const capBox = t.cap ? unshiftBox(t.cap) : null;
        const rfId = 'r05-rf-' + t.key;
        const rmId = 'r05-rm-' + t.key;
        const rcId = 'r05-rc-' + t.key;
        t.rim.innerHTML =
          '<defs>'
          + '<clipPath id="' + rcId + '"><rect x="' + fmt(fb.x) + '" y="' + fmt(fb.y) + '" width="' + fmt(fw) + '" height="' + fmt(fh) + '"/></clipPath>'
          + '<filter id="' + rfId + '" filterUnits="userSpaceOnUse" x="' + fmt(fb.x - 30) + '" y="' + fmt(fb.y - 30) + '" width="' + fmt(fw + 60) + '" height="' + fmt(fh + 60) + '"><feGaussianBlur stdDeviation="' + (small ? 6 : 9) + '"/></filter>'
          + '<mask id="' + rmId + '" maskUnits="userSpaceOnUse" x="' + fmt(fb.x) + '" y="' + fmt(fb.y) + '" width="' + fmt(fw) + '" height="' + fmt(fh) + '">'
          + '<rect x="' + fmt(fb.x) + '" y="' + fmt(fb.y) + '" width="' + fmt(fw) + '" height="' + fmt(fh) + '" fill="white"/>'
          + '<rect x="' + fmt(fb.x + rFig) + '" y="' + fmt(fb.y + rFig) + '" width="' + fmt(Math.max(1, fw - rFig * 2)) + '" height="' + fmt(Math.max(1, fh - rFig * 2)) + '" rx="12" fill="black" filter="url(#' + rfId + ')"/>'
          + (capBox ? rect(capBox, 8, 'black', 6) : '')
          + '</mask>'
          + '</defs>'
          + '<g clip-path="url(#' + rcId + ')" mask="url(#' + rmId + ')" fill="none" stroke-linecap="round">'
          + '<path d="' + coreD + '" stroke="#e8bd51" stroke-width="' + (preset.haloW * 0.72) + '" opacity="' + fmt(preset.rimOp * 0.34) + '" filter="url(#' + rfId + ')"/>'
          + '<g opacity="' + preset.rimOp + '">' + xrayStrands + '</g>'
          + '</g>';
      } else {
        t.rim.innerHTML = '';
      }
    }
  }

  // 3. Overview dialog showing localized transmission footprints
  let occPath = '';
  for (let i = 0; i <= steps; i++) {
    const p = points[i], prev = points[i - 1];
    if (p.inCard) occPath += (!prev || !prev.inCard ? 'M' : 'L') + pt(p.x, p.y);
  }
  const map = dlg.querySelector('.map-stage');
  const outline = art.innerHTML.replaceAll('r05-', 'map-');
  const textBlocks = [intro, title].map(b => rect(b, 0, '#ded6c6', 6)).join('');
  const cardBlocks = [val, one, two].map(b =>
    '<rect x="' + fmt(b.x) + '" y="' + fmt(b.y) + '" width="' + fmt(b.X - b.x) + '" height="' + fmt(b.Y - b.y) + '" rx="14" fill="#141310" opacity=".92" stroke="#887144" stroke-width="1.5"/>'
  ).join('');
  const ctaBlock = '<rect x="' + fmt(button.x) + '" y="' + fmt(button.y) + '" width="' + fmt(button.X - button.x) + '" height="' + fmt(button.Y - button.y) + '" rx="22" fill="#faf7f0" stroke="#855806" stroke-width="1.5"/>';
  const occGlow = occPath && preset.active
    ? '<path d="' + occPath + '" fill="none" stroke="#ffdf86" stroke-width="' + (small ? 6 : 9) + '" opacity="' + fmt(preset.strandOp * 0.85) + '" stroke-linecap="round"/>'
    : (occPath ? '<path d="' + occPath + '" fill="none" stroke="#e85a3c" stroke-width="' + (small ? 2.4 : 3.2) + '" stroke-dasharray="9 7" stroke-linecap="round"/>' : '');

  map.innerHTML = '<svg viewBox="0 ' + top + ' ' + W + ' ' + H + '">'
    + '<rect width="' + W + '" height="' + end.Y + '" fill="#faf7f0"/>'
    + '<rect y="' + top + '" width="' + W + '" height="' + (-top) + '" fill="#101010"/>'
    + textBlocks + outline + cardBlocks + ctaBlock + occGlow
    + '</svg>';
}

function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
function fold(folded) {
  bar.classList.toggle('fold', folded);
  bar.lastElementChild.textContent = folded ? names[mode] + ' +' : '−';
  bar.lastElementChild.setAttribute('aria-label', words[folded ? 7 : 6]);
}
document.addEventListener('focusin', e => {
  if (!bar.contains(e.target) && !dlg.contains(e.target) && e.target.matches('a:focus-visible,button:focus-visible,input:focus-visible')) fold(true);
});

function apply() {
  const name = names[mode];
  bar.querySelector('small').textContent = 'E04-r05 · ' + name + ' ' + words[mode];
  dlg.querySelector('strong').textContent = words[8] + ' · ' + name + ' ' + words[mode];
  bar.querySelectorAll('[data-pick]').forEach((el, i) => el.setAttribute('aria-pressed', String(i === mode)));
  const u = new URL(location.href);
  u.searchParams.set('glass', name);
  history.replaceState(history.state, '', u);
  $$('a[href^="/v13/e04-r05"]').forEach(a => {
    const l = new URL(a.href);
    l.searchParams.set('glass', name);
    a.href = l.href;
  });
  schedule();
}

bar.addEventListener('click', e => {
  const el = e.target.closest('button');
  if (!el) return;
  if (el.hasAttribute('data-pick')) {
    mode = +el.dataset.pick;
    apply();
  } else if (el.classList.contains('map')) {
    dlg.showModal();
  } else {
    fold(!bar.classList.contains('fold'));
  }
});

bar.lastElementChild.setAttribute('aria-label', words[6]);
const ro = new ResizeObserver(schedule);
[story, products, origin, $('.spr-metrics')].forEach(e => e && ro.observe(e));
window.addEventListener('resize', schedule);
window.addEventListener('pageshow', schedule);
document.fonts.ready.then(schedule);
apply();
})();
