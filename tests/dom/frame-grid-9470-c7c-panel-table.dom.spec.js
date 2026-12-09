/* frame-grid-9470-c7c-panel-table.dom.spec.js — C7c 합친 머리 e6fd32380 실측 표(지디 13427 ② · 대성 261208) + 13249 ⑦ 새 길(C7c 레이어 → 프레임 넣기) · 시험 = 샤샤(13086)
 *   P1 진짜 클릭 고름 셋(보통 프레임 · 새 그리드 호스트 · 칸) → Design 보기 절 표(제목·차례·칸 id) + Component 보기 표 — 콘솔 C7CTAB 줄 + annotation 에 기록
 *      단언(expect.soft · 다 잼): 호스트 Design 절 = 보통 프레임 + GIF 절 하나(Export 0) · 칸 = 보통 프레임과 같은 절(Position·Template 흐림+까닭 · ⑦ 615c0cb0f · 9b1093d3f · 대성 261210)
 *        · 공용 절(appearance·fill·stroke·effects) 칸 id = 보통 프레임과 같음 · 호스트 Layout 묶음 안 = 칸 수 피커(#ss-grid-picker)·열/행(#ss-grid-cols/rows)·간격(#ss-grid-colgap/rowgap) 보임(탑 13108 G1 L4)
 *   P2 Component 에 남은 것(탑 13427 ③) — _comp-tab showComp 넷 단언(Design 숨음 · 탭 진짜 누름 · Component 보임 · 눌림): 호스트 블럭 배경 · 열 비율 균등 · 행 높이 · 칸 선 / 칸 = 칸 합치기(오른쪽)
 *      칸 합치기(범위 #ss-grid-merge-range)는 범위 고름 때만 나와 여기선 안 잼
 *   Q1 [지킴] 칸 줄 → 보통 프레임 줄 가운데 page.dragAndDrop = 거절(칸 부모 = 제 호스트 · 칸 수 · 이력 길이 그대로) — 막는 줄 layer-panel-items.js:894 · block-drag.js:3464(C7c merge 에 이미 듦 → 고침 전 판 없음 = 지킴)
 *   Q2 [지킴] 섹션 글 줄 → 그리드 호스트 줄 가운데 = 거절(글 호스트 안 0 · 호스트 직계·칸 그대로) · 거절은 바깥 섹션 놓기로 흘림(:921 리뷰 ❷)이라 섹션 차례·이력은 기록만
 * ⛔고정 대기 0 · 인텔 = 문법만(대성 판 · 수지) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { showComp, rpTab } = require('./_comp-tab.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; };
    const put = (id, content, into) => { reset(); if (into) window._activeFrame = into; const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content }); [...sec.querySelectorAll('.text-block')].find((e) => !b.has(e)).id = id; };
    put('tTop', '위 글');
    reset(); window.addFrameBlock(); const F = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].pop(); window.updateFrameBlock(F.id, { width: 600, height: 200 });
    reset(); const g = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(g);
    h.dataset.gridRows = JSON.stringify([{ s: '90px' }, { s: '90px' }]); window.applyFrameGrid(h);
    const cs = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
    put('tA', '칸 A 글', cs[0]);
    put('tSec', '아래 글');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    return { F: F.id, host: g, cellA: cs[0].id, cellB: cs[1].id, sec: sec.id };
  });
  await settle(page);
  return { errs, ...ids };
}
const cellAt = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); k.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = k.getBoundingClientRect(); return { id: k.id, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, { host, r, c });
/* 지금 보기(Design/Component)에서 보이는 겉 절 차례 · 제목 · key · 칸 id(input/select/button/textarea) */
const snap = (page) => page.evaluate(() => {
  const body = document.querySelector('#panel-right .panel-body');
  const secs = [...(body?.children || [])].filter((e) => e.classList.contains('prop-section') && e.getClientRects().length);
  return { view: body?.getAttribute('data-rp-view') || '', secs: secs.map((e) => ({ title: (e.querySelector('.prop-sec-title-text')?.textContent || e.dataset.title || '').trim(), key: e.dataset.sec || e.dataset.secGroup || '',
    ids: [...e.querySelectorAll('input[id],select[id],button[id],textarea[id]')].filter((x) => x.getClientRects().length).map((x) => x.id).sort() })) };
});
async function table(page, label) {
  await rpTab(page, 'design'); const d = await snap(page);
  await rpTab(page, 'component'); const c = await snap(page);
  await rpTab(page, 'design');
  const row = { label, design: d, component: c };
  console.log('C7CTAB ' + JSON.stringify(row));
  test.info().annotations.push({ type: 'C7CTAB ' + label, description: JSON.stringify(row) });
  return row;
}
async function pickFrame(page, s) {
  const f = await waitStableRect(page, '#' + s.F);
  await page.mouse.click(f.cx, f.cy); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.F), '[전제] 보통 프레임 고름').toBe(true);
}
async function pickHost(page, s) {   // 9470 ① 첫 클릭 = 그리드(빈 칸 B)
  const k = await cellAt(page, s.host, 0, 1);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  const got = await page.evaluate(() => ({ active: window._activeFrame?.id || null, cell: window._activeFrame?.dataset?.gridCell === 'true', sel: [...document.querySelectorAll('#canvas .selected')].map((e) => e.id).filter(Boolean) }));
  expect(got.active === s.host && got.sel.includes(s.host), `[전제] 첫 클릭 = 그리드 호스트 · 고른 것 ${JSON.stringify(got)}`).toBe(true);
}
/* 판61 차림 고침: P1 은 호스트 표 뒤 호스트가 이미 골라진 채라 pickHost 의 같은 점 클릭이 «둘째 클릭 = 칸»이 돼 [전제]에서 섰다 → 호스트가 이미 골라져 있으면 첫 클릭 건너뜀(누름 점 그대로 = 칸 B 가운데) */
async function pickCell(page, s) {   // 호스트 고른 채 둘째 클릭 = 칸 B
  const hostOn = await page.evaluate((h) => window._activeFrame?.id === h && document.getElementById(h).classList.contains('selected'), s.host);
  if (!hostOn) await pickHost(page, s);
  const k = await cellAt(page, s.host, 0, 1);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  const got = await page.evaluate(() => window._activeFrame?.id || null);
  expect(got, `[전제] 둘째 클릭 = 칸 B · 고른 것 ${got}`).toBe(k.id);
}
const SHARED = ['appearance', 'fill', 'stroke', 'effects'];
/* ⑸ P1 자 고침(네갭 읽기 · 대성 · 지혜맥 오류 글): 보통 프레임 = 칠 켬(block-factory.js addFrameBlock bg #EFEFEF) · 호스트·칸 = 칠 없음(frame-grid.js:281·237 bg transparent — 일부러 정한 기본 · 결함 아님)
   → 칠 상태가 달라 fill 칸 id 가 갈림(칠 켬 = 색·hex·alpha·토글 · 칠 없음 = ＋) → 같은 상태끼리 견줌: 표 뜨기 전 칠 없으면 머리 ＋(#ss-fill-add) 진짜 클릭(셋 다 칠 켬) */
