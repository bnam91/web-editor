/* rp-233-style-select-sync-f5.dom.spec.js — #233 ◑ 곁 빨(지디 · 미카사3 인텔 hub-in/mikasa3/388-batch · train 929c40377 · f5 시험 손 · 고칠 손 typo · 앱 0)
 *   장면: 태그 묶음(태그 셋) · 태그 A(첫째) 고름 → 프리셋 select «탕후루» · 태그 B(둘째 · 보통) 진짜 클릭
 *   ★ B 고른 뒤 #lg-style-select 값 ≠ «Tanghulu»(B 는 탕후루 아님 · 지금 A 값이 남음 = 빨)
 *   [대조] A 다시 진짜 클릭 → «Tanghulu» */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const pre = new Set(sec.querySelectorAll('.label-group-block')); window.addLabelGroupBlock();
    const b = [...sec.querySelectorAll('.label-group-block')].find((e) => !pre.has(e));
    b.querySelector('.label-item .label-item-text').textContent = '맛있다';
    window.deselectAll(); window.applyZoom?.(100); window.clearHistory?.();
    return b?.id || null;
  });
  expect(id, '[전제] 태그 묶음 생김').not.toBeNull();
  return { errs, id };
}
async function pickTag(page, id, n) {
  const it = page.locator(`#${id} .label-item`).nth(n); await it.scrollIntoViewIfNeeded();
  const b = await it.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await expect.poll(() => page.evaluate(([i, k]) => document.querySelectorAll(`#${i} .label-item`)[k].classList.contains('item-selected'), [id, n]), { message: `[전제] 태그 ${n} 골라짐` }).toBe(true);
  await rpTab(page, 'component'); await raf(page);
}
const selVal = (page) => page.evaluate(() => document.getElementById('lg-style-select')?.value ?? null);

test('#233 ◑ 보통 태그 B 고르면 프리셋 select = 탕후루 아님 · [대조] A 다시 = 탕후루', async ({ page }) => {
  const { errs, id } = await scene(page);
  expect(await page.locator(`#${id} .label-item`).count(), '[전제] 태그 둘 이상').toBeGreaterThanOrEqual(2);
  await pickTag(page, id, 0);
  const s = page.locator('#lg-style-select'); await s.scrollIntoViewIfNeeded(); await s.selectOption('Tanghulu'); await raf(page);
  await expect.poll(() => page.evaluate((i) => document.querySelector(`#${i} .label-item`).dataset.tg, id), { message: '[전제] A 탕후루 됨(data-tg=1)' }).toBe('1');
  console.log(`LG-SEL A0=${await selVal(page)}`);   // 고른 직후 다시 그린 패널 select 값(기록만 · prop-label-group.js:373 «마지막 프리셋» 덮음 의심)
  const tg = await page.evaluate((i) => [...document.querySelectorAll(`#${i} .label-item`)].slice(0, 2).map((e) => e.hasAttribute('data-tg')), id);
  expect(tg, '[전제] A 탕후루(data-tg) · B 보통').toEqual([true, false]);
  await pickTag(page, id, 1);
  const vB = await selVal(page);
  console.log(`LG-SEL B=${vB}`);
  expect.soft(vB, '★ 보통 태그 B 고른 뒤 프리셋 select ≠ Tanghulu(A 값 남음 = 빨)').not.toBe('Tanghulu');
  await pickTag(page, id, 0);
  const vA = await selVal(page);
  console.log(`LG-SEL A=${vA}`);
  expect(vA, '[대조] A 다시 고름 = Tanghulu').toBe('Tanghulu');
  expect(errs, errs.join(' | ')).toEqual([]);
});
