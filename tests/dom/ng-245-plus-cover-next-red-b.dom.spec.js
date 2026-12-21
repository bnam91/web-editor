/* ng-245-plus-cover-next-red-b.dom.spec.js — #245 rc-5 ② 아래 ＋ 가 바로 아래 블럭 가운데를 덮음(빨 먼저) · 지디 판 261222 · 탑-b · imac-탑-b-빨 · 앱 0 · 바탕 662d953e1
 *   결함: 아래 ＋(화면 18px · 프레임 아래 변 +6 고정)가 배율이 작을 때 바로 아래 블럭 가운데를 덮음 → 그 블럭 맨 클릭 = 프레임이 그리드로 바뀜(근거 rp-441 R3 · 배율 40)
 *   바라는 꼴: 아래 ＋ 자리가 바로 아래 블럭 «가운데 점»을 덮을 때만 숨음 · 풀리면 다시 뜸 · 우측 ＋ 손 0
 *   N1 ★배율 40 · 바로 아래 붙은 본문 한 줄 = 아래 ＋ 숨음 · 우측 ＋ 보임 · 블럭 가운데 진짜 맨 클릭 = 그 블럭 고름 · 그리드 0
 *   N2 ★같은 장면 배율 40 → 100 → 40 = 숨음 → 뜸(프레임 가운데 · 변 +6) → 숨음(다시 고르지 않음)
 *   N3 [지킴] 배율 40 · 프레임 뒤가 갭뿐 = 아래 ＋ 보임
 *   N4 ★배율 40 · 부모 프레임 안 마지막 프레임 + 부모 밖 바로 아래 블럭 = 아래 ＋ 숨음 · 우측 ＋ 보임
 *   기록(단언 = 장면 전제만): 배율 25·40·100·200 붙은 본문 한 줄의 겹친 px·보임 — 100·200 에 남는 겹침 = 이번에 안 고치는 알려진 결함
 *   보임 = display·visibility 둘 다 + 그 점의 실제 요소가 그 ＋ · 숨음 = 그 점에 ＋ 없음 + 안 보이는 꼴(요소를 떼어도 숨음)
 *   덮음 전제는 ＋ 요소가 아니라 프레임 변에서 셈(고친 뒤 ＋ 가 없어도 같은 장면인지 가름) · 진짜 마우스 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
require('./_ng-admin.js');
const SIZE = 18, OFF = 6;   // ＋ 지름 · 변에서 띄움(화면 px)
const frames2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* 섹션 = [프레임 fA(글 하나 · 스택)] + 바로 아래(text = 본문 한 줄 tBelow · gap = 갭 gBelow) · nested = fA 를 부모 스택 프레임 fP 의 마지막 자식으로 */
async function scene(page, { below, nested = false }) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async ({ below, nested }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'), inner = sec.querySelector('.section-inner');
    const top = (e) => { let u = e; while (u.parentElement && u.parentElement !== inner) u = u.parentElement; return u; };
    const toSec = () => { window.deselectAll(); window._activeFrame = null; window.selectSection(sec); };
    const fresh = (sel, add) => { const pre = new Set(sec.querySelectorAll(sel)); add(); return [...sec.querySelectorAll(sel)].find((e) => !pre.has(e) && !e.dataset.textFrame); };
    const stack = (id) => { toSec(); const f = fresh('.frame-block', () => window.addFrameBlock()); f.id = id; window._activeFrame = f;
      const t = fresh('.text-block', () => window.addTextBlock('body', { content: id })); const u = t.closest('.frame-block[data-text-frame="true"]') || t; if (!f.contains(u)) f.appendChild(u);
      if (f.dataset.freeLayout === 'true') window.__convertFreeLayoutToStack?.(f); f.style.minHeight = ''; delete f.dataset.height; return f; };   // rp-441 장면 꼴(Free 높이 바닥 걷음)
    let outer = stack(nested ? 'fP' : 'fA');
    if (nested) { const f = stack('fA'); outer.appendChild(f); outer.style.paddingBottom = '0px'; }
    toSec();
    let b;
    if (below === 'text') { b = fresh('.text-block', () => window.addTextBlock('body', { content: '아래 한 줄' })); b.id = 'tBelow'; }
    else { b = fresh('.gap-block', () => window.addGapBlock(200)); b.id = 'gBelow'; }
    [...inner.children].forEach((e) => { if (e !== top(outer) && e !== top(b)) e.remove(); });   // 둘 사이·뒤에 다른 것 0
    if (top(outer).nextElementSibling !== top(b)) top(outer).after(top(b));
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return { b: b.id, stack: document.getElementById('fA').dataset.freeLayout !== 'true', last: !nested || outer.lastElementChild.id === 'fA' };
  }, { below, nested });
  expect({ stack: s.stack, last: s.last }, '[전제] 스택 프레임 · (부모 있으면) 마지막 자식').toEqual({ stack: true, last: true });
  return { errs, b: s.b };
}
async function zoomTo(page, z) {
  await page.evaluate((z) => window.applyZoom(z), z); await waitZoomSettled(page, z);
  await page.evaluate(() => document.getElementById('fA').scrollIntoView({ block: 'center', behavior: 'instant' }));
  /* addSection 의 부드러운 굴림이 늦게 끝날 수 있음 → 프레임 자리 두 장 연속 같을 때까지 */
  await expect.poll(() => page.evaluate(async () => { const q = () => JSON.stringify(document.getElementById('fA').getBoundingClientRect()); const a = q();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return a === q(); }), { message: '[전제] 굴림 멎음' }).toBe(true);
  await frames2(page);
}
const pickFrame = async (page) => {   // 스택 프레임 = 캔버스 누름으로 안 골라짐 → 앱 고름 문(rp-441 frameSel 과 같음)
  await page.evaluate(() => { const f = document.getElementById('fA'); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.hideFrameHandles?.(); window.showFrameHandles?.(f); });
  await frames2(page);
};
/* want = 프레임 변에서 센 아래 ＋ 상자 · covers = 그 상자가 아래 블럭 가운데 점을 품음 · overlap = 세로로 겹친 화면 px */
const look = (page, b) => page.evaluate(({ b, SIZE, OFF }) => {
  const F = document.getElementById('fA'), f = F.getBoundingClientRect(), B = document.getElementById(b).getBoundingClientRect(), r2 = (n) => +n.toFixed(2);
  const want = { left: f.left + f.width / 2 - SIZE / 2, top: f.bottom + OFF }, mid = { x: B.left + B.width / 2, y: B.top + B.height / 2 };
  const one = (dir, x, y) => { const e = document.querySelector(`#ss-handles-overlay .fg-to-grid[data-dir="${dir}"]`), cs = e && getComputedStyle(e), r = e && e.getBoundingClientRect();
    const hit = document.elementFromPoint(x, y), onPlus = !!hit?.closest?.('.fg-to-grid');
    const css = !!e && cs.display !== 'none' && cs.visibility === 'visible' && r.width > 0;
    return { css, onPlus, at: hit ? (hit.id || String(hit.className).slice(0, 30)) : null, state: css && onPlus && hit.closest('.fg-to-grid') === e ? '보임' : !css && !onPlus ? '숨음' : '어긋남', dx: css ? r2(r.left - want.left) : null, off: css ? r2(r.top - f.bottom) : null }; };
  return { sel: F.classList.contains('selected'), gap: r2(B.top - f.bottom), h: r2(B.height), mid,
    covers: mid.x >= want.left && mid.x <= want.left + SIZE && mid.y >= want.top && mid.y <= want.top + SIZE,
    overlap: r2(Math.max(0, Math.min(B.bottom, want.top + SIZE) - Math.max(B.top, want.top))),
    down: one('down', want.left + SIZE / 2, want.top + SIZE / 2), right: one('right', f.right + OFF + SIZE / 2, f.top + f.height / 2) };
}, { b, SIZE, OFF });
function premise(g, { covers, what }) {
  expect({ sel: g.sel, attached: Math.abs(g.gap) <= 1, covers: g.covers }, `[전제] ${what} · 프레임 고름 · 바로 아래 붙음 · ＋ 자리가 블럭 가운데 덮음=${covers} ${JSON.stringify(g)}`).toEqual({ sel: true, attached: true, covers });
}

