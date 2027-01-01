/* shellwrap-no-body-clone-mk2.dom.spec.js — SHELLWRAP-CLONES-BODY-01(지디 GO · 시험 손 = 미카사2 · 판 f8)
 *   흠(지디 글): 켬에서 절 밖 다리 칸이 shellWrap 고리를 #panel-right 지나 body·html 까지 얕은 사본으로 감쌈.
 *   잣대 = 켬 전부(FAMILY 다 true · overlay · 앱 파일 손 0) · 블럭 전수(_c7-scene STATES 58) × Design·Component 탭:
 *     #panel-right 안에 <body>·<html> 사본 0.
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
/* 패널 안 사본 = #panel-right 안 body·html(패널 지난 고리는 늘 body 까지 감 · [id=panel-right] 는 고리가 id 를 떼 늘 0 → 안 셈 · 대성 잼) */
const clones = (page) => page.evaluate(() => [...document.getElementById('panel-right').querySelectorAll('body, html')]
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
  expect(got, `★${nn} 켬 전부 · 패널 안 body/html 사본 0`).toEqual(Object.fromEntries(Object.keys(got).map((k) => [k, []])));
});

/* SW+ 양성(지디 판 (ㄱ) · 장면 실측 = 대성 plant.cjs · dev 96ad566be body 1·html 1 ↔ +73205daa6 0·0):
 *   06 태그(addTextBlock('label')) · 칸 #label-shape-select 의 .prop-row 를 «#panel-right 안 · 절 밖»(패널 바로 아래)으로 심음 —
 *   파일 덮기 0 · window.dstdApply 를 Proxy 로 감싸 부르기 직전 옮김(FAMILY 그대로 읽힘) · 다시 그림 = openPanelForBlock.
 *   [전제] 심음 ≥ 1 · 그 칸이 표준 줄(.prop-std) 안으로 옮겨짐(다리가 집음 · «안 집혀 초» 거름) */
test('SW+ 양성 — 06 태그 #label-shape-select 줄을 절 밖에 심으면 · 켬 전부 · 패널 안 body/html 사본 0(두 번 열어도)', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page, { overlay: allOnOverlay() });
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 30000 });
  const fam = await page.evaluate(() => Object.values(window.dstdApply.FAMILY || {}));
  expect(fam.length > 0 && fam.every((v) => v === true), '[전제] FAMILY 다 true(켬 전부)').toBe(true);
  await page.evaluate(async () => { const s = await window.addSection(); window.selectSection(s || [...document.querySelectorAll('.section-block')].pop());
    window.__swZ = new Set(document.querySelectorAll('#canvas *')); await window.addTextBlock('label'); });
  await expect.poll(() => page.evaluate(() => { window.__b = [...document.querySelectorAll('#canvas .text-block')].find((e) => !window.__swZ.has(e)); return !!window.__b?.querySelector('.tb-label'); }),
    { timeout: 30000, message: '[전제] 06 태그 블럭 생김(.tb-label)' }).toBe(true);
  const open = async (what) => { await page.evaluate(() => { window.deselectAll?.(); window.openPanelForBlock(window.__b); }); await settle(page, what); };
  await open('심기 전');
  expect(await clones(page), '[전제] 심기 전 사본 0').toEqual([]);
  await page.evaluate(() => { window.__planted = 0; window.dstdApply = new Proxy(window.dstdApply, { apply(t, th, a) { const [panel, block] = a;
    const row = block === window.__b && panel?.querySelector?.('#label-shape-select')?.closest('.prop-row'); if (row) { panel.appendChild(row); window.__planted++; } return Reflect.apply(t, th, a); } }); });
  for (const k of ['심은 뒤', '다시 열기']) {
    await open(k);
    const pre = await page.evaluate(() => ({ planted: (window.__planted || 0) >= 1, inStd: !!document.querySelector('#panel-right #label-shape-select')?.closest('.prop-std') }));
    expect(pre, `[전제] ${k} · 심음 ≥ 1 · 칸이 .prop-std 안(다리가 집음)`).toEqual({ planted: true, inStd: true });
    const got = await clones(page);
    console.log(`[measure] SW+ ${k} ${JSON.stringify(got)}`);
    expect(got, `★SW+ ${k} · 절 밖 칸을 다리가 감싸도 패널 안 body/html 사본 0`).toEqual([]);
  }
});
