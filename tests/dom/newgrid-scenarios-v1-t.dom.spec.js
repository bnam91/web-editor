/* newgrid-scenarios-v1-t.dom.spec.js — 현빈 13407 · 지디 · 시나리오 시험 v1 · 시험 손 = ds(고친 손 아님) · 바탕 162f0f158
 *   원문 /tmp/ds-scenarios-v1.md «괴롭히기(경계·연타)» T1~T8 + 덧 T9 · 범위 = 현빈 13152 «극한 X»(몽키·장시간·초대형·강제 종료 0 · 크기 = 글에 적힌 만큼 소박하게)
 *   T1 빠른 연타 — 칸 클릭·더블클릭 10번씩 · [+] 열·행 10번씩 연타(상한 8 · 넘친 누름 = 토스트) · 거터 끌기 중 ⌘Z(끌기 끊김 · 누르기 전 꼴)
 *   T2 극단 값 — 열·행 8([+] · 패널 9 입력) · 간격 0/200/300/−50/−80(13160 · 상한 200 · 바닥 −50) · 칸 1개 그리드 · 칸 0 만들기 시도(패널 0 · 머리띠 ⌫)
 *   T3 순서 마구 — 머리띠로 열/행 순서 ×10 · 레이어에서 칸 줄 끌기 ×10(자리 = 읽는 순서 셈 · 이름 겹침 0)
 *   T4 ⌘Z 연타 — 진짜 손 20 걸음 → ⌘Z ×20(걸음마다 그 앞 꼴) → ⇧⌘Z ×20 → 저장·다시 열기 = 끝 꼴
 *   T5 큰 판 — 한 섹션 그리드 4개 × 칸마다 그림(16장) · 휠 스크롤 · 고름·[+]·머리띠·거터·⌘Z ×3 · 그림 칸 안 그대로(느림 = DBG 로그만)
 *   T6 중첩 — 그리드 칸 안 프레임 안 그리드 · 섹션 글을 안쪽 그리드 칸으로 끌어 넣고 다시 섹션으로 빼기
 *   T7 줌 40%·200% — 칸 고름(레이어 줄) · 턱(에셋 se 손잡이 13135) · 거터 균등 자석(13145) · [+] · ⌘Z ×4 = 처음 꼴
 *   T8 섞어 쓰기 — 옛 그리드 → 우클릭 «프레임 그리드로»(관리자 깃발 · gf-convert-menu 꼴) → [+] · 머리띠 · 거터 · ⌘Z
 *   T9 칸 안 긴 글 붙여넣기(keyboard.insertText · 앱 ⌘C/⌘V 0) — 칸·행 높이 따라 늘어남 · 넘침 표시 0(13194) · 저장·다시 열기 같음
 *   끝마다 «레이어 확인»(현빈 13154·13156) = layerCheck: 이름 Grid · A•1 · 칸 줄 차례 = 캔버스 읽는 순서 · 캔버스 고름 = 레이어 줄 고름·보임 · 고르면 부모 펼침
 *     · ⌘Z/⇧⌘Z 뒤 레이어 = 캔버스 · 저장→다시 열기 뒤 같은 그리드 · 그리드·칸 줄 처음 접힘
 *   차림(섹션·그리드·글·그림 넣기 · 스크롤)만 window API · 시나리오 손(클릭·끌기·키·패널 입력)은 page.mouse/keyboard · 레이어 끌기 = page.dragAndDrop
 *   단언 = 사용자가 볼 것(pageerror 0 · 칸 부모 = 제 그리드(화면·저장본) · 자리 겹침/빔 0 · 이름 겹침 0 · id 겹침 0 · 이력 걸음 = 손 걸음) — 설계와 다르면 빨강(결함 후보)
 * ⛔고정 대기 0 · ⛔점 옮겨 초록 0 · 인텔 = 문법만(대성 판) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect, waitZoomSettled } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { clickAt, freePointOn } = require('./_click-at.js');

test.describe.configure({ timeout: 240000 });   // 시나리오 한 판 = 진짜 손 수십 걸음(30s 기본 턱은 걸음 수 몫 · 대기 아님)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

/* ══ 차림 ══ */
async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); });
  await waitZoomSettled(page, 100);
  return errs;
}
/* 그리드 하나(차림 · window API) — marks = 칸(읽는 순서)마다 글(id = 't'+글) · into = 넣을 프레임 id · 돌려줌 = 호스트 id */
const mkGrid = (page, o) => page.evaluate((o) => {
  const sec = [...document.querySelectorAll('#canvas .section-block')].pop();
  const byPos = (a, b) => (+a.dataset.gr - +b.dataset.gr) || (+a.dataset.gc - +b.dataset.gc);
  window.deselectAll(); window.selectSection(sec); window._activeFrame = o.into ? document.getElementById(o.into) : null;
  const id = window.addFrameGrid({ cols: o.cols, rows: o.rows, colGap: o.gap ?? 16, rowGap: o.gap ?? 16, cellPad: o.pad ?? 8 });
  const cells = [...document.getElementById(id).children].filter((k) => window.isFrameGridCell(k)).sort(byPos);
  (o.marks || []).forEach((m, i) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = cells[i]; window.addTextBlock('body', { content: m }); [...cells[i].querySelectorAll('.text-block')].pop().id = 't' + m; });
  window.deselectAll(); window._activeFrame = null;
  return id;
}, o);
const done = (page) => page.evaluate(() => { window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.(); }).then(() => settle(page));
const spyToasts = (page) => page.evaluate(() => { window.__toasts = []; const o = window.showToast; window.showToast = (m, ...a) => { window.__toasts.push(String(m)); return o?.(m, ...a); }; });
const toasts = (page) => page.evaluate(() => window.__toasts || []);
const isSel = (page, id) => page.evaluate((id) => !!document.getElementById(id)?.classList.contains('selected'), id);
const dims = (page, hid) => page.evaluate((hid) => { const g = window.readFrameGrid(document.getElementById(hid)); return { cols: g.cols.length, rows: g.rows.length, cells: g.cells.length }; }, hid);

/* ══ 재기 ══ */
/* 그리드 꼴 지문 — 열·행 track · 간격 · 칸(자리·span·id·글·에셋 너비) · 이력 비교·저장 비교에 씀 */
const sig = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .frame-block[data-layout="grid"]')].map((h) => {
  const g = window.readFrameGrid(h);
  return { id: h.id, cols: g.cols.join(' '), rows: g.rows.join(' '), cg: g.colGap, rg: g.rowGap,
    cells: g.cells.map((k) => [k.r, k.c, k.rs, k.cs, k.el.id, k.el.textContent.replace(/\s+/g, ' ').trim(), [...k.el.querySelectorAll('.asset-block')].map((a) => a.style.width).join('|')].join('·')).sort() };
}));
/* 칸 읽는 순서(캔버스 그림 위→아래 · 왼→오) — 칸 id 목록 / 칸 첫 글 표지 */
const readOrder = (page, hid) => page.evaluate((hid) => [...document.getElementById(hid).children].filter((k) => window.isFrameGridCell(k))
  .map((k) => ({ k, b: k.getBoundingClientRect() })).sort((p, q) => (Math.abs(p.b.top - q.b.top) > 1 ? p.b.top - q.b.top : p.b.left - q.b.left))
  .map(({ k }) => ({ id: k.id, mark: (k.querySelector('.text-block')?.id || 't-').slice(1) })), hid);
const marks = async (page, hid) => (await readOrder(page, hid)).map((x) => x.mark).join('');

