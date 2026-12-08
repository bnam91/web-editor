/* frame-grid-9470-redteam-f5f7.dom.spec.js — 113 NEWGRID-RT-F5-F7-SMALL-01(레드팀 F5 F6 F7 + H2 · /tmp/redteam-9470/REDTEAM-FINDINGS.md) · 지디 판정 · 대성 261208 · 시험 = 샤샤 · 고침 = 블루팀
 *   RF12 F5 (ㄴ) 행 경계 끝까지 진짜 끌기 = 모델 track px = 화면 높이(그 행 내용 최소) · 빈 행 = 칸 최소 CSS 값 · 저장 = 그 px
 *   RF13 F6 레이어에서 블럭을 다른 그리드 칸 줄에 놓음 = 펼쳐 둔 그리드 그대로 펼침 · 놓은 블럭 줄 보임
 *   RF14 F7 칸 밖으로 꺼낸 글 = frame-block[data-text-frame] 래퍼 안(레이어 놓기 · 캔버스 끌기 두 길) · 덧: 보이는 폭·글 크기·줄 높이 = 꺼내기 전 · ⌘Z 한 번 = 칸 안 맨 글·래퍼 0
 *   RF15 H2 합친 칸 복사 붙이기 = span 옮김 — ⌘C/V 길이라 실앱 금지 → 합성 입력(frameGridCopyCells · frameGridPasteCells 직접 부름 · editor.js:2942·2955 가 부르는 같은 함수)
 *   레이어 끌기 = page.dragAndDrop(대성 수지 프로브 036dc7b1e · page.mouse 단계 꼴은 레이어 놓기에서 차례 안 바뀜) · 캔버스 끌기 = page.mouse(V85 꼴) · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

/* grids = [[cols, rows, { text: [[r,c,id]] , merge: [r0,c0,r1,c1] }], …] · below = 섹션 직속 글 tBelow */
async function scene(page, grids, { below = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ grids, below }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const out = [];
    for (const [cols, rows, o] of grids) {
      window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
      const id = window.addFrameGrid({ cols, rows, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id); out.push(id);
      const at = (r, cc) => [...h.children].find((k) => window.isFrameGridCell(k) && +k.dataset.gr === r && +k.dataset.gc === cc);
      for (const [r, cc, tid] of (o.text || [])) { window.deselectAll(); window.selectSection(sec); window._activeFrame = at(r, cc); window.addTextBlock('body', { content: tid }); [...at(r, cc).querySelectorAll('.text-block')].pop().id = tid; }
      if (o.merge) window.frameGridMerge(h, ...o.merge);
    }
    if (below) { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addTextBlock('body', { content: '아래 글' }); [...sec.querySelectorAll('.text-block')].pop().id = 'tBelow'; }
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(out[0]).scrollIntoView({ block: 'center', behavior: 'instant' });
    return { hosts: out, sec: sec.id };
  }, { grids, below });
  await settle(page);
  return { errs, ...ids };
}
const cellOf = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); const b = k.getBoundingClientRect(); return { id: k.id, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, { host, r, c });
async function pickGrid(page, host) {
  const k = await cellOf(page, host, 0, 1); await page.mouse.click(k.cx, k.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
}
async function openRow(page, el) {   // el = 호스트 또는 칸 id · 접혀 있을 때만 꺾쇠 진짜 클릭
  const c = await page.evaluate((id) => { const h = document.getElementById(id), it = h._layerItem, ch = it && it.querySelector('.layer-chevron'); if (!ch) return null; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = ch.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, col: !!h._layerGroup?.classList.contains('collapsed') }; }, el);
  expect(c, `[전제] ${el} 꺾쇠`).toBeTruthy(); if (c.col) { await page.mouse.click(c.x, c.y); await frames2(page); }
}
async function layerDnD(page, srcJs, dstJs, where = 'bottom') {
  const m = await page.evaluate(({ srcJs, dstJs }) => { document.querySelectorAll('[data-ss-drag]').forEach((e) => e.removeAttribute('data-ss-drag')); const a = (0, eval)(srcJs), b = (0, eval)(dstJs); if (!a || !b) return null; a.setAttribute('data-ss-drag', 'src'); b.setAttribute('data-ss-drag', 'dst'); b.scrollIntoView({ block: 'center', behavior: 'instant' }); return { ah: a.getBoundingClientRect().height, bh: b.getBoundingClientRect().height }; }, { srcJs, dstJs });
  expect(m, '[전제] 끌 줄 · 놓을 줄').toBeTruthy();
  await page.dragAndDrop('[data-ss-drag="src"]', '[data-ss-drag="dst"]', { sourcePosition: { x: 40, y: m.ah / 2 }, targetPosition: { x: 40, y: where === 'mid' ? m.bh / 2 : m.bh - 2 } }); await frames2(page);
}

