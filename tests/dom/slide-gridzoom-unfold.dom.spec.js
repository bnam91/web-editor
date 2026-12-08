/* slide-gridzoom-unfold — 0.9.13 239 SLIDE-GRID-ZOOMOUT-EXPAND-ONE-CELL-01 (지디 · 태양 큐 → 네갭)
 *   «격자 줌아웃»(slide-gridzoom) 첫 장면 = 히어로만 — _renderHero(slide-block.js) 가 둘째 칸부터 인라인 display:none · 트랙 가운데.
 *   펼침(unfoldSlide = .sld-unfold 켜기만 · 다시 그리지 않음)이 그 가림을 안 풀어 펼쳐도 칸 1 만 보였다.
 * 칸:
 *   Z1 격자 줌아웃 펼침 = 칸 다 보임 · 왼→오 차례 · 첫 칸이 블럭 왼끝(가운데 넘침으로 왼쪽 잘림 0) · 칸 display = 첫 칸과 같음
 *   Z2 [음성 대조] 흐름(slide-flow) 펼침 = 칸 다 보임(옛 판도 초록)
 *   Z3 [지킴] 접으면 다시 히어로만(첫 장면 = GIF t=0 그대로)
 *   Z4 [지킴] 펼침은 DOM 무변(칸 인라인 style 그대로 = 저장·캡처 바이트 무변)
 * 고정 대기 0.
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, fx) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (fx) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.selectSection(sec);
    const made = window.addSlideBlock();
    made.block.id = 'sldT';
    made.block.dataset.animFx = fx;
    window.renderSlideBlock(made.block);
    window.deselectAll?.();
  }, fx);
  return errs;
}
const look = (page) => page.evaluate(() => {
  const b = document.getElementById('sldT'), br = b.getBoundingClientRect();
  const cells = [...b.querySelectorAll(':scope > .sld-track > .sld-cell')];
  return {
    n: cells.length,
    shown: cells.map((c) => getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().width > 0),
    disp: cells.map((c) => getComputedStyle(c).display),
    left: cells.map((c) => Math.round(c.getBoundingClientRect().left - br.left)),
    heroOff: Math.round((cells[0].getBoundingClientRect().left + cells[0].getBoundingClientRect().width / 2) - (br.left + br.width / 2)),   // 히어로 가운데 − 블럭 가운데
    inline: cells.map((c) => c.getAttribute('style')).join('|') + '#' + b.querySelector(':scope > .sld-track').getAttribute('style'),
  };
});
const unfold = (page, on) => page.evaluate((on) => window.unfoldSlide(document.getElementById('sldT'), on), on);

for (const [id, fx] of [['Z1 격자 줌아웃', 'slide-gridzoom'], ['Z2 [음성 대조] 흐름', 'slide-flow']]) {
  test(`${id} 펼침 = 칸 다 보임 · 왼→오 차례 · 첫 칸 왼끝`, async ({ page }) => {
    const errs = await scene(page, fx);
    await unfold(page, true);
    const L = await look(page);
    expect(L.n, '[전제] 칸 여럿').toBeGreaterThan(1);
    expect(L.shown, `★펼쳐도 안 보이는 칸(${fx})`).toEqual(L.shown.map(() => true));
    for (let i = 1; i < L.n; i++) expect(L.left[i], `칸 ${i + 1} 이 앞 칸 오른쪽`).toBeGreaterThan(L.left[i - 1]);
    expect(Math.abs(L.left[0]), '첫 칸 = 블럭 왼끝(가운데 넘침 0)').toBeLessThanOrEqual(1);
    expect(new Set(L.disp).size, `칸 display 한 가지: ${L.disp}`).toBe(1);
    expect(errs).toEqual([]);
  });
}

test('Z3 [지킴] 격자 줌아웃 접으면 다시 히어로만', async ({ page }) => {
  await scene(page, 'slide-gridzoom');
  const L0 = await look(page);
  expect(L0.shown.filter(Boolean).length, '[전제] 첫 장면 = 히어로 하나').toBe(1);
  expect(Math.abs(L0.heroOff), '[전제] 히어로 가운데').toBeLessThanOrEqual(1);
  await unfold(page, true);
  await unfold(page, false);
  const L1 = await look(page);
  expect(L1.shown).toEqual(L0.shown);
  expect(Math.abs(L1.heroOff), '히어로 = 블럭 가운데(첫 장면 = GIF t=0)').toBeLessThanOrEqual(1);
});

test('Z4 [지킴] 펼침은 DOM(인라인 style) 무변 — 저장·캡처 바이트 그대로', async ({ page }) => {
  await scene(page, 'slide-gridzoom');
  const a = (await look(page)).inline;
  await unfold(page, true);
  expect((await look(page)).inline).toBe(a);
});
