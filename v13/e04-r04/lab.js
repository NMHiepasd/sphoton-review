(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const join = $('.spr-join'), origin = join?.querySelector('svg'), story = $('.spr-story'), products = $('.spr-products--home');
if (!join || !origin || !story || !products) return;

const ns = 'http://www.w3.org/2000/svg', svg = tag => document.createElementNS(ns, tag);
const art = svg('svg');
art.classList.add('r04-art');
art.setAttribute('aria-hidden', 'true');
join.append(art);

const lang = (document.documentElement.lang || 'vi').slice(0, 2);
const dict = {
  vi: ['Cũ (r03)', 'Lướt góc', 'Đan xen', 'Tự do', 'Toàn cảnh', 'Đóng', 'Thu gọn', 'Mở bảng', 'Sơ đồ quỹ đạo', 'Ẩn card', 'Hiện card', 'Nét đứt đỏ: đoạn đi sau card'],
  en: ['Old (r03)', 'Corner skim', 'Interweave', 'Free arc', 'Overview', 'Close', 'Minimize', 'Expand', 'Trajectory map', 'Hide cards', 'Show cards', 'Dashed red: behind cards'],
  zh: ['原轨迹', '掠角', '穿插', '自由弧', '全景', '关闭', '收起', '展开', '轨迹总览', '隐卡片', '显卡片', '红虚线：卡片后段'],
  ja: ['旧軌道', '角かすめ', '交差', '自由弧', '全体図', '閉じる', '縮小', '展開', '軌道図', 'カード隠す', 'カード表示', '赤破線：カード背面'],
  ko: ['기존(r03)', '모서리', '교차', '자유 곡선', '전체 보기', '닫기', '접기', '펼치기', '궤적 지도', '카드 숨김', '카드 표시', '붉은 점선: 카드 뒤 구간'],
};
const words = dict[lang] || dict.vi;
const names = ['00', 'Q1', 'Q2', 'Q3'];

const bar = document.createElement('aside'), dlg = document.createElement('dialog');
bar.id = 'r04';
dlg.id = 'r04-map';
bar.setAttribute('aria-label', 'E04-r04');
bar.innerHTML = '<small aria-live="polite"></small>'
  + names.map((n, i) => '<button type="button" data-pick="' + i + '" aria-label="' + n + ' · ' + words[i] + '">' + n + '<span> · ' + words[i] + '</span></button>').join('')
  + '<button type="button" class="map">' + words[4] + '</button>'
  + '<button type="button" class="fold">−</button>';
dlg.innerHTML = '<div class="map-stage"></div><form method="dialog"><div><strong></strong><div class="map-legend">' + words[11] + '</div></div><div class="map-actions"><button type="button" class="pure">' + words[9] + '</button><button type="submit">' + words[5] + '</button></div></form>';
document.body.append(bar, dlg);

const url = new URL(location.href);
const rawParam = (url.searchParams.get('path') || '').toUpperCase();
let explicit = names.includes(rawParam);
let mode = explicit ? names.indexOf(rawParam) : (window.innerWidth < 760 ? 1 : 2);
let frame = 0;

const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
const fmt = x => Number(x.toFixed(2));
const pt = (x, y) => fmt(x) + ' ' + fmt(y);
const PI = Math.PI;
const inBox = (x, y, b, inset = 0) => x >= b.x + inset && x <= b.X - inset && y >= b.y + inset && y <= b.Y - inset;
const distBox = (x, y, b) => Math.hypot(Math.max(b.x - x, 0, x - b.X), Math.max(b.y - y, 0, y - b.Y));

function buildTrajectory(id, m) {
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
  const entryY = title.y - 18;

  // --- 00: Original E04-r03 locked vertical rails (apples-to-apples baseline with B+ morphology) ---
  if (id === '00') {
    const first = wide ? gx : edgeR;
    const amp = wide ? Math.min(7, (val.x - intro.X) * 0.12) : 0;
    const firstY = wide ? Math.min(81, val.y - 4) : intro.y - 9;
    const turn = wide ? Math.min(val.Y - 20, Math.max(intro.Y + 8, val.Y - 90)) : val.Y;
    const entry = pair ? Math.max(title.X + 28, Math.min(gap - 44, W * 0.355)) : Math.max(title.X + 16, W * 0.77);
    C(mid, 31, first, firstY - 58, first, firstY);
    if (wide) {
      C(gx, firstY + 74, gx - amp * 1.7, intro.y + 26, gx - amp, (firstY + turn) / 2);
      C(gx - amp * 0.3, turn - 64, gx + amp, turn - 56, gx, turn);
      C(first, turn + (entryY - turn) * 0.58, entry, entryY - (entryY - turn) * 0.41, entry, entryY);
    } else {
      const at = (intro.Y + val.y) / 2;
      const pocket = Math.min(edgeR - 4, Math.max(introLink.X + 26, W * 0.70));
      C(edgeR, firstY + 80, edgeR - 2, introText.Y - 19, edgeR, introText.Y);
      C(edgeR, introText.Y + 42, pocket + 32, at - 14, pocket, at - 6);
      C(pocket - 38, at + 6, edgeL, at - 15, edgeL, at + 22);
      C(edgeL, at + 85, edgeL, turn - 35, edgeL, turn);
      C(edgeL, turn + 58, entry, entryY - 55, entry, entryY);
    }
    const slot = pair ? gap : edgeR;
    C(entry, entryY + 42, slot, one.y - 64, slot, one.y);
    if (pair) {
      C(slot, one.y + 185, slot, two.Y - 155, slot, two.Y);
      const exit = Math.min(W - 40, button.X + Math.max(70, W * 0.09));
      C(slot, two.Y + 17, exit, two.Y + 4, exit, button.y + 7);
      C(exit, button.Y + 6, W * 0.73, end.Y - 24, W * 0.70, end.Y);
    } else {
      const cy = (one.Y + two.y) / 2;
      C(slot, one.y + 140, slot, cy - 85, slot, cy - 21);
      C(slot, cy + 14, edgeL, cy - 14, edgeL, cy + 21);
      C(edgeL, cy + 108, edgeL, two.Y - 72, edgeL, two.Y);
      const exit = W * 0.68;
      C(edgeL, two.Y + 26, edgeL, button.Y - 2, edgeL, button.Y + 6);
      C(edgeL, end.Y - 10, exit - 54, end.Y - 26, exit, end.Y);
    }
    return {
      d,
      freeRadius: false,
      fins: wide
        ? [[6, 1, 88], [firstY + 8, -1, Math.min(100, Math.max(54, (intro.y - firstY) * 0.79))], [turn - 90, -1, 70], [turn + 18, -1, 108], [entryY - 40, 1, 66], [one.y - 54, 1, 78], [two.Y + 8, -1, 78]]
        : [[5, 1, 64], [intro.Y - 10, 1, 52], [val.Y + 8, 1, 66], [one.y - 52, 1, 50], [one.Y + 8, -1, 32], [two.Y + 8, 1, 40]],
      rings: wide
        ? [[(mid + gx) * 0.5, 34, Math.min(82, W * 0.056), PI], [entry + 72, entryY - 24, 56, -1.36]]
        : [[W * 0.72, 32, 36, 2.4], [Math.max(44, entry - 64), entryY - 22, 30, -1.36]],
    };
  }

  // --- Shared Desktop / Wide Story + Products logic for Q1, Q2, Q3 ---
  const pocketDesktopX = (ratio) => {
    const minX = Math.max(title.X + 42, introLink.X + 80);
    const maxX = Math.max(minX + 10, gap - 110);
    return clamp(W * ratio, minX, maxX);
  };
  const pocketDesktopY = clamp((Math.max(intro.Y + 68, val.Y + 18) + (title.y - 52)) * 0.5, intro.Y + 52, title.y - 42);
  const exitDesktopX = Math.min(W - 44, Math.max(button.X + 78, W * 0.70));

  if (wide && pair) {
    if (id === 'Q1') {
      // Corner-skimming desktop: ~85% visible, ~125px max occluded, gentle organic flow
      const vX = val.x + clamp((val.X - val.x) * 0.05, 18, 30);
      const vY = val.y + 14;
      const midGX = Math.max(intro.X + 20, gx - 5);
      const midGY = val.y + valH * 0.52;
      const pkX = pocketDesktopX(0.365);
      const pkY = pocketDesktopY;
      const c1X = one.X - clamp((one.X - one.x) * 0.045, 18, 28);
      const c1Y = one.y + 28;
      const gMidY = one.y + oneH * 0.50;
      const c2X = two.x + clamp((two.X - two.x) * 0.052, 20, 32);
      const c2Y = two.Y - 34;

      C(mid, 38, (mid + vX) * 0.52, vY - 58, vX, vY);
      C(vX - 42, vY + 32, midGX + 8, midGY - 110, midGX, midGY);
      C(midGX - 8, midGY + 112, pkX + 40, pkY - 76, pkX, pkY);
      C(pkX - 28, pkY + 56, c1X - 66, c1Y - 88, c1X, c1Y);
      C(c1X + 34, c1Y + 46, gap - 4, gMidY - 120, gap, gMidY);
      C(gap + 4, gMidY + 120, c2X - 38, c2Y - 74, c2X, c2Y);
      C(c2X + 36, c2Y + 66, exitDesktopX - 58, end.Y - 90, exitDesktopX, end.Y);

      return {
        d,
        freeRadius: true,
        fins: [[26, 1, 90], [midGY - 40, -1, 78], [pkY - 52, -1, 108], [one.y - 46, 1, 86], [two.Y + 42, 1, 88]],
        rings: [[(mid + gx) * 0.52, 38, Math.min(78, W * 0.054), PI], [pkX + 44, pkY + 48, 52, -1.32], [exitDesktopX - 64, button.y + 28, 44, 0.85]],
      };
    }

    if (id === 'Q2') {
      // Interweave (Recommended Desktop): asymmetric calligraphic sweep across 2 sections, ~72% visible
      const vX = val.x + clamp((val.X - val.x) * 0.098, 34, 58);
      const vY = val.y + 32;
      const midGX = Math.max(intro.X + 22, gx - 12);
      const midGY = val.y + valH * 0.60;
      const pkX = pocketDesktopX(0.32);
      const pkY = pocketDesktopY + 8;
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
        freeRadius: true,
        fins: [[34, 1, 96], [midGY + 24, -1, 90], [pkY - 56, -1, 120], [one.y - 54, 1, 100], [gY + 34, -1, 66], [two.Y + 46, 1, 98]],
        rings: [[(mid + vX) * 0.52, 42, Math.min(82, W * 0.056), PI], [pkX + 46, pkY + 44, 56, -1.28], [exitDesktopX - 58, button.y + 34, 48, 0.78]],
      };
    }

    // Q3: Free Grand Arc (B01-inspired layout-independent sweep)
    const vX = val.x + (val.X - val.x) * 0.24;
    const vY = val.y + valH * 0.34;
    const pkX = pocketDesktopX(0.318);
    const pkY = Math.min(title.y - 68, Math.max(intro.Y + 62, val.Y - 22));
    const midX = (one.X + two.x) * 0.5 - 68;
    const midY = one.y - 34;
    const c2X = two.x + (two.X - two.x) * 0.465;
    const c2Y = one.y + oneH * 0.60;

    C(mid, 74, mid - (mid - vX) * 0.52, vY - 115, vX, vY);
    C(vX - 76, vY + 118, pkX + 72, pkY - 98, pkX, pkY);
    C(pkX - 56, pkY + 76, midX - 154, midY - 52, midX, midY);
    C(midX + 193, midY + 66, c2X + 4, c2Y - 210, c2X, c2Y);
    C(c2X - 4, c2Y + 185, exitDesktopX - 14, end.Y - 118, exitDesktopX, end.Y);

    return {
      d,
      freeRadius: true,
      fins: [[56, 1, 102], [pkY - 34, -1, 126], [one.y - 60, 1, 106], [two.Y + 58, 1, 98]],
      rings: [[(mid + vX) * 0.52, 62, Math.min(84, W * 0.058), PI], [pkX + 42, pkY + 78, 58, -1.2]],
    };
  }

  // --- Stacked Story (!wide: Tablet <=850px & Mobile <=759px) ---
  // Always keep Story text 100% clear: stay strictly outside introText.X while y <= introText.Y
  const safeRight = Math.max(edgeR, introText.X + 4);
  const safeLeft = Math.min(edgeL, val.x - 4);
  const gapAfterValY = (val.Y + one.y) * 0.5;
  // Ensure open ivory passage above/right of #spr-products-title even on 320px narrow screens
  const titleRoomRight = W - title.X;
  const openProdX = titleRoomRight >= 74
    ? clamp(Math.max(title.X + 40, W * 0.84), title.X + 34, edgeR - 8)
    : clamp(W * 0.66, safeLeft + 44, edgeR - 14);
  const openProdY = titleRoomRight >= 74
    ? clamp(title.y - 2, val.Y + 34, one.y - 36)
    : clamp((val.Y + title.y) * 0.54, val.Y + 24, title.y - 18);

  if (id === 'Q1') {
    // Recommended Mobile: corner-skimming 20-40px inside card rounded corners, gently bowing out into margin mid-card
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
      // Tablet 760-850px: Story stacked, Products 2-column
      const c1X = one.X - 24, c1Y = one.y + 28;
      const gMidY = one.y + oneH * 0.50;
      const c2X = two.x + 26, c2Y = two.Y - 32;
      C(vBotX + 94, vBotY + 46, c1X - 70, one.y - 68, c1X, c1Y);
      C(c1X + 30, c1Y + 48, gap - 4, gMidY - 110, gap, gMidY);
      C(gap + 4, gMidY + 110, c2X - 36, c2Y - 72, c2X, c2Y);
      C(c2X + 34, c2Y + 64, exitDesktopX - 54, end.Y - 82, exitDesktopX, end.Y);
      return {
        d,
        freeRadius: true,
        fins: [[28, 1, 68], [linkPocketY - 16, 1, 64], [val.Y + 34, 1, 76], [two.Y + 36, 1, 74]],
        rings: [[W * 0.76, 32, 42, 2.3], [W * 0.56, val.Y + 48, 38, -1.2]],
      };
    }

    // Mobile 1-column Products: corner-skim Card 1 right -> diagonal across 28px gap -> corner-skim Card 2 left -> behind full-width CTA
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
      freeRadius: true,
      fins: [[32, 1, 62], [linkPocketY - 14, 1, 60], [openProdY - 38, 1, 68], [cy - 2, -1, 44], [button.Y + 8, 1, 44]],
      rings: [[W * 0.75, 34, 34, 2.35], [clamp(openProdX - 48, 56, W - 56), Math.max(val.Y + 46, openProdY - 26), 34, -1.25], [W * 0.50, cy, 22, 0.5]],
    };
  }

  if (id === 'Q2') {
    // Deeper interweave on stacked layouts (~55-85px behind card sides, fewer bends)
    const p1Y = Math.min(intro.y + 12, 84);
    const p2Y = Math.max(introText.Y + 6, p1Y + 80);
    const vMidX = val.x + clamp(W * 0.085, 28, 52);
    const vMidY = val.y + valH * 0.53;
    const gapX = titleRoomRight >= 74 ? clamp(W * 0.58, title.X - 8, edgeR - 46) : W * 0.58;
    const gapY = Math.min(title.y - 18, gapAfterValY);

    C(mid, 30, safeRight - 18, p1Y - 56, safeRight, p1Y);
    C(safeRight + 6, p1Y + 26, safeRight + 4, p2Y - 68, safeRight - 4, p2Y);
    C(safeRight - 16, p2Y + 82, vMidX + 120, val.y + 24, vMidX, vMidY);

    if (pair) {
      const c1X = one.X - 42, c1Y = one.y + 28;
      const gX = gap - 6, gY = one.y + oneH * 0.38;
      const c2X = two.x + 30, c2Y = one.y + oneH * 0.81;
      C(vMidX, vMidY + 130, gapX - 60, gapY - 40, c1X, c1Y);
      C(c1X + 36, c1Y + 50, gX - 10, gY - 90, gX, gY);
      C(gX + 10, gY + 90, c2X - 36, c2Y - 90, c2X, c2Y);
      C(c2X + 40, c2Y + 90, exitDesktopX - 96, end.Y - 98, exitDesktopX, end.Y);
      return {
        d,
        freeRadius: true,
        fins: [[34, 1, 70], [p2Y + 24, 1, 64], [val.Y + 34, 1, 80], [gY + 30, -1, 56], [two.Y + 42, 1, 76]],
        rings: [[W * 0.76, 36, 44, 2.3], [W * 0.55, val.Y + 44, 40, -1.2]],
      };
    }

    const c1MidX = one.X - clamp(W * 0.095, 32, 58);
    const c1MidY = one.y + oneH * 0.56;
    const cy = (one.Y + two.y) * 0.5;
    const c2MidX = two.x + clamp(W * 0.115, 38, 66);
    const c2MidY = two.y + twoH * 0.64;
    const exitMobX = W * 0.66;

    C(vMidX, vMidY + 132, gapX - 110, gapY - 62, gapX, gapY);
    C(gapX + 104, gapY + 62, c1MidX + 12, c1MidY - 168, c1MidX, c1MidY);
    C(c1MidX - 12, c1MidY + 150, W * 0.62, cy - 14, W * 0.42, cy + 28);
    C(W * 0.20, cy + 74, c2MidX - 8, c2MidY - 152, c2MidX, c2MidY);
    C(c2MidX + 8, c2MidY + 148, exitMobX - 88, end.Y - 94, exitMobX, end.Y);

    return {
      d,
      freeRadius: true,
      fins: [[36, 1, 64], [p2Y + 24, 1, 62], [gapY - 10, 1, 72], [cy, 1, 48], [button.Y + 8, 1, 46]],
      rings: [[W * 0.76, 38, 36, 2.35], [clamp(gapX + 26, 56, W - 56), gapY + 6, 36, -1.2]],
    };
  }

  // Q3: Free Grand Arc on stacked layouts (B01 single sweeping bow)
  const p1Y = intro.y + 92;
  const p2Y = Math.max(introText.Y + 80, val.y - 6);
  const midIvoryX = W * 0.22;
  const midIvoryY = Math.min(title.y - 16, gapAfterValY + 18);
  const exitMobX = pair ? exitDesktopX : W * 0.66;

  C(mid, 46, safeRight - 10, p1Y - 104, safeRight, p1Y);
  C(safeRight + 10, p1Y + 90, safeRight - 8, p2Y - 96, safeRight - 48, p2Y);
  C(W * 0.66, val.y + valH * 0.28, midIvoryX + 6, midIvoryY - 290, midIvoryX, midIvoryY);
  if (pair) {
    const c2X = two.x + (two.X - two.x) * 0.45;
    const c2Y = one.y + oneH * 0.62;
    C(midIvoryX - 6, midIvoryY + 220, c2X + 12, c2Y - 210, c2X, c2Y);
    C(c2X - 8, c2Y + 180, exitMobX - 18, end.Y - 110, exitMobX, end.Y);
  } else {
    const c2X = W * 0.82;
    const c2Y = two.y + twoH * 0.38;
    C(midIvoryX - 6, midIvoryY + 300, c2X + 10, c2Y - 285, c2X, c2Y);
    C(c2X - 8, c2Y + 235, exitMobX - 36, end.Y - 118, exitMobX, end.Y);
  }

  return {
    d,
    freeRadius: true,
    fins: [[48, 1, 66], [p2Y - 24, 1, 66], [midIvoryY - 8, -1, 68], [pair ? two.Y + 46 : (one.Y + two.y) * 0.5, 1, 56]],
    rings: [[W * 0.76, 48, 36, 2.3], [clamp(midIvoryX + 40, 48, W - 48), midIvoryY - 6, 34, -1.2]],
  };
}

