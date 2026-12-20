/* ng-254-325-281-dims-pin-red-b.dom.spec.js — #254 T2-15510-26 + #325 T2-15510-26b + #281 T5-15628-07 한 묶음(새 그리드 몫) 빨 먼저 · imac-탑-b-빨 · 앱 0
 *   현빈 원문: 에셋을 새 그리드로 끌어 넣으면 높이 바뀜 → Dimensions 엔드슬롯에 쇠사슬 말고 섹션 Dimensions 처럼 ★핀고정(새 그리드 한정) / 칸·프레임 Dimensions 옆 📌 높이 고정
 *   지디 판(261216 · 탑-b 전달 (가)): 섹션 Dimensions 끝 📌 꼴·뜻 그대로 옮김 · 새 그리드 «호스트만» 사슬(#ss-ratio) 자리 = 📌 하나 · 다른 블럭 사슬 그대로
 *     켬 = 섹션 📌 켤 때와 같은 결과(높이 그대로) · 넣은 것 = 비율 지켜 맞춤 · 단언 = 섹션에서 먼저 잰 결과와 짝
 *   R1 ★새 그리드 호스트 Dimensions 끝 = 📌(사슬 아님) · R2 ★📌 진짜 클릭 = 눌림(aria-pressed true · 섹션 📌 와 같음) → 에셋 캔버스 진짜 끌기로 칸 A1 에 넣음 = 호스트 높이 그대로(섹션 📌 켜고 에셋 넣은 결과와 같음) · 넣은 에셋 비율 그대로 · 칸 안
 *   [기준] S0 섹션 📌(#sec-pin-btn) 진짜 클릭 → 에셋 넣음 = 눌림 · 높이 그대로(초 · 짝의 기준값)
 *   R3 ★새 그리드 칸 Dimensions 끝 = 산 📌 → 진짜 클릭 → 에셋 끌어 그 칸 = 눌림 · 칸 높이 그대로(섹션 S0 짝) · 비율 그대로 · 칸 안(#281 새 그리드 몫 · 지디 판)
 *   R4 ★(지디 판 덧) 호스트 📌 + 칸 📌 켬 → 칸 A1 글 늘림(넘치게) = 칸·행·호스트 높이 그대로 · 넘친 글 안 보임 · [기준] S0b 섹션 📌 + 넘친 글 = 높이 그대로 · .section-inner 가 자름
 *   대조(초) K2 = 📌 안 켠 새 그리드 에셋 넣음 = 높이 바뀜(지금 동작 = 장면이 원문 증상을 냄)
 *   ⚠ #281 일반 프레임 📌 몫 = train(갈래 A · 탑 손 · 지디 판) → 이 파일에 안 넣음(프레임 사슬 단언도 안 둠) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
require('./_ng-admin.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const DIM_END = (wId) => `(() => { const w = document.getElementById('${wId}'); const row = w && w.closest('[data-part="layout"]'); return row ? row.querySelector('[data-part="end-slot"]') : null; })()`;
const endSlot = (page, wId) => page.evaluate((js) => { const b = eval(js); return b ? { id: b.id, pin: b.textContent.includes('📌'), pressed: b.getAttribute('aria-pressed'), vis: !!b.getClientRects().length } : null; }, DIM_END(wId));

async function boot(page) { await page.setViewportSize({ width: 1500, height: 1300 }); const errs = await bootApp(page);
  await page.evaluate(() => { window.applyZoom?.(100); document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); }); return errs; }
async function ngScene(page) {   // 섹션 = [새 그리드 2×2 · 행 80] + [에셋 standard] 차례
  const errs = await boot(page);
  const ids = await page.evaluate(async () => {
    await window.addSection(); const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '80px' }, { s: '80px' }]); window.applyFrameGrid(h);
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addAssetBlock('standard'); const a = [...sec.querySelectorAll('.asset-block')].pop(); a.id = a.id || 'pinA';
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'start', behavior: 'instant' });
    return { host: id, asset: a.id };
  });
  await frames2(page);
  return { errs, ...ids };
}
async function pickHost(page, host) {   // 9470 ① 첫 클릭 = 그리드(빈 칸 B2) · 굳힘: 고름 비움 → 진짜 클릭 셋까지 → 안 되면 showFrameProperties 고름 문(잼 = 📌 · 고름 길 아님)
  const on = () => page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host);
  for (let n = 0; n < 3 && !(await on()); n++) {
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
    const p = await page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === 1 && +x.dataset.gc === 1); k.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = k.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, host);
    await frames2(page); await page.mouse.click(p.x, p.y); await frames2(page);
  }
  if (!(await on())) await page.evaluate((h) => { const e = document.getElementById(h); window.deselectAll(); e.classList.add('selected'); window._activeFrame = e; window.showFrameProperties(e); window.showFrameHandles?.(e); }, host);
  await expect.poll(on, { message: '[전제] 새 그리드 호스트 고름', timeout: 4000 }).toBe(true);
  await rpTab(page, 'design'); await frames2(page);
}
/* 끌어 놓은 «뒤» 다시 호스트 — 그리드 안 블럭이 골라진 채면 같은 깊이로 들어가 칸 B2 가 바로 골라짐(앱 옛 9470 고름 길) → 고름 비우고 첫 클릭부터 */
async function repickHost(page, host) {   // 고름 비움 → 진짜 클릭 B2 · 안 되면 앱 프레임 고름 문(showFrameProperties · 잼 = 📌 눌림 · 고름 길 아님)
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const p = await page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === 1 && +x.dataset.gc === 1); k.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = k.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, host);
  await frames2(page); await frames2(page); await page.mouse.click(p.x, p.y);   // 고정 대기 0(census) await frames2(page);
  if (!(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host))) await page.evaluate((h) => { const e = document.getElementById(h); window.deselectAll(); e.classList.add('selected'); window._activeFrame = e; window.showFrameProperties(e); }, host);
  await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 새 그리드 호스트 다시 고름').toBe(true);
  await rpTab(page, 'design'); await frames2(page);
}
const aRect = (page, id) => page.evaluate((id) => { const a = document.getElementById(id), r = a.getBoundingClientRect(); return { w: r.width, h: r.height, ratio: +(r.width / r.height).toFixed(2), cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }, id);
async function dragAssetIntoA1(page, s) {   // BG7b 꼴 — 진짜 클릭 고름 → 진짜 끌기 → 칸 A1 가운데
  await page.evaluate((id) => { window.deselectAll(); window._activeFrame = null; document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); }, s.asset); await frames2(page);
  const r = await aRect(page, s.asset);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  if (!(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.asset))) { await page.mouse.click(r.cx, r.cy); await frames2(page); }
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.asset), '[전제] 에셋 고름').toBe(true);
  await page.evaluate((h) => document.getElementById(h).scrollIntoView({ block: 'start', behavior: 'instant' }), s.host); await frames2(page);
  const r2 = await aRect(page, s.asset);
  const to = await page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === 0 && +x.dataset.gc === 0); const b = k.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, s.host);
  await page.mouse.move(r2.cx, Math.min(r2.cy, 1250)); await page.mouse.down(); await page.mouse.move(r2.cx + 10, Math.min(r2.cy, 1250) - 10, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 16 }); await frames2(page); await page.mouse.move(to.x + 1, to.y); await frames2(page);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  expect(await page.evaluate(({ host, id }) => document.getElementById(id).parentElement?.closest('.frame-block')?.dataset.gr === '0' && document.getElementById(id).closest('.frame-block[data-layout="grid"]')?.id === host, { host: s.host, id: s.asset }),
    '[전제] 에셋이 칸 A1 안으로 들어감').toBe(true);
}
const growText = (page, sel) => page.evaluate((sel) => { const tb = eval(sel), ce = tb.querySelector('[contenteditable], [class^="tb-"]'); ce.style.whiteSpace = 'pre-wrap'; delete ce.dataset.isPlaceholder;
  ce.textContent = Array.from({ length: 24 }, (_, i) => '넘치는 글 줄 ' + (i + 1)).join('\n'); ce.dispatchEvent(new Event('input', { bubbles: true })); window.scheduleAutoSave?.(); return tb.id; }, sel);
