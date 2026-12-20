/* c8b-13544.dom.spec.js — 현빈 13544 «09 태그 묶음(lg_ · label-group)에 디자인탭·컴퍼넌트탭 적용» · 정본 = 8910 8de8ac0f5 · 04 글 블럭과 같은 표준 패널
 *   L1 블럭 고름: Design/Component 탭 줄 · Design 절 = position·typography·fill·stroke·appearance·effects 보임 · Layout = W·H + 비율 사슬 + Padding · 제 Gap 은 Layout 에 그대로
 *      Type 줄(글 타입 단추 · «Tags» 눌림) = Component(Design 숨음 · Component 보임·눌림) · 옛 칸 id 다 있음(9cb66a7b9 실측 집합) · Typography = 크기·굵기 살아 있음(#124 · 0.9.15 새 저장 키) · 남은 흐린 칸 = 까닭
 *   L3 Stroke 굵기 · Padding 상하 · Fill = 모든 태그에(옛 키 style.border · paddingTop/Bottom · background) · 태그마다 다르면 Mixed
 *   L2 태그 고름(showLabelGroupProperties(block, item)): 옛 칸 id 다 있음(9cb66a7b9 실측 집합 · Design ∪ Component)
 * 바탕 9cb66a7b9 실측(탐색): 탭 줄 0 · 절 = kind·position·size·layout·appearance·template · 태그 글자 26px. ⛔앱 손 0 · 기다림 = 값·요소 조건 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab } = require('./_comp-tab.js');

/* 9cb66a7b9 패널 칸 id(input·select·button·textarea · 탐색 probe3) */
const IDS_BLOCK = ['blk-tpl-folder', 'blk-tpl-folder-new', 'blk-tpl-name', 'blk-tpl-save', 'blk-tpl-tags', 'blk-tpl-toggle', 'lg-all-height-number', 'lg-app-eye', 'lg-apply-all-btn', 'lg-float-toggle', 'lg-gap-number', 'lg-opacity', 'lg-preset-delete-btn', 'lg-preset-name-cancel', 'lg-preset-name-input', 'lg-preset-name-ok', 'lg-preset-overwrite-btn', 'lg-preset-rename-btn', 'lg-preset-save-btn', 'lg-style-select', 'lg-x-number', 'lg-y-number'];
const IDS_TAG = ['blk-tpl-folder', 'blk-tpl-folder-new', 'blk-tpl-name', 'blk-tpl-save', 'blk-tpl-tags', 'blk-tpl-toggle', 'lg-all-height-number', 'lg-apply-all-btn', 'lg-float-toggle', 'lg-gap-number', 'lg-item-app-eye', 'lg-item-bg-alpha', 'lg-item-bg-color', 'lg-item-bg-hex', 'lg-item-color-alpha', 'lg-item-color-color', 'lg-item-color-hex', 'lg-item-corners', 'lg-item-fill-eye', 'lg-item-fill-remove', 'lg-item-height-number', 'lg-item-radius-number', 'lg-item-radius-number-bl', 'lg-item-radius-number-br', 'lg-item-radius-number-tl', 'lg-item-radius-number-tr', 'lg-opacity', 'lg-preset-delete-btn', 'lg-preset-name-cancel', 'lg-preset-name-input', 'lg-preset-name-ok', 'lg-preset-overwrite-btn', 'lg-preset-rename-btn', 'lg-preset-save-btn', 'lg-style-select', 'lg-x-number', 'lg-y-number'];

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'c8s'; window.deselectAll(); window.selectSection(sec);
    window.addLabelGroupBlock(); const b = [...sec.querySelectorAll('.label-group-block')].pop(); b.id = 'c8b';
    b.scrollIntoView({ block: 'center' }); window.deselectAll(); window.selectBlock('c8b'); window.clearHistory?.();
  });
  await page.locator('#lg-gap-number').waitFor({ state: 'attached' });
  return errs;
}
const visSecs = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter((s) => s.getClientRects().length).map((s) => s.dataset.sec));
const missing = (page, ids) => page.evaluate((ids) => ids.filter((id) => !document.querySelector(`#panel-right #${CSS.escape(id)}`)), ids);
const visIn = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length), sel);

