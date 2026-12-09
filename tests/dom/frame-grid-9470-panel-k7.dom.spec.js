/* frame-grid-9470-panel-k7.dom.spec.js — 현빈 12818 · 네갭 조각(261207) · 샤샤 씀 — K1 은 늘리기만 · 이건 «피커로 줄이기 + 내용 든 칸»
 *   K7 [지킴] 3×1(colGap 16 · 칸 1·3 에 글 하나) 그리드 고름 → 피커 .grid-picker-cell[data-r="1"][data-c="2"] 누름
 *      = 2열 1행 · 칸 1·3 과 그 글 빠짐 · 토스트 «칸 1개의 내용이 지워졌어요» · ⌘Z 한 번 = 3열 + 그 글(id 같음) 칸 1·3 에 돌아옴
 *      길 = prop-frame.js:899-906 _resize → frameGridResize lost(frame-grid.js:297) · 코드상 이미 있어 초록 짐작 — 빨강이면 그게 결함
 * ⛔고정 대기 0(토스트는 누르기 전에 건 덮개로 받음). 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-panel-k7.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

test('K7 [지킴] 피커로 줄이기 3×1 → 2×1 · 내용 든 칸 1·3 빠짐 · 토스트 칸 1개 · ⌘Z 한 번 = 3열 + 그 글 그대로', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    window.deselectAll(); window._activeFrame = cells[2]; window.addTextBlock('body', { content: '셋째 칸 글' });
    [...cells[2].querySelectorAll('.text-block')].pop().id = 'tC';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    return id;
  });
  await settle(page);
  const read = () => page.evaluate((host) => { const h = document.getElementById(host); const g = window.readFrameGrid(h); const t = document.getElementById('tC');
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    return { cols: g.cols.length, rows: g.rows.length, kids: cells.map((k) => k.children.length), tIn: t ? cells.indexOf(t.closest('[data-grid-cell]')) : -2 }; }, host);
  const before = await read();
  expect(before, '[전제] 3×1 · 칸 1·3 만 글 하나(그 글 = 칸 3)').toEqual({ cols: 3, rows: 1, kids: [0, 0, 1], tIn: 2 });

  await page.evaluate((host) => { const h = document.getElementById(host); h.scrollIntoView({ block: 'center' });
    window.deselectAll(); h.closest('.section-block')?.classList.add('selected'); h.classList.add('selected'); window._activeFrame = h; window.showFrameProperties(h); window.showFrameHandles(h);
    window.__toasts = []; const o = window.showToast; window.showToast = (m, ...a) => { window.__toasts.push(String(m)); return o?.(m, ...a); }; }, host);   // 덮개 = 누르기 전
  await page.evaluate(() => { const t = document.querySelector('.grid-picker'); const b = t?.closest('[id$="-size-body"], details, .prop-section'); if (b && b.style.display === 'none') b.style.display = 'block'; });
  const cell = page.locator('.grid-picker .grid-picker-cell[data-r="1"][data-c="2"]');
  expect(await cell.count(), '[전제] 피커 칸 1×2').toBe(1);
  await cell.scrollIntoViewIfNeeded(); await cell.click(); await frames2(page);

  const after = await read();
  expect({ cols: after.cols, rows: after.rows, kids: after.kids.length }, 'K7 2열 1행 · 칸 둘').toEqual({ cols: 2, rows: 1, kids: 2 });
  expect(after.tIn, 'K7 칸 1·3 의 글 빠짐').toBe(-2);
  const toasts = await page.evaluate(() => window.__toasts);
  expect(toasts.filter((m) => m.startsWith('칸 1개의 내용이 지워졌어요')).length, `K7 토스트 «칸 1개의 내용이 지워졌어요» 한 번 · 받은 것 ${JSON.stringify(toasts)}`).toBe(1);

  await page.evaluate(() => window.undo()); await frames2(page);
  const back = await read();
  expect(back, 'K7 ⌘Z 한 번 = 3×1 · 그 글(tC) 칸 3 에').toEqual({ cols: 3, rows: 1, kids: [0, 0, 1], tIn: 2 });
  expect(errs).toEqual([]);
});

/* K7b — 네갭 실앱 실측(격리 · 진짜 마우스): 피커 2×1 뒤 진짜 Meta+z 한 번 = 2열 그대로(3열·글 안 돌아옴) · 바탕 ⌘Z(섹션 더하기)는 됨
 *   K7 이 초록인 까닭 = 그리드 고름 evaluate(selected + showFrameProperties) · 되돌림 window.undo() 직접 → 진짜 길(page.mouse 고름 · page.keyboard Meta+z)로 다시
 *   고름 = 칸 안 글 진짜 클릭 한 번(9470 ① 첫 = 그리드 · frame-grid-9470-keep pickInner 꼴) · 피커 = 진짜 클릭 · ⛔window.undo 0 · 고정 대기 0 */
test('K7b 진짜 클릭 고름 → 피커 2×1 진짜 클릭 → 진짜 키 Meta+z 한 번 = 3열 + 그 글 칸 3', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    window.deselectAll(); window._activeFrame = cells[2]; window.addTextBlock('body', { content: '셋째 칸 글' });
    [...cells[2].querySelectorAll('.text-block')].pop().id = 'tC';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  });
  await settle(page);
  const read = () => page.evaluate((host) => { const h = document.getElementById(host); const g = window.readFrameGrid(h); const t = document.getElementById('tC');
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    return { cols: g.cols.length, rows: g.rows.length, kids: cells.map((k) => k.children.length), tIn: t ? cells.indexOf(t.closest('[data-grid-cell]')) : -2 }; }, host);
  expect(await read(), '[전제] 3×1 · 글 = 칸 3').toEqual({ cols: 3, rows: 1, kids: [0, 0, 1], tIn: 2 });

  const r = await waitStableRect(page, '#tC');
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 9470 ① 첫 클릭 = 그리드
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  await page.evaluate(() => { window.__toasts = []; const o = window.showToast; window.showToast = (m, ...a) => { window.__toasts.push(String(m)); return o?.(m, ...a); }; });   // 덮개 = 누르기 전
  const cell = page.locator('.grid-picker .grid-picker-cell[data-r="1"][data-c="2"]');
  expect(await cell.count(), '[전제] 피커 칸 1×2(그리드 고름으로 뜬 패널)').toBe(1);
  await cell.scrollIntoViewIfNeeded(); const cb = await cell.boundingBox();
  expect(cb && cb.width > 0 && cb.height > 0, '[전제] 피커 칸 보임(접힌 절 펴기 손 0 — 안 보이면 이 줄에서 멈춤)').toBe(true);
  await page.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2); await frames2(page);
  const after = await read();
  expect({ cols: after.cols, rows: after.rows, tIn: after.tIn }, '[전제] 2열 1행 · 글 빠짐').toEqual({ cols: 2, rows: 1, tIn: -2 });
  expect((await page.evaluate(() => window.__toasts)).filter((m) => m.startsWith('칸 1개의 내용이 지워졌어요')).length, '[전제] 토스트 한 번').toBe(1);

  await page.keyboard.press('Meta+z');
  await expect.poll(read, 'K7b 진짜 Meta+z 한 번 = 3×1 · 그 글(tC) 칸 3').toEqual({ cols: 3, rows: 1, kids: [0, 0, 1], tIn: 2 });
  expect(errs).toEqual([]);
});