async function fillOn(page) { const st = await page.evaluate(() => ({ add: !!document.getElementById('ss-fill-add')?.getClientRects().length, hex: !!document.getElementById('ss-bg-hex')?.getClientRects().length }));
  if (st.hex || !st.add) return; await page.locator('#ss-fill-add').click(); await frames2(page);
  expect(await page.evaluate(() => !!document.getElementById('ss-bg-hex')?.getClientRects().length), '[전제] ＋ 뒤 칠 켬(색 칸 보임)').toBe(true); }
const byKey = (row, k) => row.design.secs.find((x) => x.key.split(' ').includes(k));

test('P1 Design 절 표 — 호스트·칸 = 공용 절 그대로(제목·차례·칸 id) · 호스트 Layout 안 = 칸 수 피커·열/행·간격', async ({ page }) => {
  const s = await scene(page);
  await pickFrame(page, s); await fillOn(page); const fr = await table(page, 'frame');
  await page.keyboard.press('Escape'); await frames2(page);
  await pickHost(page, s); await fillOn(page); const ho = await table(page, 'host');
  const gridInLayout = await page.evaluate(() => ['ss-grid-picker', 'ss-grid-cols', 'ss-grid-rows', 'ss-grid-colgap', 'ss-grid-rowgap'].map((id) => { const e = document.getElementById(id); const box = e?.closest('.prop-section[data-sec-group], .prop-section[data-sec]');
    return { id, vis: !!e && e.getClientRects().length > 0, inLayout: !!box && /\b(layout|padding|size)\b/.test(box.dataset.secGroup || box.closest('[data-sec-group]')?.dataset.secGroup || box.dataset.sec || '') }; }));
  await pickCell(page, s); await fillOn(page); const ce = await table(page, 'cell');
  const titles = (r) => r.design.secs.map((x) => x.title);
  /* ⑦ 기대 바뀜 둘(대성 261210 · 네갭 인텔 판): ① 호스트 GIF = 표준 GIF 절 하나(9b1093d3f GIF 절 고침 · 탑 14052) · Export 안 GIF 0 → 호스트 = 보통 프레임 절 + GIF 절 하나 · Export 절 0
     ② 칸 = 보통 프레임과 같은 절 — Position·Template 은 «흐림+까닭»으로 보임(615c0cb0f ⑦ 칸 패널 · 지디 칸 흐림 · 12765 Q2 숨김 0) · 옛 _forCell 걸러냄 걷힘 */
  const keyN = (r, k) => r.design.secs.filter((x) => x.key.split(' ').includes(k)).length;
  expect.soft({ rest: ho.design.secs.filter((x) => !x.key.split(' ').includes('gif')).map((x) => x.title), gif: keyN(ho, 'gif'), exp: keyN(ho, 'export') }, 'P1 호스트 Design 절 = 보통 프레임 + GIF 절 하나 · Export 0').toEqual({ rest: titles(fr), gif: 1, exp: 0 });
  expect.soft(titles(ce), 'P1 칸 Design 절 = 보통 프레임과 같음(Position·Template 흐림+까닭으로 보임)').toEqual(titles(fr));
  for (const k of SHARED) {
    expect.soft(byKey(ho, k)?.ids, `P1 호스트 ${k} 칸 id = 보통 프레임`).toEqual(byKey(fr, k)?.ids);
    expect.soft(byKey(ce, k)?.ids, `P1 칸 ${k} 칸 id = 보통 프레임`).toEqual(byKey(fr, k)?.ids);
  }
  expect.soft(gridInLayout, 'P1 호스트 Layout 안 = 피커·열/행·간격 보임').toEqual(gridInLayout.map((x) => ({ id: x.id, vis: true, inLayout: true })));
  expect(s.errs).toEqual([]);
});
test('P2 Component 에 남은 것 — 호스트 블럭 배경·열 비율 균등·행 높이·칸 선 / 칸 = 칸 합치기(오른쪽) · showComp 넷', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s);
  for (const [sel, what] of [['#ss-grid-bbg-toggle', '블럭 배경'], ['#ss-grid-ratio-reset', '열 비율 균등'], ['#ss-grid-rowh-0', '1행 높이'], ['#panel-right [id^="ss-gl-"]', '칸 선']]) {
    await rpTab(page, 'design');
    await showComp(page, sel, { what: 'P2 호스트 ' + what });
  }
  await rpTab(page, 'design'); await page.keyboard.press('Escape'); await frames2(page);
  await pickCell(page, s);
  await rpTab(page, 'design');
  await showComp(page, '#ss-gcell-merge-right', { what: 'P2 칸 오른쪽과 합치기' });
  expect(s.errs).toEqual([]);
});

