/* ng-reinsert-text-drag-99-red-b — 0.9.16 99 NEWGRID-REINSERTED-TEXT-DRAG-TO-CELL-01 빨 먼저(지디 GO · 탑-b 261226 · imac-탑-b-빨 · 앱 0 · 바탕 B 45baf82b7)
 *   원문: 새 그리드를 컴포넌트로 저장 → 다시 넣은 그리드(칸 밖에서 row 로 감싸인 그리드)에서 칸 A 글 블럭을 칸 B 로 끌어도 안 옮겨짐 · 갓 만든 그리드는 옮겨짐
 *     · Figma 기준 = 칸 안 레이어를 끌면 그 레이어만 움직이고 조상(그리드·row)은 안 끌림
 *   ★설계 안 받음 — 겉 행동만 · 저장·넣기 = 패널 «저장» 이 부르는 saveAsTemplate → 템플릿 브라우저 «삽입» 이 부르는 insertTemplate(e104 와 같은 길 · 저장소 = 메모리 가짜)
 *   끌기 = 진짜 마우스 down·move(12)·up(#367d drag 와 같은 손) · ⌘ 키 0 · 고정 대기 0 · 점 = [전제] 임자·창 안
 *   장면: 섹션 · 갓 그리드 G1 2×1(칸 A 글 tA1) → G1 저장·다시 넣기 = G2(칸 A 글 = 새 id) · 칸 밖 row 블럭 rowX(글 tRow) · 글 프레임 글 tFree · 맨 끝 글 tEnd
 *   R1 ★ⓐ 갓 그리드 G1 을 row 로 감쌈(bindEmptyRow · #367d 손) → 칸 A 글 고른 뒤 칸 B 빈 자리 놓기 = 칸 B 로 옮겨짐(바탕 빨)
 *   K1 [지킴] ⓐ 다시 넣은 그리드 G2(insertTemplate · row 감쌈) 칸 A 글 → 칸 B = 옮겨짐 · 그리드·row 무변(바탕 초 = B 36 49969e252 들어 있음) · K2 같은 것 저장·다시 열기 뒤
 *   칸 글 끌기 = 글 먼저 진짜 클릭 고름(≤3 · #367 K1 손 · 안 고른 채 끌기 = 맨 바깥 단위 통째 = #367 지디 판 ⓑ)
 *   G1 [지킴] ⓑ 갓 그리드 G1 칸 A 글 → 칸 B = 옮겨짐
 *   G2 [지킴] ⓒ 그리드 밖 옛 row 안 에셋(글 아닌 블럭) 진짜 클릭 고른 뒤 맨 끝 글 아래 끌기 = row 통째(탑-b 답 · 245 실측 꼴)
 *   G3 [지킴] ⓓ 칸 밖 글 프레임(tFree) → tEnd 아래 = 그 글 단위 옮김
 *   G4 [지킴] ⓔ 다시 넣은 그리드 레이어 패널 줄 끌기 → 갓 그리드 G1 줄 위 = 그리드 옮겨짐 · 칸 A 글 그대로(245 실측: 캔버스 다른 자리는 안 옮겨짐 · 글 위 통째 끌기 단언 0 = 103) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    const store = new Map(); const base = window.electronAPI;
    window.electronAPI = new Proxy({}, { get: (t, k) => {
      if (k === 'saveTemplateCanvas') return async (id, html) => { store.set(id, html); return { ok: true }; };
      if (k === 'loadTemplateCanvas') return async (id) => store.get(id) ?? null;
      return base?.[k];
    } });
    window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window._enteredFrame = null; };
    const newText = (content, into = null) => { reset(); if (into) window._activeFrame = into; const b = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body', { content }); return [...document.querySelectorAll('.text-block')].find((e) => !b.has(e)); };
    reset(); const g1 = document.getElementById(window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }));
    g1.dataset.gridRows = JSON.stringify([{ s: '110px' }]); window.applyFrameGrid(g1);
    const cells1 = () => [...g1.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc);
    cells1().forEach((k) => k.querySelectorAll('.text-block').forEach((t) => t.remove()));
    const tA1 = newText('칸 A 글', cells1()[0]); tA1.id = 'tA1';
    /* 저장 → 다시 넣기(e104 길) */
    reset(); await window.saveAsTemplate(g1, 'ng99-grid', '기타', '', [], 'subsection');
    const tpl = window.loadTemplates().find((t) => t.name === 'ng99-grid');
    const hosts0 = new Set([...document.querySelectorAll('.frame-block[data-layout="grid"]')]);
    reset(); await window.insertTemplate(tpl);
    const g2 = [...document.querySelectorAll('.frame-block[data-layout="grid"]')].find((h) => !hosts0.has(h));
    const cells2 = g2 ? [...g2.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc) : [];
    const tA2 = cells2[0]?.querySelector('.text-block'); if (tA2) tA2.id = 'tA2';
    /* 칸 밖 row 블럭(옛 문서 꼴 row · bindEmptyRow · #367d 와 같은 손) 안 글 */
    const tRow = newText('row 글'); tRow.id = 'tRow'; const unitT = tRow.closest('.section-inner > *') || tRow;
    const rw = document.createElement('div'); rw.className = 'row'; rw.id = 'rowX'; rw.dataset.layout = 'stack'; unitT.parentElement.insertBefore(rw, unitT); window.bindEmptyRow?.(rw); rw.appendChild(unitT);
    const tFree = newText('프레임 글'); tFree.id = 'tFree';
    const tEnd = newText('맨 끝 글'); tEnd.id = 'tEnd';
    window.rebindAll?.({ preserveHistory: true }); reset(); window.deselectAll();
    document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected'));
    window.clearHistory?.(); window.pushHistory?.();
    const wrapped = !!g2 && !!g2.parentElement.closest('.row') && !g2.parentElement.closest('.frame-block[data-layout="grid"]');
    return { g1: g1.id, c1: cells1().map((k) => k.id), g2: g2?.id ?? null, c2: cells2.map((k) => k.id), tA2: !!tA2, wrapped, row2: g2?.parentElement.closest('.row')?.id || null };
  });
  await f2(page);
  expect({ g2: !!s.g2, cells: s.c2.length, tA2: s.tA2, wrapped: s.wrapped }, '[전제] 다시 넣은 그리드 G2 = 칸 2 · 칸 A 글 · 칸 밖 row 로 감쌈(원문 꼴)').toEqual({ g2: true, cells: 2, tA2: true, wrapped: true });
  return { errs, ...s };
}
/* 섹션 직속 단위(그 요소를 담은 section-inner 자식) 차례 */
const order = (page, ids) => page.evaluate((ids) => { const sec = document.querySelector('#canvas .section-block'); const P = sec.querySelector('.section-inner') || sec;
  const kids = [...P.children]; return ids.map((id) => { const e = document.getElementById(id); return e ? kids.findIndex((k) => k.contains(e)) : -9; }); }, ids);
