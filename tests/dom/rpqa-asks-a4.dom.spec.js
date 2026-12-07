/* rpqa-asks-a4 — 0.9.14 우측패널 검수 판정 A4(지디 261128) Typography = 표준 부품(크기 + 라벨)
 *   R1 radial(g4#8) — Typography 크기 칸 위 부위 라벨(graph «라벨/숫자» · step «제목/설명» 꼴) · graph·step 은 이미 맞음(af4f722bd) — 지킴
 *   L1 라이너(g1#19) — Curve 의 글자 크기(lnr-fontsize)·자간(lnr-letterspacing) = Typography 절 · Curve 엔 없음 · 크기 칸 = 미러 글자 크기 그대로
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec); });
  return errs;
}
const typoLabel = (page, id) => page.evaluate((id) => { const n = document.getElementById(id); const t = n?.closest('.prop-section[data-sec="typography"] .prop-sec-body'); if (!t) return null;
  const ls = [...t.querySelectorAll('.prop-field-label')].filter((l) => l.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING); return ls.length ? ls.pop().textContent.trim() : ''; }, id);

for (const [mk, id] of [["window.addRadialBlock()", 'rdl-typo-size-number'], ["window.addGraphBlock()", 'grb-label-size-number'], ["window.addStepBlock()", 'stb-title-size-number']]) {
  test(`A4 R1 ${id} — Typography 크기 칸 위 부위 라벨`, async ({ page }) => {
    const errs = await boot(page);
    await page.evaluate(async (mk) => { await new Function(`return (async () => { ${mk} })()`)(); }, mk);
    await page.waitForSelector('#' + id, { state: 'attached', timeout: 5000 });
    expect(await typoLabel(page, id), id).toMatch(/\S/);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('A4 L1 라이너 자간 = Typography · 크기 = Curve(12777 R14 현빈 12829: 표준 Typography 에 없는 칸 = Component 탭)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); window.addLinerBlock('arc-up'); const b = sec.querySelector('.liner-block'); window.selectBlock?.(b.id); window.showTextProperties?.(b); });
  await page.waitForSelector('#lnr-preset', { timeout: 5000 });
  const sec = (id) => page.evaluate((id) => document.getElementById(id)?.closest('.prop-section[data-sec]')?.dataset.sec || null, id);
  expect([await sec('lnr-fontsize'), await sec('lnr-letterspacing'), await sec('lnr-preset')]).toEqual(['special', 'typography', 'special']);
  expect(await page.evaluate(() => document.querySelectorAll('#lnr-fontsize').length), '두 벌 0').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
