/* group-box-grow — t13B-03 R1(현빈 261119 «피그마식») 진입한 자식을 그룹 상자 밖으로 끌면 «그룹 상자가 따라 늘어난다»(죄지 않는다).
 * 장면: tests/dom/_group-figma-scene.js (그룹 G 480×380 @ (40,120) › 글자 T 폭 200 @ (40,40) · 도형 래퍼 SW · 자식 프레임 K).
 *   B1  오른쪽·아래로 넘기기 = G 폭·높이가 T 를 덮게 넓어진다 · G 자리 무변 · T 는 놓은 자리(안 죔).
 *   B2  왼쪽·위로 넘기기 = G 가 그만큼 왼쪽·위로 옮겨지고 넓어진다 · 자식은 밀려 «화면 자리» 그대로(T 는 놓은 자리 · SW·K 는 끌기 전 자리).
 *   B3  ⌘Z 한 번 = 끌기 전(G 상자 · T 자리) · ⌘⇧Z = 늘어난 꼴(한 제스처 = 한 칸).
 *   B4  저장→열기 = 늘어난 상자·자식 자리 그대로(dataset 세 값이 같이 간다).
 *   B5  자식 프레임 K 를 넘겨도 같다(좌표 끌기 길 · bindFrameDropZone).
 *   BN  대조: 일반 자유 프레임은 같은 끌기에 상자가 안 변한다(핸들로만 큰다 · 무변).
 * 끌기 거리는 끌어내기 문턱(중심 60px) 안이다 — 일반 프레임도 안 빠지는 거리라야 BN 이 «안 늘어남»만 잰다.
 * 양성대조: js/block-drag.js 를 1cd189937 로 되돌리면(growGroupToFitChildren 부름 0) B1~B5 빨강 · BN 초록(같은 대본 · 커밋 본문). */
const { test, expect } = require('@playwright/test');
const { scene, st, scale, drag, enterPick, reopen, raf, blurAll } = require('./_group-figma-scene.js');

const nearSnap = (a, b) => Math.abs(a - b) < 12;   // 블럭 끌기 — 스마트 가이드 스냅 몫
const near1 = (a, b) => Math.abs(a - b) < 2;
async function dragBy(page, id, cdx, cdy) {   // 캔버스 px 만큼 진짜 마우스로
  const k = await scale(page), p = await st(page, id);
  await drag(page, p.cx, p.cy, p.cx + cdx * k, p.cy + cdy * k);
}
const box = async (page, id) => { const g = await st(page, id); return { left: g.left, top: g.top, w: g.w, h: g.h }; };

