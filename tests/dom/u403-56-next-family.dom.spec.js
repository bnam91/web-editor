/* U403 56 조커 next 합침(지디 261227 (a) 조건 · 탑 = 시험 손 · 까닭 «56 next 합침 · 뜻 같게 행동으로»)
 * 옛 자 dstd-gen.test.mjs «G3 첫 판 묶음에 next 블럭 0» = import 금지 꼴 → 합친 뒤엔 «행동»으로 잼:
 *  N1 FAMILY.<56 묶음> 끔 = 56 패널에 표준 안 먹음(data-std-doc 0 · 패널 바이트 = 다 끔 판과 같음)
 *  N2 양성 = 그 묶음 켬이면 먹음(data-std-doc > 0 · 바이트 바뀜)
 *  N3 음성(옛 꼴 사본 · test.fail) = 끔인데 dstdApply 가 그 순간만 켬으로 읽게 심으면 N1 잣대가 빨
 * 묶음 열쇠 = FAMILY_SEL 에서 .joker-block 을 품은 열쇠(없으면 'next' — 합치기 전엔 N2 빨 = 아직 안 합침) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function boot(page) {
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  return errs;
}
/* 56 넣고 패널 엶 · fam = { 열쇠: 켬/끔 } 을 먼저 씀 · 패널이 두 raf 연속 같을 때까지(동기 술어) */
async function open56(page, fam) {
  await page.evaluate((f) => { const F = window.dstdApply.FAMILY; for (const k of Object.keys(F)) F[k] = f[k] ?? F[k]; for (const k of Object.keys(f)) F[k] = f[k]; }, fam);
  await page.evaluate(async () => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.();
    await window.addSection(); window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop());
    window.addJokerBlock();
  });
  await page.waitForFunction(() => !!document.querySelector('#canvas .joker-block'), null, { timeout: 10000 });
  await page.evaluate(() => { window.__u56 = document.querySelector('#canvas .joker-block'); window.__u56Last = undefined; window.openPanelForBlock(window.__u56); });
  await page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const same = window.__u56Last === h; window.__u56Last = h; return same; }, null, { polling: 'raf', timeout: 30000 });
  return page.evaluate(() => {
    const p = document.querySelector('#panel-right .panel-body');
    return { std: p.querySelectorAll('[data-std-doc]').length, html: p.innerHTML.replace(/\b[a-z][a-z0-9]{1,5}_[a-z0-9]{5,9}(?:_[a-z0-9]{5,9})?\b/g, 'ID') };
  });
}
const famKey = (page) => page.evaluate(() => { const S = window.dstdApply.FAMILY_SEL || {}; return Object.keys(S).find((k) => (S[k] || []).includes('.joker-block')) || 'next'; });
const allOff = (page) => page.evaluate(() => Object.fromEntries(Object.keys(window.dstdApply.FAMILY).map((k) => [k, false])));
const allOn = (page) => page.evaluate(() => Object.fromEntries(Object.keys(window.dstdApply.FAMILY).map((k) => [k, true])));

test('N1·N2 56 묶음 끔 = 표준 안 먹음(바이트 = 다 끔) · 켬 = 먹음(양성)', async ({ page }) => {
  test.setTimeout(90000);
  const errs = await boot(page);
  const K = await famKey(page);
  const base = await open56(page, await allOff(page));
  const off = await open56(page, { ...(await allOn(page)), [K]: false });
  const on = await open56(page, { ...(await allOn(page)), [K]: true });
  console.log(`[u56] 열쇠 ${K} · 다 끔 std ${base.std} · ${K} 끔 std ${off.std} · 켬 std ${on.std} · 끔=바탕 ${off.html === base.html} · 켬≠바탕 ${on.html !== base.html}`);
  expect(off.std, `★N1 ${K} 끔인데 56 에 data-std-doc`).toBe(0);
  expect(off.html === base.html, `★N1 ${K} 끔인데 56 패널 바이트가 다 끔 판과 다름`).toBe(true);
  expect(on.std, `[양성] N2 ${K} 켬이면 56 에 표준이 먹어야 함(0 = 아직 안 합침)`).toBeGreaterThan(0);
  expect(on.html !== base.html, `[양성] N2 ${K} 켬이면 패널 바뀜`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('N3 음성(옛 꼴 사본) — 끔인데 그 순간만 켬으로 읽게 심으면 N1 잣대가 빨', async ({ page }) => {
  test.fail(true, '심은 사본 = N1 이 잡아야 함(초록이면 잣대가 끔/켬을 못 가름)');
  test.setTimeout(90000);
  await boot(page);
  const K = await famKey(page);
  await page.evaluate((k) => { const orig = window.dstdApply; const F = orig.FAMILY; const w = function (...a) { const was = F[k]; F[k] = true; try { return orig.apply(this, a); } finally { F[k] = was; } }; Object.assign(w, orig); window.dstdApply = w; }, K);
  const off = await open56(page, { ...(await allOn(page)), [K]: false });
  expect(off.std, `N1 잣대: ${K} 끔인데 data-std-doc`).toBe(0);
});
