/* align-pressed-scope — 정렬 단추 aria-pressed 맞춤 관찰기 범위(지디 9e1715f09 리뷰 261212 · 샤샤 · 만든 손 = 네갭 · 고침 0)
 *   ① 캔버스 블럭 class 바꿔도 맞춤 관찰기 콜백 0(범위 = 오른쪽 패널 뿌리 하나 · document 전체 X)
 *   ② 패널 정렬 단추 active 를 class 만 옮겨도 aria-pressed 따라감
 *   ③ 양성 = 범위 document 판(9e1715f09 그대로)에서 ① 빨
 *   잼 = addInitScript 로 MutationObserver 를 감쌈 → 콜백 글에 «prop-align-btn» 든 관찰기 = 맞춤 관찰기 · 그 콜백 부른 수 셈
 *   ⛔waitForTimeout 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/align-pressed-scope.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTabFor } = require('./_comp-tab.js');

const WRAP = () => {
  const MO = window.MutationObserver;
  window.__alignObs = { calls: 0, made: 0, targets: [] };
  window.MutationObserver = class extends MO {
    constructor(cb) {
      const mine = String(cb).includes('prop-align-btn');
      super(mine ? (...a) => { window.__alignObs.calls++; return cb(...a); } : cb);
      this.__mine = mine; if (mine) window.__alignObs.made++;
    }
    observe(t, o) { if (this.__mine) window.__alignObs.targets.push((t === document.documentElement ? 'html' : t.id ? '#' + t.id : t.className || t.nodeName) + (o && o.subtree ? ' subtree' : '')); return super.observe(t, o); }
  };
};
const tick = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))));

test.beforeEach(async ({ page }) => { await page.addInitScript(WRAP); });

test('① 캔버스 블럭 class 바꿈 = 맞춤 관찰기 콜백 0(범위 = 오른쪽 패널 뿌리)', async ({ page }) => {
  const errs = await openBlock(page, 'addLabelGroupBlock()', 'label-group-block');
  await rpTabFor(page, '.prop-align-group .prop-align-btn[data-align]', 'component');
  await tick(page);
  const before = await page.evaluate(() => ({ ...window.__alignObs }));
  expect(before.made, `[전제] 맞춤 관찰기 있음 ${JSON.stringify(before.targets)}`).toBeGreaterThan(0);
  await page.evaluate(() => { const bs = [...document.querySelectorAll('#canvas .label-group-block, #canvas .section-block')]; for (const b of bs) { b.classList.add('ss-probe'); b.classList.remove('ss-probe'); b.classList.toggle('ss-probe2'); } });
  await tick(page);
  const after = await page.evaluate(() => window.__alignObs.calls);
  expect(after - before.calls, `캔버스 class 바뀜에 맞춤 콜백(관찰 자리 ${JSON.stringify(before.targets)})`).toBe(0);
  expect(errs || [], (errs || []).join(' | ')).toEqual([]);
});

test('② 패널 정렬 단추 active 를 class 만 옮김 → aria-pressed 따라감', async ({ page }) => {
  const errs = await openBlock(page, 'addLabelGroupBlock()', 'label-group-block');
  await rpTabFor(page, '.prop-align-group .prop-align-btn[data-align]', 'component');
  const st = () => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-align-group .prop-align-btn[data-align]')].filter((b) => b.getClientRects().length).map((b) => [b.dataset.align, b.classList.contains('active'), b.getAttribute('aria-pressed')]));
  const s0 = await st();
  expect(s0.length, '[전제] 정렬 단추 셋').toBe(3);
  await page.evaluate(() => { const bs = [...document.querySelectorAll('#panel-right .prop-align-group .prop-align-btn[data-align]')]; bs.forEach((b) => b.classList.remove('active')); bs.find((b) => b.dataset.align === 'right').classList.add('active'); });
  await tick(page);
  expect(await st()).toEqual([['left', false, 'false'], ['center', false, 'false'], ['right', true, 'true']]);
  expect(errs || [], (errs || []).join(' | ')).toEqual([]);
});
