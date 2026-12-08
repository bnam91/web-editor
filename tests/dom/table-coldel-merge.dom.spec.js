/* table-coldel-merge.dom.spec.js — 193 회송: 머리띠 ⌫ 로 «합친 칸 안» 열 지우기 = 시트 꼴(미카사 36판 B ✘5 · 지디 261201 · 지시서 JJ-193-COLDEL-261201)
 *   옛: table-handles.js colBlocked «무손실 우선» 거절(«헤더 합친 칸에 걸친 열은 지우지 못해요 — … 지우어 주세요») · 표 무변.
 *   새: 합친 칸이 한 열 줄고 지운 열의 칸만 사라짐 · 합친 칸 글은 남음(앵커 열을 지워도) · 2열 합친 칸 → 풀림 · 통째 덮으면 같이 사라짐 ·
 *       헤더(mergedHeaderCols)·본문 colspan 같은 셈(block-factory _shiftMergeSpan — 피커 깎기와 한 벌) · 거절 없음 · 알림(피커와 같은 낱말) · ⌘Z 한 번.
 *   CD1 미카사 5번 그대로: 5열 A~E · [[1,3]] · 열 C 머리띠 진짜 클릭 → ⌫ = 4열 «A [B 2열] E» · 키 [[1,2]] · ⌘Z = 5열 [[1,3]]
 *   CD2 앵커 열 B ⌫ = 글 B 남음 · [[1,2]]   CD3 2열 합친 칸 한 열 ⌫ = 풀림(키 없음 · 글 남음)
 *   CD4 통째 덮어 지우기(B~D = tblDeleteAxis 범위 · 띠 여러 개 고르는 입구는 아직 없음) = 합친 칸도 사라짐 · ⌘Z
 *   CD5 본문 colspan 3 안 열 ⌫ = colspan 2 · 글 남음
 *   CD6 [지킴] 바깥 열 E ⌫ = 전과 같음(합친 칸 무변 · 알림 0)   CD7 [지킴] 본문 rowspan 만(한 칸 너비) = 열과 같이 지워짐
 *   CD8 [지킴] 지운 뒤 저장 → 다시 열기 = 키·헤더 그대로
 * ⛔고정 대기 0 · ⌘Z 를 재는 사이에 스샷 0. */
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
    if (o.merge) window.updateTableBlock(window.__id, { headers: o.merge.headers, mergedHeaderCols: o.merge.cols });   // table-merge-push 와 같은 문
    if (o.body) {   // 본문 합친 칸 꼴(table-cell-select 합치기가 만드는 그대로: 앵커 span + 덮인 칸 없음)
      const trs = [...document.getElementById(window.__id).querySelectorAll('.tb-table tbody > tr')];
      for (const [r, c, k, n] of o.body) {
        const a = trs[r].children[c]; a.setAttribute(k, String(n));
        if (k === 'colspan') for (let i = 1; i < n; i++) a.nextElementSibling.remove();
        else for (let i = 1; i < n; i++) trs[r + i].children[c].remove();
      }
    }
    document.getElementById(window.__id).scrollIntoView({ block: 'center' });
    window.selectBlock(window.__id);
  }, o);
  await page.waitForFunction(() => document.querySelectorAll(`#ss-handles-overlay > .grd-headband[data-tbl-for="${window.__id}"]`).length > 0, null, { timeout: 5000 });
  return errs;
}
const BAND = (i) => `#ss-handles-overlay > .grd-headband[data-axis="col"][data-i="${i}"]`;
const head = (page) => page.evaluate(() => [...document.getElementById(window.__id).querySelectorAll('.tb-table thead th')].map((th) => [th.textContent.trim(), Number(th.getAttribute('colspan') || 1)]));
const body = (page) => page.evaluate(() => [...document.getElementById(window.__id).querySelectorAll('.tb-table tbody > tr')].map((tr) => [...tr.children].map((td) => { const cs = Number(td.getAttribute('colspan') || 1), rs = Number(td.getAttribute('rowspan') || 1); return cs > 1 || rs > 1 ? [td.textContent.trim(), cs, rs] : td.textContent.trim(); })));
const key = (page) => page.evaluate(() => document.getElementById(window.__id).dataset.mergedHeaderCols ?? null);
const toast = (page) => page.evaluate(() => { const t = document.getElementById('editor-toast'); return t && t.classList.contains('show') ? t.textContent : null; });
async function bandDelete(page, i) {
  const q = await waitStableRect(page, BAND(i));
  await page.mouse.click(q.cx, q.cy);
  await expect.poll(() => page.evaluate((s) => !!document.querySelector(s)?.classList.contains('is-picked'), BAND(i))).toBe(true);   // 띠 골림(table-handles st.band)
  await page.keyboard.press('Backspace');
}
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('ControlOrMeta+z'); };
const FIVE = { headers: ['A', 'B', 'C', 'D', 'E'], rows: [['a', 'b', 'c', 'd', 'e'], ['f', 'g', 'h', 'i', 'j']] };
const M13 = { ...FIVE, merge: { headers: ['A', 'B', 'E'], cols: [[1, 3]] } };

