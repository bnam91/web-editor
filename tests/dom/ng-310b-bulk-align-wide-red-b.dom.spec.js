/* ng-310b-bulk-align-wide-red-b.dom.spec.js — #310 넓혀 잼(지디 판 · 탑-b) · imac-탑-b-빨 · 앱 0 · 바탕 ng a0935b06e
 *   원문 «좌·수직중앙 일괄 안 먹음» 장면 넓힘 — 장면마다: 칸 하나씩 골라 칸 패널 자식 줄 r·b 진짜 누름(칸 글 = 오른·아래 · K1 길 = 먹음) → 호스트 고름 → «자식» 모드 → 진짜 l → 잼 → 진짜 m → 잼
 *   잼: 칸마다 칸 안 블럭 — 가로 = 글 블럭은 글자(Range) · 그 밖은 블럭 상자 ↔ 칸 안쪽 왼쪽(l = 다 붙음) · 세로 = 블럭 무리 위·아래 여백 같음(m)
 *   V1 기본(2×2 · 행 200 · 칸 글 하나) · V2 행 높이 큼(행 420) · V3 칸 안 블럭 둘(글 + 글) · V4 합친 칸(A1 cs2) · V5 그림 든 칸(A1 = 글 + 에셋) · V6 저장 → 다시 열기 뒤
 *   기대 = 다 {l:true, m:true} · 빨 나오면 그 장면이 원문 재현 · 다 초 = «좌·수직중앙 = 재현 0 장면 목록» */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
require('./_ng-admin.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const TOL = 2;
const BTN = (k) => `#panel-right [data-float-align-row="child"] [data-float-align="${k}"]`;
async function clickSel(page, sel) {
  const p = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  expect(p, `[전제] 누를 단추 보임 ${sel}`).toBeTruthy();
  await page.mouse.click(p.x, p.y); await frames2(page);
}
async function scene(page, rowH) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async (rowH) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid(); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify(window.readFrameGrid(h).rows.map(() => ({ s: rowH + 'px' }))); window.applyFrameGrid(h);
    window.deselectAll(); window._activeFrame = null;
    return id;
  }, rowH);
  await frames2(page);
  return { errs, host };
}
const cells = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).map((k) => k.id), host);
const geo = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).map((k) => {
  const cs = getComputedStyle(k), b = k.getBoundingClientRect(), s = b.width / k.offsetWidth || 1, n = (v) => parseFloat(v) || 0;
  const L = b.left + (n(cs.borderLeftWidth) + n(cs.paddingLeft)) * s, T = b.top + (n(cs.borderTopWidth) + n(cs.paddingTop)) * s, B = b.bottom - (n(cs.borderBottomWidth) + n(cs.paddingBottom)) * s;
  const kids = [...k.children].filter((c) => /-block\b/.test(c.className) && c.getClientRects().length && getComputedStyle(c).position !== 'absolute');
  if (!kids.length) return null;
  const hl = kids.map((c) => { const ce = c.classList.contains('text-block') && c.querySelector('[class^="tb-"]'); if (ce) { const rg = document.createRange(); rg.selectNodeContents(ce); return Math.round(rg.getBoundingClientRect().left - L); } return Math.round(c.getBoundingClientRect().left - L); });
  const top = Math.min(...kids.map((c) => c.getBoundingClientRect().top)), bot = Math.max(...kids.map((c) => c.getBoundingClientRect().bottom));
  return { id: k.id, n: kids.length, hl, dt: Math.round(top - T), db: Math.round(B - bot) };
}), host);
async function pickCell(page, id) {
  await page.evaluate((id) => { const k = document.getElementById(id); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); k.scrollIntoView({ block: 'center' }); }, id);
  await rpTab(page, 'design'); await frames2(page);
}
async function pickHost(page, host) {
  for (let n = 0; n < 3; n++) {
    if (await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host)) break;
    await page.evaluate((h) => { window.deselectAll(); window._activeFrame = null; document.getElementById(h).scrollIntoView({ block: 'center' }); }, host); await frames2(page);
    const p = await page.evaluate((h) => { const b = document.getElementById(h).getBoundingClientRect(); return { x: b.left + 3, y: b.top + 3 }; }, host);
    await page.mouse.click(p.x, p.y); await frames2(page);
  }
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 새 그리드 호스트 고름').toBe(true);
  await rpTab(page, 'design'); await frames2(page);
  if (!(await page.evaluate(() => !!document.querySelector('#panel-right [data-float-align-row="child"]')))) await clickSel(page, '#panel-right [data-align-target-v="child"]');
  expect(await page.evaluate(() => !!document.querySelector('#panel-right [data-float-align-row="child"]')), '[전제] 호스트 정렬 줄 = 자식 모드').toBe(true);
}
const reopen = (page) => page.evaluate(async () => { window.deselectAll(); window._activeFrame = null;
  const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); });

