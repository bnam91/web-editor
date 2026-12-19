/* frame-grid-367b-frame-cell-text-drag-red-b.dom.spec.js — #397(#367 곁 새 줄 · 지디 막음 · 탑-b 261219 · 실앱 빨 대본 = typo b367b.py) · imac-탑-b-빨 · 앱 0 · 바탕 ng 3acad43ec
 *   근거: 아이맥 허브 mikasa/QA-b367x/README.md F1 — 섹션 직속 프레임(row 없음) 안 새 그리드 · 안 고른 채 칸 B 글 끌기 = 잡힌 것 0 · 움직임 0
 *   기대(지디 · 9470 ① = 맨 바깥 고른 단위): 그 프레임 통째 끌림
 *   R1 안 고른 채 칸 B 글 진짜 끌기(프레임 아래 글 밑까지) = .dragging = 그 프레임 · 놓은 뒤 프레임 자리 바뀜(섹션 안 차례) · ⌘Z(합성 키) 한 번 = 처음 차례
 *   K1 [대조] 섹션 직속 새 그리드(프레임 없음) 칸 B 글 끌기 = 잡힌 것 = 그리드 통째(지금 초 · #367 R1 꼴)
 *   점 = 글 사각형 안(기하 [전제]) · 맨 위 요소는 기록만 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, { frame }) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async (o) => {
    window.applyZoom?.(100); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    let fr = null;
    if (o.frame) { fr = document.getElementById(window.addFrameBlock() || '') || [...sec.querySelectorAll('.frame-block')].pop(); window._activeFrame = fr; }
    const gid = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(gid);
    if (fr && h.parentElement !== fr) fr.appendChild(h);
    const k = [...h.children].find((x) => window.isFrameGridCell(x) && +x.dataset.gc === 1);
    k.querySelectorAll('.text-block').forEach((t) => t.remove());
    window.deselectAll(); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body', { content: '칸 B 글' });
    k.querySelector('.text-block').id = 't367b';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window._enteredFrame = null;
    const before = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '아래 글' });
    [...sec.querySelectorAll('.text-block')].find((e) => !before.has(e)).id = 'tBelow';
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    document.querySelectorAll('#canvas .selected').forEach((e) => e.classList.remove('selected'));
    window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    const unit = fr || h; const P = unit.parentElement;
    return { sec: sec.id, host: gid, frame: fr?.id || null, unitParent: P.className.split(' ')[0], noRow: !unit.closest('.row') };
  }, { frame });
  await f2(page);
  expect({ noRow: s.noRow, inFrame: frame ? await page.evaluate(({ f, h }) => document.getElementById(h).parentElement.id === f, { f: s.frame, h: s.host }) : null },
    '[전제] row 없음 · (프레임 판) 그리드 = 프레임 안').toEqual({ noRow: true, inFrame: frame ? true : null });
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .selected').length), '[전제] 아무것도 안 고름').toBe(0);
  return { errs, ...s };
}
/* 섹션 안 차례 — 프레임(또는 그리드)·아래 글이 든 섹션 직속 자식 순서 */
const order = (page, s) => page.evaluate((s) => { const unit = document.getElementById(s.frame || s.host), b = document.getElementById('tBelow');
  const P = unit.closest('.section-inner') || unit.closest('.section-block'); const kids = [...P.children];
  const tag = (k) => (k.contains(unit) ? 'unit' : k.contains(b) ? 'below' : null);
  return kids.map(tag).filter(Boolean).join('>'); }, s);