function draw() {
  frame = 0;
  const W = join.clientWidth;
  const seam = join.getBoundingClientRect().top;
  const top = origin.getBoundingClientRect().top - seam;
  const box = e => {
    const r = e.getBoundingClientRect();
    const tr = getComputedStyle(e).transform;
    const dy = tr === 'none' ? 0 : new DOMMatrixReadOnly(tr).m42;
    return { x: r.left, X: r.right, y: r.top - seam - dy, Y: r.bottom - seam - dy };
  };
  const cardsEls = $$('.spr-products--home article');
  if (cardsEls.length < 2) return;
  const [intro, val, title, one, two, button, end] = [
    $('.spr-story__intro'),
    $('.spr-values'),
    $('#spr-products-title'),
    cardsEls[0],
    cardsEls[1],
    $('.spr-products__all'),
    products,
  ].map(box);
  const introText = box($('.spr-story__intro p:last-of-type'));
  const introLink = box($('.spr-story__intro a'));
  const oldPath = origin.querySelector('g path:nth-child(3)')?.getAttribute('d');
  if (!oldPath || top >= 0 || !W) return;

  const H = end.Y - top;
  const wide = val.x > intro.X + 16;
  const pair = two.x > one.X + 10;
  const small = W < 701;
  const start = oldPath.split(' L')[0];
  const mid = Number(start.split(' ').at(-2));

  const id = names[mode];
  const spec = buildTrajectory(id, { W, top, start, mid, intro, introText, introLink, val, title, one, two, button, end, wide, pair });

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
  const lineRects = sel => $$(sel).flatMap(el => {
    const owner = el.closest('[data-spr-reveal]') || el;
    const tr = getComputedStyle(owner).transform;
    const dy = tr === 'none' ? 0 : new DOMMatrixReadOnly(tr).m42;
    const r = document.createRange();
    r.selectNodeContents(el);
    return [...r.getClientRects()].filter(b => b.width > 1 && b.height > 1).map(b => ({ x: b.left, X: b.right, y: b.top - seam - dy, Y: b.bottom - seam - dy }));
  });
  const textLines = lineRects('.spr-story__intro p,.spr-story__intro h2,.spr-story__intro a,#spr-products-title');
  const metrics = lineRects('.spr-metrics dt,.spr-metrics dd');

  // Locked B+ body radius: full volumetric presence in Q1/Q2/Q3 (never crushed to a wire by dark cards!)
  function radius(p) {
    let r = small ? 21 : 40;
    if (p.y < 0) r = 6.5 + Math.max(0, 1 + p.y / 44) * (r - 6.5);
    if (!spec.freeRadius) {
      let cl = Math.min(p.x, W - p.x);
      for (const b of [...textGuards, ...cardOccluders]) cl = Math.min(cl, distBox(p.x, p.y, b));
      r = Math.min(r, Math.max(4.2, cl * 0.82));
    } else {
      let cl = 999;
      for (const b of textGuards) cl = Math.min(cl, distBox(p.x, p.y, b));
      r = Math.min(r, Math.max(small ? 11 : 18, cl * 0.78));
    }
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
  const rect = (b, pad, fill, rx = 4) =>
    '<rect x="' + fmt(b.x - pad) + '" y="' + fmt(b.y - pad) + '" width="' + fmt(b.X - b.x + pad * 2) + '" height="' + fmt(b.Y - b.y + pad * 2) + '" rx="' + rx + '" fill="' + fill + '"/>';
  const paint = (dp, w, o, cls = '', ink = 'url(#r04-ink)') =>
    '<path' + (cls ? ' class="' + cls + '"' : '') + ' d="' + dp + '" stroke="' + ink + '" stroke-width="' + w + '" opacity="' + o + '"/>';

  // Soft golden-bronze ribbon body underlay for volumetric continuity on ivory
  const leftEnv = [], rightEnv = [];
  for (let i = 0; i <= steps; i += 2) {
    const p = points[i], z = fall(p.y - top, 56);
    leftEnv.push(pt(p.x - p.nx * p.r * 0.92 * z, p.y - p.ny * p.r * 0.92 * z));
    rightEnv.unshift(pt(p.x + p.nx * p.r * 0.92 * z, p.y + p.ny * p.r * 0.92 * z));
  }
  const bodyGlow = '<path class="body-glow" d="M' + leftEnv.join(' L') + ' L' + rightEnv.join(' L') + ' Z" fill="url(#r04-fill)" stroke="none"/>';

  // Locked B+ morphology: 11 refined harmonic strands (count = 5 -> j = -5..5)
  let layers = '', fins = '', scales = '', rings = '';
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
    const sw = !j ? 2.15 : Math.abs(j) === 1 ? 1.15 : 0.84;
    const op = !j ? 0.96 : fmt(0.68 - Math.abs(u) * 0.36);
    layers += paint(line, sw, op, !j ? 'core' : '');
  }

  // Locked B+ hybrid fins: B crisp curved silhouette + C airy longer reach (5 luminous rays)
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
      fins += paint('M' + st + ' C' + a + ' ' + b + ' ' + tip, k === 0 ? 1.25 : 0.76, k === 0 ? 0.86 : 0.46);
    }
  }
  for (const a of spec.fins) fin(...a);

  // Subtle dorsal geometric scales along wider curves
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

  // Restrained Đông Sơn concentric open-arc motifs at key open nodes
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

  // Safe mask protects exact rendered text lines & metrics (dark cards & CTA button occlude natively via z-index: 3 > 1)
  const maskRects = [
    ...textLines.map(b => rect(b, 4, 'black', 4)),
    ...metrics.map(b => rect(b, 3, 'black', 3)),
  ].join('');

  art.style.top = top + 'px';
  art.style.height = H + 'px';
  art.setAttribute('viewBox', '0 ' + top + ' ' + W + ' ' + H);
  art.innerHTML =
    '<defs>'
    + '<linearGradient id="r04-ink" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + top + '" y2="' + end.Y + '">'
    + [[top, '#f5cf74', 0], [top + 48, '#f3cb66', 0.76], [-1, '#ffda7a', 0.96], [0, '#8d5807', 1], [end.Y - 64, '#986313', 0.94], [end.Y, '#986313', 0]]
      .map(([y, c, o]) => '<stop offset="' + pct(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
    + '</linearGradient>'
    + '<linearGradient id="r04-fill" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + top + '" y2="' + end.Y + '">'
    + [[top, '#f5cf74', 0], [-1, '#f5cf74', 0.06], [0, '#9a6510', 0.065], [end.Y - 64, '#9a6510', 0.05], [end.Y, '#9a6510', 0]]
      .map(([y, c, o]) => '<stop offset="' + pct(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
    + '</linearGradient>'
    + '<mask id="r04-safe" maskUnits="userSpaceOnUse" x="0" y="' + top + '" width="' + W + '" height="' + H + '"><rect y="' + top + '" width="' + W + '" height="' + H + '" fill="white"/>' + maskRects + '</mask>'
    + '</defs>'
    + '<g fill="none" stroke-linecap="round" stroke-linejoin="round" mask="url(#r04-safe)">'
    + rings + bodyGlow + '<g class="threads">' + layers + '</g><g class="fins">' + fins + '</g>' + scales
    + '</g>';

  document.body.dataset.r04 = id;

  // Build Overview dialog diagram with dashed occluded centerline + toggleable cards
  let occPath = '';
  for (let i = 0; i <= steps; i++) {
    const p = points[i], prev = points[i - 1];
    if (p.inCard) occPath += (!prev || !prev.inCard ? 'M' : 'L') + pt(p.x, p.y);
  }
  const map = dlg.querySelector('.map-stage');
  const outline = art.innerHTML.replaceAll('r04-', 'map-');
  const textBlocks = [intro, title].map(b => rect(b, 0, '#ded6c6', 6)).join('');
  const cardBlocks = [val, one, two].map(b =>
    '<rect class="map-card" x="' + fmt(b.x) + '" y="' + fmt(b.y) + '" width="' + fmt(b.X - b.x) + '" height="' + fmt(b.Y - b.y) + '" rx="14" fill="#171512" opacity=".88"/>'
    + '<rect class="map-card-stroke" x="' + fmt(b.x) + '" y="' + fmt(b.y) + '" width="' + fmt(b.X - b.x) + '" height="' + fmt(b.Y - b.y) + '" rx="14" fill="none" stroke="#887144" stroke-width="1.5"/>'
  ).join('');
  const ctaBlock = '<rect class="map-card" x="' + fmt(button.x) + '" y="' + fmt(button.y) + '" width="' + fmt(button.X - button.x) + '" height="' + fmt(button.Y - button.y) + '" rx="22" fill="#faf7f0" stroke="#855806" stroke-width="1.5"/>';
  const occDash = occPath ? '<path d="' + occPath + '" fill="none" stroke="#e85a3c" stroke-width="' + (small ? 2.4 : 3.4) + '" stroke-dasharray="' + (small ? '7 6' : '12 8') + '" stroke-linecap="round"/>' : '';

  map.innerHTML = '<svg viewBox="0 ' + top + ' ' + W + ' ' + H + '">'
    + '<rect width="' + W + '" height="' + end.Y + '" fill="#faf7f0"/>'
    + '<rect y="' + top + '" width="' + W + '" height="' + (-top) + '" fill="#101010"/>'
    + textBlocks + outline + cardBlocks + ctaBlock + occDash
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

function apply(pushParam = true) {
  const name = names[mode];
  bar.querySelector('small').textContent = 'E04-r04 · ' + name + ' ' + words[mode] + ' (B+)';
  dlg.querySelector('strong').textContent = words[8] + ' · ' + name + ' ' + words[mode];
  bar.querySelectorAll('[data-pick]').forEach((el, i) => el.setAttribute('aria-pressed', String(i === mode)));
  if (pushParam) {
    const u = new URL(location.href);
    u.searchParams.set('path', name);
    history.replaceState(history.state, '', u);
  }
  $$('a[href^="/v13/e04-r04"]').forEach(a => {
    const l = new URL(a.href);
    l.searchParams.set('path', name);
    a.href = l.href;
  });
  schedule();
}

bar.addEventListener('click', e => {
  const el = e.target.closest('button');
  if (!el) return;
  if (el.hasAttribute('data-pick')) {
    mode = +el.dataset.pick;
    explicit = true;
    apply(true);
  } else if (el.classList.contains('map')) {
    dlg.showModal();
  } else {
    fold(!bar.classList.contains('fold'));
  }
});

dlg.querySelector('.pure').addEventListener('click', e => {
  const pure = dlg.classList.toggle('pure-cards');
  e.currentTarget.textContent = words[pure ? 10 : 9];
});

bar.lastElementChild.setAttribute('aria-label', words[6]);
const ro = new ResizeObserver(schedule);
[story, products, origin, $('.spr-metrics')].forEach(e => e && ro.observe(e));
window.addEventListener('resize', () => {
  if (!explicit) {
    const autoMode = window.innerWidth < 760 ? 1 : 2;
    if (autoMode !== mode) { mode = autoMode; apply(false); return; }
  }
  schedule();
});
window.addEventListener('pageshow', schedule);
document.fonts.ready.then(schedule);
apply(explicit);
})();
