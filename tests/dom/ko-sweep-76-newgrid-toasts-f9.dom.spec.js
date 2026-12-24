/* ko-sweep-76-newgrid-toasts-f9.dom.spec.js — 시트 0.9.16 76행 NEWGRID-KOREAN-TOASTS-TO-ENGLISH-01 빨 먼저(intel-f9 · 탑 261224 · 현빈 GO 18940 · 바탕 dev 5f22b66d7 · 시험 손)
 *   원문: 새 그리드 알림 중 한글로 남은 6종(안 고름 알림 포함)을 영어로 — UI 영어 원칙 · 키·저장 값 무변
 *   6종 = hub-in/mikasa/RT-rc6-newgrid-261223.md(md5 861b44cb) «① 한글 알림 6 종» K1~K6 그대로
 *   잼 = 그 동작을 그대로 일으켜 #editor-toast 에 뜬 글을 받아 «한글 0» · 동작 결과(칸 수·클립·그리드 수)는 지금과 같아야(무변 대조)
 *   알림 받기 = MutationObserver(#editor-toast 하나 · drag-utils.js showToast) · 진짜 OS 키 0(키 = Playwright 합성 · 복사·붙이기 = ClipboardEvent 합성 · 시스템 클립보드 0)
 *   덧(지디 판 · 탑 261224): K7 열 띠 ⌘C · ⌘X 알림 둘(frame-grid.js:1181 _onBandKey · 6종 밖 같은 꼴) — 키 = 합성 KeyboardEvent(window 캡처 처리기 · 진짜 키 0)
 *   ★낱말은 정하지 않음(영어 문구 = 짓는 손 몫) — «한글 글자 0 · 알림이 떴다» 만 본다
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ko-sweep-76-newgrid-toasts-f9.dom.spec.js */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, clip, pickHost, pickCell, tapBand, grid } = require('./_ng-clip-scene.js');

const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;
/* 알림 받기 — 같은 글이 거듭 떠도 셈(뜰 때마다 textContent 를 비워 둠) */
const listen = (page) => page.evaluate(() => {
  window.__toasts = [];
  const grab = () => { const t = document.getElementById('editor-toast'); if (t && t.textContent) { window.__toasts.push(t.textContent); t.textContent = ''; } };
  new MutationObserver(grab).observe(document.body, { subtree: true, childList: true, characterData: true });
});
const toasts = (page) => page.evaluate(() => window.__toasts.slice());
const deselect = (page) => page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; });
const nGrids = (page) => page.evaluate(() => document.querySelectorAll('.frame-block[data-layout="grid"]').length);
async function seen(page, what) {
  await page.waitForFunction(() => window.__toasts.length > 0, null, { timeout: 4000 }).catch(() => {});
  const t = await toasts(page);
  expect(t.length, `[전제] ${what} 알림이 떴다`).toBeGreaterThan(0);
  expect(t.filter((s) => HANGUL.test(s)), `★${what} 알림 글에 한글`).toEqual([]);
  return t;
}