test('CD1 미카사 5번 — 합친 B~D 안 열 C ⌫ = 4열 A [B 2열] E · 키 [[1,2]] · 알림 · ⌘Z 한 번 = 5열 [[1,3]]', async ({ page }) => {
  const errs = await setup(page, M13);
  expect([await head(page), await key(page)], '[전제]').toEqual([[['A', 1], ['B', 3], ['E', 1]], '[[1,3]]']);
  await bandDelete(page, 2);
  await expect.poll(() => key(page)).toBe('[[1,2]]');
  expect(await head(page)).toEqual([['A', 1], ['B', 2], ['E', 1]]);
  expect(await body(page), '지운 열 C 칸만 사라짐').toEqual([['a', 'b', 'd', 'e'], ['f', 'g', 'i', 'j']]);
  await expect.poll(() => toast(page), { timeout: 2500 }).toContain('헤더 병합을 열 수에 맞춰 줄였어요');
  await undo(page);
  await expect.poll(() => key(page)).toBe('[[1,3]]');
  expect([await head(page), await body(page)], '⌘Z 한 번 = 지우기 전').toEqual([[['A', 1], ['B', 3], ['E', 1]], FIVE.rows]);
  expect(errs).toEqual([]);
});

test('CD2 앵커 열 B ⌫ = 합친 칸 글 B 남음 · 다음 열이 새 첫 열 · [[1,2]]', async ({ page }) => {
  const errs = await setup(page, M13);
  await bandDelete(page, 1);
  await expect.poll(() => key(page)).toBe('[[1,2]]');
  expect([await head(page), await body(page)]).toEqual([[['A', 1], ['B', 2], ['E', 1]], [['a', 'c', 'd', 'e'], ['f', 'h', 'i', 'j']]]);
  expect(errs).toEqual([]);
});

test('CD3 2열 합친 칸(B~C) 한 열 C ⌫ = 풀림(키 없음 · 글 B 남음)', async ({ page }) => {
  const errs = await setup(page, { ...FIVE, merge: { headers: ['A', 'B', 'D', 'E'], cols: [[1, 2]] } });
  await bandDelete(page, 2);
  await expect.poll(() => head(page)).toEqual([['A', 1], ['B', 1], ['D', 1], ['E', 1]]);
  expect([await key(page), await body(page)]).toEqual([null, [['a', 'b', 'd', 'e'], ['f', 'g', 'i', 'j']]]);
  expect(errs).toEqual([]);
});

test('CD4 통째 덮어 지우기(B~D) = 합친 칸도 사라짐 · ⌘Z 한 번 = 복귀', async ({ page }) => {
  const errs = await setup(page, M13);
  const ok = await page.evaluate(() => window.tblDeleteAxis(document.getElementById(window.__id), 'col', 1, 3));
  expect(ok).toBe(true);
  expect([await head(page), await key(page), await body(page)]).toEqual([[['A', 1], ['E', 1]], null, [['a', 'e'], ['f', 'j']]]);
  await undo(page);
  await expect.poll(() => key(page)).toBe('[[1,3]]');
  expect(await body(page)).toEqual(FIVE.rows);
  expect(errs).toEqual([]);
});

test('CD5 본문 colspan 3(b~d) 안 열 C ⌫ = colspan 2 · 글 b 남음', async ({ page }) => {
  const errs = await setup(page, { ...FIVE, body: [[0, 1, 'colspan', 3]] });
  expect(await body(page), '[전제]').toEqual([['a', ['b', 3, 1], 'e'], FIVE.rows[1]]);
  await bandDelete(page, 2);
  await expect.poll(() => body(page)).toEqual([['a', ['b', 2, 1], 'e'], ['f', 'g', 'i', 'j']]);
  expect(errs).toEqual([]);
});

test('CD6 [지킴] 바깥 열 E ⌫ = 전과 같음(합친 칸 무변 · 헤더 병합 알림 0)', async ({ page }) => {
  const errs = await setup(page, M13);
  await bandDelete(page, 4);
  await expect.poll(() => head(page)).toEqual([['A', 1], ['B', 3]]);
  expect([await key(page), await body(page)]).toEqual(['[[1,3]]', [['a', 'b', 'c', 'd'], ['f', 'g', 'h', 'i']]]);
  expect(await toast(page) || '').not.toContain('헤더 병합');
  expect(errs).toEqual([]);
});

test('CD7 [지킴] 본문 rowspan 만(C 열 · 한 칸 너비) = 열과 같이 지워짐', async ({ page }) => {
  const errs = await setup(page, { ...FIVE, body: [[0, 2, 'rowspan', 2]] });
  await bandDelete(page, 2);
  await expect.poll(() => body(page)).toEqual([['a', 'b', 'd', 'e'], ['f', 'g', 'i', 'j']]);
  expect(errs).toEqual([]);
});

test('CD8 [지킴] 지운 뒤 저장 → 다시 열기 = 키·헤더 그대로', async ({ page }) => {
  const errs = await setup(page, M13);
  await bandDelete(page, 2);
  await expect.poll(() => key(page)).toBe('[[1,2]]');
  const saved = await page.evaluate(() => document.getElementById('canvas').innerHTML);
  await page.evaluate((h) => { document.getElementById('canvas').innerHTML = h; window.rebindAll(); window.__id = document.querySelector('#canvas .table-block').id; window.selectBlock(window.__id); }, saved);
  expect([await head(page), await key(page)]).toEqual([[['A', 1], ['B', 2], ['E', 1]], '[[1,2]]']);
  expect(errs).toEqual([]);
});
