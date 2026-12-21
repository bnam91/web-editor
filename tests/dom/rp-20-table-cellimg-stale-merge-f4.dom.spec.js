/* rp-20-table-cellimg-stale-merge-f4.dom.spec.js — 범위 #20 TABLE-REVIEW1-SETIMG-STALE-MERGE-01(빨 · 시험 손 f4 · 고칠 손 pos · 바탕 train 282b1a50f).
 * 원문 C ⑧: «칸 그림 setImg 에 isConnected 재확인 없음(파일 고르는 사이 칸이 지워지면 떨어진 노드에 씀) · 칸 합치기가 칸 그림을 버림».
 * R1 [빨] 칸 합치기: 좌상 칸 그림 0 + 옆 칸 그림 있음 → ⌘M 합침 = 합친 칸에 그 그림 남음(지금 좌상 아닌 칸이 통째 지워져 그림 버림).
 * K1 [대조] 좌상 칸에 그림 → 합침 = 그림 남음(tblSetCellText 가 지킴 · 지금 초).
 * R2 [빨] 파일 고르는 사이 표 블럭이 지워짐 → 고른 그림 돌아옴 = 떨어진 칸에 안 씀 · «칸 그림» 기록 0(지금 떨어진 td 에 씀 + 기록 밀어넣음).
 * K2 [지킴] 고르는 사이 그 칸의 행이 지워짐 → 표 어디에도 그림 0 · 기록 0(지금 초 · 콜백 때 다시 찾음).
 * K3 [대조] 고르는 사이 아무 일 0 → 그 칸에 그림(가짜 고르개 길이 맞는지).
 * 두 칸 다 그림일 때 합침 = 원문 밖(정하지 않음 · 단언 0). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const SRC = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==';
async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.applyZoom?.(100);
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock({ headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z']] });
    window.__b = sec.querySelector('.table-block'); window.selectBlock(window.__b.id);
    window.__hist = []; const ph = window.pushHistory; window.pushHistory = function (a, ...r) { window.__hist.push(a); return ph.call(this, a, ...r); };
  });
  return errs;
}
const putImg = (page, r, c) => page.evaluate(([r, c, src]) => { window.tblSelectRect(window.__b, r, c, r, c); return window.tblCellImgSet(window.__b, src); }, [r, c, SRC]);
const mergeRow1 = (page) => page.evaluate(() => {
  window.tblSelectRect(window.__b, 1, 0, 1, 1); window.mergeSelectedCells();
  const td = window.__b.querySelector('tbody tr:nth-child(2) td');
  const d = td.querySelector(':scope > .tbl-img-cell');
  return { span: td.colSpan, text: td.textContent.trim(), cellImg: td.dataset.cellImg || null, bg: d ? d.style.backgroundImage : null };
});
async function startPick(page) {
  await page.evaluate(() => {
    window.tblSelectRect(window.__b, 1, 1, 1, 1);
    window.__td = window.__b.querySelector('tbody tr:nth-child(2) td:nth-child(2)');
    window.__pickCb = null; window.grdPickImageFile = (cb) => { window.__pickCb = cb; };   // 파일 고르개 = 열린 채(돌아올 콜백만 쥠)
    window.tblCellImgPick(window.__b);
  });
  expect(await page.evaluate(() => typeof window.__pickCb)).toBe('function');
}

test('R1 [빨] 합침 — 좌상 그림 0 · 옆 칸 그림 → 합친 칸에 그 그림 남음', async ({ page }) => {
  const errs = await setup(page);
  expect(await putImg(page, 1, 1)).toBe(true);
  const m = await mergeRow1(page);
  expect(m.span, '합쳐짐(전제)').toBe(2);
  expect(m.text).toBe('B 2');
  expect(m.bg, '옆 칸 그림이 합친 칸에 남아야(지금 버림)').toMatch(/^url\(/);
  expect(m.cellImg).toBe('true');
  expect(errs).toEqual([]);
});

test('K1 [대조] 합침 — 좌상 칸 그림 → 남음', async ({ page }) => {
  const errs = await setup(page);
  expect(await putImg(page, 1, 0)).toBe(true);
  const m = await mergeRow1(page);
  expect(m.span).toBe(2);
  expect(m.bg).toMatch(/^url\(/);
  expect(m.cellImg).toBe('true');
  expect(errs).toEqual([]);
});

test('R2 [빨] 고르는 사이 표 블럭 지워짐 → 떨어진 칸에 안 씀 · «칸 그림» 기록 0', async ({ page }) => {
  const errs = await setup(page);
  await startPick(page);
  const r = await page.evaluate((src) => {
    window.deleteBlock(window.__b.id);
    const gone = !window.__b.isConnected;
    window.__hist.length = 0;
    window.__pickCb(src);
    return { gone, cellImg: window.__td.dataset.cellImg || null, img: !!window.__td.querySelector('.tbl-img-cell'), hist: [...window.__hist] };
  }, SRC);
  expect(r.gone, '블럭 지워짐(전제)').toBe(true);
  expect(r.img, '떨어진 칸에 그림을 쓰면 안 됨').toBe(false);
  expect(r.cellImg).toBe(null);
  expect(r.hist, '떨어진 표에 «칸 그림» 기록 0').not.toContain('칸 그림');
  expect(errs).toEqual([]);
});

test('K2 [지킴] 고르는 사이 그 칸의 행 지워짐 → 표에 그림 0 · 기록 0', async ({ page }) => {
  const errs = await setup(page);
  await startPick(page);
  const r = await page.evaluate((src) => {
    window.tblDeleteAxis(window.__b, 'row', 1);
    const gone = !window.__td.isConnected;
    window.__hist.length = 0;
    window.__pickCb(src);
    return { gone, n: window.__b.querySelectorAll('.tbl-img-cell').length, img: !!window.__td.querySelector('.tbl-img-cell'), hist: [...window.__hist] };
  }, SRC);
  expect(r.gone, '그 칸 지워짐(전제)').toBe(true);
  expect(r.n).toBe(0);
  expect(r.img).toBe(false);
  expect(r.hist).not.toContain('칸 그림');
  expect(errs).toEqual([]);
});

test('K3 [대조] 고르는 사이 일 0 → 그 칸에 그림', async ({ page }) => {
  const errs = await setup(page);
  await startPick(page);
  const r = await page.evaluate((src) => { window.__pickCb(src); const d = window.__td.querySelector(':scope > .tbl-img-cell'); return { cellImg: window.__td.dataset.cellImg || null, bg: d ? d.style.backgroundImage : null }; }, SRC);
  expect(r.cellImg).toBe('true');
  expect(r.bg).toMatch(/^url\(/);
  expect(errs).toEqual([]);
});
