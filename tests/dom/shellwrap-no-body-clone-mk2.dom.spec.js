/* shellwrap-no-body-clone-mk2.dom.spec.js — SHELLWRAP-CLONES-BODY-01(지디 GO · 시험 손 = 미카사2 · 판 f8)
 *   흠(지디 글): 켬에서 절 밖 다리 칸이 shellWrap 고리를 #panel-right 지나 body·html 까지 얕은 사본으로 감쌈.
 *   잣대 = 켬 전부(FAMILY 다 true · overlay · 앱 파일 손 0) · 블럭 전수(_c7-scene STATES 58) × Design·Component 탭:
 *     #panel-right 안에 <body>·<html>·id=panel-right 사본 0.
 *   [전제] 켬 전부 판 · 블럭 생김 · 패널 멈춤·안 빔 · 탭 단추 있으면 눌림(aria-selected) — 빈 통과 0.
 *   양성: 고치기 전(dev 96ad566be) = 사본 있는 블럭에서 빨 · 고친 뒤 0.
 *   고정 대기 0(패널 rAF 1·2 같음 poll) · 화면 px 비교 0. */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { STATES } = require('./_c7-scene.js');

const allOnOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8')
  .replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/(\w+)\s*:\s*(true|false)/g, (_, k) => `${k}: true`))]]);
const ph = (page, k) => page.evaluate((n) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(n); }), k);
const settle = (page, what) => expect.poll(async () => { const a = await ph(page, 1); return a.length > 0 && a === await ph(page, 2); }, { timeout: 60000, message: `[전제] ${what} 패널 멈춤·안 빔` }).toBe(true);
/* 패널 안 사본 = querySelectorAll 은 #panel-right 자신을 안 셈 → 안에 있는 body·html·#panel-right 는 다 사본 */
const clones = (page) => page.evaluate(() => [...document.getElementById('panel-right').querySelectorAll('body, html, [id="panel-right"]')]
  .map((e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ' ⊂ ' + (e.parentElement?.closest('[id]')?.id || '?')));

for (const [nn, add, cls] of STATES) test(`SW ${nn} ${add} — 켬 전부 · 패널 안 body/html 사본 0(Design·Component)`, async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1500, height: 1200 });
  await bootApp(page, { overlay: allOnOverlay() });
  const fam = await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || {}));
  expect(fam.length > 0 && fam.every((v) => v === true), '[전제] FAMILY 다 true(켬 전부)').toBe(true);
  /* 장면 = _c7-scene runState 추가식: 새 섹션 → add*Block → 새 블럭에 누름 사건 직접 */
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); window.addSection(); window.__swBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const newOf = `[...document.querySelectorAll('#canvas .${cls}, .${cls}')].filter(e=>!window.__swBefore.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf, { timeout: 60000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.deselectAll?.(); el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, newOf);
  await settle(page, `${nn} 고른 뒤`);
  const got = {};
  for (const tab of ['design', 'component']) {
    const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${tab}"]`);
    if (await t.count() && !(await t.isDisabled())) {
      await t.evaluate((e) => e.click());
      await settle(page, `${nn} ${tab} 탭`);
      await expect(t, `[전제] ${nn} ${tab} 탭 눌림`).toHaveAttribute('aria-selected', 'true');
    }
    got[tab] = await clones(page);
    if (!(await t.count())) break;   // 탭 없는 패널 = 한 보기만
  }
  console.log(`[measure] SW ${nn} ${JSON.stringify(got)}`);
  expect(got, `★${nn} 켬 전부 · 패널 안 body/html/#panel-right 사본 0`).toEqual(Object.fromEntries(Object.keys(got).map((k) => [k, []])));
});