test('L1 13544 09 태그 묶음 — 탭 줄 · Design 표준 절 · Layout W·H·비율·Padding·Gap · Type «Tags» = Component · 옛 id · Typography 흐림+까닭', async ({ page }) => {
  const errs = await scene(page);
  const tabs = page.locator('#panel-right .prop-panel-tabs');
  await expect(tabs.locator('[data-rp-tab="design"]'), '★Design 탭').toHaveCount(1);
  await expect(tabs.locator('[data-rp-tab="component"]'), '★Component 탭').toHaveCount(1);
  await rpTab(page, 'design');
  const secs = await visSecs(page);
  expect(['position', 'typography', 'fill', 'stroke', 'appearance', 'effects'].filter((k) => !secs.includes(k)), `★Design 에 없는 표준 절(보이는 절 ${secs.join(',')})`).toEqual([]);
  const L = '#panel-right .prop-section:is([data-sec="layout"],[data-sec="size"],[data-sec="padding"])';
  expect({ w: await visIn(page, `${L} input[id$="width-number"]`), h: await visIn(page, `${L} input[id$="height-number"]:not(#lg-all-height-number):not(#lg-item-height-number)`), ratio: await visIn(page, `${L} .prop-chain-btn[id$="-ratio"]`), pad: await visIn(page, `${L} [data-slot^="pad"], #panel-right .prop-section[data-sec="padding"] input`) },
    '★Layout = W·H + 비율 사슬 + Padding(04 글과 같은 꼴)').toEqual({ w: true, h: true, ratio: true, pad: true });
  expect(await visIn(page, '#panel-right .prop-section[data-sec="layout"] #lg-gap-number'), '★제 Gap = Layout 에 그대로 보임').toBe(true);
  /* Type 줄 — ★낡음 갈음(f3 감사 261219 · 지디 «릴리스 앞 정리») — #344 6cd39aa53 = 칩 묶음 → 공용 kind select 줄(8910 09 kindRow · #lg-kind-group) · 뜻 같음(«Tags» 골라짐 · 같은 줄 = 글 타입(Body 등)) · 옛: .prop-type-group button «Tags» 눌림 */
  const t = await page.evaluate(() => { const g = document.querySelector('#panel-right #lg-kind-group'); const sel = g && (g.matches('select') ? g : g.querySelector('select')); if (!sel) return null; g.setAttribute('data-c8b-tags', '');
    return { on: sel.value === 'tags' && sel.selectedOptions[0]?.textContent.trim() === 'Tags', sibs: [...sel.options].map((x) => x.textContent.trim()) }; });
  expect(t, '★Type 줄(kind select)에 «Tags»').not.toBe(null);
  expect(t.on, '★«Tags» 골라짐').toBe(true);
  expect(t.sibs, '★같은 줄 = 글 타입(Body 등)').toEqual(expect.arrayContaining(['Body']));
  await showComp(page, '[data-c8b-tags]', { what: 'Type 줄 «Tags»' });
  await rpTab(page, 'design');
  expect(await missing(page, IDS_BLOCK), '★9cb66a7b9 칸 id 다 있음(Design ∪ Component)').toEqual([]);
  /* 지디 판정(나) — Typography 칸 = 그대로 보이되 흐림 + 까닭(태그엔 글꼴 저장 키 0 · 새 키 = 0.9.15) · 옛 «크기 → 태그 글자» 단언 걷음 */
  const ty = await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="typography"]'); if (!s || !s.getClientRects().length) return null;
    const f = [...s.querySelectorAll(':scope > .prop-sec-body :is(input, select, button, textarea)')].filter((e) => !e.matches('[data-fold-for]'));
    const _live = (e) => !e.disabled && e.getAttribute('aria-disabled') !== 'true';
    return { n: f.length, live: f.filter(_live).map((e) => e.id || e.outerHTML.slice(0, 60)), noWhy: f.filter((e) => !_live(e) && !(e.title || e.closest('[title]')?.title || '').trim()).map((e) => e.id || e.outerHTML.slice(0, 60)) }; });
  expect(ty, '★Typography 절 Design 에서 보임').not.toBe(null);
  expect(ty.n, '★Typography 칸 있음(흐림이어도 그대로)').toBeGreaterThan(0);
  /* ★기대 바뀜(#124 · 현빈 13587 (가) 0.9.15 — 태그 글자 새 저장 키) — 옛 «Typography 칸 = 모두 흐림(태그 글꼴 키 0)» → 크기·굵기 칸 살아 있음 · 남은 흐린 칸은 까닭 그대로 */
  expect(ty.live, '★Typography 크기·굵기 칸 살아 있음(#124 새 저장 키)').toEqual(expect.arrayContaining(['lg-size-number', 'lg-font-weight']));
  expect(ty.noWhy, '★흐린 칸마다 까닭(title)').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L2 13544 09 태그 고름 — 9cb66a7b9 칸 id 다 있음(Design ∪ Component) · 탭 줄', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { const b = document.getElementById('c8b'); window.showLabelGroupProperties(b, b.querySelector('.label-item')); });
  await page.locator('#lg-item-bg-hex').waitFor({ state: 'attached' });
  await expect(page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]'), '★태그 고름에도 Component 탭').toHaveCount(1);
  expect(await missing(page, IDS_TAG), '★9cb66a7b9 칸 id 다 있음').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* L3 지디 판정(나) 덧 — 블럭 칸 = 안의 태그 모두에(옛 키 · 새 키 0) · 다르면 Mixed */
