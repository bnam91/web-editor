/* std128-w2-b.dom.spec.js — 표준 128 W2 묶음 b: Quote · Coupon · Laurel 패널이 «표준 부품»을 쓰나 (탑 워커 261126)
 *   셀마다 한 시험: 그 절에 손짠 슬라이더·prop-hint·손짠 색 줄이 없고, 옛 숫자 칸 id 가 표준 슬롯([data-slot="number"]) 안에 있다.
 *   + 바꾼 숫자 칸 무리마다 왕복 한 번(값 → 저장 키 · ⌘Z → 옛 값).
 *   ⛔저장 키·숫자 칸 id·범위 무변(그 셋이 이 시험의 고리다).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/std128-w2-b.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec); });
  return errs;
}
async function add(page, cls, entry, opts) {
  return page.evaluate(async ({ cls, entry, opts }) => {
    const before = new Set(document.querySelectorAll('.' + cls));
    await window[entry](opts);
    const b = [...document.querySelectorAll('.' + cls)].find((x) => !before.has(x));
    window.selectBlock(b.id);
    return b.id;
  }, { cls, entry, opts });
}
const open = (page, fn, id, ...args) => page.evaluate(({ fn, id, args }) => { window[fn](document.getElementById(id), ...args); }, { fn, id, args });
const put = (page, sel, value) => page.evaluate(({ sel, value }) => {
  const el = document.querySelector('#panel-right ' + sel);
  if (!el) return false;
  el.value = String(value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}, { sel, value });
const ds = (page, id, key) => page.evaluate(({ id, key }) => document.getElementById(id)?.dataset[key] ?? null, { id, key });
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); };
/** 그 절 안 «표준 부품 씀» 잣대 */
const secInfo = (page, key) => page.evaluate((key) => {
  const s = document.querySelector(`#panel-right .prop-section[data-sec="${key}"]`);
  if (!s) return null;
  return {
    ranges: s.querySelectorAll('input[type=range]').length,
    slotNums: [...s.querySelectorAll('[data-slot="number"] input.prop-number')].map((e) => e.id),
    labels: [...s.querySelectorAll('.prop-label')].map((e) => e.textContent.trim()),
  };
}, key);
const inFill = (page, sel) => page.evaluate((sel) => !!document.querySelector(`#panel-right .prop-section[data-sec="fill"] .ui-fill[data-part="fill"] ${sel}`), sel);
const hints = (page) => page.evaluate(() => document.querySelectorAll('#panel-right .prop-hint').length);

test.describe('quote', () => {
  test('B-Q1 Position — 표준 머리(슬라이드 disabled + IAL) · 공용 자리 줄', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'quote-block', 'addQuoteBlock');
    await open(page, 'showQuoteProperties', id);
    const r = await page.evaluate(() => {
      const s = document.querySelector('#panel-right .prop-section[data-sec="position"]');
      const sl = s?.querySelector('#qt-rot-slide');
      return { slide: sl ? sl.disabled : null, ial: !!s?.querySelector('#qt-float-toggle') };
    });
    expect(r).toEqual({ slide: true, ial: true });
    expect(errs).toEqual([]);
  });

  test('B-Q2 Layout — stack 에서 prop-hint 0 · 세로 정렬 = disabled 단추 + 까닭 title', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'quote-block', 'addQuoteBlock', { layout: 'stack' });
    await page.evaluate((id) => { document.getElementById(id).dataset.layout = 'stack'; }, id);
    await open(page, 'showQuoteProperties', id);
    expect(await hints(page), '패널에 prop-hint 0').toBe(0);
    const v = await page.evaluate(() => [...document.querySelectorAll('#panel-right #qt-valign-group [data-qv]')].map((b) => [b.disabled, /세로 정렬/.test(b.title)]));
    expect(v).toEqual([[true, true], [true, true], [true, true]]);
    expect(errs).toEqual([]);
  });

  test('B-Q3 Fill — 부호 색·VAR 줄이 표준 Fill 부품(슬롯 아래) 안', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'quote-block', 'addQuoteBlock');
    await open(page, 'showQuoteProperties', id);
    expect([await inFill(page, '#qt-markcol-color'), await inFill(page, '#qt-textcol-chips')]).toEqual([true, true]);
    expect(errs).toEqual([]);
  });

  test('B-Q4 Marks — 슬라이더 0 · 부호 크기·위치 = 표준 숫자 슬롯(옛 id) · 라벨 한국어', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'quote-block', 'addQuoteBlock');
    await open(page, 'showQuoteProperties', id);
    const s = await secInfo(page, 'special');
    expect(s.ranges).toBe(0);
    expect(s.slotNums).toEqual(['qt-marksize-number', 'qt-markdy-number']);
    expect(s.labels).toContain('부호 위치');
    expect(s.labels).not.toContain('부호 y');
    expect(errs).toEqual([]);
  });

  test('B-Q5 왕복 — 부호 크기 80 → dataset.markSize · ⌘Z 옛 값', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'quote-block', 'addQuoteBlock');
    await open(page, 'showQuoteProperties', id);
    const before = await ds(page, id, 'markSize');
    expect(await put(page, '#qt-marksize-number', 80)).toBe(true);
    expect(await ds(page, id, 'markSize')).toBe('80');
    await undo(page);
    await expect.poll(() => ds(page, id, 'markSize'), { message: '⌘Z 한 칸 = 옛 값' }).toBe(before);
    expect(errs).toEqual([]);
  });
});

