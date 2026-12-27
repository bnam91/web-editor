/* comp-move-366.dom.spec.js — 366 L(현빈 12601 · 지디·탑): 한 블럭에만 있는 칸 = Component 절로 · id·배선·저장 그대로 · 자리만
 *   M1 인용구(12) «한 줄/스택» qt-layout-group = Marks(special) 절 안 · Layout 묶음 밖 · Gap(qt-gap-number)은 Layout 그대로(표준 간격 슬롯)
 *   M2 옮긴 자리에서 «스택» 누름 = block.dataset.layout 'stack' · 단추 active 옮김(배선 그대로)
 *   M3 에셋(14) «패딩 제외»(asset-padx-toggle · 좌우 여백 적용) = Content 절 · Padding 밖 · 체크 = 옛 배선(dataset)  (지디 12601 덧)
 *   M4 ★기대 바뀜(지디 확정 · 현빈 OK live 75 · 12601 «표준 개념(Padding) = Design»): 페이지(75) «에셋블록 제외»(page-padx-asset) = Padding 절 · Layout 묶음 안 · Content 절 0 · Component 탭 흐림 · id 하나
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/comp-move-366.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
/* ★기대 바뀜(366 C 차례 5 · Component 몸 ③~⑥ · 현빈 13086 짝 빨강 · 근거 _panel-frame.js:150 · 지디 12455 · 현빈 12829) — comp 절(content·kind·special) 칸은 Component 탭에서만 보임 ⇒ 누르기 전 탭을 연다 */
const compTab = async (page) => { await page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]').click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); };

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); window.selectSection(s); await window.addQuoteBlock(); const b = [...document.querySelectorAll('#canvas .quote-block')].pop(); window.deselectAll(); window.selectBlock?.(b.id); window.showQuoteProperties(b); });
  await raf(page);
  return errs;
}
const where = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); if (!e) return null; const s = e.closest('.prop-section[data-sec]');
  return { sec: s?.dataset.sec ?? null, inLayGroup: !!e.closest('.prop-sec-group') }; }, id);

test('M1 인용구 한 줄/스택 = Marks(special) 절 · Layout 밖 · Gap 은 Layout', async ({ page }) => {
  const errs = await scene(page);
  expect(await where(page, 'qt-layout-group'), '★한 줄/스택 = special 절 · Layout 묶음 밖').toEqual({ sec: 'special', inLayGroup: false });
  // ★기대 바뀜(현빈 13417 · a0c34359f C8 A comp3 — «부호↔글 간격 = 인용구 전용 → Marks»가 12601 «Gap = Layout» 을 갈음) · id·키 무변
  expect(await where(page, 'qt-gap-number'), '★Gap = Marks(special) · Layout 묶음 밖(13417)').toEqual({ sec: 'special', inLayGroup: false });
  expect(await page.evaluate(() => document.querySelectorAll('#qt-layout-group').length), 'id 하나').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M2 옮긴 자리 스택 누름 = 저장 키 layout stack · active 옮김', async ({ page }) => {
  const errs = await scene(page);
  await compTab(page);   // ★기대 바뀜(366 C 차례 5) — comp 칸은 Component 탭
  await page.click('#qt-layout-group [data-qt-layout="stack"]'); await raf(page);
  const r = await page.evaluate(() => { const b = [...document.querySelectorAll('#canvas .quote-block')].pop(); return { layout: b.dataset.layout ?? null, act: document.querySelector('#qt-layout-group .active')?.dataset.qtLayout ?? null }; });
  expect(r, '★배선 그대로').toEqual({ layout: 'stack', act: 'stack' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M3 에셋 패딩 제외 = Content · Padding 밖 · 체크 배선 그대로', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { const s = document.querySelector('#canvas .section-block'); window.selectSection(s); window.addAssetBlock(); const b = [...document.querySelectorAll('#canvas .asset-block')].pop(); window.deselectAll(); window.selectBlock?.(b.id); window.showAssetProperties(b); }); await raf(page);
  expect(await where(page, 'asset-padx-toggle'), '★에셋 패딩 제외 = 공용 Padding 절 · Layout 묶음 안').toEqual({ sec: 'layout', inLayGroup: true });   /* ★기대 바뀜(dstd 켬 85aabc7a7 · Layout 묶음 size·layout·padding = 한 절 · 대표 layout · 다리 asset exclude-padding) */   // ★기대 바뀜(C7 · 현빈 13320 · comp3 519d9a571 layoutPadExcludeClipHTML · fill 83d746d90 B12)
  const before = await page.evaluate(() => { const b = [...document.querySelectorAll('#canvas .asset-block')].pop(); return b.outerHTML; });
  await page.evaluate(() => { const c = document.getElementById('asset-padx-toggle'); c.click(); }); await raf(page);
  const after = await page.evaluate(() => [...document.querySelectorAll('#canvas .asset-block')].pop().outerHTML);
  expect(after !== before, '★옮긴 자리 체크 = 블럭 바뀜(배선 그대로)').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M4 페이지 에셋블록 제외 = Padding · Layout 묶음 안 · Component 0', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.deselectAll(); window.showPageProperties?.(); }); await raf(page);
  expect(await where(page, 'page-padx-asset'), '★페이지 에셋블록 제외 = padding 절 · Layout 묶음 안').toEqual({ sec: 'padding', inLayGroup: true });
  expect(await page.evaluate(() => ({ content: document.querySelectorAll('#panel-right .prop-section[data-sec="content"]').length,
    compOff: !!document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.disabled })), '★페이지 Content 절 0 · Component 탭 흐림').toEqual({ content: 0, compOff: true });
  expect(await page.evaluate(() => document.querySelectorAll('#page-padx-asset').length), 'id 하나').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
