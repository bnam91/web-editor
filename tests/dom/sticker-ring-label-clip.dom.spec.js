/* sticker-ring-label-clip.dom.spec.js — 0.9.14 STICKER-RING-SIZE-LABEL-CLIP-01 (탑 W6 · 시트 167행 · 미카사 21판 B 곁)
 *   증상: 원형·톱니 스티커 Mark 절 «둘레 글자 크기» 라벨이 라벨 칸에서 잘림(prop-sticker.js layoutSlotNumberHTML label)
 *   고침 꼴 = 채팅 «최대폭» 6a300a8b2 — 라벨 칸 안 짧은 낱말 + title 툴팁 긴 이름 · aria-label 긴 이름 · id stk-ring-size-num 무변
 *   L1 원형·톱니 Mark 절 라벨 = 잘림 0(scrollWidth ≤ clientWidth) · Burst 절 라벨도
 *   L2 둘레 글자 크기 칸 id 그대로 · aria-label = «둘레 글자 크기» · 라벨 title 에 긴 이름
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');   // ★⑤ f5 켬(COMP_TAB_FAMILY.f5 · 현빈 13590): Mark·Burst 절(Special) = Component 탭 — Design 보기에선 숨음(offsetParent null → «잘림 0» 이 비어서 참이 되지 않게 탭을 연다)

async function open(page, shape) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (shape) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.sticker-block')); window.addStickerBlock({ shape });
    const b = [...sec.querySelectorAll('.sticker-block')].find((x) => !before.has(x)); window.showStickerProperties(b);
  }, shape);
  await page.waitForSelector('#stk-mark-section', { state: 'attached' });
  await rpTabFor(page, '#stk-mark-section', 'component');   // ★f5 켬 13590
  await page.waitForSelector('#stk-mark-section');
  return errs;
}
const clipped = (page, secSel) => page.evaluate((secSel) => [...document.querySelectorAll(`${secSel} .prop-label`)]
  .filter((l) => l.offsetParent && l.scrollWidth > l.clientWidth + 1).map((l) => `${l.textContent.trim()} ${l.scrollWidth}/${l.clientWidth}`), secSel);

for (const shape of ['circle', 'burst']) {
  test(`L1 ${shape} Mark·Burst 절 라벨 잘림 0`, async ({ page }) => {
    const errs = await open(page, shape);
    expect(await clipped(page, '#stk-mark-section'), 'Mark 절 잘린 라벨').toEqual([]);
    if (shape === 'burst') expect(await clipped(page, '#stk-burst-section'), 'Burst 절 잘린 라벨').toEqual([]);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('L2 둘레 글자 크기 — id 그대로 · aria-label 긴 이름 · 라벨 title', async ({ page }) => {
  const errs = await open(page, 'circle');
  const r = await page.evaluate(() => {
    const n = document.getElementById('stk-ring-size-num'); const row = n?.closest('.prop-row');
    return { n: !!n, aria: n?.getAttribute('aria-label'), title: row?.querySelector('.prop-label')?.getAttribute('title') || '' };
  });
  expect(r.n).toBe(true);
  expect(r.aria).toBe('Ring text size');   // ★기대 바뀜(s0pos 4fab5460f · 스티커 패널 낱말 영어 · 지디 15:1x · 단언 수 같음)
  expect(r.title).toContain('Ring text size');   // ★기대 바뀜(s0pos 4fab5460f · 스티커 패널 낱말 영어 · 지디 15:1x · 단언 수 같음)
  expect(errs, errs.join('\n')).toEqual([]);
});