test('B1 오른쪽·아래로 넘기면 그룹 상자가 넓어진다 · 자리 무변 · 자식은 놓은 자리', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.T), '[전제] 진입 ＋ 글자 선택').toBe(true);
  const g0 = await box(page, s.G), t0 = await st(page, s.TU);
  await dragBy(page, s.T, 340, 330);
  const g1 = await box(page, s.G), t1 = await st(page, s.TU);
  expect(t1.par, '그룹 안').toBe(s.G);
  expect([nearSnap(t1.left, t0.left + 340), nearSnap(t1.top, t0.top + 330)], `T 놓은 자리 ${t1.left},${t1.top}`).toEqual([true, true]);
  expect([g1.left, g1.top], 'G 자리 그대로').toEqual([g0.left, g0.top]);
  expect([g1.w >= t1.left + t1.w, g1.h >= t1.top + t1.h, g1.w > g0.w, g1.h > g0.h], `G ${g1.w}×${g1.h} ⊇ T`).toEqual([true, true, true, true]);
  const ds = await page.evaluate((id) => { const e = document.getElementById(id); return [e.dataset.width, e.dataset.height, e.style.minHeight]; }, s.G);
  expect(ds, 'dataset·minHeight 가 같이 간다(저장·⌘Z 규약)').toEqual([String(g1.w), String(g1.h), g1.h + 'px']);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('B2 왼쪽·위로 넘기면 그룹이 옮겨지며 넓어지고 다른 자식은 화면 자리 그대로', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.T), '[전제] 진입 ＋ 글자 선택').toBe(true);
  const k = await scale(page);
  const g0 = await box(page, s.G), t0 = await st(page, s.TU), w0 = await st(page, s.SW), k0 = await st(page, s.K);
  await dragBy(page, s.T, -70, -70);
  const g1 = await box(page, s.G), t1 = await st(page, s.TU), w1 = await st(page, s.SW), k1 = await st(page, s.K);
  expect(t1.par).toBe(s.G);
  expect([t1.left, t1.top], 'T 가 새 왼쪽 위 끝').toEqual([0, 0]);
  expect([nearSnap(g1.left, g0.left - 30), nearSnap(g1.top, g0.top - 30)], `G 자리 ${g1.left},${g1.top}`).toEqual([true, true]);
  expect([g1.w >= g0.w + (g0.left - g1.left), g1.h >= g0.h + (g0.top - g1.top)], `G ${g1.w}×${g1.h}`).toEqual([true, true]);
  expect([nearSnap(t1.x, t0.x - 70 * k), nearSnap(t1.y, t0.y - 70 * k)], 'T 화면 = 놓은 자리').toEqual([true, true]);
  expect([near1(w1.x, w0.x), near1(w1.y, w0.y), near1(k1.x, k0.x), near1(k1.y, k0.y)], '도형·자식 프레임 화면 자리 그대로').toEqual([true, true, true, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('B3 ⌘Z 한 번 = 끌기 전 · ⌘⇧Z = 늘어난 꼴', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.T), '[전제] 진입 ＋ 글자 선택').toBe(true);
  const g0 = await box(page, s.G), t0 = await st(page, s.TU);
  await dragBy(page, s.T, 340, 330);
  const g1 = await box(page, s.G), t1 = await st(page, s.TU);
  expect(g1.w > g0.w, '[전제] 늘어났다').toBe(true);
  await blurAll(page);
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => [await box(page, s.G), (await st(page, s.TU)).left], '⌘Z 한 번').toEqual([g0, t0.left]);
  await page.keyboard.press('Meta+Shift+z');
  await expect.poll(async () => [await box(page, s.G), (await st(page, s.TU)).left], '⌘⇧Z').toEqual([g1, t1.left]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('B4 저장→열기 뒤에도 늘어난 상자·자식 자리 그대로', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.T), '[전제] 진입 ＋ 글자 선택').toBe(true);
  await dragBy(page, s.T, -70, -70);
  const snap = async () => ({ G: await box(page, s.G), T: await box(page, s.TU), SW: await box(page, s.SW), K: await box(page, s.K) });
  const a = await snap();
  expect(a.T.left, '[전제] 밀렸다').toBe(0);
  await reopen(page); await raf(page);
  expect(await snap()).toEqual(a);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('B5 자식 프레임을 넘겨도 그룹 상자가 넓어진다', async ({ page }) => {
  const s = await scene(page);
  expect(await enterPick(page, s.K), '[전제] 진입 ＋ 자식 프레임 선택').toBe(true);
  const g0 = await box(page, s.G);
  await dragBy(page, s.K, 120, 120);   // K 280+160 → 560 > 480 · 중심 60 문턱 안
  const g1 = await box(page, s.G), k1 = await st(page, s.K);
  expect(k1.par).toBe(s.G);
  expect([g1.w >= k1.left + k1.w, g1.h >= k1.top + k1.h, g1.w > g0.w], `G ${g1.w}×${g1.h} ⊇ K`).toEqual([true, true, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('BN 대조 — 일반 자유 프레임은 같은 끌기에 상자가 안 변한다', async ({ page }) => {
  const s = await scene(page, { group: false });
  expect(await enterPick(page, s.T), '[전제] 진입 ＋ 글자 선택').toBe(true);
  const g0 = await box(page, s.G);
  await dragBy(page, s.T, 340, 330);
  expect((await st(page, s.TU)).par, '[전제] 끌어내기 문턱 안 — 안 빠졌다').toBe(s.G);
  expect(await box(page, s.G)).toEqual(g0);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});
