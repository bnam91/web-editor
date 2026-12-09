/* frame-grid-9470.dom.spec.js — 현빈 9470 · 0.9.15 시트 68~70(12788 덧 69행) · 대성 261207
 *   ① NEWGRID-FIRST-CLICK-SELECTS-BLOCK-01 — 첫 클릭 = 그리드 블럭 전체(옛 그리드 프레임처럼) · 칸 안 = 두 번째 클릭 · 고른 뒤 g = 바로 아래 갭 블럭
 *      (현빈 12784 9470 실앱 새 판정이 지디 12248 ⓐ «첫 클릭 = 칸·칸 안 블럭»(261203·261204) 위 — 지디 261207)
 *      F1 칸 안 글 첫 클릭 = 호스트   F2 칸 빈 곳 첫 클릭 = 호스트   F3 칸 속 중첩 프레임 첫 클릭 = 호스트
 *      F4 [지킴] 고른 뒤 두 번째 클릭 = 그 글(12248 ⓐ ②A 길)   F5 첫 클릭 뒤 g = 갭 블럭이 호스트 바로 다음 형제 · 칸 안 갭 수 그대로
 *      F6 안 고른 그리드 칸 안 글 더블클릭 = 그 글 고름 · 편집 아님(지디 ⓑ (가))
 *   ② NEWGRID-DEFAULT-COLUMN-GAP-01(+12788 행 간격) — 처음 넣을 때(단추 · opts 없음) 칼럼·행 간격 = 옛 그리드 기본 24
 *      (grid-block.js GRID_DEFAULTS.gap 24 · _gridGaps 가 rowGap·colGap 없으면 둘 다 legacy gap)
 *      D1 단추로 넣은 그리드 = colGap 24 · rowGap 24(dataset + 그려진 값)   D2 [+] 새 행 뒤에도 행 간격 24
 *      D3 [지킴] opts 를 준 넣기(시험·변환 길) = 그대로 0 · 옛 문서 0 은 로드 때 안 고침(처음 넣을 때만)
 * 누르는 점은 누르기 직전 멈춘 사각형으로 다시 잰다 · [전제] 그 점이 대상 위. ⛔고정 대기 0.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { clickAt } = require('./_click-at.js');
/* ★찾개 바뀜(C7c 합친 머리 · 네갭 ⑷ 읽기 · 대성): C7c 235 _paintShortcutTips(js/settings/settings-store.js:209)가 새 섹션 단추 title 을 «새 섹션 추가  단축키» 로 고침(index.html:644 data-sc="addSection") → [title="새 섹션 추가"] 못 찾음
   → 같은 단추를 onclick 으로(C7c 툴바 시험 꼴 corrupt-open.dom.spec.js:8 · data-tip 은 settings:ready 뒤에야 생겨 onclick 이 늘 서 있음) · 누름 점(단추 가운데)·단언 그대로 */
const ADD_SEC = '.fp-btn.primary[onclick="addSection()"]';

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 40, cellPad: 24 }); const h = document.getElementById(id);
    const put = (k, txt, tid) => { window.deselectAll(); window._activeFrame = h.children[k]; window.addTextBlock('body', { content: txt });
      const tb = [...h.children[k].querySelectorAll('.text-block')].pop(); tb.id = tid; return tb; };
    put(0, '왼 칸 글', 'tA'); put(1, '오른 칸 글', 'tB');
    const nf = window.makeFrameBlock({ bg: '#dddddd' });
    nf.id = 'nF'; nf.style.height = '80px'; nf.style.minHeight = '80px'; h.children[1].appendChild(nf);
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    return { host: id, c0: h.children[0].id, c1: h.children[1].id };
  });
  await settle(page);
  return { errs, ...ids };
}
const picked = (page, s) => page.evaluate((s) => [...document.querySelectorAll('#canvas .selected')].filter((e) => !e.classList.contains('section-block'))
  .map((e) => (e.id === s.host ? 'host' : e.dataset.gridCell === 'true' ? `cell:${e.id === s.c0 ? 0 : 1}` : e.id === 'nF' ? 'nF' : e.classList.contains('text-block') ? e.id : (e.className || '').split(' ')[0])), s);
