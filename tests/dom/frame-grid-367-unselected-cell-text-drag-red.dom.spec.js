/* frame-grid-367-unselected-cell-text-drag-red.dom.spec.js — #367 NEWGRID-UNSELECTED-CELL-TEXT-DRAG-GRABS-ROW-01 빨 먼저(intel-탑-b-ov · 탑-b 261217 · 바탕 ng de1b66df8 · nm = tb-ov2 복제 · 앱 0)
 *   원문 뜻: 안 고른 칸의 글을 바로 끌면 글이 아니라 겉 row(행)가 잡혀 끌림
 *   장면: 섹션 고름 → 툴바 «그리드(새)»(#fp-newgrid-btn) 진짜 클릭 = 2열 새 그리드(칸마다 기본 글) · 줌 100 · 고름 다 비움(아무것도 안 고름)
 *   ★지디 판 ⓑ(261219 · 탑) R1 기대 갈음 = 지킴(바탕 ng de1b66df8 pos ×1 · 08a7dd060 s0pos 인텔 ×1 2/2 = 지금 앱도 통째 · 앱 손 0): 안 고른 칸 글 바로 끌기 = 그리드 «통째»(잡힌 것 = 그리드 호스트) · 겉 row 단독 0 · 글 단독도 0(글은 고른 뒤 = K1)
 *   R1(옛 기대 · 갈음됨) 칸 B 글 위 점(글 사각형 안 · [전제] · 맨 위 요소 = 안 고른 그리드면 호스트 = 글에 실음) 진짜 mouse down → move 40(아래) → up
 *       = 끄는 중 잡힌 것(.dragging) = 그 글 · 놓은 뒤 행(.row)·그리드·섹션 자리 무변(그리드 아직 같은 섹션 같은 차례 · 겉 상자 ±1)
 *   K1 [대조 초] 같은 글을 먼저 고른 뒤(진짜 클릭 · 글 고름까지) 같은 끌기 = 끄는 중 잡힌 것 = 그 글(옛 그대로)
 *   고정 대기 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-367-unselected-cell-text-drag-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구(13579 ④)
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
  });
  await f2(page);
  const b = await page.locator('#fp-newgrid-btn').boundingBox();
  expect(b && b.width > 0, '[전제] 툴바 «그리드(새)» 단추 보임').toBe(true);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await f2(page);
  const s = await page.evaluate(() => {
    const h = document.querySelector('#canvas .frame-block[data-layout="grid"]'); if (!h) return null;
    const ks = [...h.children].filter((k) => k.dataset.gridCell === 'true').sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
    const kb = ks.find((k) => +k.dataset.gr === 0 && +k.dataset.gc === 1); const t = kb?.querySelector('.text-block'); if (t) t.id = 't367';
    window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected'));
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: h.id, cols: new Set(ks.map((k) => k.dataset.gc)).size, cellB: kb?.id || null, text: !!t };
  });
  await f2(page);
  expect(s && { cols: s.cols, cellB: !!s.cellB, text: s.text }, '[전제] 2열 새 그리드 · 칸 B 에 글').toEqual({ cols: 2, cellB: true, text: true });
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .selected').length), '[전제] 아무것도 안 고름').toBe(0);
  return { errs, ...s };
}
/* 자리 — 글(칸 B 안 차례 · 화면 위치) · 행(.row 있으면) · 그리드 · 섹션 */
const where = (page, s) => page.evaluate(({ host, cellB }) => {
  const h = document.getElementById(host), t = document.getElementById('t367'), sec = h?.closest('.section-block'), row = h?.closest('.row');
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  return { textIn: t ? (t.closest('[data-grid-cell]')?.id === cellB ? 'B' : t.closest('[data-grid-cell]') ? 'cell?' : 'out') : 'none', host: box(h), row: row ? { id: row.id || row.className, box: box(row), idx: [...row.parentElement.children].indexOf(row) } : null,
    hostIdx: h ? [...h.parentElement.children].indexOf(h) : -1, secId: sec?.id || null, secIdx: sec ? [...sec.parentElement.children].indexOf(sec) : -1 };
}, s);
const ptText = (page) => page.evaluate(() => { const t = document.getElementById('t367'), r = (t.querySelector('[class^="tb-"]') || t).getBoundingClientRect(); return [Math.round(r.left + Math.min(30, r.width / 2)), Math.round(r.top + r.height / 2)]; });
async function drag40(page, p) {
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let i = 1; i <= 8; i++) { await page.mouse.move(p[0], p[1] + i * 5); await f2(page); }
  const grabbed = await page.evaluate(() => { const d = [...document.querySelectorAll('.dragging')]; const t = document.getElementById('t367');
    return d.map((e) => (e === t ? 'TEXT' : e.contains(t) ? `outer:${e.classList.contains('row') ? 'row' : e.dataset.layout === 'grid' ? 'grid' : e.dataset.gridCell === 'true' ? 'cell' : e.classList.contains('section-block') ? 'section' : e.className.split(' ')[0]}` : `other:${e.id || e.className.split(' ')[0]}`)); });
  await page.mouse.up(); await f2(page); await f2(page);
  return grabbed;
}
const same = (a, b) => a.hostIdx === b.hostIdx && a.secId === b.secId && a.secIdx === b.secIdx && JSON.stringify(a.row?.idx) === JSON.stringify(b.row?.idx)
  && a.host && b.host && a.host.every((v, i) => Math.abs(v - b.host[i]) <= 1);

