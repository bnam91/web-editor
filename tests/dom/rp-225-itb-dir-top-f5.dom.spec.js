/* rp-225-itb-dir-top-f5.dom.spec.js — 우측패널 RP-TOP15 #225(T2-15400-1-3) 빨 먼저 · 시험 손 f5 ≠ 고친 손 f6 · 앱 0 · ng df1ab98df 위
 *   아이콘글 Direction = Content 절 맨 위 — 절 안 보이는 칸(input·select·button · 절 머리 빼고) 가운데 Direction 줄 것이 맨 앞
 *   자리 = prop-text-template.js:313 sec('content', … + _itbDir …) 차례 */
const { test, expect } = require('@playwright/test');
const { openBlock, raf } = require('./_golden0915.js');
/* 장면 = C7 10 줄과 같은 문(addIconTextBlock() · 루트 .icon-text-block) · 첫 줄 = 꼴 실측(f4 탐침: .text-block 아님) */
async function openItb(page) {
  await openBlock(page, 'addIconTextBlock()', 'icon-text-block'); await raf(page);
  const m = await page.evaluate(() => { const b = window.__gT; return { root: b ? `${b.tagName}.${b.className}` : null, id: b?.id ?? null, inner: b ? [...b.querySelectorAll('[class*="text-block"]')].slice(0, 3).map((e) => e.className) : [], dir: !!document.querySelector('#panel-right #itb-dir-group'), size: !!document.querySelector('#panel-right #itb-icon-size-number') }; });
  console.log('ITB-SHAPE', JSON.stringify(m));
  expect(m.root, '[전제] 아이콘글 블럭 생김').not.toBeNull();
  return m;
}

test('#225 아이콘글 Direction = Content 절 맨 위', async ({ page }) => {
  await openItb(page);
  const r = await page.evaluate(() => { const g = document.querySelector('#panel-right #itb-dir-group'); if (!g) return null;
    const sec = g.closest('.prop-section[data-sec]'), row = g.closest('.prop-row') || g;
    const ctl = [...sec.querySelectorAll('input, select, button, [role="button"]')].filter((e) => e.getClientRects().length && !e.closest('.prop-sec-head') && !row.contains(e));
    const before = ctl.filter((e) => row.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING).map((e) => e.id || e.className.toString().slice(0, 40));
    return { sec: sec.dataset.sec, before }; });
  expect(r, '[전제] Direction 단추 무리(#itb-dir-group) 있음').not.toBeNull();
  expect.soft(r.sec, '★Direction = Content 절 안').toBe('content');
  expect.soft(r.before, '★Content 절에서 Direction 줄 앞 보이는 칸 0(맨 위 · #225)').toEqual([]);
});
