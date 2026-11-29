/* free-sibling-frame-drop-block.dom.spec.js — 0.9.14 176 (미카사 손짓 · 지디 261129 GO)
 * 자유 배치 프레임 R 안 «블럭»(도형 원 = 일반 블록 끌기 길)을 같은 R 안 형제 프레임 B 위에 놓으면 B 자식이 된다(놓은 자리 맨 안쪽 프레임 · Figma 꼴 · FREE-FRAME-SIBLING-DROP-A-01).
 * 옛: 프레임 자식 끌기(_bindAbsCellDrag)는 형제 넣기를 했지만 일반 블록 끌기는 «부모 밖»일 때만 다른 프레임을 봤다 ⇒ B 위에 놓아도 R 그대로 · 들어감 표시 0.
 * S1 [양성] 줌 60 · 더블클릭 고름 · B 가운데 놓기 = 끄는 동안 B 들어감 표시(ss-drag-over) · 놓으면 B 자식(떠 있지 않은 자유 자식 그대로) · 화면 자리 그대로
 * S2 [양성] B 가장자리(안쪽 6px) 놓기 = B 자식 · S3 ⌘Z 한 번 = R 로 원위치 · S4 저장·다시 열기 = B 자식 그대로
 * S5 [음성] R 빈 자리(B 밖) 놓기 = R 그대로(옛 동작)
 * S6 [기록] B 가 흐름(오토레이아웃) 프레임이면 = B 자식(흐름 넣기 — 부모 밖에서 흐름 프레임에 놓을 때와 같은 길) · S7 떠 있는(IAL) 원 → B = B 자식 · 떠 있음 유지(X1 꼴) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, zoom = 60, { bFree = true, float = false } = {}) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ zoom, bFree, float }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sA';
    sec.querySelector('.section-inner').insertAdjacentHTML('beforeend', `<div class="frame-block" id="R" data-free-layout="true" style="width:716px;height:1100px;position:relative;background:#fee">
      <div class="frame-block" id="B" ${bFree ? 'data-free-layout="true" ' : ''}data-offset-x="40" data-offset-y="40" style="position:absolute;left:40px;top:40px;width:300px;height:300px;background:#abc"></div></div>`);
    const R = document.getElementById('R');
    const before = new Set(document.querySelectorAll('.shape-block'));
    window.deselectAll(); window.selectSection(sec); window._activeFrame = R; window.addShapeBlock('circle');
    const circ = [...document.querySelectorAll('.shape-block')].find((q) => !before.has(q)); circ.id = 'CIRC';
    let w = circ.parentElement; while (w && w.parentElement !== R) w = w.parentElement;
    w.id = 'CW'; w.style.position = 'absolute'; w.style.left = '420px'; w.style.top = '80px'; w.dataset.offsetX = '420'; w.dataset.offsetY = '80';
    if (float) window.OverlayFloat?.enterFloat?.(w);   // 떠 있는(IAL) 원 — 시트 원문 «R 안의 떠 있는 원»
    window._activeFrame = null; window.applyPageSettings(); window.rebindAll(); window.deselectAll(); window.clearHistory?.();
    window.applyZoom?.(zoom);
  }, { zoom, bFree, float });
  await waitZoomSettled(page, zoom);
  return errs;
}
const box = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }, id);
const parentOf = (page, id = 'CW') => page.evaluate((id) => document.getElementById(id)?.parentElement?.id || null, id);

/** 더블클릭으로 고른 뒤(미카사 손짓) 원을 to 로 끈다 — 끄는 동안 B 의 들어감 표시를 잰다 */
async function dragCircle(page, to) {
  const c = await box(page, 'CIRC');
  await page.mouse.dblclick(c.cx, c.cy); await raf(page);
  await page.mouse.move(c.cx, c.cy); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(c.cx + (to.x - c.cx) * i / 12, c.cy + (to.y - c.cy) * i / 12); await raf(page); }
  const cue = await page.evaluate(() => document.getElementById('B').classList.contains('ss-drag-over'));
  await page.mouse.up(); await raf(page);
  return { cue, from: c };
}

