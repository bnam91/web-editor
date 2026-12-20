/* rp-223-itb-dir-svg-f5.dom.spec.js — 우측패널 RP-TOP15 #223(T2-15400-1-1) 빨 먼저 · 시험 손 f5 ≠ 고친 손 f6 · 앱 0 · ng df1ab98df 위
 *   아이콘글 Direction 단추 = 간단 svg(보이는 글 «가로/세로» 0) · 뜻 = title · data-dir 둘(horizontal·vertical) 그대로(기능 누락 0)
 *   자리 = prop-text-template.js _itbDir(175-187) */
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

test('#223 아이콘글 Direction 단추 = svg 만 · 글 0 · title 있음', async ({ page }) => {
  await openItb(page);
  const r = await page.evaluate(() => [...document.querySelectorAll('#panel-right #itb-dir-group [data-dir]')].map((b) => ({ dir: b.dataset.dir, svg: !!b.querySelector('svg'), text: b.textContent.trim(), title: !!(b.getAttribute('title') || b.getAttribute('aria-label')) })));
  expect(r.map((x) => x.dir).sort(), '[전제] Direction 단추 둘(horizontal·vertical) 있음').toEqual(['horizontal', 'vertical']);
  expect.soft(r.filter((x) => !x.svg).map((x) => x.dir), '★단추마다 svg').toEqual([]);
  expect.soft(r.filter((x) => x.text).map((x) => `${x.dir}:«${x.text}»`), '★단추 보이는 글 0(간단 svg · #223)').toEqual([]);
  expect.soft(r.filter((x) => !x.title).map((x) => x.dir), '★뜻 = title(또는 aria-label) 있음').toEqual([]);
});
