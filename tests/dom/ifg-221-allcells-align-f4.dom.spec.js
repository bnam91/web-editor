/* ifg-221-allcells-align-f4 — #221 T1-495-37-INFOG-HV-ALLCELLS-ALIGN-01 인포그래픽 Layout all cells 정렬 = 동작 버그(탑 261216 · 지디 판 · 고칠 손 jihye-탑-h · 앱 0 · 바탕 train 9074159cd)
 *   재현 표 = srv REPRO-221-9074159cd-f4.md · 장면 = 섹션 + addInfographicBlock(3×3) · 블럭만 고름 · Target(#grd-target) 진짜 «All cells»
 *   글 자리 = 첫 칸 첫 글 노드 Range 사각(블럭 기준 · 화면 px 아님 = 블럭 왼위 뺀 차)
 *   G0 [지킴] 기본 대상 «Grid block» = Horizontal·Vertical 고르개 disabled + title «Locked: target is the grid block»(★기대 바뀜 #322 영어화 · prop-grid.js:4171 _GRD_DIM_WHY)
 *   H1 [빨] Horizontal left/center/right = 칸 글 computed text-align 이 그 값 · 글 가로 자리 left < center < right
 *   V1 [빨] Vertical top/middle/bottom = 글 세로 자리 top < middle < bottom(★장면: 1행 Row height 400 뒤 · 지디 #443 판 261220)
 *   U1 [지킴 · 바탕 초 — 첫 고름 +2 는 저장 파일 아닌 고름 순서 탓일 수 · 따로 안 잡음] 고름 한 번 = 이력 한 칸(+1) · ⌘Z 한 번 = 고르기 전(데이터·글 자리 같음)
 *   DC [지킴] 고른 값 = 칸 데이터·저장 바이트에 들어감(지금 초)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, all = true) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b = window.addInfographicBlock(); b.id = 'gI'; window.deselectAll(); window.selectBlock(b.id); });
  await page.waitForFunction(() => !!document.getElementById('grd-cellall-align')?.getClientRects().length, null, { timeout: 5000 }).catch(() => {}); await f2(page);
  if (all) {
    await page.locator('#panel-right #grd-target').selectOption('all'); await f2(page);
    expect(await page.evaluate(() => [document.getElementById('grd-target')?.value, document.getElementById('grd-cellall-align')?.disabled, document.getElementById('grd-cellall-valign')?.disabled]), '[전제] 대상 All cells · 두 고르개 풀림').toEqual(['all', false, false]);
  }
  return errs;
}
const look = (page) => page.evaluate(() => { const b = document.getElementById('gI'), br = b.getBoundingClientRect(), cell = b.querySelector('.grd-cell');
  const w = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) }); const n = w.nextNode();
  const r = document.createRange(); r.selectNodeContents(n); const q = r.getBoundingClientRect(), tip = window.getHistoryTip?.();
  return { x: Math.round(q.left - br.left), y: Math.round(q.top - br.top), ta: getComputedStyle(n.parentElement).textAlign, pos: tip ? tip.pos : -1, data: JSON.stringify(b.dataset) }; });
const pick = async (page, id, v) => { await page.locator('#panel-right #' + id).selectOption(v); await f2(page); };
test('G0 [지킴] #221 기본 대상 Grid block = 두 고르개 막힘 + 까닭', async ({ page }) => {
  const errs = await scene(page, false);
  expect(await page.evaluate(() => ['grd-cellall-align', 'grd-cellall-valign'].map((id) => { const e = document.getElementById(id); return [e.disabled, e.getAttribute('aria-disabled'), e.title]; })), '[지킴] Grid block 대상 막힘')
    .toEqual([[true, 'true', 'Locked: target is the grid block'], [true, 'true', 'Locked: target is the grid block']]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('H1 [빨] #221 All cells Horizontal left/center/right = 칸 글 text-align · 가로 자리 바뀜', async ({ page }) => {
  const errs = await scene(page);
  const out = {};
  for (const v of ['left', 'center', 'right']) { await pick(page, 'grd-cellall-align', v); out[v] = await look(page); }
  const TA = { left: ['left', 'start'], center: ['center'], right: ['right', 'end'] };
  expect({ ta: Object.entries(out).every(([v, o]) => TA[v].includes(o.ta)), order: out.left.x < out.center.x - 2 && out.center.x < out.right.x - 2 },
    `#221 H1 Horizontal(글 text-align·x: ${Object.entries(out).map(([v, o]) => `${v} ${o.ta} ${o.x}`).join(' · ')})`).toEqual({ ta: true, order: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('V1 [빨] #221 All cells Vertical top/middle/bottom = 글 세로 자리 바뀜', async ({ page }) => {
  /* ★장면 갈음(탑 판 ⓐ · f9 탐침 261220): 행 높이 auto = 남는 높이 0 → 세로 정렬이 먹어도 글 y 같음(Figma 같음) → 대상 Grid block 에서 Row height 칸(진짜 입력)으로 1행 400(= 최소 높이 · 내용 217 보다 큼 · 지디 #443 판) 뒤 All cells */
  const errs = await scene(page, false);
  await rpTab(page, 'component');   // Row height = Component «Grid» 절(prop-grid.js special · U12)
  if (!(await page.locator('#panel-right .grd-row-h-item[data-ri="0"]').isVisible())) await page.locator('#panel-right #grd-rowh-toggle').click();
  const rh = page.locator('#panel-right .grd-row-h-item[data-ri="0"]'); await rh.fill('400'); await rh.press('Enter'); await f2(page);
  const h0 = await page.evaluate(() => document.querySelector('#gI .grd-cell').offsetHeight);   // 캔버스 px(화면 rect 는 배율 탄 값)
  console.log('[V1pre]', JSON.stringify(await page.evaluate(() => { const b = document.getElementById('gI'); return { h0: Math.round(b.querySelector('.grd-cell').getBoundingClientRect().height), rows: b.dataset.rows, inp: document.querySelector('#panel-right .grd-row-h-item[data-ri="0"]')?.value, cells: [...b.querySelectorAll('.grd-cell')].slice(0, 4).map((c) => [c.dataset.r, Math.round(c.getBoundingClientRect().height)]) }; })));
  expect(h0, '[전제] 1행 높이 400 먹음(남는 높이 생김)').toBeGreaterThan(300);
  await rpTab(page, 'design');
  await pick(page, 'grd-target', 'all');
  expect(await page.evaluate(() => [document.getElementById('grd-target')?.value, document.getElementById('grd-cellall-valign')?.disabled]), '[전제] 대상 All cells · 세로 고르개 풀림').toEqual(['all', false]);
  const out = {};
  for (const v of ['top', 'middle', 'bottom']) { await pick(page, 'grd-cellall-valign', v); out[v] = await look(page); }
  expect(out.top.y < out.middle.y - 2 && out.middle.y < out.bottom.y - 2, `#221 V1 Vertical(글 y: ${Object.entries(out).map(([v, o]) => `${v} ${o.y}`).join(' · ')})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('U1 [지킴] #221 고름 한 번 = 이력 한 칸 · ⌘Z 한 번 = 고르기 전', async ({ page }) => {
  const errs = await scene(page);
  const rows = [];
  for (const [id, v] of [['grd-cellall-align', 'right'], ['grd-cellall-valign', 'bottom']]) {
    const a = await look(page); await pick(page, id, v); const b = await look(page);
    await page.keyboard.press('Meta+z'); await f2(page); const u = await look(page);
    rows.push({ v, step: b.pos - a.pos, undoData: u.data === a.data, undoPos: u.x === a.x && u.y === a.y });
    await pick(page, id, v);   // 다음 값은 이 값 위에서
  }
  expect(rows, '#221 U1 이력 한 칸 · ⌘Z 한 번 = 전').toEqual([{ v: 'right', step: 1, undoData: true, undoPos: true }, { v: 'bottom', step: 1, undoData: true, undoPos: true }]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('DC [지킴] #221 고른 값 = 칸 데이터·저장 바이트에 들어감', async ({ page }) => {
  const errs = await scene(page);
  await pick(page, 'grd-cellall-align', 'right'); await pick(page, 'grd-cellall-valign', 'bottom');
  const r = await page.evaluate(() => { const b = document.getElementById('gI'), vals = { align: [], valign: [] };
    const walk = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); for (const k of ['align', 'valign']) if (k in o) vals[k].push(o[k]); Object.values(o).forEach(walk); };
    for (const v of Object.values(b.dataset)) { try { walk(JSON.parse(v)); } catch {} }
    const ser = window.serializeProject(); const has = (k, v) => ser.includes(`&quot;${k}&quot;:&quot;${v}&quot;`) || ser.includes(`\\"${k}\\":\\"${v}\\"`) || ser.includes(`"${k}":"${v}"`);
    return { right: vals.align.filter((x) => x === 'right').length >= 9, bottom: vals.valign.filter((x) => x === 'bottom').length >= 9, ser: has('align', 'right') && has('valign', 'bottom') }; });
  expect(r, '[지킴] 데이터(칸 9 이상)·저장 바이트').toEqual({ right: true, bottom: true, ser: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
