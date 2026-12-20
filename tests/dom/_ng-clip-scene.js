/* _ng-clip-scene.js — ③~⑥(#278 #253 #277 #255/#326) 장면 틀 공용(intel-탑-b-ngopen · 261216 · 커밋 0 · 지디 판 받음 261216)
 *   복사·잘라내기·붙이기 = 진짜 키 0 · document 에 ClipboardEvent('copy'|'cut'|'paste') 합성 → editor.js:2336·2342·2381 처리기 → _appCopy/_appCut/_appPaste(키 길과 같은 함수 한 벌)
 *   시스템 클립보드 0: OS 쓰기 길 = window.electronAPI.clipboardWriteText 한 곳(editor.js:1559) → addInitScript 로 막고 부른 수만 셈(osWrites)
 *   ⚠ paste 처리기는 _keyPasteAt 500ms 안이면 건너뜀 — 합성 길만 쓰므로 키 0 이면 늘 탐 · _appPaste 는 setTimeout 0 뒤 → 부른 뒤 frames2 둘 */
const { expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function noOsClipboard(page) {
  await page.addInitScript(() => { window.__osWrites = 0;
    const fence = (api) => { if (!api) return api; api.clipboardWriteText = async () => { window.__osWrites++; return { ok: true }; }; return api; };
    let real = fence(window.electronAPI);
    Object.defineProperty(window, 'electronAPI', { configurable: true, get() { return real; }, set(v) { real = fence(v); } }); });
}
/* 2×2(행 높이 90) · 칸 r1c1 글 tA · r1c2 체크+글 tB · 아래 섹션 글 tSec */
async function scene(page, { cols = 2, rows = 2 } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await noOsClipboard(page);
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ cols, rows }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; };
    reset(); const id = window.addFrameGrid({ cols, rows, colGap: 16, rowGap: 16, cellPad: 12 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify(Array.from({ length: rows }, () => ({ s: '90px' }))); window.applyFrameGrid(h);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
    const put = (cell, tid, text) => { window.deselectAll(); window._activeFrame = cell; window.addTextBlock('body', { content: text }); [...cell.querySelectorAll('.text-block')].pop().id = tid; };
    put(cells[0], 'tA', '칸 A 글'); put(cells[1], 'tB', '칸 B 글'); cells[1].dataset.bgImgEmpty = '1'; cells[1].classList.add('sec-bg-empty');
    reset(); window.addTextBlock('body', { content: '아래 글' }); [...sec.querySelectorAll('.text-block')].pop().id = 'tSec';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, cells: cells.map((k) => k.id), sec: sec.id };
  }, { cols, rows });
  await settle(page);
  return { errs, ...ids };
}
const clip = async (page, kind) => { await page.evaluate((kind) => document.dispatchEvent(new ClipboardEvent(kind, { clipboardData: new DataTransfer(), bubbles: true, cancelable: true })), kind); await frames2(page); await frames2(page); };
async function pickHost(page, s, k = 0) {
  const r = await waitStableRect(page, `#${s.cells[k]}`);
  /* 실앱 꼴(지디 #272 ✅ · 칸 빈 자리 첫 클릭 = 그리드 · 둘째 = 칸) — 누를 점 임자 = 그 칸 또는 그 그리드(고르지 않은 프레임 안은 pointer-events 0 이라 바깥 상자가 잡음) · 다른 칸·손잡이·섹션 hitzone 이 먹으면 여기서 멈춤 */
  await ptOwner(page, r, [s.cells[k], s.host], '첫 클릭');
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate((h) => window._activeFrame?.id === h, s.host), '[전제] 첫 클릭 = 그리드').toBe(true);
  return r;
}
/* 점 (cx,cy) 의 elementFromPoint 가 ids 중 하나(또는 그 안)인가 — 아니면 [전제] 빨(점 임자 · 지금 잡힌 것 id/class) */
async function ptOwner(page, r, ids, what) {
  const got = await page.evaluate(({ x, y, ids }) => { const e = document.elementFromPoint(x, y); if (!e) return { ok: false, at: null };
    const ok = ids.some((i) => { const t = document.getElementById(i); return !!t && (t === e || t.contains(e)); }); return { ok, at: e.id || String(e.className).slice(0, 40) }; }, { x: r.cx, y: r.cy, ids });
  expect(got.ok, `[전제] ${what} 점 임자 = ${ids.join(' 또는 ')}(지금 ${got.at})`).toBe(true);
}
async function pickCell(page, s, k = 0) { const r = await pickHost(page, s, k); await ptOwner(page, r, [s.cells[k], s.host], '둘째 클릭');   /* 그리드 고른 뒤에도 점 임자 = 호스트(칸은 앱이 점으로 찾음 · ×1 62bc72b84 4/4) · 막을 것 = 손잡이(코너 반경 sw 등)·다른 블럭 */ await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate(() => window._activeFrame?.id || null), `[전제] 둘째 클릭 = 칸 ${k}`).toBe(s.cells[k]); }
async function tapBand(page, axis, i, opts = {}) {
  const q = `#ss-handles-overlay .fg-band[data-axis="${axis}"][data-i="${i}"]`; const r = await waitStableRect(page, q);
  expect(await page.evaluate(({ x, y, q }) => document.elementFromPoint(x, y) === document.querySelector(q), { x: r.cx, y: r.cy, q }), `[전제] 누를 점 = ${q}`).toBe(true);
  await page.mouse.click(r.cx, r.cy, opts); await frames2(page); return r;
}
const grid = (page, host) => page.evaluate((host) => { const h = document.getElementById(host); if (!h) return null; const g = window.readFrameGrid(h);
  return { cols: g.cols.length, rows: g.rows.length, text: g.cells.map((k) => `${k.r}${k.c}:${[...k.el.querySelectorAll('.text-block')].map((t) => t.textContent.trim()).join('|')}`) }; }, host);
/* 보이는 메뉴 줄(#block-context-menu 또는 role=menu) 통째 글 + 가운데 점 — 잎 글만 읽으면 단축키 줄이 빠짐(f4 둘째 판) */
const menuItems = (page) => page.evaluate(() => [...document.querySelectorAll('#block-context-menu, [role="menu"]')].filter((m) => m.getClientRects().length)
  .flatMap((m) => [...m.children].filter((e) => e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.replace(/\s+/g, ' ').trim(), x: r.left + r.width / 2, y: r.top + r.height / 2 }; })));

module.exports = { frames2, settle, scene, clip, pickHost, pickCell, tapBand, grid, menuItems };
