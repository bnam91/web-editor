/* group-child-stay — t13B-03(현빈 261119 «그룹 = 피그마식») ③ 진입한 자식 끌기는 그룹 «안»에서만 · 끌어서는 절대 그룹을 안 떠난다.
 * 장면: tests/dom/_group-figma-scene.js (그룹 G › 글자 T · 자식 프레임 K · 그룹 밖 프레임 B · 대조 = 같은 꼴 일반 프레임).
 *   G3  진입 뒤 글자를 그룹 밖(오른쪽 화면 200px · 섹션 빈 자리)으로 끌어 놓기 ×10 = 부모는 늘 G.
 *       양성대조 G3c: 같은 끌기를 일반 자유 프레임에서 = 그 프레임을 떠난다(이 끌기가 끌어내기 문턱을 넘는다는 증명).
 *   G4  진입 뒤 자식 프레임 K 를 그룹 밖 프레임 B 위에 놓기 = 부모 G.  양성대조 G4c: 일반 프레임 부모면 B 안으로 든다.
 *   G8  ⌥ 누른 채 G3 = 같은 결과(⌥ 특례 없음 · 현빈 261119 «⌥ 끌어내기 안 삭제»).
 * 고친 자리: js/block-drag.js 끌어내기 판정 `_inGroup` · `_frameOutsideParentAt` 그룹 첫 줄 · 섹션으로 빼기·가이드의 그룹 손자 조건.
 * 양성대조: js/block-drag.js 를 1cd189937 로 되돌리면 G3·G4·G8 빨강 · G3c·G4c 초록(같은 대본 · 커밋 본문). */
const { test, expect } = require('@playwright/test');
const { scene, st, drag, enterPick, raf } = require('./_group-figma-scene.js');

const OUT = 200;   // 그룹 오른쪽 밖 화면 px — R 오른쪽도 넘어 섹션 빈 자리(장면: R 716 · G 40~520 · 배율 60)
const parkT = (page, s) => page.evaluate(({ TU }) => { const e = document.getElementById(TU); e.style.left = '40px'; e.style.top = '40px'; e.dataset.offsetX = '40'; e.dataset.offsetY = '40'; }, s);
async function dragTOut(page, s) {
  const t = await st(page, s.T), g = await st(page, s.G);
  await drag(page, t.cx, t.cy, g.r + OUT, t.cy);
}

test('G3 진입한 글자를 그룹 밖으로 10번 끌어 놓아도 부모는 늘 그룹', async ({ page }) => {
  test.setTimeout(90000);   // 옛 빚 10 · OLD-DEBT-10-f5 · 지디 판 261216 — 한 바퀴 ~3.5s × 10 = ~41s > 기본 30s(시간 예산 탓 · 단언 무변)
  const s = await scene(page);
  for (let i = 0; i < 10; i++) {
    await parkT(page, s); await raf(page);   // 장면 되돌리기(시험 대상 아님) — 놓은 자리가 잘려 다음 누름이 빗나가지 않게
    expect(await enterPick(page, s.T), `[전제 ${i}] 진입 ＋ 글자 선택`).toBe(true);
    await dragTOut(page, s);
    expect((await st(page, s.TU)).par, `${i} 번째 놓은 뒤 부모`).toBe(s.G);
  }
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('G3c 양성대조 — 일반 자유 프레임에선 같은 끌기로 그 프레임을 떠난다', async ({ page }) => {
  const s = await scene(page, { group: false });
  expect(await enterPick(page, s.T), '[전제] 진입 ＋ 글자 선택').toBe(true);
  await dragTOut(page, s);
  expect((await st(page, s.TU)).par, '일반 프레임 밖으로 빠졌다').not.toBe(s.G);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('G4 진입한 자식 프레임을 그룹 밖 프레임 B 위에 놓아도 부모는 그룹', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.K), '[전제] 진입 ＋ 자식 프레임 선택').toBe(true);
  const k = await st(page, s.K), b = await st(page, s.B);
  await drag(page, k.cx, k.cy, b.cx, b.cy);
  expect((await st(page, s.K)).par).toBe(s.G);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('G4c 양성대조 — 부모가 일반 프레임이면 같은 끌기로 B 안에 든다', async ({ page }) => {
  const s = await scene(page, { group: false });
  expect(await enterPick(page, s.K), '[전제] 진입 ＋ 자식 프레임 선택').toBe(true);
  const k = await st(page, s.K), b = await st(page, s.B);
  await drag(page, k.cx, k.cy, b.cx, b.cy);
  expect((await st(page, s.K)).par).toBe(s.B);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('G8 ⌥ 누른 채 끌어도 그룹을 안 떠난다(⌥ 특례 없음)', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.T), '[전제] 진입 ＋ 글자 선택').toBe(true);
  /* ⌥ 는 끌기가 «시작된 뒤» 누른다 — ⌥ 누름(mousedown)은 «아래 레이어 고르기»(js/alt-click-layer-select.js)라 그 길이면 글자가 아예 안 끌려 거짓 초록이다 */
  const t = await st(page, s.T), g = await st(page, s.G), tx = g.r + OUT;
  await page.mouse.move(t.cx, t.cy); await page.mouse.down();
  await page.mouse.move(t.cx + 12, t.cy); await raf(page);
  await page.keyboard.down('Alt');
  for (let i = 1; i <= 8; i++) { await page.mouse.move(t.cx + 12 + (tx - t.cx - 12) * i / 8, t.cy); await raf(page); }
  await page.mouse.up(); await raf(page);
  await page.keyboard.up('Alt');
  expect((await st(page, s.TU)).left, '[전제] 글자가 실제로 끌렸다').not.toBe(40);
  expect((await st(page, s.TU)).par).toBe(s.G);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});
