/* ng-361-cell-k-icon-row-red.dom.spec.js — #361 NEWGRID-K-ICON-ROW-KEY-01(옛 #186-44) «K = 아이콘 줄»(옛 그리드 K 가 하는 것 그대로 새 그리드에) 빨(intel-탑-b-245 · 탑-b·지디 #186 C 가름 261217 · 바탕 ng 005ec0cfd · 앱 0)
 *   원문 = 아이맥 hub-0915/SPLIT-186-21-261217.md 줄 44 · 옛 = editor.js KeyK → grdAddIconToSelectedCell(고른 칸에 아이콘 새 줄 = 아이콘 고르기 창 열림)
 *   R1 [빨] 새 그리드 칸 고른 채(진짜 클릭 둘) K(합성 keydown) = 아이콘 고르기 창 열림(openIconifyModal · 옛과 같은 표식) · 키 먹음(defaultPrevented)
 *   K1 [대조] 옛 그리드 칸 고른 채 K = 같은 창 열림 · 키 먹음 — 지금 초
 *   창 = openIconifyModal 대역(grid-nested-line-select 꼴) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { clickAt } = require('./_click-at.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구(13579 ④)

const f2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const key = (page, k) => page.evaluate((k) => { const ev = new KeyboardEvent('keydown', { key: k.key, code: k.code, metaKey: !!k.meta, shiftKey: false, bubbles: true, cancelable: true });
  (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body).dispatchEvent(ev); return ev.defaultPrevented; }, k);   // 합성 keydown(진짜 키 0)
const PICK = '#12ab34';
/* 새 그리드 2×2(칸마다 글 하나) · 반환 = 호스트·칸 id(읽는 차례) */
async function ngScene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await page.addInitScript((pick) => {
    window.EyeDropper = class { open() { window.__eyeOpened = (window.__eyeOpened || 0) + 1; return Promise.resolve({ sRGBHex: pick }); } };
    window.__toasts = []; let real; Object.defineProperty(window, 'showToast', { configurable: true, get() { return real && ((...a) => { window.__toasts.push(String(a[0])); return real(...a); }); }, set(v) { real = v; } });
  }, PICK);
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
    cells.forEach((k, i) => { window.deselectAll(); window._activeFrame = k; window.addTextBlock('body', { content: '칸 글 ' + i }); });
    window.openIconifyModal = (...a) => { window.__iconModal = (window.__iconModal || 0) + 1; };
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, cells: cells.map((k) => k.id) };
  });
  await f2(page);
  return { errs, ...s };
}
/* 칸 고름 = 진짜 클릭 둘(첫 = 그리드 · 둘째 = 칸 · G82 꼴) — 글 아래 빈 자리(칸 아래 끝 쪽)를 누름 */
async function pickCell(page, s, k, shift = false) {
  const id = s.cells[k];
  const r = await waitStableRect(page, `[id="${id}"]`);
  const x = r.left + r.width / 2, y = r.top + r.height - 6;
  if (shift) { await page.keyboard.down('Shift'); await page.mouse.click(x, y); await page.keyboard.up('Shift'); await f2(page); return; }
  await page.mouse.click(x, y); await f2(page);
  if (!(await page.evaluate((id) => window._activeFrame?.id === id || document.getElementById(id).classList.contains('selected'), id))) { await page.mouse.click(x, y); await f2(page); }
}
const cellState = (page, s) => page.evaluate((s) => s.cells.map((id) => { const k = document.getElementById(id); return { bg: k.style.backgroundColor || k.dataset.bg || '', kids: k.children.length, txt: k.innerText.trim() }; }), s);
/* 옛 그리드 칸(0,0) 고름 — eyedropper-grid-cell-bg 차림과 같은 문(Grid 단추 · 진짜 클릭 블럭 · 칸 주소 = grdSetActiveLine+showGridProperties = 캔버스 둘째 클릭과 같은 두 문) */
async function oldScene(page) {
  const s = await ngScene(page);
  await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); sec.id = 'secT'; document.getElementById(document.querySelector('#canvas .frame-block[data-layout="grid"]').id)?.closest('.row')?.remove(); window.rebindAll?.(); });
  const r = await waitStableRect(page, '[id="secT"]');
  await clickAt(page, r.left + r.width * 0.9, r.top + 20, { sel: '[id="secT"]' }, { label: '섹션 고르기' });
  await page.click('#fp-grid-btn');
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#secT .grid-block').length), { message: '[전제] 옛 그리드 하나' }).toBe(1);
  const gb = await waitStableRect(page, '#secT .grid-block');
  await page.evaluate(() => window.deselectAll?.());
  await clickAt(page, gb.left + gb.width / 2, gb.top + gb.height / 2, { sel: '#secT .grid-block' }, { label: '옛 그리드 고르기' });
  await page.evaluate(() => { const b = document.querySelector('#secT .grid-block'); const a = { r: 0, c: 0, li: null }; window.grdSetActiveLine(b, a); window.showGridProperties(b, a); document.activeElement?.blur?.(); });
  return s;
}
test('R1 [빨] 새 그리드 칸 고른 채 K = 아이콘 고르기 창 열림(옛 K 그대로)', async ({ page }) => {
  const s = await ngScene(page);
  await pickCell(page, s, 0);
  expect(await page.evaluate((id) => window._activeFrame?.id === id || document.getElementById(id).classList.contains('selected'), s.cells[0]), '[전제] 칸 0 고름(진짜 클릭)').toBe(true);
  await page.evaluate(() => { window.openIconifyModal = () => { window.__iconModal = (window.__iconModal || 0) + 1; }; });
  const ate = await key(page, { key: 'k', code: 'KeyK' }); await f2(page);
  const n = await page.evaluate(() => window.__iconModal || 0);
  expect({ modal: n, ate }, `R1 K 뒤 아이콘 창 ${n} · 키 먹음 ${ate}`).toEqual({ modal: 1, ate: true });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 옛 그리드 칸 고른 채 K = 아이콘 고르기 창 열림 · 키 먹음', async ({ page }) => {
  const s = await oldScene(page);
  await page.evaluate(() => { window.openIconifyModal = () => { window.__iconModal = (window.__iconModal || 0) + 1; }; });
  const ate = await key(page, { key: 'k', code: 'KeyK' }); await f2(page);
  expect({ modal: await page.evaluate(() => window.__iconModal || 0), ate }, 'K1 옛 그리드 K').toEqual({ modal: 1, ate: true });
  expect(s.errs).toEqual([]);
});
