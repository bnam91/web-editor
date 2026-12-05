/* ial-ungroup-pos.dom.spec.js — IAL-UNGROUP-RETURN-POS-01(지디 · 시트)
 *
 * 증상(옛 동작): IAL 켠 블럭을 묶기(⌘G) → 풀기 → IAL 끔 = 흐름 «맨 앞»(y 0)으로 감 — 묶기가 되돌아갈 자리 노트(overlayReturnParent/After)를 지우고
 *   풀기(section-drag.js ungroupBlock)가 «섹션 본문 맨 앞»(return-after '')으로 새로 달아서
 * 기대: 끄면 켜기 전 자리(앞뒤 형제 순서 · y) 그대로
 *   U1 흐름 글 셋(A·B·C) 중 가운데 B — IAL 켬 → 묶기 → 풀기 → 끔 = 순서 A·B·C · B 의 y 켜기 전 그대로(±1)
 *   U2 [지킴] 묶기·풀기 없이 켬 → 끔 = 같은 자리(옛 그대로)
 * 길 = 패널 IAL 단추(#txt-overlay-toggle) · groupSelectedBlocks · ungroupBlock(앱 함수) · 편집과 ⌘Z 사이 page.screenshot 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/ial-ungroup-pos.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); c.querySelector('.section-block').id = 'sU'; window.applyZoom?.(100); });
  await waitZoomSettled(page, 100);
  await page.evaluate(() => {
    const sec = document.getElementById('sU'), inner = sec.querySelector('.section-inner'); sec.scrollIntoView({ block: 'start' });
    [...inner.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); });
    for (const [id, t] of [['tuA', '앞 글 A'], ['tuB', '가운데 글 B'], ['tuC', '뒤 글 C']]) {
      const before = new Set(sec.querySelectorAll('.frame-block[data-text-frame]')); window.deselectAll(); window.selectSection(sec); window.addTextBlock('body');
      const tf = [...sec.querySelectorAll('.frame-block[data-text-frame]')].find((x) => !before.has(x)); tf.id = id;
      const ed = tf.querySelector('[class^="tb-"]'); ed.textContent = t; delete ed.dataset.isPlaceholder;
    }
    window.rebindAll?.(); window.deselectAll(); document.activeElement?.blur?.(); window.clearHistory?.();
  });
  await raf(page);
  return errs;
}
const st = (page) => page.evaluate(() => { const sec = document.getElementById('sU'), inner = sec.querySelector('.section-inner'), b = document.getElementById('tuB');
  return { order: [...inner.children].map((x) => x.id).filter((id) => /^tu[ABC]$/.test(id)), y: Math.round(b.getBoundingClientRect().top), ov: b.dataset.overlayBlock || null,
    par: b.parentElement?.id || b.parentElement?.className || null, ret: [b.dataset.overlayReturnParent ?? null, b.dataset.overlayReturnAfter ?? null] }; });
const toggle = async (page) => {
  await page.evaluate(() => { const tb = document.querySelector('#tuB .text-block'); window.deselectAll(); window.selectBlock?.(tb.id || 'tuB'); window.showTextProperties(tb); });
  await page.locator('#txt-overlay-toggle').click(); await raf(page); await raf(page);
};

test('U1 가운데 글 IAL 켬 → 묶기 → 풀기 → 끔 = 켜기 전 자리(순서 · y)', async ({ page }) => {
  const errs = await scene(page);
  const s0 = await st(page);
  expect(s0.order, '[전제] 흐름 A·B·C').toEqual(['tuA', 'tuB', 'tuC']);
  await toggle(page);
  const s1 = await st(page);
  expect(s1.ov, '[전제] 켬').toBe('true');
  await page.evaluate(() => { window.deselectAll(); document.querySelector('#tuB .text-block').classList.add('selected'); window.groupSelectedBlocks(); });
  await raf(page);
  const g = await page.evaluate(() => !!document.getElementById('tuB').closest('[data-group="true"]'));
  expect(g, '[전제] 묶임').toBe(true);
  await page.evaluate(() => window.ungroupBlock(document.getElementById('tuB').closest('[data-group="true"]')));
  await raf(page);
  const s2 = await st(page);
  console.log('[U1 풀기 뒤]', JSON.stringify(s2));
  expect(s2.ov, '[전제] 풀기 뒤 = 다시 떠 있음(옛 규약 · 섹션 직속 자식)').toBe('true');
  await toggle(page);
  const s3 = await st(page);
  console.log('[U1 끔 뒤]', JSON.stringify({ s0, s3 }));
  expect(s3.ov, '[전제] 끔').toBe(null);
  expect(s3.order, '★끔 = 켜기 전 순서 A·B·C(맨 앞 아님)').toEqual(['tuA', 'tuB', 'tuC']);
  expect(Math.abs(s3.y - s0.y) <= 1, `★끔 = 켜기 전 y ${JSON.stringify([s0.y, s3.y])}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('U2 [지킴] 묶기·풀기 없이 켬 → 끔 = 같은 자리', async ({ page }) => {
  const errs = await scene(page);
  const s0 = await st(page);
  await toggle(page); await toggle(page);
  const s1 = await st(page);
  expect([s1.ov, s1.order], '[지킴] 옛 그대로').toEqual([null, ['tuA', 'tuB', 'tuC']]);
  expect(Math.abs(s1.y - s0.y) <= 1).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* U3(지디 · 3a54a25cc 직접 읽음) — 둘째 묶기 갈래(block-factory.js _nestFloat 오버레이 블럭 갈래 · 여러 블럭 함께 묶기 = 떠 있는 B + 흐름 C → 새 그룹에 B 를 «자리 그대로» 넣음)
 *   도 되돌아갈 자리 노트를 지운다 → 그 길로 묶은 IAL 블럭은 풀고 끄면 맨 앞 — 같은 규칙(노트 남김 · 표식·폭만 걷음) */