test('N1 ★배율 40 · 바로 아래 본문 한 줄 = 아래 ＋ 숨음 · 우측 ＋ 보임 · 블럭 가운데 맨 클릭 = 그 블럭 고름 · 그리드 0', async ({ page }) => {
  const s = await scene(page, { below: 'text' });
  await zoomTo(page, 40); await pickFrame(page);
  const g = await look(page, s.b); console.log('[N1]', JSON.stringify(g));
  premise(g, { covers: true, what: '배율 40' });
  expect(g.right.state, '[전제] 우측 ＋ 보임(지금도 · 고친 뒤도)').toBe('보임');
  expect.soft(g.down.state, '★N1 아래 ＋ 숨음').toBe('숨음');
  await page.mouse.click(g.mid.x, g.mid.y); await frames2(page);
  const r = await page.evaluate((b) => { const e = document.getElementById(b); return { below: !!e.closest('.selected:not(.section-block)'), frame: !!document.getElementById('fA')?.classList.contains('selected'), grids: document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length }; }, s.b);
  expect.soft(r, '★N1 블럭 가운데 맨 클릭 = 그 블럭 고름 · 프레임 풀림 · 그리드 0').toEqual({ below: true, frame: false, grids: 0 });
  expect(s.errs).toEqual([]);
});
test('N2 ★배율 40 → 100 → 40 = 아래 ＋ 숨음 → 뜸(가운데 · 변 +6) → 숨음', async ({ page }) => {
  const s = await scene(page, { below: 'text' });
  await zoomTo(page, 40); await pickFrame(page);
  const a = await look(page, s.b); await zoomTo(page, 100); const b = await look(page, s.b); await zoomTo(page, 40); const c = await look(page, s.b);
  console.log('[N2]', JSON.stringify({ a, b, c }));
  premise(a, { covers: true, what: '첫 배율 40' }); premise(b, { covers: false, what: '배율 100' }); premise(c, { covers: true, what: '다시 배율 40' });
  expect.soft(a.down.state, '★N2 첫 배율 40 = 숨음').toBe('숨음');
  expect.soft({ state: b.down.state, mid: Math.abs(b.down.dx ?? NaN) <= 1, off: Math.abs((b.down.off ?? NaN) - OFF) <= 1 }, `N2 배율 100 = 뜸 · 프레임 가운데 · 변 +6 ${JSON.stringify(b.down)}`).toEqual({ state: '보임', mid: true, off: true });
  expect.soft(c.down.state, '★N2 다시 배율 40 = 숨음').toBe('숨음');
  expect.soft([a, b, c].map((x) => x.right.state), 'N2 우측 ＋ = 내내 보임').toEqual(['보임', '보임', '보임']);
  expect(s.errs).toEqual([]);
});
test('N3 [지킴] 배율 40 · 프레임 뒤가 갭뿐 = 아래 ＋ 보임', async ({ page }) => {
  const s = await scene(page, { below: 'gap' });
  await zoomTo(page, 40); await pickFrame(page);
  const g = await look(page, s.b); console.log('[N3]', JSON.stringify(g));
  expect({ sel: g.sel, attached: Math.abs(g.gap) <= 1, over: g.overlap }, `[전제] 프레임 고름 · 갭이 바로 아래 · ＋ 자리가 통째 갭 위 ${JSON.stringify(g)}`).toEqual({ sel: true, attached: true, over: SIZE });
  expect([g.down.state, g.right.state], 'N3 아래·우측 ＋ 보임').toEqual(['보임', '보임']);
  expect(s.errs).toEqual([]);
});
test('N4 ★배율 40 · 부모 프레임 안 마지막 프레임 + 부모 밖 바로 아래 블럭 = 아래 ＋ 숨음 · 우측 ＋ 보임', async ({ page }) => {
  const s = await scene(page, { below: 'text', nested: true });
  await zoomTo(page, 40); await pickFrame(page);
  const g = await look(page, s.b); console.log('[N4]', JSON.stringify(g));
  premise(g, { covers: true, what: '배율 40 · 부모 안 마지막' });
  expect(await page.evaluate((b) => !document.getElementById('fP').contains(document.getElementById(b)), s.b), '[전제] 아래 블럭 = 부모 밖').toBe(true);
  expect(g.right.state, '[전제] 우측 ＋ 보임').toBe('보임');
  expect(g.down.state, '★N4 아래 ＋ 숨음').toBe('숨음');
  expect(s.errs).toEqual([]);
});
test('기록 배율 25·40·100·200 · 붙은 본문 한 줄 겹친 px · 보임(겹침 단언 0)', async ({ page }) => {
  const s = await scene(page, { below: 'text' }); const out = {};
  for (const z of [25, 40, 100, 200]) { await zoomTo(page, z); await pickFrame(page); const g = await look(page, s.b);
    expect(g.sel, `[전제] 배율 ${z} 프레임 고름`).toBe(true);
    out[z] = { 블럭높이: g.h, 틈: g.gap, 겹친px: g.overlap, 가운데덮음: g.covers, 아래: g.down.state, 우측: g.right.state }; }
  console.log('[기록]', JSON.stringify(out));
  expect(s.errs).toEqual([]);
});
