/* table-insert-mid.dom.spec.js — 308 TABLE-INSERT-COL-MIDDLE-01(가운데 열·행 끼우기 · 시트 꼴 · 현빈 11505) + 193 곁 ②(머리띠 ⌫ 본문 병합 알림 · 미카사 41판 4·5).
 *   옛: 열·행은 끝(＋ · 피커)에만 더해졌다 — 가운데 끼우는 입구 0.
 *   새: 머리띠 우클릭(또는 띠 고른 채 블럭 우클릭) = «왼쪽에 열 넣기»·«오른쪽에 열 넣기» / «위에 행 넣기»·«아래에 행 넣기» → window.tblInsertAxis.
 *       합친 칸 «안» = 늘어남 · 경계 = 무변 · 열 키 같이 · 상한 거절 · ⌘Z 한 번 · 저장→다시 열기 · Figma JSON · PNG.
 *   IM1 열 띠 우클릭 메뉴 → 오른쪽에 열 넣기 · ⌘Z 한 번   IM2 행 띠 우클릭 → 위에 행 넣기 · ⌘Z 한 번
 *   IM3 열 띠 고른 채 본문 칸 우클릭 = 같은 두 항목     IM4 헤더 합친 칸 안 끼움 = 늘어남 · 키 [[1,4]] · 왼쪽 메뉴
 *   IM5 본문 rowspan 안 행 끼움 = rowspan+1           IM6 저장 → 다시 열기 = 그대로
 *   IM7 Figma JSON — 6열 · 새 헤더 «항목» · colSpan  IM8 PNG(exportSection) — 열 하나 더 그려짐(끼우기 전과 다름)
 *   IM9 [음성] 32열 = 거절 알림 · 무변                 IM10 193② 머리띠 ⌫ 본문 colspan 줄임/사라짐 알림
 *   IM11~13 308 덧(미카사 56판 A1 · 지디 판정 «새 열은 강조를 안 물려받는다»): 강조 열 옆에 넣은 새 열 = data-tbl-hl 없음 · 강조 꼴(배경·글자색·굵기) 없음 ·
 *     강조 열은 그대로 · ⌘Z 한 번 = 넣기 전 표. IM11 강조 C 오른쪽 · 기본 테마  IM12 같음 · 컬럼별 컬러  IM13 강조 C 오른쪽 열 D 띠의 «왼쪽에 넣기»
 * ⛔고정 대기 0 · ⌘Z 를 재는 사이에 스샷 0 · 실 ⌘C/⌘V 0. ⛔아이맥에서 돌리지 않음(대성 인텔). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function setup(page, o) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (o) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock({ headers: o.headers, rows: o.rows });
    window.__id = sec.querySelector('.table-block').id;
    if (o.merge) window.updateTableBlock(window.__id, { headers: o.merge.headers, mergedHeaderCols: o.merge.cols });
    if (o.body) {   // table-coldel-merge 와 같은 꼴(앵커 span + 덮인 칸 없음)
      const trs = [...document.getElementById(window.__id).querySelectorAll('.tb-table tbody > tr')];
      for (const [r, c, k, n] of o.body) {
        const a = trs[r].children[c]; a.setAttribute(k, String(n));
        if (k === 'colspan') for (let i = 1; i < n; i++) a.nextElementSibling.remove();
        else for (let i = 1; i < n; i++) trs[r + i].children[c].remove();
      }
    }
    if (o.upd) window.updateTableBlock(window.__id, o.upd);   // IM11~13 강조 열·컬럼별 컬러
    document.getElementById(window.__id).scrollIntoView({ block: 'center' });
    window.selectBlock(window.__id);
  }, o);
  await page.waitForFunction(() => document.querySelectorAll(`#ss-handles-overlay > .grd-headband[data-tbl-for="${window.__id}"]`).length > 0, null, { timeout: 5000 });
  return errs;
}
const BAND = (axis, i) => `#ss-handles-overlay > .grd-headband[data-axis="${axis}"][data-i="${i}"]`;
const head = (page) => page.evaluate(() => [...document.getElementById(window.__id).querySelectorAll('.tb-table thead th')].map((th) => [th.textContent.trim(), Number(th.getAttribute('colspan') || 1)]));
const body = (page) => page.evaluate(() => [...document.getElementById(window.__id).querySelectorAll('.tb-table tbody > tr')].map((tr) => [...tr.children].map((td) => { const cs = Number(td.getAttribute('colspan') || 1), rs = Number(td.getAttribute('rowspan') || 1); return cs > 1 || rs > 1 ? [td.textContent.trim(), cs, rs] : td.textContent.trim(); })));
const key = (page) => page.evaluate(() => document.getElementById(window.__id).dataset.mergedHeaderCols ?? null);
const toast = (page) => page.evaluate(() => { const t = document.getElementById('editor-toast'); return t && t.classList.contains('show') ? t.textContent : null; });
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('ControlOrMeta+z'); };
const label = (page, id) => page.locator(`#${id}`).innerText();
async function bandMenu(page, axis, i) {
  const q = await waitStableRect(page, BAND(axis, i));
  await page.mouse.click(q.cx, q.cy, { button: 'right' });
  await expect(page.locator('#bcm-tbl-ins-before')).toBeVisible();
  await expect(page.locator('#bcm-tbl-ins-after')).toBeVisible();
}
const FIVE = { headers: ['A', 'B', 'C', 'D', 'E'], rows: [['a', 'b', 'c', 'd', 'e'], ['f', 'g', 'h', 'i', 'j']] };

test('IM1 열 띠 B 우클릭 → «오른쪽에 열 넣기» = B 와 C 사이 새 열 · ⌘Z 한 번 = 전', async ({ page }) => {
  const errs = await setup(page, FIVE);
  await bandMenu(page, 'col', 1);
  expect([await label(page, 'bcm-tbl-ins-before'), await label(page, 'bcm-tbl-ins-after')].map((s) => s.trim())).toEqual(['Insert column left', 'Insert column right']);   // ★낱말 갈음(#424 BCM2 · 89c151baa)
  await page.locator('#bcm-tbl-ins-after').click();
  await expect.poll(() => head(page)).toEqual([['A', 1], ['B', 1], ['항목', 1], ['C', 1], ['D', 1], ['E', 1]]);
  expect(await body(page)).toEqual([['a', 'b', '', 'c', 'd', 'e'], ['f', 'g', '', 'h', 'i', 'j']]);
  await undo(page);
  await expect.poll(() => body(page)).toEqual(FIVE.rows);
  expect((await head(page)).map(([t]) => t)).toEqual(FIVE.headers);
  expect(errs).toEqual([]);
});

test('IM2 행 띠 2 우클릭 → «위에 행 넣기» = 행 1 앞 빈 행 · ⌘Z 한 번 = 전', async ({ page }) => {
  const errs = await setup(page, FIVE);
  await bandMenu(page, 'row', 1);
  expect([await label(page, 'bcm-tbl-ins-before'), await label(page, 'bcm-tbl-ins-after')].map((s) => s.trim())).toEqual(['Insert row above', 'Insert row below']);   // ★낱말 갈음(#424 · 89c151baa)
  await page.locator('#bcm-tbl-ins-before').click();
  await expect.poll(() => body(page)).toEqual([FIVE.rows[0], ['', '', '', '', ''], FIVE.rows[1]]);
  await undo(page);
  await expect.poll(() => body(page)).toEqual(FIVE.rows);
  expect(errs).toEqual([]);
});

test('IM3 열 띠 D 고른 채 본문 칸 우클릭 = 같은 두 항목 · «왼쪽에 열 넣기» = C 와 D 사이', async ({ page }) => {
  const errs = await setup(page, FIVE);
  const q = await waitStableRect(page, BAND('col', 3));
  await page.mouse.click(q.cx, q.cy);
  await expect.poll(() => page.evaluate((s) => !!document.querySelector(s)?.classList.contains('is-picked'), BAND('col', 3))).toBe(true);
  const cell = await waitStableRect(page, `#${await page.evaluate(() => window.__id)} .tb-table tbody > tr:first-child > td:nth-child(1)`);
  await page.mouse.click(cell.cx, cell.cy, { button: 'right' });
  await expect(page.locator('#bcm-tbl-ins-before')).toBeVisible();
  await page.locator('#bcm-tbl-ins-before').click();
  await expect.poll(() => body(page)).toEqual([['a', 'b', 'c', '', 'd', 'e'], ['f', 'g', 'h', '', 'i', 'j']]);
  expect(errs).toEqual([]);
});

test('IM4 헤더 합친 B~D 안(띠 C 왼쪽) 끼움 = 합친 칸 4열 · 키 [[1,4]] · 글 B 남음 · ⌘Z = [[1,3]]', async ({ page }) => {
  const errs = await setup(page, { ...FIVE, merge: { headers: ['A', 'B', 'E'], cols: [[1, 3]] } });
  await bandMenu(page, 'col', 2);
  await page.locator('#bcm-tbl-ins-before').click();
  await expect.poll(() => key(page)).toBe('[[1,4]]');
  expect(await head(page)).toEqual([['A', 1], ['B', 4], ['E', 1]]);
  expect(await body(page)).toEqual([['a', 'b', '', 'c', 'd', 'e'], ['f', 'g', '', 'h', 'i', 'j']]);
  await undo(page);
  await expect.poll(() => key(page)).toBe('[[1,3]]');
  expect(errs).toEqual([]);
});

test('IM5 본문 rowspan(열 A · 행 0~1) 안 행 끼움 = rowspan 3 · 새 행엔 A 칸 없음', async ({ page }) => {
  const errs = await setup(page, { ...FIVE, rows: [...FIVE.rows, ['k', 'l', 'm', 'n', 'o']], body: [[0, 0, 'rowspan', 2]] });
  const ok = await page.evaluate(() => window.tblInsertAxis(document.getElementById(window.__id), 'row', 1));
  expect(ok).toBe(true);
  expect(await body(page)).toEqual([[['a', 1, 3], 'b', 'c', 'd', 'e'], ['', '', '', ''], ['g', 'h', 'i', 'j'], ['k', 'l', 'm', 'n', 'o']]);
  expect(errs).toEqual([]);
});

test('IM6 끼운 뒤 저장 → 다시 열기 = 헤더·본문·키 그대로', async ({ page }) => {
  const errs = await setup(page, { ...FIVE, merge: { headers: ['A', 'B', 'E'], cols: [[1, 3]] } });
  await page.evaluate(() => window.tblInsertAxis(document.getElementById(window.__id), 'col', 2));
  const before = [await head(page), await body(page), await key(page)];
  const saved = await page.evaluate(() => document.getElementById('canvas').innerHTML);
  await page.evaluate((h) => { document.getElementById('canvas').innerHTML = h; window.rebindAll(); window.__id = document.querySelector('#canvas .table-block').id; window.selectBlock(window.__id); }, saved);
  expect([await head(page), await body(page), await key(page)]).toEqual(before);
  expect(errs).toEqual([]);
});

const tableJson = (page) => page.evaluate(async () => { const j = await window.buildFigmaExportJSON(); const f = (o) => { if (!o || typeof o !== 'object') return null; if (o.type === 'table') return o; for (const v of Object.values(o)) { const r = f(v); if (r) return r; } return null; }; return f(j); });

test('IM7 Figma JSON — 가운데 끼운 표 = colCount 6 · 새 헤더 «항목» 자리 · 합친 헤더 colSpan', async ({ page }) => {
  const errs = await setup(page, { ...FIVE, merge: { headers: ['A', 'B', 'E'], cols: [[1, 3]] } });
  await page.evaluate(() => window.tblInsertAxis(document.getElementById(window.__id), 'col', 5));   // 끝(합친 칸 오른끝 바깥 = 무변)
  await page.evaluate(() => window.tblInsertAxis(document.getElementById(window.__id), 'col', 1));   // A 와 합친 칸 사이(왼끝 = 밀림)
  const t = await tableJson(page);
  expect(t.colCount).toBe(7);
  const h = t.rows.find((r) => r.header);
  expect(h.cells.map((c) => c.text)).toEqual(['A', '항목', 'B', '', '', 'E', '항목']);
  expect(h.cells[2].colSpan).toBe(3);
  expect(t.rows.filter((r) => !r.header).every((r) => r.cells.length === 7)).toBe(true);
  expect(errs).toEqual([]);
});

/* IM8 하네스 — electronAPI.captureSectionCdp 가 없으면 exportSection 이 base64 null 을 디코드하다 던짐(앱 결함 아님).
   checker-asset-tone.dom.spec.js:223 installCdpCapture 와 같은 꼴(진짜 Page.captureScreenshot). */
