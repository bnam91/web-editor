/* free-grandparent-drop.dom.spec.js — 0.9.14 296 FREE-FRAME-CHILD-DROP-TO-GRANDPARENT-01(미카사 26판 2회 · 지디 261130)
 * 자유 R › 자유 B › 원: B 안 원을 R 빈 자리(B 밖)에 놓으면 R 자식 · 커서 자리. 옛: 받는 자리를 찾을 때 조상(R)을 통째로 빼서 0 → 섹션 흐름 맨 위로 빠지고 R 이 밀렸다.
 * 장면 = 미카사 손짓 그대로: 원은 R 안(B 밖)에서 시작 → 176 길로 B 에 놓음(놓은 뒤 원이 골린 채) → 곧바로 다시 끌어 R 빈 자리에 놓음.
 *   (★처음부터 B 안에 둔 원을 더블클릭으로 고르고 끌면 B 가 잡힌다 — 탐침 실측 · 그래서 장면을 손짓대로 세운다)
 * G1 [양성] 줌 60 · B 에 넣은 원 → R 빈 자리 = R 자식 · 커서 자리 · R 안 밀림 · G2 ⌘Z 한 번 = B · G3 저장·다시 열기 = R 자식
 * G4 [음성] B 안 다른 자리 = B 그대로 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, zoom = 60) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async (zoom) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sA';
    sec.querySelector('.section-inner').insertAdjacentHTML('beforeend', `<div class="frame-block" id="R" data-free-layout="true" style="width:716px;height:1100px;position:relative;background:#fee">
      <div class="frame-block" id="B" data-free-layout="true" data-offset-x="40" data-offset-y="40" style="position:absolute;left:40px;top:40px;width:300px;height:300px;background:#abc"></div></div>`);
    const B = document.getElementById('B');
    const before = new Set(document.querySelectorAll('.shape-block'));
    const R = document.getElementById('R');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = R; window.addShapeBlock('circle');
    const circ = [...document.querySelectorAll('.shape-block')].find((q) => !before.has(q)); circ.id = 'CIRC';
    let w = circ.parentElement; while (w && w.parentElement !== R) w = w.parentElement;
    w.id = 'CW'; w.style.position = 'absolute'; w.style.left = '420px'; w.style.top = '80px'; w.dataset.offsetX = '420'; w.dataset.offsetY = '80';
    window._activeFrame = null; window.applyPageSettings(); window.rebindAll(); window.deselectAll(); window.clearHistory?.();
    window.applyZoom?.(zoom);
  }, zoom);
  await waitZoomSettled(page, zoom);
  return errs;
}
const box = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }, id);
const parentOf = (page, id = 'CW') => page.evaluate((id) => document.getElementById(id)?.parentElement?.id || document.getElementById(id)?.parentElement?.className || null, id);

async function dragCircle(page, to, { select = true } = {}) {
  const c = await box(page, 'CIRC');
  if (select) { await page.mouse.dblclick(c.cx, c.cy); await raf(page); }
  await page.mouse.move(c.cx, c.cy); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(c.cx + (to.x - c.cx) * i / 12, c.cy + (to.y - c.cy) * i / 12); await raf(page); }
  await page.mouse.up(); await raf(page);
}

/** 손짓 1 — R 안 원을 B 가운데로(176 길) · 놓은 뒤 원이 골린 채 */
async function intoB(page) {
  const B = await box(page, 'B');
  await dragCircle(page, { x: B.cx, y: B.cy });
  expect(await parentOf(page), '[전제] 176 길로 B 에 들어감').toBe('B');
}

test('G1 [양성] 줌 60 · B 안 원 → R 빈 자리 = R 자식 · 커서 자리 · R 안 밀림', async ({ page }) => {
  const errs = await scene(page);
  await intoB(page);
  const R0 = await box(page, 'R');
  const to = { x: R0.l + R0.w * 0.75, y: R0.t + R0.h * 0.6 };
  await dragCircle(page, to, { select: false });
  expect(await parentOf(page), '★R 자식(섹션 흐름 아님)').toBe('R');
  const c1 = await box(page, 'CIRC'), R1 = await box(page, 'R');
  expect(Math.abs(c1.cx - to.x) <= 3 && Math.abs(c1.cy - to.y) <= 3, `★커서 자리 ${JSON.stringify({ c1, to })}`).toBe(true);
  expect(Math.round(R1.t), '★R 안 밀림').toBe(Math.round(R0.t));
  expect(await page.evaluate(() => document.getElementById('CW').style.position), '★자유 자식(absolute)').toBe('absolute');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G2 ⌘Z 한 번 = B', async ({ page }) => {
  const errs = await scene(page);
  await intoB(page);
  const inB = await page.evaluate(() => { const w = document.getElementById('CW'); return [w.style.left, w.style.top]; });
  const R0 = await box(page, 'R');
  await dragCircle(page, { x: R0.l + R0.w * 0.75, y: R0.t + R0.h * 0.6 }, { select: false });
  expect(await parentOf(page), '[전제] R 자식').toBe('R');
  await page.evaluate(() => window.undo()); await raf(page);
  expect(await page.evaluate(() => { const w = document.getElementById('CW'); return [w?.parentElement?.id, w?.style.left, w?.style.top]; }), '★⌘Z 한 번 = B · B 안 옛 자리').toEqual(['B', ...inB]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G3 저장·다시 열기 = R 자식 그대로', async ({ page }) => {
  const errs = await scene(page);
  await intoB(page);
  const R0 = await box(page, 'R');
  await dragCircle(page, { x: R0.l + R0.w * 0.75, y: R0.t + R0.h * 0.6 }, { select: false });
  expect(await parentOf(page), '[전제] R 자식').toBe('R');
  await page.evaluate(async () => { await window.applyProjectData(JSON.parse(window.serializeProject())); });
  await raf(page);
  expect(await page.evaluate(() => { const w = document.getElementById('CW'); return [w?.parentElement?.id, w?.style.position]; }), '★다시 열어도 R 자식').toEqual(['R', 'absolute']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G4 [음성] B 안 다른 자리 = B 그대로', async ({ page }) => {
  const errs = await scene(page);
  await intoB(page);
  const B = await box(page, 'B');
  await dragCircle(page, { x: B.l + B.w * 0.8, y: B.t + B.h * 0.8 }, { select: false });
  expect(await parentOf(page), '★B 그대로').toBe('B');
  expect(errs, errs.join(' | ')).toEqual([]);
});