/* RF14 덧(지디 F7 85aa82b05 · 대성 261208): 감싼 뒤 보이는 폭 · 글 크기 · 줄 높이 = 꺼내기 전과 같음(text-block 인라인 width 200px 차림 — 래퍼로 옮기든 두든 보이는 크기 같음) · ⌘Z 한 번 = 칸 안 맨 글 · 래퍼 0 */
const look14 = (page) => page.evaluate(() => { const t = document.getElementById('tBody'), cs = getComputedStyle(t), r = t.getBoundingClientRect(), k = r.width / (t.offsetWidth || 1);
  return { w: Math.round(t.offsetWidth), fs: cs.fontSize, lh: cs.lineHeight, inCell: !!t.closest('[data-grid-cell="true"]'), wrapped: !!t.parentElement?.matches('.frame-block[data-text-frame]'), wrappers: document.querySelectorAll('#canvas .frame-block[data-text-frame] #tBody').length }; });
/* 차림 고침(판22 · 네갭 짚음): scene 의 addTextBlock(_activeFrame = 칸)은 칸 안에도 글 래퍼를 먼저 만듦(block-factory.js:505 _makeTextFrame) → tBody 가 처음부터 래퍼 안이라 F7 진짜 꼴이 아니었음
   F7 진짜 꼴 = 칸 안 «맨» text-block(새 그리드 기본 안내 글 = frame-grid.js:1011 k.appendChild(block) · 래퍼 없음) → tBody 를 래퍼에서 꺼내 칸 직속으로 · 래퍼 걷음 · 이력 바닥 다시 찍음([전제] 부모 = 칸) */
const bare14 = (page) => page.evaluate(() => { const t = document.getElementById('tBody'), w = t.parentElement;
  if (w && w.matches('.frame-block[data-text-frame]')) { w.parentElement.insertBefore(t, w); w.remove(); }
  /* 판29 가름(네갭): bindBlock 은 한 번만 묶음(block-drag.js:810 _blockBound) · 끌기 단위 = 묶을 때 자리(:3039 closest 글 래퍼) → 손으로 옮기고 rebindAll 만 하면 끌기 단위가 사라진 래퍼에 남아 draggable 안 섬
     실앱 칸 안 맨 글(frame-grid.js:1227 새 그리드 기본 글 = 칸 직속에서 bindBlock) 과 같게 → 옮긴 뒤 다시 묶음(editor.js 새로 놓인 길 꼴 _blockBound = false; bindBlock) */
  t._blockBound = false; window.bindBlock(t);
  window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
  return { parentIsCell: t.parentElement?.dataset?.gridCell === 'true' }; });
const widen14 = (page) => page.evaluate(() => { const t = document.getElementById('tBody'); t.style.width = '200px'; });
async function undo14(page) { await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); await frames2(page); }

