/* group-layer-panel — t13B-03 R3(현빈 261125 «레이어 패널: 그룹 안 순서 바꾸기 · 안으로 넣기» + ④ 그룹 밖으로 빼기 = 레이어 패널만).
 * 장면: tests/dom/_group-figma-scene.js — 섹션 › 자유 프레임 R › [그룹 G › 글자 래퍼 TU · 도형 래퍼 SW · 자식 프레임 K] · 그룹 밖 프레임 B. 진짜 HTML5 끌기(locator.dragTo).
 *   ★306: 그룹 목록 = 위 줄이 DOM 뒤(Figma) — 줄 위 띠 = DOM 그 줄 «뒤».
 *   L1  G 자식 목록 안에서 K 줄을 TU 줄 위로 = G 안 순서만 바뀐다(K 가 TU 바로 뒤 = 보이는 TU 바로 위) · 부모 G · K 좌표 그대로.
 *   L2  G 밖 프레임 B 줄을 G 자식 목록(SW 줄 위)에 놓기 = B 가 G 안(SW 바로 뒤 = 보이는 SW 바로 위) · 화면 자리 그대로 · G 상자가 B 를 덮게 늘어난다(R1) · ⌘Z 한 번 = R 안 옛 자리.
 *   L3  [지킴] G 자식 줄을 섹션 목록(R 줄 아래 = 섹션 흐름)에 놓기 = G 를 떠난다(빼기는 레이어 패널로 된다).
 * 양성대조: 제품(js/panels/layer-panel-items.js bindGroupLayerDrop)을 걷으면 L1·L2 빨강(그룹 목록 위에 놓아도 섹션 목록 처리기가 받아 그룹 밖으로 꺼낸다) · L3 초록. */
const { test, expect } = require('@playwright/test');
const { scene, st, raf } = require('./_group-figma-scene.js');

const openRows = (page) => page.evaluate(() => document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed')));
/* id 의 레이어 줄(끌 손잡이) — 자식 있는 프레임은 머리 줄 */
const tagRow = (page, id, tag) => page.evaluate(({ id, tag }) => {
  const it = [...document.querySelectorAll('#layer-panel-body .layer-item, #layer-panel-body .layer-row-group')].find((el) => el._dragTarget?.id === id);
  const row = it?.classList.contains('layer-row-group') ? it.querySelector(':scope > .layer-row-header') : it;
  if (row) row.id = tag; return !!row;
}, { id, tag });
async function dragRow(page, from, to) {
  await openRows(page);
  expect(await tagRow(page, from, 'lpFrom'), `[전제] ${from} 줄`).toBe(true);
  expect(await tagRow(page, to, 'lpTo'), `[전제] ${to} 줄`).toBe(true);
  await page.locator('#lpFrom').dragTo(page.locator('#lpTo'), { targetPosition: { x: 30, y: 2 } });
  await raf(page);
}
const kids = (page, id) => page.evaluate((id) => [...document.getElementById(id).children].map((c) => c.id).filter(Boolean), id);

test('L1 그룹 자식 목록 안에서 순서만 바꾼다', async ({ page }) => {
  const s = await scene(page);
  const k0 = await st(page, s.K);
  expect((await kids(page, s.G)).indexOf(s.K) > (await kids(page, s.G)).indexOf(s.TU), '[전제] K 가 TU 뒤').toBe(true);
  await dragRow(page, s.K, s.TU);
  const k1 = await st(page, s.K), order = await kids(page, s.G);
  expect(k1.par, '부모 G').toBe(s.G);
  // ★기대 바뀜(306 · 현빈 11505 Figma 레이어 꼴): 그룹 목록 = 위 줄이 DOM 뒤 ⇒ TU 줄 위 띠 = 보이는 TU 바로 위 = DOM TU 바로 «뒤»
  expect(order.indexOf(s.K) === order.indexOf(s.TU) + 1, `K 가 TU 바로 뒤 · ${order.join(',')}`).toBe(true);
  expect([k1.left, k1.top], '좌표 그대로').toEqual([k0.left, k0.top]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('L2 그룹 밖 프레임을 그룹 자식 목록에 놓으면 그룹 안 · 화면 자리 그대로 · 상자가 늘고 ⌘Z 한 번', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(() => window.clearHistory?.());
  const b0 = await st(page, s.B), g0 = await st(page, s.G);
  await dragRow(page, s.B, s.SW);
  await expect.poll(async () => (await st(page, s.B)).par, '부모 G').toBe(s.G);
  const b1 = await st(page, s.B), g1 = await st(page, s.G), order = await kids(page, s.G);
  // ★기대 바뀜(306): SW 줄 위 띠 = 보이는 SW 바로 위 = DOM SW 바로 «뒤»
  expect(order.indexOf(s.B) === order.indexOf(s.SW) + 1, `B 가 SW 바로 뒤 · ${order.join(',')}`).toBe(true);
  expect([Math.abs(b1.x - b0.x) < 2, Math.abs(b1.y - b0.y) < 2], `화면 자리 ${b0.x},${b0.y} → ${b1.x},${b1.y}`).toEqual([true, true]);
  expect([g1.x <= b1.x + 1, g1.y <= b1.y + 1, g1.r >= b1.r - 1, g1.b >= b1.b - 1, g1.h > g0.h], `G 가 B 를 덮는다`).toEqual([true, true, true, true, true]);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => { const b = await st(page, s.B); return [b.par, b.left, b.top]; }, '⌘Z 한 번 = R 안 옛 자리').toEqual([s.R, b0.left, b0.top]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('L3 [지킴] 그룹 자식 줄을 섹션 목록에 놓으면 그룹을 떠난다', async ({ page }) => {
  const s = await scene(page);
  const end = await page.evaluate((R) => { const g = [...document.getElementById(R).closest('.section-inner').children].filter((c) => c.id && c.classList.contains('gap-block')).pop(); return g?.id || null; }, s.R);
  expect(end, '[전제] 섹션 끝 여백').not.toBe(null);
  await dragRow(page, s.K, end);
  await expect.poll(async () => (await st(page, s.K)).par, '그룹을 떠났다').not.toBe(s.G);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});
