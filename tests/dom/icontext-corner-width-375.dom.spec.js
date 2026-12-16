/* icontext-corner-width-375 — 0.9.14_t10 375 ICONTEXT-CORNER-RESIZE-WIDTH-01(현빈 12173 · 지디 ㈀ GO 261203)
 *   원문 «아이콘 텍스트 블럭 텍스트 우측 하단 모서리 width를 설정해뒀더니 우측 하단 스크롤하면 너비는 왜 안늘어나는지?»
 *   재현(샤샤 · 인텔 · 사본 itb_hutg1_0ydax8q · ~/.gd-work/r375.json): 흐름 아이콘 텍스트 style/dataset.width 870 ↔ 그리는 폭 570(행 · max-width:100%) ↔ 패널 Width 570.
 *     se 끌기 = 폭 870 다시 씀(startW=offsetWidth 570 + 300) · 그리는 폭 570 그대로 = «안 늘어남» · 휠이 손잡이 위에 떨어지면 팬도 0(scrollTop 무변).
 * ㈀ = 흐름이면 손잡이 폭이 «그리는 상한»(max-width)에서 멈춤 · 쓴 폭 = 그리는 폭 = 패널 Width · 옛 넘친 저장값도 누를 때 그리는 폭으로 맞춤(보이는 변화 0).
 * W1 ★아이콘 텍스트(넘친 저장값) se 끌기 → dataset.width = style.width = 그리는 폭 = 패널 Width
 * W2 ★아이콘 텍스트(넘친 저장값) s 변(높이만) 누름 → 쓴 폭 = 그리는 폭(누를 때 맞춤)
 * W3 ★이웃 — 일반 흐름 텍스트(프레임 · .frame-block max-width:100%) 넘친 저장값 se → 같은 맞춤
 * W4 양성대조 — 행보다 좁은 아이콘 텍스트 se +120 → 폭 +120(늘리기 그대로 · 고치기 전·뒤 초록)
 * W5 ★덤 — 손잡이(#ss-handles-overlay) 위 휠 → #canvas-wrap 팬(scrollTop 바뀜)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.__admin = { ...(window.__admin || {}), state: () => ({ isAdmin: true }) };   // [전제] 흐름 텍스트 상자 손잡이(data-tbx-dir) = 관리자만(t13E-10) — 현빈 = 관리자
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.applyZoom?.(100);
    const inner = sec.querySelector('.section-inner'); [...inner.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); });
    const add = (fn) => { const before = new Set([...inner.children]); window.deselectAll(); window.selectSection(sec); fn(); return [...inner.children].find((x) => !before.has(x)); };
    const r1 = add(() => window.addIconTextBlock()); const itb = r1.querySelector('.icon-text-block');
    const u2 = add(() => window.addTextBlock('body')); const tf = u2.matches('.frame-block[data-text-frame]') ? u2 : u2.querySelector('.frame-block[data-text-frame]');
    const tb = tf.querySelector('.text-block');
    window.deselectAll(); window.clearHistory?.();
    return { itb: itb.id, tf: tf.id, tb: tb.id, sec: sec.id || (sec.id = 'sec375') };
  });
  await waitZoomSettled(page, 100);
  return { errs, ids };
}
/* «넘친 저장값» = 현빈 사본 꼴(style·dataset.width 가 그리는 상한보다 큼 · 오버레이 아님) */
const stale = (page, id, extra = 300) => page.evaluate(([id, extra]) => { const e = document.getElementById(id); const w = Math.round((q => { const cs = getComputedStyle(q); return q.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); })(e.parentElement)) + extra; e.style.width = w + 'px'; e.dataset.width = String(w); return w; }, [id, extra]);
const pick = async (page, id) => { await page.evaluate((id) => { window.selectBlock(id); window.showHandlesFor?.(document.getElementById(id)); document.activeElement?.blur?.(); }, id); await raf(page); };
const hp = async (page, dir) => { const sel = `#ss-handles-overlay [data-tbx-dir="${dir}"]`;   // #39 누름 = 멈춘 뒤(없음·숨김 = null 그대로)
  if (!(await page.evaluate((s) => { const h = document.querySelector(s); return !!h && getComputedStyle(h).display !== 'none'; }, sel))) return null;
  const q = await waitStableRect(page, sel); return [q.cx, q.cy]; };
async function drag(page, dir, dx, dy) {
  const p = await hp(page, dir); expect(p, `[전제] ${dir} 손잡이`).toBeTruthy();
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.dataset?.tbxDir || null, p), `[전제] 누를 점 임자 = ${dir}`).toBe(dir);
  await page.mouse.move(p[0], p[1]); await page.mouse.down(); await page.mouse.move(p[0] + dx, p[1] + dy, { steps: 6 }); await page.mouse.up(); await raf(page);
}
const widths = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); const n = document.getElementById('txt-width-number');
  return { drawn: e.offsetWidth, style: e.style.width, ds: e.dataset.width ?? null, row: Math.round((q => { const cs = getComputedStyle(q); return q.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); })(e.parentElement)), panel: n ? Number(n.value) : null }; }, id);
const same = (w) => ({ style: w.style, ds: w.ds, panel: w.panel });
const want = (w) => ({ style: w.drawn + 'px', ds: String(w.drawn), panel: w.drawn });