const pt = {
  text: async (page, id) => { const r = await waitStableRect(page, `#${id}`); return { x: r.left + 8, y: r.cy }; },
  cellCorner: async (page, id) => { const r = await waitStableRect(page, `#${id}`); return { x: r.left + 6, y: r.top + 6 }; },
  nf: async (page) => { const r = await waitStableRect(page, '#nF'); return { x: r.cx, y: r.cy }; },
};
/* [전제] 누를 점이 그 칸 «사각형 안»(자리로 잼) — 덮개가 있으면 elementFromPoint 는 호스트라 자리로만 잰다(지혜맥 261207 F1~F3 · 누를 점은 그대로) */
const under = (page, p, id) => page.evaluate(({ x, y, id }) => { const b = document.getElementById(id).getBoundingClientRect(); return x > b.left && x < b.right && y > b.top && y < b.bottom; }, { ...p, id });

test('F1 ① 칸 안 글 첫 클릭 = 그리드 전체(호스트)', async ({ page }) => {
  const s = await scene(page); const p = await pt.text(page, 'tA');
  expect(await under(page, p, s.c0), '[전제] 누를 점 = 칸 0 안').toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await picked(page, s), '★첫 클릭 = 호스트 하나').toEqual(['host']);
  expect(s.errs).toEqual([]);
});

test('F2 ① 칸 빈 곳 첫 클릭 = 그리드 전체(호스트)', async ({ page }) => {
  const s = await scene(page); const p = await pt.cellCorner(page, s.c0);
  expect(await under(page, p, s.c0), '[전제] 누를 점 = 칸 0 안').toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await picked(page, s), '★첫 클릭 = 호스트 하나').toEqual(['host']);
  expect(s.errs).toEqual([]);
});

test('F3 ① 칸 속 중첩 프레임 첫 클릭 = 그리드 전체(호스트)', async ({ page }) => {
  const s = await scene(page); const p = await pt.nf(page);
  expect(await under(page, p, s.c1), '[전제] 누를 점 = 칸 1 안').toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await picked(page, s), '★첫 클릭 = 호스트 하나').toEqual(['host']);
  expect(s.errs).toEqual([]);
});

test('F4 ① [지킴] 그리드 고른 뒤 두 번째 클릭 = 칸 안 그 글', async ({ page }) => {
  const s = await scene(page);
  let p = await pt.text(page, 'tA');
  await page.mouse.click(p.x, p.y); await frames2(page);
  p = await pt.text(page, 'tA');
  await page.mouse.click(p.x, p.y); await frames2(page);
  const got = await picked(page, s);
  expect(got, '두 번째 클릭 = 그 글').toContain('tA');
  expect(got, '호스트 아님').not.toContain('host');
  expect(s.errs).toEqual([]);
});

test('F5 ① 첫 클릭 뒤 g = 갭 블럭이 그리드 바로 아래(다음 형제) · 칸 안 갭 그대로', async ({ page }) => {
  const s = await scene(page); const p = await pt.text(page, 'tA');
  await page.mouse.click(p.x, p.y); await frames2(page);
  const cellGaps = () => page.evaluate((id) => document.getElementById(id).querySelectorAll('.gap-block').length, s.host);
  const g0 = await cellGaps(page);
  await page.keyboard.press('g'); await frames2(page);
  const r = await page.evaluate((id) => { const n = document.getElementById(id).nextElementSibling; return { next: n ? (n.className || '').split(' ')[0] : null }; }, s.host);
  expect(r.next, '★호스트 다음 형제 = 새 갭 블럭').toBe('gap-block');
  expect(await cellGaps(page), '칸 안 갭 수 그대로').toBe(g0);
  expect(s.errs).toEqual([]);
});

