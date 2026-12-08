/* cmp-t13c-10-canvas-plus.dom.spec.js — t13C-10 비교 블럭 캔버스 ＋(행 위·아래 추가).
 *
 * ★부품 = 그리드 ＋ 그대로(comparison-block.js cmpBindPlus): 층 #grd-plus-layer(gridPlusLayer · #canvas 밖) ·
 *   꼴 .ln-add-btn[data-grd-add="row"] (로렐 선례) · 구분 data-cmp-add="top|bottom" · 주인 data-ln-for=블럭 id.
 * ★누르면 «전 칼럼»에 빈 행 하나(위 = 맨 앞 · 아래 = 맨 끝) · pushHistory 한 번(push-after) ⇒ ⌘Z 한 걸음.
 * ⛔고정 대기 0.
 *
 * 양성대조: _patches/t13c-10-ctl-no-bind.patch(block-drag.js 의 cmpBindPlus 배선 한 줄 뺌) → D1·D2 의 «＋ 둘이 뜬다» 전제가 빨강.
 *
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js cmp-t13c-10-canvas-plus
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const SEC = '<div class="section-block" data-section="1" id="sB"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:200px"></div></div></div>';
const MAKE = `window.addComparisonBlock({ cols: [
  { title: 'A', rows: [{type:'text',text:'a0'},{type:'text',text:'a1'}] },
  { title: 'B', rows: [{type:'text',text:'b0'},{type:'text',text:'b1'}] }], featured: 1 });`;

async function setup(page) {
  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(([mk, sec]) => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', sec);
    window.rebindAll?.(); window.applyZoom?.(100);
    window.deselectAll?.(); window.selectSection(document.getElementById('sB'));
    (0, eval)(mk);
    window.__blk = [...document.querySelectorAll('#sB .comparison-block')].pop();
    window.__bid = window.__blk?.id;
    window.buildLayerPanel?.(); window.deselectAll?.();
    window.__blk?.scrollIntoView({ block: 'center' });
  }, [MAKE, SEC]);
  await page.waitForFunction(() => !!window.__blk && window.__blk.isConnected && !window.__blk.classList.contains('selected'), null, { timeout: 5000 });
  return errs;
}
const PLUS = (where) => `#grd-plus-layer > .ln-add-btn[data-cmp-add="${where}"]`;
const texts = (page) => page.evaluate(() =>
  window.getComparisonCols(document.querySelector('#sB .comparison-block').dataset).map(c => c.rows.map(r => r.text)));

async function selectBlock(page) {
  const rc = await waitStableRect(page, `#sB .comparison-block .cmp-row[data-col-idx="0"][data-row-idx="0"]`);
  await page.mouse.click(rc.cx, rc.cy);
  await page.waitForFunction(() => document.getElementById(window.__bid).classList.contains('selected'), null, { timeout: 3000 });
  await page.waitForFunction(() => document.querySelectorAll(`#grd-plus-layer > .ln-add-btn[data-grd-add="row"][data-ln-for="${window.__bid}"]`).length === 1,   // 현빈 17:36 — 위 ＋ 걷음(그리드와 같게) · 행 ＋ = 아래 하나
    null, { timeout: 3000 });
}
/* ＋ 한가운데가 그 ＋ 자신인지(가려지지 않았는지) 보고 누른다 */
async function clickPlus(page, where) {
  const rc = await waitStableRect(page, PLUS(where));
  const hit = await page.evaluate(([x, y, s]) => document.elementFromPoint(x, y) === document.querySelector(s), [rc.cx, rc.cy, PLUS(where)]);
  expect(hit, `전제 — ${where} ＋ 가운데가 ＋ 자신이다`).toBe(true);
  await page.mouse.click(rc.cx, rc.cy);
}

/* D1(현빈 261125 17:36 결정) — 비교 ＋ 자리 = 그리드 블럭 ＋ 자리와 똑같이. 그리드 ＋(grid-block.js _placeGridAddBtns) = ① 열 ＋ 오른쪽 끝 바깥·세로 가운데 ② 행 ＋ 아래 끝·가로 가운데 — 위 ＋ 는 없다
 *   ⇒ 비교의 «위 가운데 ＋»(t13C-10 이 더한 것)를 걷는다. «맨 위 행 추가»는 패널·API(cmpAddRowAt 'top')로 남는다. */
test('D1 ＋ 자리 = 그리드와 같다 — 아래 가운데(행) · 오른쪽(칼럼) 둘 · 위 ＋ 0', async ({ page }) => {
  const errs = await setup(page);
  await selectBlock(page);
  const g = await page.evaluate(() => {
    const id = window.__bid; const b = document.getElementById(id).getBoundingClientRect();
    const q = (w) => document.querySelector(`#grd-plus-layer > .ln-add-btn[data-cmp-add="${w}"][data-ln-for="${id}"]`);
    const d = q('bottom').getBoundingClientRect(), c = q('col').getBoundingClientRect();
    return { top: document.querySelectorAll(`#grd-plus-layer > .ln-add-btn[data-cmp-add="top"][data-ln-for="${id}"]`).length,
      bb: b.bottom, bcx: (b.left + b.right) / 2, bcy: (b.top + b.bottom) / 2, br: b.right, dt: d.top, dcx: (d.left + d.right) / 2, cl: c.left, ccy: (c.top + c.bottom) / 2,
      inCanvas: document.querySelectorAll('#canvas .ln-add-btn').length };
  });
  expect(g.inCanvas, '＋ 는 #canvas 안에 없다').toBe(0);
  expect(g.top, '위 ＋ 없음(그리드에 없는 자리)').toBe(0);
  expect(Math.abs(g.dt - g.bb) < 1.5 && Math.abs(g.dcx - g.bcx) < 1.5, '행 ＋ = 아래 끝 · 가로 가운데(그리드 행 ＋ 와 같다)').toBe(true);
  expect(g.cl > g.br - 1 && Math.abs(g.ccy - g.bcy) < 1.5, '칼럼 ＋ = 오른쪽 끝 바깥 · 세로 가운데(그리드 열 ＋ 와 같다)').toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('D2 아래 ＋ — 누르면 전 칼럼 맨 끝에 빈 행 · 저장·직렬화에 ＋ 0 · 풀면 ＋ 0', async ({ page }) => {
  const errs = await setup(page);
  await selectBlock(page);
  await clickPlus(page, 'bottom');
  await expect.poll(() => texts(page), { timeout: 3000, message: '전 칼럼 맨 끝에 빈 행' }).toEqual([['a0', 'a1', ''], ['b0', 'b1', '']]);
  await page.waitForFunction(() => document.querySelectorAll('#sB .comparison-block .cmp-row[data-row-idx="2"]').length === 2, null, { timeout: 3000 });

  const leak = await page.evaluate(() => {
    const ser = window.serializeProject?.() ?? '';
    return { saveLn: ser.includes('ln-add-btn'), saveCmp: ser.includes('cmp-add'), inCanvas: document.querySelectorAll('#canvas .ln-add-btn, #canvas [data-cmp-add]').length };
  });
  expect(leak, '저장·캔버스에 ＋ 가 안 샌다').toEqual({ saveLn: false, saveCmp: false, inCanvas: 0 });

  await page.evaluate(() => window.deselectAll?.());
  await page.waitForFunction(() => document.querySelectorAll('#grd-plus-layer > [data-cmp-add]').length === 0, null, { timeout: 3000 });
  expect(errs, errs.join('\n')).toEqual([]);
});
