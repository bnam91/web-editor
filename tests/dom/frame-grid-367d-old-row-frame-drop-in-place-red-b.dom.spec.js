/* frame-grid-367d-old-row-frame-drop-in-place-red-b.dom.spec.js — #367 곁 새 줄(번호 대성 기다림 · 지디 · 안 막음 · 탑-b 261219) · imac-탑-b-빨 · 앱 0 · 바탕 ng 518b258e2
 *   장면 = #367 F3 차림: 옛 문서 꼴 row(draggable=true · 빈 채 bindEmptyRow 뒤 들어옴) > 프레임 > 새 그리드 2×1 · 칸 B 글 · 아래 글 · 아무것도 안 고름
 *   지금: 칸 B 글 끌기 → 프레임 제 상자 안 놓기(제자리) = 프레임이 row 밖 섹션으로 빠지고 빈 row(draggable) 남음
 *   R1 제자리 놓기 = 구조 무변(프레임 row 안 그대로 · 빈 row 0 · 이력 0)
 *   K1 [대조] 프레임 밖(아래 글 위) 놓기 = 프레임 통째 옮김(지금 초 · #367 F3-R1 꼴)
 *   R2 프레임 밖(아래 글 위) 놓기 = 통째 옮김 + 빈 옛 row 0(지디 «빈 옛 row 남기지 않음» 은 밖 놓기에도 · 탑-b 261219 · 첫 판 K1 = 빈 row_b367d[drag] 남음)
 *   점: 누를 글을 창 25% 로 실제 굴림 그릇을 잰 만큼 굴림 · 굴림 없는 자리 굳음 · [전제] 누르는/놓는 점 창 안 · 놓는 점 임자 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const fr = document.getElementById(window.addFrameBlock() || '') || [...sec.querySelectorAll('.frame-block')].pop(); window._activeFrame = fr;
    const gid = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(gid);
    if (h.parentElement !== fr) fr.appendChild(h);
    const k = [...h.children].find((x) => window.isFrameGridCell(x) && +x.dataset.gc === 1);
    k.querySelectorAll('.text-block').forEach((t) => t.remove());
    window.deselectAll(); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body', { content: '칸 B 글' });
    k.querySelector('.text-block').id = 't367d';
    const rw = document.createElement('div'); rw.className = 'row'; rw.id = 'row_b367d'; rw.dataset.layout = 'stack'; fr.parentElement.insertBefore(rw, fr); window.bindEmptyRow?.(rw); rw.appendChild(fr);
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window._enteredFrame = null;
    const b0 = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '아래 글' }); [...sec.querySelectorAll('.text-block')].find((e) => !b0.has(e)).id = 'tBelow367d';
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected'));
    window.clearHistory?.(); window.pushHistory?.();
    return { frame: fr.id, host: gid, row: rw.id, rowDrag: rw.getAttribute('draggable') };
  });
  await f2(page);
  expect({ rowDrag: s.rowDrag, ...(await shape(page, s)) }, '[전제] row(draggable) > 프레임 · 빈 row 0').toMatchObject({ rowDrag: 'true', frameInRow: true, emptyRows: [] });
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .selected').length), '[전제] 아무것도 안 고름').toBe(0);
  return { errs, ...s };
}
/* 구조 — 프레임이 그 row 안인지 · 빈 row(자식 0) · 섹션 직속 차례(unit = 프레임 든 것 · below) · 이력 길이 */
const shape = (page, s) => page.evaluate((s) => {
  const fr = document.getElementById(s.frame), b = document.getElementById('tBelow367d'), sec = fr.closest('.section-block');
  const P = b.parentElement.closest('.section-inner') || sec; const kids = [...P.children]; const u = kids.find((k) => k.contains(fr)), w = kids.find((k) => k.contains(b));
  return { frameInRow: fr.parentElement?.id === s.row, emptyRows: [...sec.querySelectorAll('.row')].filter((r) => r.children.length === 0).map((r) => `${r.id || 'row'}${r.getAttribute('draggable') === 'true' ? '[drag]' : ''}`),
    order: kids.filter((k) => k === u || k === w).map((k) => (k === u ? 'unit' : 'below')).join('>'), hist: window.getHistoryTip?.()?.len ?? null };
}, s);
const stillRect = (page, sel) => expect.poll(() => page.evaluate(async (sel) => { const q = () => JSON.stringify(document.querySelector(sel)?.getBoundingClientRect()); const a = q();
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return a === q(); }, sel), { timeout: 3000 }).toBe(true);
/* 누를 글 → 창 25% 높이(실제 굴림 그릇 · overflow auto/scroll 조상을 잰 만큼) · 누르는 점 = 글 안 · 놓는 점 = where(frame|below) */
async function points(page, s, where) {
  await page.evaluate(() => { const P = document.getElementById('t367d'); let c = P.parentElement;
    while (c && !(c.scrollHeight > c.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(c).overflowY))) c = c.parentElement;
    const dy = P.getBoundingClientRect().top - window.innerHeight * 0.25; if (c) c.scrollTop += dy; else window.scrollBy(0, dy); });
  await stillRect(page, '#t367d'); await stillRect(page, '#tBelow367d');
  const r = await page.evaluate(({ where, frame }) => { const t = document.getElementById('t367d'), q = (t.querySelector('[class^="tb-"]') || t).getBoundingClientRect(), R = t.getBoundingClientRect();
    const x = Math.round(q.left + Math.min(30, q.width / 2)), y = Math.round(q.top + q.height / 2);
    const F = document.getElementById(frame).getBoundingClientRect(), B = document.getElementById('tBelow367d').getBoundingClientRect();
    /* 제자리 = 프레임 상자 안 왼쪽 아래(누른 점에서 떨어진 곳 · 칸 A 쪽) · 밖 = 아래 글 3/4 */
    const [dx, dy] = where === 'frame' ? [Math.round(F.left + 24), Math.round(F.top + F.height * 0.7)] : [x, Math.round(B.top + B.height * 0.75)];
    const d = document.elementFromPoint(dx, dy), H = window.innerHeight;
    return { x, y, dx, dy, inText: x > R.left && x < R.right && y > R.top && y < R.bottom, pressIn: y > 0 && y < H, dropIn: dy > 0 && dy < H,
      dropOwn: where === 'frame' ? !!d?.closest(`[id="${frame}"]`) : !!d?.closest('#tBelow367d'), dropWho: d ? String(d.id || d.className).slice(0, 40) : null }; }, { where, frame: s.frame });
  expect({ inText: r.inText, pressIn: r.pressIn, dropIn: r.dropIn, dropOwn: r.dropOwn }, `[전제] 누르는 점 글 안·창 안(y ${r.y}) · 놓는 점 ${where} 안·창 안(${r.dx},${r.dy} 임자 ${r.dropWho})`)
    .toEqual({ inText: true, pressIn: true, dropIn: true, dropOwn: true });
  return r;
}
async function drag(page, r) {
  await page.mouse.move(r.x, r.y); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(r.x + ((r.dx - r.x) * i) / 12, r.y + ((r.dy - r.y) * i) / 12); await f2(page); }
  const grabbed = await page.evaluate(() => { const t = document.getElementById('t367d');
    return [...document.querySelectorAll('.dragging')].map((e) => (e === t ? 'TEXT' : e.contains(t) ? `outer:${e.classList.contains('row') ? 'row' : e.dataset.layout === 'grid' ? 'grid' : e.dataset.gridCell === 'true' ? 'cell' : e.classList.contains('frame-block') ? 'frame' : e.className.split(' ')[0]}` : `other:${e.id || e.className.split(' ')[0]}`)); });
  await page.mouse.up(); await f2(page); await f2(page);
  return grabbed;
}

