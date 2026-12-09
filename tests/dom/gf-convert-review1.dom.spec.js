/* gf-convert-review1.dom.spec.js — 변환기 독립 리뷰 1라운드(지디 261126 · REVIEW-gf-convert-r1-261126.md) 재현.
 * ★1 숨은 칸(합친 칸 아래 옛 줄)이 트랙 옮김(예A)·풀기 뒤 끌어 넣기(예B)·행 지움 뒤 엉뚱한 칸을 덮거나 던짐 → 되돌리기 거절 · DOM 무변 · 예외 0
 * ★2 GIF 효과(data-anim-fx · grid-step.js) 든 그리드 → 변환 거절 · DOM 무변
 * 4 바꿔치기 뒤 던짐(rebindAll 주입) → ok:false · 옛 블럭/호스트 그대로 · 문서에 반쪽 0
 * 5 id 지킴(옛 블럭 id → 호스트 · 되돌리면 그 id) · 3 옛 렌더 줄 요소가 모자라면 거절 · 6 호스트 바로 아래 칸 아닌 블럭 → 되돌리기 거절
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-review1.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text, x) => ({ type, text, ...x });
const OPTS = { cols: [{ width: 1, lines: [T('h2', '합친 칸')] }, { width: 1, lines: [T('body', '오른 위')] }],
  rows: [{ height: 'auto' }, { height: 'auto' }], cells: [[{}, {}], [{ lines: [T('body', '숨은 옛 줄')] }, { lines: [T('body', '오른 아래 글')] }]], gap: 16 };
async function scene(page, ds) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ({ o, ds }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    const { block } = window.addGridBlock(o);
    Object.assign(block.dataset, ds); window.renderGridBlock(block);
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    return block.id;
  }, { o: OPTS, ds });
  return { errs, id };
}
const MERGED = { merges: JSON.stringify([{ r: 0, c: 0, rs: 2, cs: 1 }]) };
/* 바꾼 뒤 host 에 손을 대고(fn 문자열) 되돌리기 — 결과·예외·DOM 무변 */
const revAfter = (page, id, fnSrc) => page.evaluate(({ id, fnSrc }) => {
  const f = window.gfConvertGridToFrame(document.getElementById(id)); if (!f.ok) return { conv: f.why };
  const host = f.host; (0, eval)(fnSrc)(host);
  const html = host.outerHTML; let r, threw = null;
  try { r = window.gfConvertFrameToGrid(host); } catch (e) { threw = String(e && e.message); }
  return { threw, ok: r && r.ok, why: ((r && r.why) || []).join(' '), same: host.isConnected && host.outerHTML === html };
}, { id, fnSrc });

for (const [name, fn] of [
  ['예A 0열을 1열로 옮김', '(h) => window.frameGridMoveTrack(h, "col", 0, 1)'],
  ['예B 풀기 뒤 빈 칸에 글 블럭 끌어 넣기', '(h) => { const k = [...h.children].find((e) => e.dataset.gridCell === "true" && e.dataset.grs === "2"); window.frameGridUnmerge(k); const free = [...h.children].find((e) => e.dataset.gridCell === "true" && e.dataset.gr === "1" && e.dataset.gc === "0"); const tb = [...h.querySelectorAll("[data-text-frame]")].pop(); free.appendChild(tb); }'],
  ['둘째 행 지움', '(h) => window.frameGridRemoveTrack(h, "row", 1)'],
]) {
  test(`P1 ★1 ${name} — 되돌리기 거절 · 예외 0 · DOM 무변`, async ({ page }) => {
    const { errs, id } = await scene(page, MERGED);
    const r = await revAfter(page, id, fn);
    expect(r.conv).toBeUndefined();
    expect(r.threw).toBe(null);
    expect(r.ok).toBe(false);
    expect(r.why).toContain('숨은 칸');
    expect(r.same).toBe(true);
    expect(errs).toEqual([]);
  });
}

