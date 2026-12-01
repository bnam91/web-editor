/* rpqa-q325-height-max.dom.spec.js — 0.9.14_t1 325 HEIGHT-MAX-5000-01 (현빈 11577 · 탑 t1 ②)
 *   섹션 Height 입력 상한 20000 → 5000(section-pin MAX_H · prop-section 칸 max · 끌기 max) · 옛 문서 5000 넘는 높이는 읽을 때 안 깎음(바이트 무변).
 *   쓰는 곳 전수(그 밖 20000 = SVG·폴링 등 높이 아님 · import-figma-json 은 바깥 JSON 읽기라 손 0 · 섹션 아래 손잡이는 상한 없음 그대로).
 *   ★빨강 기대(바탕 f4c02dff5): R1(99999 → 20000). R2 = 지킴(바탕도 초록). 셋업 = section-height-input-1114 와 같은 장면. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const SECS = `
<div class="section-block" id="hA" data-section="1" data-name="A" style="background:#ffffff">
  <div class="section-hitzone"><span class="section-label">A</span></div>
  <div class="section-inner">
    <div class="row" id="hR1"><div class="text-block" id="hT1" style="height:120px;overflow:hidden"><p style="margin:0">위</p></div></div>
    <div class="row" id="hR2"><div class="text-block" id="hT2" style="height:400px;background:#ff00aa"><p style="margin:0">아래</p></div></div>
  </div>
</div>
<div class="section-block" id="hB" data-section="2" data-name="B" style="background:#eeeeee">
  <div class="section-hitzone"><span class="section-label">B</span></div>
  <div class="section-inner"><div class="gap-block" data-type="gap" style="height:200px"></div></div>
</div>`;

async function setup(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((html) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.();
    window.clearHistory?.();
    window.__push = 0; const op = window.pushHistory; window.pushHistory = function () { window.__push++; return op?.apply(this, arguments); };
    window.showSectionProperties(document.getElementById('hA'));
  }, SECS);
  await page.waitForFunction(() => document.getElementById('sec-height-value')?.dataset.secId === 'hA' && document.getElementById('sec-height-value').value !== '');
  return errs;
}

const st = (page) => page.evaluate(() => {
  const sec = document.getElementById('hA'), inp = document.getElementById('sec-height-value');
  return { tag: inp.tagName, value: inp.value, height: sec.style.height, pin: sec.dataset.heightPin ?? null,
    pressed: document.getElementById('sec-pin-btn')?.getAttribute('aria-pressed'),
    hiddenRow: getComputedStyle(document.getElementById('sec-pin-hidden-row')).display !== 'none', offH: sec.offsetHeight };
});

async function typeH(page, v, key = 'Enter') {
  await page.fill('#sec-height-value', String(v));
  await page.press('#sec-height-value', key);
}

test('R1 99999 → 5000 · 칸에도 깎인 수 · setHeight 도 같은 상한', async ({ page }) => {
  const errs = await setup(page);
  await typeH(page, 99999);
  await expect.poll(() => st(page), '99999 → 5000').toMatchObject({ height: '5000px', value: '5000', pin: 'true' });
  expect(await page.evaluate(() => [window.sectionPin.MAX_H, document.getElementById('sec-height-value').max]), '상한 = 한 수').toEqual([5000, '5000']);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R2 [지킴] 옛 문서 8000px 핀 섹션 — 다시 읽기·패널 열기 = 안 깎음(바이트 무변)', async ({ page }) => {
  const errs = await setup(page);
  const html = await page.evaluate(() => {
    const s = document.getElementById('hA'); s.style.height = '8000px'; s.dataset.heightPin = 'true';
    const c = document.getElementById('canvas'); const before = s.outerHTML; c.innerHTML = c.innerHTML; window.rebindAll?.();
    window.showSectionProperties(document.getElementById('hA'));
    return before;
  });
  await page.waitForFunction(() => document.getElementById('sec-height-value')?.dataset.secId === 'hA');
  expect(await page.evaluate(() => [document.getElementById('hA').style.height, document.getElementById('sec-height-value').value])).toEqual(['8000px', '8000']);
  expect(await page.evaluate(() => document.getElementById('hA').getAttribute('style'))).toBe(/style="([^"]*)"/.exec(html)[1]);
  expect(errs, errs.join('\n')).toEqual([]);
});
