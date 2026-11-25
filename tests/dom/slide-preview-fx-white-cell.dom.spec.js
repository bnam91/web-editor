/* slide-preview-fx-white-cell — 0.9.13 236행 SLIDE-PREVIEW-FX-WHITE-CELL-01(채점 261125 · 미카사 humanqa 12·15·28)
 *   슬라이드 GIF 패널 미리보기에서 효과를 바꾼 뒤 칸이 그림 없이 «흰 칸»만 움직임(6초 기다려도).
 *   W1 프레임 칸 셋(칸 배경 빨강 = 찍힌 그림의 표시) → GIF 패널 → 효과를 연달아 바꿈(흐름 → 제자리 페이드 → 세로 흐름 → 페이드) →
 *      미리보기 캔버스에 빨강이 다시 보인다(흰 칸 아님) · block._sldImgs 가 지금 효과의 그림(오류 0 · 칸 수만큼 canvas)
 * ⛔고정 대기 0(조건 대기 · poll 6초 = 채점 «6초 기다려도»).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test('W1 효과 연달아 바꿔도 미리보기 칸 그림이 남는다(흰 칸 아님)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.__admin = { state: () => ({ isAdmin: true }) };
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection();
    window.selectSection(c.querySelector('.section-block'));
    const made = window.addSlideBlock();
    made.block.querySelectorAll('.sld-cell').forEach((cell) => { cell.dataset.bg = '#ff0000'; cell.style.backgroundColor = '#ff0000'; });
    window.renderSlideBlock(made.block);
    made.block.scrollIntoView({ block: 'center' });
    window.selectBlock(made.block.id);
    return made.block.id;
  });
  await page.click('#open-anim-btn');
  const red = () => page.evaluate(() => {
    const cv = document.getElementById('anim-preview-canvas'); if (!cv || !cv.width) return -1;
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0;
    for (let i = 0; i < d.length; i += 16) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) n++;
    return n;
  });
  await expect.poll(red, { message: '[전제] 첫 미리보기에 빨강 칸', timeout: 6000 }).toBeGreaterThan(50);
  for (const fx of ['slide-fade', 'slide-vflow', 'slide-fade']) await page.click(`#anim-list .anim-item[data-id="${fx}"]`);
  const diag = () => page.evaluate((id) => { const b = document.getElementById(id), s = b._sldImgs; return { key: s?.key?.slice(0, 12), err: s?.err || null, imgs: (s?.imgs || []).map((x) => (x ? x.tagName || 'obj' : null)) }; }, id);
  await expect.poll(red, { message: `★효과 바꾼 뒤 미리보기에 빨강(흰 칸 아님) · ${JSON.stringify(await diag())}`, timeout: 6000 }).toBeGreaterThan(50);
  const d = await diag();
  expect([d.err, d.imgs.every(Boolean), d.imgs.length], `★지금 효과 그림 = 칸 셋 · 오류 0 · ${JSON.stringify(d)}`).toEqual([null, true, 3]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
