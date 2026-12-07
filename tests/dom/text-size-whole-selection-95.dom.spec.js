/* text-size-whole-selection-95.dom.spec.js — 지디 95 = ⓐ 앞으로만 · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   글 블럭 편집 중 크기 칸(#txt-size-number) 적용: 글자 «전체»를 덮은 선택이면 블럭 전체 길(prop-text-wireup-text-edit.js applySizeToSel 의 range 없음 갈래 = contentEl font-size + 안쪽 font-size span 걷기)
 *   · 부분 선택이면 span 그대로 · 전체 덮음 = 선택이 tb-body 첫 글자~끝 글자 포함(앞뒤 빈 줄 <br> 무시) · 걷는 건 크기 속성만(색·굵기 span 손 0) · 옛 저장본 손 0
 *   W1 ⌘A 전체 선택 → 크기 18 진짜 입력 = contentEl font-size 18px · 안쪽 font-size span 0(30px span 걷힘) · 색 span·<b> 남음 · 블럭 높이 = 인라인 18 대조 블럭과 같음(±1)
 *   W2 앞 «AAA» 만 진짜 선택(Shift+→ ×3) → 18 = font-size 18px span 하나가 AAA 감쌈 · contentEl font-size 그대로
 *   W3 W1 뒤 진짜 ⌘Z 한 번 = 적용 전 저장본(이력 한 칸)
 *   길 = 블럭 진짜 더블클릭 편집 · 진짜 키 선택 · 패널 크기 칸 진짜 입력 + Enter · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const HTML = 'AAA <b>BBB</b> <span style="color: rgb(255, 0, 0);">CCC</span> <span style="font-size: 30px;">DDD</span>';

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (HTML) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const put = (id) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body', { content: 'x' }); const t = [...c.querySelectorAll('.text-block')].find((e) => !b.has(e)); t.id = id; t.querySelector('.tb-body').innerHTML = HTML; return t; };
    put('T'); const ref = put('REF'); const rb = ref.querySelector('.tb-body'); rb.innerHTML = 'AAA <b>BBB</b> <span style="color: rgb(255, 0, 0);">CCC</span> DDD'; rb.style.fontSize = '18px';   // 대조 = 인라인 18 블럭(안쪽 크기 span 0)
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    document.getElementById('T').scrollIntoView({ block: 'center', behavior: 'instant' });
  }, HTML);
  await settle(page);
  return { errs };
}
async function edit(page) {
  const r = await waitStableRect(page, '#T .tb-body');
  await page.mouse.dblclick(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate(() => document.querySelector('#T .tb-body').isContentEditable), '[전제] 진짜 더블클릭 = 편집').toBe(true);
}
async function setSize(page, v) {
  const box = page.locator('#txt-size-number'); expect(await box.count(), '[전제] 크기 칸').toBe(1);
  await box.click(); await page.keyboard.press('Meta+a'); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await frames2(page);
}
const look = (page) => page.evaluate(() => { const b = document.querySelector('#T .tb-body');
  return { fs: b.style.fontSize, sizeSpans: b.querySelectorAll('span[style*="font-size"]').length, color: !!b.querySelector('span[style*="color"]'), bold: !!b.querySelector('b'),
    h: document.getElementById('T').getBoundingClientRect().height, hRef: document.getElementById('REF').getBoundingClientRect().height,
    aaa: [...b.querySelectorAll('span[style*="font-size"]')].map((s) => ({ t: s.textContent, fs: s.style.fontSize })) }; });

test('W1 ⌘A 전체 → 18 = 블럭 font-size 18 · 안쪽 크기 span 0 · 색·굵기 남음 · 높이 = 인라인 18 대조와 같음', async ({ page }) => {
  const s = await scene(page); await edit(page);
  await page.keyboard.press('Meta+a'); await frames2(page);
  await setSize(page, 18);
  const l = await look(page);
  expect({ fs: l.fs, sizeSpans: l.sizeSpans, color: l.color, bold: l.bold, sameH: Math.abs(l.h - l.hRef) <= 1 }, `W1 ${JSON.stringify(l)}`).toEqual({ fs: '18px', sizeSpans: 0, color: true, bold: true, sameH: true });
  expect(s.errs).toEqual([]);
});
test('W2 앞 AAA 만 진짜 선택 → 18 = AAA 감싼 18px span · 블럭 font-size 그대로', async ({ page }) => {
  const s = await scene(page); await edit(page);
  const fs0 = await page.evaluate(() => document.querySelector('#T .tb-body').style.fontSize);
  await page.keyboard.press('Meta+ArrowUp'); await page.keyboard.press('Home');
  for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+ArrowRight');
  expect(await page.evaluate(() => String(window.getSelection())), '[전제] 진짜 선택 = AAA').toBe('AAA');
  await setSize(page, 18);
  const l = await look(page);
  expect({ fs: l.fs, aaa: l.aaa.some((x) => x.t === 'AAA' && x.fs === '18px') }, `W2 ${JSON.stringify(l)}`).toEqual({ fs: fs0, aaa: true });
  expect(s.errs).toEqual([]);
});
test('W3 W1 뒤 진짜 ⌘Z 한 번 = 적용 전 저장본', async ({ page }) => {
  const s = await scene(page);
  const ser0 = await page.evaluate(() => window.getSerializedCanvas());
  await edit(page); await page.keyboard.press('Meta+a'); await setSize(page, 18);
  await page.keyboard.press('Escape'); await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await frames2(page);
  await page.keyboard.press('Meta+z'); await frames2(page);
  expect(await page.evaluate(() => window.getSerializedCanvas()) === ser0, 'W3 ⌘Z 한 번 = 적용 전').toBe(true);
  expect(s.errs).toEqual([]);
});
