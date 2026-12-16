/* ng-310-bulk-align-red-b.dom.spec.js — #310 T6-15717-07 새 그리드 일괄 정렬 좌·수직중앙·우 안 먹음 · 빨 먼저 · imac-탑-b-빨 · 앱 0
 *   현빈 원문: 새 그리드(ss_6oi6c_su6sz1t) alignment 상단·수평중앙·하단은 되는데 좌측·수직중앙·우측을 누르면 일괄 정렬로 텍스트가 위치 안 됨 · 각 칸 골라 정렬하면 됨
 *   장면: 새 그리드 넣기 단추 길(addFrameGrid() · 칸마다 기본 글 «내용을 입력하세요.») · 배율 100 · 진짜 누름(page.mouse)
 *   R1 ★호스트 Position 정렬 줄 «자식»(data-align-target-v=child) 모드 — 차례로 누름: 가로 c → l → r · 세로 t → b → m
 *       잼 = 칸마다 가로 = 글 «글자»(Range rect) · 세로 = 글 블럭 상자 ↔ 칸 안쪽(패딩 뺀) 상자: l = 왼 붙음 · r = 오른 붙음 · c = 가운데 · t/b/m = 위/아래/가운데(2px 안)
 *   K1 [대조] 칸 하나 고름(칸 패널 자식 줄) — 같은 누름 = 그 칸 글이 따라감(원문 «각 칸 골라 정렬하면 됨») */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
require('./_ng-admin.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const TOL = 2;

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid(); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify(window.readFrameGrid(h).rows.map(() => ({ s: '200px' }))); window.applyFrameGrid(h);
    window.deselectAll(); window._activeFrame = null; h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  });
  await frames2(page);
  return { errs, host };
}
/* 칸마다: 글자 상자(Range) ↔ 칸 안쪽 상자 — dl·dr·dt·db = 안쪽 가장자리까지 거리 */
const geo = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).map((k) => {
  const cs = getComputedStyle(k), b = k.getBoundingClientRect(), s = b.width / k.offsetWidth || 1;
  const L = b.left + (parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft)) * s, R = b.right - (parseFloat(cs.borderRightWidth) + parseFloat(cs.paddingRight)) * s;
  const T = b.top + (parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop)) * s, B = b.bottom - (parseFloat(cs.borderBottomWidth) + parseFloat(cs.paddingBottom)) * s;
  const ce = k.querySelector('.text-block [class^="tb-"]'); if (!ce) return null;
  const rg = document.createRange(); rg.selectNodeContents(ce); const g = rg.getBoundingClientRect(), tb = ce.closest('.text-block').getBoundingClientRect();   // 가로 = 글자(Range · 글자 정렬 포함) · 세로 = 글 블럭 상자(줄 간격 여백 뺌)
  return { id: k.id, dl: Math.round(g.left - L), dr: Math.round(R - g.right), dt: Math.round(tb.top - T), db: Math.round(B - tb.bottom) };
}), host);
const judge = (k, c) => ({ l: Math.abs(c.dl) <= TOL, r: Math.abs(c.dr) <= TOL, c: Math.abs(c.dl - c.dr) <= TOL, t: Math.abs(c.dt) <= TOL, b: Math.abs(c.db) <= TOL, m: Math.abs(c.dt - c.db) <= TOL }[k]);
async function clickSel(page, sel) {
  const p = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  expect(p, `[전제] 누를 단추 보임 ${sel}`).toBeTruthy();
  await page.mouse.click(p.x, p.y); await frames2(page);
}
const BTN = (k) => `#panel-right [data-float-align-row="child"] [data-float-align="${k}"]`;
async function pickHost(page, host) {   // 굳힘(pos 청): 고름 비움 → 호스트 왼위 +3 진짜 클릭 · 셋까지 · 그래도 안 되면 앱 프레임 고름 문(showFrameProperties) — 잼 = 정렬 줄 · 고름 길 아님
  const on = () => page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host);
  for (let n = 0; n < 3 && !(await on()); n++) {
    await page.evaluate((h) => { window.deselectAll(); window._activeFrame = null; document.getElementById(h).scrollIntoView({ block: 'center', behavior: 'instant' }); }, host); await frames2(page);
    const p = await page.evaluate((host) => { const b = document.getElementById(host).getBoundingClientRect(); return { x: b.left + 3, y: b.top + 3 }; }, host);
    await frames2(page); await frames2(page); await page.mouse.click(p.x, p.y);   // 고정 대기 0(census) — 두 프레임 = 앞 누름과 겹침(dblclick) 안 읽힘 await frames2(page);
  }
  if (!(await on())) { await page.evaluate((h) => { const e = document.getElementById(h); window.deselectAll(); e.classList.add('selected'); window._activeFrame = e; window.showFrameProperties(e); }, host); await frames2(page); }
  expect(await on(), '[전제] 새 그리드 호스트 고름').toBe(true);
  await rpTab(page, 'design'); await frames2(page);
}
async function runSeq(page, host, keys, tag) {
  const out = {};
  for (const k of keys) {
    await clickSel(page, BTN(k));
    const g = await geo(page, host);
    expect(g.every(Boolean), '[전제] 칸마다 글 있음').toBe(true);
    out[k] = { ok: g.every((c) => judge(k, c)), g: g.map((c) => [c.dl, c.dr, c.dt, c.db]) };
  }
  console.log('#310', tag, JSON.stringify(out));
  return out;
}

