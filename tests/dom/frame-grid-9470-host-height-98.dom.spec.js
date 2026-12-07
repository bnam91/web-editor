/* frame-grid-9470-host-height-98.dom.spec.js — 지디 98 = (ㄱ) · 현빈 13137 이어 · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭 · ★읽을 때 저장값 바꿔 쓰는 길 = 커밋 뒤 지디 독립 적대 리뷰
 *   그리드 호스트 높이 = 행 track 이 정함(frameGridScaleRows · 손잡이와 같은 길 · 호스트 style.height 안 씀) · 패널 높이 칸도 같은 길
 *   옛 문서(호스트 data-height · style.height 박힘)를 열 때 = 행 track 합계를 그 높이 이상으로 맞춰 넣고 호스트 height 비움 · 보이는 높이 = max(칸 내용 · 옛 data-height)
 *   K1 옛 data-height 210 · track 합 282(141+141 · 행 간격 0) 열기 → 보이는 높이 282 · 칸 넘침 0 · 호스트 style.height 비움 · 다시 저장 → 다시 열기 바이트 같음
 *   K2 옛 data-height 210 · track 합 150(75+75) 열기 → 보이는 높이 210 · 칸 넘침 0 · track 합 ≥ 210
 *   K3 그리드 고르고 패널 높이 칸(#ss-height-num) 진짜 입력 → 행 track 바뀜(호스트 style.height 안 씀) · 진짜 ⌘Z 한 번 = 옛 track
 *   «보이는 높이» = 호스트 내용 상자(offsetHeight − 위·아래 패딩) · 열기 = serializeProject → applyProjectData(진짜 여는 길) · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

/* 옛 문서 차림: rowPx = 행 track px(둘) · dh = 박힌 data-height(+ style.height) → 저장 → 진짜 여는 길로 열기 */
async function oldDoc(page, { rowPx, dh }) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async ({ rowPx, dh }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 0, rowGap: 0, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: rowPx + 'px' }, { s: rowPx + 'px' }]); window.applyFrameGrid(h);
    if (dh != null) { h.dataset.height = String(dh); h.style.height = dh + 'px'; }
    window.deselectAll(); window._activeFrame = null;
    const d = JSON.parse(window.serializeProject()); c.innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, { rowPx, dh });
  await settle(page);
  return { errs, host };
}
const look = (page, host) => page.evaluate((host) => { const h = document.getElementById(host), cs = getComputedStyle(h);
  const vis = h.offsetHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), hb = h.getBoundingClientRect().bottom - parseFloat(cs.paddingBottom) * (h.getBoundingClientRect().height / h.offsetHeight);
  const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
  const over = cells.filter((k) => k.getBoundingClientRect().bottom > hb + 1 || k.scrollHeight > k.clientHeight + 1).length;
  const rows = window.readFrameGrid(h).rows, sum = rows.reduce((a, t) => a + (parseFloat(t) || 0), 0);
  return { vis: Math.round(vis), over, inlineH: h.style.height || '', rows, sum }; }, host);

test('K1 옛 data-height 210 · track 282 열기 = 보이는 282 · 칸 넘침 0 · 호스트 height 비움 · 다시 저장 바이트 같음', async ({ page }) => {
  const s = await oldDoc(page, { rowPx: 141, dh: 210 });
  const l = await look(page, s.host);
  expect({ vis: Math.abs(l.vis - 282) <= 1, over: l.over, inlineH: l.inlineH }, `K1 ${JSON.stringify(l)}`).toEqual({ vis: true, over: 0, inlineH: '' });
  const again = await page.evaluate(async () => { const a = window.serializeProject(); const c = document.getElementById('canvas'); c.innerHTML = ''; await window.applyProjectData(JSON.parse(a)); return a === window.serializeProject(); });
  expect(again, 'K1 다시 저장 → 다시 열기 = 바이트 같음(읽을 때 바꿔 쓰기 한 번뿐)').toBe(true);
  expect(s.errs).toEqual([]);
});
test('K2 옛 data-height 210 · track 150 열기 = 보이는 210 · 칸 넘침 0 · track 합 ≥ 210 · 호스트 height 비움', async ({ page }) => {
  const s = await oldDoc(page, { rowPx: 75, dh: 210 });
  const l = await look(page, s.host);
  expect({ vis: Math.abs(l.vis - 210) <= 1, over: l.over, sum: l.sum >= 209, inlineH: l.inlineH }, `K2 ${JSON.stringify(l)}`).toEqual({ vis: true, over: 0, sum: true, inlineH: '' });
  expect(s.errs).toEqual([]);
});
test('K3 패널 높이 칸 진짜 입력 = 행 track 바뀜 · 호스트 height 안 씀 · 진짜 ⌘Z 한 번 = 옛 track', async ({ page }) => {
  const s = await oldDoc(page, { rowPx: 100, dh: null });
  const l0 = await look(page, s.host);
  const cid = await page.evaluate((host) => document.getElementById(host).children[0].id, s.host);
  const r = await waitStableRect(page, `#${cid}`); await page.mouse.click(r.cx, r.cy); await frames2(page);   // 첫 = 그리드
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  const box = page.locator('#ss-height-num'); expect(await box.count(), '[전제] 패널 높이 칸').toBe(1);
  await box.scrollIntoViewIfNeeded(); await box.click({ clickCount: 3 }); await page.keyboard.type(String(l0.vis + 80)); await page.keyboard.press('Enter'); await frames2(page);
  const l1 = await look(page, s.host);
  expect({ changed: JSON.stringify(l1.rows) !== JSON.stringify(l0.rows), vis: Math.abs(l1.vis - (l0.vis + 80)) <= 1, inlineH: l1.inlineH }, `K3 ${JSON.stringify(l1)}`).toEqual({ changed: true, vis: true, inlineH: '' });
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  expect((await look(page, s.host)).rows, 'K3 ⌘Z 한 번 = 옛 track').toEqual(l0.rows);
  expect(s.errs).toEqual([]);
});
