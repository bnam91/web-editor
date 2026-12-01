/* line-arrow-a7.dom.spec.js — rpqa A7(지디 판정 261129 · 현빈 위임) 선 계열
 *   L1 선·화살표 = Fill 절 없음(면이 없다 · Figma 선/화살표 = Stroke 만)
 *   L2 화살표 Stroke 색 = shapeStrokeColor · shapeColor 둘 다(촉 = currentColor) · 촉 그림 색 = 고른 색 · ⌘Z 한 걸음
 *   L3 사각형 = Fill 절 그대로(이웃 지킴)
 *   L4 에셋 «칠 종류» select = 칠 있을 때만(칠 없음 + 칠 종류: 이미지 같이 서지 않게 · g1#25) — 빈 에셋(그림·배경 없음) = 없음 · ＋ = 있음 · 그림 있으면 있음(그림 = 칠 · 207 이미지 → 단색 길)
 *   L5 옛 화살표 문서 = 패널 열어도 저장 바이트 무변
 * 빨강 기대: 바닥 = L1·L2·L4 빨강 · L3·L5 초록. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, make, sel, show) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, sel, show }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    (0, eval)(make);
    const b = [...sec.querySelectorAll(sel)].pop(); b.id = 'a7B';
    window.deselectAll(); window[show](b); window.clearHistory?.();
  }, { make, sel, show });
  return errs;
}
const fillSec = (page) => page.locator('.prop-section[data-sec="fill"]');

for (const t of ['line', 'arrow']) {
  test(`A7 L1 ${t} — Fill 절 없음 · Stroke 절 있음`, async ({ page }) => {
    const errs = await scene(page, `window.addShapeBlock('${t}')`, '.shape-block', 'showShapeProperties');
    await expect(fillSec(page), `★${t} Fill 절 없음`).toHaveCount(0);
    await expect(page.locator('.prop-section[data-sec="stroke"] #shape-stroke-color-hex')).toHaveCount(1);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('A7 L2 화살표 Stroke 색 = 선·촉 둘 다 · ⌘Z 한 걸음', async ({ page }) => {
  const errs = await scene(page, "window.addShapeBlock('arrow')", '.shape-block', 'showShapeProperties');
  const before = await page.evaluate(() => ({ s: document.getElementById('a7B').dataset.shapeStrokeColor ?? null, c: document.getElementById('a7B').dataset.shapeColor ?? null }));
  await page.fill('#shape-stroke-color-hex', 'FF0000');
  await page.locator('#shape-stroke-color-hex').dispatchEvent('change');
  const r = await page.evaluate(() => { const b = document.getElementById('a7B'); const head = b.querySelector('svg polygon, svg path[data-end], svg [data-end]');
    return { s: b.dataset.shapeStrokeColor, c: b.dataset.shapeColor, head: head ? getComputedStyle(head).fill : null }; });
  expect(r.s.toLowerCase()).toBe('#ff0000');
  expect(r.c.toLowerCase(), '★촉 색 키(shapeColor) 같이').toBe('#ff0000');
  expect(r.head, '★촉 그림 = 빨강').toBe('rgb(255, 0, 0)');
  await page.evaluate(() => window.undo?.());
  const u = await page.evaluate(() => ({ s: document.getElementById('a7B').dataset.shapeStrokeColor ?? null, c: document.getElementById('a7B').dataset.shapeColor ?? null }));
  expect(u, '⌘Z 한 번 = 둘 다 전').toEqual(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A7 L3 사각형 — Fill 절 그대로', async ({ page }) => {
  const errs = await scene(page, "window.addShapeBlock('rectangle')", '.shape-block', 'showShapeProperties');
  await expect(fillSec(page)).toHaveCount(1);
  await expect(page.locator('#shape-color-hex')).toHaveCount(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A7 L4 에셋 칠 종류 = 칠 있을 때만', async ({ page }) => {
  const errs = await scene(page, "window.addAssetBlock('standard')", '.asset-block', 'showAssetProperties');
  await expect(page.locator('#asset-fill-kind'), '★칠 없음 = 칠 종류 없음').toHaveCount(0);
  await page.evaluate(() => document.getElementById('asset-fill-add').click());
  await expect(page.locator('#asset-fill-kind'), '＋ = 칠 종류').toHaveCount(1);
  await page.evaluate(() => { const ab = document.getElementById('a7B'); window.updateAssetBlock?.(ab.id, { bgColor: 'transparent' }); ab.dataset.bgColor = 'transparent';
    const img = document.createElement('img'); img.className = 'asset-img'; img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; ab.appendChild(img); ab.classList.add('has-image'); window.showAssetProperties(ab); });
  await expect(page.locator('#asset-fill-kind'), '그림 있음 = 칠 종류(그림이 칠)').toHaveCount(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A7 L5 옛 화살표 문서 — 패널 열고 저장 바이트 무변', async ({ page }) => {
  const errs = await scene(page, "window.addShapeBlock('arrow'); const b=[...document.querySelectorAll('.shape-block')].pop(); b.dataset.shapeColor='#00ff00'; b.dataset.shapeStrokeColor='#0000ff';", '.shape-block', 'showShapeProperties');
  const a = await page.evaluate(() => { window.deselectAll(); return window.serializeProject(); });
  await page.evaluate(() => { window.showShapeProperties(document.getElementById('a7B')); window.deselectAll(); });
  const b = await page.evaluate(() => window.serializeProject());
  expect(b === a, '저장 바이트 무변').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
