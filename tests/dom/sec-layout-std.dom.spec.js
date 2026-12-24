/* sec-layout-std.dom.spec.js — 409 ④ 빠진 것(지디 · 0.9.14 몫): 섹션 Layout · Padding 절 = 표준 «꼴» 표식(data-std-form) · 칸 diff 0 · 저장 바이트 0
 *
 * 지금(열차 bfc3f21a9): 섹션 패널(prop-section.js:752-768) Layout·Padding 절에 std 표식 없음 — Fill·Selection 만 달림
 * 고침 몫 = 그 두 절 panelSec(… { std: true }) + 패딩 부품 std 표식 · 칸 id·값·저장 바뀜 0 · Bottom·📌·Clip 그대로 · 세로 정렬·패딩 제외(새 기능) = 0.9.15(안 함)
 *   L1 섹션(70) Layout 절 · Padding 절 = data-std-form · Padding 몸 부품(.ui-layout[data-part=layout]) 표식
 *   L2 [지킴] 두 절 칸 = 옛 그대로(id 순서·값 · Alignment 셋 · Padding 좌우 · Bottom · Clip content)
 *   L3 [지킴] 패널 열기 전후 저장 바이트(캔버스 직렬화) 같음
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/sec-layout-std.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function setup(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); s.id = 'slS1'; window.deselectAll?.();
  });
  return errs;
}
const show = (page) => page.evaluate(() => { const s = document.getElementById('slS1'); window.selectSection(s); window.showSectionProperties(s); });
const part = (page, key) => page.evaluate((key) => { const s = document.querySelector(`#panel-right .prop-section[data-sec="${key}"]`); if (!s) return null;
  const b = s.querySelector(':scope > .prop-sec-body');
  return { std: s.hasAttribute('data-std-form'), partStd: !!b?.querySelector('[data-part="layout"][data-std-form]'),
    ids: [...(b?.querySelectorAll('[id]') || [])].filter((e) => /^(INPUT|BUTTON|SPAN)$/.test(e.tagName)).map((e) => [e.id, e.tagName === 'INPUT' ? (e.type === 'checkbox' ? String(e.checked) : e.value) : (e.getAttribute('aria-pressed') ?? '')]) }; }, key);

test('L1 섹션 Layout · Padding 절 = 표준 꼴 표식(data-std-form)', async ({ page }) => {
  const errs = await setup(page); await show(page);
  const l = await part(page, 'layout'), p = await part(page, 'padding');
  console.log('[L1 실측]', JSON.stringify({ l, p }));
  expect(l && l.std, '★Layout 절 data-std-form').toBe(true);
  expect(p && p.std, '★Padding 절 data-std-form').toBe(true);
  /* ★기대 바뀜(dstd 켬 85aabc7a7 · Layout 묶음 = 한 절 · padding 절 = hidden + data-std-merged · 몸은 대표 layout 절로) */
  const m = await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="padding"]'); return { hidden: !!s?.hidden, merged: s?.dataset.stdMerged ?? null, doc: document.querySelector('#panel-right .prop-section[data-sec="layout"]')?.dataset.stdDoc ?? null }; });
  /* 근거 = js/dstd/apply.js FAMILY(파일럿 글·에셋·도형만 켬 · 현빈 261223) — frame 켬 = 표준 section-layout@main 한 절로 합침 · 끔 = 옛 Padding 몸 부품 data-std-form(켬 시절 전 단언 b32a933d1^) */
  if (await page.evaluate(() => !!window.dstdApply?.FAMILY?.frame)) expect(m, '★Padding 절 = Layout 절로 합침(표준 section-layout@main)').toEqual({ hidden: true, merged: 'layout', doc: 'section-layout@main' });
  else expect(p.partStd, '★Padding 몸 부품(layout 슬롯) data-std-form').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L2 [지킴] Layout · Padding 칸 = 옛 그대로(id 순서 · 값)', async ({ page }) => {
  const errs = await setup(page); await show(page);
  const l = await part(page, 'layout'), p = await part(page, 'padding');
  console.log('[L2 실측]', JSON.stringify({ l: l?.ids, p: p?.ids }));
  /* ★기대 바뀜(dstd 켬 · padding 몸 = Layout 한 절로 합침) — 칸 id·차례·값은 합친 절에서 잼 */
  const all = [...(l?.ids || []), ...(p?.ids || [])], KEEP = ['sec-align-left', 'sec-align-center', 'sec-align-right', 'sec-padx-number', 'sec-padb-number', 'sec-clip-content'];
  expect(all.map((x) => x[0]).filter((id) => KEEP.includes(id)), '[지킴] Alignment 셋 · Padding 좌우 · Bottom · Clip content').toEqual(KEEP);
  const v = Object.fromEntries(all);
  const want = await page.evaluate(() => { const s = document.getElementById('slS1'); return { clip: String(s.dataset.overflowVisible !== 'true') }; });
  expect(v['sec-clip-content'], '[지킴] Clip content 값 = 옛 극성').toBe(want.clip);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L3 [지킴] 패널 열기 전후 저장 바이트 같음', async ({ page }) => {
  const errs = await setup(page);
  const b0 = await page.evaluate(() => window.getSerializedCanvas());
  await show(page);
  const b1 = await page.evaluate(() => window.getSerializedCanvas());
  expect(b1 === b0, '[지킴] 패널 열기 = 저장 바이트 바뀜 0').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
