/* asset-handle-under-floatpanel-328-f4 — #328 하단 플로팅 패널이 에셋 SE 손잡이를 가림(지디 · 탑 261216 · 앱 0 · 바탕 train 머리) · 줄 파일 따로
 *   1440×900 · 에셋(300×200)을 캔버스 아래쪽에 둬 SE 모서리가 #floating-panel 자리 안(미카사 889,850 꼴) → 고름 → SE 손잡이 끌기 +40,+30
 *   P1 [빨] 결과 = 에셋 크기 바뀜(지금 = 패널이 누름을 먹음)
 *   PC [대조] 같은 에셋 SE 모서리가 패널 바로 위(밖) → 같은 끌기 = 크기 바뀜(초)
 *   ★단언 = «결과»(손잡이를 눌러 크기 바뀜)만 — pos 고침이 ⓐ 손잡이를 패널 위로 보이게 · ⓑ 고를 때 자동 스크롤 어느 쪽이어도 섬(누르는 자리 = 고른 «뒤» 손잡이 자리)
 *   [전제] 고르기 «전» 에셋 SE 모서리가 패널 rect 안(P1) / 밖·바로 위(PC)
 * 고정 대기 0. 안 잰 것: 다른 손잡이 · 다른 블럭 · 실앱 창 크기 밖.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const DRAG_STEPS = 10;   // 끌기 걸음 수 — 이름으로(dom-screen-px-census Z3 가 3줄 창 안 «i <= 10» 루프 경계를 문턱으로 셌다 · 첫 판)
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const until = async (page, fn, arg) => { await page.waitForFunction(fn, arg, { timeout: 2000 }).catch(() => {}); await f2(page); };

/* where = 'in' → SE 모서리가 패널 가운데 높이 · 'above' → 패널 윗변 위 30px */
async function scene(page, where) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate((PX) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sP" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sP-in"><div class="gap-block" data-type="gap" id="gTop" style="height:600px"></div></div></div><div class="section-block" id="sQ" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:1200px"></div></div></div>`);
    window.rebindAll?.(); window.applyZoom?.(100); window.deselectAll?.(); window.selectSection?.(document.getElementById('sP')); window.selectBlock?.('gTop');
    const b0 = new Set(document.querySelectorAll('#canvas .asset-block')); window.addAssetBlock();
    const ab = [...document.querySelectorAll('#canvas .asset-block')].find((e) => !b0.has(e)); window.setAssetImageFromSrc(ab, PX); ab.style.width = '300px'; ab.style.height = '200px'; ab.dataset.zz = 'ab';
    window.deselectAll?.();
  }, PX);
  await waitZoomSettled(page, 100);
  const pre = await page.evaluate((where) => {
    const P = document.getElementById('floating-panel'), w = document.getElementById('canvas-wrap'), ab = document.querySelector('[data-zz="ab"]');
    if (!P || !P.getClientRects().length) return { panel: false };   // 패널 = position:fixed 라 offsetParent 는 늘 null(첫 판 [전제] 헛빨) → getClientRects 로
    const pr = P.getBoundingClientRect(), want = where === 'in' ? (pr.top + pr.bottom) / 2 : pr.top - 30;
    w.scrollTop += ab.getBoundingClientRect().bottom - want;   // SE 모서리 세로 = want
    const ar = ab.getBoundingClientRect();
    const se = [ar.right, ar.bottom], inPanel = se[0] >= pr.left && se[0] <= pr.right && se[1] >= pr.top && se[1] <= pr.bottom;
    return { panel: true, inPanel, se: se.map(Math.round), pr: [pr.left, pr.top, pr.right, pr.bottom].map(Math.round), visibleTop: ar.top > w.getBoundingClientRect().top };
  }, where);
  await f2(page);
  return { errs, pre };
}
async function selectAndDrag(page) {
  const c = await page.evaluate(() => { const r = document.querySelector('[data-zz="ab"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + Math.min(30, r.height / 4)]; });
  await page.mouse.click(c[0], c[1]);
  await until(page, () => !!document.querySelector('.asset-overlay-handle.se'));
  expect(await page.evaluate(() => !!document.querySelector('.asset-overlay-handle.se')), '[전제] 고름 = SE 손잡이 생김').toBe(true);
  await f2(page);
  const w0 = await page.evaluate(() => document.querySelector('[data-zz="ab"]').offsetWidth);
  const h = await page.evaluate(() => { const r = document.querySelector('.asset-overlay-handle.se').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });   // 고른 «뒤» 손잡이 자리
  await page.mouse.move(h[0], h[1]); await page.mouse.down();
  for (let i = 1; i <= DRAG_STEPS; i++) await page.mouse.move(h[0] + 4 * i, h[1] + 3 * i);
  await page.mouse.up(); await f2(page);
  const w1 = await page.evaluate(() => document.querySelector('[data-zz="ab"]').offsetWidth);
  return { w0, w1, at: h.map(Math.round), topEl: await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.id || String(e.className).split(' ')[0]) : null; }, h) };
}

test('P1 [빨] #328 SE 손잡이가 하단 플로팅 패널 자리 안 · 고름 → 끌기 = 크기 바뀜', async ({ page }) => {
  const { errs, pre } = await scene(page, 'in');
  expect({ panel: pre.panel, inPanel: pre.inPanel, visibleTop: pre.visibleTop }, `[전제] 고르기 전 SE 모서리 ${pre.se} 가 #floating-panel ${pre.pr} 안 · 에셋 윗부분 보임`).toEqual({ panel: true, inPanel: true, visibleTop: true });
  const r = await selectAndDrag(page);
  expect(r.w1 - r.w0 > 20, `#328 패널 밑 SE 손잡이 끌기가 크기를 못 바꿈(폭 ${r.w0} → ${r.w1} · 누른 자리 ${r.at} 맨 위 = ${r.topEl})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('PC [대조] SE 손잡이가 패널 바로 위(밖) · 고름 → 끌기 = 크기 바뀜', async ({ page }) => {
  const { errs, pre } = await scene(page, 'above');
  expect({ panel: pre.panel, inPanel: pre.inPanel }, `[전제] SE 모서리 ${pre.se} 가 패널 ${pre.pr} 밖(바로 위)`).toEqual({ panel: true, inPanel: false });
  const r = await selectAndDrag(page);
  expect(r.w1 - r.w0 > 20, `[대조] 패널 위 SE 손잡이 끌기 = 크기 바뀜(폭 ${r.w0} → ${r.w1})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
