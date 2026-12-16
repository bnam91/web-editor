/* rp-284-buzz39-undo-align-f5.dom.spec.js — #284 HF09141-BUZZ39-UNDO-ALIGN-01 빨 먼저(f5 시험 손 · train aece5f46a 위 · 앱 0 · 탑 261217)
 *   원문(실앱채점2 :27-30): 블럭 39(Buzz) Design 정렬 단추(안의 블럭·섹션 정렬 · 90° 회전) 누른 뒤 ⌘Z 한 번에 안 돌아옴 · ffb3 전 판도 같음 · 55 그리드는 돌아옴
 *   ★ 누름(진짜 마우스) → 바뀜(전제) → ⌘Z 한 번 = 누르기 전 블럭 바이트(고른 표시만 뺀 outerHTML)
 *   S1 Position 줄 «나»(기본) 가로 오른 · S2 «자식» 가로 오른 · S3 90° 회전(#ss-rotate-90) · S4 Component 배치 «스택»(#bzf-layout)
 *   [대조] 55(addDuoBlock 그리드) 같은 S1 = ⌘Z 한 번에 돌아옴(원문 «55 는 돌아옴») · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const mclick = async (page, sel) => { const l = page.locator(sel).first(); if (!(await l.count())) return false; await l.scrollIntoViewIfNeeded().catch(() => {}); const b = await l.boundingBox(); if (!b) return false; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); return true; };
/* 장면 = hf0914-align-red-f4 openBlock 꼴(새 섹션 · add* · 새 블럭 진짜 누름으로 고름) */
async function openBlock(page, add, cls) {
  await page.setViewportSize({ width: 1600, height: 1100 }); const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll(); window.addSection(); window.__gBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const sel = `[...document.querySelectorAll('#canvas .${cls}')].filter(e=>!window.__gBefore.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, sel, { timeout: 30000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.__gT = el; window.__gId = el.id; window.deselectAll(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, sel);
  await expect.poll(() => page.evaluate(() => document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.getAttribute('data-copy-id') === window.__gId), { message: '[전제] 새 블럭 패널 열림' }).toBe(true);
  await page.evaluate(() => window.clearHistory?.());
  return errs;
}
/* 블럭 바이트 = 고른 표시(selected 등) 뺀 outerHTML · ⌘Z 가 노드를 갈아 끼움 → id 로 다시 잡음
   banner(48) 은 제 style height 만 뺌 = ⌘Z 뒤 height:260px 덧(#262 · 다른 줄) — 이 줄과 섞지 않음 */
const bytes = (page) => page.evaluate(() => { const b = document.getElementById(window.__gId); if (!b) return 'NO-BLOCK';
  const c = b.cloneNode(true); [c, ...c.querySelectorAll('*')].forEach((e) => { e.classList?.remove('selected', 'hover', 'is-hover', 'multi-selected'); if (e.classList && !e.classList.length) e.removeAttribute('class'); });
  if (c.matches('[data-banner-preset]')) c.style.removeProperty('height');
  /* v2(f9 탐침 · 탑 261217): 속성 «자리 순서»만 거름 — ⌘Z 뒤 글 칸 contenteditable 이 다시 붙어 끝으로 감(값·이름 같음) · 이름순으로 세워 견줌(gd-has-sel 등 값은 손 0) */
  [c, ...c.querySelectorAll('*')].forEach((e) => { const at = [...e.attributes].map((x) => [x.name, x.value]).sort((p, q) => (p[0] < q[0] ? -1 : 1)); at.forEach(([n]) => e.removeAttribute(n)); at.forEach(([n, v]) => e.setAttribute(n, v)); });
  return c.outerHTML; });
const POS = '#panel-right .prop-section[data-sec="position"]';
const rowBtn = (k) => `${POS} [data-float-align-row] .prop-align-btn[data-float-align="${k}"]`;
async function undoOnce(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('ControlOrMeta+z'); await raf(page); }
/* 한 장면: 누름(진짜 마우스) → 바뀜(전제) → ⌘Z 한 번 → 누르기 전 바이트 */
async function pressUndo(page, what, sel, tab = 'design', prep) {
  await rpTab(page, tab); await raf(page);
  if (prep) await prep(page);
  const s0 = await bytes(page);
  expect(await mclick(page, sel), `[전제] ${what} 단추 ${sel}`).toBe(true); await raf(page);
  const s1 = await bytes(page);
  expect(s1 !== s0, `[전제] ${what} 누름 = 블럭 바뀜`).toBe(true);
  await undoOnce(page);
  return { s0, s2: await bytes(page) };
}
const toChild = (page) => mclick(page, `${POS} [data-align-target-v="child"]`);

const B39 = (p) => openBlock(p, 'addBuzzBlock()', 'frame-block');
test('#284 ★S1 39 Position «나» 가로 오른 → ⌘Z 한 번 = 누르기 전', async ({ page }) => {
  const errs = await B39(page); const r = await pressUndo(page, '39 나 가로 오른', rowBtn('r'));
  expect.soft(r.s2, '★39 «나» 정렬 ⌘Z 한 번 = 누르기 전 바이트').toBe(r.s0); expect.soft(errs, errs.join(' | ')).toEqual([]);
});
test('#284 ★S2 39 Position «자식» 가로 오른 → ⌘Z 한 번 = 누르기 전', async ({ page }) => {
  const errs = await B39(page); const r = await pressUndo(page, '39 자식 가로 오른', rowBtn('r'), 'design', async (p) => { expect(await toChild(p), '[전제] 자식 토글').toBe(true); });
  expect.soft(r.s2, '★39 «자식» 정렬 ⌘Z 한 번 = 누르기 전 바이트').toBe(r.s0); expect.soft(errs, errs.join(' | ')).toEqual([]);
});
test('#284 ★S3 39 90° 회전 → ⌘Z 한 번 = 누르기 전', async ({ page }) => {
  const errs = await B39(page); const r = await pressUndo(page, '39 90° 회전', '#panel-right #ss-rotate-90');
  expect.soft(r.s2, '★39 90° 회전 ⌘Z 한 번 = 누르기 전 바이트').toBe(r.s0); expect.soft(errs, errs.join(' | ')).toEqual([]);
});
test('#284 ★S4 39 Component 배치 «스택» → ⌘Z 한 번 = 누르기 전', async ({ page }) => {
  const errs = await B39(page); const r = await pressUndo(page, '39 배치 스택', '#panel-right #bzf-layout .prop-align-btn[data-val="stack"]', 'component');
  expect.soft(r.s2, '★39 배치 «스택» ⌘Z 한 번 = 누르기 전 바이트').toBe(r.s0); expect.soft(errs, errs.join(' | ')).toEqual([]);
});
test('#284 [대조] 55 그리드 Position «나» 가로 오른 → ⌘Z 한 번 = 누르기 전(원문 «55 는 돌아옴»)', async ({ page }) => {
  const errs = await openBlock(page, 'addDuoBlock()', 'grid-block'); const r = await pressUndo(page, '55 나 가로 오른', rowBtn('r'));
  expect(r.s2, '[대조] 55 정렬 ⌘Z 한 번 = 누르기 전 바이트(길이 산다)').toBe(r.s0); expect.soft(errs, errs.join(' | ')).toEqual([]);
});
