/* _cmpu-harness.js — 비교 블럭 «칸 = 블럭처럼»(ds/0914-cmp-unify · M) 시험 공용 손. cmp-cell-mark.dom.spec.js 의 setup/at 꼴 그대로. */
const { expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const SEC = '<div class="section-block" data-section="1" id="sB"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:80px"></div></div></div>';
/* 칼럼0: [a0, a1, a2] · 칼럼1(강조): [이미지(글 b0), b1, b2] · 칼럼2: [c0, c1, c2] */
const COLS = [
  { title: 'A', rows: [{ type: 'text', text: 'a0' }, { type: 'text', text: 'a1' }, { type: 'text', text: 'a2' }] },
  { title: 'B', rows: [{ type: 'image', text: 'b0', imgSrc: PX, imgFit: 'cover' }, { type: 'text', text: 'b1' }, { type: 'text', text: 'b2' }] },
  { title: 'C', rows: [{ type: 'text', text: 'c0' }, { type: 'text', text: 'c1' }, { type: 'text', text: 'c2' }] },
];

async function setup(page, opts = {}) {
  await page.setViewportSize({ width: 1700, height: 2000 });   // 그림 행이 높아 아래 행이 1200 밖으로 나간다
  const errs = await bootApp(page);
  await page.evaluate(([cols, sec, featured]) => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', sec);
    window.rebindAll?.(); window.applyZoom?.(100);
    window.deselectAll?.(); window.selectSection(document.getElementById('sB'));
    window.addComparisonBlock({ cols, featured });
    window.__blk = [...document.querySelectorAll('#sB .comparison-block')].pop();
    window.__bid = window.__blk?.id;
    window.buildLayerPanel?.(); window.deselectAll?.();
    window.__blk?.scrollIntoView({ block: 'center' });
  }, [opts.cols || COLS, SEC, opts.featured ?? 1]);
  await page.waitForFunction(() => !!window.__blk && window.__blk.isConnected && !window.__blk.classList.contains('selected'), null, { timeout: 5000 });
  return errs;
}
const cellSel = (c, r) => `#sB .comparison-block .cmp-row[data-col-idx="${c}"][data-row-idx="${r}"]`;
async function at(page, sel) {
  const rc = await waitStableRect(page, sel);
  const hit = await page.evaluate(([x, y, s]) => {
    const e = document.elementFromPoint(x, y); const want = document.querySelector(s);
    return !!(e && want && (e === want || want.contains(e)));
  }, [rc.cx, rc.cy, sel]);
  expect(hit, `전제 — (${rc.cx},${rc.cy}) 가 ${sel} 위다`).toBe(true);
  return rc;
}
/* 블럭 고르기(클릭1) → 그 칸(클릭2) */
async function pickCell(page, c, r) {
  const p = await at(page, cellSel(c, r));
  await page.mouse.click(p.cx, p.cy);
  await page.waitForFunction(() => document.getElementById(window.__bid).classList.contains('selected'), null, { timeout: 3000 });
  await page.mouse.click(p.cx, p.cy);
  await page.waitForFunction(() => document.querySelectorAll('#sB .ln-cell-selected, #sB .cmp-cell-selected').length > 0, null, { timeout: 3000 });
}
async function clickCell(page, c, r, modifiers) {
  const p = await at(page, cellSel(c, r));
  // page.mouse.click 은 modifiers 를 안 받는다 — 키를 눌러 쥔 채 누른다
  for (const k of modifiers || []) await page.keyboard.down(k);
  await page.mouse.click(p.cx, p.cy);
  for (const k of modifiers || []) await page.keyboard.up(k);
}
/* 표식이 붙은 칸 주소(정렬된 "c,r") */
const marked = (page) => page.evaluate(() => [...document.querySelectorAll('#sB .comparison-block .cmp-row.ln-cell-selected, #sB .comparison-block .cmp-row.cmp-cell-selected')]
  .map(e => e.dataset.colIdx + ',' + e.dataset.rowIdx).sort());
const cols = (page) => page.evaluate(() => JSON.parse(document.getElementById(window.__bid).dataset.cols));

module.exports = { PX, COLS, setup, cellSel, at, pickCell, clickCell, marked, cols };
