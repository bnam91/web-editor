/* frame-grid-9470-minrow.dom.spec.js — 현빈 9470 ③ NEWGRID-MIN-ROW-HEIGHT-UP-01 · 지디 판정 261207
 *   빈 행 최소 = 72(FRAME_GRID_CELL_MIN_H 40 → 72 · 8 배수 · 근거 = 옛 기본 칸 실측 35.2 본문 한 줄 → 두 줄) · 옛 문서 저장값 손 0
 *   Q1 새 그리드 넣자마자 빈 행 = 72 · [+] 새 빈 행 = 72 · 빈 칸 min-height 72px
 *   Q2 [지킴] 옛 문서(칸 min-height 40px 로 저장 = 12688 판) 열기 = 바이트 0
 *   Q3 글 든 칸 = 내용 높이 · 비우면 다시 72(지디 261207 «빈 칸만» · 현빈 12785)
 *   (gf-convert 빈 칸 높이에도 닿음 → 고침 뒤 gf-convert 표적 다시 돌림 — 대성 261207)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-minrow.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const MIN = 72;

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, cellPad: 0 }); const h = document.getElementById(id);
    [...h.children].forEach((k) => k.querySelectorAll(':scope > *').forEach((x) => x.remove()));   // 빈 칸
    window.rebindAll(); window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
    return id;
  });
  return { errs, host };
}
/* 최소 = 그려진 min-height(지디 261207 «빈 칸만» → 인라인 아닌 CSS 빈 칸 규칙 · 자는 computed) */
const rowH = (page, host, gr) => page.evaluate(({ host, gr }) => { const k = [...document.getElementById(host).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === gr); return k ? { h: k.offsetHeight, min: getComputedStyle(k).minHeight } : null; }, { host, gr });

test('Q1 ③ 새 그리드 빈 행 = 72 · [+] 새 빈 행 = 72', async ({ page }) => {
  const s = await scene(page);
  expect(await rowH(page, s.host, 0), '★새 그리드 빈 행').toEqual({ h: MIN, min: `${MIN}px` });
  await waitStableRect(page, `#${s.host}`);
  await page.evaluate((host) => { window.deselectAll(); const h = document.getElementById(host); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h); }, s.host);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]'));
  await page.evaluate(() => document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]').click());
  await expect.poll(() => rowH(page, s.host, 1), '★[+] 새 빈 행').toEqual({ h: MIN, min: `${MIN}px` });
  expect(s.errs).toEqual([]);
});

test('Q2 ③ [지킴] 옛 문서(칸 min-height 40px 저장) 열기 = 바이트 0', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate(async (host) => {
    const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'), h = document.getElementById(host);
    [...h.children].forEach((k) => { k.style.minHeight = '40px'; });
    const before = h.outerHTML, html = sec.outerHTML;
    sec.remove(); c.insertAdjacentHTML('beforeend', html); window.rebindAll();
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    return { before, after: document.getElementById(host).outerHTML };
  }, s.host);
  expect(r.after, '옛 문서 바이트 그대로').toBe(r.before);
  expect(s.errs).toEqual([]);
});

test('Q3 ③ 글 든 칸 = 내용 높이(최소 72 안 걸림 · 지디 261207 «빈 칸만» · 변환 겉 같음) · 비우면 다시 72', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate((host) => {
    const h = document.getElementById(host), k = h.children[0];
    /* 행 높이 = 그 행 칸 중 가장 큰 것(빈 옆 칸 72 가 행을 72 로 — 지혜맥 9ddcbbdb5 Q3 = 옆 칸을 잼) → 한 행 두 칸 다 글 */
    [...h.children].forEach((x) => { window.deselectAll(); window._activeFrame = x; window.addTextBlock('body', { content: '한 줄' }); });
    const full = { h: k.offsetHeight, min: getComputedStyle(k).minHeight, tb: k.querySelector('.text-block').offsetHeight };
    k.querySelectorAll(':scope > *').forEach((x) => x.remove());
    return { full, empty: { h: k.offsetHeight, min: getComputedStyle(k).minHeight } };
  }, s.host);
  expect(r.full.tb, '[전제] 글 한 줄 < 72').toBeLessThan(MIN);
  expect(r.full.min, '★글 든 칸 = 최소 안 걸림').not.toBe(`${MIN}px`);
  expect(r.full.h, '★글 든 칸 높이 = 내용(글 높이)').toBeLessThan(MIN);
  expect(r.empty, '비우면 다시 72').toEqual({ h: MIN, min: `${MIN}px` });
  expect(s.errs).toEqual([]);
});
