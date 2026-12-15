/* frame-grid-313-picker-cols-deco-f4 — #313 갈래 D · 패널 그리드 피커로 «열» 늘림 = 새 칸이 왼칸 꾸밈(체크 · 톤 · 불투명)을 따라오나 · 빨 먼저(f4 · 지디 판 · 탑 261215 · 앱 0)
 *   자리 = js/frame-grid.js frameGridResize: 새 «행»은 _newRowSeed.copy 가 윗칸 꾸밈을 베끼지만 새 «열»은 ensureFrameGridCells 의 맨 칸(세로 정렬만 이음).
 *   차림 = 2×1 새 그리드 · 오른칸 r0c1 에 꾸밈 → 패널 피커(#ss-grid-picker) 1×3 진짜 클릭 → 새 칸 r0c2 를 왼칸 r0c1 과 견줌.
 *   P1 체크(Show checker · sec-bg-empty · dataset.bgImgEmpty · 계산 background-image)   ← 지금 빨
 *   P2 다크 톤(dataset.checkerTone dark · 계산 무늬)                                      ← 지금 빨
 *   P3 불투명(dataset.bgOpacity · has-bg-opacity · ::before 색 · 열기 복원 길로 차림)       ← 지금 빨
 *   P4 [빨 · 지디 판 덧] 피커로 행·열 같이(2×3) = 모서리 칸 r1c2(새 행 ∩ 새 열) 꾸밈 = 같은 행 옛 끝 열 칸 r1c1(왼칸)과 같음 · [전제] r1c1 = 윗칸 r0c1 꾸밈 따라옴(행 길)
 *   PC [대조] 같은 체크+다크 톤 칸 → 손잡이 «열 ＋»(.fg-add[data-axis=col]) = 새 칸 따라옴     ← 지금 초(_copyPrevTrack)
 * 안 잰 것: 열 줄이기 · 합친 칸 · 피커로 행·열 같이 늘림의 모서리 칸 · ⌘Z · 실앱.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 = 관리자 입구
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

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
const cellEl = (host, r, c) => `[...document.getElementById('${host}').children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === ${r} && +x.dataset.gc === ${c})`;
const deco = (page, host, r, c) => page.evaluate(({ host, r, c }) => {
  const k = [...document.getElementById(host).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === r && +x.dataset.gc === c);
  return k ? { id: k.id, cls: k.classList.contains('sec-bg-empty'), ds: k.dataset.bgImgEmpty ?? null, tone: k.dataset.checkerTone ?? null, img: getComputedStyle(k).backgroundImage,
    op: k.dataset.bgOpacity ?? null, opCls: k.classList.contains('has-bg-opacity'), before: getComputedStyle(k, '::before').backgroundColor } : null;
}, { host, r, c });
const pickCell = (page, id) => page.evaluate((id) => { const k = document.getElementById(id); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); }, id);
const pickHost = (page, host) => page.evaluate((host) => { window.deselectAll(); const h = document.getElementById(host); h.classList.add('selected'); window._activeFrame = h; window.showFrameProperties(h); window.showFrameHandles(h); }, host);
const realClick = async (page, sel) => { const l = page.locator(sel); await l.scrollIntoViewIfNeeded(); await l.click(); await raf(page); };
const picker1x3 = (page) => realClick(page, '#panel-right #ss-grid-picker .grid-picker-cell[data-r="1"][data-c="3"]');

async function checkerDark(page, host) {
  const a = await deco(page, host, 0, 1);
  await pickCell(page, a.id); await realClick(page, '#panel-right #ss-bg-img-empty'); await realClick(page, '#panel-right #ss-checker-tone-on');
  const src = await deco(page, host, 0, 1);
  expect({ cls: src.cls, ds: src.ds, tone: src.tone, img: src.img }, '[전제] r0c1 체크 켬 + 다크 톤').toEqual({ cls: true, ds: '1', tone: 'dark', img: expect.stringMatching(/gradient/) });
  return src;
}

test('P1 #313 오른칸 체크 → 피커로 열 1×3 = 새 칸 r0c2 체크(sec-bg-empty · bgImgEmpty · 무늬) 왼칸과 같음', async ({ page }) => {
  const { errs, host } = await gridScene(page);
  const src = await checkerDark(page, host);
  await pickHost(page, host); await picker1x3(page);
  const n = await deco(page, host, 0, 2);
  expect(n, '[전제] 피커 1×3 = 새 열 c2 생김').toBeTruthy();
  expect({ cls: n.cls, ds: n.ds, img: n.img }, '#313 피커로 늘린 새 열 칸 r0c2 = 왼칸 체크(classList sec-bg-empty · dataset.bgImgEmpty · 계산 background-image) 안 따라옴').toEqual({ cls: src.cls, ds: src.ds, img: src.img });
  expect(errs, '화면 오류 0').toEqual([]);
});

test('P2 #313 오른칸 다크 톤 체크 → 피커로 열 1×3 = 새 칸 r0c2 checkerTone dark 왼칸과 같음', async ({ page }) => {
  const { errs, host } = await gridScene(page);
  const src = await checkerDark(page, host);
  await pickHost(page, host); await picker1x3(page);
  const n = await deco(page, host, 0, 2);
  expect(n, '[전제] 피커 1×3 = 새 열 c2 생김').toBeTruthy();
  expect(n.tone, '#313 피커로 늘린 새 열 칸 r0c2 = 왼칸 톤(dataset.checkerTone dark) 안 따라옴').toBe(src.tone);
  expect(errs, '화면 오류 0').toEqual([]);
});

test('P3 #313 오른칸 불투명 배경 → 피커로 열 1×3 = 새 칸 r0c2 불투명(bgOpacity · has-bg-opacity · ::before 색) 왼칸과 같음', async ({ page }) => {
  const { errs, host } = await gridScene(page);
  await page.evaluate(async (expr) => {
    const k = (0, eval)(expr); Object.assign(k.dataset, { bg: '#ffeecc', bgOpacity: '0.5' }); window.deselectAll(); window._activeFrame = null;
    const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o));
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
  }, cellEl(host, 0, 1));
  await page.evaluate((host) => document.getElementById(host).scrollIntoView({ block: 'center', behavior: 'instant' }), host);
  await raf(page);
  const src = await deco(page, host, 0, 1);
  expect({ op: src.op, opCls: src.opCls, before: src.before }, '[전제] r0c1 불투명 복원(bgOpacity 0.5 · has-bg-opacity · ::before 칠함)').toEqual({ op: '0.5', opCls: true, before: expect.stringMatching(/^rgba?\(255, 238, 204/) });
  await pickHost(page, host); await picker1x3(page);
  const n = await deco(page, host, 0, 2);
  expect(n, '[전제] 피커 1×3 = 새 열 c2 생김').toBeTruthy();
  expect({ op: n.op, opCls: n.opCls, before: n.before }, '#313 피커로 늘린 새 열 칸 r0c2 = 왼칸 불투명(dataset.bgOpacity · has-bg-opacity · ::before 색) 안 따라옴').toEqual({ op: src.op, opCls: src.opCls, before: src.before });
  expect(errs, '화면 오류 0').toEqual([]);
});

test('PC [대조] 같은 체크+다크 톤 칸 → 손잡이 열 ＋ = 새 칸 r0c2 체크·톤 따라옴', async ({ page }) => {
  const { errs, host } = await gridScene(page);
  const src = await checkerDark(page, host);
  await waitStableRect(page, `#${host}`);
  await pickHost(page, host);
  const add = await waitStableRect(page, '#ss-handles-overlay .fg-add[data-axis="col"]');
  await page.mouse.click(add.cx, add.cy); await raf(page);
  const n = await deco(page, host, 0, 2);
  expect(n, '[전제] 열 ＋ = 새 열 c2 생김').toBeTruthy();
  expect({ cls: n.cls, ds: n.ds, tone: n.tone, img: n.img }, '[대조] 열 ＋ 새 칸 = 왼칸 체크·톤 같음').toEqual({ cls: src.cls, ds: src.ds, tone: src.tone, img: src.img });
  expect(errs, '화면 오류 0').toEqual([]);
});

test('P4 #313 피커로 행·열 같이 2×3 = 모서리 칸 r1c2 꾸밈 = 같은 행 왼칸 r1c1', async ({ page }) => {
  const { errs, host } = await gridScene(page);
  const src = await checkerDark(page, host);
  await pickHost(page, host);
  await realClick(page, '#panel-right #ss-grid-picker .grid-picker-cell[data-r="2"][data-c="3"]');
  const left = await deco(page, host, 1, 1), corner = await deco(page, host, 1, 2);
  expect(left && corner, '[전제] 피커 2×3 = r1c1 · r1c2 생김').toBeTruthy();
  expect({ cls: left.cls, ds: left.ds, tone: left.tone }, '[전제] r1c1(새 행 · 옛 열) = 윗칸 r0c1 꾸밈 따라옴(행 길)').toEqual({ cls: src.cls, ds: src.ds, tone: src.tone });
  expect({ cls: corner.cls, ds: corner.ds, tone: corner.tone, img: corner.img }, '#313 모서리 칸 r1c2(새 행 ∩ 새 열) 꾸밈 = 같은 행 왼칸 r1c1 과 다름').toEqual({ cls: left.cls, ds: left.ds, tone: left.tone, img: left.img });
  expect(errs, '화면 오류 0').toEqual([]);
});