/* 넘친 글 안 보임 = 글 블럭 아래가 자르는 상자(overflow ≠ visible 인 가장 가까운 조상 · 섹션 = .section-inner) 아래보다 큼 + 그 상자가 자름 */
const clipped = (page, id, upTo) => page.evaluate(({ id, upTo }) => { const t = document.getElementById(id), tb = t.getBoundingClientRect();
  for (let a = t.parentElement; a; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflowY !== 'visible' || cs.overflow !== 'visible') return { over: tb.bottom > a.getBoundingClientRect().bottom + 1, clipBy: a.matches(upTo) }; if (a.matches('.section-block')) break; }
  return { over: false, clipBy: false }; }, { id, upTo });
const hostH = (page, host) => page.evaluate((h) => document.getElementById(h).offsetHeight, host);

test('S0 [기준] 섹션 📌 진짜 클릭 → 에셋 넣음 = 눌림 · 높이 그대로', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(async () => { await window.addSection(); const sec = document.querySelector('#canvas .section-block'); window.__sec = sec; window.deselectAll(); window.selectSection(sec); window.showSectionProperties?.(sec); sec.scrollIntoView({ block: 'start' }); });
  await rpTab(page, 'design'); await frames2(page);
  const b = await endSlot(page, 'sec-height-value');
  expect(b, '[기준] 섹션 Dimensions 끝 = 📌(#sec-pin-btn)').toMatchObject({ id: 'sec-pin-btn', pin: true, vis: true });
  await page.locator('#sec-pin-btn').click(); await frames2(page);
  const h0 = await page.evaluate(() => window.__sec.offsetHeight);
  await page.evaluate(() => { window.selectSection(window.__sec); window._activeFrame = null; window.addAssetBlock('standard'); }); await frames2(page);
  const r = { pinned: await page.evaluate(() => window.__sec.dataset.heightPin === 'true'), same: (await page.evaluate(() => window.__sec.offsetHeight)) === h0,
    grew: await page.evaluate(() => window.__sec.querySelectorAll('.asset-block').length) };
  console.log('#254 S0', JSON.stringify(r));
  expect(r, '[기준] 섹션 📌 켬 → 에셋 넣음 = 눌림 · 높이 그대로').toEqual({ pinned: true, same: true, grew: 1 });
  expect(errs).toEqual([]);
});
test('S0b [기준] 섹션 📌 켬 → 글 늘림(넘치게) = 핀 · 높이 그대로 · 넘친 글 안 보임(.section-inner 가 자름)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(async () => { await window.addSection(); const sec = document.querySelector('#canvas .section-block'); window.__sec = sec; window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addTextBlock('body');
    window.__t = [...sec.querySelectorAll('.text-block')].pop(); window.__t.id = window.__t.id || 'sT'; window.deselectAll(); window.selectSection(sec); window.showSectionProperties?.(sec); sec.scrollIntoView({ block: 'start' }); });
  await rpTab(page, 'design'); await frames2(page);
  await page.locator('#sec-pin-btn').click(); await frames2(page);
  const h0 = await page.evaluate(() => window.__sec.offsetHeight);
  const id = await growText(page, 'window.__t'); await frames2(page);
  const r = { pinned: await page.evaluate(() => window.__sec.dataset.heightPin === 'true'), same: (await page.evaluate(() => window.__sec.offsetHeight)) === h0, ...(await clipped(page, id, '.section-inner')) };
  console.log('#254 S0b', JSON.stringify(r));
  expect(r, '[기준] 섹션 📌 + 넘친 글 = 핀 · 높이 그대로 · 넘침 · 섹션 안쪽이 자름').toEqual({ pinned: true, same: true, over: true, clipBy: true });
  expect(errs).toEqual([]);
});
test('R1 ★새 그리드 호스트 Dimensions 끝 = 📌(사슬 자리 · 섹션 꼴)', async ({ page }) => {
  const s = await ngScene(page); await pickHost(page, s.host);
  const b = await endSlot(page, 'ss-width-num');
  expect(b, '[전제] 호스트 Dimensions 끝 칸 있음').toBeTruthy();
  expect({ pin: b.pin, vis: b.vis, isChain: b.id === 'ss-ratio' }, `★R1 끝 = 📌 · 사슬 아님(지금 id ${b.id})`).toEqual({ pin: true, vis: true, isChain: false });
  expect(s.errs).toEqual([]);
});
test('R2 ★호스트 📌 진짜 클릭 → 에셋 캔버스 끌어 칸 A1 = 눌림 · 호스트 높이 그대로(섹션 S0 과 같은 결과) · 에셋 비율 그대로 · 칸 안', async ({ page }) => {
  const s = await ngScene(page); await pickHost(page, s.host);
  const b = await endSlot(page, 'ss-width-num');
  expect(b && b.pin, `★R2 호스트 Dimensions 끝 = 📌(지금 ${b && b.id} · 없으면 누를 단추 없음)`).toBe(true);
  await page.evaluate((js) => eval(js).click(), DIM_END('ss-width-num')); await frames2(page);
  const h0 = await hostH(page, s.host), a0 = await aRect(page, s.asset);
  await dragAssetIntoA1(page, s);
  const a1 = await aRect(page, s.asset);
  const inCell = await page.evaluate((id) => { const a = document.getElementById(id).getBoundingClientRect(), k = document.getElementById(id).closest('[data-grid-cell="true"]').getBoundingClientRect(); return a.left >= k.left - 0.5 && a.right <= k.right + 0.5 && a.top >= k.top - 0.5 && a.bottom <= k.bottom + 0.5; }, s.asset);
  await repickHost(page, s.host);
  const r = { pinned: (await endSlot(page, 'ss-width-num'))?.pressed === 'true', same: (await hostH(page, s.host)) === h0, ratio: a1.ratio === a0.ratio, inCell };
  console.log('#254 R2', JSON.stringify(r), h0, JSON.stringify(a0), JSON.stringify(a1));
  expect(r, '★R2 = 섹션 📌 짝(눌림 · 높이 그대로) + 넣은 에셋 비율 그대로 · 칸 안').toEqual({ pinned: true, same: true, ratio: true, inCell: true });
  expect(s.errs).toEqual([]);
});
test('R3 ★새 그리드 칸 Dimensions 끝 = 📌(산) → 진짜 클릭 → 에셋 끌어 그 칸 = 눌림 · 칸 높이 그대로(섹션 S0 과 같은 결과) · 에셋 비율 그대로 · 칸 안', async ({ page }) => {
  const s = await ngScene(page); await pickHost(page, s.host);
  const c = await page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === 0 && +x.dataset.gc === 0); const b = k.getBoundingClientRect(); return { id: k.id, x: b.left + 6, y: b.top + 6 }; }, s.host);
  await page.mouse.click(c.x, c.y); await frames2(page);
  await expect.poll(() => page.evaluate((id) => window._activeFrame?.id === id && document.getElementById(id).classList.contains('selected'), c.id), { message: '[전제] 칸 A1 고름', timeout: 4000 }).toBe(true);
  await rpTab(page, 'design'); await frames2(page);
  const b = await page.evaluate((js) => { const e = eval(js); return e ? { id: e.id, pin: e.textContent.includes('📌'), dis: e.getAttribute('aria-disabled') === 'true' || e.disabled } : null; }, DIM_END('ss-width-num'));
  expect(b, '[전제] 칸 Dimensions 끝 칸 있음').toBeTruthy();
  expect({ pin: b.pin, live: !b.dis }, `★R3 칸 Dimensions 끝 = 산 📌(지금 id ${b.id} · 흐림 ${b.dis})`).toEqual({ pin: true, live: true });
  await page.evaluate((js) => eval(js).click(), DIM_END('ss-width-num')); await frames2(page);
  const h0 = await page.evaluate((id) => document.getElementById(id).offsetHeight, c.id), a0 = await aRect(page, s.asset);
  await dragAssetIntoA1(page, s);
  const a1 = await aRect(page, s.asset);
  const inCell = await page.evaluate((id) => { const a = document.getElementById(id).getBoundingClientRect(), k = document.getElementById(id).closest('[data-grid-cell="true"]').getBoundingClientRect(); return a.left >= k.left - 0.5 && a.right <= k.right + 0.5 && a.top >= k.top - 0.5 && a.bottom <= k.bottom + 0.5; }, s.asset);
  await repickHost(page, s.host); await page.mouse.click(c.x, c.y); await frames2(page);
  // 놓은 에셋이 A1 왼위를 덮으면 누름이 에셋을 고름 → 칸 고름 문(showFrameProperties · 잼 = 칸 📌 눌림)
  if (!(await page.evaluate((id) => window._activeFrame?.id === id, c.id))) await page.evaluate((id) => { const k = document.getElementById(id); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); }, c.id);
  await expect.poll(() => page.evaluate((id) => window._activeFrame?.id === id, c.id), { message: '[전제] 칸 A1 다시 고름', timeout: 4000 }).toBe(true);
  await rpTab(page, 'design'); await frames2(page);
  const r = { pinned: (await endSlot(page, 'ss-width-num'))?.pressed === 'true', same: (await page.evaluate((id) => document.getElementById(id).offsetHeight, c.id)) === h0, ratio: a1.ratio === a0.ratio, inCell };
  console.log('#254 R3', JSON.stringify(r), h0);
  expect(r, '★R3 = 섹션 📌 짝(눌림 · 높이 그대로) + 넣은 에셋 비율 그대로 · 칸 안').toEqual({ pinned: true, same: true, ratio: true, inCell: true });
  expect(s.errs).toEqual([]);
});
test('R4 ★호스트 📌 + 칸 📌 켬 → 칸 A1 글 늘림(넘치게) = 칸·행·호스트 높이 그대로 · 넘친 글 안 보임(섹션 S0b 와 같은 짝)', async ({ page }) => {
  const s = await ngScene(page); await pickHost(page, s.host);
  const hb = await endSlot(page, 'ss-width-num');
  expect(hb && hb.pin, `★R4 호스트 Dimensions 끝 = 📌(지금 ${hb && hb.id})`).toBe(true);
  await page.evaluate((js) => eval(js).click(), DIM_END('ss-width-num')); await frames2(page);
  const c = await page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === 0 && +x.dataset.gc === 0); const b = k.getBoundingClientRect(); return { id: k.id, x: b.left + 6, y: b.top + 6 }; }, s.host);
  await page.mouse.click(c.x, c.y); await frames2(page);
  await expect.poll(() => page.evaluate((id) => window._activeFrame?.id === id, c.id), { message: '[전제] 칸 A1 고름', timeout: 4000 }).toBe(true);
  await rpTab(page, 'design'); await frames2(page);
  const cb = await page.evaluate((js) => { const e = eval(js); return e ? { id: e.id, pin: e.textContent.includes('📌'), dis: e.getAttribute('aria-disabled') === 'true' || e.disabled } : null; }, DIM_END('ss-width-num'));
  expect(cb && cb.pin && !cb.dis, `★R4 칸 Dimensions 끝 = 산 📌(지금 ${cb && cb.id})`).toBe(true);
  await page.evaluate((js) => eval(js).click(), DIM_END('ss-width-num')); await frames2(page);
  const m = (id) => page.evaluate(({ id, host }) => ({ cell: document.getElementById(id).offsetHeight, row: window.readFrameGrid(document.getElementById(host)).rows[0], host: document.getElementById(host).offsetHeight }), { id, host: s.host });
  const h0 = await m(c.id);
  await page.evaluate((id) => { const k = document.getElementById(id); if (k.querySelector(':scope > .text-block')) return; const sec = k.closest('.section-block'), keep = window._activeFrame;   // 장면: 칸 A1 에 글 하나(없으면) — 섹션 고름 + 활성 = 칸 · 안 들면 칸 놓기 문
    const before = new Set(sec.querySelectorAll('.text-block')); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body');
    const t = [...sec.querySelectorAll('.text-block')].find((x) => !before.has(x)); if (t && t.parentElement !== k) { if (k._acceptIntoFrame) k._acceptIntoFrame(t); if (t.parentElement !== k) k.appendChild(t); }
    window._activeFrame = keep; }, c.id);
  expect(await page.evaluate((id) => !!document.getElementById(id).querySelector(':scope > .text-block'), c.id), '[전제] 칸 A1 안 글 블럭').toBe(true);
  const tid = await growText(page, `document.getElementById('${c.id}').querySelector('.text-block')`); await frames2(page);
  const h1 = await m(c.id);
  const r = { same: JSON.stringify(h1) === JSON.stringify(h0), ...(await clipped(page, tid, '[data-grid-cell="true"], .frame-block[data-layout="grid"]')) };
  console.log('#254 R4', JSON.stringify(r), JSON.stringify(h0), JSON.stringify(h1));
  expect(r, `★R4 = 섹션 S0b 짝(높이 그대로 · 넘침 · 칸/그리드가 자름) · 앞 ${JSON.stringify(h0)} 뒤 ${JSON.stringify(h1)}`).toEqual({ same: true, over: true, clipBy: true });
  expect(s.errs).toEqual([]);
});
test('K2 [대조] 📌 안 켠 새 그리드 — 에셋 끌어 칸 A1 = 호스트 높이 바뀜(원문 증상 · 지금 동작)', async ({ page }) => {
  const s = await ngScene(page);
  const h0 = await hostH(page, s.host);
  await dragAssetIntoA1(page, s);
  const h1 = await hostH(page, s.host);
  console.log('#254 K2', h0, h1);
  expect(h1, `K2 📌 끔 = 높이 바뀜(${h0} → ${h1})`).not.toBe(h0);
  expect(s.errs).toEqual([]);
});

