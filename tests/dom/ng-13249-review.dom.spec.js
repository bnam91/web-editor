/* ng-13249-review.dom.spec.js — 지디 리뷰 13249 b33981937(REVIEW-13249-b33981937.md · 치명 0) merge 전 고침 일곱 = 빨강(대성 261210 · 바탕 b33981937) · 시험 = 샤샤 · 고침 = 네갭
 *   R1 중1 레이어 ⌘ 로 칸 셋 고름(PICK) → 레이어 맨클릭 칸 A 하나 → A 상하 패딩 바꿈 = B·C 무변 · PICK 0(고름 1 이하 = frameGridClearPicks)
 *   R2 중2 Mixed(10·20) 칸에 «첫 칸과 같은 값» 10 넣음 = 둘 다 10
 *   R3 [지킴] 중3 색 섞임(빨·파) 두 칸 → Fill 스와치 팝업 hex 로 고른 색 = 두 칸 다 — b33981937 에서 이미 초록(지혜 00:41) = 이미 안 나는 버그:
 *      팝업은 #panel-right 밖이지만 값은 스와치 안 input[type=color](color-picker.js openPicker _targetInput · _emitToTarget input/change bubbles)로 쏨 → 그 input 은 #panel-right 안 → frame-grid.js _onPanelCapture/_onPanelBubble 가 받아 _bulkApply(리뷰 3 의 «팝업 = bulk 안 탐» 전제가 어긋남)
 *   R4 중4 칸 A 안 글 고른 채 레이어 ⌘ 칸 B = 칸 패널로 안 샘(PICK 0 · 글 고름 그대로 · editor.js:1200 isFlowMultiSelUnit 거름)
 *   R5 경5 ⌥L(블럭 고름) = 고른 것 아래만 접음 · 섹션 제 줄은 안 접힘
 *   R6 경6 비관리자 = ⌥클릭 꺾쇠·⌥L = 옛 동작(맨 클릭과 같음 · ⌥L 무동작) · [지킴] 관리자 = ⌥클릭 아래 전부(새 동작)
 *   R9 경9b 끌던 칸 안 글이 놓기 전 다시 그려짐(노드 바뀜 → dragend 안 옴) = 놓은 뒤 고스트(.fg-ghost-line) 0(drop 에서도 지움) — test.fixme(못 재현):
 *      b33981937 초록(지혜 00:41) · dragend 듣개는 끌던 노드 자신(block-drag.js:703 unitEl.addEventListener) → Chromium 은 떼어진 원 노드에도 dragend 를 쏴 cellMagnet.end()→hideGuides 가 돎 = .dragging 바꿔치기로는 «dragend 안 옴» 장면이 안 만들어짐 · 그 장면 만들 길(진짜 다시 그림 경로) 찾으면 푼다
 *   K1 [지킴] 보통 프레임 둘 레이어 ⌘ 고름 = PICK 0 · 둘 다 고름(⑧ 갈래 안 탐)
 *   길 = 진짜 클릭·⌘클릭·⌥클릭·키·끌기 · 관리자 = _ng-admin(관리자 describe 안에서만 require) · ⛔고정 대기 0 · 공유 하네스 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

/* 새 그리드 칸 n 개 차림(관리자) — pad = 칸마다 상하 패딩 · bg = 칸마다 색 · text = 칸 A 안 글 */
async function gridScene(page, { cols = 2, pad = null, bg = null, text = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async ({ cols, pad, bg, text }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const host = window.addFrameGrid({ cols, rows: 1, colGap: 16, cellPad: 8 }); const h = document.getElementById(host);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => +a.dataset.gc - +b.dataset.gc);
    cells.forEach((k, i) => { if (pad) { k.dataset.padY = String(pad[i]); k.style.paddingTop = k.style.paddingBottom = pad[i] + 'px'; }
      if (bg) { k.dataset.bg = bg[i]; k.style.backgroundColor = bg[i]; } });
    let t = null;
    if (text) { window.deselectAll(); window.selectSection(sec); window._activeFrame = cells[0]; const b = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '칸 글' });
      t = [...c.querySelectorAll('.text-block')].find((e) => !b.has(e)); t.id = 'rvT'; t.style.width = '120px'; }
    h.dataset.gridRows = JSON.stringify([{ s: '200px' }]); window.applyFrameGrid(h);
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel?.(); window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host, cells: cells.map((k) => k.id), sec: sec.id || null, text: t ? t.id : null };
  }, { cols, pad, bg, text });
  await settle(page);
  return { errs, ...s };
}
const ctr = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height - 10 }; }, id);
const act = (page) => page.evaluate(() => window._activeFrame?.id ?? null);
const picks = (page) => page.evaluate(() => document.querySelectorAll('.fg-cell-selected').length);
async function pickCell(page, s, i = 0) {   // 97 꼴: 첫 = 그리드 · 둘째 = 칸
  const p = await ctr(page, s.cells[i]); await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await act(page), '[전제] 첫 클릭 = 그리드').toBe(s.host);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await act(page), '[전제] 둘째 클릭 = 칸').toBe(s.cells[i]);
}
async function pickTwo(page, s) {
  await pickCell(page, s, 0);
  const b = await ctr(page, s.cells[1]); await page.keyboard.down('Shift'); await page.mouse.click(b.x, b.y); await page.keyboard.up('Shift'); await frames2(page);
  expect(await picks(page), '[전제] ⇧ = 칸 둘').toBe(2);
}
/* 레이어 줄(그 블럭 _layerItem 이름) 진짜 클릭 · mod = 'Meta' 등 */
async function rowClick(page, id, mod = null) {
  const p = await page.evaluate((id) => { const h = document.getElementById(id)?._layerItem; if (!h) return null; h.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = (h.querySelector('.layer-item-name') || h).getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }, id);
  expect(p, `[전제] ${id} 레이어 줄 보임`).toBeTruthy();
  if (mod) await page.keyboard.down(mod); await page.mouse.click(p.x, p.y); if (mod) await page.keyboard.up(mod); await frames2(page);
}
async function typeNum(page, sel, v) {
  const l = page.locator('#panel-right ' + sel).first(); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox();
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await page.keyboard.press('Meta+a'); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await frames2(page);
}
const field = (page, sel) => page.evaluate((sel) => { const e = document.querySelector('#panel-right ' + sel); return e ? { value: e.value, ph: e.getAttribute('placeholder') || '' } : null; }, sel);
const padOf = (page, ids) => page.evaluate((ids) => ids.map((id) => document.getElementById(id).dataset.padY ?? null), ids);
/* 레이어 접힘 — 블럭 묶음 줄 · 섹션 줄 */
const folds = (page, ids) => page.evaluate((ids) => Object.fromEntries(ids.map((id) => { const e = document.getElementById(id);
  const g = e?.classList.contains('section-block') ? e._layerSectionEl : [...document.querySelectorAll('#layer-panel-body .layer-row-group')].find((x) => x._dragTarget === e);
  return [id, g ? (g.classList.contains('collapsed') ? 'closed' : 'open') : 'none']; })), ids);
