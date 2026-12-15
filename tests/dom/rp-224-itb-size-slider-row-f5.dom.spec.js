/* rp-224-itb-size-slider-row-f5.dom.spec.js — 우측패널 RP-TOP15 #224(T2-15400-1-2) 빨 먼저 · 시험 손 f5 ≠ 고친 손 f6 · 앱 0 · ng df1ab98df 위
 *   아이콘글 Icon size 한 줄 = [라벨 | 슬라이더 | 숫자] = 카탈로그 sliderRowHTML 꼴(_helpers.js:717 · .prop-row > span.prop-label + input.prop-slider[range] + input.prop-number#itb-icon-size-number)
 *   숫자 칸 id·범위 그대로 · [지킴] 숫자 칸 바꾸면 아이콘 크기 바뀜(기능 누락 0) */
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

test('#224 아이콘글 Icon size = 라벨·슬라이더·숫자 한 줄(sliderRowHTML 꼴)', async ({ page }) => {
  await openItb(page);
  const r = await page.evaluate(() => { const n = document.querySelector('#panel-right #itb-icon-size-number'); if (!n) return null;
    const row = n.closest('.prop-row');
    const kids = row ? [...row.children].filter((e) => e.getClientRects().length).map((e) => e.matches('span.prop-label') ? 'label' : e.matches('input[type="range"].prop-slider') ? 'slider' : e === n ? 'number' : (e.tagName + '.' + String(e.className).slice(0, 30))) : [];
    const sl = row?.querySelector('input[type="range"]');
    return { kids, label: row?.querySelector('.prop-label')?.textContent.trim() ?? null, range: sl ? [sl.min, sl.max] : null, nrange: [n.min, n.max] }; });
  expect(r, '[전제] 아이콘 크기 숫자 칸(#itb-icon-size-number) 있음').not.toBeNull();
  expect.soft(r.kids, '★한 .prop-row = 라벨 · 슬라이더 · 숫자(sliderRowHTML 꼴 · #224)').toEqual(['label', 'slider', 'number']);
  expect.soft(r.range, '★슬라이더 범위 = 숫자 칸 범위').toEqual(r.nrange);
  expect.soft(r.label, '★줄 라벨 «Icon size»').toBe('Icon size');
  await page.evaluate(() => { const n = document.querySelector('#panel-right #itb-icon-size-number'); n.value = '60'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
  await raf(page);
  expect(await page.evaluate(() => window.iconTextIconSizeOf?.(window.__gT)), '[지킴] 숫자 칸 60 → 아이콘 크기 60(기능 누락 0)').toBe(60);
});
