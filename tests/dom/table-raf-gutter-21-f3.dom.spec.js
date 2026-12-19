/* table-raf-gutter-21-f3 — 갈래 F #21 TABLE-REVIEW1-RAF-GUTTER-01(탑 261217 · 빨 손 f3 · 고칠 손 = 다른 손 · 앱 0 · 바탕 train aece5f46a)
 *   «표 손잡이 rAF 가 매 프레임 재기(바뀐 것 없어도) · 8px 거터가 옆 칸·블록 클릭을 먹음» (js/table-handles.js loop → placeOv 매 프레임 · GUT 8 = 경계 ±4)
 *   R1 [빨] 표 고름(손잡이 뜸) 뒤 아무것도 안 바뀐 rAF 20 프레임 동안 표(table·tr·td·th) getBoundingClientRect 부름 = 0
 *   ★지디 ⓑ(261217): 거터 8 유지 · 거터 안 «그냥 클릭» = 칸으로 통과 · «끌기 문턱» 넘을 때만 손잡이 — 아래 G 넷이 그 뜻(옛 G1 «경계 +3px = 거터 아님» 갈음)
 *   G1 [빨] 줌 100% · 1·2열 경계 +3px(거터 8 과녁 안 · 기하로 잼) 맨 클릭 = 2열 칸 고름(cell-selected) · 1열 아님
 *   G2 [지킴] 줌 100% · 같은 점에서 끌기(문턱 넘음 +40px) = 1열 폭 늘어남(거터 손잡이 산 것)
 *   G3 [빨] · G4 [지킴] = 줌 50% 에서 같은 둘
 *   G5 [빨] (지디 ◑ · 실앱 intel-미카사3 · hub-in/mikasa3/21-24) 거터 한 번 탭(맨 클릭) 뒤 곧바로 같은 거터 끌기 +40 = 1열 폭 늘어남(탭이 손잡이를 죽이지 않음)
 *   RC [대조] 같은 자로 칸 하나를 손으로 재면 1 로 셈(자 산 것) · GC [대조] 경계 바로 위 점 = 거터(거터 자리 지킴) — 지금 초
 *   고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, zoom) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] }); const t = [...c.querySelectorAll('.table-block')].pop(); t.id = 'tR'; window.deselectAll(); });
  if (zoom) { await page.evaluate((z) => window.applyZoom?.(z), zoom); await waitZoomSettled(page, zoom); }
  await page.evaluate(() => document.getElementById('tR').scrollIntoView({ block: 'center' }));
  await f2(page);
  const td = await page.evaluate(() => { const r = document.querySelector('#tR tbody td').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(td[0], td[1]); await f2(page);
  await page.waitForFunction(() => document.querySelectorAll('#ss-handles-overlay .tbl-gutter').length > 0);
  await f2(page); await f2(page);
  /* 자 — 표 안 요소(table·tr·td·th)에 대한 getBoundingClientRect 부름 수(다른 블럭·오버레이 재기는 안 셈) */
  await page.evaluate(() => { const T = document.querySelector('#tR table'); const o = Element.prototype.getBoundingClientRect; window.__t21n = 0;
    Element.prototype.getBoundingClientRect = function () { if (window.__t21on && T.contains(this)) window.__t21n++; return o.call(this); }; });
  return errs;
}
const frames = (page, n) => page.evaluate((n) => new Promise((r) => { let i = 0; const s = () => (++i >= n ? r() : requestAnimationFrame(s)); requestAnimationFrame(s); }), n);
async function count(page, n, extra) {
  await page.evaluate(() => { window.__t21n = 0; window.__t21on = true; });
  if (extra) await page.evaluate(extra);
  await frames(page, n);
  return page.evaluate(() => { window.__t21on = false; return window.__t21n; });
}
test('R1 [빨] #21 고른 표 · 바뀐 것 없는 20 프레임 = 표 재기 0', async ({ page }) => {
  const errs = await scene(page);
  const n = await count(page, 20);
  expect(n, `#21 R1 바뀐 것 없는 20 프레임 동안 표 getBoundingClientRect ${n}번`).toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('RC [대조] 같은 자 = 손으로 한 번 재면 1', async ({ page }) => {
  const errs = await scene(page);
  const base = await count(page, 2);
  const n = await count(page, 2, () => { document.querySelector('#tR tbody td').getBoundingClientRect(); });
  expect(n - base >= 1, `[대조] 손 재기 셈(${base} → ${n})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
const pt = (page, off) => page.evaluate((off) => { const a = document.querySelector('#tR tbody tr:first-child > td:nth-child(1)').getBoundingClientRect(), b = document.querySelector('#tR tbody tr:first-child > td:nth-child(2)'), br = b.getBoundingClientRect();
  const x = a.right + off, y = br.top + br.height / 2, e = document.elementFromPoint(x, y);
  return { gutter: !!e?.closest('.tbl-gutter'), cell: e?.closest('td,th') === b, tag: e ? (e.className || e.tagName).toString().slice(0, 40) : null }; }, off);
/* 경계 +3px 점(거터 8 = 경계 ±4 과녁 안 — elementFromPoint 아닌 기하로: 고침이 거터를 통과시키는 꼴이어도 같은 점) */
const gutPt = (page) => page.evaluate(() => { const a = document.querySelector('#tR tbody tr:first-child > td:nth-child(1)').getBoundingClientRect(), br = document.querySelector('#tR tbody tr:first-child > td:nth-child(2)').getBoundingClientRect();
  return { x: a.right + 3, y: br.top + br.height / 2, inZone: Math.abs(3) < 8 / 2 + 0.01 }; });
const picked = (page) => page.evaluate(() => [...document.querySelectorAll('#tR tbody tr:first-child > td')].map((c) => c.classList.contains('cell-selected')));
const col1W = (page) => page.evaluate(() => { const c = document.querySelector('#tR tbody tr:first-child > td:nth-child(1)'), r = c.getBoundingClientRect(); return r.width / (r.width / (c.offsetWidth || r.width)); });
for (const [zoom, tag] of [[null, '100%'], [50, '50%']]) {
  const [ci, di] = zoom ? ['G3', 'G4'] : ['G1', 'G2'];
  test(`${ci} [빨] #21 줌 ${tag} 거터 안(경계 +3px) 맨 클릭 = 2열 칸 고름`, async ({ page }) => {
    const errs = await scene(page, zoom);
    const p = await gutPt(page);
    expect(p.inZone, '[전제] 누를 점 = 거터 8 과녁 안').toBe(true);
    await page.mouse.click(p.x, p.y); await f2(page);
    expect(await picked(page), `#21 ${ci} 줌 ${tag} 거터 안 클릭 → 첫 줄 칸 고름`).toEqual([false, true, false]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`${di} [지킴] #21 줌 ${tag} 거터 안 끌기(+40px) = 1열 폭 늘어남`, async ({ page }) => {
    const errs = await scene(page, zoom);
    const p = await gutPt(page), w0 = await col1W(page);
    await page.mouse.move(p.x, p.y); await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(p.x + (40 * i) / 8, p.y);
    await page.mouse.up(); await f2(page);
    const w1 = await col1W(page);
    expect(w1 - w0 > 10, `#21 ${di} 줌 ${tag} 1열 폭(모델 px) ${Math.round(w0)} → ${Math.round(w1)}`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('G5 [빨] #21 거터 한 번 탭 뒤 곧바로 같은 거터 끌기 +40 = 1열 폭 늘어남', async ({ page }) => {
  const errs = await scene(page, null);
  const p = await gutPt(page);
  await page.mouse.click(p.x, p.y); await f2(page);   // 탭 = 칸으로 통과(G1)
  expect(await picked(page), '[전제] 탭 = 2열 칸 고름(G1 길)').toEqual([false, true, false]);
  const w0 = await col1W(page);
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(p.x + (40 * i) / 8, p.y);
  await page.mouse.up(); await f2(page);
  const w1 = await col1W(page);
  expect(w1 - w0 > 10, `#21 G5 탭 뒤 끌기 1열 폭(모델 px) ${Math.round(w0)} → ${Math.round(w1)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('GC [대조] 경계 바로 위 점 = 거터', async ({ page }) => {
  const errs = await scene(page);
  const r = await pt(page, 0);
  expect(r.gutter, `[대조] 경계 점 = ${r.tag}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
