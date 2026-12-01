/* table-review1-mid.dom.spec.js — 0.9.14 표 가지 독립 리뷰 1차(지디 261128) 중간 ③~⑥.
 *   M3-1 [③] 칸 그림 cover 에서 축소 휠 = cover 그대로 · 기록 0
 *   M3-2 [③] 옛 «그림 행» 칸(data-cell-img 없음) 위 휠 = 무변
 *   M4-1 [④] 칸 패널 배경색 끌기(input 5번 + change) = 기록 한 칸
 *   M5-1 [⑤] ⌘M 헤더 합치기 — 손 안 댄 헤더 칸의 인라인 꾸밈·<br> 그대로
 *   M6-1 [⑥] 옛 «그림 행» 칸 = Figma JSON 칸에 img 키 없음
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js table-review1-mid --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const IMG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const DATA = { headers: ['가', '나', '다', '라'], rows: [['A', '1', 'x', 'p'], ['B', '2', 'y', 'q']] };
async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (d) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock(d); window.__b = sec.querySelector('.table-block'); window.__sec = sec;
    window.__b.scrollIntoView({ block: 'center' }); window.selectBlock(window.__b.id);
  }, DATA);
  return errs;
}
const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function wheelOn(page, sel, dy) {
  const r = await page.evaluate((s) => { const e = document.querySelector(s).getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 }; }, sel);
  await page.mouse.move(r.x, r.y); await page.mouse.wheel(0, dy); await raf2(page);
}

test('M3-1 [③] 칸 그림 cover 에서 축소 휠 = cover 그대로 · 기록 0', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate((src) => { window.tblSelectRect(window.__b, 0, 1, 0, 1); window.tblCellImgSet(window.__b, src); window.tblSelectRect(window.__b, 0, 1, 0, 1); }, IMG);
  const len0 = await page.evaluate(() => window.getHistoryTip().len);
  await wheelOn(page, '.table-block td.cell-selected > .tbl-img-cell', 100);
  await expect.poll(() => page.evaluate(() => window.getHistoryTip().len), { timeout: 1500 }).toBe(len0);   // 휠 기록은 250ms 뒤 — 그 사이에도 안 늘어야
  expect(await page.evaluate(() => document.querySelector('.table-block .tbl-img-cell').style.backgroundSize)).toBe('cover');
  expect(errs).toEqual([]);
});

test('M3-2 [③] 옛 «그림 행» 칸(data-cell-img 없음) 위 휠 = 무변', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate((src) => {
    const tr = window.__b.querySelector('tbody tr'); tr.dataset.rowImg = 'true';
    const td = tr.children[1]; const d = document.createElement('div'); d.className = 'tbl-img-cell';
    d.style.cssText = `aspect-ratio:1/1;width:100%;background-image:url(${src});background-size:cover;`; td.insertBefore(d, td.firstChild);
    td.classList.add('cell-selected');
  }, IMG);
  await wheelOn(page, '.table-block tbody tr:first-child td:nth-child(2) > .tbl-img-cell', -100);
  expect(await page.evaluate(() => window.__b.querySelector('tbody tr:first-child td:nth-child(2) > .tbl-img-cell').style.backgroundSize)).toBe('cover');
  expect(errs).toEqual([]);
});

test('M4-1 [④] 칸 패널 배경색 끌기(input 5번 + change) = 기록 한 칸', async ({ page }) => {
  const errs = await setup(page);
  await page.locator('.table-block tbody tr:nth-child(1) td:nth-child(2)').click();
  await page.waitForSelector('#tblc-bg-color', { state: 'attached' });
  const d = await page.evaluate(() => {
    const len0 = window.getHistoryTip().len, inp = document.getElementById('tblc-bg-color');
    ['#110000', '#220000', '#330000', '#440000', '#550000'].forEach((v) => { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); });
    const mid = window.getHistoryTip().len;
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    return { during: mid - len0, after: window.getHistoryTip().len - len0, bg: window.__b.querySelector('tbody tr td:nth-child(2)').style.getPropertyValue('--tc-bg') };
  });
  expect(d).toEqual({ during: 0, after: 1, bg: '#550000' });
  expect(errs).toEqual([]);
});

test('M5-1 [⑤] ⌘M 헤더 합치기 — 손 안 댄 헤더 칸 꾸밈·<br> 그대로 · 합친 칸 꾸밈 물려받음', async ({ page }) => {
  const errs = await setup(page);
  const r = await page.evaluate(() => {
    const ths = [...window.__b.querySelectorAll('thead th')];
    ths[0].style.padding = '3px 7px'; ths[0].innerHTML = '가<br>둘째 줄';
    ths[1].style.fontStyle = 'italic';
    ths[1].classList.add('cell-selected'); ths[2].classList.add('cell-selected');
    const before0 = ths[0].outerHTML;
    window.tblHeaderMergeToggle(window.__b);
    const n = [...window.__b.querySelectorAll('thead th')];
    return { n: n.length, span: n[1].colSpan, same0: n[0].outerHTML === before0, italic: n[1].style.fontStyle };
  });
  expect(r).toEqual({ n: 3, span: 2, same0: true, italic: 'italic' });
  expect(errs).toEqual([]);
});

test('M6-1 [⑥] 옛 «그림 행» 칸 = Figma JSON 칸에 img 키 없음', async ({ page }) => {
  const errs = await setup(page);
  const cells = await page.evaluate(async (src) => {
    const tr = window.__b.querySelector('tbody tr'); tr.dataset.rowImg = 'true';
    const td = tr.children[1]; const d = document.createElement('div'); d.className = 'tbl-img-cell';
    d.style.cssText = `aspect-ratio:1/1;width:100%;background-image:url(${src});background-size:cover;`; td.insertBefore(d, td.firstChild);
    const ps = { bg: '#ffffff', padX: 0 }; const { state } = await import('/js/globals.js');
    state.pages = [{ canvas: document.getElementById('canvas').innerHTML, pageSettings: ps }]; state.pageSettings = ps;
    const json = window.buildFigmaExportJSON(null); let f = null;
    const walk = (o) => { if (!o || typeof o !== 'object' || f) return; if (o.type === 'table' && o.id === window.__b.id) { f = o; return; } Object.values(o).forEach(walk); }; walk(json);
    return JSON.stringify(f);
  }, IMG);
  expect(cells, '[전제] 표 노드 있음').toBeTruthy();
  expect(cells.includes('"img"')).toBe(false);
  expect(errs).toEqual([]);
});
