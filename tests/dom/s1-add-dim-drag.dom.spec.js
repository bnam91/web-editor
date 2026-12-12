/* s1-add-dim-drag — S1-add 덧(지디 미카사 16~30 판정 261212 · ✗22 · 뿌리 탑: prop-grid.js grd-width-number-scrub 전용 pointerdown 이 흐림 안 보고 빈 칸 = clamp(offsetWidth))
 *   장면 = disabled-field-no-bare-key G1 그대로(옛 그리드 · 대상 «모든 칸» → 블럭 칸 흐림 · 아래 장면 함수 = 그 spec :41-71 글자 그대로 옮김)
 *   D1 흐린 grd-width-number 라벨(끌기 손잡이) 진짜 마우스 끌기 → 칸 값·블럭 폭 무변 · D2 흐린 grd-col-ratio = 흐림 꼴(opacity < 1 · cursor not-allowed)
 *   ⛔waitForTimeout 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/s1-add-dim-drag.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p, n = 2) => p.evaluate((n) => new Promise((r) => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

async function base(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec); sec.id = sec.id || 'dkS';
    window.__dkSec = sec;
  });
  return errs;
}
const inSec = (page, body) => page.evaluate(new Function(`return (async () => { const sec = window.__dkSec; ${body} })()`));
const gridScene = (page, cells) => page.evaluate((cells) => {
  const inner = window.__dkSec.querySelector('.section-inner');
  inner.insertAdjacentHTML('beforeend', '<div class="row" id="dkR" data-layout="stack"></div>');
  const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines: cells[0] }, { width: 1, lines: [{ type: 'body', text: 'B' }] }], rows: [{ height: 'auto' }, { height: 'auto' }] });
  g.id = 'dkG'; document.getElementById('dkR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g); window.deselectAll?.();
}, cells);
const selGrid = (page, addr) => page.evaluate((addr) => {
  const g = document.getElementById('dkG'); window.selectBlock?.('dkG');
  if (addr) window.grdSetActiveLine(g, addr);
  window.showGridProperties(g, addr || undefined);
}, addr);
const setTarget = (page, v) => page.evaluate((v) => {
  const s = document.getElementById('grd-target'); if (!s || ![...s.options].some((o) => o.value === v)) throw new Error('대상 고르개에 ' + v + ' 없음: ' + (s ? [...s.options].map((o) => o.value) : 'none'));
  s.value = v; s.dispatchEvent(new Event('change', { bubbles: true }));
}, v);

/* [이름, 장면(page) → void, 흐린 칸 셀렉터(여럿이면 보이는 첫 것)] */

async function g1(page) {
  await base(page);
  await gridScene(page, [[{ type: 'body', text: 'A' }]]); await selGrid(page, null); await raf(page); await setTarget(page, 'all'); await raf(page);
}

test('D1 흐린 grd-width-number 라벨 끌기 → 칸 값·블럭 폭 무변', async ({ page }) => {
  await g1(page);
  const st = () => page.evaluate(() => { const n = document.getElementById('grd-width-number'); const g = document.getElementById('dkG'); return { v: n?.value, aria: n?.getAttribute('aria-disabled'), ro: n?.readOnly, w: g?.style.width ?? null, dw: g?.dataset.gridWidth ?? null }; });
  const s0 = await st();
  expect([s0.aria, s0.ro], `[전제] 흐린 칸(readonly + aria-disabled) ${JSON.stringify(s0)}`).toEqual(['true', true]);
  const h = await page.evaluate(() => { const e = document.getElementById('grd-width-number-scrub'); e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await page.mouse.move(h.x, h.y); await page.mouse.down();
  for (let i = 1; i <= 8; i++) { await page.mouse.move(h.x + i * 5, h.y); await raf(page, 1); }
  await page.mouse.up(); await raf(page);
  const s1 = await st();
  expect({ v: s1.v, w: s1.w, dw: s1.dw }, '끌기 뒤 값·폭').toEqual({ v: s0.v, w: s0.w, dw: s0.dw });
});

test('D2 흐린 grd-col-ratio = 흐림 꼴(opacity < 1 · cursor not-allowed)', async ({ page }) => {
  await g1(page);
  const r = await page.evaluate(() => { const e = document.getElementById('grd-col-ratio'); if (!e) return null; const c = getComputedStyle(e); const p = e.closest('.prop-row') || e.parentElement; let op = 1; for (let x = e; x && x !== document.body; x = x.parentElement) op *= +getComputedStyle(x).opacity; return { aria: e.getAttribute('aria-disabled'), ro: e.readOnly, op, cur: c.cursor }; });
  expect(r, '[전제] grd-col-ratio').not.toBeNull();
  expect([r.aria, r.ro], `[전제] 흐린 칸 ${JSON.stringify(r)}`).toEqual(['true', true]);
  expect(r.op, `보이는 투명도 ${r.op}`).toBeLessThan(1);
  expect(r.cur).toBe('not-allowed');
});
