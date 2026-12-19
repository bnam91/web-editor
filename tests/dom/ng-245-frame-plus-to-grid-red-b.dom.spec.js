/* ng-245-frame-plus-to-grid-red-b.dom.spec.js — #245 T2-15510-17 빨 먼저(현빈 GO · 지디 판) · imac-탑-b-빨 · 앱 0 · 바탕 ng 25578fbfa
 *   원문: «스택모드에서 +버튼 누르면 새그리드 블럭 한 칸으로 처리해 새그리드화 · 프레임=1*1 시작 · 스택되면 +버튼 위아래 · 누르면 새그리드 2*1/2*2»
 *   시안 hub-0915/frame-stack-plus-ce05a5801.tgz(typo) — ＋ 꼴 = 앱 그리드 ＋ 그대로 · 자리 = 블럭 위·아래 끝
 *   ＋ 찾기 = 꼴 무관: 고른 프레임 가로 폭 안 · 위 끝 위(60px 안) / 아래 끝 아래(60px 안)에 보이는 «＋/+» 글 또는 .ln-add-btn·.fg-add·[aria-label*=추가] 누름 칸
 *   R1 Stack(흐름) 프레임(글·에셋 든) 고름 → 위·아래 ＋ 보임(title 에 «칸») → 아래 ＋ 진짜 누름 → 같은 자리 새 그리드 호스트 2×1(칸 1 = 원래 글·에셋 그대로 · 칸 2 빈)
 *   R2 그 뒤 새 그리드 제 ＋(.fg-add 행) 진짜 누름 = 칸 셋
 *   R3 Free(자유배치) 프레임 ＋(title 에 «그리드») → 원래 내용 통째 칸 1 안(칸 안 자리 그대로) + 빈 칸 하나
 *   R4 R1 뒤 ⌘Z 한 번 = 바뀌기 전 저장본 바이트 같음 · R5 저장 → 다시 열기 = 새 그리드 호스트 꼴 · 새 data 키 0(새 그리드·옛 프레임 키 합 안)
 *   대조(초) K1 ＋ 안 누름 = 옛 프레임 그대로(저장본 같음 · 새 그리드 아님) · K2 글 블럭 고름 = 그 블럭 위·아래 ＋ 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const saved = (page) => page.evaluate(() => window.serializeProject().replace(/\s?\b(fg-cell-selected|multi-selected|selected|frame-entered)\b/g, ''));

async function scene(page, free) {   // 섹션 = [프레임(글 + 에셋)] · free = 자유배치 프레임(기본 addFrameBlock) · 아님 = Stack(fullWidth 흐름)
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (free) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameBlock(free ? {} : { fullWidth: true }); const f = [...sec.querySelectorAll('.frame-block')].pop(); f.id = f.id || 'F245';
    window.deselectAll(); window.selectSection(sec); f.classList.add('selected'); window._activeFrame = f;
    window.addTextBlock('body'); window.addAssetBlock('small');
    const kids = [...f.querySelectorAll(':scope > .text-block, :scope > .asset-block')]; kids.forEach((k, i) => { k.id = k.id || ('K245_' + i); });
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    f.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { f: f.id, kids: kids.map((k) => k.id), free: f.dataset.freeLayout === 'true' };
  }, free);
  await frames2(page);
  return { errs, ...ids };
}
async function pick(page, id) {   // 진짜 클릭 — 안 고른 프레임 안 자식 누름 = 바깥 프레임부터 고름(피그마식) · 자식이 골라지면 Esc = 부모로 · 그다음 빈 구석
  const sel = () => page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id);
  const spots = await page.evaluate((id) => { const f = document.getElementById(id); f.scrollIntoView({ block: 'center', behavior: 'instant' });
    const k = f.querySelector(':scope > .text-block, :scope > .asset-block'), b = (k || f).getBoundingClientRect(), F = f.getBoundingClientRect();
    return [{ x: b.left + b.width / 2, y: b.top + b.height / 2 }, { x: F.right - 4, y: F.bottom - 4 }, { x: F.left + 4, y: F.top + 4 }]; }, id);
  for (const p of spots) {
    if (await sel()) return;
    await frames2(page); await frames2(page); await page.mouse.click(p.x, p.y); await frames2(page);   // 고정 대기 0(census · c28eda20a 꼴)
    if (!(await sel()) && await page.evaluate((id) => !!document.getElementById(id).querySelector('.selected'), id)) { await page.keyboard.press('Escape'); await frames2(page); }
  }
  if (!(await sel())) {   // Stack(fullWidth) 프레임은 캔버스 누름으로 안 골라짐(첫 판 [전제] 거짓 3/3 · #252 R2 와 같음) → 앱 프레임 고름 문(패널·손잡이) · 누름이 고른 것 기록
    console.log('#245 click-picked', await page.evaluate(() => [...document.querySelectorAll('#canvas .selected')].map((e) => e.className.split(' ')[0] + '#' + e.id).join(',')));
    await page.evaluate((id) => { const f = document.getElementById(id); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.showFrameHandles?.(f); }, id); await frames2(page);
  }
  expect(await sel(), `[전제] ${id} 고름`).toBe(true);
}
const plusNear = (page, id) => page.evaluate((id) => { const el = document.getElementById(id), R = el.getBoundingClientRect(), out = { top: [], bottom: [] };
  const cand = [...document.querySelectorAll('body *')].filter((e) => !el.contains(e) && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).pointerEvents !== 'none'
    && (e.matches('.ln-add-btn, .fg-add, [aria-label*="추가"]') || (e.children.length === 0 && /^[＋+]$/.test(e.textContent.trim()))));
  for (const e of cand) { const b = e.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    if (cx < R.left || cx > R.right) continue;
    const t = (e.closest('[title]')?.getAttribute('title') || e.getAttribute('aria-label') || '');
    if (cy < R.top && cy > R.top - 60) out.top.push({ x: cx, y: cy, title: t }); else if (cy > R.bottom && cy < R.bottom + 60) out.bottom.push({ x: cx, y: cy, title: t }); }
  return out; }, id);
const hostAt = (page, secSel = '#canvas .section-block') => page.evaluate((s) => { const h = document.querySelector(s + ' .frame-block[data-layout="grid"]:not([data-grid-cell="true"])'); if (!h || !window.isFrameGridHost(h)) return null;
  const g = window.readFrameGrid(h); return { id: h.id, rows: g.rows.length, cols: g.cols.length, cells: g.cells.map((k) => ({ r: k.r, c: k.c, kids: [...k.el.children].filter((x) => /-block\b/.test(x.className)).map((x) => x.id) })).sort((a, b) => (a.r - b.r) || (a.c - b.c)) }; }, secSel);

async function plusDown(page, s, want = '칸') {
  await pick(page, s.f);
  /* R3 흔들림 1/5(인텔 lb-245g): Free 프레임(높이 520) 아래 ＋ = y 1133(창 1200 · 아래 떠 있는 도구 줄 자리) → 누름이 ＋ 에 안 닿음 = 그리드 안 됨
     → 프레임 아래 끝을 창 60% 로 실제 굴림 그릇을 잰 만큼 굴림 · 굴림 없는 자리 굳음 · ＋ 다시 잼 · [전제] 누를 점 임자 = 그 ＋ */
  await page.evaluate((id) => { const f = document.getElementById(id); let c = f.parentElement;
    while (c && !(c.scrollHeight > c.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(c).overflowY))) c = c.parentElement;
    const dy = f.getBoundingClientRect().bottom - innerHeight * 0.6; if (c) c.scrollTop += dy; else window.scrollBy(0, dy); }, s.f);
  await expect.poll(() => page.evaluate(async (id) => { const q = () => JSON.stringify(document.getElementById(id).getBoundingClientRect()); const a = q();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return a === q(); }, s.f), { timeout: 3000 }).toBe(true);
  const p = await plusNear(page, s.f);
  console.log('#245 plus', s.f, JSON.stringify(p));
  expect({ top: p.top.length > 0, bottom: p.bottom.length > 0, title: p.bottom.some((x) => x.title.includes(want)) }, `★고른 ${s.free ? 'Free' : 'Stack'} 프레임 위·아래 ＋ 보임 · title 에 «${want}»`).toEqual({ top: true, bottom: true, title: true });
  const own = await page.evaluate(({ x, y, title }) => { const e = document.elementFromPoint(x, y); return { ok: !!e && (e.matches('.ln-add-btn, .fg-add, [aria-label*="추가"]') || e.closest('.ln-add-btn, .fg-add, [aria-label*="추가"]') != null || (e.closest('[title]')?.getAttribute('title') || '') === title), at: e ? String(e.id || e.className).slice(0, 40) : null }; }, p.bottom[0]);
  expect(own.ok, `[전제] 아래 ＋ 누를 점 임자 = 그 ＋(${own.at} · y ${Math.round(p.bottom[0].y)})`).toBe(true);
  await page.mouse.click(p.bottom[0].x, p.bottom[0].y); await frames2(page);
}
test('R1 ★Stack 프레임(글·에셋) 아래 ＋ = 새 그리드 2×1 · 칸 1 = 원래 내용 · 칸 2 빈', async ({ page }) => {
  const s = await scene(page, false);
  expect(s.free, '[전제] Stack(흐름) 프레임').toBe(false);
  await plusDown(page, s);
  const h = await hostAt(page);
  expect(h && { rows: h.rows, cols: h.cols, cells: h.cells }, '★R1 = 2×1 · 칸 1 원래 글·에셋 · 칸 2 빈').toEqual({ rows: 2, cols: 1, cells: [{ r: 0, c: 0, kids: s.kids }, { r: 1, c: 0, kids: [] }] });
  expect(s.errs).toEqual([]);
});
test('R2 ★R1 뒤 새 그리드 제 ＋(.fg-add 행) 진짜 누름 = 칸 셋', async ({ page }) => {
  const s = await scene(page, false);
  await plusDown(page, s);
  const h = await hostAt(page);
  expect(h, '★R2 앞 R1 = 새 그리드 됨').toBeTruthy();
  await page.evaluate((id) => { const k = document.getElementById(id); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); window.showFrameHandles?.(k); }, h.id); await frames2(page);
  const a = await page.evaluate(() => { const b = document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]'); if (!b || !b.getClientRects().length) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(a, '[전제] 새 그리드 행 ＋(.fg-add row) 보임').toBeTruthy();
  await page.mouse.click(a.x, a.y); await frames2(page);
  expect((await hostAt(page)).cells.length, '★R2 칸 셋').toBe(3);
  expect(s.errs).toEqual([]);
});
test('R3 ★Free 프레임 ＋(title «그리드») = 원래 내용 통째 칸 1 안 · 칸 안 자리 그대로 + 빈 칸 하나', async ({ page }) => {
  const s = await scene(page, true);
  expect(s.free, '[전제] Free(자유배치) 프레임').toBe(true);
  const pos0 = await page.evaluate(({ f, kids }) => { const F = document.getElementById(f).getBoundingClientRect(); return kids.map((id) => { const b = document.getElementById(id).getBoundingClientRect(); return [Math.round(b.left - F.left), Math.round(b.top - F.top)]; }); }, s);
  await plusDown(page, s, '그리드');
  const h = await hostAt(page);
  expect(h && { n: h.cells.length, c1: h.cells[0].kids.length === 1 && h.cells[0].kids[0], empty: h.cells.filter((k) => !k.kids.length).length }, '★R3 칸 둘 · 칸 1 = 감싼 것 하나 · 빈 칸 하나').toMatchObject({ n: 2, empty: 1 });
  const pos1 = await page.evaluate(({ c1, kids }) => { const C = document.getElementById(c1).getBoundingClientRect(); return kids.map((id) => { const b = document.getElementById(id).getBoundingClientRect(); return [Math.round(b.left - C.left), Math.round(b.top - C.top)]; }); }, { c1: h.cells[0].kids[0], kids: s.kids });
  expect(pos1, '★R3 칸 1 안 자리 = 옛 프레임 안 자리').toEqual(pos0);
  expect(s.errs).toEqual([]);
});
test('R4 ★R1 뒤 ⌘Z 한 번 = 바뀌기 전 저장본(바이트 같음)', async ({ page }) => {
  const s = await scene(page, false);
  const sv0 = await saved(page);
  await plusDown(page, s);
  expect(await hostAt(page), '★R4 앞 R1 = 새 그리드 됨').toBeTruthy();
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  const noDrag = (t) => t.replace(/\sdraggable=\\?"[^"\\]*\\?"/g, '');   // draggable 만 뺌 — ⌘Z 되살림이 빈 Stack 프레임에 draggable="true" 다시 거는 것 = #245 손 밖(c234fd65f 와 같은 결)
  expect(noDrag(await saved(page)) === noDrag(sv0), '★R4 ⌘Z 한 번 = 옛 프레임 바이트(draggable 뺌)').toBe(true);
  expect(s.errs).toEqual([]);
});
test('R5 ★R1 뒤 저장 → 다시 열기 = 새 그리드 호스트 꼴 · 새 data 키 0', async ({ page }) => {
  const s = await scene(page, false);
  const k0 = await page.evaluate((f) => Object.keys(document.getElementById(f).dataset), s.f);
  await plusDown(page, s);
  expect(await hostAt(page), '★R5 앞 R1 = 새 그리드 됨').toBeTruthy();
  const ref = await page.evaluate(async () => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const h = document.getElementById(window.addFrameGrid({ cols: 1, rows: 2 })); const k = new Set([...Object.keys(h.dataset), ...[...h.children].flatMap((c) => Object.keys(c.dataset))]); h.remove(); return [...k]; });
  await page.evaluate(async () => { window.deselectAll(); window._activeFrame = null; const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); }); await frames2(page);
  const h = await hostAt(page);
  const keys = h && await page.evaluate((id) => { const e = document.getElementById(id); return [...new Set([...Object.keys(e.dataset), ...[...e.children].flatMap((c) => Object.keys(c.dataset || {}))])]; }, h.id);
  const extra = keys ? keys.filter((k) => !ref.includes(k) && !k0.includes(k)) : null;
  expect({ host: !!h, extra }, `★R5 다시 열기 = 새 그리드 · 새 키 0(남는 키 ${JSON.stringify(extra)})`).toEqual({ host: true, extra: [] });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] Stack 프레임 고르고 ＋ 안 누름 = 옛 프레임 그대로', async ({ page }) => {
  const s = await scene(page, false);
  const sv0 = await saved(page);
  await pick(page, s.f);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  expect({ same: (await saved(page)) === sv0, grid: !!(await hostAt(page)) }, 'K1 그대로').toEqual({ same: true, grid: false });
  expect(s.errs).toEqual([]);
});
test('K2 [대조] 글 블럭 고름 = 그 블럭 위·아래 ＋ 0', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    window.addTextBlock('body'); const t = [...sec.querySelectorAll('.text-block')].pop(); t.id = t.id || 'T245'; window.deselectAll(); t.scrollIntoView({ block: 'center' }); return t.id; });
  await frames2(page);
  await pick(page, id);
  const p = await plusNear(page, id);
  expect({ top: p.top.length, bottom: p.bottom.length }, `K2 글 블럭 ＋ 0 ${JSON.stringify(p)}`).toEqual({ top: 0, bottom: 0 });
  expect(errs).toEqual([]);
});
