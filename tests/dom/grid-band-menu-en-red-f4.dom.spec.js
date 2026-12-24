/* grid-band-menu-en-red-f4 — 0.9.16 rc-6 덧(현빈 결정 · 지디 261222): 새 그리드 행 머리띠 우클릭 메뉴 글 = 영어 · 빨 먼저(f4 · 앱 0)
 *   E1 [빨] 행 1 머리띠 진짜 우클릭 → 메뉴 줄 = Copy · Insert row above · Insert row below · Delete row · Row height… (차례 그대로 · 한글 0)
 *   EC [대조] 같은 우클릭 = 메뉴 줄 다섯이 뜸(글만 다름) — 바탕에서 초
 * 차림 = frame-grid-278-row-band-ctx-red 와 같은 장면(_ng-clip-scene · 관리자 차림 _ng-admin). 안 잰 것: 열 머리띠(메뉴 길 0) · 줄 누른 뒤 동작(278 이 잼). */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { scene, pickHost, tapBand, menuItems } = require('./_ng-clip-scene.js');

async function rowMenu(page) {
  const s = await scene(page);
  await pickHost(page, s);
  await tapBand(page, 'row', 0);
  await tapBand(page, 'row', 0, { button: 'right' });
  return { s, items: (await menuItems(page)).map((x) => x.t) };
}

test('EC [대조] 행 머리띠 우클릭 = 메뉴 줄 다섯', async ({ page }) => {
  const { s, items } = await rowMenu(page);
  expect(items.length, `[대조] 메뉴 줄 다섯(보인 ${JSON.stringify(items)})`).toBe(5);
  expect(s.errs).toEqual([]);
});

test('E1 행 머리띠 우클릭 메뉴 = 영어 다섯 · 한글 0', async ({ page }) => {
  const { s, items } = await rowMenu(page);
  expect(items.filter((t) => /[ㄱ-ㅎ가-힣]/.test(t)), 'E1 한글 줄 0').toEqual([]);
  expect(items, 'E1 줄 = 영어 다섯(차례 그대로)').toEqual(['Copy', 'Insert row above', 'Insert row below', 'Delete row', 'Row height…']);
  expect(s.errs).toEqual([]);
});
