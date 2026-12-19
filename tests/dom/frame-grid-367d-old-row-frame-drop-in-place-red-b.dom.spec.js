/* frame-grid-367d-old-row-frame-drop-in-place-red-b.dom.spec.js — #399 NEWGRID-INPLACE-DROP-CHANGES-STRUCTURE-01(#367 곁 · 현빈 0.9.15 · 갈래 B · 지디 · 안 막음 · 탑-b 261219) · imac-탑-b-빨 · 앱 0 · 바탕 ng 518b258e2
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

/* K2 [지킴 · f8 Q1 · 탑-b 261219] 섹션 직속 프레임(row 없음) 안 글 → 프레임 바로 아래(섹션 놓기 길 · 표시선 = 프레임 다음 형제 앞) = 글이 프레임 밖 섹션 직속으로 나감 · 이력 +1
 *   제자리 판정(#367d)은 옛 .row 단위만 — row 아닌 프레임 앞·뒤 놓기는 옛 길대로 옮김(cd4f53643) · 글은 진짜 클릭으로 먼저 고름(사람 길) */
async function sceneK2(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    /* 흐름(stack) 프레임 — 자유배치(기본) 프레임 안 글 끌기 = 그 안 자리 옮김뿐 · 섹션 놓기 길은 흐름 프레임 */
    const fr = document.getElementById(window.addFrameBlock({ fullWidth: true }) || '') || [...sec.querySelectorAll('.frame-block')].pop();
    fr.querySelectorAll('.text-block').forEach((t) => t.remove());
    const t0 = new Set(sec.querySelectorAll('.text-block'));
    window.deselectAll(); window.selectSection(sec); window._activeFrame = fr; window._enteredFrame = fr; window.addTextBlock('body', { content: '프레임 안 글' });
    const t = [...sec.querySelectorAll('.text-block')].find((e) => !t0.has(e)); if (t) t.id = 'tK2';
    /* 오브젝트로 고른 프레임 = 다음 형제로 들어감(addTextBlock) → 글 단위째(섹션 직속 조상 · text-frame 껍데기 포함) 프레임 안으로 */
    if (t && !fr.contains(t)) { let u = t; while (u.parentElement && u.parentElement !== fr.parentElement) u = u.parentElement; fr.appendChild(u); }
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window._enteredFrame = null;
    const b0 = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '아래 글' }); [...sec.querySelectorAll('.text-block')].find((e) => !b0.has(e)).id = 'tBelowK2';
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected'));
    window.clearHistory?.(); window.pushHistory?.();
    return { frame: fr.id, stack: !fr.dataset.freeLayout, textIn: !!t && fr.contains(t), rowAround: !!fr.closest('.row'), shell: [...sec.querySelectorAll('[data-text-frame]')].filter((x) => !x.querySelector('.text-block')).length };
  });
  await f2(page);
  expect({ stack: s.stack, textIn: s.textIn, rowAround: s.rowAround, shell: s.shell }, '[전제] 섹션 직속 흐름 프레임(row 없음) 안 글 · 빈 글 껍데기 0').toEqual({ stack: true, textIn: true, rowAround: false, shell: 0 });
  return { errs, ...s };
}
const shapeK2 = (page, frame) => page.evaluate((frame) => {
  const fr = document.getElementById(frame), t = document.getElementById('tK2'), sec = fr.closest('.section-block');
  const P = fr.parentElement; let u = t; while (u && u.parentElement !== P) u = u.parentElement;
  return { inFrame: fr.contains(t), unitIsFrame: u === fr, afterFrame: !!u && u !== fr && [...P.children].indexOf(u) > [...P.children].indexOf(fr), hist: window.getHistoryTip?.()?.len ?? null, inSec: sec.contains(t) };
}, frame);

