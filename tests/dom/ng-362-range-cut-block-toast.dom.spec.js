/* ng-362-range-cut-block-toast.dom.spec.js — #362 NEWGRID-RANGE-CUT-BLOCK-TOAST-01(옛 #186-74) «⇧ 여러 칸 범위 ⌘X» = 칸 하나·머리띠와 같은 «막음 + 토스트» 지킴 — ng 005ec0cfd ×1 = 범위도 칸 하나와 같게 막힘(재현 0)
 *   ⚠ 덧 발견: 칸 ⌘X 한 번에 토스트 둘(«칸은 복사할 수 없어요» 다음 «칸은 잘라낼 수 없어요») — 칸 하나·범위 같음(앞 셈 «토스트 1» = 틀린 기대 → «잘라낼 수 없어요» 있음으로)
 *   (intel-탑-b-245 · 탑-b·지디 #186 C 가름 261217 · 바탕 ng 005ec0cfd · 앱 0)
 *   원문 = 아이맥 hub-0915/SPLIT-186-21-261217.md 줄 74 · 칸 하나 ⌘X = editor.js «칸은 잘라낼 수 없어요» 토스트 막음 · 머리띠 ⌘X = frame-grid.js _onBandKey 막음
 *   R1 [지킴] 칸 0 진짜 클릭 고름 → ⇧ 진짜 클릭 칸 3 = 범위(2×2) → ⌘X(합성 keydown) = 칸 넷 무변(글·자식 수) · 그리드 그대로 · «잘라낼 수 없어요»
 *   K1 [대조] 칸 하나 고른 채 ⌘X = 칸 무변 · «잘라낼 수 없어요» — 지금 초
 *   고정 대기 0 */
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
test('R1 [지킴] ⇧ 여러 칸 범위 ⌘X = 칸 무변 · 그리드 그대로 · «잘라낼 수 없어요»(칸 하나·머리띠와 같은 막음)', async ({ page }) => {
  const s = await ngScene(page);
  await pickCell(page, s, 0);
  await pickCell(page, s, 3, true);
  const pickN = await page.evaluate(() => document.querySelectorAll('#canvas .fg-cell-selected').length);
  expect(pickN, '[전제] ⇧ 진짜 클릭 = 범위 칸 넷').toBe(4);
  const c0 = await cellState(page, s);
  await page.evaluate(() => { window.__toasts = []; });
  await key(page, { key: 'x', code: 'KeyX', meta: true }); await f2(page);
  const c1 = await cellState(page, s), host = await page.evaluate((h) => !!document.getElementById(h), s.host), toasts = await page.evaluate(() => window.__toasts);
  expect({ same: JSON.stringify(c1) === JSON.stringify(c0), host, toasts: toasts.some((t) => t.includes('잘라낼 수 없어요')) }, `R1 범위 ⌘X 뒤 칸 ${JSON.stringify(c1)} · 토스트 ${JSON.stringify(toasts)}`).toEqual({ same: true, host: true, toasts: true });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 칸 하나 고른 채 ⌘X = 칸 무변 · «잘라낼 수 없어요»', async ({ page }) => {
  const s = await ngScene(page);
  await pickCell(page, s, 0);
  expect(await page.evaluate((id) => window._activeFrame?.id === id || document.getElementById(id).classList.contains('selected'), s.cells[0]), '[전제] 칸 0 고름').toBe(true);
  const c0 = await cellState(page, s);
  await page.evaluate(() => { window.__toasts = []; });
  await key(page, { key: 'x', code: 'KeyX', meta: true }); await f2(page);
  const c1 = await cellState(page, s), toasts = await page.evaluate(() => window.__toasts);
  expect({ same: JSON.stringify(c1) === JSON.stringify(c0), toasts: toasts.some((t) => t.includes('잘라낼 수 없어요')) }, `K1 칸 하나 ⌘X 토스트 ${JSON.stringify(toasts)}`).toEqual({ same: true, toasts: true });
  expect(s.errs).toEqual([]);
});
