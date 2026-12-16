/* ng-360-cell-i-eyedropper.dom.spec.js — #360 NEWGRID-CELL-I-EYEDROPPER-KEY-01(옛 #186-23 «칸 고른 채 i = 스포이드») 지킴 — ng 005ec0cfd ×1 = R1 초(재현 0 · 이미 됨)(intel-탑-b-245 · 탑-b·지디 #186 C 가름 261217 · 바탕 ng 005ec0cfd · 앱 0)
 *   원문 = 아이맥 hub-0915/SPLIT-186-21-261217.md 줄 23 · 옛 = editor.js i 갈래 gridCell(옛 그리드 칸 li=null ⇒ 그 칸 배경)
 *   R1 [지킴] 새 그리드 칸 고른 채(진짜 클릭 둘) i(합성 keydown · 진짜 키 0) = 스포이드 켜짐(EyeDropper.open · 옛과 같은 표식) · 그 칸 배경 = 고른 색
 *   K1 [대조] 옛 그리드 칸 고른 채 i = 켜짐 · 칸 배경(모델) = 고른 색 — 지금 초
 *   EyeDropper = OS 창이라 대역(eyedropper-grid-cell-bg 꼴) · 고정 대기 0 */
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
test('R1 [지킴] 새 그리드 칸 고른 채 i = 스포이드 켜짐 · 칸 배경 = 고른 색', async ({ page }) => {
  const s = await ngScene(page);
  await pickCell(page, s, 0);
  expect(await page.evaluate((id) => window._activeFrame?.id === id || document.getElementById(id).classList.contains('selected'), s.cells[0]), '[전제] 칸 0 고름(진짜 클릭)').toBe(true);
  const before = (await cellState(page, s))[0].bg;
  await key(page, { key: 'i', code: 'KeyI' });
  await page.waitForFunction(() => !!window.__eyeOpened, null, { timeout: 2000 }).catch(() => {});
  const opened = await page.evaluate(() => window.__eyeOpened || 0);
  await f2(page);
  const after = (await cellState(page, s))[0].bg;
  expect({ opened, bgChanged: after !== before && after !== '' }, `R1 i 뒤 스포이드 ${opened} · 칸 배경 ${before} → ${after}`).toEqual({ opened: 1, bgChanged: true });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 옛 그리드 칸 고른 채 i = 스포이드 켜짐 · 칸 배경(모델) = 고른 색', async ({ page }) => {
  const s = await oldScene(page);
  await key(page, { key: 'i', code: 'KeyI' });
  await expect.poll(() => page.evaluate(() => window.__eyeOpened || 0), { message: 'K1 옛 그리드 i = 스포이드 켜짐' }).toBe(1);
  await expect.poll(() => page.evaluate(() => window.getGridModel(document.querySelector('#secT .grid-block')).cells?.[0]?.[0]?.bg ?? null), { message: 'K1 칸 배경 = 고른 색' }).toBe(PICK);
  expect(s.errs).toEqual([]);
});
