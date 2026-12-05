/* slide-padx-26.dom.spec.js — g3#26(지디 판정 · 탑 발주): slide «패딩 제외» = 표준 Layout 2군 자리(layout_v1.4 · Layout 맨 아래)
 *   P1 섹션 좌우 패딩 있음 → #sld-fullbleed 가 Layout 절(data-sec=layout) 맨 아래 줄 · 체크 부품(label.ui-check) 그대로
 *   P2 Padding 절 없음(체크 하나뿐이던 빈 Padding 절 걷음)
 *   P3 배선 그대로 — 켜면 dataset.fullBleed 'true' · 끄면 키 없음(저장 키 무변)
 *   P4 프레임 칸 모드도 같은 자리
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/slide-padx-26.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function open(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const inner = sec.querySelector('.section-inner'); inner.dataset.paddingX = '40'; window.applyPadXToSection(inner, 40);
    window.addSlideBlock(); const b = sec.querySelector('.slide-block'); if (!b) throw new Error('새 slide-block 없음');
    window.__b = b; window.deselectAll?.(); b.classList.add('selected'); window.showSlideProperties(b);
  });
  await page.waitForSelector('#sld-fullbleed', { state: 'attached' });
  return errs;
}
const where = (page) => page.evaluate(() => {
  const cb = document.getElementById('sld-fullbleed'), s = cb?.closest('.prop-section');
  const rows = s ? [...s.querySelectorAll('.prop-row')].filter((r) => r.offsetParent && !r.closest('.prop-sec-head')) : [];
  return { sec: s?.dataset.sec || null, last: rows.length > 0 && rows[rows.length - 1].contains(cb), part: !!cb?.closest('label.ui-check'),
    padSec: !!document.querySelector('#panel-right .prop-section[data-sec="padding"]') };
});

test('P1·P2 slide 패딩 제외 = Layout 맨 아래 · Padding 절 없음', async ({ page }) => {
  const errs = await open(page);
  const r = await where(page);
  console.log('P1', JSON.stringify(r));
  expect(r).toEqual({ sec: 'layout', last: true, part: true, padSec: false });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('P3 배선 그대로 — 켜기·끄기 = dataset.fullBleed', async ({ page }) => {
  const errs = await open(page);
  await page.locator('label.ui-check:has(#sld-fullbleed)').click();
  expect(await page.evaluate(() => window.__b.dataset.fullBleed)).toBe('true');
  await page.waitForSelector('#sld-fullbleed', { state: 'attached' });
  if (!(await page.locator('#sld-fullbleed').isChecked())) await page.evaluate(() => window.showSlideProperties(window.__b));
  await page.locator('label.ui-check:has(#sld-fullbleed)').click();
  expect(await page.evaluate(() => 'fullBleed' in window.__b.dataset)).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('P4 프레임 칸 모드도 Layout 맨 아래', async ({ page }) => {
  const errs = await open(page);
  await page.click('.prop-kind-trigger');
  if (await page.locator('.prop-kind-item[data-kind="frame"]').count()) await page.click('.prop-kind-item[data-kind="frame"]'); else await page.keyboard.press('Escape');   // 기본이 이미 프레임이면 항목 없음(rpqa-g3-0913 꼴)
  await page.evaluate(() => { window.deselectAll?.(); window.__b.classList.add('selected'); window.showSlideProperties(window.__b); });
  await page.waitForSelector('#sld-fullbleed', { state: 'attached' });
  const r = await where(page);
  console.log('P4', JSON.stringify(r));
  expect(r).toEqual({ sec: 'layout', last: true, part: true, padSec: false });
  expect(errs, errs.join('\n')).toEqual([]);
});