const allFolds = (page) => page.evaluate(() => [...document.querySelectorAll('#layer-panel-body .layer-row-group, #layer-panel-body .layer-section')].map((g) => g.classList.contains('collapsed') ? 1 : 0).join(''));
async function chevron(page, id, alt) {
  const p = await page.evaluate((id) => { const e = document.getElementById(id); const g = [...document.querySelectorAll('#layer-panel-body .layer-row-group')].find((x) => x._dragTarget === e);
    const ch = g?.querySelector(':scope > .layer-row-header .layer-chevron, :scope > * .layer-chevron'); if (!ch) return null; ch.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = ch.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }, id);
  expect(p, `[전제] ${id} 꺾쇠 보임`).toBeTruthy();
  if (alt) await page.keyboard.down('Alt'); await page.mouse.click(p.x, p.y); if (alt) await page.keyboard.up('Alt'); await frames2(page);
}

test.describe('관리자', () => {
  require('./_ng-admin.js');

  test('R1 중1 레이어 ⌘ 칸 셋 → 맨클릭 칸 A 하나 → A 패딩 바꿈 = B·C 무변 · PICK 0', async ({ page }) => {
    const s = await gridScene(page, { cols: 3 });
    await pickCell(page, s, 0);
    await rowClick(page, s.cells[1], 'Meta'); await rowClick(page, s.cells[2], 'Meta');
    expect(await picks(page), '[전제] 레이어 ⌘ = 칸 셋 PICK(⑧ frameGridPickCells)').toBe(3);
    await rowClick(page, s.cells[0]);
    expect(await page.evaluate(() => document.querySelectorAll('#canvas .frame-block.selected[data-grid-cell="true"]').length), '[전제] 레이어 맨클릭 = 칸 하나 고름').toBe(1);
    expect(await act(page), '[전제] 그 칸 = A').toBe(s.cells[0]);
    const before = await padOf(page, s.cells.slice(1));
    await typeNum(page, '#ss-pady-num', 40);
    const a = (await padOf(page, [s.cells[0]]))[0];
    expect(a, '[전제] A 패딩 = 40').toBe('40');
    expect({ others: await padOf(page, s.cells.slice(1)), picks: await picks(page) }, 'R1 B·C 무변 · PICK 0').toEqual({ others: before, picks: 0 });
    expect(s.errs).toEqual([]);
  });

  test('R2 중2 Mixed(10·20) 칸에 첫 칸과 같은 값 10 = 둘 다 10', async ({ page }) => {
    const s = await gridScene(page, { pad: [10, 20] });
    await pickTwo(page, s);
    expect(await field(page, '#ss-pady-num'), '[전제] 상하 패딩 칸 Mixed').toEqual({ value: '', ph: 'Mixed' });
    await typeNum(page, '#ss-pady-num', 10);
    expect(await padOf(page, s.cells), 'R2 둘 다 10').toEqual(['10', '10']);
    expect(s.errs).toEqual([]);
  });

  test('R3 [지킴] 중3 색 섞임 두 칸 → Fill 스와치 팝업 hex 로 고른 색 = 두 칸 다', async ({ page }) => {
    const s = await gridScene(page, { pad: [16, 16], bg: ['#ff0000', '#0000ff'] });
    await pickTwo(page, s);
    expect(await field(page, '#ss-bg-hex'), '[전제] 색 칸 Mixed').toEqual({ value: '', ph: 'Mixed' });
    const sw = page.locator('#panel-right .prop-color-field:has(#ss-bg-hex) .prop-color-swatch').first(); await sw.scrollIntoViewIfNeeded(); const b = await sw.boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page);
    const hx = page.locator('.goya-cp-popover .goya-cp-hex[data-el="hex"]').first();
    expect(await hx.isVisible(), '[전제] 색 고르개 팝업 열림').toBe(true);
    expect(await page.evaluate(() => !!document.querySelector('.goya-cp-popover')?.closest('#panel-right')), '[전제] 팝업 = #panel-right 밖').toBe(false);
    const h = await hx.boundingBox(); await page.mouse.click(h.x + h.width / 2, h.y + h.height / 2); await page.keyboard.press('Meta+a'); await page.keyboard.type('00FF00'); await page.keyboard.press('Enter'); await frames2(page);
    const bgs = await page.evaluate((ids) => ids.map((id) => getComputedStyle(document.getElementById(id)).backgroundColor), s.cells);
    expect(bgs[0], '[전제] 처음 칸 = 고른 색').toBe('rgb(0, 255, 0)');
    expect(bgs, 'R3 두 칸 다 고른 색').toEqual(['rgb(0, 255, 0)', 'rgb(0, 255, 0)']);
    expect(s.errs).toEqual([]);
  });

  test('R4 중4 칸 A 안 글 고른 채 레이어 ⌘ 칸 B = 칸 패널로 안 샘(PICK 0 · 글 고름 그대로)', async ({ page }) => {
    const s = await gridScene(page, { text: true });
    const r = await waitStableRect(page, '#' + s.text);
    for (let i = 0; i < 3 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.text)); i++) { await page.mouse.click(r.cx, r.cy); await frames2(page); }
    expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.text), '[전제] 칸 A 안 글 고름(진짜 클릭)').toBe(true);
    await rowClick(page, s.cells[1], 'Meta');
    expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.cells[1]), '[전제] 레이어 ⌘ = 칸 B 더함').toBe(true);
    const got = await page.evaluate((t) => ({ picks: document.querySelectorAll('.fg-cell-selected').length, text: document.getElementById(t).classList.contains('selected') }), s.text);
    expect(got, 'R4 PICK 0 · 글 고름 그대로(블럭 다중 패널)').toEqual({ picks: 0, text: true });
    expect(s.errs).toEqual([]);
  });

  test('R5 경5 ⌥L(그리드 고름) = 고른 것 아래만 접음 · 섹션 제 줄 안 접힘', async ({ page }) => {
    const s = await gridScene(page, { text: true });
    const sec = await page.evaluate(() => { const e = document.querySelector('#canvas .section-block'); e.id = e.id || 'rvSec'; return e.id; });
    const p = await ctr(page, s.cells[1]); await page.mouse.click(p.x, p.y); await frames2(page);
    expect(await act(page), '[전제] 진짜 클릭 = 그리드 고름').toBe(s.host);
    expect((await folds(page, [sec]))[sec], '[전제] 섹션 줄 펼침').toBe('open');
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Alt+KeyL'); await frames2(page);
    expect(await folds(page, [sec, s.host]), 'R5 섹션 줄 펼친 채 · 그리드 줄 접힘').toEqual({ [sec]: 'open', [s.host]: 'closed' });
    expect(s.errs).toEqual([]);
  });

  test.fixme('R9 경9b(못 재현 · 머리 주석) 끌던 칸 안 글이 놓기 전 다시 그려짐 = 놓은 뒤 고스트 0', async ({ page }) => {
    const s = await gridScene(page, { text: true });
    const r = await waitStableRect(page, '#' + s.text);
    for (let i = 0; i < 3 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.text)); i++) { await page.mouse.click(r.cx, r.cy); await frames2(page); }
    expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.text), '[전제] 칸 안 글 고름').toBe(true);
    const k = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().toJSON(), s.cells[0]);
    await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 6, r.cy + 6, { steps: 3 });
    await page.mouse.move(k.left + k.width / 3, k.top + 30, { steps: 12 }); await frames2(page);
    expect(await page.evaluate(() => document.querySelectorAll('.fg-ghost-line').length), '[전제] 끄는 중 고스트 보임').toBeGreaterThan(0);
    /* 놓기 전 다시 그림 = 끌던 단위(.dragging)를 같은 꼴 새 노드로 바꿈(옛 노드 dragend 안 옴 — 리뷰 9b 의 구멍) */
    await page.evaluate(() => { const u = document.querySelector('.dragging'); const n = u.cloneNode(true); n.classList.remove('dragging'); u.replaceWith(n); });
    await page.mouse.move(k.left + k.width / 3, k.top + 34, { steps: 2 }); await page.mouse.up(); await frames2(page);
    expect(await page.evaluate(() => document.querySelectorAll('.fg-ghost-line').length), 'R9 놓은 뒤 고스트 0').toBe(0);
    expect(s.errs).toEqual([]);
  });

  test('R6b [지킴] 관리자 = ⌥클릭 꺾쇠 아래 전부 접힘(새 동작)', async ({ page }) => {
    const s = await nestScene(page);
    await openAll(page, s);
    await chevron(page, s.f, true);
    expect(await folds(page, [s.f, s.f2]), 'R6b 관리자 ⌥ = 아래 전부').toEqual({ [s.f]: 'closed', [s.f2]: 'closed' });
    expect(s.errs).toEqual([]);
  });

  test('K1 [지킴] 보통 프레임 둘 레이어 ⌘ 고름 = PICK 0 · 둘 다 고름', async ({ page }) => {
    const s = await nestScene(page);
    await rowClick(page, s.f); await rowClick(page, s.g, 'Meta');
    expect(await page.evaluate((ids) => ({ picks: document.querySelectorAll('.fg-cell-selected').length, sel: ids.map((id) => document.getElementById(id).classList.contains('selected')) }), [s.f, s.g]),
      'K1 PICK 0 · 둘 다 고름').toEqual({ picks: 0, sel: [true, true] });
    expect(s.errs).toEqual([]);
  });
});

