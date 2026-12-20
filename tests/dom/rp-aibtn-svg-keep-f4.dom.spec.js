/* rp-aibtn-svg-keep-f4.dom.spec.js — 섹션 툴바 AI 단추 마크업이 다시 세운 뒤에도 처음과 같다(지디 · 0.9.15 작음 · 바탕 train 41f2bde97 · 고칠 손 f9 · 시험만)
 *   처음 = block-factory.js:1541 섹션 툴바 .st-ai-fill-btn 안 SVG 반짝이 · 다시 세움(툴바 없는 섹션 → _ensureMemoButton 빈 툴바 + ai-section-fill.js _ensureAIFillButton)
 *   = 지금 textContent «✨» 이모지 단추 = 빨. 기대: 단추 안 마크업(innerHTML · 공백 줄임) · class · title = 처음과 같음.
 *   R1 문서 저장(serializeProject) → 다시 열기(applyProjectData) 뒤 · R2 툴바 걷고 rebindAll 뒤 · [전제] 처음 단추 = SVG · 다시 선 단추 있음 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
async function scene(page) {
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); s.id = 'sA';
  });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return errs;
}
const read = (page) => page.evaluate(() => { const b = document.querySelector('#sA > .section-toolbar .st-ai-fill-btn'); return b ? { cls: b.className, title: b.title, html: b.innerHTML.replace(/\s+/g, ' ').trim(), svg: !!b.querySelector('svg'), emoji: b.textContent.includes('✨') } : null; });
const settle = (page) => page.waitForFunction(() => { const b = document.querySelector('#sA > .section-toolbar .st-ai-fill-btn'); return !!b && !!(b.querySelector('svg') || b.textContent.trim()); }, null, { timeout: 5000 }).catch(() => {});   // 다시 선 툴바에 AI 단추가 설 때까지(고정 대기 0 · dom-fixed-wait-census)
test('R1 저장 → 다시 열기 뒤 AI 단추 = 처음(SVG · ✨ 0)', async ({ page }) => {
  await scene(page);
  const A0 = await read(page);
  expect(A0 && A0.svg && !A0.emoji, '[전제] 처음 AI 단추 = SVG 반짝이').toBe(true);
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); window.applyProjectData(d); });
  await settle(page);
  const A1 = await read(page);
  console.log('[R1]', JSON.stringify({ A0, A1 }));
  expect(A1, '[전제] 다시 연 섹션에 AI 단추').not.toBeNull();
  expect(A1, 'R1 ★다시 연 뒤 AI 단추 마크업 ≠ 처음').toEqual(A0);
});
test('R2 툴바 걷고 rebindAll 뒤 AI 단추 = 처음(SVG · ✨ 0)', async ({ page }) => {
  await scene(page);
  const A0 = await read(page);
  expect(A0 && A0.svg && !A0.emoji, '[전제] 처음 AI 단추 = SVG 반짝이').toBe(true);
  await page.evaluate(() => { document.querySelector('#sA > .section-toolbar').remove(); window.rebindAll({ preserveHistory: true }); });
  await settle(page);
  const A1 = await read(page);
  console.log('[R2]', JSON.stringify({ A0, A1 }));
  expect(A1, '[전제] 다시 선 툴바에 AI 단추').not.toBeNull();
  expect(A1, 'R2 ★다시 세운 뒤 AI 단추 마크업 ≠ 처음').toEqual(A0);
});
