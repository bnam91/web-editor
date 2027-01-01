/* var-chip-fit-mk2.dom.spec.js — 0.9.17 8행 VAR 칩(지디 판 · 시험 손 = 미카사2 · 고친 손 태양 · 판 f8 · 바탕 dev 96ad566be)
 *   켬(all-on) 단언: 글 블럭 01·04·06·08·11·12 Design 탭 VAR 칩 Primary·Secondary·Accent 마다
 *     칩 글(.cv-chip-label) scrollWidth ≤ clientWidth(글 다 보임) · 칩(.cv-chip) offsetHeight ≥ dev 20(안 줄어듦 · 지디 바로잡음).
 *   끔(all-off) = [measure] 만. 칩 찾개 = label-ellipsis-off-red-mk2(내 앞 시험) 그대로. 장면 = _c7-scene 추가식.
 *   [전제] 모드 FAMILY · 블럭 생김 · 패널 멈춤 · 칩 셋 보임. 고정 대기 0 · 레이아웃 px(Z3). */
const { test, expect } = require('@playwright/test');
const { STATES } = require('./_c7-scene.js');
const fs = require('fs'), path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { showAny } = require('./_grid-comp.js');

const famOverlay = (on) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8')
  .replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/(\w+)\s*:\s*(true|false)/g, (_, k) => `${k}: ${on}`))]]);
const ph = (page, k) => page.evaluate((n) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(n); }), k);
const settle = (page, what) => expect.poll(async () => { const a = await ph(page, 1); return a.length > 0 && a === await ph(page, 2); }, { timeout: 30000, message: `[전제] ${what} 패널 멈춤·안 빔` }).toBe(true);
/* 폭 = offsetWidth / 제 .slot offsetWidth · 넘침 = scrollHeight / clientHeight(레이아웃 px · Z3) · 누름 = 가운데 점 맨 위 요소가 그 단추 */
const look = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); if (!e) return null; const s = e.closest('.slot');
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y);
  return { vis: e.getClientRects().length > 0, slot: !!s, w: e.offsetWidth, slotW: s ? s.offsetWidth : null, sh: e.scrollHeight, ch: e.clientHeight, x, y, hit: !!h && (h === e || e.contains(h)) }; }, id);
async function bootMode(page, mode) {
  const on = mode === 'all-on';
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page, { overlay: famOverlay(on) });
  const fam = await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || {}));
  expect(fam.length > 0 && fam.every((v) => v === on), `[전제] FAMILY 다 ${on}(${mode})`).toBe(true);
}
function judgeBtn(g, id, mode) {
  console.log(`[measure] ${mode} #${id} ${JSON.stringify(g)}`);
  expect(g && g.vis, `[전제] ${mode} #${id} 보임`).toBe(true);
  expect(g.hit, `★${mode} #${id} 가운데 누름 = 그 단추`).toBe(true);
  if (mode !== 'all-on') return;   // 끔 = 잣대 [measure] 만(켬만 단언 · 지디 판)
  expect(g.slot, `[전제] 켬 #${id} 표준 줄 .slot 안`).toBe(true);
  expect(g.w >= g.slotW * 0.8, `★켬 #${id} 폭 ${g.w} ≥ 제 .slot ${g.slotW} × 0.8`).toBe(true);
  expect(g.sh <= g.ch, `★켬 #${id} 글 안 넘침(scrollHeight ${g.sh} ≤ clientHeight ${g.ch})`).toBe(true);
}

const NN = ['01', '04', '06', '08', '11', '12'];
const WANT = ['Primary', 'Secondary', 'Accent'];
const DEV_CHIP_H = 20;   // dev 96ad566be 칩 높이(--cv-chip-size · 지디 실측)
async function scene(page, mode, [nn, add, cls]) {
  await bootMode(page, mode);
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); window.addSection(); window.__vz = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const newOf = `[...document.querySelectorAll('#canvas .${cls}, .${cls}')].filter(e=>!window.__vz.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf, { timeout: 30000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.deselectAll?.(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, newOf);
  await settle(page, `${mode} ${nn} 고름`);
  const t = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="design"]');
  if (await t.count() && !(await t.isDisabled()) && (await t.getAttribute('aria-selected')) !== 'true') { await t.evaluate((e) => e.click()); await settle(page, `${mode} ${nn} Design 탭`); }
}
for (const mode of ['all-on', 'all-off']) for (const nn of NN) test(`V ${mode} ${nn} — VAR 칩 Primary·Secondary·Accent 글 다 보임 · 칩 높이 안 줄어듦`, async ({ page }) => {
  const st = STATES.find((s) => s[0] === nn);
  expect(st, `[전제] _c7-scene STATES 에 ${nn}`).toBeTruthy();
  await scene(page, mode, st);
  const r = await page.evaluate((want) => { const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    return want.map((w) => { const lab = [...document.querySelectorAll('#panel-right .cv-chip .cv-chip-label')].find((e) => vis(e) && e.textContent.trim() === w); const chip = lab?.closest('.cv-chip');
      return lab ? { w, sw: lab.scrollWidth, cw: lab.clientWidth, h: chip.offsetHeight } : { w, missing: true }; }); }, WANT);
  console.log(`[measure] V ${mode} ${nn} ${JSON.stringify(r)}`);
  expect(r.filter((x) => x.missing).map((x) => x.w), `[전제] ${mode} ${nn} 칩 셋 보임`).toEqual([]);
  if (mode !== 'all-on') return;
  for (const x of r) {
    expect(x.sw <= x.cw, `★켬 ${nn} «${x.w}» 글 다 보임(scrollWidth ${x.sw} ≤ clientWidth ${x.cw})`).toBe(true);
    /* 칩 높이 = dev 96ad566be 와 같음(안 줄어듦) · dev 값 20 = editor-props.css:772·801 --cv-chip-size(지디 판 · «≥ 24» 걷음) */
    expect(x.h, `★켬 ${nn} «${x.w}» 칩 offsetHeight ≥ dev 20(안 줄어듦)`).toBeGreaterThanOrEqual(DEV_CHIP_H);
  }
});
