/* frame-grid-251b-range-inner-ctx-red.dom.spec.js — #251 곁 재현 빨(지디 맡김 · intel-탑-b-ngopen · 탑-b 261217 · 바탕 ng 70d6b5ca7(#251 든 머리) · nm = 제 일터 복제 · 앱 0)
 *   잣대(지디): 칸 범위(⇧ 둘 이상)가 화면에 보이는 채면 우클릭 메뉴 줄 «전부»의 대상 = 보이는 범위(칸 속 블럭을 우클릭해도)
 *   지금: block-factory.js 메뉴 열기 — 대상 칸 = 우클릭한 «그것»이 칸일 때만(_targetFgCells · 속 글이면 null → 줄 숨김) · 블럭 메뉴 «복사» 줄 = 없음(index.html #block-context-menu)
 *   장면 = 2×2 새 그리드(행 120 · 칸마다 글 하나 · 글은 칸 위쪽 · 아래 빈 자리) · 범위 = 진짜 클릭(r0c0 빈 자리 둘: 그리드 → 칸) + ⇧클릭 r0c1 빈 자리
 *   R1 범위(r0c0·r0c1) 보이는 채 r0c1 «속 글» 우클릭 → «체크 배경으로 두기» 누름 = 바뀐 칸 = 범위 둘 다(KK--) · 범위 밖·글 하나만 아님
 *   R2 같은 장면 메뉴 «복사» 누름 = 클립 = 범위(frameGridClipInfo h1·w2 · 최신)
 *   R3(지디 261217 · intel-탑-b-245 덧) 같은 장면 메뉴 = 블럭 줄(템플릿 저장·여백 넣기·감싸기·스타일 복사·붙여넣기·스크래치) 0 · 칸 줄(«칸 복사») 보임 = 한 메뉴 한 대상
 *   R2 낱말 = «칸 복사»(지디 261217 · #278 머리띠 «복사» 와 가름)
 *   K1 [대조] 범위 없이 칸 r1c1 고르고 그 칸(빈 자리) 우클릭 → «체크 배경으로 두기» = 그 칸만(---K · #251 그대로)
 *   메뉴 누름 = 진짜 클릭 · 클립 = 앱 함수(진짜 ⌘C 0) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    if (window.electronAPI) window.electronAPI.clipboardWriteText = async () => null;   // OS 클립 손 0
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id); h.id = 'gH';
    h.dataset.gridRows = JSON.stringify([{ s: '120px' }, { s: '120px' }]); window.applyFrameGrid(h);
    const cells = [...h.children].filter((e) => e.dataset.gridCell === 'true').sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
    cells.forEach((k, i) => { window.deselectAll(); window._activeFrame = k; window.addTextBlock('body', { content: '글 ' + i }); const t = [...k.querySelectorAll('.text-block')].pop(); t.id = `t${k.dataset.gr}${k.dataset.gc}`; });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  await f2(page); await f2(page);
  expect(await page.evaluate(() => document.querySelectorAll('#gH > [data-grid-cell="true"] .text-block').length), '[전제] 칸 넷 · 글 넷').toBe(4);
  return errs;
}
const st2 = (page) => page.evaluate(() => [...document.querySelectorAll('#gH > [data-grid-cell="true"]')].sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((e) => (e.dataset.bgImgEmpty === '1' ? 'K' : '-')).join(''));
/* 칸 빈 자리(아래쪽) · 글 가운데 — 누를 때마다 다시 잼 */
const ptCell = (page, r, c) => page.evaluate(({ r, c }) => { const b = document.querySelector(`#gH > [data-grid-cell="true"][data-gr="${r}"][data-gc="${c}"]`).getBoundingClientRect(); return [b.left + b.width / 2, b.bottom - 12]; }, { r, c });
const ptText = (page, r, c) => page.evaluate(({ r, c }) => { const b = document.getElementById(`t${r}${c}`).getBoundingClientRect(); return [b.left + Math.min(20, b.width / 2), b.top + b.height / 2]; }, { r, c });
const rangeNow = (page) => page.evaluate(() => [...document.querySelectorAll('#gH > [data-grid-cell="true"]')].filter((e) => e.classList.contains('fg-cell-selected') || e.classList.contains('selected')).map((e) => `${e.dataset.gr}${e.dataset.gc}`).sort());
async function pickRange(page) {
  let a = await ptCell(page, 0, 0); await page.mouse.click(a[0], a[1]); await f2(page);
  a = await ptCell(page, 0, 0); await page.mouse.click(a[0], a[1]); await f2(page);
  const b = await ptCell(page, 0, 1);
  await page.keyboard.down('Shift'); await page.mouse.click(b[0], b[1]); await page.keyboard.up('Shift'); await f2(page);
  expect(await rangeNow(page), '[전제] 칸 둘 범위(r0c0·r0c1) 보임').toEqual(['00', '01']);
}
async function menuAt(page, p) {
  await page.mouse.click(p[0], p[1], { button: 'right' }); await f2(page);
  return page.evaluate(() => { const m = document.getElementById('block-context-menu'); return m && m.getClientRects().length ? [...m.children].filter((e) => e.getClientRects().length).map((e) => e.textContent.replace(/\s+/g, ' ').trim()) : null; });
}
const clickItem = async (page, label) => { await page.locator('#block-context-menu > *').filter({ hasText: label }).first().click(); await f2(page); };