async function point(page) {
  /* 놓는 점 = 놓을 자리 블럭(아래 글) rect 아래쪽 · 창 안 [전제](옛 ty = bottom+12 가 창 밖 → drop 0 헛빨 · s0pos 0a07ffb9a 판) — 아래 글을 창 안으로 굴린 뒤 누르기 직전 두 점 다시 셈 */
  /* 누를 글을 창 25% 높이로 — 실제 굴림 그릇(overflow auto/scroll 조상)을 잰 만큼 굴림(scrollIntoView end 는 창보다 큰 그릇 밑에 맞춰 창 밖) */
  await page.evaluate((([press, drop]) => { const P = document.querySelector(press), D = document.querySelector(drop); let c = D.parentElement;
  while (c && !(c.scrollHeight > c.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(c).overflowY))) c = c.parentElement;
  const dy = P.getBoundingClientRect().top - window.innerHeight * 0.25; if (c) c.scrollTop += dy; else window.scrollBy(0, dy); return c ? c.id || c.className.split(' ')[0] : 'window'; }), ['#t367b', '#tBelow']);
  /* 굴림 없는 자리 굳음 — rect 두 프레임 같을 때까지(waitStableRect 는 가운데로 굴려 맞춘 화면을 되돌림) */
  for (const sel of ['#tBelow', '#t367b']) await expect.poll(() => page.evaluate(async (sel) => { const q = () => JSON.stringify(document.querySelector(sel)?.getBoundingClientRect()); const a = q();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return a === q(); }, sel), { timeout: 3000 }).toBe(true);
  const r = await page.evaluate(() => { const t = document.getElementById('t367b'), q = (t.querySelector('[class^="tb-"]') || t).getBoundingClientRect(), R = t.getBoundingClientRect();
    const x = Math.round(q.left + Math.min(30, q.width / 2)), y = Math.round(q.top + q.height / 2), e = document.elementFromPoint(x, y);
    const B = document.getElementById('tBelow').getBoundingClientRect(), ty = Math.round(B.top + B.height * 0.75), d = document.elementFromPoint(x, ty);
    return { x, y, inText: x > R.left && x < R.right && y > R.top && y < R.bottom, top: e && t.contains(e) ? 'TEXT' : e ? (e.id || String(e.className).split(' ')[0]) : 'none',
      ty, dropIn: ty > 0 && ty < window.innerHeight, dropOwn: !!d?.closest('#tBelow'), dropWho: d ? String(d.id || d.className).slice(0, 40) : null }; });
  expect({ inText: r.inText, inView: r.y > 0 && r.y < (await page.evaluate(() => window.innerHeight)) }, `[전제] 점 = 칸 B 글 사각형 안 · 창 안(y ${r.y} · 맨 위 ${r.top})`).toEqual({ inText: true, inView: true });
  expect({ inView: r.dropIn, own: r.dropOwn }, `[전제] 놓는 점 = 아래 글 안 · 창 안(y ${r.ty} · 임자 ${r.dropWho})`).toEqual({ inView: true, own: true });
  return r;
}
async function drag(page, p) {
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  const n = 14; for (let i = 1; i <= n; i++) { await page.mouse.move(p.x, p.y + ((p.ty - p.y) * i) / n); await f2(page); }
  const grabbed = await page.evaluate(() => { const t = document.getElementById('t367b');
    return [...document.querySelectorAll('.dragging')].map((e) => (e === t ? 'TEXT' : e.contains(t) ? `outer:${e.classList.contains('row') ? 'row' : e.dataset.layout === 'grid' ? 'grid' : e.dataset.gridCell === 'true' ? 'cell' : e.classList.contains('frame-block') ? 'frame' : e.classList.contains('section-block') ? 'section' : e.className.split(' ')[0]}` : `other:${e.id || e.className.split(' ')[0]}`)); });
  await page.mouse.up(); await f2(page); await f2(page);
  return grabbed;
}
const undoKey = (page) => page.evaluate(() => { const ev = new KeyboardEvent('keydown', { key: 'z', code: 'KeyZ', metaKey: true, bubbles: true, cancelable: true });
  (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body).dispatchEvent(ev); return ev.defaultPrevented; });   // 합성 ⌘Z(진짜 키 0)

test('R1 ★섹션 직속 프레임 안 새 그리드 · 안 고른 채 칸 B 글 끌기 = 프레임 통째 · 자리 바뀜 · ⌘Z 한 번 = 처음', async ({ page }) => {
  const s = await scene(page, { frame: true });
  const o0 = await order(page, s);
  expect(o0, '[전제] 처음 차례 = 프레임 > 아래 글').toBe('unit>below');
  const p = await point(page);
  const grabbed = await drag(page, p);
  const o1 = await order(page, s);
  console.log('#367b R1', JSON.stringify({ top: p.top, grabbed, o0, o1 }));
  expect({ grabbed, moved: o1 !== o0 }, `★R1 점 맨 위 ${p.top} · 잡힌 것 = 프레임 통째 · 놓은 뒤 자리 바뀜(${o0} → ${o1})`).toEqual({ grabbed: ['outer:frame'], moved: true });
  await undoKey(page); await f2(page);
  const o2 = await order(page, s); console.log('#367b R1 undo', o2);
  expect(o2, '★R1 ⌘Z 한 번 = 처음 차례').toBe(o0);
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 섹션 직속 새 그리드(프레임 없음) · 안 고른 채 칸 B 글 끌기 = 잡힌 것 = 그리드 통째', async ({ page }) => {
  const s = await scene(page, { frame: false });
  const p = await point(page);
  const grabbed = await drag(page, p); console.log('#367b K1', JSON.stringify({ top: p.top, grabbed }));
  expect(grabbed, `K1 점 맨 위 ${p.top}`).toEqual(['outer:grid']);
  expect(s.errs).toEqual([]);
});
