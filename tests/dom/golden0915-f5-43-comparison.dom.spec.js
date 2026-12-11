/* golden0915-f5-43-comparison.dom.spec.js — 0.9.15 목표 패널 정답지 · comparison(ctgt 43.tsv · f5 · 지디 261212 06:0x B)
 *   ★지금 앱(c249b77b9) = 빨강이 맞음(시험 먼저) · 고칠 곳 = LANE-IMPL-f5-0915.md §1 comparison 줄
 *   근거 줄: 43:2 cmp-col-add 끝 슬롯 «Add column» · 43:3 칼럼 머리 «Column N» · 43:4 .cmp-row-type select Text/Image · 43:5 Row height
 *            43:6 .cmp-row-del 끝 슬롯 − · 43:8 .cmp-row-add 끝 슬롯 «Add row» · 43:10 Content text size · 43:11 Column Colors 넷 · 43:13·14 Featured
 *            ★⊇ v1.17(탑 261212 · SUP-v26-missing 574cd4df): 43:12 칸 24 다 보임 · 43:13 헤더 색 초기화 둘 = ↺ 끝 슬롯 */
const { test, expect } = require('@playwright/test');
const G = require('./_golden0915-f5.js');
const ADD = 'addComparisonBlock()', CLS = 'comparison-block';

test.describe('golden0915 43 comparison — 블럭 고름(칸 고름 0)', () => {
  test('G43-1 절 차례 = content → Column Colors → Featured (Cell = 칸 고를 때만)', async ({ page }) => {
    const errs = await G.scene(page, ADD, CLS);
    await G.expectSecOrder(page, ['content', 'special:Column Colors', 'special:Cell', 'special:Featured'], ['content', 'special:Column Colors', 'special:Featured']);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test('G43-2 Content — 칼럼 더하기·행 더하기·행 빼기 = 끝 슬롯 아이콘(글 단추 0)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    await G.expectEndSlot(page, '#cmp-col-add', 'Add column');
    await G.expectEndSlot(page, '.cmp-row-add', 'Add row');
    await G.expectEndSlot(page, '.cmp-row-del', null);   // 43:6 − (MINUS) · 이름 = ctgt 에 없음
    const colHeads = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-cell-card')].filter((e) => e.getClientRects().length).map((c) => c.querySelector('.prop-label, .prop-cell-card-title')?.textContent.trim()));
    expect(colHeads.length, '칼럼 항목 ≥ 2').toBeGreaterThanOrEqual(2);
    expect(colHeads, '칼럼 머리 = Column N').toEqual(colHeads.map((_, i) => `Column ${i + 1}`));
  });
  test('G43-3 Content — 행 종류 = select Text/Image · 행 높이 라벨 Row height · 내용 글 크기', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    await G.expectSelect(page, '.cmp-row-type', ['Text', 'Image']);
    await G.expectRowLabel(page, '.cmp-row-type', 'Type');
    await G.expectRowLabel(page, '.cmp-row-h', 'Row height');
    await G.expectRowLabel(page, '#cmp-rfont-size-number', 'Content text size');
  });
  test('G43-4 Column Colors 넷 · Featured = select + Highlight scale', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    await G.expectIds(page, ['#cmp-c0HdBg-hex', '#cmp-c0HdText-hex', '#cmp-c0Bg-hex', '#cmp-c0Text-hex', '#cmp-scale-num']);
    await G.expectLabels(page, 'special:Column Colors', ['Header fill', 'Header text color', 'Fill', 'Text color']);
    await G.expectRowLabel(page, '#cmp-feat-group', 'Featured column');
    const opts = await page.evaluate(() => { const e = document.querySelector('#cmp-feat-group'); return e?.tagName === 'SELECT' ? [...e.options].map((o) => o.textContent.trim()) : null; });
    expect(opts && opts.length >= 2 && opts.every((o, i) => o === `Column ${i + 1}`), `#cmp-feat-group = select «Column N» (${JSON.stringify(opts)})`).toBe(true);
    await G.expectRowLabel(page, '#cmp-scale-num', 'Highlight scale');
  });
  test('G43-6 ⊇ v1.17 — Column Colors 칸 24 다 보임(칼럼 0·1 × HdBg·HdText·Bg·Text × color·hex·alpha · 43.tsv 12 줄 · SUP-v26-missing 574cd4df)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    const ids = [];
    for (const k of ['HdBg', 'HdText', 'Bg', 'Text']) for (const c of [0, 1]) for (const x of ['color', 'hex', 'alpha']) ids.push(`cmp-c${c}${k}-${x}`);
    expect(ids.length).toBe(24);
    const hid = await page.evaluate((ids) => ids.filter((i) => { const e = document.getElementById(i); if (!e) return true;
      const sec = e.closest('.prop-section[data-sec]'); return !sec || sec.dataset.sec !== 'special' || (sec.dataset.title || sec.querySelector('.prop-sec-title-text')?.textContent.trim()) !== 'Column Colors' || !(e.getClientRects().length || e.closest('.prop-color-field')?.getClientRects().length); }), ids);
    expect(hid, 'Column Colors 안 · Component 보기에서 보임(접혀 숨은 칸 0 · 칸 없앰 0)').toEqual([]);
  });
  test('G43-7 ⊇ v1.17 — 헤더 색 초기화 둘 = Header fill 줄 끝 ↺(글 «초기화» 0 · 43.tsv 13 줄)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    for (const c of [0, 1]) {
      const sel = `.cmp-hd-color-clear[data-col="${c}"]`;
      await G.expectEndSlot(page, sel, 'Reset header colors');
      await G.expectRowLabel(page, sel, 'Header fill');
      expect(await G.compSecs(page), '절 Column Colors 보임').toContain('special:Column Colors');
      const same = await page.evaluate(([s, c]) => { const r = document.querySelector(s)?.closest('.prop-row, .prop-color-row'); return !!r && !!r.querySelector(`#cmp-c${c}HdBg-hex`); }, [sel, c]);
      expect(same, `${sel} = 칼럼 ${c} Header fill 줄(#cmp-c${c}HdBg-hex) 안`).toBe(true);
    }
  });
  test('G43-5 보이는 Component 라벨·값 한글 0(P13)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    await G.expectNoHangul(page);
  });
});
