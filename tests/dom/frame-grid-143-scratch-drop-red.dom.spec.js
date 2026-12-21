/* frame-grid-143-scratch-drop-red.dom.spec.js — 시트 0.9.15 143행 NEWGRID-PARITY-SCRATCH-DROP-01 (PARITY 53) · 빨 먼저(intel-탑-b-ngopen · 탑-b 261216 · 앱 0)
 *   옛 그리드 = 스크래치 그림을 칸에 놓으면 칸 안으로 · 새 그리드 = js/canvas-scratch-drop.js _classifyDrop 에 새 그리드 칸 갈래 0
 *     → 칸(.frame-block)이 rowLike 에 걸려 kind 'insert' · inner = section-inner → 그림이 칸 «밖» 섹션 몸에 들어감
 *   부르는 길 = 사람 손과 같은 차례: previewScratchDropAt(놓을 점) → commitScratchDropAt(같은 점, src) → 부르는 자(scratch-pad.js:1523·1548)처럼 pushHistory 한 칸
 *     (shortcut: scratch-pad 끌기 몸·sideEffects 는 안 탐 — 판정·넣기 자리만 봄 · 칸 갈래가 생기면 진짜 스크래치 끌기 판 덧)
 *   R1(빨 기대) 칸 A 가운데 놓기 = 새 그림이 칸 A 안
 *   K1(대조 · 0.9.14 지킴 · 원문) 같은 놓기 뒤 그리드 칸 수·합침·칸 안 블럭 그대로 + 새 그림 한 군데(문서에 하나) + ⌘Z 한 번 = 그림 사라짐 · 칸 그대로
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-143-scratch-drop-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구(13579 ④)

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    window.deselectAll(); window._activeFrame = cells[0]; window.addTextBlock('body', { content: '칸 A 글' }); [...cells[0].querySelectorAll('.text-block')].pop().id = 'tA';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, a: cells[0].id, b: cells[1].id };
  });
  await settle(page);
  return { errs, ...ids };
}

/* 그리드 꼴 + 새 그림 자리 읽기 */
const read = (page, s) => page.evaluate(({ host, a, b }) => {
  const h = document.getElementById(host), g = window.readFrameGrid(h);
  const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
  const kids = (id) => [...document.getElementById(id).querySelectorAll('.text-block')].map((e) => e.id);   // 칸 안 글(그림 자리는 assetInA 로 따로)
  const assets = [...document.querySelectorAll('#canvas .asset-block')];
  return { cols: g.cols.length, rows: g.rows.length, merges: JSON.stringify(g.merges || []), cells: cells.map((k) => k.id),
    aKids: kids(a),
    bKids: kids(b), assetCount: assets.length, assetInA: assets.some((e) => document.getElementById(a).contains(e)) };
}, s);

async function dropOnCellA(page, s) {
  return page.evaluate(({ a, png }) => {
    const r = document.getElementById(a).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const kind = window.previewScratchDropAt(x, y);
    const ok = window.commitScratchDropAt(x, y, png);
    if (ok) window.pushHistory?.('스크래치→섹션 변환');   // 부르는 자(scratch-pad.js:1548)와 같은 한 칸
    return { kind, ok };
  }, { a: s.a, png: PNG });
}

test('K1 [대조 · 0.9.14 지킴] 칸 A 위 스크래치 놓기 = 그리드 칸 수·합침·칸 안 블럭 그대로 + 그림 한 군데 + ⌘Z 한 번 = 사라짐', async ({ page }) => {
  const s = await scene(page);
  const b0 = await read(page, s);
  expect(b0, '[전제] 2×1 · 합침 0 · 칸 A = tA · 그림 0').toMatchObject({ cols: 2, rows: 1, merges: '[]', aKids: ['tA'], bKids: [], assetCount: 0 });
  const d = await dropOnCellA(page, s);
  expect(d.ok, `[전제] 놓기 됨(kind ${d.kind})`).toBe(true);
  await settle(page);
  const b1 = await read(page, s);
  expect({ cols: b1.cols, rows: b1.rows, merges: b1.merges, cells: b1.cells, aKids: b1.aKids, bKids: b1.bKids, assetCount: b1.assetCount },
    'K1 놓은 뒤 그리드 그대로 · 그림 하나').toEqual({ cols: 2, rows: 1, merges: '[]', cells: b0.cells, aKids: ['tA'], bKids: [], assetCount: 1 });
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z'); await settle(page);
  const b2 = await read(page, s);
  expect({ cols: b2.cols, rows: b2.rows, merges: b2.merges, cells: b2.cells, aKids: b2.aKids, assetCount: b2.assetCount },
    'K1 ⌘Z 한 번 = 그림 사라짐 · 그리드 그대로').toEqual({ cols: 2, rows: 1, merges: '[]', cells: b0.cells, aKids: ['tA'], assetCount: 0 });
  expect(s.errs).toEqual([]);
});

test('R1 새 그리드 칸 A 가운데 스크래치 놓기 = 그림이 칸 A 안(옛 그리드 결 · PARITY 53)', async ({ page }) => {
  const s = await scene(page);
  const d = await dropOnCellA(page, s);
  expect(d.ok, `[전제] 놓기 됨(kind ${d.kind})`).toBe(true);
  await settle(page);
  const b1 = await read(page, s);
  expect({ assetCount: b1.assetCount, assetInA: b1.assetInA, kind: d.kind }, 'R1 그림 하나 · 칸 A 안').toMatchObject({ assetCount: 1, assetInA: true });
  expect(s.errs).toEqual([]);
});
