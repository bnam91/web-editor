/* cmp-b2-cell-panel.dom.spec.js — 컴패리전 B안 B2(현빈 261125 17:36 GO · PLAN-cmp-B-261125.md v2 · 지디 B2 GO 261125)
 * 칸 패널: 고른 칸(1개 이상)이면 Typography·Fill 절이 «칸» 판(표준 _typo-section 끼움 · p = cmpc)으로 · 값이 다르면 «Mix» ·
 * 고치면 고른 칸 전부 · 한 번 고침 = pushHistory 한 번 «뒤»(push-after) = ⌘Z 한 칸 · 머리띠(열/행) 고름 = 그 칸들 칸 키(칼럼 옛 키 무변) ·
 * 앱 안 칸 복붙 = 칸 키 같이 · 바깥 TSV = 글만.
 * 기준(업무진행법 40행): 패널·낱말 = FigCraft(값 섞임 «Mixed» · crates/ui-egui/src/a11y.rs:907 · text.rs:1126 / 한 고침 = 되돌리기 한 칸 field_tests.rs:4) ·
 *   적용 범위 = 구글 시트(고른 범위 전부 · 칸 서식 > 열 서식 · 바깥 붙여넣기 = 값만). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, rowsA) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async (rowsA) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const b = new Set(document.querySelectorAll('.comparison-block')); window.addComparisonBlock(); const el = [...document.querySelectorAll('.comparison-block')].find((x) => !b.has(x));
    window.updateComparisonBlock(el.id, { cols: [{ title: 'A', titleColor: '#112233', rows: rowsA }, { title: 'B', rows: [{ type: 'text', text: 'b0' }, { type: 'text', text: 'b1' }, { type: 'text', text: 'b2' }] }] });
    window.clearHistory?.();
    return el.id;
  }, rowsA);
  await raf(page);
  return { errs, id };
}
const pick = (page, id, cells, band) => page.evaluate(({ id, cells, band }) => {
  const el = document.getElementById(id); window.deselectAll(); window.selectBlock?.(id); el.classList.add('selected');
  window.cmpSetSelCells(el, cells.map(([c, r]) => ({ colIdx: c, rowIdx: r })), null, band || null);
  window.showComparisonProperties(el);
}, { id, cells, band });
const rowOf = (page, id, c, r) => page.evaluate(({ id, c, r }) => window.getComparisonCols(document.getElementById(id).dataset)[c].rows[r], { id, c, r });
const setNum = async (page, sel, v) => { await page.fill(sel, String(v)); await page.press(sel, 'Enter'); await page.evaluate(() => document.activeElement?.blur()); await raf(page); };
const undo = async (page) => { await page.evaluate(() => { document.activeElement?.blur(); }); await page.evaluate(() => window.undo?.() ?? document.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', metaKey: true, bubbles: true }))); await raf(page); };
const T = (text, extra = {}) => ({ type: 'text', text, ...extra });

test('P1 한 칸 고름 → 칸 Typography 절(cmpc) · 크기 30 = 그 칸만 · ⌘Z 한 칸', async ({ page }) => {
  const { errs, id } = await scene(page, [T('a0'), T('a1'), T('a2')]);
  await pick(page, id, [[0, 0]]);
  expect(await page.locator('#cmpc-size-number').count(), '칸 판 Typography(표준 부품 p=cmpc)').toBe(1);
  await setNum(page, '#cmpc-size-number', 30);
  expect((await rowOf(page, id, 0, 0)).fontSize, '고른 칸').toBe(30);
  expect((await rowOf(page, id, 0, 1)).fontSize, '안 고른 칸 = 키 없음').toBeUndefined();
  await undo(page);
  expect((await rowOf(page, id, 0, 0)).fontSize, '⌘Z 한 번 = 고치기 전').toBeUndefined();
  expect(errs).toEqual([]);
});

test('P2 두 칸 값이 다르면 «Mix» · 한 번 고치면 둘 다 · ⌘Z 한 번에 둘 다 되돌림', async ({ page }) => {
  const { errs, id } = await scene(page, [T('a0', { fontSize: 20 }), T('a1', { fontSize: 28 }), T('a2')]);
  await pick(page, id, [[0, 0], [0, 1]]);
  const f = await page.evaluate(() => { const e = document.getElementById('cmpc-size-number'); return { v: e.value, ph: e.getAttribute('placeholder') }; });
  expect(f, '섞임 = 빈 값 + Mix').toEqual({ v: '', ph: 'Mix' });
  await setNum(page, '#cmpc-size-number', 24);
  expect([(await rowOf(page, id, 0, 0)).fontSize, (await rowOf(page, id, 0, 1)).fontSize], '둘 다').toEqual([24, 24]);
  await undo(page);
  expect([(await rowOf(page, id, 0, 0)).fontSize, (await rowOf(page, id, 0, 1)).fontSize], '⌘Z 한 번 = 둘 다 옛 값').toEqual([20, 28]);
  expect(errs).toEqual([]);
});

test('P3 머리띠(칼럼 전체) 고름 + B = 그 칼럼 칸 전부 굵기 700 · 칼럼 옛 키(titleColor) 무변 · 다른 칼럼 무변', async ({ page }) => {
  const { errs, id } = await scene(page, [T('a0'), T('a1'), T('a2')]);
  await pick(page, id, [[0, 0], [0, 1], [0, 2]], { axis: 'col', i: 0 });
  await page.click('#cmpc-bold-btn'); await raf(page);
  const r = await page.evaluate((id) => { const c = window.getComparisonCols(document.getElementById(id).dataset); return { a: c[0].rows.map((x) => x.fontWeight ?? null), b: c[1].rows.map((x) => x.fontWeight ?? null), title: c[0].titleColor }; }, id);
  expect(r, '칼럼 칸 = 칸 키 · 칼럼 키 무변').toEqual({ a: [700, 700, 700], b: [null, null, null], title: '#112233' });
  await page.click('#cmpc-bold-btn'); await raf(page);
  expect((await rowOf(page, id, 0, 1)).fontWeight, 'B 다시 = 키 지움').toBeUndefined();
  expect(errs).toEqual([]);
});

test('P4 정렬 — 가로 오른쪽 · 세로 아래 = 칸 키 · 가운데로 = 키 지움', async ({ page }) => {
  const { errs, id } = await scene(page, [T('a0'), T('a1'), T('a2')]);
  await pick(page, id, [[0, 0]]);
  await page.click('#cmpc-halign [data-ha="right"]'); await raf(page);
  await page.click('#cmpc-valign [data-va="bottom"]'); await raf(page);
  let row = await rowOf(page, id, 0, 0);
  expect([row.textAlign, row.cellVAlign]).toEqual(['right', 'bottom']);
  await page.click('#cmpc-halign [data-ha="center"]'); await raf(page);
  await page.click('#cmpc-valign [data-va="middle"]'); await raf(page);
  row = await rowOf(page, id, 0, 0);
  expect([row.textAlign, row.cellVAlign], '가운데 = 키 없음(지금 산출 그대로)').toEqual([undefined, undefined]);
  expect(errs).toEqual([]);
});

test('P5 글자색·칸 바탕(Fill) = 칸 키 · 렌더에 실림', async ({ page }) => {
  const { errs, id } = await scene(page, [T('a0'), T('a1'), T('a2')]);
  await pick(page, id, [[0, 0], [0, 2]]);
  await page.evaluate(() => { const set = (pre, hex) => { const h = document.getElementById(pre + '-hex'); h.value = hex; h.dispatchEvent(new Event('input', { bubbles: true })); h.dispatchEvent(new Event('change', { bubbles: true })); h.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }; set('cmpc-text', '#ff0000'); set('cmpc-bg', '#00ff00'); });
  await raf(page);
  const r = await page.evaluate((id) => { const c = window.getComparisonCols(document.getElementById(id).dataset)[0].rows; const el = document.querySelector(`#${id} .cmp-row[data-col-idx="0"][data-row-idx="2"]`); return { keys: c.map((x) => [x.textColor ?? null, x.cellBg ?? null]), color: getComputedStyle(el).color, bg: getComputedStyle(el).backgroundColor }; }, id);
  expect(r.keys, '고른 둘만').toEqual([['#ff0000', '#00ff00'], [null, null], ['#ff0000', '#00ff00']]);
  expect([r.color, r.bg]).toEqual(['rgb(255, 0, 0)', 'rgb(0, 255, 0)']);
  expect(errs).toEqual([]);
});

test('P6 앱 안 칸 복사 → 붙여넣기 = 칸 키 같이 · 바깥 TSV = 글만(붙는 칸 서식 무변)', async ({ page }) => {
  const { errs, id } = await scene(page, [T('a0', { fontSize: 30, cellBg: '#abcdef' }), T('a1'), T('a2', { fontWeight: 700 })]);
  // ① 바깥 TSV — 앱 안 클립보드 없음 · 붙는 칸(1,0)에 원래 크기 22 → 글만 바뀌고 22 그대로(시트: 바깥 붙여넣기 = 값만)
  await page.evaluate((id) => { const c = window.getComparisonCols(document.getElementById(id).dataset); c[1].rows[0].fontSize = 22; document.getElementById(id).dataset.cols = JSON.stringify(c); window.renderComparison(document.getElementById(id)); window._internalClipboardText = null; window._cmpFmtClip = null; }, id);
  await pick(page, id, [[1, 0]]);
  await page.evaluate(() => { const dt = new DataTransfer(); dt.setData('text/plain', 'ext0\next1'); document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); });
  await raf(page);
  const e0 = await rowOf(page, id, 1, 0), e1 = await rowOf(page, id, 1, 1);
  expect([e0.text, e0.fontSize, e1.text, e1.fontSize ?? null], '바깥 TSV = 글만 · 서식 무변').toEqual(['ext0', 22, 'ext1', null]);
  // ② 앱 안 — 칼럼 0 의 두 칸 복사 → 칼럼 1 의 1행에 붙임 = 글 + 칸 키(없던 키는 지움)
  await pick(page, id, [[0, 0], [0, 1]]);
  const tsv2 = await page.evaluate(() => { window.cmpCopyRange(); return window._internalClipboardText; });
  await pick(page, id, [[1, 1]]);
  await page.evaluate((tsv) => { const dt = new DataTransfer(); dt.setData('text/plain', tsv); document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, tsv2);
  await raf(page);
  const q1 = await rowOf(page, id, 1, 1), q2 = await rowOf(page, id, 1, 2);
  expect([q1.text, q1.fontSize, q1.cellBg], '앱 안 복붙 = 키 같이').toEqual(['a0', 30, '#abcdef']);
  expect([q2.text, q2.fontSize ?? null, q2.fontWeight ?? null], '둘째 칸 = 원본 a1(키 없음) → 키 없음').toEqual(['a1', null, null]);
  // ③ 한 칸 앱 안 복사(탭·줄 없는 글)도 키 같이
  await pick(page, id, [[0, 2]]);
  const tsv3 = await page.evaluate(() => { window.cmpCopyRange(); return window._internalClipboardText; });
  await pick(page, id, [[1, 0]]);
  await page.evaluate((tsv) => { const dt = new DataTransfer(); dt.setData('text/plain', tsv); document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, tsv3);
  await raf(page);
  const s1 = await rowOf(page, id, 1, 0);
  expect([s1.text, s1.fontWeight, s1.fontSize ?? null], '한 칸 앱 안 복붙 = 키 같이(없던 크기 22 는 지움)').toEqual(['a2', 700, null]);
  expect(errs).toEqual([]);
});

test('P7 글 칸 + 그림 칸 섞임 → 칸 판 = 공통(Fill)만 + «글 칸 n · 그림 칸 m» · Typography 칸 판 없음', async ({ page }) => {
  const { errs, id } = await scene(page, [T('a0'), { type: 'image', text: '' }, T('a2')]);
  await pick(page, id, [[0, 0], [0, 1]]);
  const r = await page.evaluate(() => ({ typo: !!document.getElementById('cmpc-size-number'), bg: !!document.getElementById('cmpc-bg-hex'), line: document.getElementById('cmpc-kinds')?.textContent?.trim() ?? null }));
  expect(r.typo, '섞임 = 글 서식 칸 없음').toBe(false);
  expect(r.bg, '공통 = Fill(칸 바탕)').toBe(true);
  /* ★기대 바뀜(#416 · 지디 낱말 · f9 51f852aff) — 옛 «글 칸 1 · 그림 칸 1» → «Text cells 1 · Image cells 1» */
  expect(r.line).toContain('Text cells 1');
  expect(r.line).toContain('Image cells 1');
  expect(errs).toEqual([]);
});

