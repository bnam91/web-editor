/* ng-110-cell-clip-toggle-red.dom.spec.js — #110 새 그리드 칸 패널 Clip content 체크 꺼냄 · 빨 먼저(intel-탑-b-245 · 탑-b 261219 · 현빈 확정 0.9.15 · 바탕 ng 518b258e2 · 앱 0)
 *   잣대: 칸 패널에 옛 프레임 패널 꼴 Clip content(#ss-clip-toggle · prop-frame.js layoutPadExcludeClipHTML · 키 data-clip-content · 새 키 0)
 *   칸 기본 = «안 자름 + 줄임»(css max-width:100%) 그대로 · 켜면 그 칸만 자름
 *   장면(ngopen 6df0791a0 장면 빌림) = 2열×1행 새 그리드(행 120 · 칸 패딩 8) · 칸 0 에 에셋 600×60 · 칸 고름 = 진짜 클릭
 *   R1 칸 고름 → Clip content 보임 · 막힘 아님 · 꺼짐
 *   R2 켬 → data-clip-content 'true' · computed overflow ≠ visible · ⌘Z 한 번 = 끔(속성 'true' 아님 · overflow visible)
 *   R2b 켬 → 끔 = 'false' · overflow visible(축 끔 쪽 · frame-clip-axis-roster R2)
 *   R3 켬 → 저장·다시 열기(getSerializedCanvas → restoreSnapshot) = 'true' · overflow ≠ visible · 다시 고름 체크 켬
 *   K1 [지킴] 새 칸 기본 = 속성 없음 · overflow visible · 에셋 줄임(칸 폭 안)
 *   K2 [대조] 일반 프레임 Clip content 단추 옛 그대로(누름 = 뒤집힘 · ⌘Z 한 번 = 앞 값)
 *   진짜 마우스·키 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');

const CLIP = 'label.ui-check:has(#ss-clip-toggle)';
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, { grid = true } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (grid) => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.confirm = () => true; window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    let box, host = null;
    if (grid) {
      host = document.getElementById(window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }));
      host.dataset.gridRows = JSON.stringify([{ s: '120px' }]); window.applyFrameGrid(host);
      box = [...host.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc)[0];
    } else {
      const b = new Set(c.querySelectorAll('.frame-block')); await window.addFrameBlock(); box = [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e));
    }
    box.id = box.id || 'clipBox';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = box; window.addAssetBlock?.({});
    const ab = [...box.querySelectorAll('.asset-block')].pop(); ab.id = 'aWide'; ab.style.width = '600px'; ab.style.height = '60px';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel?.(); window.clearHistory?.(); window.pushHistory?.();
    box.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { box: box.id, host: host?.id ?? null };
  }, grid);
  await settle(page);
  return { errs, ...ids };
}
/* 진짜 클릭으로 그 틀 고름(그리드 → 칸 · 에셋 아래 빈 자리) ≤3 */
async function pickBox(page, s) {
  const on = () => page.evaluate((id) => { const b = document.getElementById(id); return window._activeFrame === b && b.classList.contains('selected'); }, s.box);
  for (let i = 0; i < 3 && !(await on()); i++) {
    const p = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width * 0.6, y: r.bottom - 10 }; }, s.box);
    await page.mouse.click(p.x, p.y); await frames2(page);
  }
  expect(await on(), '[전제] 진짜 클릭 = 그 틀(칸) 고름').toBe(true);
  await settle(page);
}
const clipVal = (page, s) => page.evaluate((id) => document.getElementById(id).dataset.clipContent ?? null, s.box);
const checked = (page) => page.evaluate(() => !!document.querySelector('#panel-right #ss-clip-toggle')?.checked);
async function clickClip(page) {
  const l = page.locator(`#panel-right ${CLIP}`).first();
  expect(await l.count(), '[전제] 패널 Clip content 있음').toBeGreaterThan(0);
  await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page); await settle(page);
}
const look = (page, s) => page.evaluate((id) => {
  const b = document.getElementById(id), a = document.getElementById('aWide'), r = b.getBoundingClientRect();
  const at = document.elementFromPoint(r.right + 4, a.getBoundingClientRect().top + 30);
  return { clip: b.dataset.clipContent ?? null, aw: a.offsetWidth, seenOutside: !!(at && (at === a || a.contains(at))) };
}, s.box);
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page); await settle(page); };
const ov = (page, s) => page.evaluate((id) => { const b = document.getElementById(id), a = b.querySelector('#aWide');
  return { clip: b.dataset.clipContent ?? null, ov: getComputedStyle(b).overflow, aw: a?.offsetWidth ?? null, cw: b.clientWidth }; }, s.box);
