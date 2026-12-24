/* newgrid-85-row-cut-paste-undo-red-f4 — 0.9.16 B 85행 NEWGRID-ROW-CUT-PASTE-UNDO-TWO-STEPS-01 빨 먼저(f4 · 탑 261225 · 바탕 7f4fd573a · 앱 0)
 *   원문: 합친 칸 걸친 줄 ⌘X→⌘V 뒤 ⌘Z 한 번 = 붙임만 되돌림 · 두 번 눌러야 원래(0.9.15 #354 «되돌리기 한 번에 원래대로»와 어긋남)
 *   장면 = _ng-clip-scene 2열×3행 · c0 행 1·2 세로 합침(frameGridMerge · #277d 꼴) · 이력 새로
 *   줄 고름 = 그리드 진짜 클릭 → 행 머리띠 진짜 클릭 · ⌘X/⌘V/⌘Z = page.keyboard(OS 클립 막음)
 *   모델 = readFrameGrid 칸 [r, c, rs, cs, 글] + 행 수
 *   R1 행 1(합친 칸 걸침) ⌘X → 남은 끝 행 고름 ⌘V → ⌘Z 한 번 = ⌘X 앞 모델 그대로
 * 안 잰 것: 합친 칸 없는 행 · ⌘⇧Z · 붙인 뒤 모델 꼴(#277d 몫). */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, pickHost, tapBand } = require('./_ng-clip-scene.js');

const model = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host));
  return { rows: g.rows.length, cols: g.cols.length, cells: g.cells.map((k) => [k.r, k.c, k.rs, k.cs, [...k.el.querySelectorAll('.text-block')].map((t) => t.textContent.trim()).join('|')]).sort((a, b) => (a[0] - b[0]) || (a[1] - b[1])) }; }, host);
const key = async (page, k) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press(k); await frames2(page); await frames2(page); await settle(page); };
const band = async (page, i) => { await tapBand(page, 'row', i);
  expect(await page.evaluate(() => { const b = window.frameGridBandSel?.(); return b ? `${b.axis}${b.i}` : null; }), `[전제] 행 ${i + 1} 머리띠 고름`).toBe(`row${i}`); };

test('R1 합친 칸 걸친 행 ⌘X → ⌘V → ⌘Z 한 번 = 처음 그대로', async ({ page }) => {
  const s = await scene(page, { cols: 2, rows: 3 });
  const cells = await page.evaluate((host) => { const h = document.getElementById(host); window.frameGridMerge(h, 0, 0, 1, 0); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((k) => k.id); }, s.host);
  await frames2(page);
  const s2 = { ...s, cells };
  const m0 = await model(page, s.host);
  expect(m0.cells.some((k) => k[0] === 0 && k[1] === 0 && k[2] === 2), '[전제] c0 행 1·2 합친 칸 rs2').toBe(true);
  await pickHost(page, s2, cells.length - 1); await band(page, 0); await key(page, 'Meta+x');
  const mCut = await model(page, s.host);
  expect(mCut, '[전제] ⌘X 가 모델을 바꿈').not.toEqual(m0);
  await band(page, mCut.rows - 1); await key(page, 'Meta+v');
  const mPaste = await model(page, s.host);
  expect(mPaste, '[전제] ⌘V 가 모델을 바꿈').not.toEqual(mCut);
  await key(page, 'Meta+z');
  expect(await model(page, s.host), `85행 ⌘Z 한 번 = ⌘X 앞(붙인 뒤 ${JSON.stringify(mPaste)} · 자른 뒤 ${JSON.stringify(mCut)})`).toEqual(m0);
  expect(s.errs).toEqual([]);
});