async function installCdpCapture(page) {
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => {
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
  await page.evaluate(() => {
    const old = window.electronAPI;
    window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old[k]) });
  });
}

test('IM8 PNG(exportSection) — 끼운 뒤 그림이 끼우기 전과 다르고 폭은 그대로', async ({ page }) => {
  const errs = await setup(page, FIVE);
  await installCdpCapture(page);
  const png = () => page.evaluate(async () => {
    window.deselectAll?.();
    const sec = document.getElementById(window.__id).closest('.section-block');
    const u = await window.exportSection(sec, 'png', 860, { returnDataUrl: true });
    const im = new Image(); im.src = u; await im.decode();
    return { head: u.slice(0, 22), w: im.width, len: u.length, u };
  });
  const a = await png();
  await page.evaluate(() => window.tblInsertAxis(document.getElementById(window.__id), 'col', 2));
  const b = await png();
  expect([a.head, b.head]).toEqual(['data:image/png;base64,', 'data:image/png;base64,']);
  expect(b.w).toBe(a.w);
  expect(b.u === a.u, '열이 하나 더 그려졌으면 바이트가 달라야').toBe(false);
  expect(errs).toEqual([]);
});

test('IM9 [음성] 32열 = 거절 알림 · 표 무변 · 이력 0', async ({ page }) => {
  const H = Array.from({ length: 32 }, (_, i) => 'H' + i);
  const errs = await setup(page, { headers: H, rows: [H.map((x) => x.toLowerCase())] });
  const before = await body(page);
  const ok = await page.evaluate(() => window.tblInsertAxis(document.getElementById(window.__id), 'col', 3));
  expect(ok).toBe(false);
  await expect.poll(() => toast(page), { timeout: 2500 }).toContain('32');
  expect(await body(page)).toEqual(before);
  expect(errs).toEqual([]);
});

