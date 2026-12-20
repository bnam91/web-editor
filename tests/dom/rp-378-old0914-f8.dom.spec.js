/* rp-378-old0914-f8 — ★막음 #378 빨 셋(지디 판 261219 · 탑 · 빨 손 f8 · 고칠 손 pos · 바탕 train 7a7da8ea4)
 *   미카사3(인텔 hub-in/mikasa3/378-table-lines): 0.9.14 가 만든 colored·stripe 표(data-show-outer-x="false" 명시 · 칸 border 로 바깥 좌우 선 보임)를 train 으로 열기만 → 바깥 좌우 선 사라짐
 *   0.9.14 앱 = pinnedBoot(ffb3db993 · release 0.9.14 836a11e51 노트 커밋) — 그 앱이 지은 표 HTML 을 그대로 train 에 «열기»(outerHTML 다시 세움 + rebindAll)
 *   K1 ★① colored·stripe × 0.9.14 표 열기 = 좌·우·안 세로 선 computed(폭/꼴/색) = 0.9.14 와 같음 · 열기·저장(getSerializedCanvas)만으론 표 속성 이름 무변 · Figma 표 줄 = colored 는 앱 그림과 같음(지디 #378 (나) · 바깥 좌우 보이면 outer.x 켬) · stripe 는 0.9.14 와 같음
 *   K2 ★② 그 표 고름 → 프리셋 inner 진짜 누름 = 표지 키(새 data-* · show* 밖) 붙음 + 새 뜻(바깥 좌우 0 · 안 세로 > 0)
 *   K3 ★③ 키 없는 colored(train 새 꼴) 열기·저장 = 표지 안 붙음 · 선 0(앞 ⓒ O3 그대로)
 *   고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, pinnedBoot } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const PIN = 'ffb3db993';
/* 표지 아님 = 선 키(data-show-*) · class·style · draggable(rebindAll 배선 속성 · 0.9.14 열기도 붙임 = K1 속성 비교 같음) */
const NOT_MARK = (a) => /^data-show-/.test(a) || a === 'class' || a === 'style' || a === 'draggable';
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const VP = { width: 1600, height: 1100 };
/* 표 짓기(어느 앱이든 같은 API) → id tK */
const build = (pg, style, stripKeys = false) => pg.evaluate(async ({ style, stripKeys }) => {
  const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); window.applyZoom?.(100);
  const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
  window.addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] }); const t = [...c.querySelectorAll('.table-block')].pop(); t.id = 'tK';
  window.updateTableBlock(t.id, { style }); if (stripKeys) ['showOuterX', 'showOuterY', 'showHLines', 'showVLines'].forEach((k) => delete t.dataset[k]);
  window.deselectAll(); return t.outerHTML; }, { style, stripKeys });
/* 열기 = 저장 HTML 그대로 다시 세움 */
const open = (pg, html) => pg.evaluate(async (html) => {
  const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); window.applyZoom?.(100);
  const sec = await window.addSection(); const inn = sec.querySelector('.section-inner') || sec; inn.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll();
  document.getElementById('tK').scrollIntoView({ block: 'center' }); }, html);
const read = (pg) => pg.evaluate(() => { const B = document.getElementById('tK'), T = B.querySelector('.tb-table') || B.querySelector('table');
  const b = (e, s) => { if (!e) return '-'; const c = getComputedStyle(e); return c['border' + s + 'Style'] === 'none' || !parseFloat(c['border' + s + 'Width']) ? '0' : `${c['border' + s + 'Width']}/${c['border' + s + 'Style']}/${c['border' + s + 'Color']}`; };
  const th = T.querySelectorAll('thead th'), r1 = T.querySelectorAll('tbody tr:first-child td');
  let fig = null; const walk = (n) => { if (!n || typeof n !== 'object') return; if (n.type === 'table' && n.id === 'tK') { fig = { v: n.showVLines, h: n.showHLines, outer: n.outer ? { x: n.outer.x, y: n.outer.y } : null }; return; } Object.values(n).forEach(walk); };
  try { walk(window.buildFigmaExportJSON(null)); } catch (e) { fig = 'ERR ' + e.message; }
  const ser = (() => { try { const s = window.getSerializedCanvas?.(); const h = typeof s === 'string' ? s : JSON.stringify(s); const d = document.createElement('div'); d.innerHTML = h.includes('<') ? (h.match(/<div[^>]*id="tK"[^>]*>/)?.[0] || '') + '</div>' : ''; const e = d.querySelector('#tK'); return e ? e.getAttributeNames().sort() : 'no-tK'; } catch (e) { return 'ERR ' + e.message; } })();
  return { sides: { tblL: b(T, 'Left'), thL: b(th[0], 'Left'), tdL: b(r1[0], 'Left'), tblR: b(T, 'Right'), thR: b(th[th.length - 1], 'Right'), tdR: b(r1[r1.length - 1], 'Right'), innerV: b(r1[0], 'Right') },
    attrs: B.getAttributeNames().sort(), ser, fig }; });
