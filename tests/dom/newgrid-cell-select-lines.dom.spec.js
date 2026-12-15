/* newgrid-cell-select-lines.dom.spec.js — NEWGRID-CELL-SELECT-LOST-01 (현빈 12895 ⑤ · 시트 0.9.15 82행)
 * 칸 선(data-grid-lines · 파생 층 .fg-lines)이 있는 새 그리드에서 그리드를 고른 뒤 칸을 누르면 칸이 안 골린다.
 * 층은 pointer-events:none 이지만 그 안 선 조각이 «고른 프레임 자손 = auto» 규칙을 직접 받아 칸을 덮는다.
 * 대조 = 같은 판 선 없음(눌러 골리는 것 = 선 있는 판과 같아야 한다).
 * ⛔앱 0 · _root-harness. 고정 대기 0.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page, lines) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (lines) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 3 }); const h = document.getElementById(id);
    if (lines) window.frameGridSetLines(h, lines);
    window.rebindAll(); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    /* N1 흔들림 고침(샤샤 261211 · N1-FLAKE-SORT): addSection 의 부드러운 스크롤(block-factory.js sec.scrollIntoView smooth)이 아직 도는 중에 재고 누르면
       #canvas-wrap 이 40px 더 가 칸이 손 밑에서 올라감 → 둘째 클릭이 행 거터(.fg-gutter)에 떨어짐 = 칸 안 골림 · 즉시 스크롤 = 부드러운 스크롤을 끊고 자리를 정함 */
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, cells: [...h.children].filter(window.isFrameGridCell).map(k => k.id) };
  }, lines);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return { errs, ...ids };
}
const picked = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .selected')].filter(e => !e.classList.contains('section-block')).map(e => e.id));
const deselect = (page) => page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; });

/* 칸 하나에 «한 번 → 두 번» 클릭 · 풀고 «한 번 → 더블클릭» — 각 걸음 뒤 골린 것 */
async function pressCell(page, id) {
  const r = await waitStableRect(page, `#${id}`); const x = r.left + r.width / 2, y = r.top + r.height / 2;
  await deselect(page);
  expect(await page.evaluate(({ id, x, y }) => { const k = document.getElementById(id), h = document.elementFromPoint(x, y); return !!h && (h === k || k.contains(h) || h.contains(k)); }, { id, x, y }), '[전제] 누를 점 = 그 칸 줄기(거터·스크롤 밀림 아님)').toBe(true);
  await page.mouse.click(x, y); const c1 = await picked(page);
  await page.mouse.click(x, y); const c2 = await picked(page);
  await deselect(page);
  await page.mouse.click(x, y); await page.mouse.dblclick(x, y); const dbl = await picked(page);
  return { c1, c2, dbl };
}
const BOX = { box: { w: 1, color: '#d1d5db', style: 'solid' } };
const OUTER = { outer: { w: 2, color: '#111111', sides: [true, true, true, true] } };

for (const [name, L] of [['box(칸 테두리 · 현빈 블럭 꼴)', BOX], ['outer(바깥 테두리)', OUTER]]) {
  test(`N1 ${name} — 그리드 고른 뒤 칸 클릭·더블클릭 = 선 없는 판과 같은 것이 골린다 · 고른 동안 선 조각은 누르기를 안 먹는다`, async ({ page }) => {
    const ctl = await scene(page, null);
    const want = await pressCell(page, ctl.cells[0]);
    expect(want.c1, '[대조] 첫 클릭 = 그리드').toEqual([ctl.host]);
    expect(want.c2, '[대조] 두 번째 클릭 = 그리드 아님').not.toEqual([ctl.host]);
    const toCell = (v) => v.map(id => id === ctl.host ? 'HOST' : (id === ctl.cells[0] ? 'CELL' : id));

    const s = await scene(page, L);
    expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll('.fg-lines i').length, s.host), '[전제] 선 조각 있음').toBeGreaterThan(0);
    const got = await pressCell(page, s.cells[0]);
    const map = (v) => v.map(id => id === s.host ? 'HOST' : (id === s.cells[0] ? 'CELL' : id));
    expect({ c1: map(got.c1), c2: map(got.c2), dbl: map(got.dbl) }, '★선 있어도 칸 골림 = 선 없는 판과 같음').toEqual({ c1: toCell(want.c1), c2: toCell(want.c2), dbl: toCell(want.dbl) });

    const pe = await page.evaluate((h) => { const H = document.getElementById(h); window.deselectAll(); H.classList.add('selected'); window._activeFrame = H;
      return [...new Set([...H.querySelectorAll('.fg-lines i')].map(i => getComputedStyle(i).pointerEvents))]; }, s.host);
    expect(pe, '★그리드 고른 동안 선 조각 pointer-events').toEqual(['none']);
    expect(s.errs).toEqual([]);
  });
}

/* R1 지킴 시험 — 고른 그리드 호스트의 칸 위 우클릭 = 호스트 메뉴(Figma 결: 우클릭은 지금 고른 것).
 * 선 고침 전 코드에서도 초록(c109b) = 이미 뜻대로 · 앱 고침 없음 · 선 덮개를 걷은 뒤에도 이 길이 안 깨지게 지킨다. */
/* ★기대 바뀜(현빈 15366 5-3 · f3 ed14436d5 · «옛 그리드로» 메뉴 줄 뺌 · 변환 함수 gfConvertFrameToGrid 남김 · 지디 OK) — «호스트 메뉴» 표지 = 옛 «옛 그리드로» 보임 → 메뉴 열림 + 그 메뉴를 연 블럭 = 호스트(_openBlockContextMenu 둘째 인자 · 부르는 쪽 넷이 부를 때 window 에서 읽음 frame-grid-convert.js) */
const menuShown = (page, h) => page.evaluate((h) => { const m = document.getElementById('block-context-menu');
  return !!m && m.style.display !== 'none' && window.__ctxB === h; }, h);
const spyMenu = (page) => page.evaluate(() => { const o = window._openBlockContextMenu; window.__ctxB = null; window._openBlockContextMenu = function (e, b) { window.__ctxB = b && b.id; return o.apply(this, arguments); }; });
const admin = (page) => page.evaluate(() => { window.__admin = { ...(window.__admin || {}), state: () => ({ isAdmin: true }) }; });

test('R1 선 없는 새 그리드 — 레이어로 호스트 고른 뒤 칸 가운데 우클릭 = 호스트 메뉴 · 호스트 고름 그대로', async ({ page }) => {
  const s = await scene(page, null); await admin(page);
  await page.evaluate((h) => document.getElementById(h)._layerItem.click(), s.host);
  expect(await picked(page), '[전제] 호스트 고름').toEqual([s.host]);
  const r = await waitStableRect(page, `#${s.cells[0]}`);
  await spyMenu(page);
  await page.mouse.click(r.left + r.width / 2, r.top + r.height / 2, { button: 'right' });
  await expect.poll(() => menuShown(page, s.host), { timeout: 5000, message: '★고른 호스트의 칸 우클릭 = 호스트 메뉴(메뉴를 연 블럭 = 호스트)' }).toBe(true);
  expect(await picked(page), '★고름 = 호스트 그대로(칸으로 안 옮김)').toEqual([s.host]);
  expect(s.errs).toEqual([]);
});
