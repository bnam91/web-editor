/* rp-441-stack-bar-outside-f4.dom.spec.js — #441 FRAME-BOTTOM-BAR-OVERLAPS-OUTLINE-01(지디 · 0.9.15 작은 덧 · 곁 #423·#437 · 바탕 train 9026ea90a · 고칠 손 f7 · 시험만)
 *   기대 = 스택 바의 «보이는 막대»(::after)를 프레임 아래 변 «바깥 아래»로 띄움
 *   R1 배율 40/100/200: 막대 위 끝 ≥ 프레임 아래 변(아웃라인과 안 겹침)
 *   R2 띄움 거리(막대 위 끝 − 프레임 아래 변) = 그 배율의 섹션 막대 ↔ 섹션 아래 변 거리(거울 · 캔버스 px · 배율 따라 · ±0.5 · 지디 #441 (가))
 *   G3 [지킴] 프레임 고른 채 바로 아래 블럭 진짜 클릭 = 그 블럭 고름
 *   R3 배율 40 잡는 띠(.ss-stack-bar rect) 높이 ≥ 화면 8px · 아래 블럭 띠 밖 진짜 클릭 = 그 블럭 고름(지디 (가) 덧)
 *   ④ #395 반쪽 · ⑤ 끌기 = min-height(#423·#437) = rp-395 · rp-248 · rp-423 이웃 ×1 로 지킴
 *   진짜 마우스 · 고정 대기 0 · ⛔앱 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 's423'; window.deselectAll(); window.selectSection(sec);
    const pre = new Set(sec.querySelectorAll('.frame-block')); window.addFrameBlock();
    const f = [...sec.querySelectorAll('.frame-block')].find((e) => !pre.has(e) && !e.dataset.textFrame); f.id = 'f423';
    window._activeFrame = f; window.addTextBlock('body', { content: 'stack child' });
    const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.id = tb.id || 't423'; const unit = tb.closest('.frame-block[data-text-frame="true"]') || tb; if (!f.contains(unit)) f.appendChild(unit.closest('.row') || unit);
    if (f.dataset.freeLayout === 'true') window.__convertFreeLayoutToStack?.(f); f.style.minHeight = ''; delete f.dataset.height;   /* ★기대 바뀜(#437 · f4 261220 · f5 bisect): 변환이 Free 높이(520)를 바닥으로 이어받음 → 내용에 맞춘 스택 프레임 장면 그대로 두려 그 바닥만 걷음(rp-248·395·423 와 같은 한 줄) */
    const inner = sec.querySelector('.section-inner'); if (inner) inner.style.paddingBottom = '160px';   // 프레임 바 ≠ 섹션 띠(#395 겹침 밖)
    window.deselectAll(); window.applyZoom?.(100); window.rebindAll?.({ preserveHistory: true }); window.clearHistory?.(); window.pushHistory?.();
    sec.scrollIntoView({ block: 'center' });
    return { sec: sec.id, f: f.id, t: tb.id, stack: f.dataset.freeLayout !== 'true' };
  });
  await waitZoomSettled(page, 100); await raf(page);
  return { errs, ...ids };
}
const frameSel = (page, id) => page.evaluate((i) => { const f = document.getElementById(i); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.hideFrameHandles?.(); window.showFrameHandles?.(f); }, id);
const zoomTo = async (page, z) => { await page.evaluate((z) => window.applyZoom(z), z); await waitZoomSettled(page, z); await page.evaluate(() => document.getElementById('f423').scrollIntoView({ block: 'center' })); await raf(page); };
/* 프레임 바: position:fixed(화면 px) · ::after = 가운데(top 50% · translate −50%) · ★자 갈음(f7 a57b0e402 · 띠 최소 8 = 투명 border-bottom): ::after 가운데 = border 뺀 높이의 반 */
const frameGeo = (page) => page.evaluate(() => { const f = document.getElementById('f423'), bar = document.querySelector('#ss-handles-overlay .ss-stack-bar.ss-sel'); if (!bar || !bar.getClientRects().length) return null;
  const r = bar.getBoundingClientRect(), a = getComputedStyle(bar, '::after'), h = parseFloat(a.height), cy = r.top + (r.height - (parseFloat(getComputedStyle(bar).borderBottomWidth) || 0)) / 2, fb = f.getBoundingClientRect().bottom;
  return { frameBottom: +fb.toFixed(2), lookTop: +(cy - h / 2).toFixed(2), lookH: h, gap: +((cy - h / 2) - fb).toFixed(2) }; });
/* 섹션 막대: 섹션 안(배율 받음) · ::after bottom 값 × 배율 */
const secGeo = (page) => page.evaluate(() => { const s = document.getElementById('s423'), hd = s.querySelector(':scope > .section-bottom-handle'); if (!hd || !hd.getClientRects().length) return null;
  const r = hd.getBoundingClientRect(), sc = r.height / (hd.offsetHeight || 1), a = getComputedStyle(hd, '::after'), lookBottom = r.bottom - parseFloat(a.bottom) * sc, sb = s.getBoundingClientRect().bottom;
  return { secBottom: +sb.toFixed(2), lookBottom: +lookBottom.toFixed(2), gap: +(sb - lookBottom).toFixed(2) }; });