test('K1 [대조] 범위 없이 칸 r1c1 우클릭 «체크 배경으로 두기» = 그 칸만', async ({ page }) => {
  const errs = await scene(page);
  let p = await ptCell(page, 1, 1); await page.mouse.click(p[0], p[1]); await f2(page); p = await ptCell(page, 1, 1); await page.mouse.click(p[0], p[1]); await f2(page);
  const items = await menuAt(page, await ptCell(page, 1, 1));
  expect(items?.some((t) => t.startsWith('Set as checker background')), `[전제] 메뉴 줄(${JSON.stringify(items)})`).toBe(true);
  await clickItem(page, 'Set as checker background');
  expect(await st2(page), 'K1 그 칸만').toBe('---K');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R1 범위 보이는 채 범위 안 칸 «속 글» 우클릭 «체크 배경으로 두기» = 범위 두 칸 다', async ({ page }) => {
  const errs = await scene(page);
  await pickRange(page);
  const items = await menuAt(page, await ptText(page, 0, 1));
  expect(await rangeNow(page), '[전제] 우클릭 뒤에도 범위 보임').toEqual(['00', '01']);
  expect(items, '[전제] 메뉴 열림').not.toBeNull();
  expect(items.some((t) => t.startsWith('Set as checker background')), `R1 속 글 우클릭 메뉴에 «체크 배경으로 두기» 없음(보이는 줄 ${JSON.stringify(items)})`).toBe(true);
  await clickItem(page, 'Set as checker background');
  expect(await st2(page), 'R1 범위 두 칸 다').toBe('KK--');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R2 범위 보이는 채 범위 안 칸 «속 글» 우클릭 «복사» = 클립 = 범위(1×2)', async ({ page }) => {
  const errs = await scene(page);
  await pickRange(page);
  const items = await menuAt(page, await ptText(page, 0, 1));
  expect(items, '[전제] 메뉴 열림').not.toBeNull();
  const copy = items.find((t) => /^Copy cell(\s|\(|$)/.test(t));
  expect(!!copy, `R2 메뉴에 «칸 복사» 없음(보이는 줄 ${JSON.stringify(items)})`).toBe(true);
  await clickItem(page, copy);
  expect(await page.evaluate(() => window.frameGridClipInfo?.() ?? null), 'R2 클립 = 범위 1×2 최신').toEqual({ h: 1, w: 2, fresh: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R3 범위 보이는 채 범위 안 칸 «속 글» 우클릭 = 블럭 줄 0 · 칸 줄만', async ({ page }) => {   // 지디 261217 · intel-탑-b-245 덧
  const errs = await scene(page);
  await pickRange(page);
  const items = await menuAt(page, await ptText(page, 0, 1));
  expect(items, '[전제] 메뉴 열림').not.toBeNull();
  expect({ block: items.filter((t) => /^(블록 템플릿으로 저장|바로 아래에 여백 넣기|프레임으로 감싸기|스타일 복사|스타일 붙여넣기|스크래치로 보내기)/.test(t)), cellCopy: items.some((t) => /^Copy cell/.test(t)) }, `R3 보이는 줄 ${JSON.stringify(items)}`)
    .toEqual({ block: [], cellCopy: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
