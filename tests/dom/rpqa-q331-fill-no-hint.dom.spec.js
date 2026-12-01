/* rpqa-q331-fill-no-hint.dom.spec.js — 0.9.14_t2 331 FILL-STD-NO-DIVIDER-NO-HINT-01 (현빈 11585 · 탑 t2)
 *   표준 Fill 절: 칠 0개 = 머리 ＋ 만(«칠 없음 — ＋ 로 더하기» .ui-fill-none 줄 0 · S8 «배경 칠 없음» 0) · 겹 아래 슬롯 점선 구분선 0(틈만).
 *   ★빨강 기대(바탕 2f282a66f): N1 둘(문장 있음) · N2(슬롯 border-top dashed). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function insert(page, entry, arg) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ entry, arg }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    await (arg === undefined ? window[entry]() : window[entry](arg));
  }, { entry, arg });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-block-name'), null, { timeout: 5000 });
  return errs;
}

const st = (page) => page.evaluate(() => {
  const s = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
  return { none: s?.querySelectorAll('.ui-fill-none').length ?? -1, text: /칠 없음/.test(s?.textContent || ''), add: !!s?.querySelector(':scope > .prop-sec-head .ui-fill-add'), layers: s?.querySelectorAll('.ui-fill-layer').length ?? -1 };
});

test('N1 도형 − = 칠 없음 → 문장 0 · 머리 ＋ 만', async ({ page }) => {
  const errs = await insert(page, 'addShapeBlock', 'rect');
  await page.click('#shape-fill-remove');
  await expect.poll(() => st(page)).toEqual({ none: 0, text: false, add: true, layers: 0 });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('N1 radial 칠 없음(부위 색 줄 있음) → «배경 칠 없음» 문장 0 · 머리 ＋', async ({ page }) => {
  const errs = await insert(page, 'addRadialBlock');
  if (await page.$('#rdl-fill-remove')) await page.click('#rdl-fill-remove');
  await expect.poll(() => st(page)).toEqual({ none: 0, text: false, add: true, layers: 0 });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('N2 겹 아래 슬롯(에셋 체커 줄) — 점선 구분선 0', async ({ page }) => {
  const errs = await insert(page, 'addAssetBlock');
  await page.waitForSelector('#panel-right .ui-fill-slot[data-slot="below"]');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#panel-right .ui-fill-slot[data-slot="below"]')).borderTopStyle)).toBe('none');
  expect(errs, errs.join('\n')).toEqual([]);
});
