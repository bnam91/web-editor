/* U403 36 Chat 한 집(지디 261227 (나) · 탑 받는 자) — 표준(CTGTB4) = Chat 절에 두 색 · 다리 card.js selection 두 열쇠 → special:Chat
 *   C1 Component 탭: 두 색 칸(#chb-color-left-field · #chb-color-right-field) 이 든 절 = Chat 절(data-sec 가 selection 아님) · 그 절 보임
 *   C2 두 색 칸 보임·산(안 막힘 · hex 칸 있음)
 *   C3 같은 id 가 패널 전체에 하나씩(두 집 0) · Design 탭 Selection 절(data-sec=selection)에 그 둘 0
 *   ★음성 = blk34(0dc122632 · 다리가 두 색을 Selection 으로 옮김 · Chat 절 빔 → 숨음) 에선 C1·C3 빨이어야
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/u403-36chat-home.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));
const IDS = ['chb-color-left-field', 'chb-color-right-field'];

test('C 36 Chat 두 색 = Chat 절 한 집', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '36');
  const look = () => page.evaluate((ids) => { const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const P = document.getElementById('panel-right');
    return { tab: document.querySelector('#panel-right [data-rp-tab].active, #panel-right [data-rp-tab][aria-selected="true"]')?.dataset.rpTab || '?',
      sel: (() => { const s = P.querySelector('.prop-section[data-sec="selection"]'); return s ? ids.map((i) => s.querySelectorAll('#' + i).length) : null; })(),
      f: ids.map((i) => { const all = P.querySelectorAll('#' + i); const e = all[0]; const s = e?.closest('.prop-section'); const hex = e?.querySelector('.prop-color-hex') || e?.parentElement?.querySelector('.prop-color-hex');
        return { id: i, n: all.length, sec: s?.dataset.sec || '', secVis: vis(s), vis: vis(e), disabled: !!(e?.closest('[aria-disabled="true"]') || hex?.disabled), hex: !!hex }; }) }; }, IDS);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const d = await look(); console.log(`[c36 design] ${JSON.stringify(d)}`);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page);
  const c = await look(); console.log(`[c36 component] ${JSON.stringify(c)}`);
  await page.locator('#panel-right').screenshot({ path: test.info().outputPath('c36-component.png') });
  for (const x of c.f) {
    expect.soft(x.sec && x.sec !== 'selection' && x.secVis, `★C1 ${x.id} = Component 탭 Chat 절 안·절 보임 ${JSON.stringify(x)}`).toBe(true);
    expect.soft(x.vis && x.hex && !x.disabled, `★C2 ${x.id} 보임·산 ${JSON.stringify(x)}`).toBe(true);
    expect.soft(x.n, `★C3 ${x.id} 패널에 하나(두 집 0)`).toBe(1);
  }
  expect.soft(d.sel ? d.sel.reduce((a, b) => a + b, 0) : 0, `★C3 Design Selection 절에 두 색 0 ${JSON.stringify(d.sel)}`).toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