/* ── R5~R7 · K3(네갭 짚음 · 탑-b 261217) — 📌 칸 높이 = 그 행 높이(행 높이 바꿈·합침·풀기·음수 간격) · 바탕 pos c73f8fdcf ──
   잼: 칸 rect 높이 ↔ 같은 행 📌 아닌 이웃 칸 rect(= 행 띠) · 합친 칸 = 걸친 행 띠 위 끝~아래 끝 · 다음 행 겹침 0 · 고정 대기 0 */
const cellAt = (h, r, c) => [...h.children].find((k) => window.isFrameGridCell(k) && +k.dataset.gr === r && +k.dataset.gc === c);
const bandOf = (page, host) => page.evaluate((host) => { const h = document.getElementById(host);   // 배치 px(offset* · 화면 배율 무관 — state.zoom ≠ 실 배율 · 1차 ×1 실측)
  const ks = [...h.children].filter((k) => window.isFrameGridCell(k)).map((k) => ({ id: k.id, r: +k.dataset.gr, c: +k.dataset.gc, rs: +(k.dataset.grs || 1), pin: k.dataset.heightPin === 'true', top: k.offsetTop, bot: k.offsetTop + k.offsetHeight, h: k.offsetHeight }));
  return ks; }, host);
async function pinScene(page, opts = {}) {
  const s = await ngScene(page);
  await page.evaluate(({ host, rowGap }) => { const h = document.getElementById(host);
    if (rowGap != null) { h.dataset.gridRowGap = String(rowGap); window.applyFrameGrid(h); }
    const a1 = [...h.children].find((k) => window.isFrameGridCell(k) && +k.dataset.gr === 0 && +k.dataset.gc === 0); a1.id = a1.id || 'pinA1';
    window.frameGridPinToggle(a1); window.deselectAll(); window._activeFrame = null; }, { host: s.host, rowGap: opts.rowGap ?? null });
  await frames2(page);
  return s;
}
const row0Fit = (ks) => { const a = ks.find((k) => k.r === 0 && k.c === 0), b = ks.find((k) => k.r === 0 && k.c === 1), n = ks.find((k) => k.r === 1 && k.c === 0);
  return { aH: a.h, rowH: b.h, sameTop: a.top === b.top, overlapNext: !!n && a.bot > n.top + 1 && a.rs === 1 }; };