/* 보통 프레임 F(안에 F2 · F2 안에 글) + 보통 프레임 G — 관리자 아니어도 만들 수 있는 것만 */
async function nestScene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const fresh = async (fn, sel, into = null) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = into; const b = new Set(c.querySelectorAll(sel)); await fn(); return [...c.querySelectorAll(sel)].find((e) => !b.has(e)); };
    const f = await fresh(() => window.addFrameBlock(), '.frame-block'); f.id = f.id || 'rvF';
    const f2 = await fresh(() => window.addFrameBlock(), '.frame-block', f); f2.id = f2.id || 'rvF2';
    await fresh(() => window.addTextBlock('body', { content: '안 글' }), '.text-block', f2);
    const g = await fresh(() => window.addFrameBlock(), '.frame-block'); g.id = g.id || 'rvG';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel?.();
    f.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { f: f.id, f2: f2.id, g: g.id, nested: f2.parentElement?.closest('.frame-block') === f };
  });
  await settle(page);
  expect(s.nested, '[전제] F2 가 F 안').toBe(true);
  return { errs, ...s };
}
async function openAll(page, s) {
  for (const id of [s.f, s.f2]) if ((await folds(page, [id]))[id] === 'closed') await chevron(page, id, false);
  expect(await folds(page, [s.f, s.f2]), '[전제] F·F2 줄 펼침(맨 클릭)').toEqual({ [s.f]: 'open', [s.f2]: 'open' });
}

