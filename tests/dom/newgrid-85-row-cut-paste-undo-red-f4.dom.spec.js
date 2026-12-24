/* newgrid-85-row-cut-paste-undo-red-f4 — 0.9.16 B 85행 NEWGRID-ROW-CUT-PASTE-UNDO-TWO-STEPS-01 · ★갈음(지디 261225 Figma 꼴 · 앱 손 0)
 *   원문: 합친 칸 걸친 줄 ⌘X→⌘V 뒤 ⌘Z 한 번 = 붙임만 되돌림 · 두 번 눌러야 원래
 *   ★판(지디 261225): 그 꼴이 Figma 꼴(자르기·붙이기 = 이력 두 칸) = 결함 아님 → 이 시험은 그 꼴을 지킨다(옛 단언 «⌘Z 한 번 = 처음» 걷음)
 *   장면 = _ng-clip-scene 2열×3행 · c0 행 1·2 세로 합침(frameGridMerge · #277d 꼴) · 이력 새로
 *   줄 고름 = 그리드 진짜 클릭 → 행 머리띠 진짜 클릭 · ⌘X/⌘V/⌘Z = page.keyboard(OS 클립 막음)
 *   읽개 undoSteps = ⌘Z 한 번 뒤·두 번 뒤 모델이 각각 «자른 뒤»·«처음» 중 어느 것인가
 *   R1 ⌘X → ⌘V → ⌘Z 한 번 = 자른 뒤 꼴(붙임만 되돌림) · 두 번 = 처음(자르기 앞)
 *   K1 [양성대조] 자르기를 이력에 안 남게 심은 장면(⌘X 동안 pushHistory·ensureHistoryCheckpoint 막음 · ⌘V 의 «붙여넣기 전» 표본도 막음)
 *      = ⌘Z 한 번에 처음으로 감 → 읽개가 z1 = 처음 으로 읽음(R1 꼴이면 빨이 된다는 증거)
 * 안 잰 것: 합친 칸 없는 행 · ⌘⇧Z · 붙인 뒤 모델 꼴(#277d 몫). */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, pickHost, tapBand } = require('./_ng-clip-scene.js');

const model = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host));
  return { rows: g.rows.length, cols: g.cols.length, cells: g.cells.map((k) => [k.r, k.c, k.rs, k.cs, [...k.el.querySelectorAll('.text-block')].map((t) => t.textContent.trim()).join('|')]).sort((a, b) => (a[0] - b[0]) || (a[1] - b[1])) }; }, host);
const key = async (page, k) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press(k); await frames2(page); await frames2(page); await settle(page); };
const band = async (page, i) => { await tapBand(page, 'row', i);
  expect(await page.evaluate(() => { const b = window.frameGridBandSel?.(); return b ? `${b.axis}${b.i}` : null; }), `[전제] 행 ${i + 1} 머리띠 고름`).toBe(`row${i}`); };
const hush = (page, on, which) => page.evaluate(({ on, which }) => { if (on) { window.__hold = window.__hold || {}; for (const f of which) { window.__hold[f] = window[f]; window[f] = () => {}; } } else { for (const f of which) window[f] = window.__hold[f]; } }, { on, which });

async function undoSteps(page, plant) {
  const s = await scene(page, { cols: 2, rows: 3 });
  const cells = await page.evaluate((host) => { const h = document.getElementById(host); window.frameGridMerge(h, 0, 0, 1, 0); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((k) => k.id); }, s.host);
  await frames2(page);
  const m0 = await model(page, s.host);
  expect(m0.cells.some((k) => k[0] === 0 && k[1] === 0 && k[2] === 2), '[전제] c0 행 1·2 합친 칸 rs2').toBe(true);
  await pickHost(page, { ...s, cells }, cells.length - 1); await band(page, 0);
  if (plant) await hush(page, true, ['pushHistory', 'ensureHistoryCheckpoint']);
  await key(page, 'Meta+x');
  if (plant) await hush(page, false, ['pushHistory', 'ensureHistoryCheckpoint']);
  const mCut = await model(page, s.host);
  expect(mCut, '[전제] ⌘X 가 모델을 바꿈').not.toEqual(m0);
  await band(page, mCut.rows - 1);
  if (plant) await hush(page, true, ['ensureHistoryCheckpoint']);
  await key(page, 'Meta+v');
  if (plant) await hush(page, false, ['ensureHistoryCheckpoint']);
  const mPaste = await model(page, s.host);
  expect(mPaste, '[전제] ⌘V 가 모델을 바꿈').not.toEqual(mCut);
  const name = (m) => JSON.stringify(m) === JSON.stringify(m0) ? 'orig' : JSON.stringify(m) === JSON.stringify(mCut) ? 'cut' : JSON.stringify(m) === JSON.stringify(mPaste) ? 'paste' : JSON.stringify(m);
  await key(page, 'Meta+z'); const z1 = name(await model(page, s.host));
  await key(page, 'Meta+z'); const z2 = name(await model(page, s.host));
  return { z1, z2, errs: s.errs };
}

test('R1 지디 261225 Figma 꼴 · 합친 칸 걸친 행 ⌘X → ⌘V → ⌘Z 한 번 = 자른 뒤 · 두 번 = 처음', async ({ page }) => {
  const r = await undoSteps(page, false);
  expect({ z1: r.z1, z2: r.z2 }, '85행 지디 261225 Figma 꼴 = ⌘Z 한 번 붙임만 · 두 번 자르기 앞').toEqual({ z1: 'cut', z2: 'orig' });
  expect(r.errs).toEqual([]);
});
test('K1 [양성대조] 자르기 이력 막아 심은 장면 = ⌘Z 한 번에 처음 → 읽개가 가름', async ({ page }) => {
  const r = await undoSteps(page, true);
  expect(r.z1, `[양성대조] 심은 장면 ⌘Z 한 번 = 처음(R1 꼴이면 빨 · 읽은 ${JSON.stringify(r)})`).toBe('orig');
  expect(r.errs).toEqual([]);
});
