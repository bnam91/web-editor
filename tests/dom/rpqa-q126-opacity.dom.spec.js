/* rpqa-q126-opacity.dom.spec.js — 0.9.14 126 RP-STD2-MATRIX-B3 (탑 queue13 · srv-탑-fill)
 *   Appearance 절 Opacity 칸(A4 계약 window.setBlockOpacity · 키 data-opacity · 100 = 키 없음 = 옛 바이트) — canvas(옛 카드)·simple-card.
 *   comparison 은 이미 있음(지킴).
 *   ★빨강 기대(바탕 463b8b3f2): O1 둘(#cvb-opacity 없음). O1 comparison = 지킴(바탕도 초록). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

for (const [name, add, cls, opId] of [
  ['canvas', "window.addCanvasBlock(); { const b = [...document.querySelectorAll('#canvas .canvas-block')].pop(); delete b.dataset.cardMode; window.showCanvasProperties(b); }", 'canvas-block', 'cvb-opacity'],   // 옛 카드 패널 = cardMode 없을 때(appearance-std AS4 와 같은 문)
  ['simple-card', 'window.addCanvasBlock()', 'canvas-block', 'cvb-opacity'],
  ['comparison', 'window.addComparisonBlock()', 'comparison-block', 'cmp-opacity'],
]) {
  test(`O1 ${name} Appearance Opacity 칸 → data-opacity·인라인 opacity · 100 = 옛 바이트 · 이력 1`, async ({ page }) => {
    await page.setViewportSize({ width: 1700, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async (add) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
      (0, eval)(add);
    }, add);
    const op = page.locator('#' + opId);
    await expect(op, 'Opacity 칸 = Appearance 부품 안').toHaveCount(1);
    expect(await page.evaluate((id) => !!document.getElementById(id)?.closest('.prop-section[data-sec="appearance"] [data-field="appearance-opacity"]'), opId)).toBe(true);
    await expect(op).toHaveValue('100');
    const attrs = () => page.evaluate((cls) => { const b = [...document.querySelectorAll('#canvas .' + cls)].pop(); return [...b.attributes].filter((a) => a.name !== 'class' && !(a.name === 'style' && a.value === '')).map((a) => `${a.name}=${a.value}`).sort(); }, cls);
    const before = await attrs();
    const st = () => page.evaluate((cls) => { const b = [...document.querySelectorAll('#canvas .' + cls)].pop(); return [b.dataset.opacity ?? null, b.style.opacity]; }, cls);
    await page.evaluate(() => { window.__ph = 0; const o = window.pushHistory; window.pushHistory = (...a) => { window.__ph++; return o?.(...a); }; });
    const set = (v) => page.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, [opId, v]);
    await set('50');
    await expect.poll(st, '50 = 키 50 · 인라인 0.5').toEqual(['50', '0.5']);
    expect(await page.evaluate(() => window.__ph), '편집 한 번 = 이력 한 칸').toBe(1);
    await set('100');
    await expect.poll(st, '100 = 키·인라인 지움').toEqual([null, '']);
    expect(await attrs(), '블럭 속성 = 처음과 같음(옛 바이트 · 빈 style="" 은 setBlockOpacity removeProperty 몫 = A4 계약 그대로라 빼고 잼)').toEqual(before);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