test.describe('비관리자', () => {
  test('R6 경6 비관리자 ⌥클릭 꺾쇠 = 맨 클릭과 같음(그 줄만) · ⌥L = 무동작', async ({ page }) => {
    const s = await nestScene(page);
    expect(await page.evaluate(() => window.frameGridCreateOk?.() ?? null), '[전제] 비관리자 판(새 그리드 입구 닫힘)').toBe(false);
    await openAll(page, s);
    await chevron(page, s.f, true);
    const alt = await folds(page, [s.f, s.f2]);
    await chevron(page, s.f, false);   // 다시 펼침(맨 클릭)
    await openAll(page, s);
    const p = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + 6, y: r.top + 6 }; }, s.f);
    await page.mouse.click(p.x, p.y); await frames2(page);
    expect(await page.evaluate(() => document.querySelectorAll('#canvas .selected:not(.section-block)').length > 0), '[전제] 캔버스 블럭 고름').toBe(true);
    const f0 = await allFolds(page);
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Alt+KeyL'); await frames2(page);
    expect({ alt, altL: await allFolds(page) === f0 }, 'R6 비관리자 ⌥클릭 = F 줄만 · ⌥L = 접힘 무변').toEqual({ alt: { [s.f]: 'closed', [s.f2]: 'open' }, altL: true });
    expect(s.errs).toEqual([]);
  });
});