for (const [name, withText] of [['RF12 F5 내용 든 행', true], ['RF12b F5 빈 행', false]]) {
  test(`${name} — 행 경계(행 0) 위로 300px 진짜 끌기 = 모델 track px = 화면 높이(빈 행 = 칸 최소 CSS)`, async ({ page }) => {
    const s = await scene(page, [[2, 2, withText ? { text: [[0, 0, 'tA']] } : {}]]);
    const host = s.hosts[0]; await pickGrid(page, host);
    const g = await waitStableRect(page, '#ss-handles-overlay .fg-gutter[data-axis="row"][data-i="0"]:not(.fg-gutter-end)');
    await page.mouse.move(g.cx, g.cy); await page.mouse.down(); await page.mouse.move(g.cx, g.cy - 150, { steps: 5 }); await page.mouse.move(g.cx, g.cy - 300, { steps: 5 }); await page.mouse.up(); await frames2(page);
    const r = await page.evaluate((host) => { const h = document.getElementById(host), rows = window.readFrameGrid(h).rows, k = [...h.children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '0');
      return { track: rows[0], px: parseFloat(rows[0]) || 0, drawn: k.offsetHeight, minCss: parseFloat(getComputedStyle(k).minHeight) || 0 }; }, host);
    expect(r.track.endsWith('px'), `[전제] 행 0 = px track ${JSON.stringify(r)}`).toBe(true);
    if (withText) expect(Math.abs(r.px - r.drawn) <= 1, `RF12 모델 ${r.track} = 화면 ${r.drawn}`).toBe(true);
    else expect({ eqDrawn: Math.abs(r.px - r.drawn) <= 1, atMin: Math.abs(r.px - r.minCss) <= 1 }, `RF12b 모델 ${r.track} · 화면 ${r.drawn} · 칸 최소 CSS ${r.minCss}`).toEqual({ eqDrawn: true, atMin: true });
    expect(s.errs).toEqual([]);
  });
}
test('RF13 F6 레이어에서 첫 그리드 칸 Body 줄을 펼친 둘째 그리드 B•1 줄에 놓음 = 둘째 그리드 펼침 그대로 · 놓은 Body 줄 보임', async ({ page }) => {
  const s = await scene(page, [[2, 1, { text: [[0, 0, 'tBody']] }], [2, 1, {}]]);
  const [g1, g2] = s.hosts;
  await openRow(page, g1); await openRow(page, await page.evaluate((h) => [...document.getElementById(h).children].find((x) => window.isFrameGridCell(x) && x.dataset.gc === '0').id, g1));
  await openRow(page, g2);
  await layerDnD(page, "document.getElementById('tBody')._layerItem", `[...document.getElementById('${g2}').children].find((x) => window.isFrameGridCell(x) && x.dataset.gc === '1')._layerItem`, 'mid');
  const got = await page.evaluate((g2) => { const t = document.getElementById('tBody'), it = t && t._layerItem; const r = it && it.isConnected ? it.getBoundingClientRect() : null;
    return { moved: !!(t && t.closest('#' + g2)), g2Open: !document.getElementById(g2)._layerGroup?.classList.contains('collapsed'), rowVisible: !!(r && r.height > 0) }; }, g2);
  expect(got.moved, '[전제] Body 가 둘째 그리드 칸으로 옮겨짐').toBe(true);
  expect({ g2Open: got.g2Open, rowVisible: got.rowVisible }, 'RF13').toEqual({ g2Open: true, rowVisible: true });
  expect(s.errs).toEqual([]);
});
test('RF14a F7 레이어 길 — 칸 안 Body 줄을 섹션 줄 목록 끝으로 놓음 = frame-block[data-text-frame] 래퍼 안', async ({ page }) => {
  const s = await scene(page, [[2, 1, { text: [[0, 0, 'tBody']] }]]);
  await openRow(page, s.hosts[0]); await openRow(page, await page.evaluate((h) => [...document.getElementById(h).children].find((x) => window.isFrameGridCell(x) && x.dataset.gc === '0').id, s.hosts[0]));
  expect(await bare14(page), '[전제] 칸 안 맨 글(부모 = 칸 · 래퍼 0)').toEqual({ parentIsCell: true });
  await widen14(page); await frames2(page); const b0 = await look14(page);
  await layerDnD(page, "document.getElementById('tBody')._layerItem", "document.querySelector('#layer-panel-body .layer-section .layer-children').lastElementChild");
  const b1 = await look14(page);
  expect(b1.inCell, '[전제] 칸 밖으로 나옴').toBe(false);
  expect({ wrapped: b1.wrapped, w: b1.w, fs: b1.fs, lh: b1.lh }, `RF14a 래퍼 안 · 보이는 크기 같음 전 ${JSON.stringify(b0)}`).toEqual({ wrapped: true, w: b0.w, fs: b0.fs, lh: b0.lh });
  await undo14(page);
  const b2 = await look14(page);
  expect({ inCell: b2.inCell, wrapped: b2.wrapped, wrappers: b2.wrappers }, 'RF14a ⌘Z 한 번 = 칸 안 맨 글 · 래퍼 0').toEqual({ inCell: true, wrapped: false, wrappers: 0 });
  expect(s.errs).toEqual([]);
});
test('RF14b F7 캔버스 길 — 칸 안 Body 진짜 클릭 고름 → 섹션 «아래 글» 위로 진짜 끌기 = frame-block[data-text-frame] 래퍼 안', async ({ page }) => {
  const s = await scene(page, [[2, 1, { text: [[0, 0, 'tBody']] }]], { below: true });
  expect(await bare14(page), '[전제] 칸 안 맨 글(부모 = 칸 · 래퍼 0)').toEqual({ parentIsCell: true });
  await widen14(page); await frames2(page); const b0 = await look14(page);
  /* 판26 차림 고침: 맨 글은 래퍼 한 겹이 없어져 고르는 클릭 수가 줄 수 있음 — 고른 뒤 한 번 더 누르면 글 편집 진입(contentEditable · block-drag.js:644 끌기 막음) → 고를 때까지만 누름(최대 둘) */
  const r = await waitStableRect(page, '#tBody'); await page.mouse.click(r.cx, r.cy); await frames2(page);
  if (!(await page.evaluate(() => document.getElementById('tBody').classList.contains('selected')))) { await page.mouse.click(r.cx, r.cy); await frames2(page); }
  expect(await page.evaluate(() => document.activeElement?.isContentEditable === true), '[전제] 글 편집 아님(끌기 막힘 아님)').toBe(false);
  expect(await page.evaluate(() => document.getElementById('tBody').classList.contains('selected')), '[전제] Body 고름').toBe(true);
  /* 판28 차림 고침: page.mouse 단계 끌기 = [전제] 끌기 시작 실패(.dragging 0) — 캔버스 블럭 끌기는 HTML5 dragstart(block-drag.js:645 dataTransfer) · 수지 프로브(레이어)와 같은 까닭 짐작
     → page.dragAndDrop(HTML5) · 놓는 점 그대로(아래 글 75%) · 고름은 진짜 클릭 그대로 */
  const t = await waitStableRect(page, '#tBelow');
  await page.dragAndDrop('#tBody', '#tBelow', { sourcePosition: { x: Math.max(4, r.width / 2), y: Math.max(4, r.height / 2) }, targetPosition: { x: t.width / 2, y: t.height * 0.75 } });
  await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  const b1 = await look14(page);
  expect(b1.inCell, '[전제] 칸 밖으로 나옴 — inCell 이 false 여야(받음 true = 아직 칸 안)').toBe(false);
  expect({ wrapped: b1.wrapped, w: b1.w, fs: b1.fs, lh: b1.lh }, `RF14b 래퍼 안 · 보이는 크기 같음 전 ${JSON.stringify(b0)}`).toEqual({ wrapped: true, w: b0.w, fs: b0.fs, lh: b0.lh });
  await undo14(page);
  const b2 = await look14(page);
  expect({ inCell: b2.inCell, wrapped: b2.wrapped, wrappers: b2.wrappers }, 'RF14b ⌘Z 한 번 = 칸 안 맨 글 · 래퍼 0').toEqual({ inCell: true, wrapped: false, wrappers: 0 });
  expect(s.errs).toEqual([]);
});
test('RF15 H2 합친 칸(0·0~0·1) 복사 → 칸(1·0) 붙이기(합성: frameGridCopyCells · frameGridPasteCells) = 붙인 자리도 2칸 합침(span 옮김)', async ({ page }) => {
  const s = await scene(page, [[3, 2, { text: [[0, 0, 'tM']], merge: [0, 0, 0, 1] }]]);
  const host = s.hosts[0];
  const r = await page.evaluate((host) => { const h = document.getElementById(host); const at = (r, c) => [...h.children].find((k) => window.isFrameGridCell(k) && +k.dataset.gr === r && +k.dataset.gc === c);
    window.deselectAll(); const src = at(0, 0); src.classList.add('selected'); window._activeFrame = src;
    const copied = window.frameGridCopyCells();
    window.deselectAll(); const dst = at(1, 0); dst.classList.add('selected'); window._activeFrame = dst;
    const pasted = window.frameGridPasteCells();
    const cells = window.readFrameGrid(h).cells.map((k) => ({ r: k.r, c: k.c, rs: k.rs, cs: k.cs }));
    return { copied: !!copied, pasted: !!pasted, cells };
  }, host);
  expect({ copied: r.copied, pasted: r.pasted }, `[전제] 합성 복사·붙이기 돎 ${JSON.stringify(r)}`).toEqual({ copied: true, pasted: true });
  expect(r.cells.some((k) => k.r === 1 && k.c === 0 && k.cs === 2), `RF15 붙인 자리 span ${JSON.stringify(r.cells)}`).toBe(true);
  expect(s.errs).toEqual([]);
});