test('W1 아이콘 텍스트(넘친 저장값) se → 쓴 폭 = 그리는 폭 = 패널 Width', async ({ page }) => {
  const { errs, ids } = await scene(page);
  await stale(page, ids.itb); await pick(page, ids.itb);
  const a = await widths(page, ids.itb);
  expect(a.drawn, '[전제] 그리는 폭 = 행(max-width:100%)').toBe(a.row);
  await drag(page, 'se', 120, 40);
  const b = await widths(page, ids.itb);
  expect(same(b), `★쓴 폭 = 그리는 폭(${b.drawn}) = 패널 Width`).toEqual(want(b));
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('W2 아이콘 텍스트(넘친 저장값) s 변 높이만 → 누를 때 쓴 폭 = 그리는 폭', async ({ page }) => {
  const { errs, ids } = await scene(page);
  await stale(page, ids.itb); await pick(page, ids.itb);
  await drag(page, 's', 0, 40);
  const b = await widths(page, ids.itb);
  expect({ style: b.style, ds: b.ds }, `★쓴 폭 = 그리는 폭(${b.drawn})`).toEqual({ style: b.drawn + 'px', ds: String(b.drawn) });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('W3 이웃 — 일반 흐름 텍스트 프레임(넘친 저장값) se → 같은 맞춤', async ({ page }) => {
  const { errs, ids } = await scene(page);
  await stale(page, ids.tf); await pick(page, ids.tb);
  const a = await widths(page, ids.tf);
  expect(a.drawn, '[전제] 그리는 폭 = 부모(.frame-block max-width:100%)').toBe(a.row);
  await drag(page, 'se', 120, 40);
  const b = await widths(page, ids.tf);
  expect({ style: b.style, ds: b.ds }, `★쓴 폭 = 그리는 폭(${b.drawn})`).toEqual({ style: b.drawn + 'px', ds: String(b.drawn) });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('W4 양성대조 — 행보다 좁은 아이콘 텍스트 se +120 → 폭 +120', async ({ page }) => {
  const { errs, ids } = await scene(page);
  await page.evaluate((id) => { const e = document.getElementById(id); e.style.width = '300px'; e.dataset.width = '300'; }, ids.itb);
  await pick(page, ids.itb);
  await drag(page, 'se', 120, 40);
  const b = await widths(page, ids.itb);
  expect({ drawn: b.drawn, style: b.style, ds: b.ds }, '★늘리기 그대로').toEqual({ drawn: 420, style: '420px', ds: '420' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('W5 덤 — 손잡이 위 휠 → 캔버스 팬(scrollTop 바뀜)', async ({ page }) => {
  const { errs, ids } = await scene(page);
  await page.evaluate((id) => { document.getElementById(id).style.minHeight = '4000px'; }, ids.sec);
  await pick(page, ids.itb);
  const p = await hp(page, 'se'); expect(p, '[전제] se 손잡이').toBeTruthy();
  const s0 = await page.evaluate(() => { const w = document.getElementById('canvas-wrap'); return { top: w.scrollTop, room: w.scrollHeight - w.clientHeight - w.scrollTop }; });
  expect(s0.room, '[전제] 아래로 스크롤 여지(레이아웃 px)').toBeGreaterThan(200);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.dataset?.tbxDir || null, p), '[전제] 휠 떨어질 점 임자 = se 손잡이').toBe('se');
  await page.mouse.move(p[0], p[1]); await page.mouse.wheel(0, 120); await raf(page);
  const s1 = await page.evaluate(() => document.getElementById('canvas-wrap').scrollTop);
  expect(s1, `★손잡이 위 휠 = 팬(${s0.top}→${s1})`).toBeGreaterThan(s0.top);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── ③(지디 덧 · 375 안 «끌면 숫자·화면 일치») 아이콘 텍스트 패널 Width = 블럭 폭(행 폭 아님) ──
 * W6 ★행보다 좁게 끈 블럭 → 패널 Width == 블럭 offsetWidth
 * W7 ★패널 Width 300 → 블럭 폭 300 · 행 폭 그대로 · 860(행보다 큼) → 블럭 = 행 상한 · 쓴 폭 = 그리는 폭 = 패널 */
const rowW = (page, id) => page.evaluate((id) => document.getElementById(id).parentElement.offsetWidth, id);
async function setPanelW(page, v) {
  await page.locator('#txt-width-number').fill(String(v));
  await page.locator('#txt-width-number').press('Enter'); await raf(page);
}

test('W6 ③ 행보다 좁게 끈 아이콘 텍스트 → 패널 Width = 블럭 폭', async ({ page }) => {
  const { errs, ids } = await scene(page);
  await pick(page, ids.itb);
  await drag(page, 'e', -200, 0);
  const b = await widths(page, ids.itb);
  expect(b.drawn, '[전제] 행보다 좁아짐').toBeLessThan(b.row);
  expect(b.panel, `★패널 Width(${b.panel}) = 블럭 폭(${b.drawn})`).toBe(b.drawn);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('W7 ③ 패널 Width → 블럭 폭(행 폭 그대로 · 행 상한)', async ({ page }) => {
  const { errs, ids } = await scene(page);
  await pick(page, ids.itb);
  const r0 = await rowW(page, ids.itb);
  await setPanelW(page, 300);
  const a = await widths(page, ids.itb);
  expect({ drawn: a.drawn, ds: a.ds, row: await rowW(page, ids.itb) }, '★블럭 폭 300 · 행 폭 그대로').toEqual({ drawn: 300, ds: '300', row: r0 });
  await setPanelW(page, 860);
  const b = await widths(page, ids.itb);
  expect(b.drawn, '[전제] 행 상한(max-width:100%)').toBe(b.row);
  expect({ ...same(b), row: await rowW(page, ids.itb) }, `★쓴 폭 = 그리는 폭(${b.drawn}) = 패널 · 행 그대로`).toEqual({ ...want(b), row: r0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});
