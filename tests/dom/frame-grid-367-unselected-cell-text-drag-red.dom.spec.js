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

/* ── F3(f7 b367x 탐침 · mikasa/QA-b367x/README.md · 탑-b 261219 · 바탕 ng 3acad43ec) ──
 *   장면: 옛 문서 꼴 row(draggable=true · 빈 채 bindEmptyRow 뒤 들어옴) > 프레임 > 새 그리드 2×1 · 칸 B 글 · 아무것도 안 고름
 *   지금(f7): 칸 B 글 진짜 down → move 120 → up = .dragging = 겉 row · 움직임 0 · 놓은 뒤 row 에 .dragging 남음(dragend 0)
 *   F3-R1 잡힌 것 = 프레임 통째(9470 ① 맨 바깥 블럭 단위 · #397 과 같음 · 옛 row 는 단위 아님 · 탑-b 갈음 261219) · row 0 · 놓은 뒤 프레임 자리 바뀜(아래 글 밑까지 끌기)
 *   F3-R2 놓은 뒤 .dragging 남은 것 0
 *   대조 = 위 R1(row 없는 새 그리드 섹션 직속 = 잡힌 것 통째) · F3-K1(row 없는 프레임 안 그리드) 걷음 = 잡힌 것 0 은 #367 몫 아님(탑-b 판)
 *   점 = 글 사각형 안(기하 [전제]) · 맨 위 요소는 기록만(f7: 겉 프레임) · 고정 대기 0 */
