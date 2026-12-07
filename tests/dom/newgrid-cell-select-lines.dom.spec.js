/* newgrid-cell-select-lines.dom.spec.js — NEWGRID-CELL-SELECT-LOST-01 (현빈 12895 ⑤ · 시트 0.9.15 82행)
 * 칸 선(data-grid-lines · 파생 층 .fg-lines)이 있는 새 그리드에서 그리드를 고른 뒤 칸을 누르면 칸이 안 골린다.
 * 층은 pointer-events:none 이지만 그 안 선 조각이 «고른 프레임 자손 = auto» 규칙을 직접 받아 칸을 덮는다.
 * 대조 = 같은 판 선 없음(눌러 골리는 것 = 선 있는 판과 같아야 한다).
 * ⛔앱 0 · _root-harness. 고정 대기 0.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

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
    return { host: id, cells: [...h.children].filter(window.isFrameGridCell).map(k => k.id) };
  }, lines);
  return { errs, ...ids };
}
const picked = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .selected')].filter(e => !e.classList.contains('section-block')).map(e => e.id));
const deselect = (page) => page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; });

/* 칸 하나에 «한 번 → 두 번» 클릭 · 풀고 «한 번 → 더블클릭» — 각 걸음 뒤 골린 것 */
async function pressCell(page, id) {
  const r = await waitStableRect(page, `#${id}`); const x = r.left + r.width / 2, y = r.top + r.height / 2;
  await deselect(page);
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

/* R — 고른 그리드 호스트의 칸 위 우클릭 = 호스트 메뉴(지디 (가) · Figma 결: 우클릭은 지금 고른 것) · 칸 안 블럭을 고른 뒤 우클릭은 그 블럭 그대로.
 * 선 고침 뒤 M2(gf-convert-menu)가 선 덮개 없이 칸에 맞아 «옛 그리드로»가 숨던 것 — 선 없는 호스트에서도 같은 꼴. */
const menuShown = (page) => page.evaluate(() => { const m = document.getElementById('block-context-menu'), e = document.getElementById('bcm-gf-to-grid');
  return !!m && m.style.display !== 'none' && !!e && getComputedStyle(e).display !== 'none'; });
const admin = (page) => page.evaluate(() => { window.__admin = { ...(window.__admin || {}), state: () => ({ isAdmin: true }) }; });
const closeMenu = (page) => page.evaluate(() => { const m = document.getElementById('block-context-menu'); if (m) m.style.display = 'none'; });

test('R1 선 없는 새 그리드 — 레이어로 호스트 고른 뒤 칸 가운데 우클릭 = «옛 그리드로» 보임 · 호스트 고름 그대로', async ({ page }) => {
  const s = await scene(page, null); await admin(page);
  await page.evaluate((h) => document.getElementById(h)._layerItem.click(), s.host);
  expect(await picked(page), '[전제] 호스트 고름').toEqual([s.host]);
  const r = await waitStableRect(page, `#${s.cells[0]}`);
  await page.mouse.click(r.left + r.width / 2, r.top + r.height / 2, { button: 'right' });
  await expect.poll(() => menuShown(page), { timeout: 5000, message: '★고른 호스트의 칸 우클릭 = 호스트 메뉴(옛 그리드로)' }).toBe(true);
  expect(await picked(page), '★고름 = 호스트 그대로(칸으로 안 옮김)').toEqual([s.host]);
  expect(s.errs).toEqual([]);
});

test('R2 칸 안 블럭을 고른 뒤 그 블럭 우클릭 = 그 블럭 고름 그대로 · «옛 그리드로» 안 보임', async ({ page }) => {
  const s = await scene(page, null); await admin(page);
  await page.evaluate((c) => { const k = document.getElementById(c), g = document.createElement('div'); g.className = 'gap-block'; g.dataset.type = 'gap'; g.style.height = '80px'; k.appendChild(g); window.rebindAll(); window.deselectAll(); }, s.cells[0]);
  const r = await waitStableRect(page, `#${s.cells[0]}`); const x = r.left + r.width / 2, y = r.top + r.height / 2;
  await page.mouse.click(x, y); await page.mouse.click(x, y);
  const inner = await picked(page);
  expect(inner.length === 1 && inner[0] !== s.host, '[전제] 두 번째 클릭 = 호스트 아닌 것 하나').toBe(true);
  await closeMenu(page);
  await page.mouse.click(x, y, { button: 'right' });
  await expect.poll(() => page.evaluate(() => document.getElementById('block-context-menu')?.style.display), { timeout: 5000, message: '[전제] 메뉴 열림' }).not.toBe('none');
  expect(await menuShown(page), '★칸 안 고른 것 우클릭 = 호스트 메뉴 아님').toBe(false);
  expect(await picked(page), '★고름 그대로').toEqual(inner);
  expect(s.errs).toEqual([]);
});
