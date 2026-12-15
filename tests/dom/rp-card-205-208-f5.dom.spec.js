/* rp-card-205-208-f5.dom.spec.js — 우측패널 RP-TOP15 #205(T1-15360-6-1)·#208(T1-15360-6-4) 빨 먼저 · 시험 손 f5 ≠ 고친 손 s0fill · 앱 0 · ng df1ab98df 위
 *   몸 = f4 d78994310 t1-15366-s0pos-f4 의 6-1·6-4 그대로(단언 지움 0) · 7-7(#215) 은 다른 줄이라 안 실음
 *   #205 31 카드 «Image background» 체크 밑 prop-hint 뺌 · 뜻 «Image fills the card, label on top» = 체크(또는 그 label) title
 *   #208 31 카드 Fill 그라데이션 넷째 프리셋(data-graddir="") 글 «半» → 한자 0(있는 아이콘 또는 글)
 * 실행: npx playwright test -c tests/dom/playwright.dom.config.js rp-card-205-208-f5 --workers=1 --retries=0 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const CARD_WHY = 'Image fills the card, label on top';

test('#205 6-1 31 카드 — «이미지 배경» 체크 밑 힌트 0 · 뜻 = 체크 title', async ({ page }) => {
  await openBlock(page, 'addCanvasBlock()', 'canvas-block'); await raf(page);
  const r = await page.evaluate((why) => { const P = document.getElementById('panel-right'), c = P.querySelector('#cvb-imgbg-toggle');
    if (!c) return null;
    const row = c.closest('.prop-row'), hints = [...P.querySelectorAll('.prop-hint')];
    return { blocked: c.getAttribute('aria-disabled') === 'true', afterRow: row && row.nextElementSibling?.matches('.prop-hint') ? row.nextElementSibling.textContent.trim() : null,
      sameText: hints.filter((h) => h.textContent.trim() === why).length, titles: [c.getAttribute('title'), c.closest('label')?.getAttribute('title') ?? null] }; }, CARD_WHY);
  expect(r, '[전제] 31 «이미지 배경» 체크(#cvb-imgbg-toggle) 있음').not.toBeNull();
  expect(r.blocked, '[전제] 기본 카드 = 체크 안 막힘(까닭 title 자리 아님)').toBe(false);
  expect.soft({ afterRow: r.afterRow, sameText: r.sameText }, '★체크 밑 prop-hint 뺌(현빈 15366 · 6-1)').toEqual({ afterRow: null, sameText: 0 });
  expect.soft(r.titles, `★뜻 = 체크(또는 그 label) title «${CARD_WHY}»`).toContain(CARD_WHY);
});

test('#208 6-4 31 카드 — Fill 그라데이션 단색 프리셋 글 한자 0', async ({ page }) => {
  await openBlock(page, 'addCanvasBlock()', 'canvas-block'); await raf(page);
  const t = await page.evaluate(() => { const b = document.querySelector('#panel-right .cvb-grad-preset[data-graddir=""]'); return b ? b.textContent.trim() : null; });
  expect(t, '[전제] 31 단색 프리셋(.cvb-grad-preset[data-graddir=""]) 있음').not.toBeNull();
  expect.soft(/\p{Script=Han}/u.test(t), `★단색 프리셋 글 «${t}» 한자 0(현빈 15366 · 6-4 · 있는 아이콘 또는 글)`).toBe(false);
});
