/* shape-grad-eye.dom.spec.js — ④ 도형 표준 Fill 눈 × 그라데이션 손잡이(감사 BEHAVIOR-LOSS-AUDIT §4 ② · 앱 = 60ac0d900 · 다른 손 시험)
 *   SG1 그라데이션 도형 눈 숨김 = 캔버스 손잡이 걷음 · 눈 다시 = 다시 그림
 *   SG2 저장 바이트 무변 — 숨김 중 손잡이 있음/없음 두 상태의 serializeProject 가 같다(overlay 는 직렬화 안 됨)
 * 양성대조: GD1001_ROOT=<a27c368f5 판> 이면 SG1 빨강(손잡이 남음). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const CSS = 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)';
const GR = { type: 'linear', angle: 90, stops: [{ color: '#ff0000', offset: 0, opacity: 1 }, { color: '#0000ff', offset: 1, opacity: 1 }] };
const handles = (page) => page.evaluate(() => [...document.querySelectorAll('.grad-line-overlay')].filter((o) => o._gradBlock?.id === 'blSh').length);

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ([CSS, GR]) => { window.confirm = () => true; document.getElementById('canvas').querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addShapeBlock('rectangle');
    const b = sec.querySelector('.shape-block'); b.id = 'blSh'; window._applyShapeGradient(b, b.querySelector('svg'), { css: CSS, ...GR }); b.dataset.shapeColor = CSS; b.dataset.shapeGradient = JSON.stringify(GR);
    window.deselectAll(); window.selectBlock(b.id); window.showShapeProperties(b); window.clearHistory?.(); }, [CSS, GR]);
  await page.waitForSelector('#shape-fill-eye', { state: 'attached' });
  await expect.poll(() => handles(page), { message: '[전제] 그라데이션 도형 = 패널 열 때 손잡이 그려짐' }).toBeGreaterThan(0);
  return errs;
}
const hidKey = (page) => page.evaluate(() => document.getElementById('blSh').getAttribute('data-fill-hidden'));

test('SG1 도형 눈 숨김 = 그라데이션 손잡이 걷음 · 다시 보임 = 다시 그림', async ({ page }) => {
  const errs = await scene(page);
  await page.click('#shape-fill-eye');
  await expect.poll(() => hidKey(page), { message: '[전제] 눈 = 숨김 키 1' }).toBe('1');
  await expect.poll(() => handles(page), { message: '★숨김 = 손잡이 걷음' }).toBe(0);
  await page.click('#shape-fill-eye');
  await expect.poll(() => hidKey(page), { message: '[전제] 눈 다시 = 키 걷힘' }).toBeNull();
  await expect.poll(() => handles(page), { message: '★다시 보임 = 손잡이 다시 그림' }).toBeGreaterThan(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('SG2 저장 바이트 무변 — 손잡이 있음/없음 같은 바이트', async ({ page }) => {
  const errs = await scene(page);
  await page.click('#shape-fill-eye');
  await expect.poll(() => handles(page), { message: '[전제] 숨김 = 손잡이 0' }).toBe(0);
  const a = await page.evaluate(() => window.serializeProject());
  await page.evaluate(() => window.showGradientLine(document.getElementById('blSh')));   // 손잡이를 억지로 그림(저장에 안 실리는지 재는 대조)
  await expect.poll(() => handles(page), { message: '[전제] 손잡이 다시 그려짐' }).toBeGreaterThan(0);
  const b = await page.evaluate(() => window.serializeProject());
  expect(b === a, '★손잡이 overlay 는 저장 바이트에 안 실림').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
