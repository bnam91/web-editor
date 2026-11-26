/* gf-convert-gif.dom.spec.js — «그리드 GIF 효과»(신호등 · data-anim-fx/anim-step · grid-step.js) 거절 → 바꿈(대성 «시작» · 15 GRIDSTEP 머지 262cd6d22 뒤).
 * 프레임 그리드 호스트도 신호등이다(animation-engine.js _mkOf → 'step' · grid-step.js _cellsOf = 칸 프레임 행 우선) ⇒ 효과 키를 호스트로 실어 가고 되돌릴 때 옛 블럭으로.
 * G1 왕복 — 바꿈 뒤 호스트 키 = 옛 키 · 미리보기 칸 차례(window.stepPrepare 칸 사각형 차례) 같음 · 되돌림 키 같음
 * G2 음성 — 옛 그리드 GIF 그대로 동작(되돌린 옛 블럭의 readStepState·stepPlan 길이 = 처음과 같음)
 * G3 프레임 그리드에서 효과 바꾼 뒤(setStepAnim · animFx) 되돌림 = 바뀐 값이 옛 블럭으로
 * G4 합친 칸(가로 2 · 세로 2 각 하나) — 옛 _cellsOf(DOM 순) vs 프레임(gr·gc 순) 칸 차례 같음 · 숨은 칸 안 낌(9−2=7) · 되돌림 왕복 차례 같음(대성 261126)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-gif.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text) => ({ type, text });
const OPTS = { cols: [{ width: 1, lines: [T('h3', '첫째')] }, { width: 1, lines: [T('h3', '둘째')] }, { width: 1, lines: [T('h3', '셋째')] }],
  rows: [{ height: 'auto' }, { height: 'auto' }], cells: [[{}, {}, {}], [{ lines: [T('body', '넷째')] }, { lines: [T('body', '다섯째')] }, { lines: [T('body', '여섯째')] }]], gap: 16 };
const GIF = { animFx: 'step-pop', animStep: JSON.stringify({ dwell: 1.2, past: 'on' }) };
async function scene(page, opts = OPTS, merges = null) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ({ o, GIF, merges }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    const { block } = window.addGridBlock(o);
    Object.assign(block.dataset, GIF); if (merges) block.dataset.merges = JSON.stringify(merges); window.renderGridBlock(block);
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    return block.id;
  }, { o: opts, GIF, merges });
  return { errs, id };
}
const KEYS = ['animFx', 'animStep', 'animGif', 'animGifGrow'];
const SRC = `({
  keys: (e) => ${JSON.stringify(KEYS)}.map((k) => e.dataset[k] ?? null),
  order: async (e) => { e._stepBase = null; const S = await window.stepPrepare(e); const bw = S.bw || 1; return (S.cells || []).map((c) => [c.x, c.y, c.w, c.h].map((v) => Math.round(v * 100 / bw))); },
  play: (e) => { const st = window.readStepState(e); const p = window.stepPlan(e); return [st.fx, JSON.stringify(st.anim), Math.round(p.duration)]; },
})`;

test('G1 왕복 — 호스트 효과 키 = 옛 키 · 미리보기 칸 차례 같음 · 되돌림 키 같음', async ({ page }) => {
  const { errs, id } = await scene(page);
  const r = await page.evaluate(async ({ id, SRC }) => {
    const H = (0, eval)(SRC), b = document.getElementById(id);
    const k0 = H.keys(b), o0 = await H.order(b);
    const f = window.gfConvertGridToFrame(b); if (!f.ok) return { why: f.why };
    const k1 = H.keys(f.host), o1 = await H.order(f.host);
    const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why };
    return { why: [], k0, k1, k2: H.keys(back.block), o0, o1 };
  }, { id, SRC });
  expect(r.why).toEqual([]);
  expect(r.k1).toEqual(r.k0);
  expect(r.k2).toEqual(r.k0);
  expect(r.o1.length).toBe(6);
  r.o0.forEach((c, i) => c.forEach((v, j) => expect(Math.abs(v - r.o1[i][j]), `칸 ${i} 차례·자리 ${c} ≠ ${r.o1[i]}`).toBeLessThanOrEqual(1)));
  expect(errs).toEqual([]);
});

test('G2 음성 — 옛 그리드 GIF 그대로 동작(되돌린 옛 블럭의 효과·움직임·한 바퀴 길이 = 처음)', async ({ page }) => {
  const { errs, id } = await scene(page);
  const r = await page.evaluate(async ({ id, SRC }) => {
    const H = (0, eval)(SRC), b = document.getElementById(id);
    await H.order(b); const p0 = H.play(b);
    const f = window.gfConvertGridToFrame(b); if (!f.ok) return { why: f.why };
    const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why };
    await H.order(back.block);
    return { why: [], p0, p1: H.play(back.block) };
  }, { id, SRC });
  expect(r.why).toEqual([]);
  expect(r.p1).toEqual(r.p0);
  expect(errs).toEqual([]);
});

test('G3 프레임 그리드에서 효과 바꾼 뒤 되돌림 — 바뀐 효과·움직임이 옛 블럭으로', async ({ page }) => {
  const { errs, id } = await scene(page);
  const r = await page.evaluate(({ id, SRC }) => {
    const H = (0, eval)(SRC);
    const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { why: f.why };
    f.host.dataset.animFx = 'step-outline'; window.setStepAnim(f.host, { dwell: 2 });
    const want = H.keys(f.host);
    const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why };
    return { why: [], want, got: H.keys(back.block) };
  }, { id, SRC });
  expect(r.why).toEqual([]);
  expect(r.want[0]).toBe('step-outline');
  expect(r.got).toEqual(r.want);
  expect(errs).toEqual([]);
});

const OPTS3 = { cols: [1, 2, 3].map((i) => ({ width: 1, lines: [T('h3', `열${i}`)] })), rows: [{ height: 'auto' }, { height: 'auto' }, { height: 'auto' }],
  cells: [[{}, {}, {}], [0, 1, 2].map((c) => ({ lines: [T('body', `2행${c}`)] })), [0, 1, 2].map((c) => ({ lines: [T('body', `3행${c}`)] }))], gap: 16 };
test('G4 합친 칸(가로 2 · 세로 2) — 칸 차례 같음 · 숨은 칸 안 낌 · 되돌림 왕복 차례 같음', async ({ page }) => {
  const { errs, id } = await scene(page, OPTS3, [{ r: 0, c: 0, rs: 1, cs: 2 }, { r: 1, c: 2, rs: 2, cs: 1 }]);
  const r = await page.evaluate(async ({ id, SRC }) => {
    const H = (0, eval)(SRC), b = document.getElementById(id);
    const o0 = await H.order(b);
    const f = window.gfConvertGridToFrame(b); if (!f.ok) return { why: f.why };
    const o1 = await H.order(f.host);
    const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why };
    return { why: [], o0, o1, o2: await H.order(back.block), k: H.keys(back.block)[0] };
  }, { id, SRC });
  expect(r.why).toEqual([]);
  expect([r.o0.length, r.o1.length, r.o2.length]).toEqual([7, 7, 7]);
  const near = (a, b, tag) => a.forEach((c, i) => c.forEach((v, j) => expect(Math.abs(v - b[i][j]), `${tag} 칸 ${i} ${c} ≠ ${b[i]}`).toBeLessThanOrEqual(1)));
  near(r.o0, r.o1, '변환');
  near(r.o0, r.o2, '되돌림');
  expect(r.k).toBe('step-pop');
  expect(errs).toEqual([]);
});
