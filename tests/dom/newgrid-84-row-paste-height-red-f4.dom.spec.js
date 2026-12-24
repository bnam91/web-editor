/* newgrid-84-row-paste-height-red-f4 — 0.9.16 B 84행 NEWGRID-ROW-PASTE-HEIGHT-NOT-COPIED-01 빨 먼저(f4 · 탑 261225 · 바탕 7f4fd573a · 앱 0)
 *   원문: 줄 손잡이로 고른 줄을 ⌘C→⌘V 하면 붙은 새 줄 높이가 베낀 줄 높이가 아님(60→72 · 120→222)
 *   장면 = _ng-clip-scene 2열×3행 · 행 1 = 글 든 칸(90) · 행 2 = 빈 100px · 행 3 = 빈 120px(dataset.gridRows + applyFrameGrid = 패널 행 높이 칸이 쓰는 꼴) · 이력 새로
 *     빈 행만 베낌 = 글 높이가 행을 밀지 않게(첫 판: 글 든 60 행 = 62) · 60 대신 100 = 빈 칸 보이는 하한 72(둘째 판 실측: 빈 60px 행 = 72 로 보임 → 원문 «60→72»가 붙임 아닌 하한일 수 있음 · 탑에 적음)
 *   줄 고름 = 그리드 진짜 클릭 → 행 머리띠 진짜 클릭 · ⌘C/⌘V = page.keyboard(OS 클립 막음) · 붙는 자리 = 고른 행 아래(#277 R1 꼴)
 *   높이 = 모델(readFrameGrid rows[i] track 글) + 보이는 높이(그 행 첫 칸 offsetHeight · 줌 100)
 *   R1 행 2(100) ⌘C → 행 3(120) 고름 ⌘V = 4행 · 새 행 4 = 행 2 와 track·보이는 높이 같음 · 행 1~3 그대로
 *   R2 행 3(120) ⌘C → 행 2(100) 고름 ⌘V = 4행 · 새 행 3 = 120 · 옛 행 3 → 행 4(120)
 *     베낀 행 ≠ 고른 행 높이로 둠(셋째 판: 붙인 행 = 고른 행 높이 · 같은 높이 짝은 가름 못 함)
 * 안 잰 것: 열 너비 · 자동(auto) 행 · 합친 칸 걸친 행 · ⌘Z. */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, pickHost, tapBand } = require('./_ng-clip-scene.js');

async function setup(page) {
  const s = await scene(page, { cols: 2, rows: 3 });
  await page.evaluate((id) => { const h = document.getElementById(id); h.dataset.gridRows = JSON.stringify([{ s: '90px' }, { s: '100px' }, { s: '120px' }]); window.applyFrameGrid(h); window.clearHistory?.(); window.pushHistory?.(); }, s.host);
  await settle(page);
  return s;
}
const heights = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host));
  return g.rows.map((t, i) => ({ t, px: g.cells.find((k) => k.r === i && k.c === 0)?.el.offsetHeight ?? null })); }, host);
const key = async (page, k) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press(k); await frames2(page); await frames2(page); };
const band = async (page, i) => { await tapBand(page, 'row', i);
  expect(await page.evaluate(() => { const b = window.frameGridBandSel?.(); return b ? `${b.axis}${b.i}` : null; }), `[전제] 행 ${i + 1} 머리띠 고름`).toBe(`row${i}`); };

for (const [name, src, dst, want] of [['R1', 1, 2, 100], ['R2', 2, 1, 120]]) {
  test(`${name} 행 ${src + 1}(${want}) ⌘C → 행 ${dst + 1} ⌘V = 붙인 행 높이 ${want}`, async ({ page }) => {
    const s = await setup(page);
    const h0 = await heights(page, s.host);
    expect(h0.map((r) => r.px), '[전제] 보이는 행 높이 90 · 100 · 120').toEqual([90, 100, 120]);
    await pickHost(page, s, 2); await band(page, src); await key(page, 'Meta+c');
    await band(page, dst); await key(page, 'Meta+v'); await settle(page);
    const h = await heights(page, s.host);
    expect(h.length, `[전제] ⌘V = 4행(지금 ${JSON.stringify(h)})`).toBe(4);
    const want4 = [...h0.slice(0, dst + 1), h0[src], ...h0.slice(dst + 1)];   // 붙인 행 = 고른 행 바로 아래
    expect(h, `84행 붙인 행(${dst + 2}) 높이 = 베낀 행 ${src + 1}(${want}) · 나머지 그대로`).toEqual(want4);
    expect(s.errs).toEqual([]);
  });
}