/* 구조 — 모든 칸 부모 = 제 그리드(화면 = 저장본) · 자리 겹침/빔 0 · 상한 8 · 칸 이름 겹침 0 · 캔버스 id 겹침 0 */
async function structure(page, label) {
  const r = await page.evaluate(() => {
    const map = (root) => Object.fromEntries([...root.querySelectorAll('[data-grid-cell="true"]')].map((k) => [k.id, k.parentElement?.dataset.layout === 'grid' ? k.parentElement.id : '✗' + (k.parentElement?.className || '')]));
    const saved = {}; const walk = (v) => { if (typeof v === 'string') { if (v.includes('data-grid-cell')) Object.assign(saved, map(new DOMParser().parseFromString(v, 'text/html'))); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(JSON.parse(window.serializeProject()));
    const live = map(document.getElementById('canvas')), bad = [];
    document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').forEach((h) => {
      const g = window.readFrameGrid(h), R = g.rows.length, C = g.cols.length, hit = {};
      if (R > 8 || C > 8) bad.push(`${h.id} ${C}×${R} 상한 넘음`);
      g.cells.forEach((k) => { for (let r = k.r; r < k.r + k.rs; r++) for (let c = k.c; c < k.c + k.cs; c++) { const key = `${r},${c}`; hit[key] = (hit[key] || 0) + 1; if (r >= R || c >= C) bad.push(`${h.id} 칸 ${k.el.id} 판 밖 ${key}`); } });
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (hit[`${r},${c}`] !== 1) bad.push(`${h.id} 자리 ${r},${c} = 칸 ${hit[`${r},${c}`] || 0}`);
      const names = g.cells.map((k) => window.frameGridCellDisplayName(k.el)); const dup = names.filter((n, i) => names.indexOf(n) !== i);
      if (dup.length) bad.push(`${h.id} 칸 이름 겹침 ${dup.join(',')}`);
    });
    const ids = {}; document.querySelectorAll('#canvas [id]').forEach((e) => { ids[e.id] = (ids[e.id] || 0) + 1; });
    return { live, saved, bad, dupIds: Object.keys(ids).filter((k) => ids[k] > 1) };
  });
  expect({ saved: r.saved, orphan: Object.entries(r.live).filter(([, p]) => p.startsWith('✗')), bad: r.bad, dupIds: r.dupIds }, `${label} 구조(칸 부모·저장본·자리·이름·id)`)
    .toEqual({ saved: r.live, orphan: [], bad: [], dupIds: [] });
}
async function reopen(page) {   // 저장 → 다시 열기(serializeProject → applyProjectData · N93 꼴 · ⌘Z 길 아님)
  await page.evaluate(async () => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); });
  await settle(page);
}

/* ══ 진짜 손 ══ */
async function undoKey(page) { await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); await frames2(page); }
async function redoKey(page) { await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+Shift+z'); await frames2(page); }
async function expectHit(page, pt, sel) {
  const r = await page.evaluate(({ x, y, sel }) => { const e = document.elementFromPoint(x, y); const d = e && (e.id ? '#' + e.id : (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : e.tagName)); return { ok: !!e && (e.matches(sel) || !!e.closest(sel)), d }; }, { ...pt, sel });
  expect(r.ok, `[전제] 누를 점 = ${sel} · 맞힌 요소 ${r.d}`).toBe(true);   // 수지 판55 T3·T4 — 무엇이 덮었나 찍음
}
/* 그리드 고름 = 고름 푼 뒤 첫 칸 진짜 클릭(9470 ① 첫 = 그리드) · 손잡이 섬 */
async function pickGrid(page, hid) {
  const kid = await page.evaluate((hid) => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    const k = [...document.getElementById(hid).children].filter((x) => window.isFrameGridCell(x)).sort((a, b) => (+a.dataset.gr - +b.dataset.gr) || (+a.dataset.gc - +b.dataset.gc))[0];
    k.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); return k.id; }, hid);
  await settle(page);
  const r = await waitStableRect(page, `#${kid}`);
  await clickAt(page, r.cx, r.cy, { sel: `[id="${hid}"]` }, { label: '그리드 고름' }); await frames2(page);
  expect(await isSel(page, hid), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  await page.waitForFunction(() => document.querySelectorAll('#ss-handles-overlay .fg-add').length === 2);
}
async function clickUntil(page, id, { max = 7, at = (r) => ({ x: r.cx, y: r.cy }) } = {}) {   // 바깥 → 안 한 겹씩(9470 ①) — 고를 때까지만 · at = 누를 점(블럭 안)
  for (let i = 0; i < max && !(await isSel(page, id)); i++) { const p = at(await waitStableRect(page, `#${id}`)); await page.mouse.click(p.x, p.y); await frames2(page); }   // 맞힘 확인 안 함 — 고른 그리드 덮개가 먼저 맞음(9470 ①)
  expect(await isSel(page, id), `[전제] 진짜 클릭으로 ${id} 고름`).toBe(true);
}
/* [+] 진짜 클릭(누르기 직전 맞힘 확인) — 사이 기다림 없음(연타는 부르는 쪽이 frames2 를 안 끼움) */
async function plus(page, axis) {
  const sel = `#ss-handles-overlay .fg-add[data-axis="${axis}"]`;
  const p = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, sel);
  expect(p, `[전제] ${axis} [+] 있음`).toBeTruthy();
  await clickAt(page, p[0], p[1], { sel }, { label: `${axis} [+]` });
}
async function gutterPt(page, axis, i) {
  const sel = `#ss-handles-overlay .fg-gutter[data-axis="${axis}"][data-i="${i}"]:not(.fg-gutter-end)`;
  const r = await waitStableRect(page, sel);
  const pt = axis === 'col' ? { x: r.cx, y: r.top + Math.min(20, r.height / 3) } : { x: r.left + Math.min(20, r.width / 3), y: r.cy };   // 열·행 경계 엇갈림(RF19) 피함
  await expectHit(page, pt, sel);
  return pt;
}
async function gutterDrag(page, axis, i, d, { alt = false } = {}) {
  const p = await gutterPt(page, axis, i), col = axis === 'col';
  if (alt) await page.keyboard.down('Alt');
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  await page.mouse.move(p.x + (col ? d / 2 : 0), p.y + (col ? 0 : d / 2), { steps: 4 });
  await page.mouse.move(p.x + (col ? d : 0), p.y + (col ? 0 : d), { steps: 6 }); await frames2(page);
  await page.mouse.up(); if (alt) await page.keyboard.up('Alt'); await frames2(page);
}
/* 머리띠 진짜 끌기 — from 째 열/행을 «slot 자리 앞»(slot = n 이면 맨 뒤)에 · 놓을 점 = 그 머리띠 앞 ¼(맨 뒤 = 끝 머리띠 9/10) */
async function bandDrag(page, axis, from, slot) {
  const band = (i) => `#ss-handles-overlay .fg-band[data-axis="${axis}"][data-i="${i}"]`, col = axis === 'col';
  const n = await page.evaluate((axis) => document.querySelectorAll(`#ss-handles-overlay .fg-band[data-axis="${axis}"]`).length, axis);
  await waitStableRect(page, band(from)); const b = await waitStableRect(page, band(Math.min(slot, n - 1)));
  const f = slot >= n ? 0.9 : 0.25, tx = col ? b.left + b.width * f : b.cx, ty = col ? b.cy : b.top + b.height * f;
  /* 수지 판55 T3·T4 — 머리띠 가운데가 덮인 적 있음(무엇인지 = expectHit 글) → 머리띠 «위에서 실제로 맞는 점»(_click-at.js freePointOn · 못 찾으면 가운데 → expectHit 빨강) · 점은 늘 그 머리띠 안 */
  const [ax0, ay0] = await freePointOn(page, band(from)), a = { cx: ax0, cy: ay0 };
  await expectHit(page, { x: a.cx, y: a.cy }, band(from));
  await page.mouse.move(a.cx, a.cy); await page.mouse.down(); await page.mouse.move(a.cx + (col ? 6 : 0), a.cy + (col ? 0 : 6), { steps: 2 });
  await page.mouse.move(tx, ty, { steps: 10 }); await frames2(page); await page.mouse.up(); await frames2(page);
}
const mv = (arr, from, slot) => { const o = arr.slice(), to = slot > from ? slot - 1 : slot; o.splice(to, 0, o.splice(from, 1)[0]); return o; };   // 머리띠 삽입 꼴(frame-grid.js _onBandDown to)
async function typeNum(page, sel, v) {
  const box = page.locator(sel); expect(await box.count(), `[전제] 패널 칸 ${sel}`).toBe(1);
  await box.scrollIntoViewIfNeeded(); await box.click({ clickCount: 3 }); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await frames2(page);
}
/* 캔버스 블럭 진짜 끌기(HTML5 · webflow-drag hold 꼴) */
async function dragTo(page, id, to) {
  const r = await waitStableRect(page, `#${id}`);
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 10, r.cy + 10, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 14 }); await frames2(page); await page.mouse.move(to.x + 1, to.y); await frames2(page);
  expect(await page.evaluate(() => !!document.querySelector('.dragging')), `[전제] ${id} 끌기 시작`).toBe(true);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
}

