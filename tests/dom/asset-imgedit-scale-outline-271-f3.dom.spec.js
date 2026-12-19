/* asset-imgedit-scale-outline-271-f3 — #271 T3-15590-08(범위 T · 지디 «이미 고쳐짐?» 바탕 ×1 · 탑 261219 · 시험 손 f3 · 앱 0 · 바탕 train 3f73f59f1)
 *   원문(시트 G): «ab_…v12a9ph: 처음 너비가 ab_…v3aa0vr 와 같았는데, 이미지 진입 후 스케일 조절하려다 ★아웃라인이 섹션 너비와 같아짐»
 *   장면: 섹션 안 에셋 폭 400(섹션보다 좁음) · 그림 있음 · 진짜 더블클릭 = 이미지 진입 · 패널 이미지 폭(#img-w) 600 으로(스케일 조절)
 *   S1 진입 뒤 · 스케일 뒤 · Esc 뒤 = 에셋 블럭 그려진 폭(아웃라인) 400 ±1(섹션 폭 아님)
 *   고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const AW = 400, AW_IMG = 600;   // 모델 px(배율 나눈 값 · 화면 px 아님) — 에셋 폭 · 이미지 폭
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
test('S1 #271 에셋 이미지 진입 → 스케일 조절 = 아웃라인 = 에셋 폭(섹션 폭 아님)', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (AW) => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock(); const ab = [...c.querySelectorAll('.asset-block')].find((e) => !b0.has(e)); ab.id = 'aS';
    const cv = document.createElement('canvas'); cv.width = 800; cv.height = 500; const g = cv.getContext('2d'); g.fillStyle = 'rgb(30,120,220)'; g.fillRect(0, 0, 800, 500); g.fillStyle = 'rgb(240,200,40)'; g.fillRect(100, 100, 300, 200);
    window.setAssetImageFromSrc(ab, cv.toDataURL('image/png')); ab.style.width = AW + 'px';
    window.deselectAll(); ab.scrollIntoView({ block: 'center' }); }, AW);
  await page.waitForFunction(() => { const i = document.querySelector('#aS .asset-img'); return !!i && i.complete && i.naturalWidth > 0; });
  await f2(page);
  const W = (tag) => page.evaluate((tag) => { const ab = document.getElementById('aS'), sec = ab.closest('.section-block'), sc = document.getElementById('canvas-scaler'), z = sc.getBoundingClientRect().width / sc.offsetWidth;
    return { tag, w: Math.round(ab.getBoundingClientRect().width / z), secW: Math.round(sec.querySelector('.section-inner').getBoundingClientRect().width / z), editing: ab.classList.contains('img-editing') }; }, tag);
  const w0 = await W('앞');
  expect(w0.w === AW && w0.secW > AW + AW / 8, `[전제] 에셋 폭 400 · 섹션이 더 넓음(${JSON.stringify(w0)})`).toBe(true);
  const c = await page.evaluate(() => { const r = document.getElementById('aS').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(c[0], c[1]); await f2(page);
  await page.mouse.dblclick(c[0], c[1]); await f2(page);
  const w1 = await W('진입');
  expect(w1.editing, `[전제] 이미지 진입(${JSON.stringify(w1)})`).toBe(true);
  const f = page.locator('#panel-right #img-w');
  expect(await f.count(), '[전제] 패널 이미지 폭 칸 #img-w').toBeGreaterThan(0);
  await f.fill(String(AW_IMG)); await f.press('Enter'); await f2(page);
  const w2 = await W('스케일');
  await page.keyboard.press('Escape'); await f2(page);
  const w3 = await W('Esc');
  expect([w1, w2, w3].map((x) => Math.abs(x.w - AW) <= 1), `#271 S1 아웃라인 폭 ${JSON.stringify([w1, w2, w3])}`).toEqual([true, true, true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
