/* frame-grid-t5-05-checker-f4.dom.spec.js — T5-15628-05(현빈 279 · 지디) 새 그리드 하단 ＋ 행 추가 때 윗칸 체크 무늬(sec-bg-empty) 안 따라옴 · 빨 먼저 · f4 · 앱 0
 *   재현 = srv goditor-0915-comp/REPRO-T5-05-미카사.md(train 99ee2459f 실클릭): 새 칸 dataset.bgImgEmpty="1" 은 베낌 · classList sec-bg-empty 없음 · background-image none
 *   자리 = js/frame-grid.js _copyPrevTrack(_CELL_DECO_DS 에 bgImgEmpty 있음 · 클래스는 안 베낌)
 *   C1 맨 아래 행 r0c0 Fill «Show checker»(#ss-bg-img-empty) 진짜 클릭 → 그리드 행 ＋(.fg-add[data-axis=row]) 진짜 클릭
 *      → 새 칸 r1c0 = classList sec-bg-empty 있음 · dataset.bgImgEmpty 윗칸과 같음 · 계산 background-image 윗칸과 같음 · r1c1(윗칸 체크 아님) = 셋 다 없음
 *   C2 패널 그리드 피커 길 · C3 다크 톤 열 ＋ (맨 아래 덧 둘) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 = 관리자 입구(frame-grid-add-row-inherit 와 같은 차림)
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

const cell = (page, host, r, c) => page.evaluate(({ host, r, c }) => {
  const k = [...document.getElementById(host).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === r && +x.dataset.gc === c);
  return k ? { id: k.id, cls: k.classList.contains('sec-bg-empty'), ds: k.dataset.bgImgEmpty ?? null, img: getComputedStyle(k).backgroundImage } : null;
}, { host, r, c });

test('C1 T5-05 체크 켠 맨 아래 칸 → 행 ＋ = 새 칸 sec-bg-empty · bgImgEmpty · 무늬 윗칸과 같음', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1 }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); return id;
  });
  await raf(page);
  const a = await cell(page, host, 0, 0);
  expect(a, '[전제] 새 그리드 r0c0').toBeTruthy();
  await page.evaluate((id) => { const k = document.getElementById(id); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); }, a.id);
  await raf(page);
  const btn = page.locator('#panel-right #ss-bg-img-empty');
  await btn.scrollIntoViewIfNeeded(); await btn.click(); await raf(page);
  const top = await cell(page, host, 0, 0);
  expect(top, '[전제] r0c0 Show checker 켬 = sec-bg-empty · bgImgEmpty 1 · 무늬 그려짐').toEqual({ id: a.id, cls: true, ds: '1', img: expect.stringMatching(/gradient/) });
  await waitStableRect(page, `#${host}`);
  await page.evaluate((host) => { window.deselectAll(); const h = document.getElementById(host); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h); }, host);
  const add = await waitStableRect(page, '#ss-handles-overlay .fg-add[data-axis="row"]');
  await page.mouse.click(add.cx, add.cy); await raf(page);
  const n0 = await cell(page, host, 1, 0), n1 = await cell(page, host, 1, 1);
  expect(n0 && n1, '[전제] 행 ＋ = 새 행 r1 생김').toBeTruthy();
  expect.soft({ cls: n0.cls, ds: n0.ds, img: n0.img }, '★T5-05 새 칸 r1c0 = 윗칸 체크(classList sec-bg-empty · dataset.bgImgEmpty · 계산 background-image) 같음').toEqual({ cls: top.cls, ds: top.ds, img: top.img });
  expect.soft({ cls: n1.cls, ds: n1.ds, img: n1.img }, '[지킴] r1c1(윗칸 체크 아님) = 체크 0').toEqual({ cls: false, ds: null, img: 'none' });
  expect(errs, '화면 오류 0').toEqual([]);
});

/* 덧 둘(지디 판 · 탑 261215 · 근거 REVIEW-16045a3a8-네갭.md ①②) — 같은 버그의 다른 입구 · 톤
 *   C2 패널 그리드 피커(#ss-grid-picker · prop-frame.js _resize → frameGridResize → _newRowSeed.copy) 진짜 클릭 2×2 → 새 칸 r1c0 = 윗칸 체크(cls·ds·img)
 *   C3 다크 톤 칸(r0c1 · Show checker + 톤 엔드슬롯 #ss-checker-tone-on) → 열 ＋ 진짜 클릭 → 새 칸 r0c2 = 왼칸 체크 + dataset.checkerTone 'dark' + 계산 무늬 같음 */
async function gridScene(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1 }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); return id;
  });
  await raf(page);
  return { errs, host };
}
const pickCell = (page, id) => page.evaluate((id) => { const k = document.getElementById(id); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); }, id);
const pickHost = (page, host) => page.evaluate((host) => { window.deselectAll(); const h = document.getElementById(host); h.classList.add('selected'); window._activeFrame = h; window.showFrameProperties(h); window.showFrameHandles(h); }, host);
const realClick = async (page, sel) => { const l = page.locator(sel); await l.scrollIntoViewIfNeeded(); await l.click(); await raf(page); };
const tone = (page, host, r, c) => page.evaluate(({ host, r, c }) => [...document.getElementById(host).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === r && +x.dataset.gc === c)?.dataset.checkerTone ?? null, { host, r, c });

