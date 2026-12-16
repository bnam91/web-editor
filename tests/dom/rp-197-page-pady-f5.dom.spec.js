/* rp-197-page-pady-f5.dom.spec.js — #197 T1-15360-5B Page 상하패딩 비주얼·기능 빨 먼저 · 시험 손 f5 ≠ 고칠 손 typo · 앱 0 · train 9074159cd 위
 *   판정(COMP-T1-TRIAGE 50 · 탑): 살림 0.9.15 · 뜻 = 섹션들 위·아래 바깥 여백(첫 섹션 위 · 끝 섹션 아래) · 동작 CSS 붙임 · 패딩 비주얼도
 *   지금 = prop-page.js:610 --page-pady 변수만 · 읽는 CSS 0(css·js grep) → 캔버스 반영 0 · 비주얼(gdt-pad-on 띠)은 X 만(_showPadXHint)
 *   ★기능 = Page Padding Y 60 → 첫 섹션 위 · 끝 섹션 아래 여백이 60 캔버스 px 씩 늘어남 · ★비주얼 = Y 만질 때 패딩 띠(body.gdt-pad-on) 섬
 *   [양성대조] Padding X = 섹션 안 좌우 여백 바뀜 · 띠 섬 · [지킴] Y 0 으로 되돌리면 처음 자리 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* 캔버스 px(배율 나눔) — 첫 섹션 위 여백 · 끝 섹션 아래 여백 · 첫 섹션 안 좌 패딩 */
const gaps = (page) => page.evaluate(() => {
  const c = document.getElementById('canvas'), secs = [...c.querySelectorAll(':scope > .section-block, .section-block')].filter((s) => s.closest('#canvas') === c && s.getClientRects().length);
  const sc = parseFloat((document.getElementById('canvas-scaler')?.style.transform || '').match(/scale\(([^)]+)\)/)?.[1] || '1');
  const cr = c.getBoundingClientRect(), f = secs[0].getBoundingClientRect(), l = secs[secs.length - 1].getBoundingClientRect();
  const inner = secs[0].querySelector('.section-inner');
  return { n: secs.length, top: Math.round((f.top - cr.top) / sc), bottom: Math.round((cr.bottom - l.bottom) / sc), padL: Math.round(parseFloat(getComputedStyle(inner).paddingLeft)) };
});
async function openPage(page) { await page.evaluate(() => { window.deselectAll(); window.showPageProperties(); }); await raf(page); }
async function typeNum(page, id, v) {
  const f = page.locator(`#${id}`); await f.scrollIntoViewIfNeeded(); await f.click(); await page.keyboard.press('Meta+a'); await page.keyboard.type(String(v));
  await page.evaluate(() => { window.__padOn = false; window.__padObs = new MutationObserver(() => { if (document.body.classList.contains('gdt-pad-on')) window.__padOn = true; }); window.__padObs.observe(document.body, { attributes: true, attributeFilter: ['class'] }); });
  await page.keyboard.press('Enter'); await raf(page);
  return page.evaluate(() => { window.__padObs.disconnect(); return window.__padOn || document.body.classList.contains('gdt-pad-on'); });
}

test('#197 Page Padding Y = 첫 섹션 위·끝 섹션 아래 바깥 여백(기능) · 만질 때 패딩 띠(비주얼) · [양성대조] X · [지킴] 0 되돌림', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.addSection(); window.addSection(); });
  await openPage(page);
  expect(await page.evaluate(() => !!document.getElementById('page-pady-number') && !!document.getElementById('page-padx-number')), '[전제] Page 패널 Padding X·Y 칸').toBe(true);
  expect(await page.evaluate(() => window.readPadHintOn?.() !== false), '[전제] 패딩 비주얼 켬(기본)').toBe(true);
  const g0 = await gaps(page);
  expect(g0.n, '[전제] 섹션 둘 이상').toBeGreaterThanOrEqual(2);
  /* [양성대조] X */
  const vx = await typeNum(page, 'page-padx-number', 40);
  const gx = await gaps(page);
  console.log('X', JSON.stringify({ g0, gx, vx }));
  expect(gx.padL, '[양성대조] Padding X 40 = 섹션 안 좌 패딩 40').toBe(40);
  expect(vx, '[양성대조] Padding X 만질 때 패딩 띠(gdt-pad-on) 섬').toBe(true);
  /* Y */
  await openPage(page);
  const y0 = await gaps(page);
  const vy = await typeNum(page, 'page-pady-number', 60);
  const y1 = await gaps(page);
  console.log('Y', JSON.stringify({ y0, y1, vy }));
  expect.soft(y1.top - y0.top, `★기능 Page Padding Y 60 = 첫 섹션 위 바깥 여백 +60(지금 ${y0.top}→${y1.top})`).toBe(60);
  expect.soft(y1.bottom - y0.bottom, `★기능 Page Padding Y 60 = 끝 섹션 아래 바깥 여백 +60(지금 ${y0.bottom}→${y1.bottom})`).toBe(60);
  expect.soft(vy, '★비주얼 Page Padding Y 만질 때 패딩 띠(gdt-pad-on) 섬(X 와 같은 꼴)').toBe(true);
  /* [지킴] 0 되돌림 = 처음 자리 */
  await openPage(page);
  await typeNum(page, 'page-pady-number', 0);
  const y2 = await gaps(page);
  expect.soft([y2.top, y2.bottom], '[지킴] Padding Y 0 = 처음 위·아래 여백').toEqual([y0.top, y0.bottom]);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
