/* page-bulk-rm.dom.spec.js — PAGE-BULK-ALIGN-REMOVE-01(현빈 12635 · 지디 · 탑)
 *   B1 페이지 패널(고른 것 없음 = showPageProperties) — #page-align-left/center/right 0 · «Bulk Align» 라벨 0 · Section gap·패딩·에셋블록 제외 그대로
 *   B2 [지킴] 옛 문서 — 글 블럭 text-align · label-group justify-content 이 든 채 저장 → 다시 열기 → 페이지 패널 열어도 블럭 style 바이트 그대로
 *   B3 (현빈 12662) 참고 이미지 줄 = Layout Guide 절(data-sec-state special:Layout Guide) 안 · #page-export-form 밖 · Export 접힌 채 보임 · 접기/펼치기 배선 그대로(누르면 뱃지 수 그대로 · 오류 0)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/page-bulk-rm.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const s = await window.addSection(); window.selectSection(s); });
  return errs;
}

test('B1 페이지 패널 = Bulk Align 칸 0 · 이웃 칸 그대로', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties(); });
  await expect(page.locator('#section-gap-number'), '[전제] 페이지 패널').toBeAttached();
  const r = await page.evaluate(() => ({
    align: document.querySelectorAll('#page-align-left, #page-align-center, #page-align-right').length,
    label: [...document.querySelectorAll('#panel-right .prop-field-label')].filter((l) => l.textContent.trim() === 'Bulk Align').length,
    keep: ['section-gap-number', 'page-padx-number', 'page-pady-number', 'page-padx-asset'].map((id) => !!document.getElementById(id)) }));
  expect(r, '★Bulk Align 이 남았거나 이웃 칸이 빠짐').toEqual({ align: 0, label: 0, keep: [true, true, true, true] });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('B2 [지킴] 옛 문서 — 블럭에 든 정렬 style 그대로', async ({ page }) => {
  const errs = await scene(page);
  const styleOf = () => page.evaluate(() => ({ lg: [...document.querySelectorAll('.label-group-block')].map((b) => b.getAttribute('style')), tb: [...document.querySelectorAll('.text-block [contenteditable]')].map((e) => e.style.textAlign) }));
  await page.evaluate(async () => {
    await window.addLabelGroupBlock(); await window.addTextBlock?.();
    document.querySelectorAll('.label-group-block').forEach((b) => { b.style.justifyContent = 'flex-end'; });
    document.querySelectorAll('.text-block [contenteditable]').forEach((e) => { e.style.textAlign = 'right'; });
  });
  const before = await styleOf();
  expect(before.lg.length && before.tb.length, '[전제] 라벨 그룹·글 블럭').toBeTruthy();
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.deselectAll?.(); window.showPageProperties(); });
  expect(await styleOf(), '★다시 연 문서의 블럭 정렬 style 이 바뀜').toEqual(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('B3 참고 이미지 줄 = Layout Guide 절 · Export 폼 밖', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties(); });
  const r = await page.evaluate(() => ['spl-link-count', 'spl-collapse-all', 'spl-expand-all'].map((id) => { const e = document.getElementById(id);
    return [id, document.querySelectorAll('#' + id).length, e?.closest('.prop-section[data-sec]')?.getAttribute('data-sec-state') ?? null, !!e?.closest('#page-export-form'), !!e?.getClientRects().length]; }));
  expect(r, '★참고 이미지 줄 자리').toEqual([['spl-link-count', 1, 'special:Layout Guide', false, true], ['spl-collapse-all', 1, 'special:Layout Guide', false, true], ['spl-expand-all', 1, 'special:Layout Guide', false, true]]);
  await page.click('#spl-expand-all', { force: true });
  expect(await page.textContent('#spl-link-count'), '[지킴] 뱃지 수').toBe('0');
  expect(errs, errs.join(' | ')).toEqual([]);
});
