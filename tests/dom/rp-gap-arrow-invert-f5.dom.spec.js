/* rp-gap-arrow-invert-f5.dom.spec.js — 갭 블럭 방향키 반전 빨(현빈 새 지시 · 지디 · 탑 261216 · 갈래 A · f5 시험 손 · 고칠 손 typo · train a51ef67ad 위 · 앱 0)
 *   키 자리 = js/editor.js «갭 블록 높이 조정: 방향키(수정키 없음)» 갈래(a51e :3843~ · step 4 · ↑ = +4 · ↓ = −4 · 바닥 GAP_MIN · pushHistory 없음)
 *     ⇧↑↓ = 위 T-102 갈래가 먼저 잡아 «흐름 이웃 고르기»(t13D-01 현빈 261120 · 큰 단계 ±20 걷음) — ③ 은 그 판과 맞섬(탑 알림)
 *   ★① ↑ 한 번 = 높이 −4(지금 한 칸 값 그대로) ② ↓ = +4 ③ ⇧↑ = 줄어듦 · ⇧↓ = 늘어남(큰 칸 · 같은 방향 반전) ④ 바닥(GAP_MIN) 아래로 안 감 ⑤ ⌘Z 한 칸 = 전 높이
 *   [전제] 방향키가 갭 높이 갈래에 닿음(↑ 한 번 = |Δ| 4) — 지금 꼴(↑ = +4)이면 ★① 빨(양성대조)
 *   #270(갭 손잡이 · overlay-handles.js)과 다른 파일 · 그쪽 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, h = 60) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async (h) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addTextBlock('body', { content: 'above' });
    window.deselectAll(); window.selectSection(sec);
    const pre = new Set(sec.querySelectorAll('.gap-block')); window.addGapBlock(h);
    const g = [...sec.querySelectorAll('.gap-block')].find((e) => !pre.has(e));
    window.deselectAll(); window.selectSection(sec); window.addTextBlock('body', { content: 'below' });
    window.deselectAll(); window.applyZoom?.(100); window.clearHistory?.();
    return g?.id || null;
  }, h);
  expect(id, '[전제] 갭 블럭 생김').not.toBeNull();
  await page.locator('#' + id).scrollIntoViewIfNeeded();
  const b = await page.locator('#' + id).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(250);
  expect(await page.evaluate((i) => document.getElementById(i).classList.contains('selected'), id), '[전제] 갭 블럭 골라짐').toBe(true);
  await page.evaluate(() => document.activeElement?.blur?.());
  return { errs, id };
}
const H = (page, id) => page.evaluate((i) => document.getElementById(i).offsetHeight, id);
const key = async (page, k) => { await page.keyboard.press(k); await raf(page); };

test('갭 방향키 반전 ① ↑ = −4 ② ↓ = +4 ⑤ ⌘Z 한 칸', async ({ page }) => {
  const { errs, id } = await scene(page, 60);
  const h0 = await H(page, id);
  await key(page, 'ArrowUp');
  const h1 = await H(page, id);
  expect(Math.abs(h1 - h0), `[전제] ↑ 가 갭 높이 갈래에 닿음(${h0} → ${h1})`).toBe(4);
  expect.soft(h1 - h0, `★① ↑ 한 번 = −4(지금 ${h1 - h0 > 0 ? '+' : ''}${h1 - h0} · + 면 옛 꼴)`).toBe(-4);
  await key(page, 'ArrowDown'); await key(page, 'ArrowDown');
  const h2 = await H(page, id);
  expect.soft(h2 - h1, `★② ↓ 두 번 = +8(지금 ${h2 - h1})`).toBe(8);
  /* ⑤ ⌘Z 한 칸 — 새 판(clearHistory) 뒤 ↓ 한 번 → ⌘Z = 그 전 높이 */
  await page.evaluate(() => window.clearHistory?.());
  const hz0 = await H(page, id);
  await key(page, 'ArrowDown');
  const hz1 = await H(page, id);
  await page.keyboard.press('Meta+z'); await raf(page);
  expect.soft([hz1 !== hz0, await H(page, id)], `★⑤ ↓ 한 번 뒤 ⌘Z 한 칸 = ${hz0}`).toEqual([true, hz0]);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('갭 방향키 반전 ③ ⇧↑ = 줄어듦 · ⇧↓ = 늘어남(큰 칸)', async ({ page }) => {
  const { errs, id } = await scene(page, 100);
  const h0 = await H(page, id);
  await key(page, 'Shift+ArrowUp');
  const h1 = await H(page, id);
  const still = await page.evaluate((i) => document.getElementById(i).classList.contains('selected'), id);
  expect.soft([h1 < h0, h0 - h1 > 4, still], `★③ ⇧↑ = 큰 칸 줄어듦 · 갭 그대로 골라짐(${h0} → ${h1} · 골라짐 ${still})`).toEqual([true, true, true]);
  await page.evaluate((i) => { window.deselectAll(); window.selectBlock?.(i); }, id);
  const b = await page.locator('#' + id).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(200);
  const h2 = await H(page, id);
  await key(page, 'Shift+ArrowDown');
  const h3 = await H(page, id);
  expect.soft([h3 > h2, h3 - h2 > 4], `★③ ⇧↓ = 큰 칸 늘어남(${h2} → ${h3})`).toEqual([true, true]);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('갭 방향키 반전 ④ 바닥(GAP_MIN) 아래로 안 감', async ({ page }) => {
  const { errs, id } = await scene(page, 60);
  const min = await page.evaluate(() => window.GAP_MIN ?? 0);
  await page.evaluate(([i, m]) => { document.getElementById(i).style.height = (m + 2) + 'px'; }, [id, min]); await raf(page);
  for (let i = 0; i < 4; i++) await key(page, 'ArrowUp');
  const hU = await H(page, id);
  for (let i = 0; i < 4; i++) await key(page, 'ArrowDown');
  const hD = await H(page, id);
  /* 반전 뒤 = ↑ 넷이 바닥으로 내림(바닥 = min) · 지금 꼴 = ↓ 넷이 바닥 */
  expect.soft(Math.min(hU, hD) >= min, `★④ 바닥 ${min} 아래로 안 감(↑×4 ${hU} · ↓×4 ${hD})`).toBe(true);
  expect.soft(hU, `★④ ↑ 넷 = 바닥 ${min} 에 멈춤(반전 뒤)`).toBe(min);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
