/* qa34a-dimmed-rows.dom.spec.js — ③④ ⓐ 흐린 줄 셋(60309e9a7 · 다른 손 시험): 조커 Rotation · 빈 에셋 VAR · 그림 에셋 눈
 *  ★눈 = aria-disabled(+ 클릭 가드) — 지디: disabled 속성 단언 안 함(맥에서 호버 title 이 먹힘). 진짜 마우스 좌표 클릭 · 고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const JOKER_WHY = '이 블럭은 회전이 없어요';

async function scene(page, add, cls) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async ([add, cls]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    await (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'qa34aB'; window.deselectAll?.();
  }, [add, cls]);
  return errs;
}
const realClickBlock = async (page, cls) => {   // 블럭 한가운데 진짜 마우스 누름 → 패널이 열림
  const box = await page.evaluate((cls) => { const e = document.getElementById('qa34aB'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, cls);
  await page.mouse.click(box.x, box.y);
};
const panelStill = (page) => expect.poll(async () => {
  const a = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML))));
  const b = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML)))));
  return a === b && a.length > 0;
}, { timeout: 30000 }).toBe(true);
const tip = (page) => page.evaluate(() => { const t = window.getHistoryTip(); return [t.pos, t.len]; });
const center = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);

test('1 조커 Rotation = 흐린 줄 + 까닭(칸·줄 title) · 쳐도 끌어도 바뀜 0', async ({ page }) => {
  const errs = await scene(page, 'addJokerBlock()', 'joker-block');
  await realClickBlock(page, 'joker-block'); await panelStill(page);
  await rpTabFor(page, '#joker-rot-number'); await panelStill(page);
  const r = await page.evaluate(() => { const n = document.getElementById('joker-rot-number'); const row = n?.closest('.prop-rot-row'); return n && { aria: n.getAttribute('aria-disabled'), dis: n.disabled, t: n.title, rowT: row?.title, off: row?.hasAttribute('data-rot-off') }; });
  expect(r, '조커 Position 에 #joker-rot-number 없음').toBeTruthy();
  expect([r.aria, r.t, r.rowT, r.off], '칸 aria-disabled · 칸 title · 줄 title').toEqual(['true', JOKER_WHY, JOKER_WHY, true]);
  const before = await page.evaluate(() => document.getElementById('qa34aB').outerHTML), h0 = await tip(page);
  const n = await center(page, '#joker-rot-number');
  await page.mouse.click(n.x, n.y); await page.keyboard.type('45'); await page.keyboard.press('Enter');
  const s = await center(page, '#joker-rot-number-scrub');
  await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(s.x + 60, s.y, { steps: 6 }); await page.mouse.up();
  await panelStill(page);
  expect(await page.evaluate(() => document.getElementById('joker-rot-number').value), '친 값이 들어감').toBe('0');
  expect(await page.evaluate(() => document.getElementById('qa34aB').outerHTML), '블럭 바뀜').toBe(before);
  expect(await tip(page), '이력 칸').toEqual(h0);
  expect(errs).toEqual([]);
});

for (const [name, solid, why] of [['체커(Image) 줄', false, '그림 칠엔 색 변수가 없어요'], ['단색 칠', true, '에셋 칠은 색 변수 묶기가 아직 없어요']]) {
  test(`2 빈 에셋 Fill VAR 줄 — ${name} = 흐림 + 까닭 · 눌러도 0`, async ({ page }) => {
    const errs = await scene(page, "addAssetBlock('standard')", 'asset-block');
    if (solid) await page.evaluate(() => { document.getElementById('qa34aB').dataset.bgColor = '#ff0000'; });
    await realClickBlock(page, 'asset-block'); await panelStill(page);
    await rpTabFor(page, '#asset-fill-color-chips'); await panelStill(page);
    const r = await page.evaluate(() => { const e = document.getElementById('asset-fill-color-chips'); return e && { aria: e.getAttribute('aria-disabled'), t: e.title, op: getComputedStyle(e).opacity, label: e.textContent.trim(), btns: e.querySelectorAll('button').length }; });
    expect(r, '#asset-fill-color-chips 없음').toBeTruthy();
    expect([r.aria, r.t, r.label, r.btns]).toEqual(['true', why, 'VAR', 0]);
    expect(Number(r.op), '흐림').toBeLessThan(1);
    const before = await page.evaluate(() => document.getElementById('qa34aB').outerHTML), h0 = await tip(page);
    const c = await center(page, '#asset-fill-color-chips'); await page.mouse.click(c.x, c.y); await panelStill(page);
    expect(await page.evaluate(() => document.getElementById('qa34aB').outerHTML)).toBe(before);
    expect(await tip(page)).toEqual(h0);
    expect(await page.evaluate(() => !document.querySelector('.cv-pop, .cv-popover, [data-var-menu]:not([hidden])'))).toBe(true);
    expect(errs).toEqual([]);
  });
}

test('3 그림 든 에셋 Image 줄 눈 = aria-disabled + «이미지 숨기기는 다음 판»(단추·감싸개) · 진짜 클릭 바뀜 0', async ({ page }) => {
  const errs = await scene(page, "addAssetBlock('standard')", 'asset-block');
  await page.evaluate((png) => { window.pushHistory('자리'); window.setAssetImageFromSrc(document.getElementById('qa34aB'), png); window.pushHistory('그림'); }, PNG);
  await realClickBlock(page, 'asset-block'); await panelStill(page);
  await rpTabFor(page, '#asset-img-fill-eye'); await panelStill(page);
  const r = await page.evaluate(() => { const e = document.getElementById('asset-img-fill-eye'); return e && { aria: e.getAttribute('aria-disabled'), t: e.title, wT: e.parentElement.title, wTag: e.parentElement.tagName, pressed: e.getAttribute('aria-pressed') }; });
  expect(r, '#asset-img-fill-eye 없음').toBeTruthy();
  expect([r.aria, r.t, r.wT, r.wTag]).toEqual(['true', '이미지 숨기기는 다음 판', '이미지 숨기기는 다음 판', 'SPAN']);
  const before = await page.evaluate(() => document.getElementById('qa34aB').outerHTML), h0 = await tip(page);
  const c = await center(page, '#asset-img-fill-eye'); await page.mouse.click(c.x, c.y); await panelStill(page);
  const a = await page.evaluate(() => { const b = document.getElementById('qa34aB'), i = b.querySelector('img.asset-img'); return { html: b.outerHTML, src: !!b.dataset.imgSrc, painted: !!i && getComputedStyle(i).display !== 'none' && getComputedStyle(i).visibility !== 'hidden', hid: b.hasAttribute('data-fill-hidden') || b.hasAttribute('data-img-hidden'), pressed: document.getElementById('asset-img-fill-eye').getAttribute('aria-pressed') }; });
  expect([a.src, a.painted, a.hid, a.pressed], '그림 그대로 · 눈 안 눌림').toEqual([true, true, false, r.pressed]);
  expect(a.html).toBe(before);
  expect(await tip(page), '이력 칸').toEqual(h0);
  expect(errs).toEqual([]);
});
