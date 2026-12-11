/* rpqa-shared2-s14.dom.spec.js — 0.9.14 우측패널 검수 공용 S14 잔여(RPQA-G1-BUBBLE-01 · 미카사 29판 ◑3/4 · 탑 판정)
 *   S14 블럭 고유 글자색이 Fill 에 남음 — 채팅 «좌측/우측 글자»(chb-color-left/right) · 단순카드 «제목/설명 색»(cvb-title/desc-color)
 *         → Fill 밖 «Selection Colors» 절(지디 A11 선례 · A1 «글자색은 Fill 아님») · 공용 부품 selectionColorsSectionHTML
 *   [지킴] 배경 칸은 Fill 그대로 · id·키·배선 무변(hex Enter → 같은 dataset 키)
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared2-s14.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');   // ⑥ f6 켬(13590) — 칸마다 탭
const RPTF_TAB = { "#chb-color-left-hex": 'component', "#cvb-title-color-hex": 'component' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 612edbddf) · 없는 셀렉터 = undefined → 빨강

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec); window.__sec = sec; });
  return errs;
}
const where = (page, ids) => page.evaluate((ids) => Object.fromEntries(ids.map((id) => { const s = document.getElementById(id)?.closest('#panel-right .panel-body > .prop-section[data-sec]');
  return [id, s ? s.dataset.sec + ':' + (s.querySelector('.prop-sec-title-text, .prop-section-title')?.textContent.trim() || '') : null]; })), ids);
const enter = async (page, id, v) => { await rpTabFor(page, '#' + id, RPTF_TAB['#' + id]); /* ★기대 바뀜(⑥ f6 · 13590 · p6x) — 칸 = Component special */ await page.fill('#' + id, v); await page.press('#' + id, 'Enter'); };

test('S14 채팅 — 좌측/우측 글자 = Selection Colors · 배경 = Fill', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addChatBlock({ messages: [{ text: 'a', align: 'left' }, { text: 'b', align: 'right' }] }); const b = window.__sec.querySelector('.chat-block'); window.deselectAll?.(); window.selectBlock?.(b.id); window.__b = b; });
  await page.waitForSelector('#chb-color-left-hex', { state: 'attached' });
  const r = await where(page, ['chb-color-left-hex', 'chb-color-right-hex', 'chb-bg-left-hex', 'chb-bg-right-hex']);
  console.log('S14 chat', JSON.stringify(r));
  expect([r['chb-color-left-hex'], r['chb-color-right-hex']], '★글자색 = Selection Colors').toEqual(['special:Chat', 'special:Chat']);   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — f6: 채팅 글자색 = Component special «Chat»
  expect([r['chb-bg-left-hex'], r['chb-bg-right-hex']].map((s) => s && s.split(':')[0]), '[지킴] 배경 = Fill').toEqual(['fill', 'fill']);
  await enter(page, 'chb-color-left-hex', '123456');
  await expect.poll(() => page.evaluate(() => (window.__b.dataset.colorLeft || '').toLowerCase())).toContain('123456');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S14 단순카드 — 제목/설명 색 = Selection Colors · 글 배경 = Fill', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { const made = window.makeCanvasBlock({ cardMode: 'simple' }); (window.__sec.querySelector('.section-inner') || window.__sec).appendChild(made.row); window.rebindAll?.(); window.deselectAll?.(); window.selectBlock?.(made.block.id); window.__b = made.block; });
  await page.waitForSelector('#cvb-title-color-hex', { state: 'attached' });
  const r = await where(page, ['cvb-title-color-hex', 'cvb-desc-color-hex', 'cvb-textbg-hex']);
  console.log('S14 card', JSON.stringify(r));
  expect([r['cvb-title-color-hex'], r['cvb-desc-color-hex']], '★글자색 = Selection Colors').toEqual(['special:Card', 'special:Card']);   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — f6: 심플카드 제목·설명 색 = Component special «Card»
  expect((r['cvb-textbg-hex'] || '').split(':')[0], '[지킴] 글 배경 = Fill').toBe('fill');
  await enter(page, 'cvb-title-color-hex', '654321');
  await expect.poll(() => page.evaluate(() => (window.__b.dataset.titleColor || '').toLowerCase())).toContain('654321');
  expect(errs, errs.join('\n')).toEqual([]);
});