async function sceneF(page, { row, below = false }) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async (o) => {
    window.applyZoom?.(100); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const fr = document.getElementById(window.addFrameBlock() || '') || [...sec.querySelectorAll('.frame-block')].pop(); window._activeFrame = fr;
    const gid = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(gid);
    if (h.parentElement !== fr) fr.appendChild(h);
    const k = [...h.children].find((x) => window.isFrameGridCell(x) && +x.dataset.gc === 1);
    k.querySelectorAll('.text-block').forEach((t) => t.remove());
    window.deselectAll(); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body', { content: '칸 B 글' });
    const t = k.querySelector('.text-block'); t.id = 't367';
    let rw = null;
    if (o.row) { rw = document.createElement('div'); rw.className = 'row'; rw.id = 'row_b367f3'; rw.dataset.layout = 'stack'; fr.parentElement.insertBefore(rw, fr); window.bindEmptyRow?.(rw); rw.appendChild(fr); }
    if (o.below) { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window._enteredFrame = null; const b0 = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '아래 글' }); [...sec.querySelectorAll('.text-block')].find((e) => !b0.has(e)).id = 'tBelow367'; }
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected'));
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: gid, frame: fr.id, cellB: k.id, row: rw?.id || null, rowDrag: rw?.getAttribute('draggable') || null, inFrame: h.parentElement === fr };
  }, { row, below });
  await f2(page);
  expect({ inFrame: s.inFrame, rowDrag: row ? s.rowDrag : null }, '[전제] 그리드 = 프레임 안 · row 면 draggable=true').toEqual({ inFrame: true, rowDrag: row ? 'true' : null });
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .selected').length), '[전제] 아무것도 안 고름').toBe(0);
  return { errs, ...s };
}
async function drag120(page, p, dy = 120) {
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(p[0], p[1] + (dy * i) / 12); await f2(page); }
  const grabbed = await page.evaluate(() => { const t = document.getElementById('t367');
    return [...document.querySelectorAll('.dragging')].map((e) => (e === t ? 'TEXT' : e.contains(t) ? `outer:${e.classList.contains('row') ? 'row' : e.dataset.layout === 'grid' ? 'grid' : e.dataset.gridCell === 'true' ? 'cell' : e.classList.contains('frame-block') ? 'frame' : e.classList.contains('section-block') ? 'section' : e.className.split(' ')[0]}` : `other:${e.id || e.className.split(' ')[0]}`)); });
  await page.mouse.up(); await f2(page); await f2(page);
  const left = await page.evaluate(() => [...document.querySelectorAll('#canvas .dragging, #canvas .is-dragging')].map((e) => e.id || e.className.split(' ')[0]));
  return { grabbed, left };
}
const { waitStableRect } = require('./_root-harness.js');
/* 굴림 없는 자리 굳음 — rect 두 프레임 같을 때까지(waitStableRect 는 가운데로 굴려 앞서 맞춘 화면을 되돌림) */
const stillRect = (page, sel) => expect.poll(() => page.evaluate(async (sel) => { const q = () => JSON.stringify(document.querySelector(sel)?.getBoundingClientRect()); const a = q();
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return a === q(); }, sel), { timeout: 3000 }).toBe(true);
async function pointF(page, s, { noScroll = false } = {}) {
  if (noScroll) await stillRect(page, '#t367'); else await waitStableRect(page, '#t367');   // 점 잴 때 글 자리 굳음(F3-R2 첫 판 = 점이 글 밖 · 자리 덜 섬)
  const p = await ptText(page);
  const top = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), t = document.getElementById('t367'), r = t.getBoundingClientRect();
    return { inText: x > r.left && x < r.right && y > r.top && y < r.bottom, top: e && t.contains(e) ? 'TEXT' : e ? (e.id || String(e.className).split(' ')[0]) : 'none' }; }, p);
  expect(top.inText, `[전제] 점 = 칸 B 글 사각형 안(맨 위 ${top.top})`).toBe(true);
  return { p, top: top.top };
}
test.describe('F3 row(draggable) > 프레임 > 그리드', () => {
  test('F3-R1 ★안 고른 채 칸 B 글 끌기(아래 글 밑까지) = 잡힌 것 = 프레임 통째 · row 0 · 놓은 뒤 프레임 자리 바뀜', async ({ page }) => {
    const s = await sceneF(page, { row: true, below: true });
    /* 섹션 직속 차례 — 프레임 든 것(unit) · 아래 글(below) */
    const order = () => page.evaluate((f) => { const fr = document.getElementById(f), b = document.getElementById('tBelow367'), P = b.parentElement.closest('.section-inner') || b.closest('.section-block');
      const kids = [...P.children]; const u = kids.find((k) => k.contains(fr)), w = kids.find((k) => k.contains(b)); return kids.filter((k) => k === u || k === w).map((k) => (k === u ? 'unit' : 'below')).join('>'); }, s.frame);
    const o0 = await order();
    expect(o0, '[전제] 처음 차례 = (row>)프레임 > 아래 글').toBe('unit>below');
    /* 놓는 점 = 놓을 자리 블럭(아래 글) rect 아래쪽 · 창 안 [전제](옛 ty = bottom+12 가 창 밖 1256 > 1100 → drop 0 헛빨 · s0pos 0a07ffb9a 판) — 아래 글을 창 안으로 굴린 뒤 누르기 직전 두 점 다시 셈 */
    /* 누를 글을 창 25% 높이로 — 실제 굴림 그릇(overflow auto/scroll 조상)을 잰 만큼 굴림(scrollIntoView end 는 창보다 큰 그릇 밑에 맞춰 창 밖 · 앞 판 y 1153~1508) */
    await page.evaluate((([press, drop]) => { const P = document.querySelector(press), D = document.querySelector(drop); let c = D.parentElement;
  while (c && !(c.scrollHeight > c.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(c).overflowY))) c = c.parentElement;
  const dy = P.getBoundingClientRect().top - window.innerHeight * 0.25; if (c) c.scrollTop += dy; else window.scrollBy(0, dy); return c ? c.id || c.className.split(' ')[0] : 'window'; }), ['#t367', '#tBelow367']); await stillRect(page, '#tBelow367');
    const { p, top } = await pointF(page, s, { noScroll: true });
    expect(p[1] > 0 && p[1] < (await page.evaluate(() => window.innerHeight)), `[전제] 누르는 점 창 안(y ${p[1]})`).toBe(true);
    const d = await page.evaluate((x) => { const r = document.getElementById('tBelow367').getBoundingClientRect(); const y = Math.round(r.top + r.height * 0.75), e = document.elementFromPoint(x, y);
      return { y, inView: y > 0 && y < window.innerHeight, own: !!e?.closest('#tBelow367'), who: e ? String(e.id || e.className).slice(0, 40) : null }; }, p[0]);
    expect({ inView: d.inView, own: d.own }, `[전제] 놓는 점 = 아래 글 안 · 창 안(y ${d.y} · 임자 ${d.who})`).toEqual({ inView: true, own: true });
    const ty = d.y;
    const r = await drag120(page, p, ty - p[1]);
    const o1 = await order(); console.log('#367 F3-R1', JSON.stringify({ top, ...r, o0, o1 }));
    expect({ grabbed: r.grabbed, rowDragging: r.grabbed.includes('outer:row'), moved: o1 !== o0 }, `★F3-R1 점 맨 위 ${top} · 차례 ${o0} → ${o1}`).toEqual({ grabbed: ['outer:frame'], rowDragging: false, moved: true });
    expect(s.errs).toEqual([]);
  });
  test('F3-R2 ★놓은 뒤 .dragging 남은 것 0', async ({ page }) => {
    const s = await sceneF(page, { row: true });
    const { p } = await pointF(page, s);
    const r = await drag120(page, p); console.log('#367 F3-R2', JSON.stringify(r));
    expect(r.left, '★F3-R2 놓은 뒤 .dragging 남음 0').toEqual([]);
    expect(s.errs).toEqual([]);
  });
});
/* F3-K1(row 없는 프레임 안 그리드) 걷음 — 3acad43ec ×1 = 잡힌 것 0(f7 F1 꼴) = #367 몫 아님 · 지디 새 줄 판(탑-b 261219) · F3 대조 = 위 R1(row 없는 새 그리드 섹션 직속 = 통째) */