/* ══ 레이어 ══ */
/* id 까지 조상 프레임 줄을 꺾쇠 진짜 클릭으로 펼침(접혀 있을 때만 · 바깥부터) */
async function openRow(page, id) {
  const chain = await page.evaluate((id) => { const out = []; for (let f = document.getElementById(id); f; f = f.parentElement && f.parentElement.closest('.frame-block')) out.unshift(f.id); return out; }, id);
  for (const fid of chain) {
    const p = await page.evaluate((fid) => { const g = document.getElementById(fid)?._layerGroup; if (!g || !g.isConnected || !g.classList.contains('collapsed')) return null;
      const c = g.querySelector(':scope > .layer-row-header .layer-chevron'); c.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, fid);
    if (!p) continue;
    await clickAt(page, p.x, p.y, { sel: '.layer-chevron' }, { label: `레이어 꺾쇠 ${fid}` }); await frames2(page);
  }
}
/* 그리드 레이어 줄 읽기 — 머리 이름 · 펼침 · 칸 줄(차례·이름·대상) ↔ 캔버스 읽는 순서로 셈한 이름(A•1 = 열 글자 + • + 행 숫자) */
const layerRead = (page, hid) => page.evaluate((hid) => {
  const h = document.getElementById(hid), g = h._layerGroup, head = h._layerItem;
  const nameOf = (n) => (n.matches('.layer-row-group') ? n.querySelector(':scope > .layer-row-header .layer-item-name') : n.querySelector('.layer-item-name'))?.textContent.trim();
  const kids = g && g.isConnected ? [...g.querySelector(':scope > .layer-row-children').children] : [];
  const rows = kids.filter((n) => n._dragTarget && window.isFrameGridCell(n._dragTarget)).map((n) => ({ id: n._dragTarget.id, name: nameOf(n) }));
  const want = [...h.children].filter((k) => window.isFrameGridCell(k)).map((k) => ({ k, b: k.getBoundingClientRect() }))
    .sort((p, q) => (Math.abs(p.b.top - q.b.top) > 1 ? p.b.top - q.b.top : p.b.left - q.b.left))
    .map(({ k }) => ({ id: k.id, name: `${String.fromCharCode(65 + +k.dataset.gc)}•${+k.dataset.gr + 1}` }));
  return { head: head && head.isConnected ? head.querySelector('.layer-item-name')?.textContent.trim() : null, open: !!g && !g.classList.contains('collapsed'), rows, want };
}, hid);
async function layerMatchesCanvas(page, label) {
  const hosts = await page.evaluate(() => [...document.querySelectorAll('#canvas .frame-block[data-layout="grid"]')].map((h) => h.id));
  for (const hid of hosts) {
    await openRow(page, hid);
    const L = await layerRead(page, hid);
    expect({ head: L.head, open: L.open, rows: L.rows }, `${label} 레이어 ${hid} = «Grid» · 칸 줄 = 캔버스 읽는 순서·A•1 이름`).toEqual({ head: 'Grid', open: true, rows: L.want });
  }
  const ord = await page.evaluate(() => [...document.querySelectorAll('#canvas .section-block')].map((sec) => {
    const hs = [...sec.querySelectorAll('.frame-block[data-layout="grid"]')].filter((h) => !h.parentElement.closest('[data-layout="grid"]'));
    const canvas = hs.map((h) => ({ id: h.id, t: h.getBoundingClientRect().top })).sort((a, b) => a.t - b.t).map((x) => x.id);
    const layer = hs.filter((h) => h._layerItem?.isConnected).sort((a, b) => (a._layerItem.compareDocumentPosition(b._layerItem) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)).map((h) => h.id);
    return { canvas, layer };
  }));
  for (const o of ord) expect(o.layer, `${label} 섹션 안 그리드 줄 차례 = 캔버스 위→아래`).toEqual(o.canvas);
}
/* 그 블럭의 레이어 줄 — 있음 · 고름(active) · 패널 보이는 칸 안 · 접힌 그리드/칸 조상 */
const rowState = (page, id) => page.evaluate((id) => {
  const el = document.getElementById(id), it = el && el._layerItem;
  if (!it || !it.isConnected) return { row: false };
  let sc = null; for (let x = it.parentElement; x; x = x.parentElement) { const o = getComputedStyle(x).overflowY; if ((o === 'auto' || o === 'scroll') && x.scrollHeight > x.clientHeight) { sc = x; break; } }
  const r = it.getBoundingClientRect(), b = (sc || document.documentElement).getBoundingClientRect();
  const shut = []; for (let f = el.parentElement && el.parentElement.closest('.frame-block'); f; f = f.parentElement && f.parentElement.closest('.frame-block')) if ((f.dataset.layout === 'grid' || f.dataset.gridCell === 'true') && f._layerGroup?.classList.contains('collapsed')) shut.push(f.id);
  return { row: true, active: it.classList.contains('active'), vis: r.height > 0 && r.top >= b.top && r.bottom <= b.bottom, shut };
}, id);
const OK_ROW = { row: true, active: true, vis: true, shut: [] };
/* 캔버스 고름 = 레이어 줄 고름 — 첫 그리드 첫 칸 진짜 클릭 ×2(그리드 → 한 겹 안) */
async function canvasPickRow(page, label) {
  const t = await page.evaluate(() => { const h = [...document.querySelectorAll('#canvas .frame-block[data-layout="grid"]')].find((x) => !x.parentElement.closest('[data-layout="grid"]'));
    window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    const k = [...h.children].filter((x) => window.isFrameGridCell(x)).sort((a, b) => (+a.dataset.gr - +b.dataset.gr) || (+a.dataset.gc - +b.dataset.gc))[0];
    k.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); return { hid: h.id, kid: k.id }; });
  await settle(page);
  const r = await waitStableRect(page, `#${t.kid}`);
  await clickAt(page, r.cx, r.cy, { sel: `[id="${t.hid}"]` }, { label: `${label} 캔버스 첫 클릭` }); await frames2(page);
  expect(await isSel(page, t.hid), `${label} 캔버스 첫 클릭 = 그리드 고름`).toBe(true);
  await expect.poll(() => rowState(page, t.hid), { message: `${label} 그리드 고름 = 레이어 Grid 줄 고름·보임`, timeout: 3000 }).toEqual(OK_ROW);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  const deep = await page.evaluate(() => { const s = [...document.querySelectorAll('#canvas .selected')].filter((e) => !e.classList.contains('section-block')); return s.find((e) => !e.querySelector('.selected'))?.id || null; });
  expect(!!deep && deep !== t.hid, `${label} 둘째 클릭 = 그리드 안 한 겹(${deep})`).toBe(true);
  await expect.poll(() => rowState(page, deep), { message: `${label} 칸 안 고름(${deep}) = 그 레이어 줄 고름·보임 · 부모 펼침`, timeout: 3000 }).toEqual(OK_ROW);
}
const foldTop = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .frame-block[data-layout="grid"]')].filter((h) => !h.parentElement.closest('[data-layout="grid"]'))
  .map((h) => ({ id: h.id, collapsed: !!h._layerGroup?.classList.contains('collapsed') })));
const openCellsShut = (page, hid) => page.evaluate((hid) => [...document.getElementById(hid).children].filter((k) => window.isFrameGridCell(k) && k._layerGroup && !k._layerGroup.classList.contains('collapsed')).map((k) => k.id), hid);

