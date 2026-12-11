/* std128-w2-c.dom.spec.js — 표준 128 W2 묶음 c · Graph 패널(js/props/prop-graph.js + 방사형 몸 js/graph-radial.js) · 탑 워커 261126
 *   늘 보이던 슬라이더 → 표준 숫자 슬롯(layoutSlotNumberHTML · 옛 숫자칸 id·범위·키 그대로) · prop-hint 문장 → 막힌 칸/토글의 title · 낱말 괄호 0
 *   W1 Line: Fill 「면 투명도」(grb-fillalpha) · Special 점 크기(grb-point) · 「부드러운 곡선」(옛 「곡선(스무드)」)
 *   W2 Pie: 구멍·조각 간격·시작 각도·범례 간격 · W3 Effects 그림자 X/Y/Blur · W4 Slice 크기·밀어내기 + 온 원 까닭 = title
 *   W5 이름 숨김 수 = 이름 표시 토글 title · W6 Radial 반지름·시작 각도·마커 크기 + 항목별 그림 안내 줄 0
 *   양성대조 = 바탕 06a4da438(손짠 range · prop-hint) ⇒ W1~W6 빨강
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/std128-w2-c.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { rpTab, rpTabFor } = require('./_comp-tab.js');
const RPTF_TAB = { "#grb-fillalpha-number": 'design', "#grb-pie-gap-number": 'component', "#grb-pie-grow-number": 'component', "#grb-pie-sh-blur-number": 'design', "#grb-point-number": 'component', "#grb-radial-radius-number": 'component' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 612edbddf) · 없는 셀렉터 = undefined → 빨강
const { bootApp } = require('./_root-harness.js');

async function setup(page, type, extra = {}, items = null) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(({ type, extra, items }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="sG" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>');
    window.rebindAll?.(); window.applyZoom?.(100);
    window.selectSection(document.getElementById('sG')); window.addGraphBlock({ chartType: type });
    const g = [...document.querySelectorAll('#sG .graph-block')].pop();
    if (items) g.dataset.items = JSON.stringify(items);
    for (const [k, v] of Object.entries(extra)) g.dataset[k] = v;
    window.renderGraph(g); window.showGraphProperties(g); document.activeElement?.blur?.();
    return g.id;
  }, { type, extra, items });
  await page.waitForSelector('#panel-right .prop-section', { state: 'attached' });
  return { errs, id };
}
/* 그 절(들)의 슬라이더 수 · 숫자칸이 표준 슬롯 안인가 · 패널의 prop-hint 수 */
const std = (page, sec, ids) => page.evaluate(([sec, ids]) => {
  const ss = [...document.querySelectorAll(`#panel-right .prop-section[data-sec="${sec}"]`)];
  return { ranges: ss.reduce((n, s) => n + s.querySelectorAll('input[type=range]').length, 0),
    inSlot: ids.map(id => { const n = document.getElementById(id); return !!n && !!n.closest('[data-slot="number"]') && ss.some(s => s.contains(n)); }),
    hints: document.querySelectorAll('#panel-right .prop-hint').length };
}, [sec, ids]);
const ds = (page, id, k) => page.evaluate(([id, k]) => document.getElementById(id).dataset[k] ?? null, [id, k]);
const typeEnter = async (page, sel, v) => { await rpTabFor(page, sel, RPTF_TAB[sel]); await page.locator(sel).fill(String(v)); await page.locator(sel).press('Enter'); };
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); };

test('W1 꺾은선 — Fill 면 투명도 · Special 점 크기 = 표준 숫자 슬롯 · 슬라이더 0 · 「부드러운 곡선」 · 값 왕복 + ⌘Z', async ({ page }) => {
  const { errs, id } = await setup(page, 'line', { fillArea: '1' });
  expect(await std(page, 'fill', ['grb-fillalpha-number']), 'Fill: 슬라이더 0 · 면 투명도 = 슬롯').toEqual({ ranges: 0, inSlot: [true], hints: 0 });
  expect(await std(page, 'special', ['grb-point-number']), 'Special Line: 슬라이더 0 · 점 크기 = 슬롯').toEqual({ ranges: 0, inSlot: [true], hints: 0 });
  expect(await page.evaluate(() => document.getElementById('grb-smooth-toggle').closest('label').textContent.trim()), '낱말 괄호 0').toBe('부드러운 곡선');
  const fa0 = await ds(page, id, 'fillAlpha');
  await typeEnter(page, '#grb-fillalpha-number', 40);
  await expect.poll(() => ds(page, id, 'fillAlpha'), { message: '키·꼴 그대로(0~1 소수 두 자리)' }).toBe('0.40');
  await undo(page);
  await expect.poll(() => ds(page, id, 'fillAlpha')).toBe(fa0);
  await page.evaluate((id) => window.showGraphProperties(document.getElementById(id)), id);
  await typeEnter(page, '#grb-point-number', 7);
  await expect.poll(() => ds(page, id, 'pointRadius')).toBe('7');
  await typeEnter(page, '#grb-point-number', 99);
  await expect.poll(() => ds(page, id, 'pointRadius'), { message: '범위 0~16 그대로' }).toBe('16');
  expect(errs).toEqual([]);
});

