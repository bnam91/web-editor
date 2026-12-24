/* frame-grid-278-row-band-ctx-red.dom.spec.js — 시트 0.9.15 278행 T5-15628-04 [기능] 빨 먼저(intel-탑-b-ngopen · 탑-b·지디 판 261216 · 바탕 ng 25578fbfa · 앱 0)
 *   원문: «로우 핸들 선택 시 전체 로우 선택됨 → 거기서 핸들 우클릭하면 ⒜그 로우 복사 ⒝그 로우 높이값 입력 수정»
 *   기대 글 바뀜 = 현빈 261222 띠 메뉴 영어(복사 → Copy · 행 높이… → Row height… · 단언 무변)
 *   지디 판: 행 머리띠 우클릭 메뉴만(#140 칸 사이 우클릭 = 현빈 기다림 · 이 판 밖) · 줄 = Sheets 차례(복사 · 위/아래 행 넣기 · 행 지우기 · 행 높이…)
 *            «행 높이…» = 메뉴 안 입력 칸 0 · 패널 행 높이 칸(#ss-grid-band-rowh)으로 초점 옮김
 *   이 판이 재는 것 = 원문 ⒜⒝ 둘만(넣기·지우기 줄은 안 잼 · 줄 차례 = 복사가 행 높이보다 앞만)
 *   ⒜ 복사 = 칸 범위 클립(frameGridClipInfo) h 1 · w = 열 수 · 최신 — 시스템 클립보드 0(_ng-clip-scene noOsClipboard)
 *   R1 행 1 머리띠 고름 → 같은 머리띠 진짜 우클릭 = 메뉴에 «복사»·«행 높이…» 줄 · 행 고름 그대로
 *   R2 «복사» 진짜 클릭 = 행 1 클립(1×2)
 *   R3 «행 높이…» 진짜 클릭 = 초점 #ss-grid-band-rowh(1행 높이) · 메뉴 닫힘
 *   K1 [대조] 행 머리띠 왼클릭 = 범위 상자 + 패널 «1행 높이» 칸(12818 ⓒ) · K2 [대조] 빈 칸 둘 ⇧범위 copy 합성 = 칸 범위 클립 1×2(한 칸 고름 copy 는 블럭 복사 길이라 클립 0 — 첫 ×3 에서 앎)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-278-row-band-ctx-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, scene, clip, pickHost, pickCell, tapBand, menuItems } = require('./_ng-clip-scene.js');
const { rpTab } = require('./_comp-tab.js');

const bandPicked = (page) => page.evaluate(() => { const b = window.frameGridBandSel?.(); return b ? { axis: b.axis, i: b.i } : null; });
async function openRowMenu(page, s) {
  await pickHost(page, s);
  await tapBand(page, 'row', 0);
  expect(await bandPicked(page), '[전제] 행 1 머리띠 고름').toEqual({ axis: 'row', i: 0 });
  await tapBand(page, 'row', 0, { button: 'right' });
  return menuItems(page);
}
const find = (items, re) => items.find((it) => re.test(it.t));

test('K1 [대조] 행 1 머리띠 왼클릭 = 범위 상자 + 패널 «1행 높이» 칸', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s); await tapBand(page, 'row', 0);
  await rpTab(page, 'design');
  expect(await page.evaluate(() => ({ rect: !!document.querySelector('#ss-handles-overlay > .grd-range-rect'), lab: document.getElementById('ss-grid-band-lab')?.textContent.trim() || null, inp: !!document.getElementById('ss-grid-band-rowh') })),
    'K1').toEqual({ rect: true, lab: 'Row 1 height', inp: true });
  expect(s.errs).toEqual([]);
});
test('K2 [대조] 빈 칸 둘(10·11) 범위(⇧클릭) 고른 뒤 copy 사건 합성 = 칸 범위 클립 1×2(R2 가 읽는 자 · 칸 범위 복사 길)', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 2);   // 빈 칸 — 글 든 칸 A·B 로는 ⇧클릭 범위가 1 칸만 잡힘(두 판 [전제]) · #251 R2(빈 칸) 꼴
  const b = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, s.cells[3]);
  await page.keyboard.down('Shift'); await page.mouse.click(b.x, b.y); await page.keyboard.up('Shift'); await frames2(page);
  expect(await page.evaluate((h) => [...document.getElementById(h).children].filter((k) => k.dataset.gridCell === 'true' && (k.classList.contains('fg-cell-selected') || k.classList.contains('selected'))).length, s.host), '[전제] ⇧클릭 범위 두 칸(.fg-cell-selected 또는 .selected)').toBe(2);
  await clip(page, 'copy');
  expect(await page.evaluate(() => window.frameGridClipInfo?.() || null), 'K2').toEqual({ h: 1, w: 2, fresh: true });
  expect(s.errs).toEqual([]);
});
test('R1 행 1 머리띠 고른 채 머리띠 우클릭 = 메뉴에 «복사»·«행 높이…» · 행 고름 그대로', async ({ page }) => {
  const s = await scene(page);
  const items = await openRowMenu(page, s);
  const cp = find(items, /^Copy$/), rh = find(items, /^Row height/);
  expect({ copy: !!cp, rowH: !!rh }, `R1 메뉴 줄(보이는 ${JSON.stringify(items.map((x) => x.t))})`).toEqual({ copy: true, rowH: true });
  expect(items.indexOf(cp) < items.indexOf(rh), 'R1 차례 복사 → 행 높이').toBe(true);
  expect(await bandPicked(page), 'R1 행 고름 그대로').toEqual({ axis: 'row', i: 0 });
  expect(s.errs).toEqual([]);
});
test('R2 머리띠 메뉴 «복사» = 행 1 클립(1×열 수)', async ({ page }) => {
  const s = await scene(page);
  const cp = find(await openRowMenu(page, s), /^Copy$/);
  expect(cp, 'R2 메뉴 «복사» 없음').toBeTruthy();
  await page.mouse.click(cp.x, cp.y); await frames2(page);
  expect(await page.evaluate(() => window.frameGridClipInfo?.() || null), 'R2 행 클립').toEqual({ h: 1, w: 2, fresh: true });
  expect(s.errs).toEqual([]);
});
test('R3 머리띠 메뉴 «행 높이…» = 패널 1행 높이 칸에 초점 · 메뉴 닫힘', async ({ page }) => {
  const s = await scene(page);
  const rh = find(await openRowMenu(page, s), /^Row height/);
  expect(rh, 'R3 메뉴 «행 높이…» 없음').toBeTruthy();
  await page.mouse.click(rh.x, rh.y); await frames2(page); await frames2(page);
  expect(await page.evaluate(() => ({ focus: document.activeElement?.id || null, lab: document.getElementById('ss-grid-band-lab')?.textContent.trim() || null,
    menu: [...document.querySelectorAll('#block-context-menu, [role="menu"]')].some((m) => m.getClientRects().length) })), 'R3').toEqual({ focus: 'ss-grid-band-rowh', lab: 'Row 1 height', menu: false });
  expect(s.errs).toEqual([]);
});
