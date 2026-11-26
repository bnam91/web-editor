/* gf-convert-g19.dom.spec.js — 그리드=프레임모드 19 GRID-FRAME-GAP-G19-01 «그리드 밑 블럭»(G19 .grd-children · childGap) 변환(대성 261126 판정 · 실측 표 MEASURE-gf-g19-261126.md)
 *   앞: 자식 있으면 [호스트, 자식들] 을 투명 stack 프레임(data-gf-wrap = 옛 childGap 원문 · data-gap = gridChildGap 값)으로 감쌈 · 감싼 프레임 = 옛 row 안(되돌림 row 규칙과 짝)
 *   되돌림: wrap 맨 앞이 호스트면 옛 그리드 + 그릇에 나머지 자식 · childGap = 원문 · wrap 걷기 · 호스트 앞 블럭·wrap 꾸밈 바뀜 = 거절
 *   W1 앞 — 감싼 프레임·자리(자식 dy · 폭 = 옛 ±1 · 감싼 위끝 = 옛 그리드 위끝 ±1)
 *   W2 되돌림 왕복 — 자식 id·차례 같음 · childGap 원문 · wrap 0 · 그리드 = row 안
 *   W3 childGap 없는 그리드(기본 24) → wrap gap 24 · 되돌리면 childGap 키 없음
 *   W4 [거절] wrap 안 호스트 앞에 블럭 → 되돌리기 거절 · DOM 무변
 *   W5 [거절] wrap 배경 바꿈 → 되돌리기 거절 · DOM 무변
 *   W6 [지킴] 자식 없는 그리드 = 감싸기 없음(지금 꼴)
 *   W7 저장·다시 열기 뒤 되돌림 = 왕복 같음
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-g19.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const OPTS = { cols: [{ width: 1, lines: [{ type: 'h3', text: '왼' }] }, { width: 1, lines: [{ type: 'body', text: '오른' }] }], rows: [{ height: 'auto' }], cells: [[{}, {}]], gap: 16 };

async function scene(page, childGap, kids = ['body', 'h2']) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async ({ o, childGap, kids }) => {
    const wait = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 50))));
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const { block: g } = window.addGridBlock(o);
    for (const k of kids) window.addGridChild(g, k);
    if (childGap != null) g.dataset.childGap = String(childGap);
    window.applyGridChildGap?.(g); window.renderGridBlock(g); await wait();
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    const z = g.getBoundingClientRect().width / g.offsetWidth || 1, gt = g.getBoundingClientRect().top;
    const kidEls = [...g.querySelectorAll(':scope > .grd-children > *')];
    const st = sec.getBoundingClientRect().top;   // 위끝은 섹션 기준(변환 뒤 rebind 가 배율을 바꿀 수 있다 — 화면 절대값은 배율마다 다름)
    return { id: g.id, z, kidIds: kidEls.map((k) => k.id), old: { top: Math.round((gt - st) / z), kids: kidEls.map((k) => { const b = k.getBoundingClientRect(); return { dy: Math.round((b.top - gt) / z), w: Math.round(b.width / z) }; }) } };
  }, { o: OPTS, childGap, kids });
  return { errs, ...r };
}

test('W1 앞 — 자식 있으면 투명 stack 프레임으로 감쌈 · row 안 · 자식 자리 = 옛 ±1', async ({ page }) => {
  const s = await scene(page, 40);
  const r = await page.evaluate(async ({ id }) => {
    const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { why: f.why };
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 50))));
    const W = ((h) => { const w = h && h.parentElement; return w && w.classList.contains('frame-block') && w.dataset.gfWrap !== undefined ? w : null; })(f.host); if (!W) return { why: ['감싼 프레임 없음'] };
    const cs = getComputedStyle(W), z = W.getBoundingClientRect().width / W.offsetWidth || 1, wt = W.getBoundingClientRect().top;
    const kids = [...W.children].slice(1);
    return { why: [], first: W.firstElementChild === f.host, wrap: { gfWrap: W.dataset.gfWrap, gap: W.dataset.gap, cssGap: cs.rowGap, dir: cs.flexDirection, bg: cs.backgroundColor, free: W.dataset.freeLayout ?? null, inRow: W.parentElement.classList.contains('row') },
      top: Math.round((wt - W.closest('.section-block').getBoundingClientRect().top) / z), kidIds: kids.map((k) => k.id), kids: kids.map((k) => { const b = k.getBoundingClientRect(); return { dy: Math.round((b.top - wt) / z), w: Math.round(b.width / z) }; }), leftover: !!f.host.querySelector('.grd-children') };
  }, { id: s.id });
  expect(r.why).toEqual([]);
  expect(r.first).toBe(true);
  expect(r.wrap).toEqual({ gfWrap: '40', gap: '40', cssGap: '40px', dir: 'column', bg: 'rgba(0, 0, 0, 0)', free: null, inRow: true });
  expect(r.kidIds).toEqual(s.kidIds);
  expect(r.leftover).toBe(false);
  expect(Math.abs(r.top - s.old.top), `감싼 위끝 ${r.top} vs 옛 ${s.old.top}`).toBeLessThanOrEqual(1);
  s.old.kids.forEach((k, i) => { expect(Math.abs(r.kids[i].dy - k.dy), `자식 ${i} dy`).toBeLessThanOrEqual(1); expect(Math.abs(r.kids[i].w - k.w), `자식 ${i} 폭`).toBeLessThanOrEqual(1); });
  expect(s.errs).toEqual([]);
});

const roundTrip = (page, id, reopen) => page.evaluate(async ({ id, reopen }) => {
  const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { why: f.why };
  if (reopen) { const cv = document.getElementById('canvas'); cv.innerHTML = cv.innerHTML; window.rebindAll({ preserveHistory: true }); }
  const b = window.gfConvertFrameToGrid(document.getElementById(id)); if (!b.ok) return { why: b.why };
  const g = b.block;
  return { why: [], childGap: g.dataset.childGap ?? null, kidIds: [...g.querySelectorAll(':scope > .grd-children > *')].map((k) => k.id),
    wraps: document.querySelectorAll('#canvas [data-gf-wrap]').length, inRow: g.parentElement.classList.contains('row'), rowInSec: g.parentElement.parentElement.classList.contains('section-inner') };
}, { id, reopen });

test('W2 되돌림 왕복 — 자식 id·차례 · childGap 원문 · wrap 0 · row 안', async ({ page }) => {
  const s = await scene(page, 40);
  expect(await roundTrip(page, s.id, false)).toEqual({ why: [], childGap: '40', kidIds: s.kidIds, wraps: 0, inRow: true, rowInSec: true });
  expect(s.errs).toEqual([]);
});

test('W3 childGap 없는 그리드(기본 24) → wrap gap 24 · 되돌리면 childGap 키 없음', async ({ page }) => {
  const s = await scene(page, null);
  const w = await page.evaluate(({ id }) => { const f = window.gfConvertGridToFrame(document.getElementById(id)); const W = f.ok && ((h) => { const w = h && h.parentElement; return w && w.classList.contains('frame-block') && w.dataset.gfWrap !== undefined ? w : null; })(f.host); const out = W ? { gfWrap: W.dataset.gfWrap, gap: W.dataset.gap } : { why: f.why }; if (f.ok) window.gfConvertFrameToGrid(f.host); return out; }, { id: s.id });
  expect(w).toEqual({ gfWrap: '', gap: '24' });
  const s2 = await scene(page, null);
  expect(await roundTrip(page, s2.id, false)).toEqual({ why: [], childGap: null, kidIds: s2.kidIds, wraps: 0, inRow: true, rowInSec: true });
  expect(s.errs).toEqual([]);
});

for (const [name, fn, word] of [
  ['W4 [거절] wrap 안 호스트 앞에 블럭', '(W) => { W.insertBefore(window.makeGapBlock(), W.firstElementChild); }', '감싼 프레임'],
  ['W5 [거절] wrap 배경 바꿈', '(W) => { W.style.background = "#ff0000"; W.dataset.bg = "#ff0000"; }', '감싼 프레임'],
]) test(`${name} — 되돌리기 거절 · DOM 무변`, async ({ page }) => {
  const s = await scene(page, 40);
  const r = await page.evaluate(({ id, fn }) => {
    const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { conv: f.why };
    const W = ((h) => { const w = h && h.parentElement; return w && w.classList.contains('frame-block') && w.dataset.gfWrap !== undefined ? w : null; })(f.host); if (!W) return { conv: ['감싼 프레임 없음'] };
    (0, eval)(fn)(W);
    const html = document.getElementById('canvas').innerHTML; let b, threw = null;
    try { b = window.gfConvertFrameToGrid(f.host); } catch (e) { threw = String(e && e.message); }
    return { threw, ok: b && b.ok, why: ((b && b.why) || []).join(' '), same: document.getElementById('canvas').innerHTML === html };
  }, { id: s.id, fn });
  expect(r.conv).toBeUndefined();
  expect(r.threw).toBe(null);
  expect(r.ok).toBe(false);
  expect(r.why).toContain(word);
  expect(r.same).toBe(true);
  expect(s.errs).toEqual([]);
});

test('W6 [지킴] 자식 없는 그리드 = 감싸기 없음', async ({ page }) => {
  const s = await scene(page, 40, []);
  const r = await page.evaluate(({ id }) => { const f = window.gfConvertGridToFrame(document.getElementById(id)); return { ok: f.ok, wrap: f.ok ? !!((h) => { const w = h && h.parentElement; return w && w.classList.contains('frame-block') && w.dataset.gfWrap !== undefined ? w : null; })(f.host) : null, parent: f.ok ? f.host.parentElement.className : null }; }, { id: s.id });
  expect(r).toEqual({ ok: true, wrap: false, parent: 'section-inner' });
  expect(s.errs).toEqual([]);
});

test('W7 저장·다시 열기 뒤 되돌림 — 왕복 같음', async ({ page }) => {
  const s = await scene(page, 40);
  expect(await roundTrip(page, s.id, true)).toEqual({ why: [], childGap: '40', kidIds: s.kidIds, wraps: 0, inRow: true, rowInSec: true });
  expect(s.errs).toEqual([]);
});
