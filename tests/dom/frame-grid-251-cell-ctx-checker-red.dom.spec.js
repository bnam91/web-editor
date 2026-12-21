/* frame-grid-251-cell-ctx-checker-red.dom.spec.js — 시트 0.9.15 251행 T2-15510-23 «[새그리드 블럭] 칸 우클릭 패널에 «체크 배경으로 두기» 항목» 빨 먼저
 *   (intel-탑-b-ngopen · 탑 261216 넘김 · f4 셋째 판 t251-spec-v3-f4.js(허브 hub-0915 · 커밋 0 · 바탕 44d54a2cf ⊂ 25578fbfa) 받아 씀 · 바탕 ng 25578fbfa · 앱 0)
 *   R1 [빨] 칸(r0c1) 고름(진짜 클릭 둘: 첫 = 그리드 · 둘째 = 칸 · f4 탐침 p1) → 진짜 우클릭 → 메뉴(#block-context-menu · 지금 줄 = 한글 «바로 아래에 여백 넣기 (G)» 꼴) 에
 *        보이는 줄 «체크 배경으로 두기»(시트 원문 낱말) → 누름 = 그 칸만 체크 배경(dataset.bgImgEmpty '1' + 클래스 sec-bg-empty = 패널 #ss-bg-img-empty 와 같은 꼴 · 새 키 0) · ⌘Z 한 번 = 꺼짐
 *   R2 [빨 · 탑-b 덧] 칸 둘 범위(⇧클릭) 고른 채 그 안 칸 우클릭 → «체크 배경으로 두기» = 두 칸 다 체크 · ⌘Z 한 번(이력 한 칸)
 *   R3 [빨 · 탑-b 판 «K»] 범위 밖 칸 우클릭 = 그 칸 하나만(Sheets 꼴) — 기능 기대라 지금 메뉴 줄 0 으로 같이 빨(대조 초는 RC)
 *   RC [대조] 같은 칸 고른 뒤 패널 #ss-bg-img-empty 진짜 누름 = 같은 꼴 — 지금 초
 *   메뉴 줄 읽기 = 메뉴 직속 줄 통째(잎 글만 읽으면 단축키 붙은 줄이 빠짐 · f4 둘째 판)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-251-cell-ctx-checker-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id); h.id = 'gH';
    const cells = [...h.children].filter((e) => e.dataset.gridCell === 'true'); cells.forEach((e, i) => { e.dataset.zz = 'c' + i; }); window.deselectAll(); });
  await f2(page);
  expect(await page.evaluate(() => document.querySelectorAll('#gH > [data-grid-cell="true"]').length), '[전제] 2×2 칸 넷').toBe(4);
  return errs;
}
const state = (page) => page.evaluate(() => [...document.querySelectorAll('#gH > [data-grid-cell="true"]')].map((e) => (e.dataset.bgImgEmpty === '1' ? 'K' : '-') + (e.classList.contains('sec-bg-empty') ? 'k' : '-')).join(' '));
const ctx = async (page) => { await page.evaluate(() => document.querySelector('#gH > [data-zz="c1"]').scrollIntoView({ block: 'center', behavior: 'instant' })); await f2(page); await f2(page);
  const pt = () => page.evaluate(() => { const r = document.querySelector('#gH > [data-zz="c1"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });   // 덧(intel 261216): 누를 때마다 다시 잼 — 한 점으로 셋 누르면 1/3 남의 칸(c3) 집음
  let p = await pt(); await page.mouse.click(p[0], p[1]); await f2(page); p = await pt(); await page.mouse.click(p[0], p[1]); await f2(page); p = await pt(); await page.mouse.click(p[0], p[1], { button: 'right' }); await f2(page);   // 셋째 판(탐침 p1): 첫 클릭 = 그리드 · 둘째 클릭 = 그 칸 · 그 뒤 우클릭 = 칸 고른 채 메뉴
  expect(await page.evaluate(() => document.querySelector('#canvas .selected[data-grid-cell="true"]')?.dataset.zz), '[전제] 그리드 고른 뒤 칸 우클릭 = 그 칸 고름(block-drag.js 3832 · 안 고른 프레임 위 우클릭은 바깥 프레임을 집음)').toBe('c1'); };   // 첫 판: locator.click 이 가림(손잡이 층)에 걸려 30초 넘김 → 화면 자리 진짜 우클릭
const WANT = '-- Kk -- --';
test('R1 [빨] #251 새 그리드 칸 우클릭 메뉴 «체크 배경으로 두기» = 그 칸만 체크 · ⌘Z 한 번 = 꺼짐', async ({ page }) => {
  const errs = await scene(page);
  await ctx(page);
  const items = await page.evaluate(() => { const m = document.getElementById('block-context-menu'); return m && m.getClientRects().length ? [...m.children].filter((e) => e.getClientRects().length).map((e) => e.textContent.replace(/\s+/g, ' ').trim()) : null; });   // 둘째 판: 잎 글만 읽어 단축키 붙은 줄이 빠짐 → 메뉴 줄 통째
  expect(items, '[전제] 칸 우클릭 = 블럭 메뉴 열림').not.toBeNull();
  expect(items.some((t) => t.startsWith('Set as checker background')), `#251 R1 칸 우클릭 메뉴에 «체크 배경으로 두기» 없음(보이는 줄 ${JSON.stringify(items)})`).toBe(true);
  await page.locator('#block-context-menu', { hasText: 'Set as checker background' }).getByText('Set as checker background', { exact: true }).click(); await f2(page);
  expect(await state(page), '#251 R1 누른 뒤 = 그 칸(c1)만 체크(K = bgImgEmpty · k = sec-bg-empty)').toBe(WANT);
  await page.keyboard.press('Meta+z'); await f2(page);
  expect(await state(page), '#251 R1 ⌘Z 한 번 = 체크 꺼짐').toBe('-- -- -- --');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('RC [대조] 칸 고른 뒤 패널 체크 배경 단추 = 그 칸만 체크', async ({ page }) => {
  const errs = await scene(page);
  await ctx(page);   // Esc 0 = 고른 칸 안 놓침(메뉴는 패널 누름에 닫힘)
  const vis = () => page.evaluate(() => !!document.getElementById('ss-bg-img-empty')?.getClientRects().length);
  for (const k of ['design', 'component']) { if (await vis()) break; await rpTab(page, k); await f2(page); }
  await page.locator('#panel-right #ss-bg-img-empty').click(); await f2(page);
  expect(await state(page), '[대조] 패널 단추 = 그 칸만 체크').toBe(WANT);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 탑-b 덧 261216(Sheets 꼴) — 칸 둘 범위(⇧클릭) 고른 채 우클릭 · 칸 자리 = data-gr·gc(읽는 차례 r0c0 r0c1 r1c0 r1c1) */
