/* gf-convert-rev.dom.spec.js — 그리드=프레임모드 8 CONV-REV «새 호스트 → 옛 grid-block»(PLAN ③-3 판정 1·2 · 되돌림 쪽).
 * 자: 옛 → 새 → 옛 왕복이면 dataset(cols·rows·cells·merges·valign·cellPadY·간격) 같고 렌더(칸 상자·줄 innerHTML) 같다 ·
 *     새 쪽에서 글자를 고치면 그 글만 옛 줄로 간다 · 매핑 밖(그림 블럭을 칸에 넣음 · px 열)이면 거절 + DOM 무변 · 되짓기 한 번 = ⌘Z 한 번.
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-rev.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text, x) => ({ type, text, ...x });
const OPTS = { cols: [{ width: 1, bg: '#eeeeee', padding: 12, lines: [T('h2', '제목'), T('body', '본문', { marginTop: 8 })] }, { width: 2, align: 'center', lines: [T('label', '라벨'), { type: 'gap', height: 20 }] }],
  rows: [{ height: 'auto' }, { height: 120 }], cells: [[{}, { bg: '#123456' }], [{ lines: [T('h3', '셋째')], valign: 'middle', radius: 8 }, { lines: [T('caption', '끝', { color: '#ff0000' })] }]], gap: 16 };
const KEYS = ['cols', 'rows', 'cells', 'merges', 'valign', 'cellPadY', 'rowGap', 'colGap'];
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async ({ o, KEYS }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    const { block } = window.addGridBlock(o);
    Object.assign(block.dataset, { rowGap: '10', colGap: '16', cellPadY: '4', merges: JSON.stringify([{ r: 0, c: 0, rs: 2, cs: 1 }]) });
    window.renderDuoBlock(block);
    const snap = (b) => ({ ds: Object.fromEntries(KEYS.map((k) => [k, b.dataset[k]])),
      cells: [...b.querySelectorAll('.grd-inner > .grd-cell')].map((k) => { const R = k.getBoundingClientRect(); return [k.dataset.r, k.dataset.c, Math.round(R.width), Math.round(R.height), k.innerHTML]; }) });
    window.__snap = snap;
    const before = snap(block);
    const f = window.gfConvertGridToFrame(block);
    window.clearHistory?.(); window.pushHistory?.();
    return { before, host: f.ok ? f.host.id : null, why: f.why || [] };
  }, { o: OPTS, KEYS });
  return { errs, ...r };
}

test('B1 왕복 — dataset·렌더 같음 · ⌘Z 한 번에 호스트', async ({ page }) => {
  const { errs, before, host, why } = await scene(page);
  expect(why).toEqual([]);
  const res = await page.evaluate((h) => { const r = window.gfConvertFrameToGrid(document.getElementById(h)); return { ok: r.ok, why: r.why || [], snap: r.ok ? window.__snap(r.block) : null }; }, host);
  expect(res.why).toEqual([]);
  expect(res.snap.ds).toEqual(before.ds);
  expect(res.snap.cells).toEqual(before.cells);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => page.evaluate((h) => [!!document.getElementById(h), document.querySelectorAll('#canvas .grid-block').length], host)).toEqual([true, 0]);
  expect(errs).toEqual([]);
});

test('B2 새 쪽에서 글만 고침 — 그 줄 text 만 바뀜', async ({ page }) => {
  const { errs, before, host } = await scene(page);
  const cols = await page.evaluate((h) => {
    const H = document.getElementById(h);
    H.querySelector('[data-gr="0"][data-gc="1"] .text-block [class^="tb-"]').textContent = '새 라벨';
    const r = window.gfConvertFrameToGrid(H); return r.ok ? JSON.parse(r.block.dataset.cols) : r.why;
  }, host);
  const want = JSON.parse(before.ds.cols); want[1].lines[0].text = '새 라벨';
  expect(cols).toEqual(want);
  expect(errs).toEqual([]);
});

test('B3 거절 — 칸에 그림 블럭 · px 열 → 이유 · DOM 무변', async ({ page }) => {
  const { errs, host } = await scene(page);
  const res = await page.evaluate((h) => {
    const H = document.getElementById(h);
    const img = document.createElement('div'); img.className = 'image-block'; H.querySelector('[data-gr="1"][data-gc="1"]').appendChild(img);
    H.dataset.gridCols = JSON.stringify([{ s: '200px' }, { s: '2fr' }]);
    const html = document.getElementById('canvas').innerHTML; const r = window.gfConvertFrameToGrid(H);
    return { ok: r.ok, why: (r.why || []).join(' | '), same: document.getElementById('canvas').innerHTML === html };
  }, host);
  expect(res.ok).toBe(false);
  expect(res.why).toContain('image-block');
  expect(res.why).toContain('px 열');
  expect(res.same).toBe(true);
  expect(errs).toEqual([]);
});