/* «레이어 확인»(현빈 13154·13156) — 모든 T 끝에 한 벌 */
async function layerCheck(page, label, errs) {
  await structure(page, `${label} 레이어 확인 전`);
  await layerMatchesCanvas(page, `${label} 지금`);
  await canvasPickRow(page, label);
  if (await page.evaluate(() => !!window.getHistoryTip?.().canUndo)) {
    const s1 = await sig(page);
    await undoKey(page); await structure(page, `${label} ⌘Z 뒤`); await layerMatchesCanvas(page, `${label} ⌘Z 뒤`);
    await redoKey(page); expect(await sig(page), `${label} ⇧⌘Z = ⌘Z 앞 꼴`).toEqual(s1); await layerMatchesCanvas(page, `${label} ⇧⌘Z 뒤`);
  }
  const s0 = await sig(page);
  await reopen(page);
  expect(await sig(page), `${label} 저장→다시 열기 = 같은 그리드(열·행·간격·칸·글)`).toEqual(s0);
  const f = await foldTop(page);
  expect(f.filter((x) => !x.collapsed).map((x) => x.id), `${label} 다시 연 뒤 그리드 레이어 줄 처음 접힘`).toEqual([]);
  for (const { id } of f) { await openRow(page, id); expect(await openCellsShut(page, id), `${label} 다시 연 뒤 칸 줄 처음 접힘`).toEqual([]); }
  await layerMatchesCanvas(page, `${label} 다시 연 뒤`);
  await structure(page, `${label} 다시 연 뒤`);
  expect(errs, `${label} pageerror 0`).toEqual([]);
}

/* ═════════════════════════════ T1 ~ T9 ═════════════════════════════ */

test('T1 빠른 연타 — 칸 클릭·더블클릭 10번 · [+] 열·행 10번씩 연타(8 에서 멈춤) · 거터 끌기 중 ⌘Z', async ({ page }) => {
  const errs = await boot(page);
  const hid = await mkGrid(page, { cols: 3, rows: 2, marks: [...'ABCDEF'] }); await done(page); await spyToasts(page);
  /* ① 칸(글 B) 클릭 10번 · 더블클릭 10번 — 사이 기다림 0 · 뒤 Esc 로 빠져나옴 */
  const s0 = await sig(page);
  await page.evaluate(() => document.getElementById('tB').scrollIntoView({ block: 'center', behavior: 'instant' })); await settle(page);
  const b = await waitStableRect(page, '#tB');
  for (let i = 0; i < 10; i++) await page.mouse.click(b.cx, b.cy);
  for (let i = 0; i < 10; i++) await page.mouse.dblclick(b.cx, b.cy);
  for (let i = 0; i < 4; i++) { await page.keyboard.press('Escape'); await frames2(page); }
  expect({ sig: await sig(page), editing: await page.evaluate(() => document.querySelectorAll('#canvas .editing').length) }, 'T1① 클릭·더블클릭 연타 = 문서 바뀜 0 · Esc 뒤 편집 0').toEqual({ sig: s0, editing: 0 });
  await structure(page, 'T1①');
  /* ② [+] 연타 — 열 3→8(넘친 5번 토스트) · 행 2→8(넘친 4번 토스트) · 한 [+] = ⌘Z 한 칸 */
  await pickGrid(page, hid);
  for (let i = 0; i < 10; i++) await plus(page, 'col');
  for (let i = 0; i < 10; i++) await plus(page, 'row');
  await frames2(page);
  const cap = (await toasts(page)).filter((t) => t.includes('8×8')).length;
  expect({ ...(await dims(page, hid)), cap }, 'T1② [+] 연타 = 8×8 에서 멈춤 · 넘친 누름마다 «8×8 까지» 토스트').toEqual({ cols: 8, rows: 8, cells: 64, cap: 9 });
  await structure(page, 'T1②');
  await undoKey(page);
  expect(await dims(page, hid), 'T1② ⌘Z 한 번 = 마지막 [+](행) 하나만 되돌림').toEqual({ cols: 8, rows: 7, cells: 56 });
  await redoKey(page);
  expect(await dims(page, hid), 'T1② ⇧⌘Z = 8×8').toEqual({ cols: 8, rows: 8, cells: 64 });
  /* ③ 거터 끌기 중 ⌘Z — 끌기 끊김 · 누르기 전 꼴 · 이어 끈 것 무변(RF18 꼴) */
  await pickGrid(page, hid);
  const c0 = await sig(page), p = await gutterPt(page, 'col', 0);
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 15, p.y, { steps: 3 }); await page.mouse.move(p.x + 40, p.y, { steps: 6 }); await frames2(page);
  const moving = await sig(page);
  await page.keyboard.press('Meta+z'); await frames2(page);
  const afterUndo = await sig(page);
  await page.mouse.move(p.x + 70, p.y, { steps: 6 }); await frames2(page); await page.mouse.up(); await frames2(page);
  expect({ moved: JSON.stringify(moving) !== JSON.stringify(c0), undo: afterUndo, cont: await sig(page) }, 'T1③ 끄는 중 ⌘Z = 누르기 전 꼴 · 이어 끈 것 무변').toEqual({ moved: true, undo: c0, cont: c0 });
  await structure(page, 'T1③');
  await layerCheck(page, 'T1', errs);
});

test('T2 극단 값 — 열·행 8(상한) · 패널 9 · 간격 0/200/300/−50/−80 · 칸 1개 · 칸 0 시도', async ({ page }) => {
  const errs = await boot(page);
  const hid = await mkGrid(page, { cols: 2, rows: 1, marks: ['A', 'B'] }); await done(page); await spyToasts(page);
  /* ① [+] 로 열 8 · 행 8 · 한 번씩 더 = 토스트 · 그대로 */
  await pickGrid(page, hid);
  for (let i = 0; i < 7; i++) { await plus(page, 'col'); await frames2(page); }
  for (let i = 0; i < 8; i++) { await plus(page, 'row'); await frames2(page); }
  const cap = (await toasts(page)).filter((t) => t.includes('8×8')).length;
  expect({ ...(await dims(page, hid)), cap }, 'T2① 열·행 상한 8 · 넘친 누름 둘 = 토스트').toEqual({ cols: 8, rows: 8, cells: 64, cap: 2 });
  /* ② 패널 열 칸에 9 = 그리드 8 그대로 · 패널 숫자도 8(보이는 값 = 그리드 · 칸 max=8 prop-frame.js:429) */
  await typeNum(page, '#ss-grid-cols', 9);
  expect({ ...(await dims(page, hid)), shown: await page.inputValue('#ss-grid-cols') }, 'T2② 패널 열 9 입력 = 8 그대로 · 패널 숫자 = 8').toEqual({ cols: 8, rows: 8, cells: 64, shown: '8' });
  await structure(page, 'T2②');
  /* ③ 간격 — 패널 숫자 칸 진짜 입력(13160 꼴) · 상한 200(frame-grid.js:22) · 바닥 −50(:21) · 그림 = 저장값(캔버스 px) */
  const gaps = () => page.evaluate((hid) => { const h = document.getElementById(hid), s = h.getBoundingClientRect().width / h.offsetWidth;
    const at = (r, c) => [...h.children].find((k) => window.isFrameGridCell(k) && +k.dataset.gr === r && +k.dataset.gc === c).getBoundingClientRect();
    const A = at(0, 0), B = at(0, 1), C = at(1, 0);
    return { cg: h.dataset.gridColGap, rg: h.dataset.gridRowGap, col: Math.round((B.left - A.right) / s), row: Math.round((C.top - A.bottom) / s) }; }, hid);
  for (const [v, want] of [[0, 0], [200, 200], [300, 200], [-50, -50], [-80, -50]]) {
    await typeNum(page, '#ss-grid-colgap', v);
    const g = await gaps();
    expect({ cg: g.cg, col: g.col, shown: await page.inputValue('#ss-grid-colgap') }, `T2③ 열 간격 ${v} 입력 = ${want}(저장·그림·패널)`).toEqual({ cg: String(want), col: want, shown: String(want) });
  }
  await typeNum(page, '#ss-grid-rowgap', -50);
  expect(await gaps().then((g) => ({ rg: g.rg, row: g.row })), 'T2③ 행 간격 −50 = 저장·그림 −50(13160)').toEqual({ rg: '-50', row: -50 });
  await structure(page, 'T2③');
  /* ④ 칸 1개 그리드 — 패널 열 1 · 행 1 · 손잡이(머리띠)도 1×1 로 */
  await typeNum(page, '#ss-grid-cols', 1); await typeNum(page, '#ss-grid-rows', 1);
  expect(await dims(page, hid), 'T2④ 칸 1개 그리드').toEqual({ cols: 1, rows: 1, cells: 1 });
  await expect.poll(() => page.evaluate(() => ['col', 'row'].map((a) => document.querySelectorAll(`#ss-handles-overlay .fg-band[data-axis="${a}"]`).length)),
    { message: 'T2④ 패널로 1×1 뒤 머리띠 = 열 1 · 행 1(낡은 손잡이 0)', timeout: 3000 }).toEqual([1, 1]);
  /* ⑤ 칸 0 만들기 시도 — 패널 0 · 머리띠 고르고 Delete = 막힘 + 토스트 · 칸 1개 그대로 */
  await typeNum(page, '#ss-grid-cols', 0);
  expect(await dims(page, hid), 'T2⑤ 패널 열 0 = 칸 1개 그대로').toEqual({ cols: 1, rows: 1, cells: 1 });
  await pickGrid(page, hid);
  for (const [ax, msg] of [['col', "Can't delete the last column"], ['row', "Can't delete the last row"]]) {
    const sel = `#ss-handles-overlay .fg-band[data-axis="${ax}"][data-i="0"]`, r = await waitStableRect(page, sel);
    await clickAt(page, r.cx, r.cy, { sel }, { label: `${ax} 머리띠` }); await frames2(page);
    await page.keyboard.press('Delete'); await frames2(page);
    expect({ ...(await dims(page, hid)), toast: (await toasts(page)).includes(msg), host: await page.evaluate((h) => !!document.getElementById(h), hid) }, `T2⑤ ${ax} 머리띠 Delete = 막힘 · 토스트 · 칸 1개`).toEqual({ cols: 1, rows: 1, cells: 1, toast: true, host: true });
    await page.keyboard.press('Escape'); await frames2(page);
  }
  await structure(page, 'T2⑤');
  await layerCheck(page, 'T2', errs);
});