const cellOf = (page, tid) => page.evaluate((tid) => document.getElementById(tid)?.closest('[data-grid-cell="true"]')?.id ?? null, tid);
const stillRect = (page, sel) => expect.poll(() => page.evaluate(async (sel) => { const q = () => JSON.stringify(document.querySelector(sel)?.getBoundingClientRect()); const a = q();
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return a === q(); }, sel), { timeout: 3000 }).toBe(true);
/* 누를 점(그 요소 안 글자 줄 또는 빈 자리) · 놓을 점(칸 빈 자리 85%·80% 또는 tEnd 3/4) — 둘 다 창 안 · 임자 [전제] */
async function pts(page, press, drop) {
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }), press.id);
  await stillRect(page, `[id="${press.id}"]`);
  const r = await page.evaluate(({ press, drop }) => {
    const P = document.getElementById(press.id), q = press.empty ? P.getBoundingClientRect() : (P.querySelector('[class^="tb-"]') || P).getBoundingClientRect();
    const x = Math.round(press.empty ? q.left + q.width * 0.85 : q.left + Math.min(30, q.width / 2)), y = Math.round(press.empty ? q.top + q.height * 0.8 : q.top + q.height / 2);
    const D = document.getElementById(drop.id).getBoundingClientRect();
    const dx = Math.round(drop.cell ? D.left + D.width * 0.85 : D.left + Math.min(40, D.width / 2)), dy = Math.round(drop.cell ? D.top + D.height * 0.8 : D.top + D.height * 0.75);
    /* 임자 = 그 요소 상자 안 + 맞는 요소가 그 요소 안·그 요소를 담은 그리드(안 고른 그리드는 안쪽 pointer-events 0 → 틀이 받음 · _ng-clip-scene 주) · 다른 블럭·손잡이면 [전제] 빨 */
    const own = (el, X, Y) => { const R = el.getBoundingClientRect(), h = document.elementFromPoint(X, Y), g = el.closest('.frame-block[data-layout="grid"]');
      return X > R.left && X < R.right && Y > R.top && Y < R.bottom && !!h && (h === el || el.contains(h) || (!!g && (h === g || (g.contains(h) && !h.closest('.text-block, .asset-block'))))); };
    const pe = document.elementFromPoint(x, y), de = document.elementFromPoint(dx, dy), H = innerHeight;
    return { x, y, dx, dy, pressOwn: own(P, x, y), dropOwn: own(document.getElementById(drop.id), dx, dy), inWin: y > 0 && y < H && dy > 0 && dy < H,
      who: [pe ? String(pe.id || pe.className).slice(0, 30) : null, de ? String(de.id || de.className).slice(0, 30) : null] };
  }, { press, drop });
  expect({ pressOwn: r.pressOwn, dropOwn: r.dropOwn, inWin: r.inWin }, `[전제] 누르는 점 ${press.id} · 놓는 점 ${drop.id} 임자·창 안 (${JSON.stringify(r.who)})`).toEqual({ pressOwn: true, dropOwn: true, inWin: true });
  return r;
}
async function drag(page, r, tag = '') {
  await page.mouse.move(r.x, r.y); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(r.x + ((r.dx - r.x) * i) / 12, r.y + ((r.dy - r.y) * i) / 12); await f2(page); }
  const grabbed = await page.evaluate(() => [...document.querySelectorAll('.dragging, .is-dragging, [data-dragging]')].map((e) => e.id || e.className.slice(0, 30)));
  await page.mouse.up(); await f2(page); await f2(page);
  console.log('#99 grab', tag, JSON.stringify(grabbed));
  return grabbed;
}
/* 글 고름 = 진짜 클릭 ≤3(그리드 → 칸 → 글 · #367 K1 과 같은 손) — 칸 안 글을 다른 칸으로 옮기는 사람 길(안 고른 채 끌기 = 맨 바깥 단위 통째 · #367 지디 판 ⓑ) */
async function pickText(page, id) {
  const pt = () => page.evaluate((id) => { const t = document.getElementById(id), q = (t.querySelector('[class^="tb-"]') || t).getBoundingClientRect(); return [Math.round(q.left + Math.min(30, q.width / 2)), Math.round(q.top + q.height / 2)]; }, id);
  const on = () => page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id);
  for (let n = 0; n < 3 && !(await on()); n++) { const [x, y] = await pt(); await page.mouse.click(x, y); await f2(page); await f2(page); }
  expect(await on(), `[전제] 진짜 클릭으로 ${id} 고름`).toBe(true);
}
const unpick = (page) => page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected')); });

