/* qa34a-dimmed-rows.dom.spec.js — ③④ ⓐ 흐린 줄 셋(60309e9a7 · 다른 손 시험): 조커 Rotation · 빈 에셋 VAR · 그림 에셋 눈
 *  ★눈 = aria-disabled(+ 클릭 가드) — 지디: disabled 속성 단언 안 함(맥에서 호버 title 이 먹힘). 진짜 마우스 좌표 클릭 · 고정 대기 0. */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const JOKER_WHY = '이 블럭은 회전이 없어요';

/* 끔 판(f8 가름 261231 · s0pos): dstd FAMILY 다 false 로 낸 apply.js(앱 파일 손 0 · overlay) = 옛 한글 갈래 */
const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
const allOff = (page) => page.evaluate(() => Object.values(window.dstdApply?.FAMILY || { x: 1 }).every((v) => v === false));
async function scene(page, add, cls, opts) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page, opts);   // opts 없음 = undefined = 하네스 옛 길 그대로 · 부름 글 하나(203 래칫)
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
  await rpTabFor(page, '#joker-rot-number', 'design'); await panelStill(page);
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
    await rpTabFor(page, '#asset-fill-color-chips', 'design'); await panelStill(page);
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
  await rpTabFor(page, '#asset-img-fill-eye', 'design'); await panelStill(page);
  const r = await page.evaluate(() => { const e = document.getElementById('asset-img-fill-eye'); return e && { aria: e.getAttribute('aria-disabled'), t: e.title, wT: e.parentElement.title, wTag: e.parentElement.tagName, pressed: e.getAttribute('aria-pressed') }; });
  expect(r, '#asset-img-fill-eye 없음').toBeTruthy();
  expect([r.aria, r.t, r.wT, r.wTag]).toEqual(['true', 'Hiding images comes later', 'Hiding images comes later', 'SPAN']);
  const before = await page.evaluate(() => document.getElementById('qa34aB').outerHTML), h0 = await tip(page);
  const c = await center(page, '#asset-img-fill-eye'); await page.mouse.click(c.x, c.y); await panelStill(page);
  const a = await page.evaluate(() => { const b = document.getElementById('qa34aB'), i = b.querySelector('img.asset-img'); return { html: b.outerHTML, src: !!b.dataset.imgSrc, painted: !!i && getComputedStyle(i).display !== 'none' && getComputedStyle(i).visibility !== 'hidden', hid: b.hasAttribute('data-fill-hidden') || b.hasAttribute('data-img-hidden'), pressed: document.getElementById('asset-img-fill-eye').getAttribute('aria-pressed') }; });
  expect([a.src, a.painted, a.hid, a.pressed], '그림 그대로 · 눈 안 눌림').toEqual([true, true, false, r.pressed]);
  expect(a.html).toBe(before);
  expect(await tip(page), '이력 칸').toEqual(h0);
  expect(errs).toEqual([]);
});

test('4 그림 든 에셋 Image 줄 hex 칸 = readonly + aria-disabled + title(칸·감싸개) · 진짜 클릭·블러 뒤에도 «Image» 그대로 · 이력 0 (d017fef6e)', async ({ page }) => {
  const errs = await scene(page, "addAssetBlock('standard')", 'asset-block');
  await page.evaluate((png) => { window.pushHistory('자리'); window.setAssetImageFromSrc(document.getElementById('qa34aB'), png); window.pushHistory('그림'); }, PNG);
  await realClickBlock(page, 'asset-block'); await panelStill(page);
  await rpTabFor(page, '#asset-img-hex', 'design'); await panelStill(page);
  const WHY = 'Image fills have no color value';   // 켬 영어 글자째(f8 가름 261231) · 끔 옛 «그림 칠은 색 값이 없어요» = 아래 4-off
  const r = await page.evaluate(() => { const h = document.getElementById('asset-img-hex'); return h && { v: h.value, ro: h.readOnly, aria: h.getAttribute('aria-disabled'), t: h.title, wT: h.closest('.prop-color-field')?.title }; });
  expect(r, '#asset-img-hex 없음').toBeTruthy();
  expect([r.v, r.ro, r.aria, r.t, r.wT], '칸 값 · readonly · aria-disabled · 칸 title · 감싸개 title').toEqual(['Image', true, 'true', WHY, WHY]);
  const before = await page.evaluate(() => document.getElementById('qa34aB').outerHTML), h0 = await tip(page);
  const c = await center(page, '#asset-img-hex'); await page.mouse.click(c.x, c.y);
  /* #293 지디 ⓑ(261219 · 뜻 바뀜): 흐린 글·숫자 칸 = 눌러도 초점 0 → 옛 «진짜 누름이 칸에 닿음(초점)» 갈음 = 초점 안 감 + 맨 글자 단축키(F·D·T) 안 샘(블럭 바이트·이력 무변 = 아래 그대로) */
  expect(await page.evaluate(() => document.activeElement?.id), '진짜 누름 = 흐린 칸에 초점 안 감(#293 지디 ⓑ)').not.toBe('asset-img-hex');
  expect(await page.evaluate(() => document.getElementById('asset-img-hex').value), '누른 채: A0A0A0 로 안 바뀜').toBe('Image');
  for (const k of ['f', 'd', 't']) await page.keyboard.press(k);
  await panelStill(page);
  expect(await page.evaluate(() => document.getElementById('qa34aB').outerHTML), '누른 뒤 F·D·T 맨 글자 단축키 안 샘(블럭 바이트 무변 · #293)').toBe(before);
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement?.id), '칸을 떠남').not.toBe('asset-img-hex');
  expect(await page.evaluate(() => document.getElementById('asset-img-hex').value), '블러 뒤').toBe('Image');
  expect(await page.evaluate(() => document.getElementById('qa34aB').outerHTML)).toBe(before);
  expect(await tip(page), '이력 칸').toEqual(h0);
  expect(errs).toEqual([]);
});

