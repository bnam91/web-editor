/* rpqa-asks-a4 — 0.9.14 우측패널 검수 판정 A4(지디 261128) Typography = 표준 부품(크기 + 라벨)
 *   R1 radial(g4#8) — Typography 크기 칸 위 부위 라벨(graph «라벨/숫자» · step «제목/설명» 꼴) · graph·step 은 이미 맞음(af4f722bd) — 지킴
 *   L1 라이너(g1#19) — Curve 의 글자 크기(lnr-fontsize)·자간(lnr-letterspacing) = Typography 절 · Curve 엔 없음 · 크기 칸 = 미러 글자 크기 그대로
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab, showComp } = require('./_comp-tab.js');   // 차례 5 Component 틀 공용 도우미(Design 숨음 + Component 보이고 눌림 · 지디 C7 조건)
/* ★기대 바뀜(차례 5 · pos ad894f04b — Type 띠(kind) = Design 숨김 · Component 에서만): 타입 단추 = «Design 숨음 + Component 보이고 눌림» 단언 뒤 누름 → Design 으로 돌아옴(뒤 칸은 옛 길 그대로) */
const typeClick = async (page, sel) => { await (await showComp(page, sel, { what: `타입 단추 ${sel}` })).click(); await rpTab(page, 'design'); };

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

test('A4 L1 라이너 자간 = Typography · 크기 = Typography(506 · 옛 12777 R14 현빈 12829: 표준 Typography 에 없는 칸 = Component 탭)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); window.addLinerBlock('arc-up'); const b = sec.querySelector('.liner-block'); window.selectBlock?.(b.id); window.showTextProperties?.(b); });
  await page.waitForSelector('#lnr-preset', { state: 'attached', timeout: 5000 });
  await showComp(page, '#lnr-preset', { what: 'Curve 프리셋(special · f41843736 · 12829)' });
  const sec = (id) => page.evaluate((id) => document.getElementById(id)?.closest('.prop-section[data-sec]')?.dataset.sec || null, id);
  expect([await sec('lnr-fontsize'), await sec('lnr-letterspacing'), await sec('lnr-preset')]).toEqual(['typography', 'typography', 'special']);   // ★기대 바뀜(bff4d4127 · 시트 506 · 8910 typography_v1.13) — lnr-fontsize = 표준 Typography 크기 자리(12777 R14 «Curve» 거둠)
  expect(await page.evaluate(() => document.querySelectorAll('#lnr-fontsize').length), '두 벌 0').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
