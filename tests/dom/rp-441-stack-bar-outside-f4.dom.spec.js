/* rp-441-stack-bar-outside-f4.dom.spec.js — #441 FRAME-BOTTOM-BAR-OVERLAPS-OUTLINE-01(지디 · 0.9.15 작은 덧 · 곁 #423·#437 · 바탕 train 9026ea90a · 고칠 손 f7 · 시험만)
 *   ★기대 바뀜(현빈 방향 · 지디 261221 · 바탕 train 16d773457): 스택 바 = 프레임 외곽선 ★안쪽 · 꼴·거리·크기 = 섹션 핸들 그대로(섹션 핸들 rect 를 재서 견줌)
 *   R1 배율 40/100/200: 보이는 막대(::after) = 프레임 아래 변 안쪽(막대 아래 끝 ≤ 프레임 아래 변 · 위 끝 ≥ 프레임 위 변)
 *   R2 막대 거리(프레임 아래 변 − 막대 아래 끝)·폭·높이 = 그 배율 섹션 막대(섹션 아래 변 − 막대 아래 끝 · 폭 · 높이) ±0.5
 *   R2b 잡는 띠 세로 자리(띠 위·아래 − 아래 변) = 섹션 띠(.section-bottom-handle rect) 와 같음 ±0.5
 *   G3 [지킴] 프레임 고른 채 바로 아래 블럭 진짜 클릭 = 그 블럭 고름
 *   R4 [지킴] 안쪽 바가 맨 아래 블럭 누름을 안 먹음: 프레임 고른 채 프레임 맨 아래 블럭(아래 변 2px 위 · 띠 안쪽 반) 진짜 클릭 = 그 블럭 고름(섹션 띠가 비키는 꼴)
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
/* 막대(::after) 자리 = 놓인 상자(padding box) + 계산된 top(쓰인 값 px) + transform ty · 배율 sc = rect 높이 ÷ offsetHeight(섹션 띠 = 배율 · 고정 덮개 바 = 1) — 섹션·프레임 같은 셈 */
const LOOK = `(el) => { const r = el.getBoundingClientRect(), sc = r.height / (el.offsetHeight || 1), cs = getComputedStyle(el), a = getComputedStyle(el, '::after');
  const ty = a.transform && a.transform !== 'none' ? new DOMMatrix(a.transform).m42 : 0, top = r.top + (parseFloat(cs.borderTopWidth) || 0) * sc + (parseFloat(a.top) + ty) * sc, h = parseFloat(a.height) * sc;
  return { band: r, top, bottom: top + h, h, w: parseFloat(a.width) * sc }; }`;
const frameGeo = (page) => page.evaluate((L) => { const look = eval(L), f = document.getElementById('f423'), bar = [...document.querySelectorAll('#ss-handles-overlay .ss-stack-bar.ss-sel')].find((x) => x.getClientRects().length); if (!bar) return null;
  const g = look(bar), fr = f.getBoundingClientRect(), fb = fr.bottom;
  return { edge: +fb.toFixed(2), top: +fr.top.toFixed(2), lookTop: +g.top.toFixed(2), lookBottom: +g.bottom.toFixed(2), gap: +(fb - g.bottom).toFixed(2), w: +g.w.toFixed(2), h: +g.h.toFixed(2), bandTop: +(g.band.top - fb).toFixed(2), bandBottom: +(g.band.bottom - fb).toFixed(2) }; }, LOOK);
const secGeo = (page) => page.evaluate((L) => { const look = eval(L), s = document.getElementById('s423'), hd = s.querySelector(':scope > .section-bottom-handle'); if (!hd || !hd.getClientRects().length) return null;
  const g = look(hd), sb = s.getBoundingClientRect().bottom;
  return { edge: +sb.toFixed(2), lookBottom: +g.bottom.toFixed(2), gap: +(sb - g.bottom).toFixed(2), w: +g.w.toFixed(2), h: +g.h.toFixed(2), bandTop: +(g.band.top - sb).toFixed(2), bandBottom: +(g.band.bottom - sb).toFixed(2) }; }, LOOK);
async function addBelow(page) { return page.evaluate(() => { const sec = document.getElementById('s423'), f = document.getElementById('f423'); window.deselectAll(); window._activeFrame = null; window.selectSection(sec);
  const pre = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content: 'below block' }); const tb = [...sec.querySelectorAll('.text-block')].find((e) => !pre.has(e) && !f.contains(e)); tb.id = 'tBelow';
  let u = f; while (u.parentElement && !u.parentElement.classList.contains('section-inner')) u = u.parentElement; let v = tb; while (v.parentElement && !v.parentElement.classList.contains('section-inner')) v = v.parentElement;
  if (u.nextElementSibling !== v) u.after(v); window.deselectAll(); return tb.id; }); }
