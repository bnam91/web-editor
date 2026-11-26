/* spacing-kids-sig.dom.spec.js — 시트 0.9.13 MCP-EDIT-TRIGGERS-SPACING-AUDIT-GAP-01 · 렌더러 쪽 판정 재료
 * window.readSectionKidsSig() = 섹션마다 «직속 자식(흐름 안) id · 줄/프레임 자식 타입» 한 줄.
 * MCP 가 히스토리 전후로 이 값을 비교해 «블럭을 넣거나 지운 섹션»에만 갭 감수를 건다(mcp-server.js _noteSeq).
 * K1 값만 고친 updateComparisonBlock(MCP update_comparison_block 이 부르는 그 함수) = 서명 무변
 * K2 블럭 넣기 = 그 섹션 서명만 바뀜 · 옆 섹션 무변  K3 블럭 지우기 = 그 섹션 서명 바뀜
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1400, height: 1000 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); await window.addSection();
    const [a, b] = [...c.querySelectorAll('.section-block')];
    window.selectSection(a); window._activeFrame = null;
    const r = window.addComparisonBlock({ sectionId: a.id });
    const cmp = (r && r.blockId) || a.querySelector('.comparison-block')?.id;
    return { a: a.id, b: b.id, cmp };
  });
  return { errs, ...ids };
}
const sig = (page) => page.evaluate(() => (typeof window.readSectionKidsSig === 'function' ? window.readSectionKidsSig() : 'no-fn'));

test('K1 값만 고친 updateComparisonBlock — 서명 무변', async ({ page }) => {
  const { errs, a, cmp } = await scene(page);
  expect(cmp, '[전제] 비교 블럭').toBeTruthy();
  const s0 = await sig(page);
  expect(typeof s0, 'readSectionKidsSig 있음').toBe('object');
  expect(s0[a], '[전제] 서명에 비교 블럭 줄(직속 자식 = row · 줄 자식 타입 comparison)').toContain('[comparison]');
  const r = await page.evaluate((cmp) => window.updateComparisonBlock(cmp, { columnPatch: [{ index: 0, title: '일반 제품' }] }), cmp);
  expect(r && r.ok !== false, `update ${JSON.stringify(r)}`).toBe(true);
  expect(await sig(page)).toEqual(s0);
  expect(errs).toEqual([]);
});

test('K2 블럭 넣기 — 그 섹션 서명만 바뀜', async ({ page }) => {
  const { errs, a, b } = await scene(page);
  const s0 = await sig(page);
  await page.evaluate((b) => { window.deselectAll?.(); window.selectSection(document.getElementById(b)); window._activeFrame = null; window.addTextBlock('body', { content: '새 글' }); }, b);
  const s1 = await sig(page);
  expect(s1[b], '넣은 섹션 B').not.toEqual(s0[b]);
  expect(s1[a], '안 건드린 섹션 A').toEqual(s0[a]);
  expect(errs).toEqual([]);
});

test('K3 블럭 지우기 — 그 섹션 서명 바뀜', async ({ page }) => {
  const { errs, a, cmp } = await scene(page);
  const s0 = await sig(page);
  await page.evaluate((cmp) => { const el = document.getElementById(cmp); (el.closest('.section-inner > *') || el).remove(); }, cmp);   // 지우기 = 직속 자식 하나가 빠진다(입구는 상관없음 · 서명만 잰다)
  expect((await sig(page))[a]).not.toEqual(s0[a]);
  expect(errs).toEqual([]);
});
