/* newgrid-78-col-band-ctx-red-f4 — 0.9.16 B 78행 NEWGRID-COL-BAND-CONTEXT-MENU-EMPTY-01 빨 먼저(f4 · 탑 261225 · 바탕 7f4fd573a · 앱 0)
 *   원문: 열 띠를 우클릭하면 메뉴가 0개(행 띠는 뜸) · Backspace 로는 열이 지워짐
 *   장면 = _ng-clip-scene 2×2 · 그리드 고름 = 진짜 클릭 · 띠 = tapBand(맨 위 요소 [전제] 단언 뒤 진짜 오른 단추)
 *   RC [대조] 행 1 머리띠 우클릭 = 메뉴 줄 1+
 *   R1 열 A 머리띠 우클릭 = 메뉴 줄 1+(줄 글은 안 잼 — 판 없음 · 행 띠 꼴을 따를지는 짓는 손 몫)
 * 안 잰 것: 메뉴 줄 글·차례 · 줄 누른 뒤 동작. */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { scene, pickHost, tapBand, menuItems } = require('./_ng-clip-scene.js');

test('RC [대조] 행 1 머리띠 우클릭 = 메뉴 뜸', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s, 2);
  await tapBand(page, 'row', 0, { button: 'right' });
  const items = await menuItems(page);
  expect(items.length, `[대조] 행 띠 메뉴 줄(${JSON.stringify(items.map((i) => i.t))})`).toBeGreaterThan(0);
  expect(s.errs).toEqual([]);
});
test('R1 열 A 머리띠 우클릭 = 메뉴 뜸', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s, 2);
  await tapBand(page, 'col', 0, { button: 'right' });
  const items = await menuItems(page);
  expect(items.length, `78행 열 띠 우클릭 메뉴 줄(보이는 ${JSON.stringify(items.map((i) => i.t))})`).toBeGreaterThan(0);
  expect(s.errs).toEqual([]);
});