async function addBelow(page) { return page.evaluate(() => { const sec = document.getElementById('s423'), f = document.getElementById('f423'); window.deselectAll(); window._activeFrame = null; window.selectSection(sec);
  const pre = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content: 'below block' }); const tb = [...sec.querySelectorAll('.text-block')].find((e) => !pre.has(e) && !f.contains(e)); tb.id = 'tBelow';
  let u = f; while (u.parentElement && !u.parentElement.classList.contains('section-inner')) u = u.parentElement; let v = tb; while (v.parentElement && !v.parentElement.classList.contains('section-inner')) v = v.parentElement;
  if (u.nextElementSibling !== v) u.after(v); window.deselectAll(); return tb.id; }); }
test('R1·R2 #441 스택 바 = 프레임 아래 변 바깥 · 띄움 = 섹션 막대 거울 · 배율 40/100/200 섹션 막대 거울', async ({ page }) => {
  const s = await scene(page);
  expect(s.stack, '[전제] 스택 프레임').toBe(true);
  const out = {};
  for (const z of [40, 100, 200]) {
    await zoomTo(page, z);
    await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('s423')); }); await raf(page);
    const S = await secGeo(page);
    await frameSel(page, s.f); await raf(page);
    out[z] = { F: await frameGeo(page), S };
  }
  console.log('[R]', JSON.stringify(out));
  for (const z of [40, 100, 200]) expect(out[z].F, `[전제] 배율 ${z} 고른 프레임 바 보임`).not.toBe(null);
  expect([40, 100, 200].map((z) => out[z].F.gap >= 0), 'R1 ★막대가 프레임 아래 변 바깥(아웃라인과 안 겹침) · 40/100/200').toEqual([true, true, true]);
  for (const z of [40, 100, 200]) expect(out[z].S, `[전제] 배율 ${z} 섹션 막대 잼`).not.toBe(null);
  expect([40, 100, 200].map((z) => Math.abs(out[z].F.gap - out[z].S.gap) <= 0.5), `R2 ★띄움 = 배율마다 섹션 막대 간격과 같음(거울 · 캔버스 px · ${[40, 100, 200].map((z) => `${z}: ${out[z].S.gap}`).join(' · ')})`).toEqual([true, true, true]);   // 지디 #441 (가) 261220
  expect(s.errs).toEqual([]);
});
test('G3 [지킴] 프레임 고른 채 바로 아래 블럭 진짜 클릭 = 그 블럭 고름', async ({ page }) => {
  const s = await scene(page); const id = await addBelow(page); await raf(page);
  await frameSel(page, s.f); await raf(page);
  const b = await page.locator('#' + id).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await raf(page);
  const r = await page.evaluate((id) => ({ below: document.getElementById(id).classList.contains('selected') || !!document.getElementById(id).closest('.selected:not(.section-block)'), frame: document.getElementById('f423').classList.contains('selected') }), id);
  console.log('[G3]', JSON.stringify(r));
  expect(r, 'G3 바로 아래 블럭 누름 = 그 블럭 고름(프레임 풀림)').toEqual({ below: true, frame: false });
  expect(s.errs).toEqual([]);
});
test('R3 #441 배율 40 — 잡는 띠 높이 ≥ 화면 8px · 아래 블럭 띠 밖 진짜 클릭 = 그 블럭 고름 그대로', async ({ page }) => {   // 지디 #441 (가) 덧 261220
  const s = await scene(page); const id = await addBelow(page); await raf(page);
  await zoomTo(page, 40); await frameSel(page, s.f); await raf(page);
  const g = await page.evaluate((id) => { const bar = [...document.querySelectorAll('#ss-handles-overlay .ss-stack-bar.ss-sel')].find((x) => x.getClientRects().length); const r = bar?.getBoundingClientRect(), t = document.getElementById(id).getBoundingClientRect();
    return bar ? { bandTop: r.top, bandBottom: r.bottom, bandH: +r.height.toFixed(2), cx: t.left + t.width / 2, tTop: t.top, tBottom: t.bottom } : null; }, id);
  console.log('[R3]', JSON.stringify(g));
  expect(g, '[전제] 배율 40 고른 스택 바 보임').not.toBe(null);
  expect(g.bandH >= 8, `R3 ★배율 40 잡는 띠 높이 ≥ 화면 8px(지금 ${g?.bandH})`).toBe(true);
  const y = Math.max(g.bandBottom + 2, g.tTop + 2);
  expect(y < g.tBottom, '[전제] 띠 밖 점 = 아래 블럭 안').toBe(true);
  await page.mouse.click(g.cx, y); await raf(page);
  const r = await page.evaluate((id) => ({ below: document.getElementById(id).classList.contains('selected') || !!document.getElementById(id).closest('.selected:not(.section-block)'), frame: document.getElementById('f423').classList.contains('selected') }), id);
  expect(r, 'R3 아래 블럭 띠 밖 클릭 = 그 블럭 고름(프레임 풀림)').toEqual({ below: true, frame: false });
  expect(s.errs).toEqual([]);
});
