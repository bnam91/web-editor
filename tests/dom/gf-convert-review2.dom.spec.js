/* gf-convert-review2.dom.spec.js — 변환기 독립 리뷰 2라운드(지디 261126 · REVIEW-gf-convert-r2-261126.md) 재현.
 * ② 호스트가 프레임 안(칸 등)에 있을 때 되돌리면 .row 통째가 아니라 블럭만 — 섹션 흐름이면 지금처럼 row
 * ③ 렌더러가 안 쓰는 블럭 인라인 꼴(opacity 등)이 든 옛 그리드 → 거절 · DOM 무변
 * ④ 저장·다시 열기(캔버스 HTML 다시 읽기 + rebindAll) 뒤에도 되돌리기가 «꼴 바꾼 줄»로 막히지 않음(실측)
 * ⑤ HTML 내보내기에 data-gf-*(옛 줄 JSON·숨은 칸 글) 안 실림 — 저장 경로엔 남음(되돌리기용)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-review2.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text, x) => ({ type, text, ...x });
const OPTS = { cols: [{ width: 1, lines: [T('h2', '왼 제목'), T('body', '본문')] }, { width: 1, lines: [T('body', '오른 위')] }],
  rows: [{ height: 'auto' }, { height: 'auto' }], cells: [[{}, {}], [{ lines: [T('body', '숨은 옛 줄')] }, { lines: [T('caption', '오른 아래')] }]], gap: 16 };
async function scene(page, ds, style) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ({ o, ds, style }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    const { block } = window.addGridBlock(o);
    Object.assign(block.dataset, ds || {}); window.renderGridBlock(block);
    if (style) Object.assign(block.style, style);
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    return block.id;
  }, { o: OPTS, ds, style });
  return { errs, id };
}

test('Q2 ② 프레임 칸 안으로 끌려 들어간 호스트 → 되돌리면 블럭만(그 칸 안에 .row 없음) · 섹션 흐름이면 row', async ({ page }) => {
  const { errs, id } = await scene(page, {});
  const r = await page.evaluate((id) => {
    const f = window.gfConvertGridToFrame(document.getElementById(id));
    const flowParent = f.host.parentElement.className;
    const back1 = window.gfConvertFrameToGrid(f.host);
    const inFlow = back1.block.parentElement.classList.contains('row');
    const f2 = window.gfConvertGridToFrame(back1.block);
    const outer = window.makeFrameGrid({ cols: ['1fr'], rows: ['auto'], colGap: 0, rowGap: 0, merges: [] });
    f2.host.replaceWith(outer); window.applyFrameGrid(outer);
    const cell = [...outer.children].find((e) => e.dataset.gridCell === 'true'); cell.appendChild(f2.host);   // 변환 뒤 다른 프레임 칸으로 끌어 넣음
    const back2 = window.gfConvertFrameToGrid(f2.host);
    return { flowParent, inFlow, ok2: back2.ok, why2: back2.why || [], parent2: back2.block && back2.block.parentElement === cell, rowInCell: !!cell.querySelector(':scope > .row') };
  }, id);
  expect(r.inFlow).toBe(true);
  expect(r.why2).toEqual([]);
  expect([r.ok2, r.parent2, r.rowInCell]).toEqual([true, true, false]);
  expect(errs).toEqual([]);
});

test('Q3 ③ 렌더러가 안 쓰는 블럭 인라인 꼴(opacity) — 변환 거절 · DOM 무변', async ({ page }) => {
  const { errs, id } = await scene(page, {}, { opacity: '0.5' });
  const r = await page.evaluate((id) => { const b = document.getElementById(id), html = b.outerHTML, x = window.gfConvertGridToFrame(b); return { ok: x.ok, why: (x.why || []).join(' '), same: b.isConnected && b.outerHTML === html }; }, id);
  expect(r.ok).toBe(false);
  expect(r.why).toContain('블럭 꾸밈');
  expect(r.same).toBe(true);
  expect(errs).toEqual([]);
});

test('Q4 ④ 저장·다시 열기(캔버스 HTML 다시 읽음 + rebindAll) 뒤 되돌리기 — «꼴 바꾼 줄» 등 거절 없이 옛 모델 그대로', async ({ page }) => {
  const { errs, id } = await scene(page, { merges: JSON.stringify([{ r: 0, c: 0, rs: 2, cs: 1 }]) });
  const r = await page.evaluate((id) => {
    const norm = (b) => { const m = window.getGridModel(b); return JSON.stringify({ cols: m.cols, rows: m.rows, cells: m.cells, merges: b.dataset.merges }); };
    const m0 = norm(document.getElementById(id));
    window.gfConvertGridToFrame(document.getElementById(id));
    const cv = document.getElementById('canvas'); cv.innerHTML = cv.innerHTML;   // 다시 열기 흉내 — 저장 문자열에서 다시 짓기
    window.rebindAll({ preserveHistory: true });
    const host = document.getElementById(id);
    const back = window.gfConvertFrameToGrid(host);
    return { why: back.why || [], same: back.ok ? norm(back.block) === m0 : null };
  }, id);
  expect(r.why).toEqual([]);
  expect(r.same).toBe(true);
  expect(errs).toEqual([]);
});

/* 관리자 문(export-html.js:101 · C7c 7233679ed HTML-EXPORT-ADMIN-ONLY-01) — 관리자 켜기 = gf-convert-out.dom.spec.js:46 꼴 · GF_NOADMIN=1 = 양성대조(안 켬 → Blob 0 바이트 = 빨강이어야 함 · 네갭 가름 · 대성 261209) */
const GF_ADMIN = process.env.GF_NOADMIN !== '1';
test('Q5 ⑤ HTML 내보내기에 data-gf-* 없음(숨은 칸 옛 글이 안 샘)', async ({ page }) => {
  const { errs, id } = await scene(page, { merges: JSON.stringify([{ r: 0, c: 0, rs: 2, cs: 1 }]) });
  const html = await page.evaluate(async ({ id, admin }) => {
    window.gfConvertGridToFrame(document.getElementById(id));
    if (admin) window.__admin._forceState({ ok: true, isAdmin: true });
    const OB = window.Blob, oc = HTMLAnchorElement.prototype.click; let b = '';
    HTMLAnchorElement.prototype.click = function () {};
    window.Blob = function (p, o) { b = (p || []).join(''); return new OB(p, o); };
    try { await window.exportHTMLFile(); } finally { window.Blob = OB; HTMLAnchorElement.prototype.click = oc; }
    return b;
  }, { id, admin: GF_ADMIN });
  expect(html.length).toBeGreaterThan(1000);
  expect(html.match(/data-gf-[a-z-]+/g) || []).toEqual([]);
  expect(html).not.toContain('숨은 옛 줄');
  expect(errs).toEqual([]);
});

