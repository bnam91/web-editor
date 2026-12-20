/* t1b-ng-f4.dom.spec.js — 현빈 15366 T1 들이기 쪼갬(지디 판 · 탑 261215) · t1-15366-pos-f4(f14f038b7)에서 새 그리드 몫 5-4 · 5-4ⓐⓑⓒ 만 · f4 · 앱 0 · 시험 본문 손 0
 *   5-4 새 그리드 열·행 간격 — 0 둘레(±1) = 0 에 붙음 · 10 = 그대로(양성대조)
 * 실행: npx playwright test -c tests/dom/playwright.dom.config.js t1b-ng-f4 --workers=1 --retries=0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { openBlock } = require('./_golden0915.js');
/* 기다렸다가(늦게 바뀌는 쪽) soft 로 잰다 — expect.soft.poll 없음 · 고정 대기 0 */
const settle = async (fn, want, timeout = 3000) => { await expect.poll(fn, { timeout }).toEqual(want).catch(() => {}); return fn(); };
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* ── 5-4 새 그리드 간격 0 붙음 ── */
async function openNg(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  await bootApp(page);
  await page.evaluate(async () => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.deselectAll?.(); await window.addSection();
    window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); window._activeFrame = null;
    window.__gHost = document.getElementById(window.addFrameGrid({ cols: 2, rows: 2 })); });
  await page.waitForFunction(() => !!window.__gHost, null, { timeout: 15000 });
  await page.evaluate(() => { const h = window.__gHost; h.scrollIntoView({ block: 'center' }); const b = h.getBoundingClientRect(), t = document.elementFromPoint(b.left + 3, b.top + 3) || h;
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + 3, clientY: b.top + 3 };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((k) => t.dispatchEvent(new (k.startsWith('pointer') ? PointerEvent : MouseEvent)(k, o))); });
  await expect.poll(() => page.evaluate(() => window.__gHost.classList.contains('selected')), { message: '[전제] 새 그리드 호스트 고름', timeout: 6000 }).toBe(true);
}
const putGap = (page, id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
const gapNow = (page, prop) => page.evaluate((p) => parseFloat(getComputedStyle(window.__gHost)[p]), prop);
for (const [id, prop] of [['ss-grid-colgap', 'columnGap'], ['ss-grid-rowgap', 'rowGap']]) {
  test(`5-4 새 그리드 #${id} — 0 둘레(±1) = 0 붙음 · 10 그대로`, async ({ page }) => {
    await openNg(page);
    expect(await page.evaluate((id) => !!document.getElementById(id), id), `[전제] #${id} 있음`).toBe(true);
    await putGap(page, id, 10);
    await expect.poll(() => gapNow(page, prop), { message: '양성대조: 10 = 10', timeout: 3000 }).toBe(10);
    for (const v of [1, -1]) {
      await putGap(page, id, v); await raf(page);
      expect.soft(await gapNow(page, prop), `★${v} → 0 붙음(현빈 15366 · 5-4)`).toBe(0);
    }
  });
}

/* ★5-4 덧 셋(탑·지디 확정 261213 · 네갭 580066fac 짚음) — 0 붙음이 «치는 중»을 먹지 않는다 · 붙음 = 다 친 뒤(blur) · 슬라이더 끌기도 붙음 */
for (const [id, prop] of [['ss-grid-colgap', 'columnGap'], ['ss-grid-rowgap', 'rowGap']]) {
  const typeIn = async (page, txt) => { const e = page.locator('#' + id); await e.click(); await e.press('ControlOrMeta+a'); await page.keyboard.type(txt); };
  test(`5-4ⓐ #${id} — 숫자칸에 «15» = 치는 중 칸 15 · 그림 그대로 / blur 뒤 그림 15`, async ({ page }) => {
    await openNg(page);
    const g0 = await gapNow(page, prop);
    expect(g0, '[전제] 치기 전 그림 간격 ≠ 15').not.toBe(15);
    await typeIn(page, '15'); await raf(page);
    /* ★기대 바뀜(지디 판 261213 · pos 실측 beb453b9f) — 앱 공용 숫자 칸 = prop-number-commit-guard.js:253~258 가 타자 input 을 막고 blur/Enter 때 커밋(W/H 와 같은 문 · 앱 손 0) → 치는 중 = 칸 15 · 그림 그대로(치기 전 값) */
    expect.soft({ box: await page.locator('#' + id).inputValue(), gap: await gapNow(page, prop) }, '★치는 중 «15» = 칸 15 · 그림 그대로(공용 커밋 문 · 5-4ⓐ)').toEqual({ box: '15', gap: g0 });
    await page.keyboard.press('Tab'); await raf(page);
    expect.soft({ box: await page.locator('#' + id).inputValue(), gap: await gapNow(page, prop) }, '★다 친 뒤(blur) «15» = 칸·그림 15(5-4ⓐ)').toEqual({ box: '15', gap: 15 });
  });
  test(`5-4ⓑ #${id} — «1» 만 치고 blur = 0 붙음`, async ({ page }) => {
    await openNg(page);
    await typeIn(page, '1'); await page.locator('#' + id).blur(); await raf(page);
    expect.soft(await settle(() => gapNow(page, prop), 0), '★«1» + blur = 0(현빈 15366 · 5-4ⓑ)').toBe(0);
  });
  test(`5-4ⓒ #${id}-slider — 끌어 ±1 자리 = 0 붙음`, async ({ page }) => {
    await openNg(page);
    const sl = page.locator('#' + id + '-slider');
    expect(await sl.count(), '[전제] 슬라이더 있음').toBe(1);
    for (const v of [1, -1]) {
      const p = await sl.evaluate((e, v) => { const r = e.getBoundingClientRect(), lo = +e.min, hi = +e.max; return { x: r.left + ((v - lo) / (hi - lo)) * r.width, y: r.top + r.height / 2, x0: r.left + ((10 - lo) / (hi - lo)) * r.width }; }, v);
      await page.mouse.move(p.x0, p.y); await page.mouse.down(); await page.mouse.move(p.x, p.y, { steps: 4 }); await page.mouse.up(); await raf(page);
      expect.soft(await gapNow(page, prop), `★슬라이더 ${v} 자리 = 0(현빈 15366 · 5-4ⓒ)`).toBe(0);
    }
  });
}