test('U3 떠 있는 B + 흐름 C 함께 묶기 → 풀기 → 끔 = 켜기 전 자리(순서 · y)', async ({ page }) => {
  const errs = await scene(page);
  const s0 = await st(page);
  await toggle(page);
  expect((await st(page)).ov, '[전제] B 켬').toBe('true');
  await page.evaluate(() => { window.deselectAll(); ['tuB', 'tuC'].forEach((id) => document.querySelector(`#${id} .text-block`).classList.add('selected')); window.groupSelectedBlocks(); });
  await raf(page);
  const g = await page.evaluate(() => { const b = document.getElementById('tuB'), grp = b.closest('[data-group="true"]'); return { grouped: !!grp, withC: !!grp?.contains(document.getElementById('tuC')), ov: b.dataset.overlayBlock || null, ret: [b.dataset.overlayReturnParent ?? null, b.dataset.overlayReturnAfter ?? null] }; });
  console.log('[U3 묶기 뒤]', JSON.stringify(g));
  expect([g.grouped, g.withC, g.ov], '[전제] B·C 한 그룹 · B 표식 걷힘(둘째 갈래 _nestFloat)').toEqual([true, true, null]);
  await page.evaluate(() => window.ungroupBlock(document.getElementById('tuB').closest('[data-group="true"]')));
  await raf(page);
  const s2 = await st(page);
  console.log('[U3 풀기 뒤]', JSON.stringify(s2));
  if (s2.ov) await toggle(page);
  const s3 = await st(page);
  console.log('[U3 끔 뒤]', JSON.stringify({ s0, s3 }));
  expect(s3.ov, '[전제] 끔(흐름)').toBe(null);
  expect(s3.order, '★끔 = 켜기 전 순서 A·B·C(맨 앞 아님)').toEqual(['tuA', 'tuB', 'tuC']);
  expect(Math.abs(s3.y - s0.y) <= 1, `★끔 = 켜기 전 y ${JSON.stringify([s0.y, s3.y])}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
