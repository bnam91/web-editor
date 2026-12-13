/* find-by-text-reds.dom.spec.js — «글로 찾기» 회귀 빨 시험 둘(f4 · 지디 FIND-BY-TEXT 판 · 탑 261213 · 앱 0 · 바탕 train 63e0cfe4c)
 *   근거 = srv FIND-BY-TEXT-s0pos.md d6435cc9 §A · 고침 = 글 대신 id/data 로 찾기(새 px·토큰 0)
 *   F1 prop-graph.js:479 — 방사형 «반지름» 줄 data-own="special:Radial" 잃음(graph-radial.js:118 줄 꼴 바뀜 · .replace 가 «<div class="prop-row" title="스테이지…» 를 못 찾음) · 고침 s0fill
 *   F2 prop-vector.js:104 — 외곽선 못 그리는 벡터 Stroke 머리 ＋ = 까닭 title · aria-disabled · 흐림 잃음(af7e41b14 · .replace('title="Stroke 추가"') 가 «Add stroke» 를 못 찾음) · 고침 pos
 *   ★지금 앱 = 빨이 맞음 · 양성대조 = 같은 자리 «받는 꼴»(F1 = 다른 줄은 data-own 안 붙음 · F2 = 그릴 수 있는 벡터는 ＋ 살아 있음) */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function radialGraph(page) {
  await openBlock(page, 'addGraphBlock()', 'graph-block');
  const s = page.locator('#grb-type');
  if (await s.count() && await s.evaluate((e) => e.tagName === 'SELECT')) await s.selectOption('radial'); else await page.locator('#grb-type-radial').click();
  await page.waitForFunction(() => !!document.querySelector('#panel-right #grb-radial-radius-number'), null, { timeout: 15000 });
  await rpTab(page, 'component'); await raf(page);
}

test('F1 방사형 반지름 줄 = data-own="special:Radial"(prop-graph:479 · 글로 찾기 회귀)', async ({ page }) => {
  await radialGraph(page);
  const r = await page.evaluate(() => {
    const n = document.querySelector('#panel-right #grb-radial-radius-number');
    const own = n?.closest('[data-own]')?.getAttribute('data-own') ?? null;
    const row = n?.closest('.prop-row, [data-slot="number"]');
    return { has: !!n, own, rowOwn: row?.getAttribute('data-own') ?? null };
  });
  expect(r.has, '[전제] #grb-radial-radius-number 있음(방사형)').toBe(true);
  expect.soft(r.own, '★반지름 줄 소유 = special:Radial(모서리 radius → Appearance 아님)').toBe('special:Radial');
});

const SVG_MASK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><defs><mask id="m"><rect width="10" height="10" fill="#fff"/></mask></defs><rect width="10" height="10" fill="#f00" mask="url(#m)"/></svg>';
const SVG_OK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#f00"/></svg>';
const strokeHead = (page) => page.evaluate(() => {
  const b = [...document.querySelectorAll('#canvas .vector-block')].pop();
  const cb = document.querySelector('#panel-right #vb-stroke-on');
  const lab = cb?.closest('.prop-sec-add');
  return { why: window.vectorOutlineWhy?.(b) ?? null, has: !!cb, title: lab?.getAttribute('title') ?? null, aria: lab?.getAttribute('aria-disabled') ?? null, dis: !!cb?.disabled };
});

for (const [name, svg, blocked] of [['마스크 SVG(못 그림)', SVG_MASK, true], ['평범 SVG(양성대조 · 그림)', SVG_OK, false]]) {
  test(`F2 벡터 Stroke 머리 ＋ — ${name}`, async ({ page }) => {
    await openBlock(page, `window.addVectorBlock(${JSON.stringify(svg)}, { w: 80, h: 80 })`, 'vector-block');
    await rpTab(page, 'design'); await raf(page);
    const r = await strokeHead(page);
    expect(r.has, '[전제] #vb-stroke-on(Stroke 머리 ＋ 체크) 있음').toBe(true);
    if (blocked) {
      expect(r.why, '[전제] vectorOutlineWhy = 까닭 한 줄(마스크)').toBeTruthy();
      expect.soft([r.title, r.aria, r.dis], '★못 그리는 벡터 ＋ = 까닭 title · aria-disabled · 체크 disabled').toEqual([r.why, 'true', true]);
    } else {
      expect(r.why, '[전제] 그릴 수 있는 벡터(까닭 없음)').toBe('');
      expect([r.aria, r.dis], '양성대조: ＋ 살아 있음').toEqual([null, false]);
    }
  });
}