test('K1 [지킴] ⓐ 다시 넣은 그리드(row 감쌈 · insertTemplate) 칸 A 글 → 칸 B = 그 글만 칸 B 로 · 그리드·row 무변(바탕 초 = B 36 49969e252)', async ({ page }) => {
  const s = await scene(page);
  const o0 = await order(page, [s.g2, 'tEnd']);
  await page.evaluate(() => document.getElementById('tA2').scrollIntoView({ block: 'center', behavior: 'instant' })); await pickText(page, 'tA2');
  await drag(page, await pts(page, { id: 'tA2' }, { id: s.c2[1], cell: true }), 'R1');
  const r = { cell: await cellOf(page, 'tA2'), order: await order(page, [s.g2, 'tEnd']), row: await page.evaluate((g) => document.getElementById(g)?.parentElement.closest('.row')?.id || null, s.g2) };
  console.log('#99 K1', JSON.stringify({ s: { g2: s.g2, c2: s.c2, row2: s.row2 }, o0, r }));
  expect({ cell: r.cell, order: r.order, row: r.row }, '★칸 A 글 → 칸 B 로 옮겨짐 · 그리드·row 자리 그대로').toEqual({ cell: s.c2[1], order: o0, row: s.row2 });
  expect(s.errs).toEqual([]);
});