test('T3 순서 마구 — 머리띠로 열/행 순서 ×10 · 레이어 칸 줄 끌기 ×10 · 자리 = 읽는 순서 · 이름 겹침 0', async ({ page }) => {
  const errs = await boot(page);
  const hid = await mkGrid(page, { cols: 3, rows: 2, marks: [...'ABCDEF'] }); await done(page);
  let grid = [['A', 'B', 'C'], ['D', 'E', 'F']];
  expect(await marks(page, hid), '[전제] 처음 A B C / D E F').toBe('ABCDEF');
  /* ① 머리띠 끌기 ×10 — 기대 = 삽입 꼴 셈(mv) · 걸음마다 캔버스 읽는 순서 */
  await pickGrid(page, hid);
  for (const [ax, from, slot] of [['col', 0, 3], ['row', 0, 2], ['col', 2, 0], ['col', 1, 3], ['row', 1, 0], ['col', 0, 2], ['col', 2, 1], ['row', 0, 2], ['col', 1, 0], ['row', 1, 0]]) {
    await bandDrag(page, ax, from, slot);
    grid = ax === 'col' ? grid.map((row) => mv(row, from, slot)) : mv(grid, from, slot);
    expect(await marks(page, hid), `T3① 머리띠 ${ax} ${from} → 자리 ${slot}`).toBe(grid.flat().join(''));
    await structure(page, `T3① ${ax} ${from}→${slot}`);
  }
  /* ② 레이어 칸 줄 끌기 ×10(page.dragAndDrop) — 기대 = 읽는 순서 다시 채움(13141 100: 줄 아래 반 = 뒤 · 위 반 = 앞) */
  let list = grid.flat();
  for (const [i, j, where] of [[0, 3, 'below'], [5, 0, 'above'], [2, 4, 'below'], [1, 5, 'below'], [4, 0, 'above'], [3, 1, 'below'], [0, 2, 'below'], [5, 3, 'above'], [2, 0, 'above'], [1, 4, 'below']]) {
    const ids = (await readOrder(page, hid)).map((x) => x.id);
    await openRow(page, hid);
    const m = await page.evaluate(({ src, dst }) => { document.querySelectorAll('[data-ss-drag]').forEach((e) => e.removeAttribute('data-ss-drag'));
      const a = document.getElementById(src)?._layerItem, b = document.getElementById(dst)?._layerItem;
      if (!a?.isConnected || !b?.isConnected) return { missing: true };
      a.setAttribute('data-ss-drag', 'src'); b.setAttribute('data-ss-drag', 'dst'); b.scrollIntoView({ block: 'center', behavior: 'instant' });
      return { ah: a.getBoundingClientRect().height, bh: b.getBoundingClientRect().height }; }, { src: ids[i], dst: ids[j] });
    expect(m.missing, `[전제] 레이어 칸 줄 ${i} · ${j}`).toBeUndefined();
    await page.dragAndDrop('[data-ss-drag="src"]', '[data-ss-drag="dst"]', { sourcePosition: { x: 40, y: m.ah / 2 }, targetPosition: { x: 40, y: where === 'below' ? m.bh - 2 : 2 } });
    await frames2(page);
    const rest = list.filter((_, k) => k !== i); rest.splice(rest.indexOf(list[j]) + (where === 'below' ? 1 : 0), 0, list[i]); list = rest;
    expect(await marks(page, hid), `T3② 레이어 칸 줄 ${i} → ${j} ${where}`).toBe(list.join(''));
    await structure(page, `T3② ${i}→${j}`);
  }
  await layerCheck(page, 'T3', errs);
});

test('T4 ⌘Z 연타 — 진짜 손 20 걸음 → ⌘Z ×20 → ⇧⌘Z ×20 → 저장·다시 열기', async ({ page }) => {
  const errs = await boot(page);
  const hid = await mkGrid(page, { cols: 2, rows: 2, marks: [...'ABCD'] }); await done(page);
  await pickGrid(page, hid);
  const acts = [
    ...[1, 2, 3].map((n) => [`열 [+] ${n}`, () => plus(page, 'col')]),
    ...[1, 2, 3].map((n) => [`행 [+] ${n}`, () => plus(page, 'row')]),
    ['거터 열0 +40', () => gutterDrag(page, 'col', 0, 40)], ['거터 열0 −30', () => gutterDrag(page, 'col', 0, -30)],
    ['거터 열1 +30', () => gutterDrag(page, 'col', 1, 30)], ['거터 열2 −20', () => gutterDrag(page, 'col', 2, -20)],
    ['머리띠 열 0→2', () => bandDrag(page, 'col', 0, 2)], ['머리띠 열 3→0', () => bandDrag(page, 'col', 3, 0)],
    ['머리띠 열 1→끝', () => bandDrag(page, 'col', 1, 5)], ['머리띠 열 4→1', () => bandDrag(page, 'col', 4, 1)],
    ['머리띠 행 0→2', () => bandDrag(page, 'row', 0, 2)], ['머리띠 행 4→0', () => bandDrag(page, 'row', 4, 0)], ['머리띠 행 2→끝', () => bandDrag(page, 'row', 2, 5)],
    ['거터 행0 +30', () => gutterDrag(page, 'row', 0, 30)], ['거터 행1 +20', () => gutterDrag(page, 'row', 1, 20)], ['거터 행2 +25', () => gutterDrag(page, 'row', 2, 25)],
  ];
  expect(acts.length, '[전제] 20 걸음').toBe(20);
  const snaps = [await sig(page)];
  for (const [name, run] of acts) {
    await run(); await frames2(page);
    const s = await sig(page);
    expect(JSON.stringify(s) !== JSON.stringify(snaps[snaps.length - 1]), `[전제] «${name}» = 꼴 바뀜`).toBe(true);
    snaps.push(s);
  }
  await structure(page, 'T4 20 걸음 뒤');
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); });
  for (let i = acts.length - 1; i >= 0; i--) { await page.keyboard.press('Meta+z'); await frames2(page); expect(await sig(page), `T4 ⌘Z ${acts.length - i}번째 = «${acts[i][0]}» 앞 꼴`).toEqual(snaps[i]); }
  await structure(page, 'T4 ⌘Z ×20 뒤');
  for (let i = 0; i < acts.length; i++) { await page.keyboard.press('Meta+Shift+z'); await frames2(page); expect(await sig(page), `T4 ⇧⌘Z ${i + 1}번째 = «${acts[i][0]}» 뒤 꼴`).toEqual(snaps[i + 1]); }
  await layerCheck(page, 'T4', errs);   // 저장→다시 열기 = ⇧⌘Z ×20 끝 꼴(layerCheck 가 다시 열기 앞뒤 sig 같음을 잼)
  expect(await sig(page), 'T4 저장→다시 열기 = 다 다시 한 끝 꼴').toEqual(snaps[acts.length]);
});

