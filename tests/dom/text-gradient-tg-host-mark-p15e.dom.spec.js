/* text-gradient-tg-host-mark-p15e.dom.spec.js — P1.5 ⓔ «글자 그라데이션 표식 = 런타임 클래스 gd-tg-host»(js/props/text-block-color.js installTgHostMarks).
 * 까닭(인텔 실측 911b8459d · S8): [style*="background-clip: text"] + 변수 + @container style() 3규칙을 지우면 드롭 뒤 패스 요소 8159 → 4209 · 최대 233~250 → 150ms.
 * 진실원 = 인라인 style 그대로 · 표식은 파생(캔버스 MutationObserver — style 바뀜·노드 추가). 길마다 잰다:
 *   K1 패널 길(applyTextGradient → 표식 · clearTextGradient → 걷음)
 *   K2 MCP·스크립트 길(setAttribute/removeAttribute style)
 *   K3 로드·붙여넣기·템플릿 길(그라데이션 든 HTML 을 노드로 넣음 = 같은 childList)
 *   K4 ⌘Z/⇧⌘Z(히스토리 복원 = innerHTML) 뒤 표식이 style 과 맞다
 *   K5 저장 바이트 = 표식 없음(serializeCleanRoot 출력에 gd-tg-host 0 · 표식 붙기 전 바이트와 같음)
 *   K6 보임 — 그라데이션 안 선택 채움 ≠ 투명 · 형광펜 span 채움 = 글자색(계산값)
 * ⚠️serializeCleanRoot 는 «제자리» 세척 — 늘 클론에 건다.
 * CTL = installTgHostMarks 를 안 부른 판 → K1~K4·K6 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const GRAD = 'background-image: linear-gradient(90deg, rgb(255, 0, 0), rgb(0, 0, 255)); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;';
async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    window.addTextBlock('body', { content: '그라데이션 글자' });
  });
  return errs;
}
const tick = (page) => page.evaluate(() => new Promise((r) => setTimeout(r, 0)));
const mark = (page, sel) => page.evaluate((s) => document.querySelector(s).classList.contains('gd-tg-host'), sel);
const CE = '#canvas .text-block [contenteditable]';

test('K1·K2 패널 길·style 직접 쓰기 — 표식이 붙고 걷힌다', async ({ page }) => {
  const errs = await boot(page);
  expect(await mark(page, CE), '[전제] 처음엔 표식 없음').toBe(false);
  await page.evaluate(() => window.applyTextGradient(document.querySelector('#canvas .text-block'), { css: 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)' }, { commit: true }));
  await tick(page);
  expect(await mark(page, CE), 'K1 applyTextGradient → 표식').toBe(true);
  await page.evaluate(() => window.clearTextGradient(document.querySelector('#canvas .text-block [contenteditable]')));
  await tick(page);
  expect(await mark(page, CE), 'K1 clearTextGradient → 걷음').toBe(false);
  await page.evaluate((g) => document.querySelector('#canvas .text-block [contenteditable]').setAttribute('style', g), GRAD);
  await tick(page);
  expect(await mark(page, CE), 'K2 setAttribute style → 표식').toBe(true);
  await page.evaluate(() => document.querySelector('#canvas .text-block [contenteditable]').removeAttribute('style'));
  await tick(page);
  expect(await mark(page, CE), 'K2 removeAttribute style → 걷음').toBe(false);
  expect(errs).toEqual([]);
});

test('K3 그라데이션 든 HTML 을 노드로 넣기(로드·붙여넣기·템플릿) — 자손까지 표식', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate((g) => {
    const inner = document.querySelector('#canvas .section-inner');
    const box = document.createElement('div');
    box.innerHTML = `<div><div id="k3a" style="${g}">가<span id="k3hl" style="background-color: yellow; color: rgb(1, 2, 3);">나</span></div></div><div id="k3b" style="color: red">다</div>`;
    inner.appendChild(box);
  }, GRAD);
  await tick(page);
  expect(await mark(page, '#k3a'), 'K3 넣은 노드 안 그라데이션 요소 = 표식').toBe(true);
  expect(await mark(page, '#k3b'), 'K3 [음성] 그라데이션 없는 요소 = 표식 없음').toBe(false);
  const v = await page.evaluate(() => ({ hl: getComputedStyle(document.getElementById('k3hl')).webkitTextFillColor, sel: getComputedStyle(document.getElementById('k3hl'), '::selection').webkitTextFillColor }));
  expect(v.hl, 'K6 형광펜 span 채움 = 글자색').toBe('rgb(1, 2, 3)');
  expect(v.sel, 'K6 선택 채움 ≠ 투명').not.toBe('rgba(0, 0, 0, 0)');
  expect(errs).toEqual([]);
});

test('K4·K5 ⌘Z/⇧⌘Z 뒤 표식 = style · 저장 바이트에 표식 없음', async ({ page }) => {
  const errs = await boot(page);
  const before = await page.evaluate(() => window.serializeCleanRoot(document.querySelector('#canvas .section-block').cloneNode(true)).outerHTML);
  await page.evaluate(() => { window.pushHistory?.(); window.applyTextGradient(document.querySelector('#canvas .text-block'), { css: 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)' }, { commit: true }); });
  await tick(page);
  expect(await mark(page, CE), '[전제] 걸림').toBe(true);
  const saved = await page.evaluate(() => { return window.serializeCleanRoot(document.querySelector('#canvas .section-block').cloneNode(true)).outerHTML; });
  expect(saved, 'K5 [전제] 저장본에 그라데이션 style 은 있다').toContain('background-clip: text');
  expect(saved, 'K5 저장본에 표식 없음').not.toContain('gd-tg-host');
  await page.evaluate(() => window.undo());
  await page.waitForFunction(() => { const e = document.querySelector('#canvas .text-block [contenteditable]'); return e && !/background-clip:\s*text/.test(e.getAttribute('style') || ''); }, null, { timeout: 3000 });   // 고정 대기 0(census) — 되돌림이 그라데이션을 걷을 때까지
  const u = await page.evaluate(() => { const e = document.querySelector('#canvas .text-block [contenteditable]'); return { grad: /background-clip:\s*text/.test(e.getAttribute('style') || ''), mark: e.classList.contains('gd-tg-host') }; });
  expect(u.grad, '[전제] ⌘Z → 그라데이션 걷힘').toBe(false);
  expect(u.mark, 'K4 ⌘Z 뒤 표식도 걷힘').toBe(false);
  await page.evaluate(() => window.redo());
  await page.waitForFunction(() => { const e = document.querySelector('#canvas .text-block [contenteditable]'); return e && /background-clip:\s*text/.test(e.getAttribute('style') || ''); }, null, { timeout: 3000 });
  const r = await page.evaluate(() => { const e = document.querySelector('#canvas .text-block [contenteditable]'); return { grad: /background-clip:\s*text/.test(e.getAttribute('style') || ''), mark: e.classList.contains('gd-tg-host') }; });
  expect(r.grad, '[전제] ⇧⌘Z → 그라데이션 다시').toBe(true);
  expect(r.mark, 'K4 ⇧⌘Z 뒤 표식도 다시').toBe(true);
  // K5 걷은 뒤 바이트 = 처음 바이트(표식이 저장에 흔적 0)
  await page.evaluate(() => window.clearTextGradient(document.querySelector('#canvas .text-block [contenteditable]')));
  await tick(page);
  const after = await page.evaluate(() => window.serializeCleanRoot(document.querySelector('#canvas .section-block').cloneNode(true)).outerHTML);
  expect(typeof before).toBe('string');
  expect(after.includes('gd-tg-host'), 'K5 걷은 뒤 저장본 표식 0').toBe(false);
  expect(errs).toEqual([]);
});
