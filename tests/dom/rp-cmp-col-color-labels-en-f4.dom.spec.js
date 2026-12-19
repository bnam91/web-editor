/* rp-cmp-col-color-labels-en-f4.dom.spec.js — 비교표(43) 칼럼 색 칸 보이는 라벨 영어(지디 261220 · LABEL-DISAMBIG X41·X42·X38 · 대성 번호 곧)
 *   R1 칼럼마다 Fill 쪽 색 줄 넷 라벨 = «Header fill» · «Header text color» · «Fill» · «Text color»(prop-comparison.js 104~112 · 옛 헤더 배경·헤더 글자·배경·텍스트)
 *   R2 그 색 줄들(.prop-color-row) 보이는 라벨 한글 0
 *   K  칸 id 그대로(cmp-c{i}HdBg·HdText·Bg·Text) — 낱말만 바뀜
 * title «헤더 색 초기화…» = #393 몫 → 단언 0. 바탕 train 365503f41: R1·R2 빨 · K 초. ⛔앱 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test('R1+R2+K 비교표 칼럼 색 줄 라벨 = Header fill · Header text color · Fill · Text color · 한글 0', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'cmpS'; window.deselectAll(); window.selectSection(sec);
    window.addComparisonBlock({}); window.__blk = [...sec.querySelectorAll('.comparison-block')].pop();
    window.__blk.scrollIntoView({ block: 'center' }); window.showComparisonProperties(window.__blk);
  });
  await page.waitForFunction(() => !!document.getElementById('cmp-c0HdBg-color'), null, { timeout: 5000 });
  const r = await page.evaluate(() => {
    const cols = window.getComparisonCols(window.__blk.dataset).length;
    const per = [...Array(cols).keys()].map((i) => ['HdBg', 'HdText', 'Bg', 'Text'].map((k) => {
      const f = document.getElementById(`cmp-c${i}${k}-color`); const row = f?.closest('.prop-color-row');
      return { id: !!f, label: row?.querySelector('.prop-label')?.textContent.trim() ?? null };
    }));
    const allLabels = [...document.querySelectorAll('[id^="cmp-c"][id$="-color"]')].map((f) => f.closest('.prop-color-row')?.querySelector('.prop-label')).filter(Boolean).map((l) => l.textContent.trim());
    return { cols, per, allLabels };
  });
  expect(r.cols, '[전제] 칼럼 ≥2').toBeGreaterThanOrEqual(2);
  expect(r.per.flat().every((x) => x.id), 'K 칸 id 그대로(cmp-c{i}HdBg·HdText·Bg·Text)').toBe(true);
  expect(r.per.map((c) => c.map((x) => x.label)), 'R1 ★칼럼마다 라벨 넷 = Header fill · Header text color · Fill · Text color')
    .toEqual(r.per.map(() => ['Header fill', 'Header text color', 'Fill', 'Text color']));
  expect(r.allLabels.filter((t) => /[\uac00-\ud7a3]/.test(t)), 'R2 ★칼럼 색 줄 보이는 라벨 한글 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