test('R5 ★📌 칸 A1 든 행 0 높이 frameGridSetRowHeight 160 → 100 = 칸 높이 = 행 높이 · 빈 띠·다음 행 겹침 0', async ({ page }) => {
  const s = await pinScene(page);
  expect(await page.evaluate((host) => document.getElementById(host).querySelector('[data-height-pin="true"]')?.dataset.gr, s.host), '[전제] 📌 칸 = 행 0').toBe('0');
  const out = {};
  for (const v of ['160', '100']) {   // 줄임 = 100(빈 칸 최소 --fg-cell-min 72 가 행 바닥 · 50 은 앱 뜻대로 72 에 묶임 · pos e7933193f 실측)
    await page.evaluate(({ host, v }) => window.frameGridSetRowHeight(document.getElementById(host), 0, v), { host: s.host, v }); await frames2(page);
    const f = row0Fit(await bandOf(page, s.host)); out[v] = f;
  }
  console.log('#254 R5', JSON.stringify(out));
  expect(out, '★R5 📌 칸 높이 = 행 높이(키움·줄임) · 다음 행 겹침 0').toEqual({ 160: { aH: out[160].rowH, rowH: 160, sameTop: true, overlapNext: false }, 100: { aH: out[100].rowH, rowH: 100, sameTop: true, overlapNext: false } });
  expect(s.errs).toEqual([]);
});
test('R6 ★📌 칸 A1 을 아래 칸 A2 와 합침 = 합친 칸 높이 = 두 행 띠 합 · 풀기 = 다시 한 행', async ({ page }) => {
  const s = await pinScene(page);
  await page.evaluate((host) => window.frameGridMerge(document.getElementById(host), 0, 0, 1, 0), s.host); await frames2(page);
  const k1 = await bandOf(page, s.host);
  const m = k1.find((k) => k.r === 0 && k.c === 0), b1 = k1.find((k) => k.r === 0 && k.c === 1), b2 = k1.find((k) => k.r === 1 && k.c === 1);
  expect(m.rs, '[전제] 합친 칸 rs 2').toBe(2);
  const merged = { top: m.top === b1.top, h: m.h, want: b2.bot - b1.top };
  await page.evaluate((host) => { const h = document.getElementById(host); const k = [...h.children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === 0 && +x.dataset.gc === 0); window.frameGridUnmerge(k); }, s.host); await frames2(page);
  const f = row0Fit(await bandOf(page, s.host));
  console.log('#254 R6', JSON.stringify(merged), JSON.stringify(f));
  expect({ merged: { top: merged.top, h: merged.h }, split: f }, '★R6 합침 = 두 행 띠 합 · 풀기 = 한 행').toEqual({ merged: { top: true, h: merged.want }, split: { aH: f.rowH, rowH: f.rowH, sameTop: true, overlapNext: false } });
  expect(s.errs).toEqual([]);
});
test('R7 ★음수 행 간격(-20) 그리드 · 📌 칸 A1 · 행 0 높이 140 = 칸 높이 = 행 높이', async ({ page }) => {
  const s = await pinScene(page, { rowGap: -20 });
  expect(await page.evaluate((host) => window.readFrameGrid(document.getElementById(host)).rowGap, s.host), '[전제] 음수 행 간격').toBeLessThan(0);
  await page.evaluate((host) => window.frameGridSetRowHeight(document.getElementById(host), 0, '140'), s.host); await frames2(page);
  const ks = await bandOf(page, s.host), a = ks.find((k) => k.r === 0 && k.c === 0), b = ks.find((k) => k.r === 0 && k.c === 1);
  console.log('#254 R7', JSON.stringify({ a, b }));
  expect({ aH: a.h, top: a.top === b.top }, `★R7 음수 간격 📌 칸 높이 = 행 높이(이웃 ${b.h})`).toEqual({ aH: b.h, top: true });
  expect(s.errs).toEqual([]);
});
test('K3 [대조] 📌 아닌 칸 — 행 0 높이 160 = 칸 높이 = 행 높이(옛 그대로)', async ({ page }) => {
  const s = await ngScene(page);
  await page.evaluate((host) => window.frameGridSetRowHeight(document.getElementById(host), 0, '160'), s.host); await frames2(page);
  const f = row0Fit(await bandOf(page, s.host));
  console.log('#254 K3', JSON.stringify(f));
  expect(f, 'K3 = 옛 그대로').toEqual({ aH: 160, rowH: 160, sameTop: true, overlapNext: false });
  expect(s.errs).toEqual([]);
});
