/* band-after-zoom.dom.spec.js — SECTION-BAND-NO-MOVE-AFTER-ZOOM-01(시트 0.9.14 #170 · 지디)
 *
 * 증상: 줌을 바꾼 뒤(applyZoom) 포인터를 안 움직이고 섹션 경계 밖 2px 에서 바로 누르면 아래 섹션 띠가 안 떠 → 아래 섹션·캔버스가 받음
 *   자리 = js/section-bottom-handle.js nearBottom · bandEdgeOverHz 가 pointermove 에서만 셈(옛 shortcut «눌러 보기 전 마우스가 움직여야»)
 * 장면(실제 마우스): 섹션 둘 · 줌 100 에서 마우스를 «줌 60 뒤 섹션1 경계 밖 2px» 가 될 화면 자리로 옮겨 둠 → applyZoom(60)(움직임 0) → 그 자리 누름
 *   B1 누름 = 섹션1 띠(끌기 시작 · section-bottom-dragging) · 아래 섹션 안 골라짐
 *   B2 [지킴 · 양성대조] 줌 뒤 포인터를 한 번 움직이고 누름 = 띠(옛 길 그대로)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/band-after-zoom.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    for (const id of ['bz1', 'bz2']) { const s = await window.addSection(); s.id = id; window.selectSection(s); window.addTextBlock('body'); }
    window.deselectAll(); window.applyZoom?.(100);
  });
  await waitZoomSettled(page, 100);
  return errs;
}
/* 줌 z 에서 섹션1 경계 밖 2px 화면 자리(가로 = 섹션 가운데) */
const spotAt = async (page, z) => { await page.evaluate((z) => window.applyZoom(z), z); await waitZoomSettled(page, z); await raf(page);
  return page.evaluate(() => { const r = document.getElementById('bz1').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.bottom + 2) }; }); };
const state = (page) => page.evaluate(() => ({ drag: !!document.querySelector('#bz1.section-bottom-dragging'), sel2: document.getElementById('bz2').classList.contains('selected'),
  show: !!document.querySelector('#bz1 > .section-bottom-handle.sbh-show, #bz1 > [class*="sbh"].sbh-show') }));

