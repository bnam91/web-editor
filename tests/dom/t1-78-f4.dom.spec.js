/* t1-78-f4.dom.spec.js — 현빈 15366 T1 7-8 만(지디 OK · 탑 261215) · t1-15366-pos-f4(f14f038b7)에서 «7-8 표 — 본문 합친 칸 하나 + ⌘M = 풀림» 만 자름 · «지우기» 단언 0 · f4 · 앱 0 · 시험 본문 손 0
 *   7-8 표 — 본문 합친 칸 하나 고르고 ⌘M = 풀림(패널 «지우기» 뺌 단언 = 멈춘 단추 뺌 가지로 옮김)
 * 실행: npx playwright test -c tests/dom/playwright.dom.config.js t1-78-f4 --workers=1 --retries=0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { openBlock } = require('./_golden0915.js');
/* 기다렸다가(늦게 바뀌는 쪽) soft 로 잰다 — expect.soft.poll 없음 · 고정 대기 0 */
const settle = async (fn, want, timeout = 3000) => { await expect.poll(fn, { timeout }).toEqual(want).catch(() => {}); return fn(); };
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* ── 7-8 표 ⌘M 본문 한 칸 풀기 ── */
test('7-8 표 — 본문 합친 칸 하나 + ⌘M = 풀림', async ({ page }) => {
  await openBlock(page, 'addTableBlock()', 'table-block');
  await page.evaluate(() => { const b = window.__gT; window.tblSelectRect(b, 0, 0, 0, 1); window.mergeSelectedCells(); });
  const merged = () => page.evaluate(() => [...window.__gT.querySelectorAll('.tb-table > tbody td')].filter((td) => td.colSpan > 1 || td.rowSpan > 1).length);
  await expect.poll(merged, { message: '[전제] 본문 0행 0~1열 합침', timeout: 3000 }).toBe(1);
  await page.evaluate(() => { const b = window.__gT; window.tblSelectRect(b, 0, 0, 0, 0); document.activeElement?.blur?.(); });
  expect(await page.evaluate(() => window.__gT.querySelectorAll('.tb-table > tbody td.cell-selected').length), '[전제] 합친 칸 하나만 고름').toBe(1);
  await page.keyboard.press('ControlOrMeta+m');
  expect.soft(await settle(merged, 0), '★⌘M 본문 합친 칸 하나 = 풀림(현빈 15366 · 7-8)').toBe(0);
  /* ★옮김(지디 OK · 탑 261213 · 15402 시안 먼저) — 패널 «지우기» 뺌 단언 = 멈춘 단추 뺌 가지(tp/0915-t1-clear-pair-f4) t1-15366-7-8-clear-f4.dom.spec.js 로(글 그대로 · 지움 0) */
});

