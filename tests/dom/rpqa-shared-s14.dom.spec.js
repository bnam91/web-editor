/* rpqa-shared-s14.dom.spec.js — 0.9.14 우측패널 검수 공용 S14(탑 브리프 더함 · asks A1 «공용 필요» · g1 typo#17)
 *   S14 줄 모드 말풍선 — line-host _hideBlockTypo 가 Fill 절을 통째 숨김 → «글자색 칸만» 숨김 · 말풍선 배경 = Fill 슬롯(below · bubble-bg)에 남아 보인다
 *         (A1 판정 «Fill = 배경» · 태그 배경 tag-bg 슬롯과 같은 꼴 · id bubble-bg-* · 값 --bubble-bg 그대로)
 *   [지킴] 줄 모드 — 블럭 글꼴(Typography) 절은 그대로 숨김 · 줄 없음 말풍선 — 배경 칸 값 바꾸면 --bubble-bg(배선 그대로)
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s14.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
/* ★기대 바뀜(366 C 차례 5 · 현빈 13113 · 근거 지디 차례 5 판정 · 탑) — 말풍선 줄 절(#ln-line-panel)·comp 칸은 Component 탭 · Fill·Appearance 등은 Design 탭 · 탭 줄 없는 패널(챗 등)엔 아무 일 0 */
const rpTabIf = async (page, k) => { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && !(await t.isDisabled()) && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); } };

async function open(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    window.addSpeechBubbleBlock('left'); const b = [...sec.querySelectorAll('.speech-bubble-block')].pop();
    window.deselectAll?.(); window.selectBlock(b.id); return b.id;
  });
  await expect(page.locator('#bubble-bg-hex'), '[전제] 배경 칸').toBeAttached();
  return { errs, id };
}
const shown = (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); return !!e && !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length); }, sel);

test('S14 줄 모드 말풍선 — Fill 절에 배경 칸이 보이고 글자색 칸만 숨는다', async ({ page }) => {
  const { errs, id } = await open(page);
  await rpTabIf(page, 'component');   // ★기대 바뀜(366 C 차례 5 · 13113) — 줄 추가 = Component
  await page.locator('#grd-line-add-kind').selectOption('h2');
  await expect.poll(() => page.evaluate((id) => JSON.parse(document.getElementById(id).dataset.lines || '[]').length, id), '[전제] 줄 모드').toBeGreaterThan(1);
  await page.evaluate((id) => { window.deselectAll?.(); window.selectBlock(id); }, id);
  await expect(page.locator('#bubble-bg-hex')).toBeAttached();
  await rpTabIf(page, 'component');   // ★기대 바뀜(⑥-d ① 7dc0e6379 · 13590) — 배경 칸(bubble-bg) = Component special «Bubble» · 글자색·글꼴 = Design 절(아래서 Design 으로)
  const r = await page.evaluate(() => ({ sec: document.getElementById('bubble-bg-hex').closest('.prop-section[data-sec]')?.dataset.sec || '',
    slot: document.getElementById('bubble-bg-hex').closest('.ui-fill-slot')?.dataset.slotKind || '' }));
  console.log('S14', JSON.stringify(r));
  expect(r.sec, '배경 칸 = Component Bubble 절').toBe('special');   // ★기대 바뀜(⑥-d ① 7dc0e6379 · 13590)
  expect(r.slot, 'Fill 슬롯 밖(bubble-bg 칸 = Component Bubble 절 · Fill 부품 슬롯 아님)').toBe('');   // ★기대 바뀜(a7dfa34db «태그·말풍선 배경색 = Component» · 지디 261209 · 13590) — 옛 «Fill 슬롯 bubble-bg»
  expect(await shown(page, '#bubble-bg-hex'), '★줄 모드에도 배경 칸 보임').toBe(true);
  await rpTabIf(page, 'design');   // ★기대 바뀜(⑥-d ① 7dc0e6379 · 13590) — 글자색·글꼴 칸은 Design 절
  expect(await shown(page, '#txt-color-hex'), '글자색 칸 숨김(줄마다 인라인 값)').toBe(false);
  expect(await shown(page, '#txt-font-picker'), '[지킴] 블럭 글꼴 절 숨김').toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S14 [지킴] 줄 없음 말풍선 — 배경 칸 = --bubble-bg', async ({ page }) => {
  const { errs, id } = await open(page);
  await rpTabIf(page, 'component');   // ★기대 바뀜(⑥-d ① 7dc0e6379 · 13590) — 말풍선 배경 = Component Bubble
  await page.fill('#bubble-bg-hex', '336699'); await page.press('#bubble-bg-hex', 'Enter');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).style.getPropertyValue('--bubble-bg').trim().toLowerCase(), id)).toBe('#336699');
  await rpTabIf(page, 'design');   // ★기대 바뀜(⑥-d ① 7dc0e6379 · 13590) — 글자색 칸 = Design
  expect(await shown(page, '#txt-color-hex'), '줄 없음 = 글자색 칸 보임').toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});
