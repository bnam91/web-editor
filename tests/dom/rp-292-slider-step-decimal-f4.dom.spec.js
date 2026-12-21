/* rp-292-slider-step-decimal-f4 — #292 CATQA-SLIDER-STEP-DECIMAL-ROUND-01 빨(대성 Q0916-A · 탑 261219 · 바탕 train c47151f74 · 앱 0 · 시험만)
 *   원문: step 0.1 슬라이더(아이콘텍스트 Icon Y) 끌면 슬라이더 28.1 ↔ 숫자 칸 28 로 갈림 — 둘이 같아야
 *   지금 길: Icon Y = layoutSlotNumberHTML(step 0.1 · slide) → 절 머리 «슬라이드 모드» 단추(.ui-lay-slide) → _addSlider 가 칸 옆 range(data-lay-for=itb-dy-number · step = 칸 step)
 *   1판(인텔 c47151f74): 앱 Icon Y 슬라이드 모드 길 = 이미 같음(_addSlider 가 칸에 글 그대로 넘김) → R1·K1 = 지킴 · 갈림 자리 = 공용 짝 sliderRowHTML(숫자 칸 step 없음) + bindSlider(parseInt 자름) = 카탈로그 row-style-01 이 쓰는 짝
 *   H1 [빨] _helpers.js 를 페이지에서 import → sliderRowHTML(step 0.1) + bindSlider 묶고 슬라이더 28.1(input 사건) = 숫자 칸 28.1 · 적용 값 28.1 · 숫자 칸 step 0.1
 *   HK [대조] 같은 짝 step 1 · 28 = 숫자 칸 28 · 적용 28
 *   R1 [지킴] 슬라이드 모드 켬(진짜 누름) → 슬라이더 28 로 둔 뒤 진짜 → 글쇠 한 번(28.1) = 슬라이더 · 숫자 칸 · dataset.itbDy 셋 다 같은 값(28.1)
 *   K1 [대조] 슬라이더 28(정수) = 셋 다 28 · 전제 = 슬라이더 step 0.1 · max ≥ 29 · 장면 = rp-235 그대로 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function boot(page) { await page.setViewportSize({ width: 1600, height: 1100 }); const errs = await bootApp(page); await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); }); await f2(page); return errs; }
const add = (page, fn, sel) => page.evaluate(({ fn, sel }) => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); const b = new Set(document.querySelectorAll(sel)); new Function(fn)(); const e = [...document.querySelectorAll(sel)].find((x) => !b.has(x)); e.id = e.id || 'mX'; return e.id; }, { fn, sel });
async function clickId(page, id) { const p = await page.evaluate((i) => { const e = document.getElementById(i); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; /* 둘째 판(탐침 m3/p1): 왼위 근처 누름 = 아이콘글 패널 안 열림 → 가운데(미카사 판 그대로) */ }, id); await f2(page); await page.mouse.click(p[0], p[1]); await f2(page); }
/* 셋째 판(m3 r2 · 39/40 아이콘글 패널 안 열림): 아이콘글 = text-block.icon-text-block · 진짜 누름은 글 편집으로 들어가 패널이 빔 → 차림 = 앱 문 selectBlock + showTextProperties(재는 손 = 그 뒤 타자·읽기만) */
const openItb = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); window.deselectAll(); window.selectBlock?.(i); window.showTextProperties?.(e); }, id);