test('T5 큰 판 — 그리드 4개 × 칸마다 그림(16장) · 휠 스크롤 · 고름·[+]·머리띠·거터·⌘Z · 그림 칸 안 그대로', async ({ page }) => {
  const errs = await boot(page);
  const hids = [];
  for (let g = 0; g < 4; g++) hids.push(await mkGrid(page, { cols: 2, rows: 2, marks: [`G${g}`] }));
  const owner = await page.evaluate((hids) => {   // 차림: 칸마다 그림 한 장(120×80 PNG data URL · 앱 클립보드 0)
    const cv = document.createElement('canvas'); cv.width = 120; cv.height = 80; const cx = cv.getContext('2d'); cx.fillStyle = '#4a7'; cx.fillRect(0, 0, 120, 80); const imgSrc = cv.toDataURL('image/png');
    const sec = document.querySelector('#canvas .section-block'), out = {};
    hids.forEach((hid) => [...document.getElementById(hid).children].filter((k) => window.isFrameGridCell(k)).forEach((k) => {
      window.deselectAll(); window.selectSection(sec); window._activeFrame = k; const b = new Set(k.querySelectorAll('.asset-block')); window.addAssetBlock(null, { imgSrc });
      const a = [...k.querySelectorAll('.asset-block')].find((e) => !b.has(e)); if (a) out[a.id] = k.id; }));
    return out;
  }, hids);
  await done(page);
  expect(Object.keys(owner).length, '[전제] 그림 16장 칸마다').toBe(16);
  const imgs = () => page.evaluate((owner) => Object.entries(owner).map(([a, k]) => { const e = document.getElementById(a), c = document.getElementById(k), im = e?.querySelector('img');
    return { a, inCell: e?.closest('[data-grid-cell="true"]')?.id === k, fits: !!e && !!c && e.offsetWidth <= c.clientWidth + 1, loaded: !!im && im.complete && im.naturalWidth > 0 }; })
    .filter((x) => !(x.inCell && x.fits && x.loaded)), owner);
  await expect.poll(imgs, { message: '[전제] 그림 다 읽힘 · 칸 안 · 칸 폭 안', timeout: 5000 }).toEqual([]);
  /* ① 휠 스크롤로 넷째 그리드까지(진짜 휠) */
  const inView = (hid) => page.evaluate((hid) => { const w = document.getElementById('canvas-wrap').getBoundingClientRect(), r = document.getElementById(hid).getBoundingClientRect(); return r.top >= w.top && r.top < w.bottom; }, hid);
  await page.evaluate(() => { document.getElementById('canvas-wrap').scrollTop = 0; }); await settle(page);
  const wrap = await waitStableRect(page, '#canvas-wrap');
  await page.mouse.move(wrap.cx, wrap.cy);
  for (let i = 0; i < 40 && !(await inView(hids[3])); i++) { await page.mouse.wheel(0, 300); await frames2(page); }
  expect(await inView(hids[3]), 'T5① 휠 스크롤로 넷째 그리드가 화면에').toBe(true);
  /* ② 넷째 그리드 — [+] 열 · 머리띠 열 0 → 끝 · 거터 +40(걸음 시간 = DBG 로그만 · 시간 턱 0) */
  const before = await sig(page);
  await pickGrid(page, hids[3]);
  for (const [name, run] of [['[+] 열', () => plus(page, 'col')], ['머리띠 열 0→끝', () => bandDrag(page, 'col', 0, 3)], ['거터 열0 +40', () => gutterDrag(page, 'col', 0, 40)]]) {
    const t0 = Date.now(); await run(); await frames2(page); console.log(`DBG T5 ${name} ${Date.now() - t0}ms`);
  }
  expect((await dims(page, hids[3])).cols, 'T5② 넷째 그리드 열 3').toBe(3);
  await structure(page, 'T5②');
  /* ③ 셋째 그리드 첫 그림 진짜 클릭 고름 = 그 레이어 줄 고름·보임 */
  const aid = await page.evaluate((h) => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; const a = document.getElementById(h).querySelector('.asset-block'); a.scrollIntoView({ block: 'center', behavior: 'instant' }); return a.id; }, hids[2]);
  await settle(page);
  await clickUntil(page, aid);
  await expect.poll(() => rowState(page, aid), { message: 'T5③ 그림 고름 = 레이어 줄 고름·보임 · 부모 펼침', timeout: 3000 }).toEqual(OK_ROW);
  /* ④ ⌘Z ×3 = 넷째 그리드 처음 꼴 · 그림 그대로 */
  for (let i = 0; i < 3; i++) await undoKey(page);
  expect(await sig(page), 'T5④ ⌘Z ×3 = 손대기 전 꼴').toEqual(before);
  await expect.poll(imgs, { message: 'T5④ 그림 16장 = 제 칸 · 칸 폭 안 · 읽힘', timeout: 5000 }).toEqual([]);
  await layerCheck(page, 'T5', errs);
  await expect.poll(imgs, { message: 'T5 다시 연 뒤 그림 16장 = 제 칸 · 칸 폭 안 · 읽힘', timeout: 5000 }).toEqual([]);
});

test('T6 중첩 — 그리드 칸 안 프레임 안 그리드 · 글을 안쪽 그리드 칸으로 끌어 넣고 섹션으로 빼기', async ({ page }) => {
  const errs = await boot(page);
  const g1 = await mkGrid(page, { cols: 2, rows: 1, marks: ['A', 'B'] });
  const f = await page.evaluate((g1) => {   // 차림: 그리드1 칸 A 안 프레임
    const sec = document.querySelector('#canvas .section-block'), k = [...document.getElementById(g1).children].find((x) => window.isFrameGridCell(x) && x.dataset.gc === '0');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = k; const b = new Set(k.querySelectorAll('.frame-block')); window.addFrameBlock();
    return [...k.querySelectorAll('.frame-block')].find((x) => !b.has(x) && !x.dataset.textFrame)?.id || null;
  }, g1);
  expect(f, '[전제] 그리드1 칸 A 안 프레임').toBeTruthy();
  const g2 = await mkGrid(page, { cols: 2, rows: 1, into: f, marks: ['C', 'D'] });
  await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block');   // 차림: 섹션 글 둘(끌 글 tOut · 놓을 자리 tBot)
    for (const [id, t] of [['tOut', '끌 글'], ['tBot', '아래 글']]) { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content: t }); [...sec.querySelectorAll('.text-block')].find((e) => !b.has(e)).id = id; } });
  await done(page);
  const where = () => page.evaluate(() => { const t = document.getElementById('tOut'); return { n: document.querySelectorAll('#tOut').length, cell: t.closest('[data-grid-cell="true"]')?.id || null, inFrame: !!t.closest('.frame-block:not([data-text-frame])') }; });
  const pre = await page.evaluate(({ g1, g2, f }) => ({ g2InF: document.getElementById(g2)?.parentElement?.closest('.frame-block')?.id === f,
    fInCell: document.getElementById(f)?.closest('[data-grid-cell="true"]')?.parentElement?.id === g1, g2W: document.getElementById(g2).offsetWidth > 0 }), { g1, g2, f });
  expect({ ...pre, out: (await where()).inFrame }, '[전제] 그리드1 칸 A ⊃ 프레임 ⊃ 그리드2 · tOut 섹션 흐름').toEqual({ g2InF: true, fInCell: true, g2W: true, out: false });
  await structure(page, 'T6 차림');
  /* ① tOut → 그리드2 둘째 칸(글 D 칸) 진짜 끌기 = 그 칸 안 */
  const dCell = await page.evaluate(() => document.getElementById('tD').closest('[data-grid-cell="true"]').id);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; document.getElementById('tOut').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await settle(page);
  await clickUntil(page, 'tOut');
  const to = await waitStableRect(page, `#${dCell}`);
  await dragTo(page, 'tOut', { x: to.cx, y: to.cy });
  expect(await where(), 'T6① tOut = 그리드2 둘째 칸 안(한 벌)').toEqual({ n: 1, cell: dCell, inFrame: true });
  await structure(page, 'T6①');
  /* ② 안쪽 칸의 tOut → tBot 아래 반(섹션 흐름) 진짜 끌기 = 그리드·프레임 밖 */
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; }); await frames2(page);
  await clickUntil(page, 'tOut');
  const bot = await waitStableRect(page, '#tBot');
  await dragTo(page, 'tOut', { x: bot.cx, y: bot.top + bot.height * 0.75 });
  expect(await where(), 'T6② tOut = 섹션 흐름(그리드·프레임 밖 · 한 벌)').toEqual({ n: 1, cell: null, inFrame: false });
  await structure(page, 'T6②');
  await layerCheck(page, 'T6', errs);
});

