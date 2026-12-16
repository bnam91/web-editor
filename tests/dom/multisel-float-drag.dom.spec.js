/* multisel-float-drag.dom.spec.js — 0.9.14 150 MULTISEL-DRAG-ONLY-GRABBED-01(미카사 0.9.13 7판 154 곁 · 지디 261128 승인)
 * 떠 있는 블럭을 둘 고른 채 하나를 끌면 «둘 다» 같은 델타로 움직인다(FigCraft·Figma). 옛: 잡은 것만 따라가고 다른 하나는 제자리.
 * 고친 자리 = js/overlay-float.js bindFloatMoveDrag(자석·탄성은 잡은 것 기준 한 번 · 나머지는 잡은 것의 캔버스 이동만큼 · 놓을 때 각자 _rehost · ⌘Z 한 걸음)
 * 고름은 UI 의 ⌘/⇧ 문(toggleBlockSelect)으로 세운다 — 캔버스 ⇧클릭의 «갈아치움»은 273 CANVAS-SHIFT-CLICK-IN-GROUP-REPLACES-SEL-01 몫(여기서 안 고침).
 * M1 [양성] 둘 고르고 하나 끔 = 둘 다 같은 델타 · M2 [음성] 하나만 고르면 그것만 · M3 다른 섹션 주인 = 각자 제 섹션에 남은 채 같은 델타
 * M4 ⌘Z 한 번 = 둘 다 원위치 · M5 ⌥끌기 복제(둘 고름) = 사본 둘이 같은 델타 · 원본 둘 제자리 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const rect = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; }, id);

async function scene(page, { twoSections = false } = {}) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (twoSections) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sA = await window.addSection(); sA.id = 'sA';
    const sB = twoSections ? await window.addSection() : sA; if (twoSections) sB.id = 'sB';
    window.applyZoom?.(100);
    const OF = window.OverlayFloat;
    const add = (sec, id, x, y) => { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); const b = [...sec.querySelectorAll('.shape-block')].find((q) => !before.has(q)); b.id = id; const p = OF.posElOf(b); OF.enterFloat(p); p.id = 'w' + id; p.style.left = x + 'px'; p.style.top = y + 'px'; p.dataset.offsetX = x; p.dataset.offsetY = y; return b; };
    add(sA, 'a', 80, 60); add(sB, 'b', 380, 60);
    window.deselectAll(); window.clearHistory?.();
  }, twoSections);
  await waitZoomSettled(page, 100);
  return errs;
}
const selectBoth = (page) => page.evaluate(() => { window.selectShapeBlock(document.getElementById('a')); const b = document.getElementById('b'); window.toggleBlockSelect(b, b.closest('.section-block')); });
async function drag(page, id, dx, dy) {
  const r = await waitStableRect(page, `#${id}`).then((q) => ({ x: q.left, y: q.top, w: q.width, h: q.height })), from = [r.x + r.w / 2, r.y + r.h / 2];
  await page.mouse.move(from[0], from[1]); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(from[0] + (dx * i) / 10, from[1] + (dy * i) / 10); await raf(page); }
  await page.mouse.up(); await raf(page);
}
const near = (d, want) => Math.abs(d[0] - want[0]) <= 1 && Math.abs(d[1] - want[1]) <= 1;

test('M1 [양성] 떠 있는 둘 고르고 하나 끔 = 둘 다 같은 델타', async ({ page }) => {
  const errs = await scene(page); await selectBoth(page); await raf(page);
  const a0 = await rect(page, 'wa'), b0 = await rect(page, 'wb');
  await drag(page, 'wa', 100, 80);
  const a1 = await rect(page, 'wa'), b1 = await rect(page, 'wb');
  const da = [a1.x - a0.x, a1.y - a0.y], db = [b1.x - b0.x, b1.y - b0.y];
  expect(da[0] > 50 && da[1] > 40, `[전제] 잡은 것이 움직임 ${da}`).toBe(true);
  expect(near(db, da), `★다른 하나도 같은 델타 a=${da} b=${db}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M2 [음성] 하나만 고르면 그것만', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => window.selectShapeBlock(document.getElementById('a'))); await raf(page);
  const b0 = await rect(page, 'wb');
  await drag(page, 'wa', 100, 80);
  const b1 = await rect(page, 'wb');
  expect([b1.x - b0.x, b1.y - b0.y], '★안 고른 것은 제자리').toEqual([0, 0]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M3 다른 섹션 주인 = 각자 제 섹션에 남은 채 같은 델타', async ({ page }) => {
  const errs = await scene(page, { twoSections: true }); await selectBoth(page); await raf(page);
  const a0 = await rect(page, 'wa'), b0 = await rect(page, 'wb');
  await drag(page, 'wa', 60, 30);
  const a1 = await rect(page, 'wa'), b1 = await rect(page, 'wb');
  const da = [a1.x - a0.x, a1.y - a0.y], db = [b1.x - b0.x, b1.y - b0.y];
  expect(near(db, da), `★다른 섹션 것도 같은 델타 a=${da} b=${db}`).toBe(true);
  expect(await page.evaluate(() => [document.getElementById('wa').parentElement.id, document.getElementById('wb').parentElement.id]), '★각자 제 섹션').toEqual(['sA', 'sB']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M4 ⌘Z 한 번 = 둘 다 원위치', async ({ page }) => {
  const errs = await scene(page); await selectBoth(page); await raf(page);
  const pos = () => page.evaluate(() => ['wa', 'wb'].map((id) => { const e = document.getElementById(id); return [e.style.left, e.style.top]; }));
  const p0 = await pos();
  await drag(page, 'wa', 100, 80);
  expect(await pos(), '[전제] 움직임').not.toEqual(p0);
  await page.evaluate(() => window.undo()); await raf(page);
  expect(await pos(), '★⌘Z 한 번에 둘 다').toEqual(p0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M5 ⌥끌기 복제(둘 고름) = 사본 둘이 같은 델타 · 원본 둘 제자리', async ({ page }) => {
  const errs = await scene(page); await selectBoth(page); await raf(page);
  const pos = () => page.evaluate(() => [...document.querySelectorAll('#sA [data-overlay-block="true"]')].map((w) => [w.querySelector('.shape-block')?.id || '', parseFloat(w.style.left), parseFloat(w.style.top)]));
  const before = await pos();
  const r = await rect(page, 'wa'), from = [r.x + r.w / 2, r.y + r.h / 2];
  await page.keyboard.down('Alt'); await page.mouse.move(from[0], from[1]); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(from[0] + i * 10, from[1] + i * 12); await raf(page); }
  await page.mouse.up(); await page.keyboard.up('Alt'); await raf(page);
  const after = await pos();
  expect(after.length, `[전제] 사본 둘 생김 ${JSON.stringify(after)}`).toBe(before.length + 2);
  const orig = after.filter(([id]) => id === 'a' || id === 'b'), copies = after.filter(([id]) => id !== 'a' && id !== 'b');
  expect(orig.map(([id, l, t]) => [id, l, t]).sort(), '★원본 둘 제자리').toEqual(before.map(([id, l, t]) => [id, l, t]).sort());
  const dA = [copies[0][1] - before[0][1], copies[0][2] - before[0][2]], dB = [copies[1][1] - before[1][1], copies[1][2] - before[1][2]];
  expect(dA[0] !== 0 || dA[1] !== 0, `[전제] 사본이 움직임 ${dA}`).toBe(true);
  expect(near(dB, dA), `★사본 둘 같은 델타 ${dA} ${dB}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