test('R1 ★호스트 «자식» 줄 일괄 정렬 — 가로 c·l·r · 세로 t·b·m 다 칸 글에 먹음', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s.host);
  const cur = await page.evaluate(() => document.querySelector('#panel-right [data-float-align-row="child"]') ? 'child' : 'self');
  if (cur !== 'child') await clickSel(page, '#panel-right [data-align-target-v="child"]');
  expect(await page.evaluate(() => !!document.querySelector('#panel-right [data-float-align-row="child"]')), '[전제] 호스트 정렬 줄 = 자식 모드').toBe(true);
  const o = await runSeq(page, s.host, ['c', 'l', 'r', 't', 'b', 'm'], 'host');
  expect.soft({ c: o.c.ok, t: o.t.ok, b: o.b.ok }, '[원문 «됨» 쪽] 수평중앙·상단·하단').toEqual({ c: true, t: true, b: true });
  expect({ l: o.l.ok, r: o.r.ok, m: o.m.ok }, `★좌·우·수직중앙 일괄 = 칸 글 따라감(칸별 [dl,dr,dt,db] l ${JSON.stringify(o.l.g)} · r ${JSON.stringify(o.r.g)} · m ${JSON.stringify(o.m.g)})`).toEqual({ l: true, r: true, m: true });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 칸 하나 고름 — 칸 패널 자식 줄 c·l·r · t·b·m = 그 칸 글 따라감', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s.host);
  const c0 = await page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x)); const b = k.getBoundingClientRect(); return { id: k.id, x: b.left + 6, y: b.top + 6 }; }, s.host);
  await page.mouse.click(c0.x, c0.y); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected') && window._activeFrame?.id === id, c0.id), '[전제] 칸 고름').toBe(true);
  await rpTab(page, 'design'); await frames2(page);
  const out = {};
  for (const k of ['c', 'l', 'r', 't', 'b', 'm']) { await clickSel(page, BTN(k)); const g = (await geo(page, s.host)).find((x) => x.id === c0.id); out[k] = judge(k, g) ? true : [g.dl, g.dr, g.dt, g.db]; }
  console.log('#310 cell', JSON.stringify(out));
  expect(out, 'K1 칸 하나 = 여섯 다 먹음').toEqual({ c: true, l: true, r: true, t: true, b: true, m: true });
  expect(s.errs).toEqual([]);
});