/* ── ⑦ 새 길: 레이어 → 프레임 넣기(C7c _acceptIntoFrame · _layerIntoSrc) ── */
async function layerDrop(page, srcId, dstId, open = []) {   // cell-out-13249 꼴 · 줄 가운데(25~75% = «안으로» 띠)
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
  for (const id of open) { await page.evaluate((id) => { const g = document.getElementById(id)?._layerGroup; if (g && g.classList.contains('collapsed')) g.querySelector(':scope > .layer-row-header .layer-chevron')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, id); await frames2(page); }
  const m = await page.evaluate(({ srcId, dstId }) => { document.querySelectorAll('[data-ss-drag]').forEach((e) => e.removeAttribute('data-ss-drag'));
    const a = document.getElementById(srcId)?._layerItem, b = document.getElementById(dstId)?._layerItem;
    if (!a || !b || !b.getBoundingClientRect().height) return { missing: [!a && srcId, !b && dstId].filter(Boolean) };
    a.setAttribute('data-ss-drag', 'src'); b.setAttribute('data-ss-drag', 'dst'); b.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { ah: a.getBoundingClientRect().height, bh: b.getBoundingClientRect().height }; }, { srcId, dstId });
  expect(m.missing, `[전제] 레이어 줄 ${srcId} · ${dstId}`).toBeUndefined();
  await page.dragAndDrop('[data-ss-drag="src"]', '[data-ss-drag="dst"]', { sourcePosition: { x: 40, y: m.ah / 2 }, targetPosition: { x: 40, y: m.bh / 2 } }); await frames2(page);
}
const state = (page, s) => page.evaluate(({ host }) => {
  const h = document.getElementById(host);
  return { len: window.getHistoryTip?.().len, cells: Object.fromEntries([...document.querySelectorAll('#canvas [data-grid-cell="true"]')].map((k) => [k.id, k.parentElement?.id || ''])),
    hostKids: [...h.children].filter((k) => !k.matches('.fg-lines, .sec-bg-clip')).map((k) => k.id), tSecParent: document.getElementById('tSec').closest('.frame-block[data-text-frame]')?.parentElement?.className || document.getElementById('tSec').parentElement?.className || '' };
}, s);

test('Q1 [지킴] 칸 줄 → 보통 프레임 줄 가운데 = 거절(칸 부모·칸 수·이력 길이 그대로)', async ({ page }) => {
  const s = await scene(page);
  const st0 = await state(page, s);
  await layerDrop(page, s.cellB, s.F, [s.host]);
  expect(await state(page, s), 'Q1 칸 줄 → 프레임 안 = 손 0').toEqual(st0);
  expect(s.errs).toEqual([]);
});
test('Q2 [지킴] 섹션 글 줄 → 그리드 호스트 줄 가운데 = 거절(호스트 안 0 · 호스트 직계·칸 그대로)', async ({ page }) => {
  const s = await scene(page);
  const st0 = await state(page, s);
  await layerDrop(page, 'tSec', s.host);
  const st1 = await state(page, s), inHost = await page.evaluate((h) => document.getElementById(h).contains(document.getElementById('tSec')), s.host);
  test.info().annotations.push({ type: 'Q2 바깥(섹션 차례) 처리', description: JSON.stringify({ len0: st0.len, len1: st1.len, parent: st1.tSecParent }) });   // 거절 = 바깥 섹션 놓기로 흘림(layer-panel-items.js:921 리뷰 ❷) → 섹션 안 차례·이력은 기록만
  expect({ inHost, hostKids: st1.hostKids, cells: st1.cells }, 'Q2 글 줄 → 호스트 안 = 안 들어감 · 호스트 직계·칸 그대로').toEqual({ inHost: false, hostKids: st0.hostKids, cells: st0.cells });
  expect(s.errs).toEqual([]);
});
