/* rp-238-bubble-radius-f5.dom.spec.js — 우측패널 RP-NEXT15 #238(T2-15510-10 «말풍선 라디우스 조절 기능 없음») 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f6 · 앱 0 · train c2ad9aff0 위로 이음(261219 · 지디 판 ⓐ 새 키 하나 + 모서리별 단추 흐림·까닭 · 고칠 손 f7)
 *   자리(짐작 · 집 표준) = Design 탭 Appearance 절 «Corner radius» 칸(_appearance-section.js appearanceSectionHTML radius · data-field="appearance-radius")
 *   ★모서리 따로 단추(Appearance 끝 슬롯) = 흐림(aria-disabled) + 까닭 title(공용 흐림 글 상수 · aria-label 과 같음)
 *   [지킴] 키 없는 옛 문서 = 고르고 풀기 저장 바이트 같음
 *   [지킴] 그 칸 24 → 말풍선 몸(.tb-bubble) computed border-top-left-radius 24px(렌더러 읽음) */
const { test, expect } = require('@playwright/test');
const { openBlock, raf } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');

/* [지킴] 키 없는 옛 문서 = 고르고 풀기만 해도 저장 바이트 같음(지디 261219 · 새 키는 손댄 때만) */
async function bytesSame(page) {
  const s0 = await page.evaluate(() => { window.deselectAll(); return window.serializeProject(); });
  await page.evaluate(() => { const b = window.__gT; if (window.selectBlock) window.selectBlock(b); else b.click(); });
  await raf(page);
  return page.evaluate((a) => { window.deselectAll(); return a === window.serializeProject(); }, s0);
}
test('#238 말풍선 = Appearance Corner radius 칸 있음 · 바꾸면 몸 모서리 바뀜', async ({ page }) => {
  const errs = await openBlock(page, "addSpeechBubbleBlock('left')", 'text-block'); await raf(page);
  await rpTab(page, 'design'); await raf(page);
  const m = await page.evaluate(() => { const b = window.__gT, bub = b?.querySelector('.tb-bubble');
    return { root: b ? `${b.tagName}.${b.className}` : null, bubble: !!bub, secs: [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter((s) => s.getClientRects().length).map((s) => s.dataset.sec),
      app: [...document.querySelectorAll('#panel-right [data-part="appearance"] [data-field]')].map((e) => e.dataset.field), r0: bub ? getComputedStyle(bub).borderTopLeftRadius : null }; });
  console.log('BUB-SHAPE', JSON.stringify(m));
  expect(m.bubble, '[전제] 말풍선 몸(.tb-bubble) 있음').toBe(true);
  const n = page.locator('#panel-right [data-field="appearance-radius"] input[type="number"]');
  await expect(n, '★말풍선 Corner radius 칸(Appearance · data-field=appearance-radius) 하나(#238)').toHaveCount(1);
  await expect.soft(n, '★그 칸 보임').toBeVisible();
  expect.soft(await n.evaluate((e) => e.disabled || e.getAttribute('aria-disabled') === 'true' || !!e.closest('[aria-disabled="true"]')), '★그 칸 살아 있음(흐림 0)').toBe(false);
  const cb = page.locator('#panel-right [data-part="appearance"] [data-part="end-slot"]');
  await expect.soft(cb, '★모서리 따로 단추 하나').toHaveCount(1);
  if (await cb.count()) { const st = await cb.evaluate((e) => ({ dis: e.getAttribute('aria-disabled'), title: (e.getAttribute('title') || '').trim(), label: (e.getAttribute('aria-label') || '').trim() }));
    expect.soft(st.dis, '★모서리 따로 단추 = 흐림(aria-disabled true)').toBe('true');
    expect.soft(st.title.length > 0 && st.title === st.label, `★흐림 까닭 title(공용 상수 · aria-label 같음 · 지금 ${JSON.stringify(st)})`).toBe(true); }
  await n.fill('24'); await n.dispatchEvent('input'); await n.dispatchEvent('change');
  await expect.poll(() => page.evaluate(() => getComputedStyle(window.__gT.querySelector('.tb-bubble')).borderTopLeftRadius), { message: '[지킴] 칸 24 → 말풍선 몸 모서리 24px' }).toBe('24px');
  await page.evaluate(() => window.deselectAll());
});
test('#238 [지킴] 키 없는 옛 문서 = 고르고 풀기 저장 바이트 같음', async ({ page }) => {
  const errs = await openBlock(page, "addSpeechBubbleBlock('left')", 'text-block'); await raf(page);
  expect(await bytesSame(page), '[지킴] 옛 문서 바이트 무변').toBe(true);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
