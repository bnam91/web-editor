/* newgrid-5-6-5-7-f4.dom.spec.js — 현빈 15366 T1 5-6 · 5-7 빨 먼저(s0fill 실측 261214 · 지디 차례) · f4 · 앱 0 · 바탕 train 46a5787e9
 *   5-6 새 그리드 «열 비율» 줄 잘림 0: 줄 안 칸(라벨·#ss-grid-ratio·#ss-grid-ratio-reset) 다 줄 rect 안 · 비율 칸 값 다 보임(scrollWidth ≤ clientWidth)
 *        지금 = #ss-grid-ratio-reset 폭 183(.prop-action-btn width 100%) → 칸 18px · 오른쪽 86px 잘림(s0fill)
 *   5-7 블럭 배경 틀 = 호스트 rect + 좌우 30(폭 = 호스트 + 60 · 왼 = 호스트 왼 − 30) · 폭 400 호스트 = 460(지금 856 = 꽉) · 대조 = 꽉 찬 호스트(796 → 856 · 초)
 *   5-7 패딩 제외(지디 (가) 261214) = 틀 = 호스트 rect · 좌우 패딩 0 · 칸 폭 그대로(켜기 앞뒤 같음)
 *   5-6 덧(지디 판) = #ss-grid-ratio-reset = 끝 슬롯 prop-icon-btn(data-part=end-slot · 아이콘 · 글 0) · title·aria «Even column widths»(시안 ES26) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function openNg(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page);
  await page.evaluate(async () => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.applyZoom?.(100); window.deselectAll?.(); await window.addSection();   // 배율 100%(rect = 문서 px · s0fill 실측 장면)
    window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); window._activeFrame = null;
    window.__gHost = document.getElementById(window.addFrameGrid({ cols: 2, rows: 2 })); });
  await page.waitForFunction(() => !!window.__gHost, null, { timeout: 15000 });
  expect(await page.evaluate(() => window.currentZoom), '[전제] 배율 100%').toBe(100);
  await page.evaluate(() => { const h = window.__gHost; h.scrollIntoView({ block: 'center' }); const b = h.getBoundingClientRect(), t = document.elementFromPoint(b.left + 3, b.top + 3) || h;
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + 3, clientY: b.top + 3 };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((k) => t.dispatchEvent(new (k.startsWith('pointer') ? PointerEvent : MouseEvent)(k, o))); });
  await expect.poll(() => page.evaluate(() => window.__gHost.classList.contains('selected')), { message: '[전제] 새 그리드 호스트 고름', timeout: 6000 }).toBe(true);
}
const ratioRow = (page) => page.evaluate(() => { const i = document.getElementById('ss-grid-ratio'); if (!i || !i.getClientRects().length) return null;
  const row = i.closest('.prop-row'), R = row.getBoundingClientRect();
  const out = [...row.children].filter((c) => c.getClientRects().length).map((c) => { const r = c.getBoundingClientRect(); return { id: c.id || c.className, out: r.left < R.left - 0.5 || r.right > R.right + 0.5 }; }).filter((x) => x.out).map((x) => x.id);
  const b = row.querySelector('#ss-grid-ratio-reset');
  return { out, rowClip: row.scrollWidth > row.clientWidth + 0.5, val: i.value, iw: i.clientWidth, isw: i.scrollWidth, resetInRow: !!b,
    slot: b ? { endSlot: b.matches('.prop-icon-btn[data-part="end-slot"]'), svg: !!b.querySelector('svg'), text: b.textContent.trim(), title: b.getAttribute('title'), aria: b.getAttribute('aria-label') } : null }; });

test('5-6 새 그리드 열 비율 줄 — 칸 다 줄 안 · 비율 칸 값 다 보임', async ({ page }) => {
  await openNg(page);
  let r = await ratioRow(page);
  if (!r) { await rpTab(page, 'component'); await raf(page); r = await ratioRow(page); }
  expect(r, '[전제] #ss-grid-ratio 보임').toBeTruthy();
  expect(r.resetInRow, '[전제] #ss-grid-ratio-reset 같은 줄').toBe(true);
  expect.soft({ out: r.out, rowClip: r.rowClip }, '★5-6 줄 밖 칸 0 · 줄 잘림 0').toEqual({ out: [], rowClip: false });
  expect.soft(r.slot, '★5-6 균등 = 끝 슬롯 아이콘(prop-icon-btn · data-part=end-slot · svg · 글 0) · title·aria «Even column widths»').toEqual({ endSlot: true, svg: true, text: '', title: 'Even column widths', aria: 'Even column widths' });
  expect.soft(r.isw <= r.iw + 0.5, `★5-6 비율 칸 값 «${r.val}» 다 보임(scrollWidth ${r.isw} ≤ clientWidth ${r.iw})`).toBe(true);
});

const bbgGeo = (page) => page.evaluate(() => { const h = window.__gHost, w = h.parentElement; const H = h.getBoundingClientRect(), W = w.getBoundingClientRect();
  const k = W.width / (w.offsetWidth || W.width);   // 화면 배율(캔버스 맞춤 scale) → 문서 px 로 되돌림
  return { wrap: !!(w && w.dataset.gridBbg === '1'), hw: Math.round(H.width / k), ww: Math.round(W.width / k), dl: Math.round((H.left - W.left) / k), dr: Math.round((W.right - H.right) / k) }; });
async function bbgOn(page) {
  await page.evaluate(() => window.__admin?._forceState?.({ ok: true, isAdmin: true }));
  const ok = await page.evaluate(() => { const b = document.getElementById('ss-grid-bbg-toggle'); if (b && !b.disabled) { b.click(); return 'btn'; } return window.frameGridBlockBg?.(window.__gHost) ? 'fn' : null; });
  expect(ok, '[전제] 블럭 배경 켬').toBeTruthy();
  await expect.poll(() => page.evaluate(() => window.__gHost.parentElement?.dataset.gridBbg === '1'), { message: '[전제] 감싼 틀 생김', timeout: 5000 }).toBe(true);
  await raf(page);
}
test('5-7 대조 — 꽉 찬 호스트 블럭 배경 틀 = 호스트 + 좌우 30', async ({ page }) => {
  await openNg(page); await bbgOn(page);
  const g = await bbgGeo(page);
  expect({ ww: g.ww - g.hw, dl: g.dl, dr: g.dr }, `꽉 찬 호스트 ${g.hw} → 틀 ${g.ww}`).toEqual({ ww: 60, dl: 30, dr: 30 });
});
test('5-7 폭 400 호스트 — 블럭 배경 틀 = 460(호스트 + 좌우 30)', async ({ page }) => {
  await openNg(page);
  await page.evaluate(() => { const e = document.getElementById('ss-width-num'); e.value = '400'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect.poll(() => page.evaluate(() => window.__gHost.offsetWidth), { message: '[전제] 호스트 폭 400(문서 px)', timeout: 5000 }).toBe(400);
  await bbgOn(page);
  const g = await bbgGeo(page);
  expect.soft({ ww: g.ww, dl: g.dl, dr: g.dr }, `★5-7 폭 400 → 틀 460 · 좌우 30(지금 틀 ${g.ww} · 왼 ${g.dl} · 오 ${g.dr})`).toEqual({ ww: 460, dl: 30, dr: 30 });
});

test('5-7 패딩 제외 호스트 — 블럭 배경 틀 = 호스트 rect · 좌우 0 · 칸 폭 그대로', async ({ page }) => {
  await openNg(page);
  const st = await page.evaluate(() => { const c = document.getElementById('ss-fullbleed-toggle'); if (!c) return 'none'; if (c.getAttribute('aria-disabled') === 'true') return 'blocked'; if (!c.checked) c.click(); return 'on'; });
  expect(st, '[전제] 패딩 제외 켬(#ss-fullbleed-toggle)').toBe('on');
  await expect.poll(() => page.evaluate(() => window.__gHost.dataset.fullBleed), { message: '[전제] 호스트 fullBleed', timeout: 5000 }).toBe('true');
  await raf(page);
  const cells = () => page.evaluate(() => [...window.__gHost.children].filter((k) => window.isFrameGridCell?.(k)).map((k) => k.offsetWidth));
  const c0 = await cells();
  expect(c0.length, '[전제] 칸 있음').toBeGreaterThan(0);
  await bbgOn(page);
  const g = await bbgGeo(page), c1 = await cells();
  expect.soft({ ww: g.ww, dl: g.dl, dr: g.dr }, `★5-7 패딩 제외 → 틀 = 호스트 ${g.hw} · 좌우 0(지금 틀 ${g.ww} · 왼 ${g.dl} · 오 ${g.dr})`).toEqual({ ww: g.hw, dl: 0, dr: 0 });
  expect.soft(c1, '★5-7 패딩 제외 켜기 앞뒤 칸 폭 같음').toEqual(c0);
});
