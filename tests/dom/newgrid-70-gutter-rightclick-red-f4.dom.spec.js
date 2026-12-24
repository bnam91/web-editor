/* newgrid-70-gutter-rightclick-red-f4 — 0.9.16 B 70행 NEWGRID-GUTTER-RIGHTCLICK-NO-MENU-01 빨 먼저(f4 · 탑 261225 · 바탕 7f4fd573a · 앱 0)
 *   원문: 칸 사이 열 틈(.fg-gutter 손잡이) 위 우클릭 = 메뉴가 아예 안 뜸 · 칸·글 위 우클릭은 뜸 → 틈 위 우클릭도 블럭 메뉴가 뜨게
 *   장면 = _ng-clip-scene 2×2 · 그리드 고름 = 진짜 클릭(pickHost) · 우클릭 = page.mouse 진짜 오른 단추 · 메뉴 = 보이는 #block-context-menu 또는 [role=menu] 줄
 *   RC [대조] 그리드 고른 채 빈 칸(r1c0) 가운데 우클릭 = 메뉴 줄 1+
 *   R1 그리드 고른 채 보이는 열 틈(.fg-gutter[data-axis=col]) 위 우클릭(맨 위 = 틈인 점 · 가운데는 다른 손잡이가 덮음) = 메뉴 줄 1+(줄 글은 안 잼 — 판 없음)
 * 안 잰 것: 행 틈 · 메뉴 줄 차례·글 · 카드 목록 위 틈(같은 공용 손잡이). */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, scene, pickHost, menuItems } = require('./_ng-clip-scene.js');

const rightAt = async (page, x, y) => { await page.mouse.click(x, y, { button: 'right' }); await frames2(page); return menuItems(page); };

test('RC [대조] 그리드 고른 채 빈 칸 우클릭 = 메뉴 뜸', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s, 2);
  const r = await page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, s.cells[2]);
  const items = await rightAt(page, r.x, r.y);
  expect(items.length, `[대조] 칸 우클릭 메뉴 줄(${JSON.stringify(items.map((i) => i.t))})`).toBeGreaterThan(0);
  expect(s.errs).toEqual([]);
});
test('R1 그리드 고른 채 열 틈 우클릭 = 메뉴 뜸', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s, 2);
  const g = await page.evaluate(() => { const e = [...document.querySelectorAll('#ss-handles-overlay .fg-gutter[data-axis="col"]')].find((x) => x.getClientRects().length && x.getBoundingClientRect().width > 0);
    if (!e) return null; const b = e.getBoundingClientRect(), x = b.left + b.width / 2, mid = document.elementFromPoint(x, b.top + b.height / 2);
    /* 틈 가운데는 다른 손잡이가 덮을 수 있음(첫 판 실측 맨 위 ≠ 틈) → 틈 세로 줄을 따라 맨 위가 틈인 첫 점 */
    for (let y = Math.ceil(b.top) + 1; y < b.bottom; y += 2) if (document.elementFromPoint(x, y) === e) return { x, y, top: true };
    return { x, top: false, mid: mid ? (mid.id || String(mid.className)) : null }; });
  expect(g && g.top, `[전제] 보이는 열 틈 손잡이 · 그 점 맨 위 = 틈(${JSON.stringify(g)})`).toBe(true);
  const items = await rightAt(page, g.x, g.y);
  expect(items.length, `70행 열 틈 우클릭 메뉴 줄(보이는 ${JSON.stringify(items.map((i) => i.t))})`).toBeGreaterThan(0);
  expect(s.errs).toEqual([]);
});