test('IM10 193② 머리띠 ⌫ — 본문 colspan 3 안 열 = «병합을 열 수에 맞춰 줄였어요» · 2열 합친 칸 한 열 = «지운 열에 걸친 병합이 사라졌어요»', async ({ page }) => {
  let errs = await setup(page, { ...FIVE, body: [[0, 1, 'colspan', 3]] });
  const del = async (i) => {
    const q = await waitStableRect(page, BAND('col', i));
    await page.mouse.click(q.cx, q.cy);
    await expect.poll(() => page.evaluate((s) => !!document.querySelector(s)?.classList.contains('is-picked'), BAND('col', i))).toBe(true);
    await page.keyboard.press('Backspace');
  };
  await del(2);
  await expect.poll(() => toast(page), { timeout: 2500 }).toContain('병합을 열 수에 맞춰 줄였어요 · ⌘Z 로 되돌릴 수 있어요');
  expect(await toast(page)).not.toContain('헤더');
  expect(errs).toEqual([]);
  errs = await setup(page, { ...FIVE, body: [[0, 1, 'colspan', 2]] });
  await del(2);
  await expect.poll(() => toast(page), { timeout: 2500 }).toContain('지운 열에 걸친 병합이 사라졌어요 · ⌘Z 로 되돌릴 수 있어요');
  expect(errs).toEqual([]);
});

