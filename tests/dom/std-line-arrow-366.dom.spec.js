/* std-line-arrow-366.dom.spec.js — 366 갈래 끝(지디 ① 범위 30 · 23 선 · 24 화살표) — 표준 덤프 8910 58224a7: Position = [IAL · 펼치기(접힘)] · Layout = [슬라이드 · 접기(펼침)] · W·H 라벨 «Dimensions»
 *   A1 선(23) · 화살표(24) = Position 처음 접힘 · Layout 머리 끝 접기(처음 펼침) · W 칸 라벨 Dimensions · H 빈칸 · 칸 id 그대로(shape-w-num/shape-h-num)
 *   A2 [지킴] 사각형(범위 밖 도형) = 접기 0 · Width/Height 라벨
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/std-line-arrow-366.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function panel(page, type) {
  return page.evaluate(async (type) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); window.selectSection(s); window.addShapeBlock(type); const b = [...document.querySelectorAll('#canvas .shape-block')].pop(); window.deselectAll(); window.selectBlock?.(b.id); window.showShapeProperties(b);
    const f = (sel) => document.querySelector(`#panel-right ${sel} > .prop-sec-head > .ui-fold`); const lab = (id) => { const e = document.getElementById(id), r = e?.closest('.lrow[data-rid]'); if (!r) return e?.closest('.ui-s2-cell')?.querySelector(':scope > span')?.textContent ?? null; return id === 'shape-w-num' ? (r.querySelector('.toplab .labtxt')?.textContent.trim() ?? '') : (e.closest('.slot')?.querySelector('.labtxt')?.textContent.trim() ?? ''); };   /* ★기대 바뀜(dstd 켬 · section-layout@main dimensions 줄 위 라벨 @lbl-dimensions · H 칸 제 라벨 0) */
    return { pos: f('.prop-section[data-sec="position"]')?.getAttribute('aria-expanded') ?? null, lay: f('.prop-sec-group')?.getAttribute('aria-expanded') ?? null, w: lab('shape-w-num'), h: lab('shape-h-num') }; }, type);
}

for (const type of ['line', 'arrow']) {
  test(`A1 ${type} = Position 접힘 · Layout 접기(펼침) · Dimensions`, async ({ page }) => {
    await page.setViewportSize({ width: 1700, height: 1100 });
    const errs = await bootApp(page);
    const r = await panel(page, type); await raf(page);
    console.log(`[A1 ${type}]`, JSON.stringify(r));
    expect(r, `★${type} 표준 머리·라벨`).toEqual({ pos: 'true', lay: 'true', w: 'Dimensions', h: '' });   // ★기대 바뀜(C7 ③ · 탑 줄 거리 ①②③ · 현빈 13121·13264·13320 · pos db2e0a850) — Position 처음 펼침
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('A2 [지킴] 사각형 = 접기 0 · Width/Height', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  /* ★기대 바뀜(comp3 e573ad949 · 현빈 13108 L5 «22~24·26 도형 Dimensions» · layout_v1.13 ④ · 프레임과 같은 꼴 · 탑 comp3 근거): 사각형 Size = layoutSizeRowHTML({dims:true}) → W 라벨 «Dimensions» · H 라벨 빈 글 · aria-label Width/Height 그대로 · 접기 0 그대로 */
  expect(await panel(page, 'rectangle'), '사각형 = f4 범위 안 → 선·화살표(A1)와 같은 표준 머리 · Dimensions + 빈 H 라벨').toEqual({ pos: 'true', lay: 'true', w: 'Dimensions', h: '' });   // ★기대 바뀜(FIXQ-0914 ⓐ·V · 지디 판정 · 깃발 f4 261209·f6 261210 = 모든 패밀리 켬 · 탐침 15 블럭 = 범위 밖(접기 0) 표본 없음)
  expect(await page.evaluate(() => ['shape-w-num', 'shape-h-num'].map((id) => document.getElementById(id)?.getAttribute('aria-label') ?? null)), '★aria-label Width/Height 그대로').toEqual(['Width', 'Height']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
