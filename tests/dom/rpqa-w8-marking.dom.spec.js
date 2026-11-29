/* rpqa-w8-marking.dom.spec.js — 0.9.14 우측패널 검수 g2 «0.9.13 감» 줄 · 마킹·빛·화살표 스티커(탑 out-g2.md · 갈래 w8)
 *   E5  g2#5  마킹 «위치» 단추 넷 한 줄(3+1 두 줄 0)
 *   E6  g2#6  마킹 «라벨 크기» 늘 보이는 슬라이더 0(숫자 칸 하나)
 *   E14 g2#14 빛 세기·퍼짐·불투명도·갈래 슬라이더 0 · 세기·불투명도 단위 %
 *   E18 g2#18 화살표 «종류» 단추 넷 한 줄
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-w8-marking.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function sticker(page, opts) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (opts) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('.sticker-block')); window.addStickerBlock(opts);
    const b = [...document.querySelectorAll('.sticker-block')].find((x) => !before.has(x)); if (!b) throw new Error('새 스티커 없음');
    window.__b = b; window.showStickerProperties(b);
  }, opts);
  return errs;
}
const oneRow = (page, id) => page.evaluate((id) => { const bs = [...document.querySelectorAll('#' + id + ' button')];
  return { n: bs.length, tops: [...new Set(bs.map((b) => Math.round(b.getBoundingClientRect().top)))].length, h: Math.round(document.getElementById(id).getBoundingClientRect().height) }; }, id);

test('E5 마킹 위치 단추 한 줄', async ({ page }) => {
  const errs = await sticker(page, { count: '1', x: 500, y: 300 });
  const r = await oneRow(page, 'stk-count-label-pos');
  console.log('E5', JSON.stringify(r));
  expect(r.n).toBe(4);
  expect(r.tops, `줄 수(높이 ${r.h})`).toBe(1);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('E6 마킹 라벨 크기 슬라이더 0', async ({ page }) => {
  const errs = await sticker(page, { count: '1', x: 500, y: 300 });
  const r = await page.evaluate(() => { const s = document.querySelector('.prop-section[data-sec="typography"]');
    return { range: s.querySelectorAll('input[type="range"]').length, num: !!document.getElementById('stk-count-label-size-num') }; });
  console.log('E6', JSON.stringify(r));
  expect(r.range).toBe(0);
  expect(r.num).toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('E14 빛 슬라이더 0 · 단위', async ({ page }) => {
  const errs = await sticker(page, { shape: 'glow', fxKind: 'star' });
  const r = await page.evaluate(() => ({ range: document.querySelectorAll('#stk-glow-section input[type="range"]').length,
    unit: Object.fromEntries(['stk-glow-int-num', 'stk-glow-op-num'].map((id) => [id, document.getElementById(id)?.parentElement.querySelector('.prop-unit')?.textContent.trim() || ''])) }));
  console.log('E14', JSON.stringify(r));
  expect(r.range).toBe(0);
  expect(r.unit).toEqual({ 'stk-glow-int-num': '%', 'stk-glow-op-num': '%' });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('E18 화살표 종류 단추 한 줄', async ({ page }) => {
  const errs = await sticker(page, { shape: 'arrow', x1: 100, y1: 200, x2: 400, y2: 260 });
  const r = await oneRow(page, 'stk-arrow-kind');
  console.log('E18', JSON.stringify(r));
  expect(r.n).toBe(4);
  expect(r.tops, `줄 수(높이 ${r.h})`).toBe(1);
  expect(errs, errs.join('\n')).toEqual([]);
});
