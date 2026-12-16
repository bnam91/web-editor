/* train-336-pady-scratch-offset-red-b.dom.spec.js — #336 PAGE-PADY-SCRATCH-OFFSET-01 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 train aece5f46a(1e4c91ba9 #197 든 판)
 *   원문: 옛 문서 페이지 padY(기본 32)가 캔버스에 실리며 섹션이 32 내려가 스크래치 아이템(캔버스 층 절대좌표)과 32 어긋남
 *   장면: 섹션 하나 + 스크래치 아이템(캔버스 층 #canvas-scaler 절대좌표 · 섹션 오른 끝 +40 · 위 끝 +40 = 빈 바닥 위) — padY 0 에서 둠(= padY 가 화면에 안 실리던 옛 판에서 둔 꼴)
 *   R1 저장본 pageSettings.padY = 32(옛 문서 · empty-project 기본) 로 다시 열기(applyProjectData) → 기대: 아이템이 섹션 기준 원래 자리(섹션 위 끝과 거리 그대로)
 *   R2 다시 연 뒤 아이템 진짜 끌기 = 놓은 자리 = 커서 자리(잡은 점 그대로 따라옴) · R3 빈 바닥 마키(아이템 보이는 상자 둘레) = 아이템 고름
 *   R4 열기만으로 저장 무변 = padY 32 로 연 저장본 ↔ padY 0 으로 연 저장본(padY 값만 다름) · 아이템 저장 자리(left·top) 무변
 *   대조 K1 같은 저장본 padY 0 으로 다시 열기 = 거리 그대로(열기 길 자체는 아이템을 안 옮김)
 *   고정 대기 0 · 진짜 키 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const gap = (page) => page.evaluate(() => { const it = document.querySelector('#canvas-scaler .scratch-item[data-scratch-id="sc336"]'), sec = document.querySelector('#canvas .section-block');
  if (!it || !sec) return { item: !!it, sec: !!sec };
  const sc = document.getElementById('canvas-scaler'), z = sc.getBoundingClientRect().width / sc.offsetWidth;   // 실 배율(state.zoom 과 갈림 · 1차 ×1 실측)
  return { item: true, sec: true, dy: Math.round((it.getBoundingClientRect().top - sec.getBoundingClientRect().top) / z), dx: Math.round((it.getBoundingClientRect().left - sec.getBoundingClientRect().left) / z), pady: getComputedStyle(document.getElementById('canvas')).getPropertyValue('--page-pady').trim() }; });

async function scene(page) {
  await page.setViewportSize({ width: 2400, height: 1100 });   // 섹션 오른쪽 빈 바닥(아이템 자리)이 오른 패널에 안 가리게(1차 ×1 = x 1220 이 패널 밑)
  const errs = await bootApp(page);
  await page.evaluate(async (PNG) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.state.pageSettings.padY = 0; window.applyPageSettings();
    await window.addSection(); window.deselectAll();
    const sec = c.querySelector('.section-block'), sc = document.getElementById('canvas-scaler');
    const z = sc.getBoundingClientRect().width / sc.offsetWidth, sr = sec.getBoundingClientRect(), pr = sc.getBoundingClientRect();
    await window._scratchAddAndSaveFx(PNG, Math.round((sr.right - pr.left) / z) + 40, Math.round((sr.top - pr.top) / z) + 40, 120, null, 'sc336');
  }, PNG);
  await frames2(page);
  return { errs };
}
async function reopen(page, padY) {   // 옛 문서 열기 = 저장본(pageSettings.padY 를 바꿔 둔) → applyProjectData
  await page.evaluate(async (padY) => {
    const d = JSON.parse(window.serializeProject());
    const set = (ps) => { if (ps && typeof ps === 'object') ps.padY = padY; };
    set(d.pageSettings); (d.pages || []).forEach((p) => set(p.pageSettings));
    window.deselectAll(); await window.applyProjectData(d);
  }, padY);
  await frames2(page); await frames2(page);
}

test('R1 ★옛 문서(pageSettings.padY 32) 다시 열기 = 스크래치 아이템이 섹션 기준 원래 자리', async ({ page }) => {
  const s = await scene(page);
  await reopen(page, 0);   // 기준 = padY 0 으로 연 판(만든 직후는 자리 아직 안 굳음 · 첫 판 dy 19 → 다시 열면 40)
  const g0 = await gap(page);
  expect({ item: g0.item, sec: g0.sec, dy: g0.dy, pady: g0.pady }, '[전제] padY 0 으로 연 판 · 아이템 = 섹션 위 끝 +40').toEqual({ item: true, sec: true, dy: 40, pady: '0px' });
  await reopen(page, 32);
  const g1 = await gap(page);
  console.log('#336 R1', JSON.stringify(g0), JSON.stringify(g1));
  expect({ item: g1.item, pady: g1.pady }, '[전제] 다시 연 뒤 아이템 있음 · 캔버스 --page-pady 32px').toEqual({ item: true, pady: '32px' });
  expect({ dx: g1.dx, dy: g1.dy }, `★R1 섹션 기준 원래 자리(앞 dx ${g0.dx} dy ${g0.dy} · 뒤 dx ${g1.dx} dy ${g1.dy})`).toEqual({ dx: g0.dx, dy: g0.dy });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 같은 저장본 padY 0 으로 다시 열기 = 섹션 기준 거리 그대로', async ({ page }) => {
  const s = await scene(page);
  await reopen(page, 0); const g0 = await gap(page);
  await reopen(page, 0); const g1 = await gap(page);
  console.log('#336 K1', JSON.stringify(g0), JSON.stringify(g1));
  expect({ item: g1.item, dx: g1.dx, dy: g1.dy }, 'K1 = 그대로').toEqual({ item: true, dx: g0.dx, dy: g0.dy });
  expect(s.errs).toEqual([]);
});

const itemRect = (page) => page.evaluate(() => { const r = document.querySelector('#canvas-scaler .scratch-item[data-scratch-id="sc336"]').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
const itemStore = (page) => page.evaluate(() => { const e = document.querySelector('#canvas-scaler .scratch-item[data-scratch-id="sc336"]'); return { left: e.style.left, top: e.style.top }; });

test('R2 ★옛 문서(padY 32) 연 뒤 아이템 진짜 끌기 = 놓은 자리 = 커서 자리', async ({ page }) => {
  const s = await scene(page);
  await reopen(page, 32);
  const r0 = await itemRect(page);
  const gx = r0.x + r0.w / 2, gy = r0.y + r0.h / 2, DX = 100, DY = 60;
  expect(await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('.scratch-item[data-scratch-id="sc336"]'), { x: gx, y: gy }), '[전제] 잡는 점 = 아이템(안 가림)').toBe(true);
  await page.mouse.move(gx, gy); await page.mouse.down(); await page.mouse.move(gx + DX / 2, gy + DY / 2); await page.mouse.move(gx + DX, gy + DY); await page.mouse.up(); await frames2(page);
  const r1 = await itemRect(page);
  console.log('#336 R2', JSON.stringify(r0), JSON.stringify(r1));
  expect({ dx: Math.round(r1.x - r0.x), dy: Math.round(r1.y - r0.y) }, '★R2 아이템이 커서와 같이 움직임(잡은 점 그대로)').toEqual({ dx: DX, dy: DY });
  expect(s.errs).toEqual([]);
});
test('R3 ★옛 문서(padY 32) 연 뒤 빈 바닥 마키(아이템 보이는 상자 둘레) = 아이템 고름', async ({ page }) => {
  const s = await scene(page);
  await reopen(page, 32);
  const r = await itemRect(page);
  const a = { x: r.x + r.w + 12, y: r.y - 12 }, b = { x: r.x - 12, y: r.y + r.h + 12 };
  const at = await page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); return e ? `${e.id || ''}.${String(e.className).split(' ')[0]}` : null; }, a);
  console.log('#336 R3 start', at, JSON.stringify(a));
  expect(at, '[전제] 마키 시작점 = 빈 바닥').toMatch(/^canvas(-wrap|-scaler)?\./);
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2); await page.mouse.move(b.x, b.y); await page.mouse.up(); await frames2(page);
  const sel = await page.evaluate(() => document.querySelector('#canvas-scaler .scratch-item[data-scratch-id="sc336"]').classList.contains('scratch-selected'));
  console.log('#336 R3', JSON.stringify(r), sel);
  expect(sel, '★R3 마키가 아이템을 잡음').toBe(true);
  expect(s.errs).toEqual([]);
});
test('R4 ★열기만으로 저장 무변 — padY 32 로 연 저장본 = padY 0 으로 연 저장본(padY 값만 다름) · 아이템 저장 자리 무변', async ({ page }) => {
  const s = await scene(page);
  const st0 = await itemStore(page);
  await reopen(page, 0); const s0 = await page.evaluate(() => window.serializeProject());
  await reopen(page, 32); const s32 = await page.evaluate(() => window.serializeProject()); const st1 = await itemStore(page);
  const norm = (t) => t.replace(/"padY":\s*32\b/g, '"padY":0');
  console.log('#336 R4', JSON.stringify(st0), JSON.stringify(st1), s0.length, s32.length);
  expect({ bytes: norm(s32) === s0, has32: /"padY":\s*32\b/.test(s32), store: st1 }, '★R4 저장 바이트 = padY 만 다름 · 아이템 left·top 그대로').toEqual({ bytes: true, has32: true, store: st0 });
  expect(s.errs).toEqual([]);
});
