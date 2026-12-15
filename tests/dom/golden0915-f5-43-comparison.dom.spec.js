/* golden0915-f5-43-comparison.dom.spec.js — 0.9.15 목표 패널 정답지 · comparison(ctgt 43.tsv · f5 · 지디 261212 06:0x B)
 *   ★지금 앱(c249b77b9) = 빨강이 맞음(시험 먼저) · 고칠 곳 = LANE-IMPL-f5-0915.md §1 comparison 줄
 *   근거 줄: 43:2 cmp-col-add 끝 슬롯 «Add column» · 43:3 칼럼 머리 «Column N» · 43:4 .cmp-row-type select Text/Image · 43:5 Row height
 *            43:6 .cmp-row-del 끝 슬롯 − · 43:8 .cmp-row-add 끝 슬롯 «Add row» · 43:10 Content text size · 43:11 Column Colors 넷 · 43:13·14 Featured
 *            ★⊇ v1.17(탑 261212 · SUP-v26-missing 574cd4df): 43:12 칸 24 다 보임 · 43:13 헤더 색 초기화 둘 = ↺ 끝 슬롯 */
const { test, expect } = require('@playwright/test');
const G = require('./_golden0915.js');
const ADD = 'addComparisonBlock()', CLS = 'comparison-block';
const NEED = "const need = (n) => { if (typeof window[n] !== 'function') throw new Error(`[전제] window.${n} 없음 — 고르는 길 바뀜(까닭 틀린 빨 막음)`); }; need('getComparisonCols'); need('setComparisonCols'); need('renderComparison'); need('showComparisonProperties'); ";
/* 그림 행 = 칼럼 0 행 0 을 image(+ 그림 한 장) 로 · 칸 고름 = cmpSetActiveCell(앱 문 · block-drag 둘째 누름과 같은 모델) */
const IMG = NEED + "const cols = window.getComparisonCols(b.dataset); cols[0].rows[0] = { ...(cols[0].rows[0] || {}), type: 'image', imgSrc: 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACw=' }; window.setComparisonCols(b, cols); window.renderComparison(b); ";
/* 마른 판(pos GOLDEN-DRYRUN e00407de) [전제] 빨 고침 — Cell 절 = cmpGetSelCells(고른 칸 모둠 · prop-comparison.js:159-163) 로 뜸 · 활성 칸만으론 안 뜸 → 모둠도 한 칸 */
/* 빈 그림 행·칸(imgSrc 없음) · 칼럼 셋 — GOLDEN-W-v28 #17·#23 · 지디 261212 */
const EMPTY = NEED + "const cols = window.getComparisonCols(b.dataset); cols[0].rows[0] = { ...(cols[0].rows[0] || {}), type: 'image', imgSrc: '' }; window.setComparisonCols(b, cols); window.renderComparison(b); need('cmpSetActiveCell'); need('cmpSetSelCells'); window.cmpSetActiveCell(b, { colIdx: 0, rowIdx: 0 }); window.cmpSetSelCells(b, [{ colIdx: 0, rowIdx: 0 }]); ";
const COL3 = NEED + "const cols = window.getComparisonCols(b.dataset); if (cols.length !== 2) throw new Error('[전제] 기본 칼럼 2 아님(' + cols.length + ')'); cols.push(JSON.parse(JSON.stringify(cols[cols.length - 1]))); window.setComparisonCols(b, cols); window.renderComparison(b); ";
const ariaOf = (page, sel) => page.evaluate((s) => document.querySelector('#panel-right ' + s)?.getAttribute('aria-label'), sel);
/* 그림 장면 [전제](GOLDEN-RED-CLASS-9b7a 틀린 빨 4 · 지디 판 261215) = 옛·새 id 어느 쪽이든 그림 줄 섰음 + 행 data 만 · 목표 id(S1c 부품)·꼴 = 본 단언(soft) */
const ROW_UP = '#panel-right #cmp-c0-r0-img-swap, #panel-right #cmp-c0-r0-img-pick, #panel-right .cmp-row-img[data-col="0"][data-idx="0"]';
const CELL_UP = '#panel-right #cmp-img-swap, #panel-right #cmp-img-pick, #panel-right #cmp-img-section';   // 칸 그림 줄 = 고른 칸이 그림 칸일 때만 뜸(칸 고름 증거)
async function imgPre(page, has) {
  const r = await page.evaluate(() => { const r = window.getComparisonCols(document.getElementById('oS').dataset)[0].rows[0]; return { type: r.type, has: !!r.imgSrc }; });
  expect(r, '[전제] 칼럼 0 행 0 = 그림 행 data').toEqual({ type: 'image', has });
}
const CELL = IMG + "need('cmpSetActiveCell'); need('cmpSetSelCells'); window.cmpSetActiveCell(b, { colIdx: 0, rowIdx: 0 }); window.cmpSetSelCells(b, [{ colIdx: 0, rowIdx: 0 }]); ";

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
    await G.expectRowLabel(page, '#cmp-rfont-size-number', 'Text size');   // EYE-PRE 261212 — 지디 ③(나) Content 절 문맥 앞말 걷음(옛 Content text size)
  });
  test('G43-4 Column Colors 넷 · Featured = select Column + Size(U48 · 절 문맥)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    await G.expectIds(page, ['#cmp-c0HdBg-hex', '#cmp-c0HdText-hex', '#cmp-c0Bg-hex', '#cmp-c0Text-hex', '#cmp-scale-num']);
    await G.expectLabels(page, 'special:Column Colors', ['Header fill', 'Header text color', 'Fill', 'Text color']);
    await G.expectRowLabel(page, '#cmp-feat-group', 'Column');   // EYE-PRE 261212 — ③(나) Featured 절 문맥(옛 Featured column)
    const opts = await page.evaluate(() => { const e = document.querySelector('#cmp-feat-group'); return e?.tagName === 'SELECT' ? [...e.options].map((o) => o.textContent.trim()) : null; });
    expect(opts && opts.length >= 2 && opts.every((o, i) => o === `Column ${i + 1}`), `#cmp-feat-group = select «Column N» (${JSON.stringify(opts)})`).toBe(true);
    await G.expectRowLabel(page, '#cmp-scale-num', 'Size');   // EYE-PRE 261212 — ③(나) Featured 절 문맥 · U48 «Featured size» = title(옛 Highlight scale)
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
      await G.expectEndSlot(page, sel, 'Clear header colors');   // W3 상속으로 돌림 = Clear
      await G.expectRowLabel(page, sel, 'Header fill');
      expect(await G.compSecs(page), '절 Column Colors 보임').toContain('special:Column Colors');
      const same = await page.evaluate(([s, c]) => { const r = document.querySelector(s)?.closest('.prop-row, .prop-color-row'); return !!r && !!r.querySelector(`#cmp-c${c}HdBg-hex`); }, [sel, c]);
      expect(same, `${sel} = 칼럼 ${c} Header fill 줄(#cmp-c${c}HdBg-hex) 안`).toBe(true);
    }
  });
  // ★지금도 맞음(짐작 · c249b77b9 = 13320 꼴 그대로) — 목표 = 지금 꼴 · 지킴 단언(Design Fill 로 되돌아가면 빨)
  test('G43-11 칼럼 색 24 = Component «Column Colors» 한 곳 · Design Fill = 통째 흐림+까닭(43:21 · f5 판정 (나) · 현빈 C7 13320 · 06091ba070)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    await G.rpTab(page, 'design');
    const s = await page.evaluate(() => { const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]'), d = f?.querySelector('[data-dim-all]');
      return { fill: !!f, cmpIn: f ? [...f.querySelectorAll('[id]')].filter((e) => /^cmp-c\d+(HdBg|HdText|Bg|Text)-/.test(e.id)).length : -1,
        dim: d?.getAttribute('aria-disabled') ?? null, why: /Column Colors/.test(d?.getAttribute('title') || '') }; });
    expect(s, 'Design Fill 절 = 칼럼 색 칸 0 · [data-dim-all] aria-disabled + 까닭(→ Column Colors)').toEqual({ fill: true, cmpIn: 0, dim: 'true', why: true });
  });
  test('G43-8 그림 행(43:7) — Image = imgPickRow(⇄ · − = 줄 안 끝 슬롯) · Fit = select Fill/Fit', async ({ page }) => {
    await G.scene(page, ADD, CLS, { then: IMG + 'window.showComparisonProperties(b);', wait: ROW_UP });
    await imgPre(page, true);
    await G.expectIds(page, ['#cmp-c0-r0-img-swap', '#cmp-c0-r0-img-del', '.cmp-row-fit']);
    await G.expectEndSlot(page, '#cmp-c0-r0-img-swap', 'Replace');   // 그림 든 행 · GOLDEN-W-v28 #17 · 지디 261212
    expect.soft(await ariaOf(page, '#cmp-c0-r0-img-swap'), '43:7 ⇄ aria = Replace image').toBe('Replace image');
    await G.expectEndSlot(page, '#cmp-c0-r0-img-del', null);
    await G.expectSelect(page, '.cmp-row-fit', ['Fill', 'Fit']);
    await G.expectRowLabel(page, '#cmp-c0-r0-img-swap', 'Image');
    await G.expectRowLabel(page, '.cmp-row-fit', 'Fit');
    await G.expectNoHangul(page);
  });
  test('G43-9 칸 고름 · 그림 칸(43:9) — 그림 고르기 끝 슬롯 · Fit select · Image scale · ↺ 위치·확대', async ({ page }) => {
    await G.scene(page, ADD, CLS, { then: CELL + 'window.showComparisonProperties(b);', wait: CELL_UP });
    await imgPre(page, true);
    await G.expectIds(page, ['#cmp-img-swap', '#cmp-img-fit-group', '#cmp-img-scale-num', '#cmp-img-pos-reset']);
    await G.expectEndSlot(page, '#cmp-img-swap', 'Replace');   // 그림 든 칸 · GOLDEN-W-v28 #17
    expect.soft(await ariaOf(page, '#cmp-img-swap'), '43:9 ⇄ aria = Replace image').toBe('Replace image');
    await G.expectSelect(page, '#cmp-img-fit-group', ['Fill', 'Fit']);
    await G.expectRowLabel(page, '#cmp-img-swap', 'Image');
    await G.expectRowLabel(page, '#cmp-img-fit-group', 'Fit');
    await G.expectRowLabel(page, '#cmp-img-scale-num', 'Scale');   // v2.6.2 잘림 → 짧은 낱말(지디 01:2x)
    await G.expectFullName(page, 'cmp-img-scale-num', 'Image scale');
    await G.expectEndSlot(page, '#cmp-img-pos-reset', null);
  });
  test('G43-10 칸 고름 · Cell 절(43:12) — imgPickRow(⇄ · − = 줄 안 끝 슬롯) · Write caption · 라벨 Image', async ({ page }) => {
    await G.scene(page, ADD, CLS, { then: CELL + 'window.showComparisonProperties(b);', wait: '#cmp-cell-section' });
    await G.expectSecOrder(page, ['content', 'special:Column Colors', 'special:Cell', 'special:Featured'], ['special:Cell']);
    await G.expectIds(page, ['#cmp-cell-img-swap', '#cmp-cell-img-del', '#cmp-cell-cap']);
    await G.expectEndSlot(page, '#cmp-cell-img-swap', 'Replace');   // 그림 든 칸 · GOLDEN-W-v28 #17
    expect.soft(await ariaOf(page, '#cmp-cell-img-swap'), '43:14 ⇄ aria = Replace image').toBe('Replace image');
    await G.expectEndSlot(page, '#cmp-cell-img-del', 'Remove');   // 43:14 · W8 title 짧게
    expect.soft(await page.evaluate(() => document.querySelector('#panel-right #cmp-cell-img-del')?.getAttribute('aria-label')), '43:14 그림 빼기 aria = Remove image(W8)').toBe('Remove image');
    await G.expectLabels(page, 'special:Cell', ['Image']);   // XREVIEW ② 라벨 덧
    expect(await page.evaluate(() => document.getElementById('cmp-cell-cap')?.textContent.trim()), '43:12 action «Write caption»(글 단추 그대로 · 영어)').toBe('Write caption');
    await G.expectNoHangul(page);
  });
  // v2.6 눈검사(typo v26-43.png · 261212) — 행 줄이 칼럼 항목 안에도 있고 절 아래 또 붙음(8 줄) · Reset 둘 겹침
  test('G43-12 행 줄 = 제 칼럼 항목 안만 · 복제 0(43:4~7 · 눈검사 «Type Text Image ×» 8 줄)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    const s = await page.evaluate(() => {
      const b = document.getElementById('oS');
      if (typeof window.getComparisonCols !== 'function' || !b) return { pre: false };
      const want = window.getComparisonCols(b.dataset).reduce((n, c) => n + (c.rows || []).length, 0);
      const dels = [...document.querySelectorAll('#panel-right .cmp-row-del')];
      const stray = dels.filter((e) => { const c = e.dataset.col; let a = e.parentElement;
        while (a && a.id !== 'panel-right' && !a.querySelector(`.cmp-row-add[data-col="${c}"]`)) a = a.parentElement;
        return !a || a.id === 'panel-right' || !!a.querySelector(`.cmp-row-del:not([data-col="${c}"])`); }).length;
      const types = [...document.querySelectorAll('#panel-right .cmp-row-type')];
      const typeLines = new Set(types.map((e) => e.closest('.prop-row, .cmp-row-edit') || e.parentElement)).size;
      const typeStray = types.filter((e) => { const c = e.dataset.col; let a = e.parentElement;
        while (a && a.id !== 'panel-right' && !a.querySelector(`.cmp-row-add[data-col="${c}"]`)) a = a.parentElement;
        return !a || a.id === 'panel-right' || !!a.querySelector(`.cmp-row-type:not([data-col="${c}"])`); }).length;
      return { pre: want > 0, want, got: dels.length, edits: document.querySelectorAll('#panel-right .cmp-row-edit').length, stray, typeLines, typeStray };
    });
    expect(s.pre, '[전제] 비교표 행 있음(getComparisonCols)').toBe(true);
    expect(s.got, `행 빼기 − 수 = 행 수 ${s.want}(복제 0)`).toBe(s.want);
    expect(s.edits, `행 줄(.cmp-row-edit) 수 = 행 수 ${s.want}(복제 0)`).toBe(s.want);
    expect(s.stray, '행 줄 = 제 칼럼 항목(그 칼럼 ＋ 행 더하기 끝 슬롯이 든 항목) 안 · 남의 칼럼 줄 섞임 0').toBe(0);
    expect(s.typeLines, `행 종류(Type) 줄 수 = 행 수 ${s.want}(복제 0)`).toBe(s.want);
    expect(s.typeStray, '행 종류(Type) 칸 = 제 칼럼 항목 안').toBe(0);
  });
  test('G43-13 Column Colors ↺ = 칼럼 수만 · 글 «Reset»·«초기화» 0 · 한 항목 안 같은 라벨 두 번 0(43:11·13)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    const s = await page.evaluate(() => {
      const b = document.getElementById('oS');
      const N = typeof window.getComparisonCols === 'function' && b ? window.getComparisonCols(b.dataset).length : 0;
      const resets = document.querySelectorAll('#panel-right .cmp-hd-color-clear').length;
      const words = [...document.querySelectorAll('#panel-right button, #panel-right .prop-label')].filter((e) => e.getClientRects().length && /^(Reset|초기화)$/.test(e.textContent.trim())).length;
      const dup = [];
      for (let c = 0; c < N; c++) { const h = document.getElementById(`cmp-c${c}HdBg-hex`); let a = h?.parentElement;
        while (a && a.id !== 'panel-right' && a.querySelector(`[id^="cmp-c"][id$="HdBg-hex"]:not(#cmp-c${c}HdBg-hex)`) == null && !a.matches('[data-sec-item], [data-part="item"], .prop-section')) a = a.parentElement;
        const labs = a ? [...a.querySelectorAll('.prop-label')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()).filter(Boolean) : [];
        labs.forEach((t, i) => { if (labs.indexOf(t) !== i) dup.push(`${c}:${t}`); }); }
      return { N, resets, words, dup };
    });
    expect(s.N, '[전제] 칼럼 수(getComparisonCols)').toBeGreaterThan(0);
    expect(s.resets, `↺ 수 = 칼럼 수 ${s.N}(겹침 0)`).toBe(s.N);
    expect(s.words, '보이는 글 «Reset»·«초기화» 단추·라벨 0(↺ 아이콘)').toBe(0);
    expect(s.dup, '칼럼 항목 안 같은 라벨 두 번 0').toEqual([]);
  });
  test('G43-14 이름(PREBAKE · Remove/Delete 법 · U·T 판정) — 행 빼기 «Remove»(aria «Remove row» · W9) · 행 줄 라벨 «Row N» · 그림 빼기 «Remove»(aria «Remove image» · V-IMGPICK ②) · 칸 ↺ «Reset»', async ({ page }) => {
    await G.scene(page, ADD, CLS, { then: CELL + 'window.showComparisonProperties(b);', wait: CELL_UP });
    await imgPre(page, true);
    await G.expectIds(page, ['#cmp-img-swap']);   // 옛 전제 기다림 id = 본 단언(soft)
    await G.expectEndSlot(page, '.cmp-row-del', 'Remove');                // 43:6 · W9 title 짧게
    expect.soft(await page.evaluate(() => document.querySelector('#panel-right .cmp-row-del')?.getAttribute('aria-label')), '43:6 행 빼기 aria = Remove row(W9)').toBe('Remove row');
    await G.expectEndSlot(page, '#cmp-c0-r0-img-del', 'Remove');          // 43:7 · 목록 항목 = Remove 법(title)
    expect.soft(await page.evaluate(() => document.querySelector('#panel-right #cmp-c0-r0-img-del')?.getAttribute('aria-label')), '43:7 빼기 aria = 무엇을 빼는지(V-IMGPICK ②)').toBe('Remove image');
    await G.expectEndSlot(page, '#cmp-img-pos-reset', 'Reset');           // 43:9 · U5 법
    const labs = await page.evaluate(() => [...document.querySelectorAll('#panel-right .cmp-row-del')].map((e) => e.closest('.prop-row, .cmp-row-edit')?.querySelector('.prop-label')?.textContent.trim() ?? ''));
    expect(labs.length, '[전제] 행 줄 있음').toBeGreaterThan(0);
    expect(labs.filter((t) => !/^Row \d+$/.test(t)), '43:6 행 줄 라벨 «Row N»(옛 «—»·빈 라벨 0)').toEqual([]);
  });
  test('G43-15 빈 그림 행·칸(43:7·9·14 · GOLDEN-W-v28 #17) — 고르기 title «Choose» · aria «Choose image» · 빈 − = 흐림 «No image»', async ({ page }) => {
    await G.scene(page, ADD, CLS, { then: EMPTY + 'window.showComparisonProperties(b);', wait: CELL_UP });
    await imgPre(page, false);
    await G.expectIds(page, ['#cmp-c0-r0-img-pick']);   // 옛 전제 기다림 id = 본 단언(soft)
    for (const [sel, row] of [['#cmp-c0-r0-img-pick', '43:7'], ['#cmp-img-pick', '43:9'], ['#cmp-cell-img-pick', '43:14']]) {
      await G.expectEndSlot(page, sel, 'Choose');
      expect.soft(await ariaOf(page, sel), `${row} 빈 그림 aria = Choose image`).toBe('Choose image');
    }
    expect.soft(await page.evaluate((s) => [...s].map((id) => { const e = document.querySelector('#panel-right #' + id); return e ? { id, dis: e.getAttribute('aria-disabled'), title: e.getAttribute('title') } : { id, none: true }; }), ['cmp-c0-r0-img-del', 'cmp-cell-img-del']), '43:7·14 빈 그림 = − 있음 · aria-disabled · title «No image»(지디 261213 빈 − 판정 · S1c 부품 · 43:9 = − 0 그대로)').toEqual([{ id: 'cmp-c0-r0-img-del', dis: 'true', title: 'No image' }, { id: 'cmp-cell-img-del', dis: 'true', title: 'No image' }]);
  });
  test('G43-16 칼럼 빼기(43:3 · GOLDEN-W-v28 #23) — 칼럼 둘 = − 흐림 «Keep at least 2» · 칼럼 셋 = 칼럼마다 − title «Remove» · aria «Remove column»', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    expect.soft(await page.evaluate(() => [...document.querySelectorAll('#panel-right .cmp-col-del')].map((e) => ({ dis: e.getAttribute('aria-disabled'), title: e.getAttribute('title') }))), '칼럼 둘 = 칼럼마다 − 있음 · aria-disabled · title «Keep at least 2»(지디 261213 00:5x · S1b 부품 min 막힘)').toEqual([{ dis: 'true', title: 'Keep at least 2' }, { dis: 'true', title: 'Keep at least 2' }]);
    await G.scene(page, ADD, CLS, { then: COL3 + 'window.showComparisonProperties(b);', wait: '#panel-right .cmp-col-del' });
    expect.soft(await page.locator('#panel-right .cmp-col-del').count(), '칼럼 셋 = − 셋').toBe(3);
    await G.expectEndSlot(page, '.cmp-col-del', 'Remove');
    expect.soft(await ariaOf(page, '.cmp-col-del'), '43:3 칼럼 − aria = Remove column(W9)').toBe('Remove column');
  });
  test('G43-5 보이는 Component 라벨·값 한글 0(P13)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    await G.expectNoHangul(page);
  });
});
