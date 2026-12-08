/* c8b-13544.dom.spec.js — 현빈 13544 «09 태그 묶음(lg_ · label-group)에 디자인탭·컴퍼넌트탭 적용» · 정본 = 8910 8de8ac0f5 · 04 글 블럭과 같은 표준 패널
 *   L1 블럭 고름: Design/Component 탭 줄 · Design 절 = position·typography·fill·stroke·appearance·effects 보임 · Layout = W·H + 비율 사슬 + Padding · 제 Gap 은 Layout 에 그대로
 *      Type 줄(글 타입 단추 · «Tags» 눌림) = Component(Design 숨음 · Component 보임·눌림) · 옛 칸 id 다 있음(9cb66a7b9 실측 집합) · Typography 크기 → 태그 글자 크기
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

test('L1 13544 09 태그 묶음 — 탭 줄 · Design 표준 절 · Layout W·H·비율·Padding·Gap · Type «Tags» = Component · 옛 id · 크기 → 태그 글자', async ({ page }) => {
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
  /* Type 줄 — 글 타입 단추 묶음 안 «Tags» 눌림 */
  const t = await page.evaluate(() => { const b = [...document.querySelectorAll('#panel-right .prop-type-group button')].find((x) => x.textContent.trim() === 'Tags'); if (!b) return null; b.setAttribute('data-c8b-tags', '');
    return { on: b.classList.contains('active') || b.getAttribute('aria-pressed') === 'true', sibs: [...b.parentElement.querySelectorAll('button')].map((x) => x.textContent.trim()) }; });
  expect(t, '★Type 줄에 «Tags» 단추').not.toBe(null);
  expect(t.on, '★«Tags» 눌림').toBe(true);
  expect(t.sibs, '★같은 줄 = 글 타입 단추(Body 등)').toEqual(expect.arrayContaining(['Body']));
  await showComp(page, '[data-c8b-tags]', { what: 'Type 줄 «Tags»' });
  await rpTab(page, 'design');
  expect(await missing(page, IDS_BLOCK), '★9cb66a7b9 칸 id 다 있음(Design ∪ Component)').toEqual([]);
  /* Typography 크기 → 태그 글자 크기 */
  const size = page.locator('#panel-right .prop-section[data-sec="typography"] input[id$="-size-number"]').first();
  await expect(size, '★Typography 크기 칸 Design 에서 보임').toBeVisible();
  const fs0 = await page.evaluate(() => getComputedStyle(document.querySelector('#c8b .label-item')).fontSize);
  expect(fs0, '[전제] 처음 태그 글자 ≠ 40px').not.toBe('40px');
  await size.fill('40'); await size.press('Enter');
  await expect.poll(() => page.evaluate(() => [...new Set([...document.querySelectorAll('#c8b .label-item')].map((e) => getComputedStyle(e).fontSize))]), { message: '★크기 40 = 모든 태그 글자 40px' }).toEqual(['40px']);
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