test('W2 원형(도너츠) Pie — 구멍·조각 간격·시작 각도·범례 간격 = 표준 숫자 슬롯 · 슬라이더 0 · 값 왕복 + ⌘Z', async ({ page }) => {
  const { errs, id } = await setup(page, 'pie', { pieDonut: '1' });
  expect(await std(page, 'special', ['grb-pie-hole-number', 'grb-pie-gap-number', 'grb-pie-start-number', 'grb-pie-leggap-number']))
    .toEqual({ ranges: 0, inSlot: [true, true, true, true], hints: 0 });
  expect(await ds(page, id, 'pieGap'), '전제: 키 없음').toBeNull();
  await typeEnter(page, '#grb-pie-gap-number', 25);
  await expect.poll(() => ds(page, id, 'pieGap')).toBe('25');
  await undo(page);
  await expect.poll(() => ds(page, id, 'pieGap'), { message: '⌘Z 한 번 = 키 없음' }).toBeNull();
  expect(errs).toEqual([]);
});

test('W3 원형 Effects 그림자 — X/Y/Blur = 표준 숫자 슬롯 · 슬라이더 0 · Blur 왕복 + ⌘Z', async ({ page }) => {
  const { errs, id } = await setup(page, 'pie', { dropShadow: 'soft' });
  expect(await std(page, 'effects', ['grb-pie-sh-x-number', 'grb-pie-sh-y-number', 'grb-pie-sh-blur-number'])).toEqual({ ranges: 0, inSlot: [true, true, true], hints: 0 });
  await typeEnter(page, '#grb-pie-sh-blur-number', 9);
  await expect.poll(() => ds(page, id, 'pieShadowBlur')).toBe('9');
  await undo(page);
  await expect.poll(() => ds(page, id, 'pieShadowBlur')).toBeNull();
  expect(errs).toEqual([]);
});

const pick = (page, id, i) => page.evaluate(([id, i]) => { const b = document.getElementById(id); b.classList.add('selected'); window.grbPieSelect(b, i); window.showGraphProperties(b); }, [id, i]);
test('W4 Slice — 크기·밀어내기 = 표준 숫자 슬롯 · 슬라이더 0 · 온 원이면 칸이 잠기고 까닭은 title(안내 줄 0) · 크기 왕복', async ({ page }) => {
  const { errs, id } = await setup(page, 'pie', {}, [{ label: '가', value: 1 }, { label: '나', value: 1 }, { label: '다', value: 2 }]);
  await pick(page, id, 1);
  await rpTab(page, 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — Slice 절 = Special(Component 탭)
  await page.waitForSelector('#grb-pie-slice-section');
  expect(await std(page, 'special', ['grb-pie-grow-number', 'grb-pie-pull-number'])).toEqual({ ranges: 0, inSlot: [true, true], hints: 0 });
  await typeEnter(page, '#grb-pie-grow-number', 15);
  await expect.poll(() => page.evaluate((id) => JSON.parse(document.getElementById(id).dataset.items).map(i => i.pieGrow ?? null), id)).toEqual([null, 15, null]);
  /* 온 원 */
  const solo = await setup(page, 'pie', {}, [{ label: '하나', value: 5 }]);
  await pick(page, solo.id, 0);
  await rpTab(page, 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 새 블럭이라 탭이 Design 으로 돌아옴 · Slice 절 = Special(Component 탭)
  await page.waitForSelector('#grb-pie-slice-section');
  expect(await page.evaluate(() => ['grb-pie-grow-number', 'grb-pie-pull-number'].map(i => { const n = document.getElementById(i); return [n.disabled, n.title]; }).concat([document.querySelectorAll('#panel-right .prop-hint').length])))
    .toEqual([[true, '조각이 하나라 적용되지 않음'], [true, '조각이 하나라 적용되지 않음'], 0]);
  expect(errs).toEqual([]);
  expect(solo.errs).toEqual([]);
});

test('W5 이름 표시 — 「좁아서 이름 n개 숨김」 = 토글 title · 안내 줄(prop-hint) 0 · 0 이면 title 없음', async ({ page }) => {
  const { errs, id } = await setup(page, 'pie', { pieName: '1' });
  const fire = (n) => page.evaluate(([id, n]) => { window.grbPieHiddenNames = () => n; document.getElementById(id).dispatchEvent(new Event('grb-pie-fit', { bubbles: true })); }, [id, n]);
  const read = () => page.evaluate(() => ({ title: document.getElementById('grb-pie-name-toggle').closest('label').getAttribute('title'), hints: document.querySelectorAll('#panel-right .prop-hint, #grb-pie-name-hint').length }));
  await fire(2);
  await expect.poll(read).toEqual({ title: '좁아서 이름 2개 숨김', hints: 0 });
  await fire(0);
  await expect.poll(read).toEqual({ title: null, hints: 0 });
  expect(errs).toEqual([]);
});

test('W6 방사형 Radial — 반지름·시작 각도·마커 크기 = 표준 숫자 슬롯 · 슬라이더 0 · 그림 마커의 안내 줄 0 · 반지름 왕복 + ⌘Z', async ({ page }) => {
  const { errs, id } = await setup(page, 'radial', { radialMarker: 'asset' });
  expect(await std(page, 'special', ['grb-radial-radius-number', 'grb-radial-start-number', 'grb-radial-msize-number'])).toEqual({ ranges: 0, inSlot: [true, true, true], hints: 0 });
  const r0 = await ds(page, id, 'radialRadius');
  await typeEnter(page, '#grb-radial-radius-number', 40);
  await expect.poll(() => ds(page, id, 'radialRadius')).toBe('40');
  await undo(page);
  await expect.poll(() => ds(page, id, 'radialRadius')).toBe(r0);
  expect(errs).toEqual([]);
});