const items = (page, fn) => page.evaluate((f) => [...document.querySelectorAll('#c8b .label-item')].map((e) => (0, eval)(f)(e)), fn.toString());
const numIn = (page, sec) => page.evaluate((sec) => { const e = [...document.querySelectorAll(`#panel-right .prop-section[data-sec="${sec}"] input[type="number"]`)].find((x) => x.getClientRects().length && !x.disabled && x.getAttribute('aria-disabled') !== 'true'); if (!e) return null; e.setAttribute('data-c8b-' + sec, ''); return { v: e.value, ph: e.placeholder || '' }; }, sec);
const openFold = async (page, sec) => { const t = page.locator(`#panel-right .prop-section[data-sec="${sec}"] > .prop-sec-head [data-fold-for]`).first(); if ((await t.count()) && (await t.getAttribute('aria-expanded')) !== 'true') await t.click(); };
const fillHex = (page) => page.evaluate(() => { const e = [...document.querySelectorAll('#panel-right .prop-section[data-sec="fill"] input.prop-color-hex')].find((x) => x.getClientRects().length); if (!e) return null; e.setAttribute('data-c8b-fill', ''); return { v: e.value, ph: e.placeholder || '' }; });

test('L3 13544 09 — Stroke 굵기 · Padding 상하 · Fill = 모든 태그에 · 태그마다 다르면 Mixed', async ({ page }) => {
  const errs = await scene(page);
  await rpTab(page, 'design');
  const n = await page.evaluate(() => document.querySelectorAll('#c8b .label-item').length);
  expect(n, '[전제] 태그 둘 이상').toBeGreaterThan(1);
  /* Stroke 굵기 */
  await openFold(page, 'stroke');
  expect(await numIn(page, 'stroke'), '★Stroke 굵기 칸(산 칸)').not.toBe(null);
  await page.locator('[data-c8b-stroke]').fill('2'); await page.locator('[data-c8b-stroke]').press('Enter');
  await expect.poll(() => items(page, (e) => getComputedStyle(e).borderTopWidth), { message: '★Stroke 2 = 모든 태그 테두리 2px(style.border)' }).toEqual(Array(n).fill('2px'));
  /* Padding 상하 */
  expect(await numIn(page, 'padding'), '★Padding 상하 칸(산 칸)').not.toBe(null);
  await page.locator('[data-c8b-padding]').fill('6'); await page.locator('[data-c8b-padding]').press('Enter');
  await expect.poll(() => items(page, (e) => [getComputedStyle(e).paddingTop, getComputedStyle(e).paddingBottom].join('/')), { message: '★Padding 6 = 모든 태그 위·아래 6px' }).toEqual(Array(n).fill('6px/6px'));
  /* Fill */
  expect(await fillHex(page), '★Fill 색 칸').not.toBe(null);
  await page.evaluate(() => { const e = document.querySelector('[data-c8b-fill]'); e.value = '#2244cc'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
  await expect.poll(() => items(page, (e) => getComputedStyle(e).backgroundColor), { message: '★Fill = 모든 태그 배경' }).toEqual(Array(n).fill('rgb(34, 68, 204)'));
  /* 태그마다 다르게(옛 키 그대로) → 다시 그린 패널 = Mixed */
  await page.evaluate(() => { const it = document.querySelector('#c8b .label-item'); it.style.border = '5px solid #000000'; it.style.paddingTop = '15px'; it.style.paddingBottom = '15px'; it.dataset.bg = '#ff0000'; it.style.background = '#ff0000';
    window.deselectAll(); window.selectBlock('c8b'); });
  await page.locator('#lg-gap-number').waitFor({ state: 'attached' });
  await rpTab(page, 'design'); await openFold(page, 'stroke');
  const mixed = async () => ({ stroke: await numIn(page, 'stroke'), pad: await numIn(page, 'padding'), fill: await fillHex(page) });
  await expect.poll(mixed, { message: '★태그마다 다름 = 세 칸 Mixed(빈 값 + placeholder)' }).toEqual({ stroke: { v: '', ph: 'Mixed' }, pad: { v: '', ph: 'Mixed' }, fill: { v: '', ph: 'Mixed' } });
  expect(errs, errs.join(' | ')).toEqual([]);
});
