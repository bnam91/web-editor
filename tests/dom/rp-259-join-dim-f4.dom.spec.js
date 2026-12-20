/* rp-259-join-dim-f4.dom.spec.js — 범위 #259 ◑ 덧(미카사3 실앱 ✘ · 인텔 hub-in/mikasa3/259en · 시험 손 f4 · 고칠 손 f9 · 바탕 train 613e8c172 · 앱 0).
 * 원문(QA): 원 도형 Offset Path 절 Join select = aria-disabled 인데 흐림 0(computed opacity 1 · cursor pointer · 진짜 클릭 초점·고를 수 있음)
 *   — 2c893af71 이 select disabled 를 걷고 aria-disabled 만 둠 · CSS .prop-select[aria-disabled] 규칙 0(.ui-kind-select 안 것만).
 * 잣대 = 공용 흐림 꼴: 같은 패널에 넣은 탐침 «.prop-number[aria-disabled=true]»(S1 공용 규칙 · editor-props.css:224)와 같은 opacity·cursor.
 *   R1 [빨] 원 Join = aria-disabled + title «Circles have no corners»(전제) · opacity = 공용 흐림 탐침과 같음(지디 꼴 · cursor·초점 단언 0 · #176 «흐린 select 누름 = 초점만»)
 *   K1 [대조] 사각 Join = 막힘 0 · opacity 1
 * «고름 무변»(지디 꼴) = 헤드리스로 못 잼 — 613e8c172 ×1: 산 사각 Join 도 진짜 클릭 → ↑ Enter 로 안 바뀜(맥 크로미움 네이티브 select 팝업) → 그 단언 걷음(빨 0) · 실앱(미카사) 판 몫 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
async function scene(page, type) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (type) => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.shape-block')); window.addShapeBlock(type); const s = [...c.querySelectorAll('.shape-block')].find((e) => !b0.has(e)); s.id = 'sJ'; window.deselectAll(); s.scrollIntoView({ block: 'center', behavior: 'instant' }); }, type);
  await f2(page);
  const sel = () => page.evaluate(() => !!document.querySelector('#panel-right #shape-offset-join'));
  for (let i = 0; i < 3 && !(await sel()); i++) {
    const p = await page.evaluate(() => { const r = document.getElementById('sJ').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.click(p[0], p[1]); await f2(page); await rpTab(page, 'component'); await f2(page);
  }
  expect(await sel(), `[전제] ${type} 고름 → Component 탭 Join 칸`).toBe(true);
  await page.locator('#panel-right #shape-offset-join').scrollIntoViewIfNeeded();
  return errs;
}
const look = (page) => page.evaluate(() => { const j = document.getElementById('shape-offset-join');
  const pr = document.createElement('input'); pr.className = 'prop-number'; pr.setAttribute('aria-disabled', 'true'); j.parentElement.appendChild(pr);
  const cj = getComputedStyle(j), cp = getComputedStyle(pr), o = { adis: j.getAttribute('aria-disabled'), title: j.getAttribute('title'), op: cj.opacity, cur: cj.cursor, refOp: cp.opacity, refCur: cp.cursor, val: j.value };
  pr.remove(); return o; });
test('R1 [빨] 원 Join = 공용 흐림 opacity', async ({ page }) => {
  const errs = await scene(page, 'ellipse');
  const r = await look(page);
  expect({ adis: r.adis, title: r.title }, '[전제] 원 Join 막힘 + 까닭').toEqual({ adis: 'true', title: 'Circles have no corners' });
  expect(Number(r.refOp), `[전제] 공용 흐림 탐침 opacity < 1(${r.refOp})`).toBeLessThan(1);
  expect(r.op, `#259 원 Join 흐림 = 공용 흐림 opacity(탐침 ${r.refOp} · 지금 cursor ${r.cur})`).toBe(r.refOp);   // 지디 꼴: opacity 흐림 · cursor 단언 0
  expect(errs).toEqual([]);
});
test('K1 [대조] 사각 Join = 흐림 0', async ({ page }) => {
  const errs = await scene(page, 'rectangle');
  const r = await look(page);
  expect({ adis: r.adis, op: r.op }).toEqual({ adis: null, op: '1' });
  expect(errs).toEqual([]);
});