test.describe('coupon', () => {
  test('B-C1 Content — prop-hint 0 · 고른 칸 글자 크기 = 표준 숫자 슬롯(옛 id) · 슬라이더 0', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'coupon-block', 'addCouponBlock');
    await open(page, 'showCouponProperties', id);
    expect(await hints(page), '닫힘 패널 prop-hint 0').toBe(0);
    await open(page, 'showCouponProperties', id, 'num');
    await expect(page.locator('#panel-right #cpn-slot-text')).toHaveCount(1);
    expect(await hints(page), '칸 열림 패널 prop-hint 0').toBe(0);
    const s = await secInfo(page, 'content');
    expect(s.ranges).toBe(0);
    expect(s.slotNums).toContain('cpn-slot-size-number');
    expect(s.labels).toContain('글자 크기');
    expect(s.labels).not.toContain('모델 크기');
    expect(errs).toEqual([]);
  });

  test('B-C2 왕복 — 글자 크기 60 → dataset.slotNumSize · ⌘Z 옛 값', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'coupon-block', 'addCouponBlock');
    await open(page, 'showCouponProperties', id, 'num');
    const before = await ds(page, id, 'slotNumSize');
    expect(await put(page, '#cpn-slot-size-number', 60)).toBe(true);
    expect(await ds(page, id, 'slotNumSize')).toBe('60');
    await undo(page);
    await expect.poll(() => ds(page, id, 'slotNumSize'), { message: '⌘Z 한 칸 = 옛 값' }).toBe(before);
    expect(errs).toEqual([]);
  });

  test('B-C3 Fill — 스텁색이 표준 Fill 부품(슬롯 아래) 안', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'coupon-block', 'addCouponBlock');
    await open(page, 'showCouponProperties', id);
    expect(await inFill(page, '#cpn-stub-color')).toBe(true);
    expect(errs).toEqual([]);
  });

  test('B-C4 Size — 비율 줄 title 에 괄호 없음', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'coupon-block', 'addCouponBlock');
    await open(page, 'showCouponProperties', id);
    const t = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="size"] .prop-row[title]')].map((r) => r.title));
    expect(t.length, '[전제] 비율 줄').toBeGreaterThan(0);
    expect(t.filter((x) => /[()]/.test(x))).toEqual([]);
    expect(errs).toEqual([]);
  });
});

test.describe('laurel', () => {
  test('B-L1 Content — 칸 카드 슬라이더 0 · 잎 간격·크기 = 표준 숫자 슬롯(옛 고리 class·data-cell)', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'laurel-block', 'addLaurelBlock');
    await open(page, 'showLaurelProperties', id);
    const s = await secInfo(page, 'content');
    expect(s.ranges).toBe(0);
    const hooks = await page.evaluate(() => ['gap', 'height'].map((k) => !!document.querySelector(`#panel-right [data-slot="number"] .lrl-cell-${k}-num[data-cell="0"]`)));
    expect(hooks).toEqual([true, true]);
    expect(errs).toEqual([]);
  });

  test('B-L2 왕복 — 칸 0 잎 간격 40 → cells[0].gap · ⌘Z 옛 값', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'laurel-block', 'addLaurelBlock');
    await open(page, 'showLaurelProperties', id);
    const gapOf = () => page.evaluate((id) => { try { return JSON.parse(document.getElementById(id).dataset.cells || '[]')[0]?.gap ?? null; } catch (_) { return 'bad'; } }, id);
    const before = await gapOf();
    expect(await put(page, '.lrl-cell-gap-num[data-cell="0"]', 40)).toBe(true);
    expect(await gapOf()).toBe(40);
    await undo(page);
    await expect.poll(gapOf, { message: '⌘Z 한 칸 = 옛 값' }).toBe(before);
    expect(errs).toEqual([]);
  });

  test('B-L3 Fill — 일괄 채움 프리셋이 표준 Fill 부품 안 · 단색 흐림은 색 칸만 · 선택지 괄호 0', async ({ page }) => {
    const errs = await scene(page);
    const id = await add(page, 'laurel-block', 'addLaurelBlock');
    await open(page, 'showLaurelProperties', id);
    expect(await inFill(page, '#lrl-all-fill')).toBe(true);
    const r = await page.evaluate(() => ({
      solidOnlyOnField: !!document.querySelector('#panel-right .prop-color-field[data-solid-only] #lrl-all-leaf-color'),
      presetDimmable: !!document.querySelector('#panel-right [data-solid-only] #lrl-all-fill'),
      brackets: [...document.querySelectorAll('#panel-right .lrl-cell-fill option, #panel-right .lrl-cell-fill optgroup, #panel-right #lrl-all-fill option, #panel-right #lrl-all-fill optgroup')]
        .map((o) => o.label || o.textContent).filter((t) => /[()]/.test(t)),
    }));
    expect(r).toEqual({ solidOnlyOnField: true, presetDimmable: false, brackets: [] });
    expect(errs).toEqual([]);
  });
});
