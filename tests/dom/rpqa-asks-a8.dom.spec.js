/* rpqa-asks-a8 — 판정 A8(지디 261128 · g1#8·#9) 태그 — 패널을 다시 그리지 않는 «타입 바꿈» 길(prop-text-wireup-type)
 *   T1 Body → Label: ★기대 바뀜(현빈 12768 Q4 (나)) 글 좌우패딩(블럭 바깥) 보임 그대로(옛 A8 = 숨김) · 태그 좌우 보임 = Kind 절 · Tag Style = Kind 절(★327 · 옛 Appearance) · Label → Body: 좌우패딩 보임
 *   (템플릿 꼴 = tests/unit/rpqa-asks-a8.test.mjs)
 */
const { test, expect } = require('@playwright/test');
const { pickTextKind } = require('./_text-kind.js');   // #364 ⓑ — 글 꼴 바꾸기 손(칩 누름 | select 고름 · f7 머지 뒤 칩 갈래 지움)
const { bootApp } = require('./_root-harness.js');
const { rpTab, showComp } = require('./_comp-tab.js');   // 차례 5 Component 틀 공용 도우미(Design 숨음 + Component 보이고 눌림 · 지디 C7 조건)
/* ★기대 바뀜(차례 5 · pos ad894f04b — Type 띠(kind) = Design 숨김 · Component 에서만): 타입 단추 = «Design 숨음 + Component 보이고 눌림» 단언 뒤 누름 → Design 으로 돌아옴(뒤 칸은 옛 길 그대로) */
const typeClick = async (page, sel) => { await (await showComp(page, sel, { what: `타입 단추 ${sel}` })).click(); await rpTab(page, 'design'); };

test('A8 T1 타입 바꿈 — 태그 = 글 좌우패딩 숨김 · Tag Style = Kind', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection();
    window.deselectAll(); window.selectSection(sec); window.addTextBlock('body'); window.selectBlock([...document.querySelectorAll('#canvas .text-block')].pop().id);
  });
  await page.waitForSelector('#type-section', { state: 'attached' });   // #364 ⓑ — 칩 대신 절
  /* ★기대 바뀜(366 L 글 패딩 · 탑 OK): 옛 그릇 #txt-ph-wrap.hidden → 표준 꼴 좌우 칸(txt-ph · data-ph) 안 보임 · 뜻 그대로(태그 = 글 좌우패딩 숨김) */
  const read = () => page.evaluate(() => ({ ph: !document.getElementById('txt-ph-number')?.getClientRects().length, padx: getComputedStyle(document.getElementById('txt-label-padx-wrap')).display !== 'none',
    style: document.getElementById('label-style-section')?.closest('.prop-section[data-sec]')?.dataset.sec ?? null }));
  await pickTextKind(page, 'tb-label');
  expect(await read(), 'Label').toEqual({ ph: false, padx: true, style: 'kind' });   // ★기대 바뀜(327 · 지디·탑 261201): Tag Style = Kind 절 «Style» 드롭다운 · ★기대 바뀜(현빈 12768 Q4 (나)): 태그도 글 좌우패딩(블럭 바깥) 보임 — 옛 ph: true(숨음)
  expect(await page.evaluate(() => document.getElementById('txt-label-padx-number').closest('.prop-section[data-sec]')?.dataset.sec), '★기대 바뀜(12768) 태그 좌우(알약 안쪽) = Kind(Component)').toBe('kind');
  await pickTextKind(page, 'tb-body');
  expect((await read()).ph, 'Body = 좌우패딩 보임').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});
