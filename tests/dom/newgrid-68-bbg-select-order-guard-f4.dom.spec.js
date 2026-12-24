/* newgrid-68-bbg-select-order-guard-f4 — 0.9.16 B 68행 NEWGRID-BBG-SELECT-SKIPS-GRID-LEVEL-01 · ★지킴 · 지디 261225(f4 · 앱 0)
 *   ★합성 CDP 클릭 · 원판 HID 결함은 못 잡음 · 68 근거로 쓰지 말 것(지디 261225 · 68 진짜 판정 = 미카사3 HID 두 판)
 *   원문: bbg 켠 새 그리드에서 칸 클릭 = 1번째 bbg 틀 · 2번째 칸(그리드 층 건너뜀) · 그리드는 Esc 로만
 *   ★판(지디 261225): 7f4fd573a 에서 고쳐짐 = 차례 틀 → 그리드 → 칸(Figma 꼴) → 되돌아오지 않게 지킴
 *   장면 = 미카사3 원 장면(hub-in/mikasa/bbg-68-scene README a4c9b342): 새 섹션 + 위 글 + addFrameGrid 2×2(gap 16 · cellPad 8) + 아래 글
 *     → 칸 r0c1 진짜 클릭 = 그리드 고름 → Component 탭 → #ss-grid-bbg-toggle 진짜 클릭 = bbg 틀이 감쌈 → 고름 풀기
 *   G1 칸 r0c1 진짜 클릭 셋 = bbg 틀 → 그리드 → 칸 · Esc = 그리드
 *   K1 [양성대조 · 지디 261225 ⓐ] 그리드 층 건너뛰게 심은 장면 = 틀 고른 뒤 둘째 누름 자리에 칸 고름을 심음(원판 꼴) → 읽개가 «건너뜀»으로 가름
 *     ★까닭: 하네스 몫 · CDP 합성 클릭은 원판 7c819c7c7 결함(틀 → 칸) 재현 0(f4 261225 실측: 원판에서도 틀 → 그리드 → 칸) · 실 결함 지킴 = 미카사3 HID 판
 * 안 잰 것: bbg 끈 뒤 · 다른 칸 · 칸 안 글 누름. */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const ctr = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, id);

async function order(page, plant) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; };
    reset(); window.addTextBlock('body', { content: '위 글' });
    reset(); const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 });
    reset(); window.addTextBlock('body', { content: '아래 글' });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    const h = document.getElementById(id);
    return { host: id, sec: sec.id, cells: [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((k) => k.id) };
  });
  await raf(page);
  /* 고름 읽개 = .selected 꼴(칸 > 그리드 > 틀 · 섹션은 뺌) — 원판 7c819c7c7 은 그리드 고름에 _activeFrame 을 안 둠(양성대조 첫 판 실측 null · 미카사3 README «host.selected») */
  const who = () => page.evaluate((s) => { const h = document.getElementById(s.host), on = (e) => !!e?.classList.contains('selected');
    if (s.cells.some((id) => on(document.getElementById(id)))) return 'cell'; if (on(h)) return 'grid';
    const b = h.parentElement; if (b?.dataset?.gridBbg === '1' && on(b)) return 'bbg'; return [...document.querySelectorAll('.selected')].map((e) => e.id || String(e.className).split(' ')[0]).join(',') || null; }, s);
  /* 누름 전 칸 자리 굳음(waitStableRect · _ng-clip-scene pickHost 꼴) — 첫 판 묶음에서 첫 클릭이 섹션만 고른 적 있음(자리 덜 굳음 짐작) */
  const tap = async () => { await waitStableRect(page, `#${s.cells[1]}`); const p = await ctr(page, s.cells[1]); await page.mouse.click(p.x, p.y); await raf(page); return who(); };
  expect(await tap(), '[전제] 첫 클릭 = 그리드').toBe('grid');
  await rpTab(page, 'component'); await raf(page);
  const t = await page.evaluate(() => { const e = document.getElementById('ss-grid-bbg-toggle'); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return b.width ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : null; });
  expect(t, '[전제] Component 탭 #ss-grid-bbg-toggle 보임·켜짐').toBeTruthy();
  await page.mouse.click(t.x, t.y); await raf(page);
  expect(await page.evaluate((h) => { const b = document.getElementById(h).parentElement; return b?.dataset?.gridBbg === '1' && b.children.length === 1; }, s.host), '[전제] bbg 틀이 그리드를 감쌈').toBe(true);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await raf(page);
  /* 심음(K1) = 둘째 누름 대신 칸 고름(앱 고름 함수 아닌 표식만 · 원판 «틀 → 칸» 꼴) */
  const plantCell = () => page.evaluate((s) => { window.deselectAll(); const k = document.getElementById(s.cells[1]); k.classList.add('selected'); window._activeFrame = k; }, s).then(() => raf(page)).then(() => who());
  const seq = [await tap(), plant ? await plantCell() : await tap(), await tap()];
  await page.keyboard.press('Escape'); await raf(page);
  return { seq, esc: await who(), errs };
}
test('G1 지킴 · 지디 261225 · bbg 감싼 새 그리드 칸 누름 차례 = 틀 → 그리드 → 칸 · Esc = 그리드', async ({ page }) => {
  const r = await order(page, false);
  expect({ seq: r.seq, esc: r.esc }, '68행 지킴 · 지디 261225 차례 틀 → 그리드 → 칸 · Esc = 그리드').toEqual({ seq: ['bbg', 'grid', 'cell'], esc: 'grid' });
  expect(r.errs).toEqual([]);
});
test('K1 [양성대조] 그리드 층 건너뛰게 심음 = 읽개가 건너뜀으로 가름(하네스 몫 · 실 결함 지킴 = 미카사3 HID 판)', async ({ page }) => {
  const r = await order(page, true);
  expect({ first: r.seq[0], second: r.seq[1], guard: JSON.stringify(r.seq) === JSON.stringify(['bbg', 'grid', 'cell']) }, `[양성대조] 심은 장면 읽음 ${JSON.stringify(r.seq)}`).toEqual({ first: 'bbg', second: 'cell', guard: false });
  expect(r.errs).toEqual([]);
});
