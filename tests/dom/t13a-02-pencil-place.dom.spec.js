/* t13a-02-pencil-place — 0.9.13 45행 t13A-02 재채점 결함 두 가지
 *   P1 섹션 «안» 같은 자리에 연필 두 번 → 둘 다 «그린 자리»에 떠 있는(IAL) 벡터(옛: 흐름 블럭으로 앞 선 아래 차례로 쌓임)
 *   P2 섹션 안 붓도 같은 꼴(그린 자리 · 떠 있음)
 *   P3 보정 손잡이(#fh-smooth) 진짜 끌기(엄지 누르고 오른쪽으로) → 값이 따라온다(옛: 끌기 한 번 안 먹음)
 * ⛔고정 대기 0(expect.poll · 조건 대기).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    try { localStorage.removeItem('goditor.freehandSmooth'); } catch (_) {}
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    await window.addSection();
    window.deselectAll?.();
    document.activeElement?.blur?.();
  });
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  return errs;
}
async function drag(page, pts) {
  await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down();
  for (const p of pts.slice(1)) await page.mouse.move(p.x, p.y);
  await page.mouse.up();
}
/** 섹션 안 물결(화면 점) — 섹션 세로 40% 자리 */
// #39 누름 자리 = waitStableRect(center)
const wave = async (page) => { const r = await waitStableRect(page, '#canvas .section-block', { center: true }); return Array.from({ length: 30 }, (_, i) => ({ x: Math.round(r.left + r.width * (0.3 + 0.4 * i / 29)), y: Math.round(r.top + r.height * 0.4 + 15 * Math.sin(i / 4)) })); };
const vecRects = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .section-block .vector-block')].map((v) => {
  const q = v.getBoundingClientRect();
  return { cx: q.left + q.width / 2, cy: q.top + q.height / 2, float: v.dataset.overlayBlock === 'true' || !!v.closest('[data-overlay-block="true"]') };
}));

for (const [id, tool] of [['P1', 'pencil'], ['P2', 'brush']]) {
  test(`${id} 섹션 안 ${tool} 같은 자리 두 번 → 둘 다 그린 자리에 떠 있음`, async ({ page }) => {
    const errs = await scene(page);
    await page.evaluate((t) => window.enterFreehand(t), tool);
    const pts = await wave(page);
    expect(await page.evaluate((p) => !!document.elementFromPoint(p.x, p.y)?.closest('#canvas .section-block'), pts[0]), '[전제] 첫 점 = 섹션 안').toBe(true);
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const mid = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
    await drag(page, pts);
    await expect.poll(() => vecRects(page).then((v) => v.length), '★벡터 1').toBe(1);
    await drag(page, pts);
    await expect.poll(() => vecRects(page).then((v) => v.length), '★벡터 2').toBe(2);
    const vs = await vecRects(page);
    vs.forEach((v, i) => {
      expect(v.float, `★${i + 1}번째 = 떠 있음(IAL)`).toBe(true);
      expect(Math.abs(v.cx - mid.x), `★${i + 1}번째 가로 가운데 ${v.cx.toFixed(0)} ≈ 그린 ${mid.x.toFixed(0)}`).toBeLessThanOrEqual(12);
      expect(Math.abs(v.cy - mid.y), `★${i + 1}번째 세로 가운데 ${v.cy.toFixed(0)} ≈ 그린 ${mid.y.toFixed(0)}(옛: 앞 선 아래로 쌓임)`).toBeLessThanOrEqual(12);
    });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('P3 보정 손잡이 진짜 끌기 → 값이 따라온다', async ({ page }) => {
  const errs = await scene(page);
  await page.keyboard.press('KeyN');
  const s = page.locator('#floating-panel #fh-smooth');
  await expect(s).toBeVisible();
  expect(await s.inputValue(), '[전제] 기본 50').toBe('50');
  const q = await waitStableRect(page, '#floating-panel #fh-smooth', { center: true }), bb = { x: q.left, y: q.top, width: q.width, height: q.height }, y = bb.y + bb.height / 2;
  await page.mouse.move(bb.x + bb.width * 0.5, y);   // 엄지(50%) 위
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(bb.x + bb.width * (0.5 + 0.045 * i), y);
  await page.mouse.up();
  await expect.poll(() => s.inputValue().then(Number), '★끌어 놓은 자리(≈95)').toBeGreaterThanOrEqual(85);
  await expect(page.locator('#fh-smooth-val'), '★값 글자도 따라옴').toHaveText(await s.inputValue());
  expect(await page.evaluate(() => Number(localStorage.getItem('goditor.freehandSmooth'))), '★기억').toBeGreaterThanOrEqual(85);
  expect(errs, errs.join(' | ')).toEqual([]);
});
