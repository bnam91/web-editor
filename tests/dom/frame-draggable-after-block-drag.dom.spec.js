/* frame-draggable-after-block-drag — 스택 프레임 안 블럭을 HTML5 로 끈 뒤 곧바로 프레임 면을 끌면 프레임이 끌린다(S6 새 발견 ⑦).
 * 음성: 블럭 안 끌고 프레임 면 끌기 · 블럭 누르는 동안은 그릇 draggable 이 꺼져 있다. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const FR = '.frame-block:not([data-text-frame])';
const STEPS = 12;
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const F = await page.evaluate(async (FR) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec); window.addFrameBlock(); const f = sec.querySelector(FR); window.updateFrameBlock(f.id, { width: 800, height: 300 }); window.selectSection(sec); window._activeFrame = f; window.addTextBlock('body'); window.__convertFreeLayoutToStack(f); window.deselectAll(); window.selectSection(sec); window._activeFrame = f; window.addAssetBlock();
    const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); const n = document.getElementById(f.id); n.style.paddingBottom = '60px'; n.scrollIntoView({ block: 'center' });
    window.__live = []; addEventListener('dragstart', (e) => { const id = e.target.id; setTimeout(() => { if (!e.defaultPrevented) window.__live.push(id); }, 0); }, true); return f.id; }, FR);
  await raf(page);
  return { errs, F };
}
const rect = (page, s) => page.evaluate((s) => { const e = document.querySelector(s); const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, b: q.bottom, sel: e.classList.contains('selected') }; }, s);
// 프레임 면 누름 자리 = 멈춘 뒤 사각형(잡은 뒤 늦은 배치로 움직여 그리드 블럭을 누른 적 있음 · 지혜맥 81 판)
const frameRect = async (page, F) => { const q = await waitStableRect(page, '#' + F); return { x: q.cx, y: q.cy, b: q.top + q.height }; };
const dg = (page, F) => page.evaluate((F) => document.getElementById(F).getAttribute('draggable'), F);
const live = (page) => page.evaluate(() => new Promise((r) => setTimeout(() => r(window.__live.splice(0)), 0)));
async function drag(page, x, y, dx, dy) { await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= STEPS; i++) { await page.mouse.move(x + dx * i / STEPS, y + dy * i / STEPS); await raf(page); } await page.mouse.up(); await raf(page); }
/* 프레임 «몸» 누를 점 — #248(4cb889b3e) 아래 변 가운데 .ss-stack-bar(높이 끌기)가 고른 프레임 위에 뜬다 → 그 점·자식 블럭을 비켜 elementFromPoint 임자가 프레임 자신인 점(아래 변부터 위로 · 가운데·양옆) */
const facePoint = (page, F) => page.evaluate((F) => { const f = document.getElementById(F), q = f.getBoundingClientRect();
  for (let dy = 4; dy < q.height / 2; dy += 4) for (const dx of [0, -q.width / 4, q.width / 4, -q.width / 2 + 6, q.width / 2 - 6]) { const x = q.left + q.width / 2 + dx, y = q.bottom - dy; if (document.elementFromPoint(x, y) === f) return { x, y }; }
  return null; }, F);
const ASSET = '#canvas .asset-block';
async function pickAsset(page) { for (let i = 0; i < 4; i++) { const w = await rect(page, ASSET); if (w.sel) return true; await page.mouse.dblclick(w.x, w.y);  /* B안(현빈 261107): 자식은 더블클릭으로 진입해야 잡힌다 — 한 번 클릭은 바깥 프레임 */ await raf(page); } return (await rect(page, ASSET)).sel; }

test('블럭을 끈 뒤 그릇 draggable 이 돌아오고 곧바로 프레임 면 끌기가 산다', async ({ page }) => {
  const { errs, F } = await scene(page);
  expect(await pickAsset(page), '[전제] 고름').toBe(true);
  const w = await rect(page, ASSET);
  await drag(page, w.x, w.y, 0, -30);
  expect((await live(page)).length, '[전제] 블럭 HTML5 끌기가 살았다').toBeGreaterThan(0);
  expect(await dg(page, F), '놓은 뒤 복귀').toBe('true');
  const f = await frameRect(page, F);
  await drag(page, f.x, f.b - 4, 0, 40);
  expect(await live(page)).toContain(F);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('음성 — 블럭 안 끌고 프레임 면을 끌면 프레임이 끌린다', async ({ page }) => {
  const { errs, F } = await scene(page);
  const f = await frameRect(page, F);
  await page.mouse.click(f.x, f.b - 4); await raf(page);
  const p = await facePoint(page, F);   // 고른 뒤 = 바가 떴음 · 시험 갚음(#248 뜻대로 · 앱 0)
  expect(p, '[전제] 누를 점 임자 = 프레임 몸(바·자식 아님)').not.toBeNull();
  await drag(page, p.x, p.y, 0, 40);
  expect(await live(page)).toContain(F);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('음성 — 블럭을 누르는 동안은 그릇 draggable 이 꺼지고, 그냥 놓으면 돌아온다', async ({ page }) => {
  const { errs, F } = await scene(page);
  expect(await pickAsset(page)).toBe(true);
  const w = await rect(page, ASSET);
  await page.mouse.move(w.x, w.y); await page.mouse.down(); await raf(page);
  expect(await dg(page, F), '누르는 동안').toBe('false');
  await page.mouse.up(); await raf(page);
  expect(await dg(page, F), '놓은 뒤').toBe('true');
  expect(errs, errs.join(' | ')).toEqual([]);
});
