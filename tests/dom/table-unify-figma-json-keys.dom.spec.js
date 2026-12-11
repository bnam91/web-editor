/* table-unify-figma-json-keys.dom.spec.js — 0.9.14 표 새 키가 Figma JSON(buildFigmaExportJSON · export-figma-json.js table 절)에 실린다(QA 261125 ⓑ · 지디).
 * 까닭(실앱 9471 QA 2판): 캔버스엔 열 간격·표 폭·세로 정렬·칸 그림이 보이는데 Figma JSON 엔 헤더 colSpan 만 실렸다.
 *   J1 열/행 간격(패널 #tbl-col-gap · dataset) → colGap·rowGap · 세로 정렬 dataset.cellVAlign → cellVAlign · 표 폭 dataset.tableW(T2) → tableW
 *   J2 칸 그림(tblCellImgSet + 끌기/휠/높이가 남기는 인라인) → 그 칸 img{src,size,pos,h}
 *   J3 [음성] 새 키 안 쓴 표 = 키 0(옛 바이트 · S0 골든과 같음) */
const { test, expect } = require('@playwright/test');
const { rpTabFor } = require('./_comp-tab.js');
const RPTF_TAB = { "#tbl-col-gap": 'component', "#tbl-row-gap": 'component' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 612edbddf) · 없는 셀렉터 = undefined → 빨강
const { bootApp } = require('./_root-harness.js');
const IMG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec); window.addTableBlock();
    window.__id = sec.querySelector('.table-block').id;
  });
  return errs;
}
const tableJson = (page) => page.evaluate(async () => { const j = await window.buildFigmaExportJSON(); const f = (o) => { if (!o || typeof o !== 'object') return null; if (o.type === 'table') return o; for (const v of Object.values(o)) { const r = f(v); if (r) return r; } return null; }; return f(j); });

test('J1 열/행 간격 · 세로 정렬 · 표 폭 → JSON', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.selectBlock(window.__id));
  for (const [id, v] of [['#tbl-col-gap', '10'], ['#tbl-row-gap', '6']]) { await rpTabFor(page, id, RPTF_TAB[id]); await page.fill(id, v); await page.press(id, 'Enter'); }
  await page.evaluate(() => { const b = document.getElementById(window.__id); b.dataset.cellVAlign = 'top'; b.dataset.tableW = '600'; });
  const t = await tableJson(page);
  expect({ colGap: t.colGap, rowGap: t.rowGap, cellVAlign: t.cellVAlign, tableW: t.tableW }).toEqual({ colGap: 10, rowGap: 6, cellVAlign: 'top', tableW: 600 });
  expect(errs).toEqual([]);
});

test('J2 칸 그림 → 그 칸 img{src,size,pos,h}', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate((src) => {
    const b = document.getElementById(window.__id); window.selectBlock(window.__id);
    window.tblSelectRect(b, 0, 1, 0, 1); window.tblCellImgSet(b, src);
    const d = b.querySelector('td > .tbl-img-cell'); d.style.backgroundSize = '130%'; d.style.backgroundPosition = '20% 80%'; d.style.aspectRatio = ''; d.style.height = '60px';
  }, IMG);
  const t = await tableJson(page);
  const body0 = t.rows.find((r) => !r.header);
  expect(body0.cells[1].img).toEqual({ src: IMG, size: 130, pos: [20, 80], h: 60 });
  expect(body0.cells[0].img, '그림 없는 칸 = 키 없음').toBeUndefined();
  expect(errs).toEqual([]);
});

test('J3 [음성] 새 키 안 쓴 표 = 키 0', async ({ page }) => {
  await setup(page);
  const t = await tableJson(page);
  expect(['colGap', 'rowGap', 'cellVAlign', 'tableW'].filter((k) => k in t)).toEqual([]);
  expect(t.rows.some((r) => r.cells.some((c) => 'img' in c))).toBe(false);
});

test('J4 저장·다시 연 문서의 칸 그림(goya-asset://) 도 img 로 실린다 — data: 로 바꾸는 건 inlineGoyaAssetsInJSON 몫(QA 261125 실앱: 다시 연 판 칸 그림이 Figma JSON 에서 빠졌다)', async ({ page }) => {
  await setup(page);
  await page.evaluate((src) => { const b = document.getElementById(window.__id); window.selectBlock(window.__id); window.tblSelectRect(b, 0, 1, 0, 1); window.tblCellImgSet(b, src); }, 'goya-asset://proj_x/abc123.png');
  const t = await tableJson(page);
  expect(t.rows.find((r) => !r.header).cells[1].img?.src).toBe('goya-asset://proj_x/abc123.png');
});