async function old0914(browser, style) {
  const pg = await browser.newPage(); await pg.setViewportSize(VP); const errs = await pinnedBoot(PIN)(pg);
  const html = await build(pg, style); await open(pg, html); await raf(pg); const r = await read(pg); await pg.close(); return { html, r, errs };
}
async function pick(page) {
  const td = await page.evaluate(() => { const r = document.querySelector('#tK tbody td').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(td[0], td[1]); await raf(page); await rpTab(page, 'design'); await raf(page);
}
async function preset(page, name) {
  const b = page.locator(`#panel-right [data-edge-preset="${name}"]`).first();
  expect(await b.count(), `[전제] 프리셋 단추 ${name}`).toBeGreaterThan(0);
  const c = await b.evaluate((e) => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(c[0], c[1]); await raf(page);
}

for (const style of ['colored', 'stripe']) {
  test(`K1 ★① ${style} — 0.9.14 표 열기 = 좌우·세로 선 0.9.14 와 같음 · 열기·저장만 = 속성 무변 · Figma 같음`, async ({ browser, page }) => {
    const O = await old0914(browser, style);
    expect(O.r.attrs, `[전제] 0.9.14 표 = data-show-outer-x 명시 ${JSON.stringify(O.r.attrs)}`).toContain('data-show-outer-x');
    await page.setViewportSize(VP); const errs = await bootApp(page);
    await open(page, O.html); await raf(page);
    const N = await read(page);
    expect.soft(N.sides, `★① ${style} 좌·우·안 세로 선 = 0.9.14(${PIN}) 그대로`).toEqual(O.r.sides);
    expect.soft({ attrs: N.attrs, ser: N.ser }, `★① ${style} 열기·저장만 = 표 속성 이름 0.9.14 그대로(표지 0)`).toEqual({ attrs: O.r.attrs, ser: O.r.ser });
    /* 지디 #378 (나) 261219 — Figma 기대 = «0.9.14 바이트» → «앱 그림과 같음»: 표지 없는 0.9.14 colored + 세로선 켬 = 앱이 바깥 좌우를 그림(위 ① sides = 0.9.14) ⇒ Figma outer.x 켬 · 세로·가로 줄 = 0.9.14 그대로 · stripe = 옛 기대(0.9.14 와 같음) 그대로 */
    if (style === 'colored') {
      const drawn = [N.sides.tblL, N.sides.thL, N.sides.tdL].some((x) => x !== '0') && [N.sides.tblR, N.sides.thR, N.sides.tdR].some((x) => x !== '0');
      expect.soft({ v: N.fig?.v, h: N.fig?.h, outerX: N.fig?.outer?.x ?? false }, `★① colored Figma = 앱 그림(바깥 좌우 ${drawn ? '보임' : '없음'}) · 세로·가로 = 0.9.14`).toEqual({ v: O.r.fig?.v, h: O.r.fig?.h, outerX: drawn });
    } else expect.soft(N.fig, `★① ${style} Figma 표 줄 = 0.9.14 그대로`).toEqual(O.r.fig);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('K2 ★② 0.9.14 colored 표에 프리셋 inner = 표지 키 붙음 + 새 뜻(바깥 좌우 0 · 안 세로 있음)', async ({ browser, page }) => {
  const O = await old0914(browser, 'colored');
  await page.setViewportSize(VP); const errs = await bootApp(page);
  await open(page, O.html); await raf(page);
  const before = (await read(page)).attrs;
  await pick(page); await preset(page, 'inner');
  const A = await read(page);
  const marker = A.attrs.filter((a) => !before.includes(a) && !NOT_MARK(a));
  expect.soft(marker.length, `★② 누른 뒤 표지 키(새 data-* · show* 밖) 붙음 · 새 속성 ${JSON.stringify(A.attrs.filter((a) => !before.includes(a)))}`).toBeGreaterThan(0);
  expect.soft({ L: [A.sides.tblL, A.sides.tdL], R: [A.sides.tblR, A.sides.tdR], innerV: A.sides.innerV !== '0' }, '★② 새 뜻 = 바깥 좌우 0 · 안 세로 있음').toEqual({ L: ['0', '0'], R: ['0', '0'], innerV: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('K3 ★③ 키 없는 colored 열기·저장 = 표지 안 붙음 · 선 0(ⓒ 그대로)', async ({ page }) => {
  await page.setViewportSize(VP); const errs = await bootApp(page);
  const html = await build(page, 'colored', true); await open(page, html); await raf(page);
  const N = await read(page);
  const was = await page.evaluate((h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild.getAttributeNames(); }, html);
  const added = (xs) => (Array.isArray(xs) ? xs : []).filter((a) => !was.includes(a) && !NOT_MARK(a));
  expect.soft({ attrs: added(N.attrs), ser: added(N.ser), serOk: Array.isArray(N.ser) }, '★③ 열기·저장만 = 표지(새 속성 · draggable 배선 밖) 0').toEqual({ attrs: [], ser: [], serOk: true });
  expect.soft([N.sides.tblL, N.sides.tdL, N.sides.tblR, N.sides.tdR], '★③ 바깥 좌우 선 0').toEqual(['0', '0', '0', '0']);
  expect.soft(N.fig?.outer?.x ?? false, '★③ Figma outer.x 끔').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* K4 ★④(지디 261219 · 마지막) 표지 없는 0.9.14 colored(세로선 켬) 고름 → 패널 변 단추(Top·Right·Bottom·Left·iH·iV) 켜짐 = 캔버스에 그려진 선 · 고름만으로 키 쓰기 0 */
const drawnEdges = (pg) => pg.evaluate(() => { const B = document.getElementById('tK'), T = B.querySelector('.tb-table') || B.querySelector('table');
  const w = (e, s) => { if (!e) return false; const c = getComputedStyle(e); return c['border' + s + 'Style'] !== 'none' && parseFloat(c['border' + s + 'Width']) > 0; };
  const any = (els, s) => els.some((e) => w(e, s));
  const rows = [...T.querySelectorAll('tr')], first = rows[0], last = rows[rows.length - 1];
  const cellsOf = (r) => (r ? [...r.children] : []);
  const leftCells = rows.map((r) => r.firstElementChild), rightCells = rows.map((r) => r.lastElementChild);
  const innerRows = rows.slice(0, -1);
  return { top: any([T, first, ...cellsOf(first)], 'Top'), bottom: any([T, last, ...cellsOf(last)], 'Bottom'),
    left: any([T, ...leftCells], 'Left'), right: any([T, ...rightCells], 'Right'),
    'inner-h': any([...innerRows, ...innerRows.flatMap(cellsOf)], 'Bottom') || any([...rows.slice(1), ...rows.slice(1).flatMap(cellsOf)], 'Top'),
    'inner-v': any(rows.flatMap((r) => cellsOf(r).slice(0, -1)), 'Right') || any(rows.flatMap((r) => cellsOf(r).slice(1)), 'Left') }; });
const dataAttrs = (pg) => pg.evaluate(() => { const B = document.getElementById('tK'); return Object.fromEntries(B.getAttributeNames().filter((a) => a.startsWith('data-')).sort().map((a) => [a, B.getAttribute(a)])); });

test('K4 ★④ 표지 없는 0.9.14 colored 고름 = 변 단추 켜짐이 캔버스 선과 같음 · 고름만으로 키 쓰기 0', async ({ browser, page }) => {
  const O = await old0914(browser, 'colored');
  await page.setViewportSize(VP); const errs = await bootApp(page);
  await open(page, O.html); await raf(page);
  const drawn = await drawnEdges(page), before = await dataAttrs(page);
  expect(drawn.left && drawn.right, `[전제] 0.9.14 colored = 캔버스 바깥 좌우 선 보임 ${JSON.stringify(drawn)}`).toBe(true);
  await pick(page);
  const pressed = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#panel-right [data-stroke-edge]')].map((b) => [b.dataset.strokeEdge, b.getAttribute('aria-pressed') === 'true'])));
  expect(Object.keys(pressed).length, `[전제] 변 단추 보임 ${JSON.stringify(pressed)}`).toBeGreaterThan(0);
  const want = Object.fromEntries(Object.keys(pressed).map((k) => [k, drawn[k]]));
  expect.soft(pressed, `★④ 변 단추 켜짐 = 캔버스에 그려진 선 (그림 ${JSON.stringify(drawn)})`).toEqual(want);
  expect.soft(await dataAttrs(page), '★④ 고름만으로 키 쓰기 0(표지·outer·선 키 무변)').toEqual(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});
