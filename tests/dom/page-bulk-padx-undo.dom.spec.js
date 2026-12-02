/* page-bulk-padx-undo.dom.spec.js — 322 PAGE-BULK-PADDING-SKIPS-FIRST-SECTION-01 뒤 (지디 261201 · 미카사 같이 봄)
 *   페이지 일괄 좌우 패딩이 섹션 override(data-padding-x)를 지운 뒤 ⌘Z 한 번 = 섹션 1 의 원래 패딩(override 74)이 돌아온다.
 *   ⛔pad-hint 의 길 하네스는 이력(getSerializedCanvas)이 없어 ⌘Z 를 못 잰다 — 앱 통째(bootApp).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/page-bulk-padx-undo.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const read = (page) => page.evaluate(() => ['pb1', 'pb2'].map((id) => {
  const i = document.querySelector('#' + id + ' > .section-inner');
  return { pl: getComputedStyle(i).paddingLeft, ov: i.dataset.paddingX ?? null };
}));

test('U1 ★일괄로 override 지운 뒤 ⌘Z 한 번 = 섹션 1 원래 패딩(74) · 섹션 2 앞 값', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); await window.addSection();
    const [a, b] = c.querySelectorAll('.section-block'); a.id = 'pb1'; b.id = 'pb2';
    const i = a.querySelector(':scope > .section-inner');
    i.dataset.paddingX = '74'; i.style.paddingLeft = '74px'; i.style.paddingRight = '74px';   // 섹션 패딩을 먼저 만진 섹션(재현 사본 proj_1796105305117 꼴)
    window.clearHistory?.(); window.pushHistory?.();   // 그 상태 = 이력 바닥
    window.deselectAll?.(); window.showPageProperties();
  });
  const r0 = await read(page);
  expect(r0[0], '[전제] 섹션 1 override 74').toEqual({ pl: '74px', ov: '74' });
  await page.waitForSelector('#page-padx-number', { state: 'attached' });
  await page.evaluate(() => { const s = document.getElementById('page-padx-number'); s.value = '30'; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); s.blur(); });
  expect(await read(page), '[전제] 일괄 30 = 두 섹션 30 · override 지움(322)').toEqual([{ pl: '30px', ov: null }, { pl: '30px', ov: null }]);
  await page.keyboard.down('Meta'); await page.keyboard.press('z'); await page.keyboard.up('Meta');
  await expect.poll(() => read(page), { message: '★⌘Z 한 번 = 섹션 1 override 74 · 섹션 2 앞 값' }).toEqual(r0);
  expect(errs).toEqual([]);
});
