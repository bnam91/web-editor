/* section-hitzone-cursor-193-f3 — 시트 0.9.15 #193 T1-15360-2 «섹션 히트스트립 커서 손모양» · 갈래 F · f3 시험 손 · 앱 0
 *
 * ★띠 확정 = 미카사 실앱(ng 935afe22d · 진짜 hover · QA-193-미카사.md): 안 고른 섹션 머리띠 = 손 · 고른 뒤 같은 띠 = 화살표(#canvas auto) ⇒ 대상 = 고른 섹션 머리띠 · 섹션 사이 ±2 ns-resize 는 대상 아님
 * 바탕 ng 36c41638a ×3: C1 빨 3/3(맨 위 div#canvas · cursor auto) · C2 초 3/3
 * 원인(pos · ng c6c0dde16 · 헤드리스):
 *   안 고른 섹션 머리띠 36px = .section-hitzone cursor:pointer (css/editor-extra.css:1531-1543)
 *   그 섹션을 고르면 머리띠 pointer-events:none · cursor:default (:1573-1576) → 밑 캔버스 auto = 손 안 뜸
 *   위 섹션 바닥 ±2 = .section-bottom-handle ns-resize (이 시험 밖)
 * 장면: 섹션 둘(hz1 위 · hz2 아래) · hz2 를 고름 · 두 섹션 머리띠 가운데에 마우스 → 그 자리 elementFromPoint 의 computed cursor
 *   C1 [빨 표적] 고른 섹션(hz2) 머리띠 hover = pointer
 *   C2 [대조 · 초] 안 고른 섹션(hz1) 머리띠 hover = pointer(옛 그대로)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/section-hitzone-cursor-193-f3.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    for (const id of ['hz1', 'hz2']) { const s = await window.addSection(); s.id = id; window.selectSection(s); window.addTextBlock('body'); }
    window.deselectAll(); window.applyZoom?.(100);
    window.selectSection(document.getElementById('hz2'));
  });
  await waitZoomSettled(page, 100); await raf(page);
  return errs;
}
/* 섹션 id 의 머리띠 한가운데(가로 = 섹션 가운데 · 세로 = 띠 높이 절반) 화면 자리 · 그 자리에 마우스 → 맨 위 요소의 cursor */
const cursorOnStrip = async (page, id) => {
  const p = await page.evaluate((id) => { const hz = document.querySelector(`#${id} > .section-hitzone`).getBoundingClientRect();
    return { x: Math.round(hz.left + hz.width / 2), y: Math.round(hz.top + hz.height / 2), h: Math.round(hz.height) }; }, id);
  await page.mouse.move(p.x, p.y); await raf(page);
  return page.evaluate(({ id, x, y }) => { const el = document.elementFromPoint(x, y);
    return { sel: document.getElementById(id).classList.contains('selected'), top: el ? `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${[...el.classList].join('.')}` : null,
      cursor: el ? getComputedStyle(el).cursor : null }; }, { id, ...p });
};

test('C1 [빨 표적] 고른 섹션 머리띠 hover = 손(pointer)', async ({ page }) => {
  const errs = await scene(page);
  const r = await cursorOnStrip(page, 'hz2');
  console.log('[C1 실측]', JSON.stringify(r));
  expect(r.sel, '[전제] hz2 = 고른 섹션').toBe(true);
  expect(r.cursor, `★고른 섹션 머리띠 hover 커서 = pointer(지금 맨 위 ${r.top})`).toBe('pointer');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C2 [대조] 안 고른 섹션 머리띠 hover = 손(pointer) 그대로', async ({ page }) => {
  const errs = await scene(page);
  const r = await cursorOnStrip(page, 'hz1');
  console.log('[C2 실측]', JSON.stringify(r));
  expect(r.sel, '[전제] hz1 = 안 고른 섹션').toBe(false);
  expect(r.cursor, `안 고른 섹션 머리띠 hover 커서 = pointer(맨 위 ${r.top})`).toBe('pointer');
  expect(errs, errs.join(' | ')).toEqual([]);
});
