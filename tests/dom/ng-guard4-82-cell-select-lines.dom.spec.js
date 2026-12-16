/* ng-guard4-82-cell-select-lines.dom.spec.js — 가름 ⓐ «이미 고쳐짐 후보» 지킴 · #82 NEWGRID-CELL-SELECT-LOST-01(intel-탑-b-245 · 탑-b 261217 · 바탕 ng 1e3b314eb · 앱 0)
 *   원문(시트 0.9.15_새그리드 82): 현빈 12895 ⑤ «만지다 보니 칸 선택이 안 됨» · 고친 커밋 b9799c376(칸 선 조각 <i> 마다 인라인 pointer-events:none)
 *   G82 칸 선(box) 켠 2×3 그리드 · 누를 점 맨 위 = 그 칸 줄기(칸·그 안·그 조상 · 선 조각 아님 · 누르기 전) · 진짜 클릭 한 번 = 그리드 고름 · 두 번째 = 그 칸(또는 그 칸 안 것) 고름 = 그리드 아님
 *   이웃 = newgrid-cell-select-lines N1(box·outer · 더블클릭) — 이 줄은 시트 원문 꼴 한 길만 지킴
 *   ★고름 = page.mouse 진짜 클릭 · 차림만 evaluate · 고정 대기 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ng-guard4-82-cell-select-lines.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구(13579 ④)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

test('G82 칸 선 켠 그리드 — 진짜 클릭 한 번 = 그리드 · 두 번 = 그 칸 · 칸 가운데 맨 위 = 칸(선 조각 아님)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 3 }); const h = document.getElementById(id);
    window.frameGridSetLines(h, { box: { w: 1, color: '#d1d5db', style: 'solid' } });
    window.rebindAll(); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    const cells = [...h.children].filter(window.isFrameGridCell).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
    return { host: id, cell: cells[0].id, lines: h.querySelectorAll('.fg-lines i').length };
  });
  expect(s.lines, '[전제] 칸 선 조각 있음').toBeGreaterThan(0);
  const r = await waitStableRect(page, `#${s.cell}`);
  const top = await page.evaluate(({ id, x, y }) => { const k = document.getElementById(id), e = document.elementFromPoint(x, y); return !e ? 'none' : e.closest('.fg-lines') ? 'line' : (e === k || k.contains(e) || e.contains(k)) ? 'cell' : e.id || e.tagName; /* 안 고른 프레임 속은 누르기를 안 받아 호스트가 맨 위 = 그 칸 줄기(N1 전제와 같은 잣대) */ }, { id: s.cell, x: r.cx, y: r.cy });
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  const first = await page.evaluate(() => window._activeFrame?.id || null);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  const second = await page.evaluate(({ host, cell }) => { const k = document.getElementById(cell);
    const sel = [...document.querySelectorAll('#canvas .selected')].filter((e) => !e.classList.contains('section-block'));
    return { ids: sel.map((e) => e.id), host: sel.some((e) => e.id === host), inCell: sel.length > 0 && sel.every((e) => e === k || k.contains(e)) }; }, { host: s.host, cell: s.cell });
  expect({ top, first: first === s.host ? 'HOST' : first, secondHost: second.host, secondInCell: second.inCell },
    `G82 (둘째 고름 ${JSON.stringify(second.ids)})`).toEqual({ top: 'cell', first: 'HOST', secondHost: false, secondInCell: true });
  expect(errs).toEqual([]);
});