test('F6 ① 안 고른 그리드 칸 안 글 더블클릭 = 그 글 고름 · 편집 아님(지디 ⓑ (가) 261207 — 편집은 그다음 더블클릭·Enter 옛 길)', async ({ page }) => {
  const s = await scene(page); const p = await pt.text(page, 'tA');
  await page.mouse.dblclick(p.x, p.y); await frames2(page);
  const got = await picked(page, s);
  expect(got, '그 글 고름').toContain('tA');
  expect(got, '호스트 아님').not.toContain('host');
  expect(await page.evaluate(() => !!document.querySelector('#canvas .editing') || !!document.activeElement?.isContentEditable), '★편집 아님').toBe(false);
  expect(s.errs).toEqual([]);
});

/* ── ② 처음 넣을 때 간격 ── */
async function viaButton(page) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  const add = await waitStableRect(page, ADD_SEC);
  await clickAt(page, add.cx, add.cy, { sel: `${ADD_SEC}, ${ADD_SEC} *` }, { label: 'add-section' });
  await expect.poll(() => page.evaluate(() => !!window.getSelectedSection?.())).toBe(true);
  const b = await waitStableRect(page, '#fp-newgrid-btn');
  await clickAt(page, b.cx, b.cy, { sel: '#fp-newgrid-btn, #fp-newgrid-btn *' }, { label: 'newgrid' });
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas [data-layout="grid"]').length)).toBe(1);
  const host = await page.evaluate(() => { const h = document.querySelector('#canvas [data-layout="grid"]'); h.id = h.id || 'G'; return h.id; });
  return { errs, host };
}
const gaps = (page, host) => page.evaluate((host) => { const h = document.getElementById(host), cs = getComputedStyle(h);
  return { col: h.dataset.gridColGap, row: h.dataset.gridRowGap, cCol: cs.columnGap, cRow: cs.rowGap, rows: window.readFrameGrid(h).rows.length }; }, host);

test('D1 ② 단추로 처음 넣은 그리드 = 칼럼 24 · 행 24(옛 GRID_DEFAULTS.gap)', async ({ page }) => {
  const s = await viaButton(page);
  const g = await gaps(page, s.host);
  expect({ col: g.col, row: g.row, cCol: g.cCol, cRow: g.cRow }).toEqual({ col: '24', row: '24', cCol: '24px', cRow: '24px' });
  expect(s.errs).toEqual([]);
});

test('D2 ② [+] 새 행 뒤에도 행 간격 24', async ({ page }) => {
  const s = await viaButton(page);
  await page.evaluate((host) => { window.deselectAll(); const h = document.getElementById(host); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h); }, s.host);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]'));
  await page.evaluate(() => document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]').click());
  await expect.poll(() => gaps(page, s.host).then((g) => g.rows), '[전제] 행 둘').toBe(2);
  const g = await gaps(page, s.host);
  expect({ row: g.row, cRow: g.cRow, col: g.col }).toEqual({ row: '24', cRow: '24px', col: '24' });
  expect(s.errs).toEqual([]);
});

test('D3 ② [지킴] opts 를 준 넣기 = 간격 0 그대로 · 옛 문서 0 은 로드 때 안 고침', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const h = document.getElementById(window.addFrameGrid({ cols: 2, rows: 1 }));
    const a = { col: h.dataset.gridColGap, row: h.dataset.gridRowGap };
    const html = h.outerHTML; h.remove(); sec.insertAdjacentHTML('beforeend', html); window.rebindAll({ preserveHistory: true });
    const h2 = sec.querySelector('[data-layout="grid"]'), cs = getComputedStyle(h2);
    return { a, b: { col: h2.dataset.gridColGap, row: h2.dataset.gridRowGap, cCol: cs.columnGap, cRow: cs.rowGap } };
  });
  expect(r.a, 'opts 준 넣기').toEqual({ col: '0', row: '0' });
  expect(r.b, '옛 문서(0 저장) 다시 붙임').toEqual({ col: '0', row: '0', cCol: '0px', cRow: '0px' });
  expect(errs).toEqual([]);
});