test('T7 줌 40%·200% — 칸 고름 · 턱(에셋 손잡이) · 거터 균등 자석 · [+] · ⌘Z ×4 = 처음 꼴', async ({ page }) => {
  const errs = await boot(page);
  const hid = await mkGrid(page, { cols: 2, rows: 1, pad: 16 });
  const ids = await page.evaluate((hid) => {   // 차림 = cell-detent 꼴: 칸 A 에셋 aX(왼 고정) · 칸 B 높은 사각형 · 행 360
    const sec = document.querySelector('#canvas .section-block'), h = document.getElementById(hid), [A, B] = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => +a.dataset.gc - +b.dataset.gc);
    window.deselectAll(); window.selectSection(sec); window._activeFrame = B; const s0 = new Set(h.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); [...h.querySelectorAll('.shape-block')].find((e) => !s0.has(e)).style.height = '360px';
    h.dataset.gridRows = JSON.stringify([{ s: '360px' }]); window.applyFrameGrid(h);
    window.deselectAll(); window.selectSection(sec); window._activeFrame = A; const b0 = new Set(h.querySelectorAll('.asset-block')); window.addAssetBlock(null);
    const a = [...h.querySelectorAll('.asset-block')].find((e) => !b0.has(e)); a.id = 'aX'; a.style.height = '100px'; a.style.marginLeft = ''; a.style.marginRight = ''; a.dataset.align = 'left'; a.style.alignSelf = 'flex-start';
    return { a: A.id };
  }, hid);
  await done(page);
  const geo = () => page.evaluate((a) => { const k = document.getElementById(a), cs = getComputedStyle(k), r = k.getBoundingClientRect(), sc = r.width / k.offsetWidth, e = document.getElementById('aX').getBoundingClientRect();
    return { ir: r.right - parseFloat(cs.paddingRight) * sc, br: e.right }; }, ids.a);
  const tracks = () => page.evaluate((hid) => { const h = document.getElementById(hid), k = h.getBoundingClientRect().width / h.offsetWidth; return getComputedStyle(h).gridTemplateColumns.split(/\s+/).map((v) => parseFloat(v) * k); }, hid);
  for (const z of [40, 200]) {
    await page.evaluate((z) => window.applyZoom(z), z); await waitZoomSettled(page, z);
    /* 차림(이 줌): 에셋 너비 = 칸 안쪽 − 화면 80px(끌 거리가 화면 안) · 칸 A 오른 끝(= 거터)을 캔버스 가운데로 */
    await page.evaluate(({ a, z }) => { const k = document.getElementById(a), cs = getComputedStyle(k);
      document.getElementById('aX').style.width = Math.round(k.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 80 * 100 / z) + 'px';
      window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; k.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      const w = document.getElementById('canvas-wrap'), wr = w.getBoundingClientRect(), kr = k.getBoundingClientRect(); w.scrollLeft += kr.right - (wr.left + w.clientWidth / 2);
      window.pushHistory?.(); }, { a: ids.a, z });   // 차림 끝 = 이력 꼭대기(⌘Z ×4 가 닿을 «처음 꼴»)
    await settle(page);
    const start = await sig(page);
    /* ① 칸 고름 — 칸 A 빈 곳(오른 아래) 진짜 클릭 ×2 = 그리드 → 칸 · 레이어 칸 줄 고름 */
    const k = await waitStableRect(page, `#${ids.a}`), pt = { x: k.left + k.width - Math.min(30, k.width / 5), y: k.top + k.height - Math.min(30, k.height / 5) };
    await clickAt(page, pt.x, pt.y, { sel: `[id="${hid}"]` }, { label: `${z}% 칸 첫 클릭` }); await frames2(page);
    await page.mouse.click(pt.x, pt.y); await frames2(page);   // 둘째 = 고른 그리드 덮개 위(맞힘 확인 안 함)
    expect(await page.evaluate((a) => window._activeFrame?.id === a && document.getElementById(a).classList.contains('selected'), ids.a), `T7① ${z}% 진짜 클릭 ×2 = 칸 A 고름`).toBe(true);
    await expect.poll(() => rowState(page, ids.a), { message: `T7① ${z}% 칸 고름 = 레이어 A•1 줄 고름·보임`, timeout: 3000 }).toEqual(OK_ROW);
    /* ② 턱 — 에셋 se 손잡이를 칸 안쪽 오른 테두리 넘어 화면 4px 까지 = 끄는 동안 오른 변 = 테두리(±1 화면 px · 13135) */
    await clickUntil(page, 'aX', { at: (r) => ({ x: r.left + r.width - Math.min(20, r.width / 4), y: r.cy }) });   // 200% = 에셋 왼쪽은 화면 밖 → 오른 끝 안쪽
    const h = await waitStableRect(page, '#ss-handles-overlay .asset-overlay-handle.se'), g0 = await geo(), dx = g0.ir + 4 - g0.br;
    expect(dx > 40, `[전제] ${z}% 끌 거리 ${dx.toFixed(0)}px`).toBe(true);
    await page.mouse.move(h.cx, h.cy); await page.mouse.down(); await page.mouse.move(h.cx + dx / 2, h.cy, { steps: 6 }); await page.mouse.move(h.cx + dx, h.cy, { steps: 10 }); await frames2(page);
    const held = await geo(); await page.mouse.up(); await frames2(page);
    expect(Math.abs(held.br - held.ir) <= 1, `T7② ${z}% 턱: 끄는 동안 오른 변 ${held.br.toFixed(1)} · 테두리 ${held.ir.toFixed(1)}`).toBe(true);
    /* ③ 거터 균등 자석 — +60 어긋냄 → 50:50 화면 4px 모자람 = 두 열 같음(±0.5 화면 px · 13145) */
    await gutterDrag(page, 'col', 0, 60);
    const t0 = await tracks(), need = (t0[1] - t0[0]) / 2;
    await gutterDrag(page, 'col', 0, need - Math.sign(need) * 4);
    const t1 = await tracks();
    expect(Math.abs(t1[0] - t1[1]) <= 0.5, `T7③ ${z}% 균등 자석 ${t1.map((v) => v.toFixed(1))}`).toBe(true);
    /* ④ [+] 열 */
    await plus(page, 'col'); await frames2(page);
    expect((await dims(page, hid)).cols, `T7④ ${z}% [+] = 열 3`).toBe(3);
    await structure(page, `T7 ${z}%`);
    /* ⑤ ⌘Z ×4(턱 끌기 · 거터 둘 · [+]) = 이 줌 처음 꼴 */
    for (let i = 0; i < 4; i++) await undoKey(page);
    expect(await sig(page), `T7⑤ ${z}% ⌘Z ×4 = 처음 꼴`).toEqual(start);
  }
  await page.evaluate(() => window.applyZoom(100)); await waitZoomSettled(page, 100);
  await layerCheck(page, 'T7', errs);
});