test('5 짝 가드: 그라데이션 글자 칠 hex 칸(aria-disabled 아님) = 옛 그대로 — 누르면 첫 정지점 HEX · 나가면 이름(Linear) (fill-std D15 꼴)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addTextBlock('body'); const b = [...sec.querySelectorAll('.text-block')].pop(); window.selectBlock?.(b.id); window.showTextProperties?.(b); });
  await page.waitForSelector('#txt-color', { state: 'attached' }); await panelStill(page);
  await page.evaluate(() => { const i = document.getElementById('txt-color'); const detail = { css: 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)', type: 'linear', angle: 90, stops: [{ color: '#ff0000', offset: 0, opacity: 1 }, { color: '#0000ff', offset: 1, opacity: 1 }], commit: true };
    i.dispatchEvent(new CustomEvent('goya-cp:gradient', { bubbles: true, detail })); i.dispatchEvent(new CustomEvent('goya-cp:gradient-commit', { bubbles: true, detail })); });
  await panelStill(page);
  const r = await page.evaluate(() => { const h = document.getElementById('txt-color-hex'); return { v: h.value, aria: h.getAttribute('aria-disabled'), kind: h.dataset.fillKind }; });
  expect([r.v, r.aria, r.kind], '이름 Linear · aria-disabled 아님').toEqual(['Linear', null, 'linear']);
  const c = await center(page, '#txt-color-hex'); await page.mouse.click(c.x, c.y);
  expect(await page.evaluate(() => document.activeElement?.id), '진짜 누름이 칸에 닿음').toBe('txt-color-hex');
  expect(await page.evaluate(() => document.getElementById('txt-color-hex').value), '누르면 첫 정지점 HEX(옛 그대로)').toBe('FF0000');
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.getElementById('txt-color-hex').value), '나가면 이름 복귀').toBe('Linear');
  expect(errs).toEqual([]);
});

test('4-off 깃발 끔 — 그림 든 에셋 Image 줄 hex 칸 title(칸·감싸개) = 옛 «그림 칠은 색 값이 없어요» · readonly · aria-disabled', async ({ page }) => {
  const errs = await scene(page, "addAssetBlock('standard')", 'asset-block', { overlay: offOverlay() });
  expect(await allOff(page), '[전제] FAMILY 다 false').toBe(true);
  await page.evaluate((png) => { window.pushHistory('자리'); window.setAssetImageFromSrc(document.getElementById('qa34aB'), png); window.pushHistory('그림'); }, PNG);
  await realClickBlock(page, 'asset-block'); await panelStill(page);
  await rpTabFor(page, '#asset-img-hex', 'design'); await panelStill(page);
  const WHY = '그림 칠은 색 값이 없어요';
  const r = await page.evaluate(() => { const h = document.getElementById('asset-img-hex'); return h && { v: h.value, ro: h.readOnly, aria: h.getAttribute('aria-disabled'), t: h.title, wT: h.closest('.prop-color-field')?.title }; });
  expect(r, '#asset-img-hex 없음').toBeTruthy();
  expect([r.v, r.ro, r.aria, r.t, r.wT], '칸 값 · readonly · aria-disabled · 칸 title · 감싸개 title').toEqual(['Image', true, 'true', WHY, WHY]);
  expect(errs).toEqual([]);
});
