/* graph-radial-stroke.dom.spec.js — 0.9.14 168행 GRAPH-RADIAL-STROKE-SECTION-01 (탑 22:0x · W5)
 *   병: 방사형 그래프(chartType radial) 이어 주는 점선(.grb-radial-line) 굵기·색·투명도·점선이 CSS 고정(css/editor-graph.css .grb-radial-line) · 패널엔 연결선 select 만.
 *   고침: 표준 Stroke 절(_stroke-section · 굵기 · 색+투명도 · ⫶ 스타일 실선/점선) · 새 키 radialLineWidth · radialLineColor · radialLineStyle = 비면 «지금 CSS 겉 그대로».
 *   K1 옛 방사형(키 0) 열기 — Stroke 절 = 그려진 값(굵기 · 색 · 투명도 · 점선) · 열기만으론 키 0 · 블럭 바이트 무변 · path style 없음
 *   K2 굵기 4 → 그림 4 · 키 radialLineWidth=4 · ⌘Z 한 걸음 = 키 없음 · 그림 옛 굵기
 *   K3 색 FF0000 → 그림 빨강 · 키 radialLineColor
 *   K4 스타일 실선 → 그림 점선 없음 · 키 radialLineStyle=solid · ⌘Z = 점선
 *   K5 [음성] 꺾은선 Stroke = 옛 그대로(굵기만 · grb-stroke-number) · 막대 = Stroke 절 몸 없음 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function setup(page, type, extra = {}) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const r = await page.evaluate(({ type, extra }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="sG" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>');
    window.rebindAll?.(); window.applyZoom?.(100);
    window.selectSection(document.getElementById('sG')); window.addGraphBlock({ chartType: type });
    const g = [...document.querySelectorAll('#sG .graph-block')].pop();
    for (const [k, v] of Object.entries(extra)) g.dataset[k] = v;
    window.renderGraph(g);
    const before = g.outerHTML.replace(/ class="[^"]*"/, '');   // 고름 표식(.selected) 빼고
    window.showGraphProperties(g); document.activeElement?.blur?.();
    return { id: g.id, before };
  }, { type, extra });
  await page.waitForSelector('#panel-right .prop-section', { state: 'attached' });
  return { errs, ...r };
}
const drawn = (page, id) => page.evaluate((id) => {
  const p = document.getElementById(id).querySelector('.grb-radial-line'); if (!p) return null;
  const cs = getComputedStyle(p);
  return { w: cs.strokeWidth, stroke: cs.stroke, op: cs.strokeOpacity, dash: cs.strokeDasharray, style: p.getAttribute('style') };
}, id);
const keys = (page, id) => page.evaluate((id) => { const d = document.getElementById(id).dataset; return { w: d.radialLineWidth ?? null, c: d.radialLineColor ?? null, s: d.radialLineStyle ?? null }; }, id);
const hex6 = (s) => { const m = (String(s).match(/[\d.]+/g) || []).map(Number); return m.length >= 3 ? m.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase() : null; };
const typeEnter = async (page, sel, v) => { await page.locator(sel).fill(String(v)); await page.locator(sel).press('Enter'); };
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); };
const NONE = { w: null, c: null, s: null };

test('K1 옛 방사형 열기 — Stroke 절 칸 = 그려진 값 · 키 0 · 바이트 무변', async ({ page }) => {
  const { errs, id, before } = await setup(page, 'radial');
  const d0 = await drawn(page, id);
  expect(d0, '[전제] 연결선이 그려졌다(기본 외곽선)').toBeTruthy();
  expect([d0.w, d0.op, d0.dash, d0.style], '옛 CSS 겉 그대로 · path style 속성 없음').toEqual(['1.5px', '0.55', '5px, 5px', null]);
  const f = await page.evaluate(() => {
    const sec = document.querySelector('#panel-right .prop-section[data-sec="stroke"]');
    const v = (i) => document.getElementById(i)?.value ?? null;
    return { part: !!sec?.querySelector('[data-part="stroke"]'), w: v('grb-radial-stroke-width'), hex: v('grb-radial-stroke-color-hex'), a: v('grb-radial-stroke-color-alpha'), st: v('grb-radial-stroke-style') };
  });
  expect(f, '★Stroke 절 = 표준 부품 · 칸 = 보이는 값').toEqual({ part: true, w: '1.5', hex: hex6(d0.stroke), a: '55', st: 'dashed' });
  expect(await keys(page, id), '열기만으론 키 0').toEqual(NONE);
  const after = await page.evaluate((id) => document.getElementById(id).outerHTML.replace(/ class="[^"]*"/, ''), id);
  expect(after, '블럭 바이트 무변').toBe(before);
  expect(errs).toEqual([]);
});

test('K2 굵기 4 → 그림 바뀜 · ⌘Z 한 걸음', async ({ page }) => {
  const { errs, id } = await setup(page, 'radial');
  await typeEnter(page, '#grb-radial-stroke-width', 4);
  await expect.poll(() => keys(page, id)).toEqual({ ...NONE, w: '4' });
  expect((await drawn(page, id)).w).toBe('4px');
  await undo(page);
  await expect.poll(() => keys(page, id), { message: '⌘Z 한 번 = 키 없음' }).toEqual(NONE);
  expect((await drawn(page, id)).w).toBe('1.5px');
  expect(errs).toEqual([]);
});

test('K3 색 FF0000 → 그림 빨강', async ({ page }) => {
  const { errs, id } = await setup(page, 'radial');
  await typeEnter(page, '#grb-radial-stroke-color-hex', 'FF0000');
  await expect.poll(async () => (await keys(page, id)).c).toBeTruthy();
  const d = await drawn(page, id);
  expect(hex6(d.stroke)).toBe('FF0000');
  expect(errs).toEqual([]);
});

test('K4 스타일 실선 → 점선 없음 · ⌘Z = 점선', async ({ page }) => {
  const { errs, id } = await setup(page, 'radial');
  await page.click('#grb-radial-stroke-more');
  await page.selectOption('#grb-radial-stroke-style', 'solid');
  await expect.poll(() => keys(page, id)).toEqual({ ...NONE, s: 'solid' });
  expect((await drawn(page, id)).dash).toBe('none');
  await page.keyboard.press('Escape');
  await undo(page);
  await expect.poll(() => keys(page, id)).toEqual(NONE);
  expect((await drawn(page, id)).dash).toBe('5px, 5px');
  expect(errs).toEqual([]);
});

test('K5 [음성] 꺾은선 Stroke 옛 그대로 · 막대 Stroke 몸 없음', async ({ page }) => {
  let { errs } = await setup(page, 'line');
  const line = await page.evaluate(() => ({ w: !!document.getElementById('grb-stroke-number'), color: !!document.querySelector('[data-sec="stroke"] [data-field="stroke-color"]'), radial: !!document.getElementById('grb-radial-stroke-width') }));
  expect(line).toEqual({ w: true, color: false, radial: false });
  expect(errs).toEqual([]);
  ({ errs } = await setup(page, 'bar-v'));
  expect(await page.evaluate(() => !!document.querySelector('#panel-right [data-part="stroke"]'))).toBe(false);
  expect(errs).toEqual([]);
});