test('K2 [지킴 · f8 Q1] 섹션 직속 프레임(row 없음) 안 글 → 프레임 바로 아래 놓기 = 글이 프레임 밖 섹션 직속으로 · 이력 +1', async ({ page }) => {
  const s = await sceneK2(page);
  const a = await shapeK2(page, s.frame);
  await page.evaluate(() => document.getElementById('tK2').scrollIntoView({ block: 'center' }));
  await stillRect(page, '#tK2');
  /* 글 고름 = 진짜 홑 클릭(프레임 → 글 · 점 임자 = 그 글 안) · ≤3 */
  let sel = null;
  for (let i = 0; i < 3 && !sel?.only; i++) {
    /* 안 고른 프레임 안 = 프레임이 클릭을 받음(첫 클릭 = 프레임 · 둘째 = 글 · 실앱 꼴) → 임자 = 그 글 또는 그 프레임 */
    const p = await page.evaluate((frame) => { const t = document.getElementById('tK2'), q = (t.querySelector('[class^="tb-"]') || t).getBoundingClientRect();
      const x = Math.round(q.left + Math.min(30, q.width / 2)), y = Math.round(q.top + q.height / 2), e = document.elementFromPoint(x, y);
      return { x, y, own: !!(e?.closest('#tK2') || e?.closest(`[id="${frame}"]`)), at: e ? String(e.id || e.className).slice(0, 40) : null }; }, s.frame);
    expect(p.own, `[전제] 고르는 점 임자 = 그 글 또는 그 프레임(${p.x},${p.y} · ${p.at})`).toBe(true);
    await page.mouse.click(p.x, p.y, { clickCount: 1 }); await f2(page);
    sel = await page.evaluate(() => { const t = document.getElementById('tK2'), S = [...document.querySelectorAll('#canvas .selected')];
      return { only: S.includes(t) && S.every((e) => e === t || e.contains(t)),   /* 글 고름 = 글 + 그 조상(섹션·프레임) 표식은 앱 꼴 · 다른 블럭 0 */ who: S.map((e) => e.id || e.className.split(' ')[0]), editing: t.querySelector('[contenteditable="true"]') != null }; });
    console.log('#367d K2 pick', i, JSON.stringify(sel));
  }
  expect({ only: sel.only, editing: sel.editing }, `[전제] 그 글 고름(조상 밖 다른 고름 0) · 편집 아님(${JSON.stringify(sel.who)})`).toEqual({ only: true, editing: false });
  const r = await page.evaluate((frame) => { const t = document.getElementById('tK2'), q = (t.querySelector('[class^="tb-"]') || t).getBoundingClientRect();
    const F = document.getElementById(frame).getBoundingClientRect(), B = document.getElementById('tBelowK2').getBoundingClientRect();
    const x = Math.round(q.left + Math.min(30, q.width / 2)), y = Math.round(q.top + q.height / 2);
    /* 놓는 점 = 프레임 rect 밖 · 아래 글 위쪽 1/4(표시선 = 아래 글 앞 = 프레임 다음 형제 앞) */
    const dx = Math.round(B.left + Math.min(40, B.width / 2)), dy = Math.round(Math.max(F.bottom + 2, B.top + B.height * 0.25)), H = window.innerHeight;
    return { x, y, dx, dy, dropOut: !(dx >= F.left && dx <= F.right && dy >= F.top && dy <= F.bottom), dropIn: dy > 0 && dy < H && y > 0 && y < H }; }, s.frame);
  expect({ dropOut: r.dropOut, dropIn: r.dropIn }, `[전제] 놓는 점 프레임 밖·창 안(${r.dx},${r.dy})`).toEqual({ dropOut: true, dropIn: true });
  await page.mouse.move(r.x, r.y); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(r.x + ((r.dx - r.x) * i) / 12, r.y + ((r.dy - r.y) * i) / 12); await f2(page); }
  const mid = await page.evaluate((frame) => { const t = document.getElementById('tK2'), fr = document.getElementById(frame), ind = document.querySelector('#canvas .drop-indicator');
    return { grabbed: [...document.querySelectorAll('.dragging')].map((e) => (e === t ? 'TEXT' : e.contains(t) ? `outer:${e.classList.contains('frame-block') ? 'frame' : e.className.split(' ')[0]}` : `other:${e.id || e.className.split(' ')[0]}`)),
      secPath: !!ind && ind.parentElement === fr.parentElement && ind.previousElementSibling === fr }; }, s.frame);
  await page.mouse.up(); await f2(page); await f2(page);
  const b = await shapeK2(page, s.frame); console.log('#367d K2', JSON.stringify({ mid, a, b }));
  expect(mid.secPath, `[전제] 섹션 놓기 길 · 표시선 = 프레임 바로 다음(잡힌 것 ${JSON.stringify(mid.grabbed)})`).toBe(true);
  expect({ inFrame: b.inFrame, afterFrame: b.afterFrame, inSec: b.inSec }, 'K2 글 프레임 밖 섹션 직속(프레임 다음)').toEqual({ inFrame: false, afterFrame: true, inSec: true });
  /* 이력 한 걸음 = ⌘Z 한 번 = 글 프레임 안으로(앱은 옮기기 «앞» 표본을 쌓아 len 은 그대로일 수 있음 · ×1 인텔: len 1→1 · K1 프레임 옮김도 같음) · 합성 keydown(#397 꼴 · 진짜 키 0) */
  await page.evaluate(() => { const ev = new KeyboardEvent('keydown', { key: 'z', code: 'KeyZ', metaKey: true, bubbles: true, cancelable: true });
    (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body).dispatchEvent(ev); }); await f2(page); await f2(page);
  const u = await shapeK2(page, s.frame); console.log('#367d K2 undo', JSON.stringify(u));
  expect(u.inFrame, 'K2 ⌘Z 한 번 = 글 프레임 안으로(이력 한 걸음)').toBe(true);
  expect(s.errs).toEqual([]);
});