/* ── IM11~13 308 덧 — 강조 열 옆 새 열(미카사 56판 A1) ── */
const look = (page) => page.evaluate(() => [...document.getElementById(window.__id).querySelectorAll('.tb-table tr')].map((tr) => [...tr.children].map((c) => [c.getAttribute('data-tbl-hl'), c.style.backgroundColor, c.style.color, c.style.fontWeight, getComputedStyle(c).fontWeight])));
const col = (rows, c) => rows.map((r) => r[c]);
const tblHash = (page) => page.evaluate(() => { const t = document.getElementById(window.__id).querySelector('.tb-table').cloneNode(true); t.querySelectorAll('.cell-selected').forEach((e) => e.classList.remove('cell-selected')); const d = { ...document.getElementById(window.__id).dataset }; return JSON.stringify([t.outerHTML, d]); });
async function hlInsert(page, upd, band, item) {
  const errs = await setup(page, { ...FIVE, upd });
  const before = await tblHash(page), l0 = await look(page);
  expect(col(l0, 2).every((x) => x[0] === '1' && x[3] === '700'), '[전제] 강조 열 C ' + JSON.stringify(col(l0, 2))).toBe(true);
  await bandMenu(page, 'col', band);
  await page.locator(item).click();
  await expect.poll(() => head(page)).toEqual([['A', 1], ['B', 1], ['C', 1], ['항목', 1], ['D', 1], ['E', 1]]);
  const l1 = await look(page), hl = col(l1, 2)[1];
  expect(col(l1, 2).every((x) => x[0] === '1' && x[3] === '700'), '강조 열 C 그대로').toBe(true);
  // 새 열(3) = 강조 아닌 열(D = 4)과 같은 꼴: 표식 없음 · 인라인 굵기 없음 · 계산 굵기·배경·글자색 = D · 배경 ≠ 강조 칸
  //   (대성 261202: 컬럼별 컬러는 강조 글자색도 보통 글자색(34,34,34)과 같아 «글자색 ≠ 강조» 는 고쳐도 못 지난다 → «= D» 로 더 세게)
  const nw = col(l1, 3), dd = col(l1, 4);
  expect(nw.map((x, r) => [x[0], x[3], x[4] === dd[r][4], x[1] === dd[r][1], x[2] === dd[r][2], x[1] === hl[1] && !!hl[1]]), '새 열 꼴 ' + JSON.stringify({ nw, dd, hl })).toEqual(nw.map(() => [null, '', true, true, true, false]));
  await undo(page);
  await expect.poll(() => tblHash(page)).toBe(before);
  expect(errs).toEqual([]);
}
test('IM11 강조 열 C 띠 «오른쪽에 열 넣기» · 기본 테마 — 새 열은 강조 안 물려받음 · ⌘Z = 전', async ({ page }) => {
  await hlInsert(page, { highlightCol: 2 }, 2, '#bcm-tbl-ins-after');
});
test('IM12 강조 열 C 띠 «오른쪽에 열 넣기» · 컬럼별 컬러 — 새 열은 강조 안 물려받음 · ⌘Z = 전', async ({ page }) => {
  await hlInsert(page, { style: 'colored', highlightCol: 2 }, 2, '#bcm-tbl-ins-after');
});
test('IM13 강조 열 C 오른쪽 열 D 띠 «왼쪽에 열 넣기» — 새 열은 강조 안 물려받음 · ⌘Z = 전', async ({ page }) => {
  await hlInsert(page, { highlightCol: 2 }, 3, '#bcm-tbl-ins-before');
});