/* 덧 꼴(원문 «다시 넣은 것 또는 갓 그리드를 row 로 감쌈»): R1b 다시 넣은 그리드 → 저장·다시 열기(serializeProject → 비움 → applyProjectData) 뒤 · R1c 갓 그리드 G1 을 row 로 손 감쌈(bindEmptyRow · #367d 손) */
const reopen = (page) => page.evaluate(async () => { const o = window.serializeProject(); window.deselectAll(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; });
async function aToB(page, tid, cells, tag) {
  await page.evaluate((t) => document.getElementById(t).scrollIntoView({ block: 'center', behavior: 'instant' }), tid); await pickText(page, tid);
  await drag(page, await pts(page, { id: tid }, { id: cells[1], cell: true }), tag);
  return cellOf(page, tid);
}
test('K2 [지킴] ⓐ 다시 넣은 그리드 저장·다시 열기 뒤 칸 A 글 → 칸 B = 옮겨짐(바탕 초)', async ({ page }) => {
  const s = await scene(page);
  await reopen(page); await f2(page);
  expect(await page.evaluate((g) => !!document.getElementById(g)?.parentElement.closest('.row'), s.g2), '[전제] 다시 연 뒤 G2 row 감쌈').toBe(true);
  expect(await aToB(page, 'tA2', s.c2, 'R1b'), '★다시 연 G2 칸 A 글 → 칸 B').toBe(s.c2[1]);
  expect(s.errs).toEqual([]);
});
test('R1 ★ⓐ 갓 그리드를 row 로 감쌈 칸 A 글 → 칸 B = 옮겨짐', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate((g) => { const h = document.getElementById(g); const u = h.closest('.section-inner > *') || h; const rw = document.createElement('div'); rw.className = 'row'; rw.id = 'rowG1'; rw.dataset.layout = 'stack';
    u.parentElement.insertBefore(rw, u); window.bindEmptyRow?.(rw); rw.appendChild(u); window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; }, s.g1);
  await f2(page);
  expect(await aToB(page, 'tA1', s.c1, 'R1c'), '★row 감싼 갓 그리드 칸 A 글 → 칸 B').toBe(s.c1[1]);
  expect(s.errs).toEqual([]);
});

test('G1 [지킴] ⓑ 갓 만든 그리드 칸 A 글 → 칸 B = 옮겨짐', async ({ page }) => {
  const s = await scene(page);
  const o0 = await order(page, [s.g1, 'tEnd']);
  await page.evaluate(() => document.getElementById('tA1').scrollIntoView({ block: 'center', behavior: 'instant' })); await pickText(page, 'tA1');
  await drag(page, await pts(page, { id: 'tA1' }, { id: s.c1[1], cell: true }));
  expect({ cell: await cellOf(page, 'tA1'), order: await order(page, [s.g1, 'tEnd']) }, 'G1 갓 그리드 칸 A→B').toEqual({ cell: s.c1[1], order: o0 });
  expect(s.errs).toEqual([]);
});

