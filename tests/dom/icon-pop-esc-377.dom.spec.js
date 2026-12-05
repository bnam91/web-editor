/* icon-pop-esc-377.dom.spec.js — 377 ICON-PICK-POPOVER-ESC-PROPAGATION-01(117 Esc 회송 a0c207ca0 이 남긴 이웃 · 지디 261205)
 *   의심: js/blocks/grid-ifg-icon-pick.js onDocKey(document capture)가 Esc 에 팝오버만 닫고 전파를 안 막는다
 *         → 에디터 Esc(document bubble)가 이어 돌아 블럭 고름까지 풀린다(117 종류 메뉴와 같은 꼴).
 *   E1 진짜 길 — 아이콘 텍스트 블럭 아이콘 더블클릭 → 팝오버(검색칸 포커스) → Esc = 팝오버만 닫힘 · 블럭 고름 그대로
 *   E2 포커스가 검색칸 밖(팝오버 열린 채 본문 포커스) → Esc = 팝오버만 · 고름 그대로
 *   E3 [양성] 팝오버 없이 Esc = 고름 풀림(이 자가 «Esc 가 고름을 푼다»를 볼 수 있다)
 * ⛔고정 대기 없음. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js icon-pop-esc-377 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

async function setup(page) {
  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.openIfgIconPopover === 'function');   // 팝오버 모듈 적재(itb-photo-upload-door 113 R1 경합)
  await page.evaluate(() => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.addSection();
    const sec = c.querySelector('.section-block');
    window.selectSection(sec);
    window.addIconTextBlock();
    window.deselectAll?.();
    window.__itb = sec.querySelector('.icon-text-block');
    window.__itb.scrollIntoView({ block: 'center' });
  });
  await page.waitForFunction(() => !!window.__itb && window.__itb.querySelector('.itb-icon').getBoundingClientRect().width > 0);
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  return errs;
}
async function iconAt(page) {
  let c = null, prev = '';
  await expect.poll(async () => {
    c = await page.evaluate(() => { const r = window.__itb.querySelector('.itb-icon').getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const at = document.elementFromPoint(x, y); return { x, y, own: !!(at && at.closest('.itb-icon') === window.__itb.querySelector('.itb-icon')) }; });
    const k = `${c.x},${c.y}`, same = k === prev; prev = k; return c.own && same;
  }, { message: '[전제] 아이콘 가운데 임자 = .itb-icon · 자리 멎음', intervals: [50] }).toBe(true);
  return c;
}
const pop = (page) => page.evaluate(() => !!document.getElementById('grd-ifg-iconpop'));
const sel = (page) => page.evaluate(() => window.__itb.classList.contains('selected'));

test('E1 ★아이콘 더블클릭 팝오버(검색칸 포커스) → Esc = 팝오버만 · 블럭 고름 그대로', async ({ page }) => {
  const errs = await setup(page);
  const c = await iconAt(page);
  await page.mouse.dblclick(c.x, c.y);
  await expect.poll(() => pop(page), { message: '[전제] 팝오버 뜸' }).toBe(true);
  await expect.poll(() => sel(page), { message: '[전제] 블럭 고름' }).toBe(true);
  const focus = await page.evaluate(() => !!document.activeElement?.closest?.('#grd-ifg-iconpop'));
  await page.keyboard.press('Escape');
  await expect.poll(() => pop(page), { message: '★Esc 에 팝오버 안 닫힘' }).toBe(false);
  expect({ focusInPop: focus, selected: await sel(page) }, '★팝오버 Esc 가 블럭 고름까지 풀었다').toEqual({ focusInPop: focus, selected: true });
  expect(errs).toEqual([]);
});

test('E2 ★팝오버 열린 채 포커스가 검색칸 밖 → Esc = 팝오버만 · 고름 그대로', async ({ page }) => {
  const errs = await setup(page);
  const c = await iconAt(page);
  await page.mouse.dblclick(c.x, c.y);
  await expect.poll(() => pop(page)).toBe(true);
  await expect.poll(() => sel(page)).toBe(true);
  await page.evaluate(() => document.activeElement?.blur?.());
  expect(await page.evaluate(() => document.activeElement === document.body), '[전제] 포커스 = body').toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => pop(page), { message: '★Esc 에 팝오버 안 닫힘' }).toBe(false);
  expect(await sel(page), '★팝오버 Esc 가 블럭 고름까지 풀었다').toBe(true);
  expect(errs).toEqual([]);
});

test('E3 [양성] 팝오버 없이 Esc = 블럭 고름 풀림(에디터 Esc 그대로)', async ({ page }) => {
  const errs = await setup(page);
  const c = await iconAt(page);
  await page.mouse.click(c.x, c.y);
  await expect.poll(() => sel(page), { message: '[전제] 한 번 클릭 = 고름' }).toBe(true);
  expect(await pop(page), '[전제] 팝오버 없음').toBe(false);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Escape');
  await expect.poll(() => sel(page), { message: '★팝오버 없을 때 Esc 가 고름을 안 풂(자가 무딤)' }).toBe(false);
  expect(errs).toEqual([]);
});
