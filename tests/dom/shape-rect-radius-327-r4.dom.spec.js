/* shape-rect-radius-327-r4.dom.spec.js — 327⑤ 3회차 덧(탑 261202 · 지디 리뷰 ~/.gd-work/reviews/327-5-r3-261202.md 뒤 작은 덧)
 *   W7 Offset Path 사본 — 모서리 따로 사각형([20,0,0,0])이 대표값(최대 20)을 가져 사본 네 모서리가 다 같아지던 것
 *      기대 = 사본 모서리 넷 «각자 + 오프셋»(0 은 0 유지 · 음수는 0 하한) · 대표값 = 그 최대 · 넷 다 0 = 키 없음(옛 바이트)
 * 빨강 기대: 바닥 6cc539340 = W7a 빨강(사본 넷 키 없이 한 값 30) · W7b 빨강 아님일 수 있음(넷 다 0 → 키 없음은 바닥도 같을 수 있다 — 잰 대로 적음). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, d) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async (d) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addShapeBlock('rectangle');
    const shp = [...sec.querySelectorAll('.shape-block')].pop(), wr = shp.parentElement; shp.id = 'oS';
    window.updateShapeBlock(shp.id, { width: 300, height: 160, shapeStrokeWidth: 0 });
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(shp) || wr);   // Offset Path = 떠 있는 도형만(corners-regress RG15 와 같은 길)
    window.cornerRadii.writeCorners(shp.dataset, 'shapeRadius', [20, 0, 0, 0]); shp.dataset.shapeRadius = '20'; window.refreshShapeInnerSVG(shp);   // 패널 모서리 따로 apply 와 같은 키(대표 = 최대)
    const res = window.applyOffsetPath(shp, d, 'round'); if (!res.ok) return { err: res.why };
    const n = [...sec.querySelectorAll('.shape-block')].find((s) => s !== shp);
    const keys = (el) => Object.fromEntries(Object.entries({ ...el.dataset }).filter(([k]) => /^shapeRadius/.test(k)));
    return { src: keys(shp), copy: keys(n) };
  }, d);
  return { errs, r };
}

test('327⑤r4 W7a Offset Path +10 — 사본 모서리 넷 = 각자 + 10(0 은 0) · 대표 30 · 원본 그대로', async ({ page }) => {
  const { errs, r } = await scene(page, 10);
  expect(r.err, r.err).toBeUndefined();
  expect(r.src, '[전제] 원본 그대로').toEqual({ shapeRadius: '20', shapeRadiusTl: '20', shapeRadiusTr: '0', shapeRadiusBr: '0', shapeRadiusBl: '0' });
  expect(r.copy, '★사본 = [30,0,0,0] · 대표 30').toEqual({ shapeRadius: '30', shapeRadiusTl: '30', shapeRadiusTr: '0', shapeRadiusBr: '0', shapeRadiusBl: '0' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤r4 W7b Offset Path −25 — 음수 0 하한 · 넷 다 0 = 키 없음(옛 바이트)', async ({ page }) => {
  const { errs, r } = await scene(page, -25);
  expect(r.err, r.err).toBeUndefined();
  expect(r.copy, '★사본 = 키 없음').toEqual({});
  expect(errs, errs.join(' | ')).toEqual([]);
});