test('T8 섞어 쓰기 — 옛 그리드 → 우클릭 «프레임 그리드로» → [+] · 머리띠 · 거터 · ⌘Z', async ({ page }) => {
  const errs = await boot(page);
  const OPTS = { cols: [{ width: 1, lines: [{ type: 'h2', text: '제목' }] }, { width: 2, lines: [{ type: 'body', text: '본문' }] }], rows: [{ height: 'auto' }, { height: 80 }],
    cells: [[{}, {}], [{ lines: [{ type: 'caption', text: '아래' }] }, { bg: '#123456' }]], gap: 12 };   // gf-convert-menu 차림 그대로
  const bid = await page.evaluate((o) => { window.__admin = { ...(window.__admin || {}), state: () => ({ isAdmin: true }) };
    const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); const { block } = window.addGridBlock(o); return block.id; }, OPTS);
  await done(page);
  await page.evaluate((b) => document.getElementById(b).scrollIntoView({ block: 'center', behavior: 'instant' }), bid); await settle(page);
  /* ① 옛 그리드 진짜 클릭 → 우클릭 → «프레임 그리드로» 진짜 클릭 */
  const r = await waitStableRect(page, `#${bid}`), pt = { x: r.left + 6, y: r.top + 6 };
  await clickAt(page, pt.x, pt.y, { sel: `[id="${bid}"]` }, { label: '옛 그리드 클릭' }); await frames2(page);
  await clickAt(page, pt.x, pt.y, { sel: `[id="${bid}"]` }, { label: '옛 그리드 우클릭', button: 'right' });
  await expect.poll(() => page.evaluate(() => { const e = document.getElementById('bcm-gf-to-frame'); return !!e && getComputedStyle(e).display !== 'none' && document.getElementById('block-context-menu').style.display !== 'none'; }), { message: '[전제] 우클릭 메뉴 «프레임 그리드로» 보임(관리자)' }).toBe(true);
  const mi = await waitStableRect(page, '#bcm-gf-to-frame');
  await clickAt(page, mi.cx, mi.cy, { sel: '[id="bcm-gf-to-frame"]' }, { label: '프레임 그리드로' });
  await expect.poll(() => page.evaluate(() => [document.querySelectorAll('#canvas .grid-block').length, document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length]), { message: 'T8① 옛 그리드 0 · 새 그리드 1' }).toEqual([0, 1]);
  const hid = await page.evaluate(() => document.querySelector('#canvas .frame-block[data-layout="grid"]').id);
  expect({ ...(await dims(page, hid)), text: await page.evaluate((h) => ['제목', '본문', '아래'].every((t) => document.getElementById(h).textContent.includes(t)), hid) }, 'T8① 변환 = 2×2 · 글 그대로').toEqual({ cols: 2, rows: 2, cells: 4, text: true });
  await structure(page, 'T8①');
  /* ② S 몇 걸음 — [+] 열 · 머리띠 열 0 → 끝 · 거터 +40 · ⌘Z 한 번 = 거터 앞 */
  await pickGrid(page, hid);
  await plus(page, 'col'); await frames2(page);
  expect((await dims(page, hid)).cols, 'T8② [+] = 열 3').toBe(3);
  const t0 = await page.evaluate((h) => [...document.getElementById(h).children].filter((k) => window.isFrameGridCell(k) && k.dataset.gr === '0').sort((a, b) => +a.dataset.gc - +b.dataset.gc).map((k) => k.textContent.trim()), hid);
  await bandDrag(page, 'col', 0, 3);
  const t1 = await page.evaluate((h) => [...document.getElementById(h).children].filter((k) => window.isFrameGridCell(k) && k.dataset.gr === '0').sort((a, b) => +a.dataset.gc - +b.dataset.gc).map((k) => k.textContent.trim()), hid);
  expect(t1, 'T8② 머리띠 열 0 → 끝 = 첫 줄 글 차례 따라감').toEqual(mv(t0, 0, 3));
  const beforeGutter = await sig(page);
  await gutterDrag(page, 'col', 0, 40);
  expect(JSON.stringify(await sig(page)) !== JSON.stringify(beforeGutter), 'T8② 거터 끌기 = 열 바뀜').toBe(true);
  await undoKey(page);
  expect(await sig(page), 'T8② ⌘Z 한 번 = 거터 앞 꼴').toEqual(beforeGutter);
  await structure(page, 'T8②');
  await layerCheck(page, 'T8', errs);
});

test('T9 칸 안 긴 글 붙여넣기 — 칸·행 높이 따라 늘어남 · 넘침 표시 0 · 저장·다시 열기 같음', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.querySelector('#canvas .section-block')); window._activeFrame = null; });
  /* ① 툴바 «그리드(새)» 진짜 클릭(fp-new-grid-btn N1 꼴) = 칸마다 안내 글 */
  const nb = await waitStableRect(page, '#fp-newgrid-btn');
  await clickAt(page, nb.cx, nb.cy, { sel: '[id="fp-newgrid-btn"]' }, { label: '그리드(새)' });
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length), { message: '[전제] 새 그리드 1' }).toBe(1);
  const ids = await page.evaluate(() => { const h = document.querySelector('#canvas .frame-block[data-layout="grid"]'), [A, B] = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => +a.dataset.gc - +b.dataset.gc);
    A.querySelector('.text-block').id = 'tLong'; h.scrollIntoView({ block: 'center', behavior: 'instant' }); return { hid: h.id, a: A.id, b: B.id }; });
  await settle(page);
  const geo = () => page.evaluate(({ a, b }) => { const A = document.getElementById(a), B = document.getElementById(b), t = document.getElementById('tLong'), ar = A.getBoundingClientRect(), tr = t.getBoundingClientRect();
    const out = [...A.querySelectorAll('*')].filter((e) => !e.closest('.tb-rotate-zone') && e.getBoundingClientRect().bottom > ar.bottom + 1).slice(0, 4).map((e) => e.tagName + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''));   // 칸 밖으로 나간 것(진단)
    /* 판56 — 칸 밖 26px = DIV.tb-rotate-zone(글 회전 손잡이 · 편집 UI · 저장 안 됨) → clip 은 편집 UI 숨기고 잼(잰 뒤 되돌림)
       shortcut: 편집 UI 목록 = 판에서 본 .tb-rotate-zone 하나, 다른 UI 가 칸 밖에 찍히면 여기 더함 */
    const ui = [...A.querySelectorAll('.tb-rotate-zone')], keep = ui.map((e) => e.style.display); ui.forEach((e) => { e.style.display = 'none'; });
    const clip = A.scrollHeight - A.clientHeight; ui.forEach((e, i) => { e.style.display = keep[i]; });
    return { aH: A.offsetHeight, bH: B.offsetHeight, clip, out, ov: getComputedStyle(A).overflowY, textInside: tr.bottom <= ar.bottom + 1, overflowMark: document.querySelectorAll('.fg-overflow, [data-fg-overflow], .smart-guide.overflow').length,
      text: t.querySelector('[class^="tb-"]').textContent.trim(), ph: t.querySelector('[class^="tb-"]').dataset.isPlaceholder || null }; }, ids);
  const g0 = await geo();
  /* ② 안내 글 진짜 더블클릭 = 편집 → 긴 글 넣기(keyboard.insertText) → Esc */
  const r = await waitStableRect(page, '#tLong');
  await page.mouse.dblclick(r.cx, r.cy);
  await expect.poll(() => page.evaluate(() => document.getElementById('tLong').classList.contains('editing')), { message: '[전제] 더블클릭 = 편집' }).toBe(true);
  const LONG = '긴 글 붙여넣기 시험 — 칸 높이가 글을 따라 늘어나야 합니다. '.repeat(40).trim();
  await page.keyboard.insertText(LONG);
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .editing').length), { message: 'T9② Esc = 편집 끝' }).toBe(0);
  await settle(page);
  const g1 = await geo();
  expect({ text: g1.text, ph: g1.ph, grew: g1.aH > g0.aH, row: Math.abs(g1.aH - g1.bH) <= 1, clip: g1.clip <= 1, textInside: g1.textInside, overflowMark: g1.overflowMark },
    `T9② 긴 글 = 칸이 따라 늘어남(${g0.aH}→${g1.aH}) · 같은 행 칸 같은 높이 · 잘림 0(clip = 칸 scrollHeight−clientHeight ≤ 1 · 잰 값 ${g1.clip}px · overflow ${g1.ov} · 칸 밖 ${g1.out.join(',') || 0}) · 넘침 표시 0`).toEqual({ text: LONG, ph: null, grew: true, row: true, clip: true, textInside: true, overflowMark: 0 });
  await structure(page, 'T9②');
  await layerCheck(page, 'T9', errs);   // ⌘Z/⇧⌘Z · 저장→다시 열기 포함
  /* ③ 다시 연 뒤(layerCheck 안) = 글·높이 같음 */
  const g2 = await geo();
  expect({ text: g2.text, h: Math.abs(g2.aH - g1.aH) <= 1, row: Math.abs(g2.aH - g2.bH) <= 1 }, 'T9③ 다시 연 뒤 글·칸 높이 같음').toEqual({ text: LONG, h: true, row: true });
});
