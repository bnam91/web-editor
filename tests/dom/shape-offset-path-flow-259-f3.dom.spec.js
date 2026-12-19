/* shape-offset-path-flow-259-f3 — #259 T2-15510-31 Offset Path «한다»(지디 판 · 탑 261219 · T 범위 · 빨 손 f3 · 고칠 손 typo · 앱 0 · 바탕 train c2ad9aff0)
 *   원문(시트 G): «[쉐이프 블럭 컴포넌트탭] 0.9.14 Offset Path 왜 필요? 기능도 안 됨. 되게하려면 어떤 기능인지 아나?»
 *   뜻(지디 261216): 일러스트레이터 Offset Path = 외곽선을 N px 밖(음수 = 안)으로 민 새 도형 · 원본 그대로
 *   지금: 섹션에 넣은 보통 도형(흐름) = «새 도형 만들기» 막힘(«흐름 안 도형이에요 — 먼저 Ignore Auto Layout…») = 원문 «기능도 안 됨»
 *   O1 [빨] 섹션 흐름 사각형 · Component · 거리 10 · «새 도형 만들기» 진짜 누름 = 단추 살아 있음 · 도형 하나 늘어남 · 새 도형 = 원본과 같은 가운데 · 네 변 10(모델 px) 밖 · 원본 크기 무변
 *   OC [대조] 띄운(Ignore Auto Layout 진짜 누름) 사각형 = 같은 모양·자리 — 지금 초(1차 길 · 기본 모서리는 안 잼)
 *   ★모서리 기본 = Miter(일러 기본 · 한도 4 넘으면 Bevel · 탑 261219) — 패널 Joins 기본값 miter · 사각 바깥 Offset = 새 도형 모서리 반경 0(Round 는 고른 때만)
 *   새 도형 자리(흐름/떠 있음)는 고칠 손 몫 — 화면에 그려진 자리·크기만 잰다 · 고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const D = 10;
async function scene(page, float) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => window.applyZoom?.(100)); await waitZoomSettled(page, 100);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addShapeBlock('rectangle'); const s = [...c.querySelectorAll('.shape-block')].pop(); s.id = 'oS'; window.deselectAll(); s.scrollIntoView({ block: 'center' }); });
  await f2(page);
  const p = await page.evaluate(() => { const r = document.getElementById('oS').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(p[0], p[1]); await f2(page);
  if (float) {
    const vis = () => page.evaluate(() => !!document.querySelector('#panel-right #shape-overlay-toggle')?.getClientRects().length);
    for (const k of ['design', 'component']) { if (await vis()) break; await rpTab(page, k); await f2(page); }
    await page.locator('#panel-right #shape-overlay-toggle').first().click(); await f2(page);
  }
  await rpTab(page, 'component'); await f2(page);
  return errs;
}
const shapes = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .shape-block')].map((s) => { const r = s.getBoundingClientRect(); return { id: s.id, cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height }; }));
const scale = (page) => page.evaluate(() => { const s = document.getElementById('oS'), r = s.getBoundingClientRect(); return r.width / (s.offsetWidth || r.width); });
async function apply(page) {
  const st = await page.evaluate(() => { const b = document.querySelector('#panel-right #shape-offset-apply'); return b ? { vis: !!b.getClientRects().length, dis: !!b.disabled || b.getAttribute('aria-disabled') === 'true', why: b.getAttribute('title') || '' } : null; });
  if (st && st.vis && !st.dis) { await page.fill('#panel-right #shape-offset-d', String(D)); await page.locator('#panel-right #shape-offset-apply').click(); await f2(page); }
  return st;
}
async function check(page, tag, miter) {
  const k = await scale(page), s0 = await shapes(page), o0 = s0.find((s) => s.id === 'oS');
  const join0 = await page.evaluate(() => document.querySelector('#panel-right #shape-offset-join')?.value ?? null);
  const st = await apply(page);
  const s1 = await shapes(page), o1 = s1.find((s) => s.id === 'oS'), nw = s1.filter((s) => !s0.some((x) => x.id === s.id));
  const near = (a, b) => Math.abs(a - b) <= 2;
  const rad = nw.length === 1 ? await page.evaluate((id) => { const s = document.getElementById(id), w = s.parentElement?.matches('.frame-block') ? s.parentElement : s; return Math.max(parseFloat(s.dataset.shapeRadius) || 0, parseFloat(getComputedStyle(w).borderTopLeftRadius) || 0, parseFloat(getComputedStyle(s).borderTopLeftRadius) || 0); }, nw[0].id) : null;
  const got = { button: !!(st && st.vis && !st.dis), added: nw.length, origSame: !!o1 && near(o1.w, o0.w) && near(o1.h, o0.h),
    around: nw.length === 1 && near(nw[0].cx, o0.cx) && near(nw[0].cy, o0.cy) && near(nw[0].w, o0.w + 2 * D * k) && near(nw[0].h, o0.h + 2 * D * k),
    joinDefault: join0, corner0: rad === 0 };
  if (!miter) { delete got.joinDefault; delete got.corner0; }   // 대조(1차 길) = 모양·자리만 — 기본 모서리는 O1 몫
  expect(got, `${tag} Offset Path 거리 ${D}(단추 ${JSON.stringify(st)} · 원본 ${JSON.stringify(o0)} · 새 ${JSON.stringify(nw)})`).toEqual(miter ? { button: true, added: 1, origSame: true, around: true, joinDefault: 'miter', corner0: true } : { button: true, added: 1, origSame: true, around: true });
}
test('O1 [빨] #259 섹션 흐름 사각형 · Offset Path 거리 10 = 둘레 10 밖 새 도형 · 원본 그대로', async ({ page }) => {
  const errs = await scene(page, false);
  await check(page, '#259 O1', true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('OC [대조] 띄운 사각형 · 같은 결과(1차 길)', async ({ page }) => {
  const errs = await scene(page, true);
  await check(page, '[대조] OC', false);
  expect(errs, errs.join(' | ')).toEqual([]);
});