test('P2 ★2 GIF 효과 든 그리드 — (15 GRIDSTEP 뒤 규칙 뒤집음) 바꿈 · 효과 키가 호스트로(앞 판 «거절» 은 조용히 버리지 않으려던 것 · 이제 실어 감 · 왕복은 gf-convert-gif)', async ({ page }) => {
  const { errs, id } = await scene(page, { animFx: 'step-fill' });
  const r = await page.evaluate((id) => { const x = window.gfConvertGridToFrame(document.getElementById(id)); return { ok: x.ok, why: (x.why || []).join(' '), fx: x.host ? x.host.dataset.animFx : null }; }, id);
  expect(r.why).toBe('');
  expect([r.ok, r.fx]).toEqual([true, 'step-fill']);
  expect(errs).toEqual([]);
});

test('P3 4 바꿔치기 뒤 던짐(rebindAll 주입) — 양쪽 다 ok:false · 옛 것이 그 자리에 그대로 · 반쪽 0', async ({ page }) => {
  const { id } = await scene(page, {});
  const r = await page.evaluate((id) => {
    const b = document.getElementById(id), html = b.outerHTML, orig = window.rebindAll;
    window.rebindAll = () => { throw new Error('주입'); };
    let x, y, threw = null;
    try { x = window.gfConvertGridToFrame(b); } catch (e) { threw = String(e.message); }
    window.rebindAll = orig;
    const backFwd = { threw, ok: x && x.ok, why: ((x && x.why) || []).join(' '), same: !!document.getElementById(id) && document.getElementById(id).outerHTML === html, hosts: document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length };
    const f = window.gfConvertGridToFrame(document.getElementById(id)); const hh = f.host.outerHTML;
    window.rebindAll = () => { throw new Error('주입'); };
    threw = null; try { y = window.gfConvertFrameToGrid(f.host); } catch (e) { threw = String(e.message); }
    window.rebindAll = orig;
    return { fwd: backFwd, rev: { threw, ok: y && y.ok, same: f.host.isConnected && f.host.outerHTML === hh, grids: document.querySelectorAll('#canvas .grid-block').length } };
  }, id);
  expect(r.fwd).toEqual({ threw: null, ok: false, why: expect.stringContaining('바꾸는 중 오류'), same: true, hosts: 0 });
  expect(r.rev).toEqual({ threw: null, ok: false, same: true, grids: 0 });
});

test('P4 5 id 지킴 — 호스트 = 옛 블럭 id · 되돌리면 그 id', async ({ page }) => {
  const { errs, id } = await scene(page, {});
  const r = await page.evaluate((id) => { const f = window.gfConvertGridToFrame(document.getElementById(id)); const hid = f.host.id; const b = window.gfConvertFrameToGrid(f.host); return [hid, b.block && b.block.id]; }, id);
  expect(r).toEqual([id, id]);
  expect(errs).toEqual([]);
});

test('P5 3 옛 렌더 줄 요소가 모자람 — 줄 조용히 빠짐 대신 거절 · DOM 무변', async ({ page }) => {
  const { errs, id } = await scene(page, {});
  const r = await page.evaluate((id) => { const b = document.getElementById(id); b.querySelector('.grd-cell [data-line]').remove(); const html = b.outerHTML, x = window.gfConvertGridToFrame(b);
    return { ok: x.ok, why: (x.why || []).join(' '), same: b.isConnected && b.outerHTML === html }; }, id);
  expect(r.ok).toBe(false);
  expect(r.why).toContain('줄 요소');
  expect(r.same).toBe(true);
  expect(errs).toEqual([]);
});

test('P6 6 호스트 바로 아래 칸 아닌 블럭 — 되돌리기 거절 · DOM 무변', async ({ page }) => {
  const { errs, id } = await scene(page, {});
  const r = await revAfter(page, id, '(h) => { const d = document.createElement("div"); d.className = "image-block"; h.appendChild(d); }');
  expect(r.threw).toBe(null);
  expect(r.ok).toBe(false);
  expect(r.why).toContain('칸 밖 블럭');
  expect(r.same).toBe(true);
  expect(errs).toEqual([]);
});
