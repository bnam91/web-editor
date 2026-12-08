/* frame-grid-9470-parity36-width.dom.spec.js — PARITY 36 빨강(대성 261209 · 고침 diff = 네갭 짜 둠) · 시험 = 샤샤
 *   새 그리드 호스트 고름 → Layout 폭 칸(#ss-width-num) 값 넣었다가 «비우고» change = 호스트 width 100%(data-width 없음 · 처음 넣은 호스트와 같은 꼴)
 *   근거 = 옛 그리드 grid-block.js:766 _gridValidateWidth «빈 값 = 없는 것(렌더 100%)» · 지금(2e1100e96) = 빈 칸이 옛 값 되돌림(빨강 기대)
 *   W1 폭 500 진짜 입력 → 비우고 Enter = style.width 와 data-width 가 처음 넣은 호스트와 같음(100% · 키 없음) · 진짜 ⌘Z 한 번 = 비우기 전(500)
 *   W2 패딩 제외(#ss-fullbleed-toggle) 켠 호스트 → 폭 칸 비우고 Enter = 전폭 그대로(data-full-bleed · 그려진 폭 비우기 전과 같음 ±1)
 *   관리자 켬 = __admin._forceState(C7c block-opacity:88 꼴 · 13579 ④ 문 뒤에도 addFrameGrid 차림이 돌게 · _ng-admin.js 없는 바탕이라 손으로 한 줄)
 * ⛔고정 대기 0 · 인텔 = 문법만(판은 대성/자물쇠) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true });
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const mk = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; return window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); };
    const host = mk(), fresh = mk();   // fresh = 처음 넣은 꼴 견줌용(손 안 댐)
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(host).scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host, fresh };
  });
  await settle(page);
  return { errs, ...ids };
}
const look = (page, id) => page.evaluate((id) => { const h = document.getElementById(id); return { w: h.style.width, dw: h.dataset.width ?? null, fb: h.dataset.fullBleed ?? null, px: Math.round(h.getBoundingClientRect().width / (h.getBoundingClientRect().width / h.offsetWidth || 1)) }; }, id);
async function pickHost(page, host) {   // 9470 ① 첫 클릭 = 그리드(빈 칸 가운데)
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && x.dataset.gc === '1').getBoundingClientRect(); return { x: c.left + c.width / 2, y: c.top + c.height / 2 }; }, host);
  await page.mouse.click(k.x, k.y); await frames2(page);
  expect(await page.evaluate((h) => window._activeFrame?.id === h && document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 = 호스트 고름').toBe(true);
}
async function typeW(page, v) {   // v = '' 이면 비우기
  const loc = page.locator('#ss-width-num'); await expect(loc, '[전제] Layout 폭 칸').toHaveCount(1); await loc.scrollIntoViewIfNeeded();
  const r = await waitStableRect(page, '#ss-width-num'); await page.mouse.click(r.cx, r.cy, { clickCount: 3 });
  await page.keyboard.press('Meta+a'); if (v === '') await page.keyboard.press('Backspace'); else await page.keyboard.type(String(v));
  await page.keyboard.press('Enter'); await frames2(page);
}

test('W1 폭 500 → 비우고 Enter = 처음 넣은 호스트와 같은 꼴(100% · data-width 없음) · 진짜 ⌘Z 한 번 = 500', async ({ page }) => {
  const s = await scene(page);
  const f = await look(page, s.fresh);
  await pickHost(page, s.host);
  await typeW(page, 500);
  const w500 = await look(page, s.host);
  expect({ dw: w500.dw, px: w500.px }, '[전제] 폭 500 들어감').toEqual({ dw: '500', px: 500 });
  await typeW(page, '');
  const e = await look(page, s.host);
  expect({ w: e.w, dw: e.dw }, `W1 비운 폭 = 처음 넣은 호스트 꼴(${JSON.stringify(f)})`).toEqual({ w: f.w, dw: f.dw });
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  const u = await look(page, s.host);
  expect({ dw: u.dw, px: u.px }, 'W1 진짜 ⌘Z 한 번 = 비우기 전(500)').toEqual({ dw: '500', px: 500 });
  expect(s.errs).toEqual([]);
});
test('W2 패딩 제외 켠 호스트 → 폭 칸 비우고 Enter = 전폭 그대로', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s.host);
  const fb = page.locator('#ss-fullbleed-toggle'); await expect(fb, '[전제] 패딩 제외 체크').toHaveCount(1);
  if (!(await fb.isChecked())) { await fb.scrollIntoViewIfNeeded(); await fb.click(); await frames2(page); }
  const b0 = await look(page, s.host);
  expect(b0.fb, '[전제] 패딩 제외 켬').toBe('true');
  await typeW(page, '');
  const b1 = await look(page, s.host);
  expect({ fb: b1.fb, same: Math.abs(b1.px - b0.px) <= 1 }, `W2 비워도 전폭 그대로(전 ${b0.px} · 뒤 ${b1.px})`).toEqual({ fb: 'true', same: true });
  expect(s.errs).toEqual([]);
});
