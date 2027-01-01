/* std6-family-flag-mk2.dom.spec.js — 0.9.17 24행 STD6-KOFIX-FAMILY-FLAG 시험(지디 배정 · 시험 손 = 미카사2 · 고친 손 f3 · 판 f8 · 바탕 dev 96ad566be · 고침 글 안 봄)
 *   뜻: 영어 낱말(Templates·회전/점선 …)을 켜는 «켬» 판정은 블럭 제 묶음 깃발로 — 묶음 하나만 끈 판에서 그 묶음 블럭 패널 = 다 끈 판과 바이트 같음(끔 바이트 0).
 *   판: 묶음마다 대표 블럭 하나(카탈로그 design-tab.json fam · _c7-scene STATES 에 있는 첫 블럭) × 세 판
 *     all-off(다 false) · one-off(다 true · 그 묶음만 false) · all-on(다 true)
 *   단언: one-off 의 그 블럭 패널(Design·Component 탭 innerHTML) == all-off 것 · [전제] all-on ≠ all-off(깃발이 그 블럭을 바꾸긴 함 · 아니면 헛초)
 *   aria-label: 목록 == 다 끈 판 · 회전 칸(aria 에 회전/rotat) aria 는 한글(지디 판 · _helpers 회전 숫자 칸 흠).
 *   misc(72·75)는 STATES 에 없어 안 잼. 고정 대기 0 · 화면 px 0. */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { STATES } = require('./_c7-scene.js');

const REP = { text: '01', asset: '14', shape: '22', frame: '28', chart: '29', card: '31', sticker: '59', next: '56' };
const famOverlay = (val) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8')
  .replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/(\w+)\s*:\s*(true|false)/g, (_, k) => `${k}: ${val(k)}`))]]);
const ph = (page, k) => page.evaluate((n) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(n); }), k);
const settle = (page, what) => expect.poll(async () => { const a = await ph(page, 1); return a.length > 0 && a === await ph(page, 2); }, { timeout: 30000, message: `[전제] ${what} 패널 멈춤·안 빔` }).toBe(true);

async function panelBytes(page, val, fam, [nn, add, cls], board) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page, { overlay: famOverlay(val) });
  const F = await page.evaluate(() => ({ ...(window.dstdApply?.FAMILY || {}) }));
  expect(Object.keys(F).length > 0 && Object.entries(F).every(([k, v]) => v === val(k)), `[전제] ${board} FAMILY ${JSON.stringify(F)}`).toBe(true);
  expect(fam in F, `[전제] FAMILY 에 ${fam}`).toBe(true);
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); window.addSection(); window.__vz = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const newOf = `[...document.querySelectorAll('#canvas .${cls}, .${cls}')].filter(e=>!window.__vz.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf, { timeout: 30000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.deselectAll?.(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, newOf);
  await settle(page, `${board} ${nn} 고름`);
  const out = {};
  for (const tab of ['design', 'component']) {
    const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${tab}"]`);
    if (await t.count() && !(await t.isDisabled())) { if ((await t.getAttribute('aria-selected')) !== 'true') { await t.evaluate((e) => e.click()); await settle(page, `${board} ${nn} ${tab} 탭`); } }
    out[tab] = await ph(page, 2);
    out[`${tab}Aria`] = await page.evaluate(() => [...document.querySelectorAll('#panel-right [aria-label]')].map((e) => e.getAttribute('aria-label')));
  }
  return out;
}
const firstDiff = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i >= a.length && a.length === b.length ? null : { at: i, off: a.slice(Math.max(0, i - 40), i + 80), other: b.slice(Math.max(0, i - 40), i + 80) }; };

for (const [fam, nn] of Object.entries(REP)) test(`STD6 ${fam}(${nn}) — 제 묶음만 끈 판 패널 = 다 끈 판 바이트 같음`, async ({ browser }) => {
  const st = STATES.find((s) => s[0] === nn);
  expect(st, `[전제] _c7-scene STATES 에 ${nn}`).toBeTruthy();
  const run = async (val, board) => { const p = await browser.newPage(); try { return await panelBytes(p, val, fam, st, board); } finally { await p.close(); } };
  const off = await run(() => false, 'all-off');
  const one = await run((k) => k !== fam, `one-off(${fam})`);
  const on = await run(() => true, 'all-on');
  const d = { design: firstDiff(off.design, one.design), component: firstDiff(off.component, one.component) };
  console.log(`[measure] STD6 ${fam} ${nn} len off ${off.design.length}/${off.component.length} · one ${one.design.length}/${one.component.length} · on ${on.design.length}/${on.component.length} · 첫 다름 ${JSON.stringify(d)}`);
  expect(on.design !== off.design || on.component !== off.component, `[전제] ${fam} ${nn} 켬 ≠ 끔(깃발이 이 블럭을 바꿈 · 아니면 헛초)`).toBe(true);
  /* aria-label 한글 단언(지디 판 · 회전 숫자 칸 aria 만 영어로 새던 흠): 제 묶음만 끈 판 aria-label 목록 = 다 끈 판 · 회전 칸 aria 는 한글 */
  const HAN = /[\uAC00-\uD7A3]/;
  const rot = (L) => L.filter((a) => /회전|rotat/i.test(a));
  console.log(`[measure] STD6 ${fam} ${nn} 회전 aria off ${JSON.stringify(rot([...off.designAria, ...off.componentAria]))} · one ${JSON.stringify(rot([...one.designAria, ...one.componentAria]))} · on ${JSON.stringify(rot([...on.designAria, ...on.componentAria]))}`);
  expect(one.designAria, `★${fam} ${nn} Design aria-label — 제 묶음만 끈 판 = 다 끈 판`).toEqual(off.designAria);
  expect(one.componentAria, `★${fam} ${nn} Component aria-label — 제 묶음만 끈 판 = 다 끈 판`).toEqual(off.componentAria);
  expect(rot([...one.designAria, ...one.componentAria]).filter((a) => !HAN.test(a)), `★${fam} ${nn} 제 묶음만 끈 판 회전 칸 aria-label 한글`).toEqual([]);
  expect(d.design, `★${fam} ${nn} Design 탭 — 제 묶음만 끈 판 = 다 끈 판(끔 바이트 0)`).toBeNull();
  expect(d.component, `★${fam} ${nn} Component 탭 — 제 묶음만 끈 판 = 다 끈 판(끔 바이트 0)`).toBeNull();
});