const V = [
  ['V1 기본(2×2 · 행 200)', 200, null],
  ['V2 행 높이 큼(행 420)', 420, null],
  ['V3 칸 안 블럭 둘(글 + 글)', 200, (h) => { [...h.children].filter((k) => window.isFrameGridCell(k)).forEach((k, i) => { const t = k.querySelector('.text-block'); const t2 = t.cloneNode(true); t2.id = t.id + 'b'; t2.classList.remove('selected'); k.appendChild(t2); window.bindBlock?.(t2); }); }],
  ['V4 합친 칸(A1 cs2)', 200, (h) => { window.frameGridMerge(h, 0, 0, 0, 1); }],
  ['V5 그림 든 칸(A1 = 글 + 에셋 small)', 200, (h) => { const k = [...h.children].find((x) => window.isFrameGridCell(x)), sec = h.closest('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const before = new Set(sec.querySelectorAll('.asset-block')); window.addAssetBlock('small'); const a = [...sec.querySelectorAll('.asset-block')].find((x) => !before.has(x));
    if (k._acceptIntoFrame) k._acceptIntoFrame(a); if (a.parentElement !== k) k.appendChild(a); window.deselectAll(); window._activeFrame = null; }],
  ['V6 저장 → 다시 열기 뒤', 200, 'reopen'],
];
for (const [name, rowH, prep] of V) {
  test(`${name} — 칸마다 r·b 먼저 → 호스트 «자식» l · m = 칸 안 블럭 따라감`, async ({ page }) => {
    const s = await scene(page, rowH);
    if (typeof prep === 'function') await page.evaluate(`(${prep.toString()})(document.getElementById('${s.host}'))`), await frames2(page);
    const ids = await cells(page, s.host);
    if (name.startsWith('V5')) expect(await page.evaluate((id) => !!document.getElementById(id).querySelector(':scope > .asset-block'), ids[0]), '[전제] A1 안 에셋').toBe(true);
    if (name.startsWith('V3')) expect((await geo(page, s.host)).every((c) => c && c.n === 2), '[전제] 칸마다 블럭 둘').toBe(true);
    for (const id of ids) { await pickCell(page, id); await clickSel(page, BTN('r')); await clickSel(page, BTN('b')); }
    if (prep === 'reopen') { await reopen(page); await frames2(page); }
    const g0 = await geo(page, s.host);
    expect(g0.every((c) => c && c.hl.every((x) => x > 10) && c.db <= TOL), `[전제] 칸 패널 r·b = 칸 블럭 오른·아래(왼 여백 > 10 · 아래 붙음) ${JSON.stringify(g0)}`).toBe(true);
    await pickHost(page, s.host);
    await clickSel(page, BTN('l')); const gl = await geo(page, s.host);
    await clickSel(page, BTN('m')); const gm = await geo(page, s.host);
    const r = { l: gl.every((c) => c.hl.every((x) => Math.abs(x) <= TOL)), m: gm.every((c) => Math.abs(c.dt - c.db) <= TOL) };
    console.log('#310b', name, JSON.stringify(r), 'L', JSON.stringify(gl.map((c) => c.hl)), 'M', JSON.stringify(gm.map((c) => [c.dt, c.db])));
    expect(r, `★${name} 호스트 «자식» l·m 일괄 = 칸 블럭 따라감(l 칸별 왼 여백 ${JSON.stringify(gl.map((c) => c.hl))} · m 칸별 위·아래 ${JSON.stringify(gm.map((c) => [c.dt, c.db]))})`).toEqual({ l: true, m: true });
    expect(s.errs).toEqual([]);
  });
}