const st2 = (page) => page.evaluate(() => [...document.querySelectorAll('#gH > [data-grid-cell="true"]')].sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((e) => (e.dataset.bgImgEmpty === '1' ? 'K' : '-')).join(''));
const ptRC = (page, r, c) => page.evaluate(({ r, c }) => { const k = document.querySelector(`#gH > [data-grid-cell="true"][data-gr="${r}"][data-gc="${c}"]`); const b = k.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, { r, c });
async function pickRange(page) {
  await page.evaluate(() => document.getElementById('gH').scrollIntoView({ block: 'center' })); await f2(page);
  const a = await ptRC(page, 0, 0), b = await ptRC(page, 0, 1);
  await page.mouse.click(a[0], a[1]); await f2(page); await page.mouse.click(a[0], a[1]); await f2(page);
  await page.keyboard.down('Shift'); await page.mouse.click(b[0], b[1]); await page.keyboard.up('Shift'); await f2(page);
  expect(await page.evaluate(() => [...document.querySelectorAll('#gH > [data-grid-cell="true"]')].filter((e) => e.classList.contains('fg-cell-selected') || e.classList.contains('selected')).map((e) => `${e.dataset.gr}${e.dataset.gc}`).sort()), '[전제] 칸 둘 범위 고름(r0c0·r0c1 · ⇧클릭 · .fg-cell-selected = ng-276 꼴)').toEqual(['00', '01']);
}
async function ctxPick(page, r, c) {
  const p = await ptRC(page, r, c);
  await page.mouse.click(p[0], p[1], { button: 'right' }); await f2(page);
  const items = await page.evaluate(() => { const m = document.getElementById('block-context-menu'); return m && m.getClientRects().length ? [...m.children].filter((e) => e.getClientRects().length).map((e) => e.textContent.replace(/\s+/g, ' ').trim()) : null; });
  expect(items, '[전제] 우클릭 = 블럭 메뉴 열림').not.toBeNull();
  expect(items.some((t) => t.startsWith('Set as checker background')), `#251 메뉴에 «체크 배경으로 두기» 없음(보이는 줄 ${JSON.stringify(items)})`).toBe(true);
  await page.locator('#block-context-menu', { hasText: 'Set as checker background' }).getByText('Set as checker background', { exact: true }).click(); await f2(page);
}
test('R2 [빨] 칸 둘 범위(⇧클릭) 고른 채 그 안 칸 우클릭 «체크 배경으로 두기» = 두 칸 다 체크 · ⌘Z 한 번 = 둘 다 꺼짐(이력 한 칸)', async ({ page }) => {
  const errs = await scene(page);
  await pickRange(page);
  await ctxPick(page, 0, 1);
  expect(await st2(page), 'R2 고른 두 칸 다 체크').toBe('KK--');
  await page.keyboard.press('Meta+z'); await f2(page);
  expect(await st2(page), 'R2 ⌘Z 한 번 = 둘 다 꺼짐').toBe('----');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R3 [빨 · 탑-b 판 K] 칸 둘 범위 고른 채 범위 밖 칸 우클릭 «체크 배경으로 두기» = 그 칸 하나만', async ({ page }) => {
  const errs = await scene(page);
  await pickRange(page);
  await ctxPick(page, 1, 1);
  expect(await st2(page), 'R3 범위 밖 r1c1 만 체크').toBe('---K');
  expect(errs, errs.join(' | ')).toEqual([]);
});