test('R1·R2 #441 스택 바 = 프레임 외곽선 안쪽 · 꼴·거리·크기·띠 = 섹션 핸들 그대로 · 배율 40/100/200', async ({ page }) => {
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
  const Z = [40, 100, 200], near = (a, b) => Math.abs(a - b) <= 0.5;
  for (const z of Z) expect(out[z].F, `[전제] 배율 ${z} 고른 프레임 바 보임`).not.toBe(null);
  for (const z of Z) expect(out[z].S, `[전제] 배율 ${z} 섹션 막대 잼`).not.toBe(null);
  expect(Z.map((z) => out[z].F.lookBottom <= out[z].F.edge && out[z].F.lookTop >= out[z].F.top), 'R1 ★막대 = 프레임 외곽선 안쪽 · 40/100/200').toEqual([true, true, true]);
  expect(Z.map((z) => near(out[z].F.gap, out[z].S.gap) && near(out[z].F.w, out[z].S.w) && near(out[z].F.h, out[z].S.h)), `R2 ★막대 거리·폭·높이 = 배율마다 섹션 막대(${Z.map((z) => `${z}: 거리 ${out[z].S.gap} · ${out[z].S.w}×${out[z].S.h}`).join(' · ')})`).toEqual([true, true, true]);
  expect(Z.map((z) => near(out[z].F.bandTop, out[z].S.bandTop) && near(out[z].F.bandBottom, out[z].S.bandBottom)), `R2b ★잡는 띠 세로 자리 = 섹션 띠(${Z.map((z) => `${z}: ${out[z].S.bandTop}~${out[z].S.bandBottom}`).join(' · ')})`).toEqual([true, true, true]);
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
test('R4 [지킴] 안쪽 바 = 프레임 맨 아래 블럭 누름을 안 먹음 · 띠 안쪽 반 진짜 클릭 = 그 블럭 고름', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(() => { const f = document.getElementById('f423'); f.style.paddingBottom = '0px'; window.rebindAll?.({ preserveHistory: true }); });   // 맨 아래 블럭이 외곽선에 닿게(안쪽 띠 반과 겹침)
  await raf(page); await frameSel(page, s.f); await raf(page);
  const g = await page.evaluate((t) => { const f = document.getElementById('f423').getBoundingClientRect(), r = document.getElementById(t).getBoundingClientRect(); return { y: Math.min(f.bottom - 2, r.bottom - 1), fb: f.bottom, x: r.left + r.width / 2, tTop: r.top, tBottom: r.bottom }; }, s.t);   // 띠 안쪽 반(변 위 4) ∩ 맨 아래 블럭
  console.log('[R4]', JSON.stringify(g));
  expect(g.y > g.tTop && g.y < g.tBottom && g.y >= g.fb - 4, '[전제] 누를 점 = 맨 아래 블럭 안 · 띠 안쪽 반(외곽선 위 4 안)').toBe(true);
  /* 대조 = 같은 블럭 가운데(띠와 먼 점) 누름 뒤 고름 꼴 · 띠 안쪽 반 누름도 그 꼴이어야(바가 안 먹음) — 앱의 «고른 프레임 안 블럭 누름» 뜻은 대조가 정함 */
  const pick = (t) => page.evaluate((t) => { const tb = document.getElementById(t), f = document.getElementById('f423'); return { sel: [...document.querySelectorAll('.selected')].filter((e) => !e.classList.contains('section-block')).map((e) => (e === f ? 'frame' : e === tb ? 'block' : e.contains(tb) ? 'unit' : 'other')).sort().join(','), h: f.style.minHeight || '' }; }, t);
  const press = async (y) => { await page.mouse.move(g.x, y - 6); await page.mouse.move(g.x, y); await page.mouse.down(); await page.mouse.up(); await raf(page); };
  await press((g.tTop + g.tBottom) / 2); const ctl = await pick(s.t);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await frameSel(page, s.f); await raf(page);
  await press(g.y); const r = await pick(s.t);
  console.log('[R4b]', JSON.stringify({ ctl, r }));
  expect(ctl.sel, '[전제] 대조 누름 = 프레임 고름 바뀜').not.toBe('frame');
  expect(r, 'R4 띠 안쪽 반 누름 = 같은 블럭 가운데 누름과 같은 고름(바가 안 먹음 · 끌기 0)').toEqual(ctl);
  expect(s.errs).toEqual([]);
});