test('K1 아무것도 안 고르고 툴바 «그리드(새)» = 안 넣음 + 알림 한글 0', async ({ page }) => {
  const s = await scene(page); await listen(page); await deselect(page); await frames2(page);
  const n0 = await nGrids(page);
  await page.evaluate(() => document.getElementById('fp-newgrid-btn').click()); await settle(page);
  await seen(page, 'K1 안 고름');
  expect(await nGrids(page), 'K1 무변 · 그리드 안 넣음').toBe(n0);
  expect(s.errs).toEqual([]);
});
test('K1b 아무것도 안 고르고 D 키 = 안 넣음 + 알림 한글 0', async ({ page }) => {
  const s = await scene(page); await listen(page); await deselect(page); await frames2(page);
  const n0 = await nGrids(page);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('d'); await settle(page);
  await seen(page, 'K1b D 키 안 고름');
  expect(await nGrids(page), 'K1b 무변').toBe(n0);
  expect(s.errs).toEqual([]);
});
test('K2 내용 든 열 지우기(열 띠 + Backspace) = 열 줄어듦 + 알림 한글 0', async ({ page }) => {
  const s = await scene(page); await listen(page);
  await pickHost(page, s); await tapBand(page, 'col', 0);
  await page.keyboard.press('Backspace'); await settle(page);
  await seen(page, 'K2 내용 지움');
  expect((await grid(page, s.host)).cols, 'K2 무변 · 2열 → 1열').toBe(1);
  expect(s.errs).toEqual([]);
});
test('K3 마지막 열·마지막 행 지우기 = 막힘 + 알림 한글 0', async ({ page }) => {
  for (const [axis, dims] of [['col', { cols: 1, rows: 2 }], ['row', { cols: 2, rows: 1 }]]) {
    const s = await scene(page, dims); await listen(page);
    await pickHost(page, s); await tapBand(page, axis, 0);
    await page.keyboard.press('Backspace'); await settle(page);
    await seen(page, `K3 마지막 ${axis === 'col' ? '열' : '행'}`);
    const g = await grid(page, s.host); expect([g.cols, g.rows], `K3 ${axis} 무변`).toEqual([dims.cols, dims.rows]);
    expect(s.errs).toEqual([]);
  }
});
test('K4 8열에서 ＋ 열 = 막힘 + 알림 한글 0', async ({ page }) => {
  const s = await scene(page, { cols: 8, rows: 1 }); await listen(page);
  await pickHost(page, s);
  await page.evaluate(() => document.querySelector('#ss-handles-overlay .fg-add[data-axis="col"]').click()); await settle(page);
  await seen(page, 'K4 8×8 끝');
  expect((await grid(page, s.host)).cols, 'K4 무변 · 8열').toBe(8);
  expect(s.errs).toEqual([]);
});
test('K5 칸 고름 ⌘C · 행 띠 ⌘C = 복사 + 알림 한글 0', async ({ page }) => {
  const s = await scene(page); await listen(page);
  await pickCell(page, s, 0);
  await page.evaluate((id) => document.getElementById(id).classList.add('fg-cell-selected'), s.cells[0]);
  await clip(page, 'copy');
  await deselect(page); await frames2(page);
  await pickHost(page, s); await tapBand(page, 'row', 0); await clip(page, 'copy');
  const t = await seen(page, 'K5 복사');
  expect(t.length, 'K5 행 띠 복사 알림').toBeGreaterThanOrEqual(1);   // ★기대 바뀜(지디 261224 · 탑 GO ④): 칸 ⌘C = 알림 0(바탕 5f22b66d7 도 1 · ad2122e3b 값 보기 ×3 같음) · 알림 글 한글 0 단언 무변
  expect(await grid(page, s.host), 'K5 무변 · 그리드 그대로').toEqual({ cols: 2, rows: 2, text: ['00:칸 A 글', '01:칸 B 글', '10:', '11:'] });
  expect(s.errs).toEqual([]);
});
test('K6 붙일 것 없을 때 붙이기 = 아무 일 없음 + 알림 한글 0', async ({ page }) => {
  const s = await scene(page); await listen(page);
  await page.evaluate((sec) => { window.deselectAll(); window._activeFrame = null; window.selectSection(document.getElementById(sec)); }, s.sec); await frames2(page);
  const n0 = await nGrids(page);
  await page.evaluate(() => window.pasteClipboard ? window.pasteClipboard() : document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: new DataTransfer(), bubbles: true, cancelable: true })));
  await settle(page);
  await seen(page, 'K6 빈 클립');
  expect(await nGrids(page), 'K6 무변').toBe(n0);
  expect(s.errs).toEqual([]);
});
test('K7 [덧] 열 띠 고름 ⌘C · ⌘X = 아직 안 됨(그리드 무변) + 알림 한글 0', async ({ page }) => {
  const s = await scene(page); await listen(page);
  const key = (code) => page.evaluate((code) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: code.slice(3).toLowerCase(), code, metaKey: true, bubbles: true, cancelable: true })), code);
  for (const code of ['KeyC', 'KeyX']) {
    await pickHost(page, s); await tapBand(page, 'col', 0);
    await page.evaluate(() => document.activeElement?.blur?.());
    await key(code); await settle(page);
    await seen(page, `K7 열 띠 ⌘${code.slice(3)}`);
    expect(await grid(page, s.host), `K7 ⌘${code.slice(3)} 무변 · 그리드 그대로`).toEqual({ cols: 2, rows: 2, text: ['00:칸 A 글', '01:칸 B 글', '10:', '11:'] });
    await page.evaluate(() => { window.__toasts.length = 0; }); await deselect(page); await frames2(page);
  }
  expect(s.errs).toEqual([]);
});