test('R1 ★옛 row 안 프레임 · 안 고른 채 칸 글 끌어 프레임 제 상자 안 놓기(제자리) = 구조 무변 · 빈 row 0 · 이력 0', async ({ page }) => {
  const s = await scene(page);
  const a = await shape(page, s);
  const r = await points(page, s, 'frame');
  const grabbed = await drag(page, r);
  const b = await shape(page, s); console.log('#367d R1', JSON.stringify({ grabbed, a, b }));
  expect({ frameInRow: b.frameInRow, emptyRows: b.emptyRows, order: b.order, hist: b.hist }, `★R1 제자리 놓기 = 구조 무변(잡힌 것 ${JSON.stringify(grabbed)})`)
    .toEqual({ frameInRow: true, emptyRows: [], order: a.order, hist: a.hist });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 프레임 밖(아래 글) 놓기 = 프레임 통째 옮김', async ({ page }) => {
  const s = await scene(page);
  const a = await shape(page, s);
  const r = await points(page, s, 'below');
  const grabbed = await drag(page, r);
  const b = await shape(page, s); console.log('#367d K1', JSON.stringify({ grabbed, a, b }));
  expect({ grabbed, moved: b.order !== a.order }, `K1 차례 ${a.order} → ${b.order}`).toEqual({ grabbed: ['outer:frame'], moved: true });
  expect(s.errs).toEqual([]);
});
test('R2 ★프레임 밖(아래 글) 놓기 = 통째 옮김 + 빈 옛 row 0', async ({ page }) => {
  const s = await scene(page);
  const a = await shape(page, s);
  const r = await points(page, s, 'below');
  const grabbed = await drag(page, r);
  const b = await shape(page, s); console.log('#367d R2', JSON.stringify({ grabbed, a, b }));
  expect({ grabbed, moved: b.order !== a.order, emptyRows: b.emptyRows }, `★R2 차례 ${a.order} → ${b.order}`).toEqual({ grabbed: ['outer:frame'], moved: true, emptyRows: [] });
  expect(s.errs).toEqual([]);
});
