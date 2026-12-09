/* frame-grid-84-layer-into-cell.dom.spec.js — 현빈 13038 ③ · 시트 0.9.15 84 · 대성 261207 · 샤샤
 *   새 그리드 레이어 패널: 칸 밖으로 빼기는 됨 · 다시 칸 안 넣기가 안 됨 → 되게.
 *   뿌리(5deb1074c): 레이어 줄 놓기는 섹션 줄 목록(layer-panel.js children drop) 하나뿐 — 안내선 = 섹션 «직속» 줄 사이(section-drag.js getLayerDragAfterItem) ·
 *     넣는 부모 = sectionInner/merged-part 만(okParent) ⇒ 칸 줄 위·칸 안 줄 사이에 놓아도 섹션 끝 여백 앞으로 감.
 *   B1 칸 A 글 줄을 섹션으로 끌어 뺌([전제] 됨) → 빈 칸 A 줄 위에 놓음 = 칸 A 안 · 저장 → 다시 열기 같음 · ⌘Z 한 번 = 뺀 자리
 *   B2 섹션 글 줄을 칸 B 안 글 줄 «위 반»에 놓음 = 칸 B 안 · 그 글 앞
 *   ★진짜 끌기 = page.mouse(down · move steps · up) · HTML5 dragstart/dragover/drop 은 브라우저가 냄 · 고정 대기 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-84-layer-into-cell.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

async function scene(page, withB) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (withB) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    window.deselectAll(); window._activeFrame = cells[0]; window.addTextBlock('body', { content: '칸 A 글' }); [...cells[0].querySelectorAll('.text-block')].pop().id = 'tA';
    if (withB) { window.deselectAll(); window._activeFrame = cells[1]; window.addTextBlock('body', { content: '칸 B 글' }); [...cells[1].querySelectorAll('.text-block')].pop().id = 'tB'; }
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel();
    ['tA', 'tB'].forEach((t) => { const b = document.getElementById(t); if (b) window.highlightBlock(b); });   // 칸까지 펼침(펼침 기억 = _revealGridAncestors)
    window.deselectAll(); window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    return { host: id, a: cells[0].id, b: cells[1].id, sec: sec.id };
  }, withB);
  await frames2(page);
  return { errs, ...ids };
}
/* 그 블럭의 레이어 줄 가운데(끌 손잡이) · 줄이 화면 밖이면 그 줄을 가운데로 */
const rowBox = (page, js) => page.evaluate((js) => { const el = (0, eval)(js); const row = el && el._layerItem; if (!row || !row.isConnected) return null;
  row.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = row.getBoundingClientRect(); return { x: r.left + Math.min(60, r.width / 2), y: r.top + r.height / 2, top: r.top, h: r.height }; }, js);
async function drag(page, from, to) {
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  await page.mouse.move(from.x + 4, from.y + 6, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 12 }); await page.mouse.move(to.x, to.y + 1); await frames2(page);
  await page.mouse.up(); await frames2(page);
}
const where = (page, t, ids) => page.evaluate(({ t, ids }) => { const b = document.getElementById(t); if (!b) return 'none';
  const cell = b.closest('[data-grid-cell]'); return cell ? (cell.id === ids.a ? 'A' : cell.id === ids.b ? 'B' : 'cell?') : (b.closest('.section-block')?.id === ids.sec ? 'sec' : 'out'); }, { t, ids });

test('B1 칸 A 글 빼기(됨) → 빈 칸 A 줄 위에 놓기 = 칸 A 안 · 저장→다시 열기 같음 · ⌘Z 한 번 = 뺀 자리', async ({ page }) => {
  const s = await scene(page, false);
  expect(await where(page, 'tA', s), '[전제] 글 = 칸 A').toBe('A');
  // ① 빼기 — 섹션 줄 목록 맨 아래 여백(마지막 줄 아래 반)에 놓음
  const src1 = await rowBox(page, "document.getElementById('tA')");
  const end = await page.evaluate((sec) => { const L = document.getElementById(sec)._layerItem?.closest?.('.layer-section') || document.querySelector('#layer-panel-body .layer-section');
    const kids = L.querySelector('.layer-children'); const last = kids.lastElementChild.getBoundingClientRect(); return { x: last.left + 60, y: last.bottom - 3 }; }, s.sec);
  await drag(page, src1, end);
  expect(await where(page, 'tA', s), '[전제] 빼기 = 섹션(됨)').toBe('sec');
  const outHtml = await page.evaluate(() => window.getSerializedCanvas());
  // ② 다시 넣기 — 빈 칸 A 줄 가운데에 놓음
  const src2 = await rowBox(page, "document.getElementById('tA')");
  const cellA = await rowBox(page, `document.getElementById('${s.a}')`);
  expect(cellA, '[전제] 칸 A 줄 보임').toBeTruthy();
  await drag(page, src2, cellA);
  expect(await where(page, 'tA', s), 'B1 칸 A 줄 위에 놓음 = 칸 A 안').toBe('A');
  // ③ 저장 → 다시 열기
  const rt = await page.evaluate(({ a }) => { const ser = window.getSerializedCanvas(); window.restoreSnapshot({ canvas: ser, settings: {}, selection: null });
    const b = document.getElementById('tA'); return { same: ser === window.getSerializedCanvas(), inA: !!b && b.closest('[data-grid-cell]')?.id === a }; }, s);
  expect(rt, 'B1 저장 → 다시 열기 = 같음 · 칸 A 안').toEqual({ same: true, inA: true });
  // ④ ⌘Z 한 번 = 뺀 자리(다시 열기는 이력 밖 — 넣기 한 걸음만 되돌림)
  await page.evaluate(() => window.undo()); await frames2(page);
  expect(await where(page, 'tA', s), 'B1 ⌘Z 한 번 = 섹션(뺀 자리)').toBe('sec');
  expect(await page.evaluate(() => window.getSerializedCanvas()), 'B1 ⌘Z 한 번 = 뺀 뒤 저장본과 같음').toBe(outHtml);
  expect(s.errs).toEqual([]);
});

test('B2 섹션 글 줄 → 칸 B 안 글 줄 위 반에 놓기 = 칸 B 안 · 그 글 앞', async ({ page }) => {
  const s = await scene(page, true);
  // 칸 A 글을 먼저 뺀다(섹션 글 하나 만들기 — B1 ① 과 같은 길)
  const src1 = await rowBox(page, "document.getElementById('tA')");
  const end = await page.evaluate(() => { const kids = document.querySelector('#layer-panel-body .layer-section .layer-children'); const last = kids.lastElementChild.getBoundingClientRect(); return { x: last.left + 60, y: last.bottom - 3 }; });
  await drag(page, src1, end);
  expect(await where(page, 'tA', s), '[전제] 섹션 글').toBe('sec');
  expect(await where(page, 'tB', s), '[전제] 칸 B 글').toBe('B');
  const src2 = await rowBox(page, "document.getElementById('tA')");
  const tb = await rowBox(page, "document.getElementById('tB')");
  expect(tb, '[전제] 칸 B 글 줄 보임').toBeTruthy();
  await drag(page, src2, { x: tb.x, y: tb.top + Math.max(2, tb.h * 0.25) });
  expect(await where(page, 'tA', s), 'B2 칸 B 안').toBe('B');
  const order = await page.evaluate((b) => [...document.getElementById(b).querySelectorAll('.text-block')].map((e) => e.id), s.b);
  expect(order, 'B2 그 글 앞').toEqual(['tA', 'tB']);
  expect(s.errs).toEqual([]);
});