test('K1 [대조] 칸 B 글을 먼저 고른 뒤 끌기 40 = 끄는 중 잡힌 것 = 그 글', async ({ page }) => {
  const s = await scene(page);
  let p = await ptText(page);
  for (let n = 0; n < 3 && !(await page.evaluate(() => document.getElementById('t367').classList.contains('selected'))); n++) { await page.mouse.click(p[0], p[1]); await f2(page); await f2(page); p = await ptText(page); }
  expect(await page.evaluate(() => document.getElementById('t367').classList.contains('selected')), '[전제] 진짜 클릭으로 글 고름').toBe(true);
  const w0 = await where(page, s);
  const grabbed = await drag40(page, await ptText(page));
  const w1 = await where(page, s);
  expect({ grabbed, frame: same(w0, w1) }, `K1 잡힌 것 ${JSON.stringify(grabbed)} · 전 ${JSON.stringify(w0)} · 뒤 ${JSON.stringify(w1)}`).toEqual({ grabbed: ['TEXT'], frame: true });
  expect(s.errs).toEqual([]);
});
test('R1 [지킴] ★아무것도 안 고른 채 칸 B 글 바로 끌기 40 = 잡힌 것 = 그리드 통째(row 단독 0 · 지디 판 ⓑ) · 행·그리드·섹션 자리 무변', async ({ page }) => {
  const s = await scene(page);
  const p = await ptText(page);
  /* 점 맨 위 = 안 고른 그리드는 속이 포인터를 안 받아 호스트(ng de1b66df8 ×1 실측 · 탑-b «글 안» 전제는 이 바탕에서 안 섬) → 점 = 글 사각형 안(기하)만 전제 · 맨 위는 글에 실음 */
  const top = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), t = document.getElementById('t367'), r = t.getBoundingClientRect();
    return { inText: x > r.left && x < r.right && y > r.top && y < r.bottom, top: e && t.contains(e) ? 'TEXT' : e ? (e.id || String(e.className).split(' ')[0]) : 'none' }; }, p);
  expect({ inText: top.inText, topIsTextOrHost: top.top === 'TEXT' || top.top === s.host }, `[전제] 점 = 칸 B 글 사각형 안 · 맨 위 = 글 또는 그리드 호스트(받음 ${top.top})`).toEqual({ inText: true, topIsTextOrHost: true });
  const w0 = await where(page, s);
  const grabbed = await drag40(page, p);
  const w1 = await where(page, s);
  expect({ grabbed, frame: same(w0, w1) }, `R1 점 맨 위 ${top.top} · 잡힌 것 ${JSON.stringify(grabbed)} · 전 ${JSON.stringify(w0)} · 뒤 ${JSON.stringify(w1)}`).toEqual({ grabbed: ['outer:grid'], frame: true });
  expect(s.errs).toEqual([]);
});
