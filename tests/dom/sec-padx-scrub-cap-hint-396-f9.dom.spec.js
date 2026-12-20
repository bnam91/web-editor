/* sec-padx-scrub-cap-hint-396-f9 — #396 빨 먼저(현빈 결정 · 탑 261219 · f9 시험 손 · 고칠 손 f6 · 앱 0 · 바탕 train 01ebcfe16)
 *   원문: 섹션 좌우 패딩 끌개(#sec-padx-number-scrub) 93 → 100 상한 닿은 뒤 계속 끄는 중 = 패딩 띠(body.gdt-pad-on) 꺼짐
 *   까닭(f4 짐작 · f9 읽음 _helpers.js wireNumberScrub): 상한 뒤 값 무변 → input 안 쏨 → _showPadXHint 안 부름 → 400ms 타이머가 띠를 걷음
 *   S1 [빨] 93 에서 끌개 진짜 끌기 → 100 닿은 뒤 오른쪽으로 계속 끎(≥ 700ms · 누른 채) = 띠 켜짐 그대로 · --gdt-pad-l 100px
 *   S2 [지킴] 원문 «같은 꼴»(안 잼) — train 01ebcfe16 헤드리스 ×1 = 초(재현 0 · 빨 아님 · 고친 뒤 깨지지 않게 둠): 50 에서 몇 px 끌어 값 바꾼 뒤 누른 채 멈춤(≥ 700ms · 움직임 0) = 띠 켜짐 그대로
 *   SC [대조] 50 에서 상한 안 닿게 ±1 오가며 같은 시간 끎 = 띠 켜짐(지금 초)
 *   고정 대기 0(시간은 마우스 움직임 고리로만) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, v0) {
  const errs = await bootApp(page);
  await page.evaluate(async (v0) => {
    const s = await window.addSection(); s.id = 'sP'; const inner = s.querySelector('.section-inner');
    inner.style.paddingLeft = inner.style.paddingRight = v0 + 'px'; inner.dataset.paddingX = String(v0);
    window.deselectAll(); window.selectSection(s); await window.showSectionProperties?.(s);
  }, v0);
  await expect.poll(() => page.evaluate(() => document.getElementById('sec-padx-number')?.value ?? null), { message: `[전제] 좌우 패딩 칸 = ${v0}` }).toBe(String(v0));
  await expect.poll(() => page.evaluate(() => window.readPadHintOn ? window.readPadHintOn() : null), { message: '[전제] 패딩 띠 켬(기본)' }).toBe(true);
  return errs;
}
const hint = (page) => page.evaluate(() => ({ on: document.body.classList.contains('gdt-pad-on'), l: document.querySelector('#sP .section-inner').style.getPropertyValue('--gdt-pad-l').trim(), v: document.getElementById('sec-padx-number').value }));
/* 누른 채 ms 동안 움직임 — step(i) = i 번째 x 덧 */
async function holdDrag(page, ms, step) {
  const h = page.locator('#panel-right #sec-padx-number-scrub'); await h.scrollIntoViewIfNeeded(); const b = await h.boundingBox();
  const x0 = b.x + b.width / 2, y0 = b.y + b.height / 2;
  await page.mouse.move(x0, y0); await page.mouse.down();
  const t0 = Date.now(); let i = 0;
  while (Date.now() - t0 < ms) { i++; await page.mouse.move(x0 + step(i), y0); await f2(page); }
  const mid = await hint(page);
  await page.mouse.up(); await f2(page);
  return mid;
}

test('S1 [빨] #396 93 → 100 상한 닿은 뒤 계속 끎(누른 채 ≥ 700ms) = 패딩 띠 그대로', async ({ page }) => {
  const errs = await scene(page, 93);
  const mid = await holdDrag(page, 700, (i) => Math.min(7 + i * 2, 120));
  expect(mid.v, '[전제] 값 = 상한 100').toBe('100');
  expect(mid, '★#396 상한 닿은 뒤 끄는 중 = 띠 켜짐 · 왼 띠 100px').toEqual({ on: true, l: '100px', v: '100' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S2 [지킴] #396 같은 꼴 — 값 바꾼 뒤 누른 채 멈춤(≥ 700ms) = 패딩 띠 그대로', async ({ page }) => {
  const errs = await scene(page, 50);
  const mid = await holdDrag(page, 700, (i) => (i < 5 ? i : 5));
  expect(mid.v, '[전제] 값 바뀜(50 아님)').not.toBe('50');
  expect(mid.on, '#396 누른 채 멈춘 동안 = 띠 켜짐').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('SC [대조] 상한 안 닿게 ±1 오가며 같은 시간 끎 = 띠 켜짐', async ({ page }) => {
  const errs = await scene(page, 50);
  const mid = await holdDrag(page, 700, (i) => (i % 2 ? 1 : 2));
  expect(mid.on, 'SC 끄는 중 띠 켜짐').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