/* ⓒ(탑-b 답 261226): 그리드 밖 옛 row 안 «글 아닌 블럭»(에셋) 진짜 클릭 고른 뒤 다른 블럭 아래로 끌기 = 끌기 단위 = row(row 통째 차례 바뀜 · 안 블럭 같이 · 245 실측 꼴)
   row = 옛 문서 꼴(bindEmptyRow · #367d 손) · 에셋 = addAssetBlock(섹션 직속) 을 row 안으로 */
test('G2 [지킴] ⓒ 그리드 밖 옛 row 안 에셋 고른 뒤 맨 끝 글 아래로 끌기 = row 통째(차례 바뀜 · 에셋 row 안 그대로)', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window._enteredFrame = null;
    const b = new Set(document.querySelectorAll('.asset-block')); window.addAssetBlock({}); const a = [...document.querySelectorAll('.asset-block')].find((e) => !b.has(e)); a.id = 'aRow'; a.style.height = '80px';
    const u = a.closest('.section-inner > *') || a; const rw = document.createElement('div'); rw.className = 'row'; rw.id = 'rowA'; rw.dataset.layout = 'stack';
    const tR = document.getElementById('rowX'); tR.parentElement.insertBefore(rw, tR); window.bindEmptyRow?.(rw); rw.appendChild(u);
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected')); });
  await f2(page);
  const [r0, e0] = await order(page, ['rowA', 'tEnd']);
  expect(r0 < e0 && r0 >= 0, `[전제] row(에셋) 가 맨 끝 글 위 ${r0}/${e0}`).toBe(true);
  await page.evaluate(() => document.getElementById('aRow').scrollIntoView({ block: 'center', behavior: 'instant' }));
  const pt = () => page.evaluate(() => { const r = document.getElementById('aRow').getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; });
  const on = () => page.evaluate(() => document.getElementById('aRow').classList.contains('selected'));
  for (let n = 0; n < 3 && !(await on()); n++) { const [x, y] = await pt(); await page.mouse.click(x, y); await f2(page); await f2(page); }
  expect(await on(), '[전제] 진짜 클릭으로 에셋 고름').toBe(true);
  await drag(page, await pts(page, { id: 'aRow' }, { id: 'tEnd' }), 'G2');
  const [r1, e1] = await order(page, ['rowA', 'tEnd']);
  const inRow = await page.evaluate(() => (document.getElementById('rowA')?.contains(document.getElementById('aRow')) ? 'rowA' : document.getElementById('aRow')?.closest('.row')?.id || null));   // 옮긴 뒤 안쪽 row 가 덧날 수 있음(바탕 실측) → rowA 안이면 됨
  console.log('#99 G2', JSON.stringify({ r0, e0, r1, e1, inRow }));
  expect({ below: r1 > e1, inRow }, `G2 row 통째 맨 끝 글 아래 (전 ${r0}/${e0} → 뒤 ${r1}/${e1})`).toEqual({ below: true, inRow: 'rowA' });
  expect(s.errs).toEqual([]);
});

test('G3 [지킴] ⓓ 칸 밖 글 프레임 끌기 → 맨 끝 글 아래 = 그 글 옮김', async ({ page }) => {
  const s = await scene(page);
  await drag(page, await pts(page, { id: 'tFree' }, { id: 'tEnd' }));
  const [f1, e1] = await order(page, ['tFree', 'tEnd']);
  console.log('#99 G3', JSON.stringify({ f1, e1 }));
  expect(f1 > e1, 'G3 글 프레임 맨 끝 글 아래').toBe(true);
  expect(s.errs).toEqual([]);
});

/* ⓔ = 레이어 패널 줄 끌기(245 실측 ecab09217 · 탑-b 261226: 캔버스 틈·테두리·빈 칸 끌기 = 두 그리드 다 안 옮겨짐 · 레이어 줄 = 옮겨짐 · 캔버스 «글 위 통째 끌기» 단언 0 = 103)
   끌기 = ng-guard4-84 와 같은 손(page.mouse · HTML5 drag 는 브라우저가 냄) · 줄 = 요소._layerItem */
