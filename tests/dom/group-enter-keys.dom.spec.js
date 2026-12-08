/* group-enter-keys — t13B-03 R2(현빈 261125 «Enter = 피그마식 · 한 번에 한 겹 · 그룹·프레임 둘 다 · ⇧Enter 또는 \ = 부모 · Esc = 해제»).
 * 근거: FigCraft crates/engine/src/keymap.rs:288-290 · cmd/edit/select.rs:66-97(자식 = 직계 전부 · 부모 = 고른 것들의 부모).
 * 장면: tests/dom/_group-figma-scene.js — 섹션 › 자유 프레임 R › [그룹 G › 글자 T · 도형 S · 자식 프레임 K] · 그룹 밖 프레임 B.
 *   E1  G 만 고르고 Enter = G 의 직계 셋(T·S·K)이 골라진다(손자는 아님).
 *   E2  ⇧Enter 한 번씩 = 한 겹씩 위로: 자식 → G → R → 섹션.  R 에서 Enter = R 의 직계(G·B) — 프레임도 같다.
 *   E3  \ = ⇧Enter 와 같다(자식 하나에서 G).
 *   E4  [지킴] 글자 하나 고르고 Enter = 글자 편집(옛 길).   E5  [지킴] Esc = 선택 해제(부모로 안 올라간다 · 옛 길 그대로).
 * 양성대조: 제품(js/editor.js _selectChildLayers · _selectParentLayer 와 그 키 갈래)을 걷으면 E1·E2·E3 빨강 · E4·E5 초록(같은 대본 · 커밋 본문). */
const { test, expect } = require('@playwright/test');
const { scene, st, raf, enterPick, enterR } = require('./_group-figma-scene.js');

/* 지금 «고른 것» = .selected 중 다른 .selected 를 안 품은 것(조상 프레임·섹션의 맥락 표식은 뺀다) */
const picked = (page) => page.evaluate(() => {
  const all = [...document.querySelectorAll('#canvas .selected')];
  return all.filter((a) => !all.some((b) => b !== a && a.contains(b))).map((e) => e.id).sort();
});
async function clickMargin(page, id) {   // 자식 없는 여백(장면 머리말) — 그 프레임만 고른다
  const g = await st(page, id);
  await page.mouse.click(g.x + (g.r - g.x) * 0.06, g.y + (g.b - g.y) * 0.92); await raf(page);
}
async function pickG(page, s) {
  await enterR(page, s);   // B안 덮개 — 바깥 R 에 들어가야 G 가 한 번 클릭으로 눌린다
  await clickMargin(page, s.G);
  await expect.poll(() => picked(page), '[전제] G 만 골라짐').toEqual([s.G]);
}
const press = async (page, k) => { await page.keyboard.press(k); await raf(page); };

test('E1 그룹만 고르고 Enter = 직계 자식 셋', async ({ page }) => {
  const s = await scene(page);
  await pickG(page, s);
  await press(page, 'Enter');
  expect(await picked(page)).toEqual([s.K, s.S, s.T].sort());
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('E2 ⇧Enter 는 한 겹씩 위로(자식 → 그룹 → 프레임 → 섹션) · 프레임에서 Enter = 그 직계', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.T), '[전제] 진입 ＋ 글자 선택').toBe(true);
  expect(await picked(page)).toEqual([s.T]);
  await press(page, 'Shift+Enter');
  expect(await picked(page), '글자 → 그룹').toEqual([s.G]);
  await press(page, 'Shift+Enter');
  expect(await picked(page), '그룹 → 프레임 R').toEqual([s.R]);
  await press(page, 'Shift+Enter');
  expect(await picked(page), 'R → 섹션').toEqual([await page.evaluate(() => window.__sec)]);
  await clickMargin(page, s.R);
  await expect.poll(() => picked(page), '[전제] R 만').toEqual([s.R]);
  await press(page, 'Enter');
  expect(await picked(page), 'R 에서 Enter = 직계 G·B(손자 아님)').toEqual([s.B, s.G].sort());
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('E3 \\ = ⇧Enter(부모 고르기)', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.K), '[전제] 진입 ＋ 자식 프레임 선택').toBe(true);
  await press(page, 'Backslash');
  expect(await picked(page)).toEqual([s.G]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('E4 [지킴] 글자 하나 고르고 Enter = 글자 편집(옛 길)', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.T), '[전제] 진입 ＋ 글자 선택').toBe(true);
  await press(page, 'Enter');
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.isContentEditable), '편집').toBe(true);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('E5 [지킴] Esc = 선택 해제(부모로 안 올라간다)', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.T), '[전제] 진입 ＋ 글자 선택').toBe(true);
  await press(page, 'Escape');
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .selected').length)).toBe(0);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});
