/* group-figma-select — t13B-03(현빈 261119 «그룹 = 피그마식») ① 첫 누름 = 그룹 통째 · ② 더블클릭 = 진입 → 자식.
 * 장면: tests/dom/_group-figma-scene.js (그룹 G › 글자 T · 도형 S · 자식 프레임 K · 대조 = 같은 꼴 일반 프레임).
 *   G1  안 고른 그룹의 도형을 누르고 끌기 = 그룹이 Δ · 도형 래퍼 자리 무변.  양성대조 G1c: 진입 뒤 같은 끌기 = 도형만 Δ(장면이 도형을 끌 수 있다).
 *   G2  «고르기만 한» 그룹에서 도형을 누르고 끌기 = 그룹이 Δ(고친 자리 · css/editor-blocks.css 그룹 한정 줄).
 *       대조 G2n: 일반 프레임을 고른 뒤 도형 누르고 끌기 = 옛 동작 그대로 도형이 Δ(이번 결정은 그룹만).
 *   G5  더블클릭 = 진입 ＋ 글자 선택(편집 아님) · 한 번 더 더블클릭 = 편집(R3 무변).
 * 양성대조: css/editor-blocks.css 그룹 한정 줄 ＋ js/block-drag.js 를 1cd189937 로 되돌리면 G1·G2 빨강 · G1c·G2n·G5 초록(같은 대본 · 커밋 본문). */
const { test, expect } = require('@playwright/test');
const { scene, st, scale, hitIn, drag, enterPick, enterR, raf } = require('./_group-figma-scene.js');

const near = (a, b) => Math.abs(a - b) < 4;                // 프레임 좌표 끌기 — 스냅 없음
const nearSnap = (a, b) => Math.abs(a - b) < 12;           // 블럭 끌기 — 스마트 가이드 스냅 몫(0 과 100 을 가르기엔 넉넉)

async function selectGroupOnly(page, s) {
  await enterR(page, s);
  const g = await st(page, s.G);
  const x = g.x + (g.r - g.x) * 0.06, y = g.y + (g.b - g.y) * 0.92;   // 자식이 없는 여백(장면 머리말)
  expect(await hitIn(page, x, y, s.G), '[전제] 여백 점이 G 소속').toBe(true);
  await page.mouse.click(x, y); await raf(page);
  await expect.poll(() => page.evaluate((id) => { const e = document.getElementById(id); return e.classList.contains('selected') && !e.querySelector('.selected') && !e.classList.contains('frame-entered'); }, s.G), '[전제] G 만 골라짐 · 진입 아님').toBe(true);
}
async function dragShape(page, s) {
  const p = await st(page, s.S);
  expect(await hitIn(page, p.cx, p.cy, s.G), '[전제] 도형 가운데가 G 소속').toBe(true);
  await drag(page, p.cx, p.cy, p.cx + 60, p.cy + 36);
}