const rowBox = (page, id, part = 0.5) => page.evaluate(({ id, part }) => { const row = document.getElementById(id)?._layerItem; if (!row || !row.isConnected) return null;
  row.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = row.getBoundingClientRect(); return { x: r.left + Math.min(60, r.width / 2), y: r.top + r.height * part }; }, { id, part });
async function layerDrag(page, from, to) {
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  await page.mouse.move(from.x + 4, from.y + 6, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 12 });
  for (let i = 0; i < 5; i++) { await page.mouse.move(to.x, to.y + (i % 2)); await f2(page); }   // 놓기 앞 머묾(HTML5 dragover 차례 · 한 판 4 로 어긋남)
  await page.mouse.up(); await f2(page);
}
test('G4 [지킴] ⓔ 다시 넣은 그리드 레이어 패널 줄 끌기 → 갓 그리드 줄 위 = 그리드 옮겨짐 · 칸 A 글 그대로', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(() => window.buildLayerPanel?.()); await f2(page);
  /* 놓는 곳 = 갓 그리드 G1 줄 위쪽 1/4(맨 위 단위 · 첫 판 맨 끝 글 줄 1/4 는 앞/뒤가 흔들림) */
  const [g0, e0] = await order(page, [s.g2, s.g1]);
  /* 두 줄 점 = 굴림 한 번 뒤 함께 잼(굴림 없이) — 첫 판: to 를 잴 때 패널이 굴러 from 이 낡음 = 2/4 흔들림 · 둘 다 패널 보이는 칸 안 [전제] */
  await page.evaluate(({ a, b }) => { const ra = document.getElementById(a)?._layerItem, rb = document.getElementById(b)?._layerItem; if (!ra || !rb) return;
    const sc = (el) => { let c = el.parentElement; while (c && !(c.scrollHeight > c.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(c).overflowY))) c = c.parentElement; return c; };
    const c = sc(ra); if (!c) return; const C = c.getBoundingClientRect(), A = ra.getBoundingClientRect(), B = rb.getBoundingClientRect(); c.scrollTop += ((A.top + B.bottom) / 2) - (C.top + C.height / 2); }, { a: s.g2, b: s.g1 });
  await f2(page);
  const two = await page.evaluate(({ a, b }) => { const ra = document.getElementById(a)?._layerItem, rb = document.getElementById(b)?._layerItem; if (!ra || !rb) return null;
    let c = ra.parentElement; while (c && !(c.scrollHeight > c.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(c).overflowY))) c = c.parentElement; const C = (c || document.body).getBoundingClientRect();
    const A = ra.getBoundingClientRect(), B = rb.getBoundingClientRect(); const from = { x: A.left + Math.min(60, A.width / 2), y: A.top + A.height / 2 }, to = { x: B.left + Math.min(60, B.width / 2), y: B.top + B.height * 0.25 };
    const vis = (p) => p.y > C.top + 2 && p.y < C.bottom - 2 && p.y > 0 && p.y < innerHeight; return { from, to, vis: vis(from) && vis(to) }; }, { a: s.g2, b: s.g1 });
  expect(two && two.vis, `[전제] G2·G1 레이어 줄 둘 다 패널 보이는 칸 안 ${JSON.stringify(two)}`).toBe(true);
  await layerDrag(page, two.from, two.to);
  const [g1, e1] = await order(page, [s.g2, s.g1]);
  const cellA = await cellOf(page, 'tA2');
  console.log('#99 G4', JSON.stringify({ g0, e0, g1, e1, cellA }));
  /* ⓔ 뜻 = 레이어 줄 끌기로 그리드가 다른 블럭 위로 옮겨짐 — 놓인 칸(갓 그리드 앞·뒤)은 dragover 차례에 따라 다를 수 있어 «제자리에서 위로 옮김» 만 단언 */
  expect({ movedUp: g1 < g0, cellA }, `G4 레이어 줄 끌기 = 다시 넣은 그리드 위로 옮겨짐 (전 ${g0}/${e0} → 뒤 ${g1}/${e1})`).toEqual({ movedUp: true, cellA: s.c2[0] });
  expect(s.errs).toEqual([]);
});
