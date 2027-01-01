/* modal-icon-more-slot-mk2.dom.spec.js — 한 칸 [둘] ⓐ 38 모달 아이콘 단추(지디 GO · 다리만 · 켬만 · 시험 손 = 미카사2 · 판 f8)
 *   흠(대성 one-slot-two 3bd6950f): 켬 다리 frame mdl-icon-pick 한 칸에 #mdl-icon-pick·#mdl-icon-more 둘 → 60·60 · 글 넘침.
 *   장면 = 대성 실측: addModalBlock() → #mdl-variant = icon(input·change) → Component 탭.
 *   켬 단언(all-on): 두 단추 폭 ≥ 제 .slot × 0.8 · scrollHeight ≤ clientHeight · 가운데 누름 = 그 단추 ·
 *     more 누름 = 아이콘 패널(#mdl-icn-back 보임 · #mdl-icon-more 없음) · pick 누름 = #iconify-modal 뜸(고르지 않음).
 *   끔(all-off) = 잣대 [measure] · 누름 동작만(끔 more 는 한글 두 줄 넘침 = 끔 폭·넘침 단언 0 · 대성).
 *   dev 켬 값 pick 60/120 · 26/22 · more 60/120 · 39/22 → 고침 120/120 · 183/183 · 22/22. 고정 대기 0. */
const { test, expect } = require('@playwright/test');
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

async function scene(page, mode) {
  await bootMode(page, mode);
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); window.addSection(); window.__mz = new Set(document.querySelectorAll('*')); });
  await page.evaluate(() => window.addModalBlock());
  await expect.poll(() => page.evaluate(() => { window.__mb = [...document.querySelectorAll('#canvas .modal-block')].find((e) => !window.__mz.has(e)); return !!window.__mb; }), { timeout: 30000, message: '[전제] 모달 블럭 생김' }).toBe(true);
  await page.evaluate(() => { const el = window.__mb; window.deselectAll?.(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); });
  await settle(page, `${mode} 모달 고름`);
  await page.waitForSelector('#mdl-variant', { state: 'attached', timeout: 15000 });
  await page.evaluate(() => { const v = document.getElementById('mdl-variant'); v.value = 'icon'; v.dispatchEvent(new Event('input', { bubbles: true })); v.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect.poll(() => page.evaluate(() => window.__mb?.dataset.variant), { timeout: 10000, message: '[전제] dataset.variant = icon' }).toBe('icon');
  await settle(page, `${mode} Icon 꼴`);
  await page.waitForSelector('#mdl-icon-more', { state: 'attached', timeout: 15000 });
  await showAny(page, '#mdl-icon-more');
}
for (const mode of ['all-on', 'all-off']) {
  test(`M1 ${mode} — #mdl-icon-pick·#mdl-icon-more 폭·안 넘침·누름 자리`, async ({ page }) => {
    await scene(page, mode);
    for (const id of ['mdl-icon-pick', 'mdl-icon-more']) judgeBtn(await look(page, id), id, mode);
  });
  test(`M2 ${mode} — #mdl-icon-more 누름 = 아이콘 패널(#mdl-icn-back 보임 · more 없음)`, async ({ page }) => {
    await scene(page, mode);
    const g = await look(page, 'mdl-icon-more');
    expect(g && g.vis && g.hit, `[전제] ${mode} more 보임·가운데 맞음`).toBe(true);
    await page.mouse.click(g.x, g.y);
    await expect.poll(() => page.evaluate(() => ({ back: !!document.getElementById('mdl-icn-back')?.getClientRects().length, more: !!document.getElementById('mdl-icon-more') })),
      { timeout: 10000, message: `★${mode} more 누른 뒤 아이콘 패널` }).toEqual({ back: true, more: false });
  });
  test(`M3 ${mode} — #mdl-icon-pick 누름 = #iconify-modal 뜸(고르지 않음)`, async ({ page }) => {
    await scene(page, mode);
    const g = await look(page, 'mdl-icon-pick');
    expect(g && g.vis && g.hit, `[전제] ${mode} pick 보임·가운데 맞음`).toBe(true);
    await page.mouse.click(g.x, g.y);
    await expect.poll(() => page.evaluate(() => !!document.getElementById('iconify-modal')?.getClientRects().length), { timeout: 10000, message: `★${mode} pick 누른 뒤 #iconify-modal 보임` }).toBe(true);
  });
}