async function scene(page) {
  const errs = await boot(page); const id = await add(page, 'window.addIconTextBlock()', '#canvas .icon-text-block'); await openItb(page, id); await f2(page);
  for (const t of ['component', 'design']) { if (await page.locator('#panel-right #itb-dy-number').count() && await page.locator('#panel-right #itb-dy-number').isVisible()) break; await rpTab(page, t); await f2(page); }
  const btn = page.locator('#panel-right .prop-section:has(#itb-dy-number) .ui-lay-slide').first();
  expect(await btn.count(), '[전제] Icon Y 절 머리 슬라이드 모드 단추').toBe(1);
  if ((await btn.getAttribute('aria-pressed')) !== 'true') { await btn.scrollIntoViewIfNeeded(); await btn.click(); await f2(page); }
  const sl = page.locator('#panel-right input[type="range"][data-lay-for="itb-dy-number"]');
  expect(await sl.count(), '[전제] 슬라이드 모드 = Icon Y 슬라이더').toBe(1);
  const at = await sl.evaluate((s) => ({ step: s.step, max: parseFloat(s.max) }));
  expect({ step: at.step, maxOk: at.max >= 29 }, `[전제] 슬라이더 step 0.1 · max ≥ 29(지금 ${JSON.stringify(at)})`).toEqual({ step: '0.1', maxOk: true });
  return { errs, id, sl };
}
const read = (page, id) => page.evaluate((i) => ({ slider: document.querySelector('input[type="range"][data-lay-for="itb-dy-number"]')?.value ?? null, field: document.getElementById('itb-dy-number')?.value ?? null, ds: document.getElementById(i).dataset.itbDy ?? null }), id);
test('R1 [지킴] #292 Icon Y 슬라이더 28 → 진짜 → 한 번(28.1) = 슬라이더·숫자 칸·itbDy 같음', async ({ page }) => {
  const { errs, id, sl } = await scene(page);
  await sl.fill('28'); await f2(page);
  await sl.focus(); await page.keyboard.press('ArrowRight'); await f2(page);
  const r = await read(page, id);
  expect(r.slider, `[전제] → 한 번 뒤 슬라이더 28.1(${JSON.stringify(r)})`).toBe('28.1');
  expect(r, `#292 슬라이더 ↔ 숫자 칸 갈림(${JSON.stringify(r)})`).toEqual({ slider: '28.1', field: '28.1', ds: '28.1' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('K1 [지킴·대조] Icon Y 슬라이더 28(정수) = 셋 다 28', async ({ page }) => {
  const { errs, id, sl } = await scene(page);
  await sl.fill('28'); await f2(page);
  expect(await read(page, id), '[대조] 28').toEqual({ slider: '28', field: '28', ds: '28' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
const pair = (page, step, v) => page.evaluate(async ({ step, v }) => {
  const H = await import('/js/props/_helpers.js');
  const box = document.createElement('div'); box.id = 'f4-292-box'; document.body.appendChild(box);
  box.innerHTML = H.sliderRowHTML('Y', 'f4-292-sl', 'f4-292-nu', { min: 0, max: 60, step, value: 0 });
  const sl = document.getElementById('f4-292-sl'), nu = document.getElementById('f4-292-nu'); let applied = null;
  H.bindSlider(sl, nu, (x) => { applied = x; }, { min: 0, max: 60, history: false, autosave: false });
  sl.value = String(v); sl.dispatchEvent(new Event('input', { bubbles: true }));
  const r = { slider: sl.value, field: nu.value, applied: applied == null ? null : String(applied), fieldStep: nu.getAttribute('step') || '(없음 = 1)' };
  box.remove(); return r;
}, { step, v });
test('H1 [빨] #292 공용 짝 sliderRowHTML(step 0.1)+bindSlider · 슬라이더 28.1 = 숫자 칸·적용 28.1', async ({ page }) => {
  const errs = await boot(page);
  const r = await pair(page, 0.1, 28.1);
  expect(r.slider, `[전제] 슬라이더 28.1(${JSON.stringify(r)})`).toBe('28.1');
  expect(r, `#292 슬라이더 ↔ 숫자 칸 갈림(${JSON.stringify(r)})`).toEqual({ slider: '28.1', field: '28.1', applied: '28.1', fieldStep: '0.1' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('HK [대조] 같은 짝 step 1 · 28 = 숫자 칸·적용 28', async ({ page }) => {
  const errs = await boot(page);
  const r = await pair(page, 1, 28);
  expect({ slider: r.slider, field: r.field, applied: r.applied }, `[대조](${JSON.stringify(r)})`).toEqual({ slider: '28', field: '28', applied: '28' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