test('S1 [양성] 줌 60 · B 가운데 놓기 = 들어감 표시 · B 자식 · 화면 자리 그대로', async ({ page }) => {
  const errs = await scene(page, 60);
  const b = await box(page, 'B');
  expect(await parentOf(page), '[전제] 원은 R 자식(B 밖)').toBe('R');
  const to = { x: b.cx, y: b.cy };
  const r = await dragCircle(page, to);
  expect(r.cue, '★끄는 동안 B 에 들어감 표시(ss-drag-over)').toBe(true);
  expect(await parentOf(page), '★놓으면 B 자식').toBe('B');
  const st = await page.evaluate(() => { const w = document.getElementById('CW'); return { pos: w.style.position, ov: w.dataset.overlayBlock ?? null }; });
  expect(st, '★자유 자식 그대로(absolute · 떠 있음 표식 없음)').toEqual({ pos: 'absolute', ov: null });
  const c1 = await box(page, 'CIRC');
  expect(Math.abs(c1.cx - to.x) <= 3 && Math.abs(c1.cy - to.y) <= 3, `★놓은 자리 그대로 ${JSON.stringify({ c1, to })}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S2 [양성] B 가장자리(안쪽 6px) 놓기 = B 자식', async ({ page }) => {
  const errs = await scene(page, 60);
  const b = await box(page, 'B');
  const r = await dragCircle(page, { x: b.l + 6, y: b.cy });
  expect(r.cue, '★들어감 표시').toBe(true);
  expect(await parentOf(page), '★B 자식').toBe('B');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S3 ⌘Z 한 번 = R 로 원위치', async ({ page }) => {
  const errs = await scene(page, 60);
  const p0 = await page.evaluate(() => { const w = document.getElementById('CW'); return [w.style.left, w.style.top]; });
  const b = await box(page, 'B');
  await dragCircle(page, { x: b.cx, y: b.cy });
  expect(await parentOf(page), '[전제] B 자식').toBe('B');
  await page.evaluate(() => window.undo()); await raf(page);
  const st = await page.evaluate(() => { const w = document.getElementById('CW'); return { parent: w?.parentElement?.id, pos: w ? [w.style.left, w.style.top] : null }; });
  expect(st, '★⌘Z 한 번에 R · 옛 자리').toEqual({ parent: 'R', pos: p0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S4 저장·다시 열기 = B 자식 그대로', async ({ page }) => {
  const errs = await scene(page, 60);
  const b = await box(page, 'B');
  await dragCircle(page, { x: b.cx, y: b.cy });
  expect(await parentOf(page), '[전제] B 자식').toBe('B');
  await page.evaluate(async () => { await window.applyProjectData(JSON.parse(window.serializeProject())); });
  await raf(page);
  expect(await page.evaluate(() => { const w = document.getElementById('CW'); return [w?.parentElement?.id, w?.style.position]; }), '★다시 열어도 B 자식 · absolute').toEqual(['B', 'absolute']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S5 [음성] R 빈 자리(B 밖) 놓기 = R 그대로 · 들어감 표시 0', async ({ page }) => {
  const errs = await scene(page, 60);
  const R = await box(page, 'R');
  const r = await dragCircle(page, { x: R.l + R.w * 0.7, y: R.t + R.h * 0.6 });
  expect(r.cue, '★B 표시 0').toBe(false);
  expect(await parentOf(page), '★R 그대로').toBe('R');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S6 [기록] B 가 흐름(오토레이아웃) 프레임 = B 자식(흐름 넣기)', async ({ page }) => {
  const errs = await scene(page, 60, { bFree: false });
  const b = await box(page, 'B');
  const r = await dragCircle(page, { x: b.cx, y: b.cy });
  const st = await page.evaluate(() => { const w = document.getElementById('CW'); return { parent: w?.parentElement?.id || w?.parentElement?.className, pos: w?.style.position, ov: w?.dataset.overlayBlock ?? null, inB: !!w?.closest('#B') }; });
  console.log('[S6]', JSON.stringify({ cue: r.cue, st }));
  expect(st.inB, `★B 안 ${JSON.stringify(st)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S7 떠 있는(IAL) 원 → B 가운데 = B 자식 · 떠 있음 유지', async ({ page }) => {
  const errs = await scene(page, 60, { float: true });
  const pre = await page.evaluate(() => { const c = document.getElementById('CIRC'); const p = window.OverlayFloat?.posElOf?.(c) || c; return { ov: p.dataset.overlayBlock ?? null, host: p.parentElement?.id }; });
  console.log('[S7 pre]', JSON.stringify(pre));
  expect(pre.ov, '[전제] 떠 있음').toBe('true');
  const b = await box(page, 'B');
  await dragCircle(page, { x: b.cx, y: b.cy });
  const st = await page.evaluate(() => { const c = document.getElementById('CIRC'); const p = window.OverlayFloat?.posElOf?.(c) || c; return { ov: p.dataset.overlayBlock ?? null, inB: !!p.closest('#B'), host: p.parentElement?.id }; });
  console.log('[S7]', JSON.stringify(st));
  expect(st, '★B 안 · 떠 있음 유지').toMatchObject({ ov: 'true', inB: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