test('P8 행 머리띠(행 전체) 고름 + I = 그 행의 칼럼마다 칸 키 · 다른 행 무변 · ⌘Z 한 칸', async ({ page }) => {
  const { errs, id } = await scene(page, [T('a0'), T('a1'), T('a2')]);
  await pick(page, id, [[0, 1], [1, 1]], { axis: 'row', i: 1 });
  await page.click('#cmpc-italic-btn'); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const st = () => page.evaluate((id) => window.getComparisonCols(document.getElementById(id).dataset).map((c) => c.rows.map((x) => x.fontStyle ?? null)), id);
  expect(await st(), '행 1 의 두 칼럼만 italic').toEqual([[null, 'italic', null], [null, 'italic', null]]);
  await undo(page);
  expect(await st(), '⌘Z 한 번 = 둘 다 되돌림').toEqual([[null, null, null], [null, null, null]]);
  expect(errs).toEqual([]);
});

test('P9 «Mix» = 보이는(풀린) 값 기준 — 키 없는 두 칸도 기본 크기가 다르면 Mix(강조 칼럼) · 같으면 그 보이는 크기를 자리표시로', async ({ page }) => {
  /* 미카사 9판(지디 261126): «Mix 는 칸에 직접 넣은 값이 다를 때만(기본 18·22 다르면 흐린 18)» → FigCraft crates/doc/src/text.rs:1126(«every char shares one style … "Mixed" otherwise» = 풀린 꼴) */
  const { errs, id } = await scene(page, [T('a0'), T('a1'), T('a2')]);
  const fs = (c, r) => page.evaluate(([id, c, r]) => Math.round(parseFloat(getComputedStyle(document.querySelector(`#${id} .cmp-row[data-col-idx="${c}"][data-row-idx="${r}"]`)).fontSize)), [id, c, r]);
  const [fa, fb] = [await fs(0, 0), await fs(1, 0)];
  expect(fa, '[전제] 강조 칼럼(B) 칸이 기본으로 더 크다').not.toBe(fb);
  await pick(page, id, [[0, 0], [1, 0]]);
  const m = await page.evaluate(() => { const e = document.getElementById('cmpc-size-number'); return { v: e.value, ph: e.getAttribute('placeholder') }; });
  expect(m, '키 없어도 보이는 크기가 다르면 Mix').toEqual({ v: '', ph: 'Mix' });
  await pick(page, id, [[0, 0], [0, 1]]);
  const u = await page.evaluate(() => { const e = document.getElementById('cmpc-size-number'); return { v: e.value, ph: e.getAttribute('placeholder') }; });
  expect(u, '같은 칼럼 두 칸 = 보이는 크기 자리표시').toEqual({ v: '', ph: String(fa) });
  expect(errs).toEqual([]);
});
