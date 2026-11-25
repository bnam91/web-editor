/* overlay-shrink-gap-drag-226.dom.spec.js — 0.9.13 226행 OVERLAY-SHRINK-GAP-NATIVE-DRAG-01(태양 워커 261126)
 *   근거 = 미카사 GRADE-0913close-1 196 곁 관찰(07·10·12) · 196-13-hit-test: 오버레이를 켜면 섹션이 줄어 고른 떠 있는 블럭이 «자기 섹션 밖(다음 섹션 위)»에 걸린다.
 *   다음 섹션이 쌓임 맥락(z 2)으로 그 위에 그려져 블럭은 가려지고 고른 상자(손잡이)만 보인다 → 그 상자 안을 누르면 hit = 다음 섹션 gap-block(draggable)
 *   → 네이티브 끌기(dragstart · mouseup 0) · 블럭 안 움직임 · 다음 클릭 삼킴.
 *   G1 고른 떠 있는 블럭의 상자 안(다음 섹션 위)을 눌러 끎 → dragstart 0 · mouseup 1 · 블럭이 따라옴 · gap 은 제자리
 *   G2 [지킴] 안 고른 떠 있는 블럭(가려져 안 보임)이 걸린 자리 = 다음 섹션 몫(블럭 손 0) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s1 = await window.addSection(); s1.id = 's1'; const s2 = await window.addSection(); s2.id = 's2';
    window.applyZoom?.(50);
    window.deselectAll(); window.selectSection(s1);
    const before = new Set(s1.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle');
    const r = [...s1.querySelectorAll('.shape-block')].find((x) => !before.has(x)); r.id = 'rV';
    window.updateShapeBlock('rV', { width: 200, height: 200 });
    const OF = window.OverlayFloat, pe = OF.posElOf(r); OF.enterFloat(pe);
    const y = s1.clientHeight - 60, x = 300;   // 아래 140 이 섹션 밖(다음 섹션 위)에 걸림
    pe.style.left = x + 'px'; pe.style.top = y + 'px'; pe.dataset.offsetX = x; pe.dataset.offsetY = y;
    window.deselectAll(); window.clearHistory?.();
    window.__ev = { dragstart: 0, mouseup: 0 };
    document.addEventListener('dragstart', () => window.__ev.dragstart++, true);
    document.addEventListener('mouseup', () => window.__ev.mouseup++, true);
  });
  await waitZoomSettled(page, 50);
  return errs;
}
/* 블럭 상자 안 · 다음 섹션 위 한 점(블럭 아래쪽 1/4) */
const probe = (page) => page.evaluate(() => {
  const pe = window.OverlayFloat.posElOf(document.getElementById('rV')), r = pe.getBoundingClientRect(), s2 = document.getElementById('s2').getBoundingClientRect();
  const x = r.left + r.width / 2, y = Math.max(s2.top + 10, r.bottom - r.height / 4);
  const hit = document.elementFromPoint(x, y);
  return { x, y, inS2: y > s2.top && y < r.bottom, hitSec: hit?.closest('.section-block')?.id ?? null, hitInBlock: pe.contains(hit), rect: [r.left, r.top] };
});
const rectV = (page) => page.evaluate(() => { const r = window.OverlayFloat.posElOf(document.getElementById('rV')).getBoundingClientRect(); return [r.left, r.top]; });

test('G1 고른 떠 있는 블럭이 다음 섹션 위에 걸린 자리를 눌러 끎 → 네이티브 끌기 0 · mouseup 1 · 블럭이 따라옴', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.deselectAll(); window.selectShapeBlock(document.getElementById('rV')); });
  await raf(page);
  const p = await probe(page);
  expect([p.inS2, p.hitSec, p.hitInBlock], `[전제] ${JSON.stringify(p)} 누를 점 = 블럭 상자 안 · 다음 섹션이 맞음(블럭 아님)`).toEqual([true, 's2', false]);
  const r0 = await rectV(page);
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  await page.mouse.move(p.x + 30, p.y + 10, { steps: 5 }); await page.mouse.move(p.x + 60, p.y + 20, { steps: 5 });
  await page.mouse.up(); await raf(page);
  const ev = await page.evaluate(() => window.__ev), r1 = await rectV(page);
  console.log('[G1 실측]', JSON.stringify({ p, r0, r1, ev }));
  expect(ev, '★네이티브 끌기 0 · mouseup 1(삼킴 없음)').toEqual({ dragstart: 0, mouseup: 1 });
  expect(r1[0] - r0[0] > 20, `★블럭이 오른쪽으로 따라옴 ${r0} → ${r1}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G2 [지킴] 안 고른 떠 있는 블럭이 걸린 자리 = 다음 섹션 몫(블럭 손 0)', async ({ page }) => {
  const errs = await scene(page);
  const p = await probe(page), r0 = await rectV(page);
  expect([p.inS2, p.hitSec], '[전제]').toEqual([true, 's2']);
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  await page.mouse.move(p.x + 60, p.y + 20, { steps: 6 }); await page.mouse.up(); await raf(page);
  expect(await rectV(page), '★블럭 제자리').toEqual(r0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