test('B1 줌 바꾼 뒤 움직임 0 · 경계 밖 2px 누름 = 섹션1 띠(아래 섹션 안 골라짐)', async ({ page }) => {
  const errs = await scene(page);
  const p = await spotAt(page, 60);                    // 줌 60 에서 잴 자리
  await page.evaluate(() => window.applyZoom(100)); await waitZoomSettled(page, 100); await raf(page);
  await page.mouse.move(p.x, p.y);                     // 줌 100 에서 그 화면 자리로(그때는 섹션 안 어딘가)
  await page.evaluate(() => window.applyZoom(60)); await waitZoomSettled(page, 60); await raf(page);   // ★움직임 0 — 이제 포인터 = 섹션1 경계 밖 2px
  const chk = await page.evaluate(({ x, y }) => { const r = document.getElementById('bz1').getBoundingClientRect(); return { dy: Math.round(y - r.bottom), inX: x >= r.left && x <= r.right }; }, p);
  expect(chk, '[전제] 포인터 = 섹션1 경계 밖 2px(가로 안)').toEqual({ dy: 2, inX: true });
  await page.mouse.down();
  const s = await state(page);
  await page.mouse.up(); await raf(page);
  console.log('[B1 실측]', JSON.stringify({ p, chk, s }));
  expect(s.drag, '★누름 = 섹션1 띠(끌기 시작)').toBe(true);
  expect(s.sel2, '★아래 섹션이 안 받음').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* B1b(태양 261206) — B1 은 줌 전 포인터가 섹션1 «안»이라 낡은 :hover 가 띠를 띄워 옛 코드(90aa59fe6)에서도 초록이었다(인텔 band-gate ① 2 passed).
 *   진짜 꼴 = 줌 전 포인터가 섹션1 «밖»(아래 섹션·간격) → 줌 60 → 100 뒤 그 자리가 섹션1 경계 밖 2px · 움직임 0 → 누름 */
test('B1b ★줌 전 포인터가 섹션1 밖 · 줌 60→100 뒤 움직임 0 · 경계 밖 2px 누름 = 섹션1 띠', async ({ page }) => {
  const errs = await scene(page);
  const p = await spotAt(page, 100);                   // 줌 100 에서 잴 자리
  await page.evaluate(() => window.applyZoom(60)); await waitZoomSettled(page, 60); await raf(page);
  await page.mouse.move(p.x, p.y);                     // 줌 60 에서 그 화면 자리로
  const pre = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('.section-block')?.id || '섹션 밖', p);
  expect(pre === 'bz1', `[전제] 줌 전 포인터 = 섹션1 밖(지금 ${pre})`).toBe(false);
  await page.evaluate(() => window.applyZoom(100)); await waitZoomSettled(page, 100); await raf(page);   // ★움직임 0
  const chk = await page.evaluate(({ x, y }) => { const r = document.getElementById('bz1').getBoundingClientRect(); return { dy: Math.round(y - r.bottom), inX: x >= r.left && x <= r.right }; }, p);
  expect(chk, '[전제] 포인터 = 섹션1 경계 밖 2px(가로 안)').toEqual({ dy: 2, inX: true });
  await page.mouse.down();
  const s = await state(page);
  await page.mouse.up(); await raf(page);
  console.log('[B1b 실측]', JSON.stringify({ p, pre, chk, s }));
  expect(s.drag, '★누름 = 섹션1 띠(끌기 시작)').toBe(true);
  expect(s.sel2, '★아래 섹션이 안 받음').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* B1c(탑-pos 짐작 · 태양 261206) — 253 다시 열림 꼴: 섹션 간격 50 · 줌 40 = 간격 화면 20 < 아래 섹션 hitzone 화면 26 → hitzone 이 섹션1 경계 밑을 덮음(bandEdgeOverHz 가 비킴을 켜야 함)
 *   줌 전 포인터 = 섹션1 밖(줌 25) → 줌 40 뒤 그 자리 = 섹션1 경계 밖 2px · 움직임 0 → 누름 */
test('B1c ★섹션 간격 50 · 줌 25→40 · 움직임 0 · 경계 밖 2px 누름 = 섹션1 띠(아래 hitzone 이 덮는 꼴)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { document.getElementById('canvas').style.gap = '50px'; });
  const p = await spotAt(page, 40);
  const hz = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.className || '', p);
  await page.evaluate(() => window.applyZoom(25)); await waitZoomSettled(page, 25); await raf(page);
  await page.mouse.move(p.x, p.y);
  const pre = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('.section-block')?.id || '섹션 밖', p);
  expect(pre === 'bz1', `[전제] 줌 전 포인터 = 섹션1 밖(지금 ${pre})`).toBe(false);
  await page.evaluate(() => window.applyZoom(40)); await waitZoomSettled(page, 40); await raf(page);   // ★움직임 0
  const chk = await page.evaluate(({ x, y }) => { const r = document.getElementById('bz1').getBoundingClientRect(); return { dy: Math.round(y - r.bottom), inX: x >= r.left && x <= r.right }; }, p);
  expect(chk, '[전제] 포인터 = 섹션1 경계 밖 2px(가로 안)').toEqual({ dy: 2, inX: true });
  await page.mouse.down();
  const s = await state(page);
  await page.mouse.up(); await raf(page);
  console.log('[B1c 실측]', JSON.stringify({ p, hz, pre, chk, s }));
  expect(s.drag, '★누름 = 섹션1 띠(끌기 시작)').toBe(true);
  expect(s.sel2, '★아래 섹션이 안 받음').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('B2 [지킴] 줌 뒤 포인터를 한 번 움직이고 누름 = 띠(옛 길)', async ({ page }) => {
  const errs = await scene(page);
  const p = await spotAt(page, 60);
  await page.mouse.move(p.x, p.y - 1); await page.mouse.move(p.x, p.y);   // 움직임 있음
  await page.mouse.down();
  const s = await state(page);
  await page.mouse.up(); await raf(page);
  console.log('[B2 실측]', JSON.stringify({ p, s }));
  expect([s.drag, s.sel2], '[지킴] 움직인 뒤 누름 = 띠').toEqual([true, false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