const shownClip = (page) => page.evaluate((sel) => { const l = document.querySelector(`#panel-right ${sel}`); if (!l) return { has: false }; const rr = l.getBoundingClientRect(), cs = getComputedStyle(l);
  return { has: true, shown: rr.width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && !l.closest('[hidden]'), blocked: l.getAttribute('aria-disabled') === 'true' || !!document.querySelector('#ss-clip-toggle')?.disabled, checked: !!document.querySelector('#ss-clip-toggle')?.checked }; }, CLIP);

test('R1 칸 고름 → 패널 Clip content 보임 · 막힘 아님 · 꺼짐', async ({ page }) => {
  const s = await scene(page);
  await pickBox(page, s);
  expect(await shownClip(page), 'R1 칸 패널 Clip content').toEqual({ has: true, shown: true, blocked: false, checked: false });
  expect(s.errs).toEqual([]);
});
test('R2 켬 → 칸 자름(data-clip-content true · overflow ≠ visible) · ⌘Z 한 번 = 끔', async ({ page }) => {
  const s = await scene(page);
  await pickBox(page, s);
  await clickClip(page);
  const on = await ov(page, s);
  expect({ checked: await checked(page), clip: on.clip, cut: on.ov !== 'visible' }, `R2 켬 (${JSON.stringify(on)})`).toEqual({ checked: true, clip: 'true', cut: true });
  await undo(page);
  const off = await ov(page, s);
  expect({ notTrue: off.clip !== 'true', ov: off.ov }, `R2 ⌘Z (${JSON.stringify(off)})`).toEqual({ notTrue: true, ov: 'visible' });
  expect(s.errs).toEqual([]);
});
test('R2b [지킴] 켬 → 끔 = data-clip-content false · overflow visible', async ({ page }) => {
  const s = await scene(page);
  await pickBox(page, s);
  if (!(await checked(page))) await clickClip(page);   // 기본 켬/끔 어느 쪽이든 «켬 → 끔» 길만 잼(기본은 R1 몫)
  expect(await checked(page), '[전제] 켬').toBe(true);
  await clickClip(page);
  expect(await clipVal(page, s), 'R2b 끔 값').toBe('false');
  expect((await ov(page, s)).ov, 'R2b 끔 overflow').toBe('visible');
  expect(s.errs).toEqual([]);
});
test('R3 켬 → 저장·다시 열기 = 켬 그대로', async ({ page }) => {
  const s = await scene(page);
  await pickBox(page, s);
  await clickClip(page);
  expect(await clipVal(page, s), '[전제] 켬').toBe('true');
  await page.evaluate(() => { const ser = window.getSerializedCanvas(); window.deselectAll(); window.restoreSnapshot({ canvas: ser, settings: {}, selection: null }); });
  await settle(page);
  const r = await ov(page, s);
  expect({ clip: r.clip, cut: r.ov !== 'visible' }, `R3 다시 열기 (${JSON.stringify(r)})`).toEqual({ clip: 'true', cut: true });
  await pickBox(page, s);
  expect(await checked(page), 'R3 다시 고름 체크 켬').toBe(true);
  expect(s.errs).toEqual([]);
});
test('K1 [지킴] 새 칸 기본 = 안 자름 + 줄임(옛 그대로)', async ({ page }) => {
  const s = await scene(page);
  const r = await ov(page, s);
  expect({ clip: r.clip, ov: r.ov, shrunk: r.aw <= r.cw }, `K1 (${JSON.stringify(r)})`).toEqual({ clip: null, ov: 'visible', shrunk: true });
  expect(s.errs).toEqual([]);
});
test('K2 [대조] 일반 프레임 Clip content = 누름 값 뒤집힘 · ⌘Z 한 번 = 앞 값', async ({ page }) => {
  const s = await scene(page, { grid: false });
  await pickBox(page, s);
  const c0 = await checked(page), v0 = await clipVal(page, s);
  await clickClip(page);
  expect({ checked: await checked(page), v: await clipVal(page, s) }, 'K2 뒤집힘').toEqual({ checked: !c0, v: c0 ? 'false' : 'true' });
  await undo(page);
  expect(await clipVal(page, s), 'K2 ⌘Z 한 번').toBe(v0);
  expect(s.errs).toEqual([]);
});