test('G1 안 고른 그룹의 도형 위 끌기 = 그룹이 옮겨진다 · 도형 래퍼 자리 무변', async ({ page }) => {
  const s = await scene(page);
  await enterR(page, s);   // G 는 안 고름 · 바깥 R 만 들어감
  const g0 = await st(page, s.G), w0 = await st(page, s.SW), k = await scale(page);
  await dragShape(page, s);
  const g1 = await st(page, s.G), w1 = await st(page, s.SW);
  expect([near(g1.left - g0.left, 60 / k), near(g1.top - g0.top, 36 / k)], `그룹 Δ ${g1.left - g0.left},${g1.top - g0.top}`).toEqual([true, true]);
  expect([w1.left, w1.top, w1.par], '도형 래퍼 그대로 · 그룹 안').toEqual([w0.left, w0.top, s.G]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('G1c 양성대조 — 더블클릭 진입 뒤 같은 끌기 = 도형만 옮겨진다(그룹 무변)', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.S), '[전제] 진입 ＋ 도형 선택').toBe(true);
  const g0 = await st(page, s.G), w0 = await st(page, s.SW), k = await scale(page);
  await dragShape(page, s);
  const g1 = await st(page, s.G), w1 = await st(page, s.SW);
  expect([g1.left, g1.top], '그룹 그대로').toEqual([g0.left, g0.top]);
  expect([nearSnap(w1.left - w0.left, 60 / k), nearSnap(w1.top - w0.top, 36 / k), w1.par], `도형 Δ ${w1.left - w0.left},${w1.top - w0.top}`).toEqual([true, true, s.G]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('G2 «고르기만 한» 그룹에서 도형을 누르고 끌기 = 그룹이 옮겨진다(도형이 따로 안 빠진다)', async ({ page }) => {
  const s = await scene(page);
  await selectGroupOnly(page, s);
  const g0 = await st(page, s.G), w0 = await st(page, s.SW), k = await scale(page);
  await dragShape(page, s);
  const g1 = await st(page, s.G), w1 = await st(page, s.SW);
  expect([near(g1.left - g0.left, 60 / k), near(g1.top - g0.top, 36 / k)], `그룹 Δ ${g1.left - g0.left},${g1.top - g0.top}`).toEqual([true, true]);
  expect([w1.left, w1.top], '도형 래퍼 그대로').toEqual([w0.left, w0.top]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('G2n 대조 — 일반 프레임은 옛 동작: 고른 뒤 도형을 누르고 끌면 도형이 옮겨진다', async ({ page }) => {
  const s = await scene(page, { group: false });
  await selectGroupOnly(page, s);
  const g0 = await st(page, s.G), w0 = await st(page, s.SW), k = await scale(page);
  await dragShape(page, s);
  const g1 = await st(page, s.G), w1 = await st(page, s.SW);
  expect([g1.left, g1.top], '프레임 그대로').toEqual([g0.left, g0.top]);
  expect([nearSnap(w1.left - w0.left, 60 / k), nearSnap(w1.top - w0.top, 36 / k)], `도형 Δ ${w1.left - w0.left},${w1.top - w0.top}`).toEqual([true, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('G5 더블클릭 = 진입 ＋ 글자 선택(편집 아님) · 한 번 더 더블클릭 = 편집', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.T), '진입 ＋ 글자 선택').toBe(true);
  const editing = () => page.evaluate(() => !!document.activeElement?.isContentEditable);
  expect(await editing(), '첫 더블클릭은 편집이 아니다').toBe(false);
  const t = await st(page, s.T);
  await page.mouse.dblclick(t.cx, t.cy);
  await expect.poll(editing, '둘째 더블클릭 = 편집').toBe(true);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

/* ── 지디 261212 G2 넓힘(샤샤) — 바깥 프레임 R «고르기만» 한 채(진입 아님) 도형 자리 누름
 *   (G2R 흐름 R 고른 채 끌기 = R 째 — ⓑ · 지디 재실행 3/0.9.15 판정 뒤 덧 · 이 커밋엔 없음)
 *   G2RF  [지킴] 자유(absolute) R 고른 채 도형 자리 끌기 = R 째 Δ · G·도형 무변(지금 초)
 *   G3RF  [지킴] 자유 R 안 고른 채 첫 누름 끌기 = R 째 Δ(지금 초)
 *   G2RC  [지킴] R 고른 채 도형 자리 «클릭만» = 한 겹 아래(G 고름 · R 안 고름 · 13133 97 fbf15d19f) */
async function selectROnly(page, s) {
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; }); await raf(page);
  const r = await st(page, s.R);
  const x = r.x + (r.r - r.x) * 0.9, y = r.y + (r.b - r.y) * 0.5;   // R 여백(G·B 밖 · enterR 와 같은 점)
  expect(await hitIn(page, x, y, s.R), '[전제] 여백 점이 R 소속').toBe(true);
  await page.mouse.click(x, y); await raf(page);
  await expect.poll(() => page.evaluate((id) => { const e = document.getElementById(id); return e.classList.contains('selected') && !e.querySelector('.selected') && !e.classList.contains('frame-entered'); }, s.R), '[전제] R 만 골라짐(진입 아님)').toBe(true);
}
async function floatR(page, s) {
  await page.evaluate((id) => { const R = document.getElementById(id); window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(R)); window.deselectAll(); }, s.R); await raf(page);
  expect(await page.evaluate((id) => getComputedStyle(window.OverlayFloat.posElOf(document.getElementById(id))).position, s.R), '[전제] R = 자유(absolute)').toBe('absolute');
  await page.evaluate((G) => document.getElementById(G).scrollIntoView({ block: 'center' }), s.G); await raf(page);
}
const rPos = (page, s) => page.evaluate((id) => { const p = window.OverlayFloat.posElOf(document.getElementById(id)); const r = p.getBoundingClientRect(); return { x: r.left, y: r.top, next: p.nextElementSibling?.id || null, prev: p.previousElementSibling?.id || null }; }, s.R);

test('G2RF [지킴] 자유 R 고른 채 도형 자리 끌기 = R 째 Δ · G·도형 무변', async ({ page }) => {
  const s = await scene(page);
  await floatR(page, s);
  await selectROnly(page, s);
  const r0 = await rPos(page, s), g0 = await st(page, s.G), w0 = await st(page, s.SW);
  await dragShape(page, s);
  const r1 = await rPos(page, s), g1 = await st(page, s.G), w1 = await st(page, s.SW);
  expect([nearSnap(r1.x - r0.x, 60), nearSnap(r1.y - r0.y, 36)], `R 화면 Δ ${r1.x - r0.x},${r1.y - r0.y}`).toEqual([true, true]);
  expect([g1.left, g1.top, w1.left, w1.top], 'G·도형 래퍼 그대로').toEqual([g0.left, g0.top, w0.left, w0.top]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('G3RF [지킴] 자유 R 안 고른 채 첫 누름 끌기 = R 째 Δ', async ({ page }) => {
  const s = await scene(page);
  await floatR(page, s);
  const r0 = await rPos(page, s), g0 = await st(page, s.G), w0 = await st(page, s.SW);
  const p = await st(page, s.S);
  expect(await hitIn(page, p.cx, p.cy, s.R), '[전제] 도형 자리 점이 R 소속(안 고른 R = 덮개 · 자손은 안 눌림 · B안)').toBe(true);
  await drag(page, p.cx, p.cy, p.cx + 60, p.cy + 36);
  const r1 = await rPos(page, s), g1 = await st(page, s.G), w1 = await st(page, s.SW);
  expect([nearSnap(r1.x - r0.x, 60), nearSnap(r1.y - r0.y, 36)], `R 화면 Δ ${r1.x - r0.x},${r1.y - r0.y}`).toEqual([true, true]);
  expect([g1.left, g1.top, w1.left, w1.top], 'G·도형 래퍼 그대로').toEqual([g0.left, g0.top, w0.left, w0.top]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('G2RC [지킴] R 고른 채 도형 자리 클릭만 = 한 겹 아래(G 고름)', async ({ page }) => {
  const s = await scene(page);
  await selectROnly(page, s);
  const p = await st(page, s.S);
  expect(await hitIn(page, p.cx, p.cy, s.G), '[전제] 도형 가운데가 G 소속').toBe(true);
  await page.mouse.click(p.cx, p.cy); await raf(page);
  await expect.poll(() => page.evaluate(([R, G]) => [document.getElementById(R).classList.contains('selected'), document.getElementById(G).classList.contains('selected')], [s.R, s.G]), '★한 겹 아래 = G 고름 · R 안 고름(13133 97 fbf15d19f)').toEqual([false, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

/* G2S 끈 뒤 고름(지디 261212 GO(a)) — «고르기만 한» 그룹에서 도형을 누르고 끈 뒤 고름 = 끈 것(그룹 G) · 도형·도형 래퍼 안 고름
 *   581fa7d76 = 그룹은 옮겨지나 끈 뒤 고름이 [섹션 · 래퍼 · 도형](미카사 실클릭 · 빨강 먼저) → 네갭 한 줄 고침 뒤 초 */
test('G2S «고르기만 한» 그룹 도형 끌기 뒤 고름 = 그룹(도형 아님)', async ({ page }) => {
  const s = await scene(page);
  await selectGroupOnly(page, s);
  await dragShape(page, s);
  const sel = await page.evaluate(([G, S, SW]) => ({ G: document.getElementById(G).classList.contains('selected'), S: document.getElementById(S).classList.contains('selected'), SW: document.getElementById(SW).classList.contains('selected'),
    inner: [...document.getElementById(G).querySelectorAll('.selected')].map((e) => e.id) }), [s.G, s.S, s.SW]);
  expect(sel, `★끈 뒤 고름 = 그룹 G 만(안쪽 고름 0) ${JSON.stringify(sel.inner)}`).toEqual({ G: true, S: false, SW: false, inner: [] });
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});