test('Q2b ② 칼럼(.col) 안 그리드 · 칸([data-grid-cell]) 안 그리드 — 되돌리면 그 그릇에 블럭만(.row 없음) · 섹션 흐름만 row(리뷰 3 한 줄)', async ({ page }) => {
  const { errs, id } = await scene(page, {});
  const r = await page.evaluate((id) => {
    const b = document.getElementById(id), row = b.parentElement;
    const col = document.createElement('div'); col.className = 'col'; col.style.flex = '1'; col.dataset.flex = '1';
    const col2 = document.createElement('div'); col2.className = 'col'; col2.style.flex = '1'; col2.dataset.flex = '1'; col2.appendChild(window.makeGapBlock());
    const r2 = document.createElement('div'); r2.className = 'row'; r2.dataset.layout = 'flex'; r2.append(col, col2);
    row.after(r2); col.appendChild(b); row.remove();   // 섹션 > row(칼럼 둘) > col > 그리드 — ⛔칼럼 하나짜리 row 는 rebind 가 row 로 납작하게 편다(save-load.js:1281-1292) · 실제 칼럼은 둘 이상
    const f = window.gfConvertGridToFrame(b);
    const back = window.gfConvertFrameToGrid(f.host);
    const inCol = { ok: back.ok, parentIsCol: back.block && back.block.parentElement === col, rowInCol: !!col.querySelector(':scope > .row') };
    const f2 = window.gfConvertGridToFrame(back.block);
    const outer = window.makeFrameGrid({ cols: ['1fr'], rows: ['auto'], colGap: 0, rowGap: 0, merges: [] });
    f2.host.replaceWith(outer); window.applyFrameGrid(outer);
    const cell = [...outer.children].find((e) => e.dataset.gridCell === 'true'); cell.appendChild(f2.host);
    const back2 = window.gfConvertFrameToGrid(f2.host);
    return { inCol, inCell: { ok: back2.ok, parentIsCell: back2.block && back2.block.parentElement === cell, rowInCell: !!cell.querySelector(':scope > .row') } };
  }, id);
  expect(r.inCol).toEqual({ ok: true, parentIsCol: true, rowInCol: false });
  expect(r.inCell).toEqual({ ok: true, parentIsCell: true, rowInCell: false });
  expect(errs).toEqual([]);
});