test('C2 T5-05 ① 패널 그리드 피커로 2×2 → 새 칸 r1c0 = 윗칸 체크(sec-bg-empty · bgImgEmpty · 무늬)', async ({ page }) => {
  const { errs, host } = await gridScene(page);
  const a = await cell(page, host, 0, 0);
  await pickCell(page, a.id); await realClick(page, '#panel-right #ss-bg-img-empty');
  const top = await cell(page, host, 0, 0);
  expect(top, '[전제] r0c0 Show checker 켬').toEqual({ id: a.id, cls: true, ds: '1', img: expect.stringMatching(/gradient/) });
  await pickHost(page, host);
  await realClick(page, '#panel-right #ss-grid-picker .grid-picker-cell[data-r="2"][data-c="2"]');
  const n0 = await cell(page, host, 1, 0), n1 = await cell(page, host, 1, 1);
  expect(n0 && n1, '[전제] 피커 2×2 = 새 행 r1 생김').toBeTruthy();
  expect.soft({ cls: n0.cls, ds: n0.ds, img: n0.img }, '★T5-05 ① 피커 길 새 칸 r1c0 = 윗칸 체크(classList sec-bg-empty · dataset.bgImgEmpty · 계산 background-image) 같음').toEqual({ cls: top.cls, ds: top.ds, img: top.img });
  expect.soft({ cls: n1.cls, ds: n1.ds, img: n1.img }, '[지킴] r1c1(윗칸 체크 아님) = 체크 0').toEqual({ cls: false, ds: null, img: 'none' });
  expect(errs, '화면 오류 0').toEqual([]);
});

test('C3 T5-05 ② 다크 톤 체크 칸 → 열 ＋ = 새 칸 r0c2 체크 + checkerTone dark + 무늬 같음', async ({ page }) => {
  const { errs, host } = await gridScene(page);
  const a = await cell(page, host, 0, 1);
  await pickCell(page, a.id); await realClick(page, '#panel-right #ss-bg-img-empty');
  await realClick(page, '#panel-right #ss-checker-tone-on');
  const src = { ...(await cell(page, host, 0, 1)), tone: await tone(page, host, 0, 1) };
  expect(src, '[전제] r0c1 체크 켬 + 다크 톤').toEqual({ id: a.id, cls: true, ds: '1', img: expect.stringMatching(/gradient/), tone: 'dark' });
  await waitStableRect(page, `#${host}`);
  await pickHost(page, host);
  const add = await waitStableRect(page, '#ss-handles-overlay .fg-add[data-axis="col"]');
  await page.mouse.click(add.cx, add.cy); await raf(page);
  const n = await cell(page, host, 0, 2);
  expect(n, '[전제] 열 ＋ = 새 열 c2 생김').toBeTruthy();
  expect.soft({ cls: n.cls, ds: n.ds, tone: await tone(page, host, 0, 2), img: n.img }, '★T5-05 ② 새 칸 r0c2 = 왼칸 체크 + 톤 dark + 계산 무늬 같음').toEqual({ cls: true, ds: '1', tone: 'dark', img: src.img });
  expect(errs, '화면 오류 0').toEqual([]);
});

/* C4 덧(지디 판 · 탑 261215) — 불투명 배경 칸(has-bg-opacity · dataset.bgOpacity · --frame-bg-opacity · ::before 가 칠함) → 패널 피커 2×2 → 새 칸 r1c0 불투명 따라옴
 *   차림 = 열기 복원 길(serializeProject → applyProjectData · frame-grid-9470-range-106 X3c 와 같은 꼴)로 r0c0 에 bg #ffeecc · bgOpacity 0.5 */
const opq = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === r && +x.dataset.gc === c);
  return k ? { op: k.dataset.bgOpacity ?? null, cls: k.classList.contains('has-bg-opacity'), before: getComputedStyle(k, '::before').backgroundColor } : null; }, { host, r, c });
test('C4 T5-05 불투명 배경 칸 → 패널 피커 2×2 → 새 칸 r1c0 불투명(bgOpacity · has-bg-opacity · ::before 색) 같음', async ({ page }) => {
  const { errs, host } = await gridScene(page);
  await page.evaluate(async (host) => {
    const k = [...document.getElementById(host).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === 0 && +x.dataset.gc === 0);
    Object.assign(k.dataset, { bg: '#ffeecc', bgOpacity: '0.5' }); window.deselectAll(); window._activeFrame = null;
    const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o));
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); document.getElementById(host).scrollIntoView({ block: 'center', behavior: 'instant' });
  }, host);
  await raf(page);
  const top = await opq(page, host, 0, 0);
  expect(top, '[전제] r0c0 불투명 복원(bgOpacity 0.5 · has-bg-opacity · ::before 칠함)').toEqual({ op: '0.5', cls: true, before: expect.stringMatching(/^rgba?\(255, 238, 204/) });
  await pickHost(page, host);
  await realClick(page, '#panel-right #ss-grid-picker .grid-picker-cell[data-r="2"][data-c="2"]');
  const n0 = await opq(page, host, 1, 0), n1 = await opq(page, host, 1, 1);
  expect(n0 && n1, '[전제] 피커 2×2 = 새 행 r1 생김').toBeTruthy();
  expect.soft(n0, '★T5-05 피커 길 새 칸 r1c0 = 윗칸 불투명(dataset.bgOpacity · has-bg-opacity · ::before 색) 같음').toEqual(top);
  expect.soft({ op: n1.op, cls: n1.cls }, '[지킴] r1c1(윗칸 불투명 아님) = 불투명 0').toEqual({ op: null, cls: false });
  expect(errs, '화면 오류 0').toEqual([]);
});
