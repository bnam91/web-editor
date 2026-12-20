/* ng-245-frame-plus-to-grid-red-b.dom.spec.js — #245 T2-15510-17 빨 먼저(현빈 GO · 지디 판) · imac-탑-b-빨 · 앱 0 · 바탕 ng 25578fbfa
 *   원문: «스택모드에서 +버튼 누르면 새그리드 블럭 한 칸으로 처리해 새그리드화 · 프레임=1*1 시작 · 스택되면 +버튼 위아래 · 누르면 새그리드 2*1/2*2»
 *   시안 hub-0915/frame-stack-plus-ce05a5801.tgz(typo) — ＋ 꼴 = 앱 그리드 ＋ 그대로 · 자리 = 블럭 위·아래 끝
 *   ＋ 찾기 = 꼴 무관: 고른 프레임 가로 폭 안 · 위 끝 위(60px 안) / 아래 끝 아래(60px 안)에 보이는 «＋/+» 글 또는 .ln-add-btn·.fg-add·[aria-label*=추가] 누름 칸
 *   R1 Stack(흐름) 프레임(글·에셋 든) 고름 → 위·아래 ＋ 보임(title 에 «칸») → 아래 ＋ 진짜 누름 → 같은 자리 새 그리드 호스트 2×1(칸 1 = 원래 글·에셋 그대로 · 칸 2 = 사본 ← 덧 ⑤)
 *   R2 그 뒤 새 그리드 제 ＋(.fg-add 행) 진짜 누름 = 칸 셋
 *   R3 Free(자유배치) 프레임 ＋(title 에 «그리드») → 원래 내용 통째 칸 1 안(칸 안 자리 그대로) + 칸 2 = 사본(덧 ⑤) → 덧 ⑥ 칸 1 = 내용 바로 · 화면 자리
 *   R4 R1 뒤 ⌘Z 한 번 = 바뀌기 전 저장본 바이트 같음 · R5 저장 → 다시 열기 = 새 그리드 호스트 꼴 · 새 data 키 0(새 그리드·옛 프레임 키 합 안)
 *   ★현빈 피드백(탑-b 261220 · 뜻 바뀜): ＋ = 아래 + 우측 · 위 ＋ 없음 · 프레임 고른 순간부터 둘 다 보임 → 옛 «위 ＋ 보임» 단언 걷음(plusDown)
 *   R6 Stack 프레임 고름 = 아래·우측 ＋ 둘 보임 · 위 ＋ 0
 *   R7 Stack 프레임 우측 ＋ 진짜 클릭 = 같은 자리 새 그리드 1×2(칸 1 = 원래 내용 · 칸 2 = 사본 · 덧 ⑤) · ⌘Z 한 번 = 처음
 *   R8 Free 프레임 우측 ＋ = 칸 1 감싼 틀 하나 · 칸 2 = 사본(오른쪽 · 덧 ⑤) · ⌘Z 한 번 = 처음(저장본 바이트 · draggable 뺌)
 *   ★현빈 덧 ⑤(탑-b 261220 · 뜻 바뀜): ＋ = 빈 칸 아님 · 새 그리드 제 ＋ 처럼 옆 줄 복제(잣대 frame-grid.js _copyPrevTrack = 꾸밈 + 블럭 cloneNode · id 새로)
 *     아래 ＋ = 2×1 칸 2 = 칸 1 사본 · 우측 ＋ = 1×2 칸 2 = 사본 · 사본 id 새로(원본과 겹침 0) · ⌘Z 한 번 = 처음 · 저장→다시 열기 그대로 → R1·R3·R7·R8 «빈 칸» 단언 걷고 «사본» 으로
 *   ★현빈 덧 ⑥(탑-b 261220 · 뜻 바뀜): Free·Stack 출발 둘 다 ＋ 뒤 칸 1 깊이 같음(칸 → 내용 바로 · 투명 감싼 틀 0) · Free 자식 화면 자리 그대로 · ⌘Z 한 번 = 처음
 *     → 옛 R3·R8 «칸 1 = 감싼 것 하나» 걷음 · 칸이 free 를 품는 꼴 이름은 ngopen 답 뒤(지금 = 깊이·화면 자리·⌘Z 만)
 *   ★현빈 덧 ⑦(탑-b 261220): 두 출발(Free·Stack) × 아래·우측 ＋ — ＋ 앞 프레임 data-bg = ＋ 뒤 호스트 data-bg · 칸 둘 = 칠 없음(data-bg 없음/transparent) · 호스트 computed 배경색 앞·뒤 같음
 *   (옛 R9·R9m «호스트 = 프레임 칠 · 칸 둘 투명» = 걷음 · ★현빈 확정 261220 뒤집음 = R15 «칸 둘 = 프레임 칠 · 호스트 투명 · ⌘Z 한 번 = 처음»)
 *   ★지디 덧 ⑥b(탑-b 261220): Free 출발 ＋ 뒤 칸 free 행 = 옛 안 높이 px 고정
 *   R14 칠한 프레임 ＋ 뒤 칸 고름 → Fill 색 칸 · 칠 = 그 칸 · R15 = 옛 R9 뒤집음 · R15b 그림 배경 · R16 진짜 투명 칸 Fill = ＋ 만(투명 프레임 실측 꼴) · R17/R17b 흰 키 = 칸으로(지디 (가) · K4·K5 걷음)
 *   R10 Free 아래 ＋ 뒤 행 1 = 옛 안 높이 px · 그 행 손잡이(fg-gutter row 0) 진짜 끌기 +60 = 칸 높이 = 새 행 높이 · 자식 절대 좌표(style left/top) 그대로
 *   R11 Free 아래 ＋ 로 복제된 행 2 = 행 1 과 같은 px
 *   ★현빈 덧 ⑤b(미카사 실앱 ✘ · 탑-b 261220): Free 출발 칸 1(data-free-layout) 빈 자리에 에셋 놓기 = 놓은 점 자리(absolute · 가운데 ±4) · R12a 캔버스 에셋 진짜 끌기 · R12b 스크래치 놓기
 *     → R12b 장면 = 칸에 다 드는 작은 그림(표시폭 160 · 탑-b 판 (가)) · K3 큰 그림 위쪽 점 = top 0 죔(지킴)
 *   R13 줌 20·50·100·200 × free 칸 새 스크래치 그림(캐시 0) 첫·둘째 놓기 = 놓은 점 가운데 ±4(미카사3 = 줌 20 첫 놓기 세로 −102)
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
    window.deselectAll(); window.selectSection(sec); f.classList.add('selected'); window._activeFrame = f; window._enteredFrame = f;
    const b0 = new Set(sec.querySelectorAll('.text-block, .asset-block'));
    window.addTextBlock('body'); window.addAssetBlock('small');
    /* 오브젝트로 고른 프레임 = 새 블럭이 «다음 형제»로 들어갈 수 있음(addTextBlock · #399 K2 같은 꼴) → 프레임 밖에 난 것은 단위째 프레임 안으로 · Free 장면이 빈 프레임이던 것 고침(×1: Free kids []) */
    [...sec.querySelectorAll('.text-block, .asset-block')].filter((e) => !b0.has(e) && !f.contains(e)).forEach((e) => { let u = e; while (u.parentElement && u.parentElement !== f.parentElement) u = u.parentElement; if (u !== f) f.appendChild(u); });
    if (free) { let y = 20; [...f.children].filter((k) => /-block\b/.test(k.className)).forEach((k) => { if (k.style.position !== 'absolute') { k.style.position = 'absolute'; k.style.left = '24px'; k.style.top = y + 'px'; } y += 120; }); }
    window.rebindAll?.({ preserveHistory: true });
    const kids = [...f.children].filter((k) => /-block\b/.test(k.className) && !k.classList.contains('frame-resize-handle')); kids.forEach((k, i) => { k.id = k.id || ('K245_' + i); });
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    f.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { f: f.id, kids: kids.map((k) => k.id), free: f.dataset.freeLayout === 'true' };
  }, free);
  await frames2(page);
  expect(ids.kids.length, `[전제] 프레임 안 자식 있음(${free ? 'Free' : 'Stack'})`).toBeGreaterThan(0);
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
const plusNear = (page, id) => page.evaluate((id) => { const el = document.getElementById(id), R = el.getBoundingClientRect(), out = { top: [], bottom: [], right: [] };
  const cand = [...document.querySelectorAll('body *')].filter((e) => !el.contains(e) && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).pointerEvents !== 'none'
    && (e.matches('.ln-add-btn, .fg-add, [aria-label*="추가"]') || (e.children.length === 0 && /^[＋+]$/.test(e.textContent.trim()))));
  for (const e of cand) { const b = e.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const t = (e.closest('[title]')?.getAttribute('title') || e.getAttribute('aria-label') || '');
    if (cy > R.top && cy < R.bottom && cx > R.right && cx < R.right + 60) { out.right.push({ x: cx, y: cy, title: t }); continue; }   // 현빈 피드백 — 우측 ＋
    if (cx < R.left || cx > R.right) continue;
    if (cy < R.top && cy > R.top - 60) out.top.push({ x: cx, y: cy, title: t }); else if (cy > R.bottom && cy < R.bottom + 60) out.bottom.push({ x: cx, y: cy, title: t }); }
  return out; }, id);
const hostAt = (page, secSel = '#canvas .section-block') => page.evaluate((s) => { const h = document.querySelector(s + ' .frame-block[data-layout="grid"]:not([data-grid-cell="true"])'); if (!h || !window.isFrameGridHost(h)) return null;
  const g = window.readFrameGrid(h); return { id: h.id, rows: g.rows.length, cols: g.cols.length, cells: g.cells.map((k) => ({ r: k.r, c: k.c, kids: [...k.el.children].filter((x) => /-block\b/.test(x.className)).map((x) => x.id) })).sort((a, b) => (a.r - b.r) || (a.c - b.c)) }; }, secSel);

/* 칸 (r,c) 블럭 — 꼴(…-block)·글·id · 사본 견줌 = 꼴·글 같음 · id 겹침 0 · 빈 id 0 */
const cellKids = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const g = window.readFrameGrid(document.getElementById(host)), k = g.cells.find((x) => x.r === r && x.c === c);
  return k ? [...k.el.children].filter((x) => /-block\b/.test(x.className)).map((x) => ({ id: x.id, type: (x.className.match(/\b[\w-]+-block\b/) || [''])[0], text: x.textContent.replace(/\s+/g, ' ').trim().slice(0, 40), ids: [x.id, ...[...x.querySelectorAll('[id]')].map((e) => e.id)] })) : null; }, { host, r, c });
async function expectCopy(page, host, src, dst, what) {
  const a = await cellKids(page, host, ...src), b = await cellKids(page, host, ...dst);
  const ia = new Set((a || []).flatMap((x) => x.ids)), clash = (b || []).flatMap((x) => x.ids).filter((i) => !i || ia.has(i));
  expect({ n: (b || []).length, same: JSON.stringify((b || []).map((x) => [x.type, x.text])) === JSON.stringify((a || []).map((x) => [x.type, x.text])), clash }, `★${what} 칸 2 = 칸 1 사본(꼴·글 같음 · id 새로) ${JSON.stringify({ a, b })}`)
    .toEqual({ n: (a || []).length, same: true, clash: [] });
}
async function plusDown(page, s, want = '칸', which = 'bottom') {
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
  /* 위 ＋ 단언 걷음(현빈 피드백 · 위 ＋ 없음 = R6) — 누를 ＋(아래 · 우측) 보임만 */
  if (which === 'bottom') expect({ bottom: p.bottom.length > 0, title: p.bottom.some((x) => x.title.includes(want)) }, `★고른 ${s.free ? 'Free' : 'Stack'} 프레임 아래 ＋ 보임 · title 에 «${want}»`).toEqual({ bottom: true, title: true });
  else expect(p.right.length > 0, `★고른 ${s.free ? 'Free' : 'Stack'} 프레임 우측 ＋ 보임 ${JSON.stringify(p)}`).toBe(true);
  const B = p[which][0];
  const own = await page.evaluate(({ x, y, title }) => { const e = document.elementFromPoint(x, y); return { ok: !!e && (e.matches('.ln-add-btn, .fg-add, [aria-label*="추가"]') || e.closest('.ln-add-btn, .fg-add, [aria-label*="추가"]') != null || (e.closest('[title]')?.getAttribute('title') || '') === title), at: e ? String(e.id || e.className).slice(0, 40) : null }; }, B);
  expect(own.ok, `[전제] ${which} ＋ 누를 점 임자 = 그 ＋(${own.at} · ${Math.round(B.x)},${Math.round(B.y)})`).toBe(true);
  await page.mouse.click(B.x, B.y); await frames2(page);
}
test('R1 ★Stack 프레임(글·에셋) 아래 ＋ = 새 그리드 2×1 · 칸 1 = 원래 내용 · 칸 2 = 사본', async ({ page }) => {
  const s = await scene(page, false);
  expect(s.free, '[전제] Stack(흐름) 프레임').toBe(false);
  await plusDown(page, s);
  const h = await hostAt(page);
  expect(h && { rows: h.rows, cols: h.cols, c1: h.cells.find((k) => k.r === 0 && k.c === 0)?.kids }, '★R1 = 2×1 · 칸 1 원래 글·에셋').toEqual({ rows: 2, cols: 1, c1: s.kids });
  await expectCopy(page, h.id, [0, 0], [1, 0], 'R1 아래 ＋');   // 옛 «칸 2 빈» 걷음(현빈 덧 ⑤)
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
test('R3 ★Free 프레임 ＋(title «그리드») = 칸 1 → 원래 내용 바로(감싼 틀 0) · 화면 자리 그대로 · 칸 2 = 사본 · ⌘Z 한 번 = 처음', async ({ page }) => {
  const s = await scene(page, true);
  expect(s.free, '[전제] Free(자유배치) 프레임').toBe(true);
  const sv0 = await saved(page);
  await plusDown(page, s, '그리드');
  /* 화면 자리 = ＋ 누르기 직전(굴림 뒤) 자리 — plusDown 안 굴림 뒤 ＋ 누름 바로 앞에 잴 수 없어 누른 뒤 ⌘Z 로 되돌린 자리와도 견줌 */
  const h = await hostAt(page); console.log('#245 R3', JSON.stringify(h));
  expect(h && { n: h.cells.length, c1: h.cells.find((k) => k.r === 0 && k.c === 0)?.kids }, '★R3 칸 둘 · 칸 1 = 원래 내용 바로(감싼 틀 0 · 덧 ⑥)').toEqual({ n: 2, c1: s.kids });
  const pos1 = await page.evaluate((kids) => kids.map((id) => { const b = document.getElementById(id).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)]; }), s.kids);
  await expectCopy(page, h.id, [0, 0], [1, 0], 'R3 Free 아래 ＋');
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  const noDrag = (t) => t.replace(/\sdraggable=\\?"[^"\\]*\\?"/g, '');
  expect(noDrag(await saved(page)) === noDrag(sv0), '★R3 ⌘Z 한 번 = 옛 Free 프레임 바이트(draggable 뺌)').toBe(true);
  const pos0 = await page.evaluate((kids) => kids.map((id) => { const b = document.getElementById(id).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)]; }), s.kids);
  expect(pos1.map((p, i) => [Math.abs(p[0] - pos0[i][0]) <= 1, Math.abs(p[1] - pos0[i][1]) <= 1]), `★R3 Free 자식 화면 자리 그대로(＋ 뒤 ${JSON.stringify(pos1)} · 처음 ${JSON.stringify(pos0)})`).toEqual(s.kids.map(() => [true, true]));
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
  const before = await hostAt(page);
  await page.evaluate(async () => { window.deselectAll(); window._activeFrame = null; const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); }); await frames2(page);
  const h = await hostAt(page);
  expect(h && h.cells, '★R5 다시 열기 = 칸·사본 id 그대로(현빈 덧 ⑤)').toEqual(before.cells);
  const keys = h && await page.evaluate((id) => { const e = document.getElementById(id); return [...new Set([...Object.keys(e.dataset), ...[...e.children].flatMap((c) => Object.keys(c.dataset || {}))])]; }, h.id);
  const extra = keys ? keys.filter((k) => !ref.includes(k) && !k0.includes(k)) : null;
  expect({ host: !!h, extra }, `★R5 다시 열기 = 새 그리드 · 새 키 0(남는 키 ${JSON.stringify(extra)})`).toEqual({ host: true, extra: [] });
  expect(s.errs).toEqual([]);
});
test('R6 ★Stack 프레임 고른 순간 = 아래·우측 ＋ 둘 보임 · 위 ＋ 0(현빈 피드백)', async ({ page }) => {
  const s = await scene(page, false);
  await pick(page, s.f);
  const p = await plusNear(page, s.f); console.log('#245 R6 plus', JSON.stringify(p));
  expect({ bottom: p.bottom.length > 0, right: p.right.length > 0, top: p.top.length }, `★R6 고른 순간 ＋ = 아래·우측 · 위 0 ${JSON.stringify(p)}`).toEqual({ bottom: true, right: true, top: 0 });
  expect(s.errs).toEqual([]);
});
test('R7 ★Stack 프레임 우측 ＋ 진짜 클릭 = 같은 자리 새 그리드 1×2 · 칸 1 = 원래 내용 · 칸 2 = 사본 · ⌘Z 한 번 = 처음', async ({ page }) => {
  const s = await scene(page, false);
  await plusDown(page, s, '칸', 'right');
  const h = await hostAt(page); console.log('#245 R7', JSON.stringify(h));
  expect(h && { rows: h.rows, cols: h.cols, c1: h.cells.find((k) => k.r === 0 && k.c === 0)?.kids }, '★R7 = 1×2 · 칸 1 원래 글·에셋').toEqual({ rows: 1, cols: 2, c1: s.kids });
  await expectCopy(page, h.id, [0, 0], [0, 1], 'R7 우측 ＋');
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  expect(await hostAt(page), '★R7 ⌘Z 한 번 = 처음(새 그리드 아님)').toBeNull();
  expect(s.errs).toEqual([]);
});
test('R8 ★Free 프레임 우측 ＋ = 칸 1 → 내용 바로 · 화면 자리 그대로 · 칸 2 = 사본 · ⌘Z 한 번 = 처음', async ({ page }) => {
  const s = await scene(page, true);
  expect(s.free, '[전제] Free(자유배치) 프레임').toBe(true);
  const sv0 = await saved(page);
  await plusDown(page, s, '', 'right');
  const h = await hostAt(page); console.log('#245 R8', JSON.stringify(h));
  expect(h && { rows: h.rows, cols: h.cols, c1: h.cells.find((k) => k.r === 0 && k.c === 0)?.kids }, '★R8 1×2 · 칸 1 = 원래 내용 바로(감싼 틀 0 · 덧 ⑥)').toEqual({ rows: 1, cols: 2, c1: s.kids });
  const pos1 = await page.evaluate((kids) => kids.map((id) => { const b = document.getElementById(id).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)]; }), s.kids);
  await expectCopy(page, h.id, [0, 0], [0, 1], 'R8 Free 우측 ＋');
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  const noDrag = (t) => t.replace(/\sdraggable=\\?"[^"\\]*\\?"/g, '');
  expect(noDrag(await saved(page)) === noDrag(sv0), '★R8 ⌘Z 한 번 = 옛 Free 프레임 바이트(draggable 뺌)').toBe(true);
  const pos0 = await page.evaluate((kids) => kids.map((id) => { const b = document.getElementById(id).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)]; }), s.kids);
  expect(pos1.map((p, i) => [Math.abs(p[0] - pos0[i][0]) <= 1, Math.abs(p[1] - pos0[i][1]) <= 1]), `★R8 Free 자식 화면 자리 그대로(＋ 뒤 ${JSON.stringify(pos1)} · 처음 ${JSON.stringify(pos0)})`).toEqual(s.kids.map(() => [true, true]));
  expect(s.errs).toEqual([]);
});
const { rpTab, showComp } = require('./_comp-tab.js');
async function paintPanel(page, id, hex) {
  await pick(page, id); await rpTab(page, 'design');
  const loc = page.locator('#panel-right #ss-bg-hex').first(); await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox(); expect(b, '[전제] Fill 헥스 칸 보임').toBeTruthy();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.keyboard.press('Meta+a'); await page.keyboard.type(hex); await page.keyboard.press('Enter'); await frames2(page);
  const got = await page.evaluate((id) => { const e = document.getElementById(id); return { bg: e.dataset.bg ?? null, css: getComputedStyle(e).backgroundColor, inl: e.style.backgroundColor }; }, id);
  expect(got.css, `[전제] 패널로 칠함 = 화면 색 #${hex}(${JSON.stringify(got)})`).toBe('rgb(239, 239, 239)');
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
}
/* ★R15(현빈 확정 · 탑-b 261220 · 뜻 바뀜): 옛 R9·R9m «＋ 뒤 호스트 = 프레임 칠 · 칸 둘 투명» 단언 걷음 → 배경 방향 뒤집음
   = 프레임 칠(#EFEFEF · 패널 진짜) → 아래/우측 ＋ = 칸 둘 다 #efefef(복제 칸 2 도) · 그리드 호스트 = 투명 · ⌘Z 한 번 = 처음(프레임 칠 #efefef 그대로)
   Free·Stack 출발 × 아래·우측 ＋ 넷 + R15m(Free → Component 탭 Stack 전환 뒤 칠 · 현빈 rgfb16c 꼴) */
const clearBg = (c) => (c.bg == null || /^transparent$/i.test(c.bg)) && /rgba\(0, 0, 0, 0\)|transparent/.test(c.css);
const bgOf = (page, id) => page.evaluate((id) => { const e = document.getElementById(id), g = window.isFrameGridHost?.(e) ? window.readFrameGrid(e) : null;
  const one = (x) => ({ bg: x.dataset.bg ?? null, css: getComputedStyle(x).backgroundColor });
  return { ...one(e), cells: g ? g.cells.sort((a, b) => (a.r - b.r) || (a.c - b.c)).map((k) => one(k.el)) : null }; }, id);
async function r15(page, s, f, which, tag) {
  await paintPanel(page, f, 'EFEFEF');
  const c0 = await bgOf(page, f);
  expect(c0.bg, '[전제] ＋ 앞 프레임 data-bg 있음').toBeTruthy();
  const sv0 = await saved(page);
  await plusDown(page, s, s.free ? '그리드' : '칸', which);
  const h = await hostAt(page); expect(h, '[전제] ＋ 뒤 새 그리드 호스트').toBeTruthy();
  const c1 = await bgOf(page, h.id); console.log(`#245 ${tag}`, JSON.stringify({ c0, c1 }));
  expect({ host: clearBg(c1), cells: c1.cells.map((k) => (k.bg || '').toLowerCase()), cellCss: c1.cells.map((k) => k.css) }, `★${tag} 칸 둘 = 프레임 칠 #efefef(복제 칸 2 도) · 호스트 = 투명 ${JSON.stringify(c1)}`)
    .toEqual({ host: true, cells: c1.cells.map(() => '#efefef'), cellCss: c1.cells.map(() => c0.css) });
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  const noDrag = (t) => t.replace(/\sdraggable=\\?"[^"\\]*\\?"/g, '');
  const back = await page.evaluate((f) => { const e = document.getElementById(f); return e ? { bg: (e.dataset.bg || '').toLowerCase(), css: getComputedStyle(e).backgroundColor } : null; }, f);
  expect({ host: await hostAt(page), frame: back, bytes: noDrag(await saved(page)) === noDrag(sv0) }, `★${tag} ⌘Z 한 번 = 처음(프레임 칠 #efefef 그대로)`)
    .toEqual({ host: null, frame: { bg: '#efefef', css: c0.css }, bytes: true });
}
for (const [free, which] of [[false, 'bottom'], [false, 'right'], [true, 'bottom'], [true, 'right']]) {
  test(`R15 ★${free ? 'Free' : 'Stack'} 프레임 칠 → ${which === 'bottom' ? '아래' : '우측'} ＋ = 칸 둘 #efefef · 호스트 투명 · ⌘Z 한 번 = 처음(현빈 확정 · 옛 R9 뒤집음)`, async ({ page }) => {
    const s = await scene(page, free);
    await r15(page, s, s.f, which, `R15 ${free ? 'free' : 'stack'} ${which}`);
    expect(s.errs).toEqual([]);
  });
}
test('R15m ★Free 프레임 → Component 탭 Stack 전환(진짜 클릭) 뒤 패널 칠 · 아래 ＋ = 칸 둘 #efefef · 호스트 투명 · ⌘Z 한 번 = 처음(현빈 rgfb16c 꼴)', async ({ page }) => {
  const s = await scene(page, true);
  /* 장면: 자식을 위아래로 떼어 둠(나란히/겹친 행이면 _convertFreeLayoutToStack 이 거절 토스트) */
  await page.evaluate(({ kids }) => { let y = 20; kids.forEach((id) => { const k = document.getElementById(id); k.style.left = '24px'; k.style.top = y + 'px'; y += Math.ceil(k.getBoundingClientRect().height) + 40; }); }, s);
  await pick(page, s.f);
  const btn = await showComp(page, '#ss-to-stack-btn', { what: 'Stack 전환' }); const bb = await btn.boundingBox(); expect(bb, '[전제] Stack 전환 단추 보임').toBeTruthy();
  await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await frames2(page);
  const sw = await page.evaluate((f) => ({ stack: document.getElementById(f).dataset.freeLayout !== 'true', toast: [...document.querySelectorAll('.toast, [class*="toast"]')].map((t) => t.textContent.trim()).filter(Boolean).slice(-1)[0] || null }), s.f);
  expect(sw.stack, `[전제] Stack 으로 바뀜(토스트 ${sw.toast})`).toBe(true);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  await r15(page, { ...s, free: false }, s.f, 'bottom', 'R15m');
  expect(s.errs).toEqual([]);
});
const freeRows = (page, id) => page.evaluate((id) => { const h = document.getElementById(id); let rows = []; try { rows = JSON.parse(h.dataset.gridRows || '[]').map((r) => r.s); } catch (e) {} return rows; }, id);
test('R10 ★Free 아래 ＋ 뒤 행 1 = 옛 안 높이 px · 행 손잡이 진짜 끌기 +60 = 칸 높이 따라감 · 자식 절대 좌표 그대로(덧 ⑥b)', async ({ page }) => {
  const s = await scene(page, true);
  const f0 = await page.evaluate(({ f, kids }) => { const e = document.getElementById(f); return { h: Math.round(parseFloat(e.dataset.height || e.getBoundingClientRect().height)), xy: kids.map((id) => { const k = document.getElementById(id); return [k.style.left, k.style.top]; }) }; }, s);
  await plusDown(page, s, '그리드');
  const h = await hostAt(page); expect(h, '[전제] ＋ 뒤 새 그리드 호스트').toBeTruthy();
  const rows = await freeRows(page, h.id); console.log('#245 R10 rows', JSON.stringify({ f0, rows }));
  expect(rows[0], `★R10 행 1 = 옛 안 높이 px(${f0.h}px)`).toBe(`${f0.h}px`);
  await page.evaluate((id) => { const k = document.getElementById(id); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); window.showFrameHandles?.(k); }, h.id); await frames2(page);
  const g = await page.evaluate(() => { const e = document.querySelector('#ss-handles-overlay .fg-gutter[data-axis="row"][data-i="0"]:not(.fg-gutter-end)'); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); return { x, y, own: document.elementFromPoint(x, y) === e }; });
  expect(g && g.own, `[전제] 행 1 손잡이 보임 · 점 임자 = 그 손잡이 ${JSON.stringify(g)}`).toBe(true);
  await page.mouse.move(g.x, g.y); await page.mouse.down(); await page.mouse.move(g.x, g.y + 30, { steps: 4 }); await page.mouse.move(g.x, g.y + 60, { steps: 4 }); await page.mouse.up(); await frames2(page);
  const after = await page.evaluate(({ host, kids }) => { const e = document.getElementById(host), gg = window.readFrameGrid(e), k = gg.cells.find((x) => x.r === 0 && x.c === 0);
    return { row0: (JSON.parse(e.dataset.gridRows || '[]')[0] || {}).s, cellH: Math.round(k.el.getBoundingClientRect().height / ((window.getZoom?.() || 100) / 100)), xy: kids.map((id) => { const b = document.getElementById(id); return [b.style.left, b.style.top]; }) }; }, { host: h.id, kids: s.kids });
  console.log('#245 R10 after', JSON.stringify(after));
  const px = parseFloat(after.row0);
  expect({ grew: px > f0.h + 30, cellFollows: Math.abs(after.cellH - px) <= 2, xy: after.xy }, '★R10 행 높이 바뀜 · 칸 높이 = 새 행 높이 · 자식 절대 좌표 그대로').toEqual({ grew: true, cellFollows: true, xy: f0.xy });
  expect(s.errs).toEqual([]);
});
test('R11 ★Free 아래 ＋ 로 복제된 행 2 = 행 1 과 같은 px(덧 ⑥b)', async ({ page }) => {
  const s = await scene(page, true);
  await plusDown(page, s, '그리드');
  const h = await hostAt(page); expect(h, '[전제] ＋ 뒤 새 그리드 호스트').toBeTruthy();
  const rows = await freeRows(page, h.id); console.log('#245 R11 rows', JSON.stringify(rows));
  expect({ px: /^\d+(\.\d+)?px$/.test(rows[0] || ''), same: rows[1] === rows[0] }, `★R11 행 2 = 행 1 같은 px ${JSON.stringify(rows)}`).toEqual({ px: true, same: true });
  expect(s.errs).toEqual([]);
});
/* ★현빈 덧 ⑤b(미카사 실앱 ✘ · 탑-b 261220): Free 출발 ＋ 뒤 칸 1 = data-free-layout 칸 → 그 칸 빈 자리에 에셋 놓기 = 놓은 점이 새 자리(absolute · 가운데 ±4 · block-drag _placeInFreeFrame 꼴)
   지금(79b50bf0c) = 칸 안엔 들어가나 흐름 끝(top 854 = 내용 밑) · R12a 캔버스 에셋 진짜 끌기 · R12b 스크래치 놓기(previewScratchDropAt → commitScratchDropAt · frame-grid-143 꼴)
   shortcut: R12b 는 scratch-pad 끌기 몸은 안 탐(판정·넣기 자리만) — 143 과 같은 한계 */
const PNG12 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const still = (page, id) => expect.poll(() => page.evaluate(async (id) => { const q = () => JSON.stringify(document.getElementById(id).getBoundingClientRect()); const a = q();
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return a === q(); }, id), { timeout: 3000 }).toBe(true);
async function freeCellScene(page) {
  const s = await scene(page, true);
  await plusDown(page, s, '그리드');
  const h = await hostAt(page); expect(h, '[전제] ＋ 뒤 새 그리드 호스트').toBeTruthy();
  const cell = await page.evaluate((id) => { const k = window.readFrameGrid(document.getElementById(id)).cells.find((x) => x.r === 0 && x.c === 0).el; k.id = k.id || 'C245_1'; return { id: k.id, free: k.dataset.freeLayout === 'true' }; }, h.id);
  expect(cell.free, '[전제] 칸 1 = data-free-layout 칸(⑥)').toBe(true);
  return { s, h, cell: cell.id };
}
/* 칸 빈 자리 — 칸 안 블럭 상자 밖 · 창 안(아래 떠 있는 도구 줄 140 밖) · 점 임자 = 그 칸 또는 그 호스트(안 고른 틀은 속 포인터 막힘 꼴) */
const KEEP = { top: 60, bottom: 140 };   // 창 위 띠 · 아래 떠 있는 도구 줄 비킬 너비(화면 px · dom-screen-px-census 상수 이름 꼴)
const emptyIn = (page, cell, host, fys = [0.3, 0.45, 0.6, 0.2, 0.75]) => page.evaluate(({ cell, host, fys, KEEP }) => { const k = document.getElementById(cell), R = k.getBoundingClientRect();
  const boxes = [...k.querySelectorAll('[class*="-block"]')].map((e) => e.getBoundingClientRect());
  for (const fy of fys) for (const fx of [0.75, 0.6, 0.85, 0.5]) { const x = Math.round(R.left + R.width * fx), y = Math.round(R.top + R.height * fy);
    if (y < KEEP.top || y > innerHeight - KEEP.bottom || x < 0 || x > innerWidth) continue;
    if (boxes.some((b) => x >= b.left - 40 && x <= b.right + 40 && y >= b.top - 40 && y <= b.bottom + 40)) continue;
    const e = document.elementFromPoint(x, y); if (e && document.getElementById(host).contains(e)) return { x, y, at: String(e.id || e.className).slice(0, 40) }; }
  return null; }, { cell, host, fys, KEEP });
const landed = (page, id, cell, p) => page.evaluate(({ id, cell, p }) => { const e = document.getElementById(id); if (!e) return null; const b = e.getBoundingClientRect();
  return { inCell: document.getElementById(cell).contains(e), abs: e.style.position === 'absolute', dx: Math.round(b.left + b.width / 2 - p.x), dy: Math.round(b.top + b.height / 2 - p.y), top: e.style.top, left: e.style.left }; }, { id, cell, p });
/* R12a·R12c 한 몸 — 끌 에셋 = 섹션 직속 · where = 'above'(호스트 앞 = 칸 위) | 'below'(호스트 뒤 = 칸 아래)
   ★잣대(탑-b 261220 판 (가) · ngopen 뿌리): 칸 위 row 가 빠지면 칸이 그 높이만큼 올라감 → 옛 «놓은 뒤 화면 점 vs 포인터» 는 옛 셈과만 맞아 실앱 +64(미카사3 006bae385)를 못 잡음
   → 기대 = 에셋 가운데의 «칸 기준» 자리 = 놓기 직전 포인터의 «칸 기준» 자리 ±4(놓기 직전 칸 rect 잼) · 단언 뜻 = 칸 안 자리 */
async function canvasAssetDrop(page, { where, preset = 'small', tag }) {
  const { s, h, cell } = await freeCellScene(page);
  const a = await page.evaluate(({ host, preset, where }) => { const H = document.getElementById(host), sec = H.closest('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window._enteredFrame = null;
    const b0 = new Set(document.querySelectorAll('#canvas .asset-block')); window.addAssetBlock(preset); const ab = [...document.querySelectorAll('#canvas .asset-block')].find((e) => !b0.has(e)); if (!ab) return null; ab.id = 'A245_12';
    let u = ab; while (u.parentElement && u.parentElement !== H.parentElement) u = u.parentElement; let hu = H; while (hu.parentElement !== H.parentElement) hu = hu.parentElement;
    if (u.parentElement === H.parentElement) H.parentElement.insertBefore(u, where === 'above' ? hu : hu.nextSibling);
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return { id: ab.id, inHost: H.contains(ab), above: !!(u.compareDocumentPosition(hu) & Node.DOCUMENT_POSITION_FOLLOWING) }; }, { host: h.id, preset, where });
  expect(a && { inHost: a.inHost, above: a.above }, `[전제] 캔버스 에셋 = 그리드 밖 섹션 · 칸 ${where === 'above' ? '위' : '아래'} ${JSON.stringify(a)}`).toEqual({ inHost: false, above: where === 'above' });
  /* 칸 아래 꼴 = 호스트(2행 · 칸 둘) 밑이라 줌 100 에선 에셋이 창 밖(×1 y 1310) → 줌 50 으로 호스트·에셋 다 창 안(잣대 = 칸 기준 화면 px 라 줌 무관) */
  if (where === 'below') { await page.evaluate(() => window.applyZoom(50)); await frames2(page);
    expect(await page.evaluate(() => document.getElementById('canvas-scaler')?.style.transform || ''), '[전제] 줌 50').toContain('scale(0.5)'); }
  await page.evaluate(({ id, host }) => { const e = document.getElementById(id), H = document.getElementById(host); let c = e.parentElement; while (c && !(c.scrollHeight > c.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(c).overflowY))) c = c.parentElement;
    const dy = Math.min(e.getBoundingClientRect().top, H.getBoundingClientRect().top) - innerHeight * 0.08; if (c) c.scrollTop += dy; else window.scrollBy(0, dy); }, { id: a.id, host: h.id });
  await still(page, h.id);
  const from = await page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(), x = Math.round(b.left + b.width / 2), y = Math.round(b.top + b.height / 2), e = document.elementFromPoint(x, y);
    return { x, y, own: !!e && (e.id === id || !!e.closest('#' + id)), at: e ? String(e.id || e.className).slice(0, 40) : null }; }, a.id);
  expect(from.own && from.y > 0 && from.y < page.viewportSize().height - KEEP.bottom, `[전제] 누를 점 = 그 에셋 · 창 안 ${JSON.stringify(from)}`).toBe(true);
  const to = await emptyIn(page, cell, h.id);
  expect(to, '[전제] 칸 1 빈 자리 점(창 안 · 블럭 밖 · 임자 = 그 그리드)').toBeTruthy();
  const cellR = (id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { left: r.left, top: r.top }; }, id);
  await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(from.x + 6, from.y + 6, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 20 }); await page.mouse.move(to.x + 1, to.y, { steps: 2 }); await page.mouse.move(to.x, to.y, { steps: 2 });
  const c0 = await cellR(cell);   // 놓기 직전 칸 자리
  await page.mouse.up();
  await frames2(page); await still(page, h.id);
  const c1 = await cellR(cell);
  const got = await page.evaluate(({ id, cell }) => { const e = document.getElementById(id); if (!e) return null; const b = e.getBoundingClientRect();
    return { inCell: document.getElementById(cell).contains(e), abs: e.style.position === 'absolute', cx: b.left + b.width / 2, cy: b.top + b.height / 2, left: e.style.left, top: e.style.top }; }, { id: a.id, cell });
  const want = { x: to.x - c0.left, y: to.y - c0.top }, at = got && { x: got.cx - c1.left, y: got.cy - c1.top };
  const d = at && { dx: Math.round(at.x - want.x), dy: Math.round(at.y - want.y) }, shift = Math.round(c1.top - c0.top);
  console.log(`#245 ${tag}`, JSON.stringify({ where, from, to, c0, c1, shift, got, d }));
  /* [전제] 칸 위 row = 빠지면 칸이 올라감(뿌리 꼴) · 칸 아래 row = 밀림 0(대조) */
  if (where === 'above') expect(shift, `[전제] 칸 위 에셋 row 빠짐 = 칸 올라감(놓기 앞뒤 칸 top 다름 · ${shift})`).toBeLessThan(-1);
  else expect(Math.abs(shift), `[전제] 칸 아래 에셋 row = 칸 밀림 0(${shift})`).toBeLessThanOrEqual(1);
  expect(got && d && { inCell: got.inCell, abs: got.abs, near: Math.abs(d.dx) <= 4 && Math.abs(d.dy) <= 4 }, `★${tag} 칸 1 안 · absolute · 에셋 가운데 칸 기준 자리 = 놓기 직전 포인터 칸 기준 자리 ±4 ${JSON.stringify({ d, shift, got })}`).toEqual({ inCell: true, abs: true, near: true });
  expect(s.errs).toEqual([]);
}
test('R12a ★Free 출발 칸 1(자유 배치 칸) 빈 자리에 칸 «위» 캔버스 에셋 진짜 끌어 놓기 = 칸 기준 놓은 자리(absolute · 가운데 ±4)(덧 ⑤b · 잣대 갈음)', async ({ page }) => {
  await canvasAssetDrop(page, { where: 'above', tag: 'R12a' });
});
test('R12c ★대조 · 칸 «아래» 캔버스 에셋(빠져도 칸 밀림 0) 끌어 free 칸 1 = 칸 기준 놓은 자리 ±4', async ({ page }) => {
  await canvasAssetDrop(page, { where: 'below', tag: 'R12c' });
});
const scratchDrop = (page, p, opts) => page.evaluate(({ p, png, opts }) => { const b0 = new Set(document.querySelectorAll('#canvas .asset-block')); const kind = window.previewScratchDropAt(p.x, p.y); const ok = window.commitScratchDropAt(p.x, p.y, png, opts);
  if (ok) window.pushHistory?.('스크래치→섹션 변환'); const n = [...document.querySelectorAll('#canvas .asset-block')].filter((e) => !b0.has(e)); if (n[0]) n[0].id = n[0].id || 'A245_12b'; return { kind, ok, id: n[0]?.id || null, n: n.length }; }, { p, png: PNG12, opts });
test('R12b ★Free 출발 칸 1(자유 배치 칸) 빈 자리에 스크래치 그림 놓기 = 놓은 점 자리(absolute · 가운데 ±4)(덧 ⑤b)', async ({ page }) => {
  const { s, h, cell } = await freeCellScene(page);
  await still(page, h.id);
  const to = await emptyIn(page, cell, h.id);
  expect(to, '[전제] 칸 1 빈 자리 점(창 안 · 블럭 밖 · 임자 = 그 그리드)').toBeTruthy();
  const d = await scratchDrop(page, to, { width: 160, naturalWidth: 1, naturalHeight: 1 });   // 탑-b 판 (가) 261220 — 칸에 다 드는 작은 그림(스크래치 표시폭 160 + 원본 크기 = 부르는 자 scratch-pad 꼴 · 정사각 · ×1 원본 크기 빠져 160×780) · 큰 그림은 «틀 왼·위로 안 삐짐» 죔에 걸림 = K3
  const fit = await page.evaluate(({ id, cell }) => { const b = document.getElementById(id).getBoundingClientRect(), R = document.getElementById(cell).getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), cw: Math.round(R.width), ch: Math.round(R.height) }; }, { id: d.id, cell });
  expect(fit.w < fit.cw && fit.h < fit.ch, `[전제] 그림이 칸보다 작음 ${JSON.stringify(fit)}`).toBe(true);
  expect(d.ok && d.n === 1, `[전제] 놓기 됨 · 새 그림 하나 ${JSON.stringify(d)}`).toBe(true);
  await frames2(page); await still(page, h.id);
  const got = await landed(page, d.id, cell, to); console.log('#245 R12b', JSON.stringify({ to, d, got }));
  expect(got && { inCell: got.inCell, abs: got.abs, near: Math.abs(got.dx) <= 4 && Math.abs(got.dy) <= 4 }, `★R12b 칸 1 안 · absolute · 가운데 = 놓은 점 ±4 ${JSON.stringify(got)}`).toEqual({ inCell: true, abs: true, near: true });
  expect(s.errs).toEqual([]);
});
/* ★R13(탑-b 261220 · 미카사3 실앱 ✘ · ngopen 짐작 ⓐ): free 칸 스크래치 «첫 놓기» = 그림 뜬 뒤 가운데 = 놓은 점 ±4(화면 px) · 줌 20·50·100·200
   실앱 = 줌 20 첫 놓기 세로 −102(그림 400×250 · 기대 top 150 → 48 · 죔 아님) · 둘째 정확
   짐작 = scratch-pad onUp 이 장 <img> naturalWidth 를 그대로 넘김 → 막 보낸 장은 풀기 전 0 → applyAspectSync 건너뜀 → 기본 높이로 가운데 셈 → 그림 뜨며 짧아져 위로
   장면 = 진짜 끌기(scratch-pad 놓기 몸·아밍 그대로 · commitScratchDropAt 직접 부름 0):
     첫 = 새 장(새 data URL) 만든 뒤 장 img.src 를 «붙잡은 주소»(page.route 가 놓기 뒤에야 답함)로 갈아 놓는 순간 [전제] naturalWidth 0 — 풀림 빠르기 경주를 없앰
     둘째 = 같은 그림 새 장(이미 풀림 · [전제] naturalWidth 400) */
const HELD = 'http://held-245.test/img/';
const freshPng = (page) => page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 400; c.height = 250; const g = c.getContext('2d');
  g.fillStyle = `hsl(${Math.floor(Math.random() * 360)},70%,50%)`; g.fillRect(0, 0, 400, 250); g.fillStyle = '#fff'; g.fillText(String(Math.random()), 10, 20); return c.toDataURL('image/png'); });
/* 장 하나 — 화면 점 (sx, sy) 가 장 가운데가 되게 캔버스 좌표로 · 폭 400(그림 400×250) */
const IW = 160, IH = 100;   // 장 표시폭 160(그림 400×250 비율 그대로 · 줌 200 에서도 창·칸에 다 듦 · ×1 폭 400 = 줌 100·200 장이 창 밖)
const addItem = (page, src, id, sx, sy) => page.evaluate(async ({ src, id, sx, sy, IW, IH }) => { const sc = document.getElementById('canvas-scaler'), z = sc.getBoundingClientRect().width / sc.offsetWidth, pr = sc.getBoundingClientRect();
  await window._scratchAddAndSaveFx(src, Math.round((sx - pr.left) / z - IW / 2), Math.round((sy - pr.top) / z - IH / 2), IW, null, id); return !!document.querySelector(`#canvas-scaler .scratch-item[data-scratch-id="${id}"]`); }, { src, id, sx, sy, IW, IH });
/* 진짜 끌기: 장 가운데 누름 → 놓을 점 → 아밍 표시(가이드) 뜰 때까지 머묾(고정 대기 0) → 놓음 */
async function dragItem(page, id, p, beforeUp) {
  const from = await page.evaluate((id) => { const e = document.querySelector(`#canvas-scaler .scratch-item[data-scratch-id="${id}"]`), b = e.getBoundingClientRect(), x = Math.round(b.left + b.width / 2), y = Math.round(b.top + b.height / 2), t = document.elementFromPoint(x, y);
    return { x, y, own: !!t && !!t.closest(`.scratch-item[data-scratch-id="${id}"]`) }; }, id);
  expect(from.own, `[전제] 누를 점 임자 = 장 ${id} ${JSON.stringify(from)}`).toBe(true);
  const b0 = await page.evaluate(() => [...document.querySelectorAll('#canvas .asset-block')].map((e) => e.id));
  await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(from.x + 8, from.y + 8, { steps: 2 }); await page.mouse.move(p.x, p.y, { steps: 16 });
  const armed = await expect.poll(async () => { await page.mouse.move(p.x, p.y); return page.evaluate(() => !!document.querySelector('.sp2c-section-target, .sp2c-insert-indicator, .sp2c-badge, .sp2c-replace-target')); }, { timeout: 3000 }).toBe(true).then(() => true, () => false);
  const pre = beforeUp ? await beforeUp() : null;
  await page.mouse.up();
  return { b0, armed, pre };
}
const newAsset = (page, b0) => page.waitForFunction((b0) => [...document.querySelectorAll('#canvas .asset-block')].find((e) => !b0.includes(e.id))?.id || null, b0, { timeout: 5000 }).then((h) => h.jsonValue(), () => null);
async function settledAt(page, id, cell, p) {
  await expect.poll(() => page.evaluate(async (id) => { const e = document.getElementById(id), im = e?.querySelector('img'); if (!e || (im && !(im.complete && im.naturalWidth))) return false;
    const q = () => JSON.stringify(e.getBoundingClientRect()); const a = q(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return a === q(); }, id), { timeout: 5000 }).toBe(true);
  return landed(page, id, cell, p);
}
/* 줌 z 에서 칸 1 안 «그림 400×250 이 다 드는» 빈 점(캔버스 px 로 죔 밖 · 칸 블럭 밖 · 창 안) */
const fitPoint = (page, cell, host) => page.evaluate(({ cell, host, KEEP, IW, IH }) => { const k = document.getElementById(cell), R = k.getBoundingClientRect(), s = R.width / k.offsetWidth, W = k.offsetWidth, H = k.offsetHeight;
  const boxes = [...k.querySelectorAll('[class*="-block"]')].map((e) => e.getBoundingClientRect());
  for (const fy of [0.55, 0.5, 0.6, 0.45, 0.65, 0.4, 0.3, 0.7]) for (const fx of [0.62, 0.55, 0.7, 0.5, 0.45, 0.4, 0.3, 0.8]) { const cx = W * fx, cy = H * fy;
    if (cx - IW / 2 < 0 || cx + IW / 2 > W || cy - IH / 2 < 0 || cy + IH / 2 > H) continue;
    const x = Math.round(R.left + cx * s), y = Math.round(R.top + cy * s);
    if (y < KEEP.top || y > innerHeight - KEEP.bottom || x < 0 || x > innerWidth) continue;
    if (boxes.some((b) => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom)) continue;
    const e = document.elementFromPoint(x, y); if (e && document.getElementById(host).contains(e)) return { x, y, s: Math.round(s * 1000) / 1000 }; }
  return { miss: true, R: [R.left, R.top, R.width, R.height].map(Math.round), win: [innerWidth, innerHeight] }; }, { cell, host, KEEP, IW, IH });
for (const z of [20, 50, 100, 200]) {
  test(`R13 ★줌 ${z} · free 칸에 새 스크래치 장(img 풀기 전) 진짜 끌어 놓기 · 둘째(풀린 뒤) = 그림 뜬 뒤 가운데 = 놓은 점 ±4(덧 ⑤b · 미카사3)`, async ({ page }) => {
    const held = []; await page.route(HELD + '**', (r) => { held.push(r); });
    const { s, h, cell } = await freeCellScene(page);
    await page.evaluate(async () => window.initScratchPad?.(new URLSearchParams(location.search).get('project') || 'b245proj', window.state.currentPageId));   // 잼 URL 에 project 없음 = 스크래치 저장 0(#336 runi24 꼴) → 시험 프로젝트 id
    await page.evaluate((z) => { window.deselectAll(); window._activeFrame = null; window.applyZoom?.(z); }, z); await frames2(page);
    await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }), cell);
    await still(page, h.id);
    const p = await fitPoint(page, cell, h.id);
    expect(p && !p.miss, `[전제] 줌 ${z} 칸 1 안 그림이 다 드는 빈 점(창 안) ${JSON.stringify(p)}`).toBe(true);
    const png = await freshPng(page), sx = Math.round(page.viewportSize().width / 2), sy = p.y > page.viewportSize().height / 2 ? KEEP.top + Math.ceil(IH * z / 100 / 2) + 10 : page.viewportSize().height - KEEP.bottom - Math.ceil(IH * z / 100 / 2) - 10;
    /* 첫 — 새 장 · 장 img 를 붙잡은 주소로(놓기 뒤 답) */
    expect(await addItem(page, png, 'sp245a', sx, sy), '[전제] 장 A 생김').toBe(true);
    await page.evaluate((u) => { document.querySelector('#canvas-scaler .scratch-item[data-scratch-id="sp245a"] img').src = u; }, HELD + 'a.png');
    const d1 = await dragItem(page, 'sp245a', p, () => page.evaluate(() => document.querySelector('#canvas-scaler .scratch-item[data-scratch-id="sp245a"] img')?.naturalWidth ?? -1));
    held.forEach((r) => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from(png.split(',')[1], 'base64') })); held.length = 0;
    expect({ armed: d1.armed, nw0: d1.pre }, `[전제] 첫 놓기 = 아밍 뜸 · 놓는 순간 장 img naturalWidth 0 ${JSON.stringify(d1)}`).toEqual({ armed: true, nw0: 0 });
    const a1 = await newAsset(page, d1.b0); expect(a1, '[전제] 첫 놓기 = 새 에셋').toBeTruthy();
    const g1 = await settledAt(page, a1, cell, p);
    /* 둘째 — 첫 에셋 떼고(겹치면 교체 갈래) 같은 그림 새 장(풀림) */
    await page.evaluate((id) => document.getElementById(id).remove(), a1); await frames2(page);
    expect(await addItem(page, png, 'sp245b', sx, sy), '[전제] 장 B 생김').toBe(true);
    await page.waitForFunction(() => document.querySelector('#canvas-scaler .scratch-item[data-scratch-id="sp245b"] img')?.naturalWidth > 0);
    const d2 = await dragItem(page, 'sp245b', p, () => page.evaluate(() => document.querySelector('#canvas-scaler .scratch-item[data-scratch-id="sp245b"] img')?.naturalWidth ?? -1));
    expect({ armed: d2.armed, nw: d2.pre }, `[전제] 둘째 놓기 = 아밍 뜸 · 장 img 풀림 ${JSON.stringify(d2)}`).toEqual({ armed: true, nw: 400 });
    const a2 = await newAsset(page, d2.b0); expect(a2, '[전제] 둘째 놓기 = 새 에셋').toBeTruthy();
    const g2 = await settledAt(page, a2, cell, p);
    console.log(`#245 R13 z${z}`, JSON.stringify({ p, g1, g2 }));
    const ok = (g) => !!g && g.inCell && g.abs && Math.abs(g.dx) <= 4 && Math.abs(g.dy) <= 4;
    expect({ first: ok(g1), second: ok(g2) }, `★R13 줌 ${z} 첫(풀기 전)·둘째 놓기 = 칸 안 · absolute · 그림 뜬 뒤 가운데 = 놓은 점 ±4 ${JSON.stringify({ g1, g2 })}`).toEqual({ first: true, second: true });
    expect(s.errs).toEqual([]);
  });
}
test('K3 [지킴 · 죔] Free 출발 칸 1 위쪽 점에 큰 스크래치 그림 = 칸 안 · absolute · top 0(틀 위로 안 삐짐 · _placeInFreeFrame·#373 R3 규약)', async ({ page }) => {
  const { s, h, cell } = await freeCellScene(page);
  await still(page, h.id);
  const to = await emptyIn(page, cell, h.id, [0.08, 0.12, 0.16]);
  expect(to, '[전제] 칸 1 위쪽 빈 자리 점').toBeTruthy();
  const d = await scratchDrop(page, to, {});
  expect(d.ok && d.n === 1, `[전제] 놓기 됨 · 새 그림 하나 ${JSON.stringify(d)}`).toBe(true);
  await frames2(page); await still(page, h.id);
  const got = await landed(page, d.id, cell, to);
  const big = await page.evaluate(({ id, p }) => { const b = document.getElementById(id).getBoundingClientRect(); return b.height / 2 > p.y - document.getElementById(id).parentElement.getBoundingClientRect().top; }, { id: d.id, p: to });
  console.log('#245 K3', JSON.stringify({ to, d, got, big }));
  expect(big, '[전제] 그림 반 높이 > 점~칸 위 = 가운데 두면 위로 삐짐').toBe(true);
  expect(got && { inCell: got.inCell, abs: got.abs, top: got.top }, `K3 칸 안 · absolute · top 0 죔 ${JSON.stringify(got)}`).toEqual({ inCell: true, abs: true, top: '0px' });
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
/* ★R14(현빈 확정 · 탑-b 261220 · ngopen 6e603c06c 짚음): 칸 Fill 색 칸 = 칸에 칠이 있을 때(옛 Fill 규약 «투명 = ＋ 만») → ② 뒤엔 ＋ 칸이 프레임 칠을 받아 색 칸 보임 = 같은 뿌리
   언제부터(×1 인텔): 맨 새 그리드 투명 칸 = ng d395b56bb·e1b1f3b33 둘 다 Fill 절 = ＋ 만(색 칸 0) = #245 전부터의 옛 규약 · #245 탓 아님
   R14 = 칠한 프레임(#EFEFEF · 패널 진짜) 아래 ＋ → 칸 1 진짜 클릭 고름(그리드 → 같은 칸 빈 자리) → Fill 색 칸(#ss-bg-hex) 보임 → 그 칸으로 #DDDDDD = 그 칸 data-bg 만 바뀜
   K4(지킴) = 칠 없는 프레임 ＋ → 칸 고름 → Fill = ＋ 만(색 칸 0 · 옛 규약) */
async function pickPlusCell(page, host, cell) {
  const p = await emptyIn(page, cell, host); expect(p, '[전제] 칸 빈 자리 점(창 안 · 임자 = 그 그리드)').toBeTruthy();
  for (let i = 0; i < 3; i++) {
    const at = await page.evaluate(() => window._activeFrame?.id || null); if (at === cell) break;
    await page.mouse.click(p.x, p.y); await frames2(page); await frames2(page);
  }
  expect(await page.evaluate(() => window._activeFrame?.id || null), '[전제] 칸 고름(그리드 → 같은 칸 둘째 진짜 클릭 · ≤3)').toBe(cell);
}
const hexField = (page) => page.evaluate(() => { const e = document.querySelector('#panel-right #ss-bg-hex'); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'center' });
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, o = document.elementFromPoint(x, y); return { x, y, own: o === e || e.contains(o) }; });
async function cellHex(page) { let h = null; for (const k of ['design', 'component']) { await rpTab(page, k); await frames2(page); h = await hexField(page); if (h) break; } return h; }
async function plusCell(page, paint) {
  const s = await scene(page, false);
  if (paint) await paintPanel(page, s.f, 'EFEFEF');
  await plusDown(page, s, '칸', 'bottom');
  const h = await hostAt(page); expect(h, '[전제] ＋ 뒤 새 그리드 호스트').toBeTruthy();
  const cell = await page.evaluate((id) => { const k = window.readFrameGrid(document.getElementById(id)).cells.find((x) => x.r === 0 && x.c === 0).el; k.id = k.id || 'C245_14'; return k.id; }, h.id);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  await pickPlusCell(page, h.id, cell);
  return { s, h, cell };
}
test('R14 ★칠한 프레임 아래 ＋ 뒤 칸 고름 → Fill 색 칸 보임 · 그 칸으로 칠 = 그 칸 data-bg 만 바뀜', async ({ page }) => {
  const { s, h, cell } = await plusCell(page, true);
  const hex = await cellHex(page);
  const fill = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section')].filter((x) => x.getClientRects().length).map((x) => x.dataset.title || x.dataset.sec).join(','));
  console.log('#245 R14', JSON.stringify({ hex, fill }));
  expect(hex && hex.own, `★R14 칸 Fill 색 칸(#ss-bg-hex) 보임 · 점 임자 = 그 칸(보이는 절 ${fill})`).toBe(true);
  await page.mouse.click(hex.x, hex.y); await page.keyboard.press('Meta+a'); await page.keyboard.type('DDDDDD'); await page.keyboard.press('Enter'); await frames2(page);
  const got = await bgOf(page, h.id); console.log('#245 R14 after', JSON.stringify(got));
  const mine = await page.evaluate((id) => { const e = document.getElementById(id); return { bg: (e.dataset.bg || '').toLowerCase(), css: getComputedStyle(e).backgroundColor }; }, cell);
  expect({ mine, others: got.cells.filter((_, i) => i > 0).map((k) => (k.bg || '').toLowerCase()) }, '★R14 그 칸 data-bg = #dddddd · 다른 칸 그대로(#efefef)')
    .toEqual({ mine: { bg: '#dddddd', css: 'rgb(221, 221, 221)' }, others: got.cells.slice(1).map(() => '#efefef') });
  expect(s.errs).toEqual([]);
});
/* ★지디 판 (가) 261220(뜻 바뀜): ② data-bg 키 있으면 다 칸으로(기본 흰·회색 포함) · ① 투명 Fill = 공용 «＋» 꼴 그대로
   → 옛 K4 «투명 ＋ 칸 = Fill ＋ 만»·초안 K5 «안 보이는 배경 안 옮김» 걷음
   R16 진짜 투명 칸(새 그리드 맨 칸 · data-bg 키 없음/transparent) = Fill 머리 ＋ 만 · 잣대 = 같은 페이지 투명 프레임 Fill 실측 꼴과 같음
   R17 기본 흰 새 프레임(칠 안 함 · makeFrameBlock 기본 #ffffff 키) 아래 ＋ = 칸 둘 #ffffff · 호스트 투명 · 칸 고름 = Fill 색 칸 보임 · R17b 손 흰 칠(Fill hex FFFFFF)도 같음 */
const NG = require('./_ng-clip-scene.js');   // R16 맨 새 그리드 장면
const fillSig = async (page) => { for (const k of ['design', 'component']) { await rpTab(page, k); await frames2(page);
  const g = await page.evaluate(() => { const vis = (q) => { const e = document.querySelector('#panel-right ' + q); return !!e && !!e.getClientRects().length; };
    const add = document.querySelector('#panel-right #ss-fill-add'); if (!vis('#ss-fill-add') && !vis('#ss-bg-hex')) return null;
    return { add: vis('#ss-fill-add') ? add.getAttribute('aria-label') : null, hex: vis('#ss-bg-hex'), toggle: vis('#ss-fill-toggle') }; });
  if (g) return { tab: k, ...g }; } return null; };
async function refFrameSig(page) {   // 잣대 = 투명 프레임(data-bg transparent) Fill 절 · 고름·투명 만들기는 앱 문(잣대 잼일 뿐 · 본 단언 아님)
  const ref = await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameBlock({}); const f = [...sec.querySelectorAll('.frame-block')].filter((x) => !x.closest('[data-layout="grid"]') && !x.dataset.gridCell).pop(); f.id = 'F245_ref';
    f.dataset.bg = 'transparent'; f.style.backgroundColor = 'transparent';
    window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); return { id: f.id, bg: f.dataset.bg, css: getComputedStyle(f).backgroundColor }; });
  await frames2(page);
  const sig = await fillSig(page);
  await page.evaluate((id) => { document.getElementById(id).remove(); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); }, ref.id); await frames2(page);
  return { ref, sig };
}
test('R16 ★진짜 투명 칸(새 그리드 맨 칸) 고름 → Fill 머리 ＋ 만 = 투명 프레임 Fill 과 같은 공용 꼴', async ({ page }) => {
  const s = await NG.scene(page);
  const r = await refFrameSig(page); console.log('#245 R16 ref', JSON.stringify(r));
  expect(r.sig && { add: !!r.sig.add, hex: r.sig.hex }, `[전제] 투명 프레임 Fill = 머리 ＋ 만(실측 ${JSON.stringify(r)})`).toEqual({ add: true, hex: false });
  const k0 = await page.evaluate((c) => document.getElementById(c).dataset.bg ?? null, s.cells[2]);
  expect(k0 == null || /^transparent$/i.test(k0), `[전제] 칸 2·1 칠 키 없음/transparent(${k0})`).toBe(true);
  await NG.pickCell(page, s, 2);
  const sig = await fillSig(page); console.log('#245 R16 cell', JSON.stringify(sig));
  expect(sig && { add: sig.add, hex: sig.hex, toggle: sig.toggle }, `★R16 투명 칸 Fill = 투명 프레임 Fill 꼴(머리 ＋ 만) ${JSON.stringify({ ref: r.sig, cell: sig })}`).toEqual({ add: r.sig.add, hex: r.sig.hex, toggle: r.sig.toggle });
  expect(s.errs).toEqual([]);
});
async function r17(page, s, tag) {
  const k0 = await page.evaluate((f) => (document.getElementById(f).dataset.bg ?? null), s.f);
  expect((k0 || '').toLowerCase(), `[전제] 프레임 data-bg 키 = #ffffff(${k0})`).toBe('#ffffff');
  await plusDown(page, s, '칸', 'bottom');
  const h = await hostAt(page); expect(h, '[전제] ＋ 뒤 새 그리드 호스트').toBeTruthy();
  const c1 = await bgOf(page, h.id); console.log(`#245 ${tag}`, JSON.stringify(c1));
  expect({ host: clearBg(c1), cells: c1.cells.map((k) => (k.bg || '').toLowerCase()) }, `★${tag} 칸 둘 #ffffff 키 · 호스트 투명 ${JSON.stringify(c1)}`).toEqual({ host: true, cells: c1.cells.map(() => '#ffffff') });
  const cell = await page.evaluate((id) => { const k = window.readFrameGrid(document.getElementById(id)).cells.find((x) => x.r === 0 && x.c === 0).el; k.id = k.id || 'C245_17'; return k.id; }, h.id);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  await pickPlusCell(page, h.id, cell);
  const hx = await cellHex(page); console.log(`#245 ${tag} hex`, JSON.stringify(hx));
  expect(!!(hx && hx.own), `★${tag} 칸 고름 = Fill 색 칸 보임`).toBe(true);
}
test('R17 ★기본 흰 새 프레임(칠 안 함 · 기본 #ffffff 키) 아래 ＋ = 칸 둘 #ffffff · 호스트 투명 · 칸 Fill 색 칸 보임', async ({ page }) => {
  const s = await scene(page, false);
  await r17(page, s, 'R17');
  expect(s.errs).toEqual([]);
});
test('R17b ★손으로 흰 칠(Fill hex FFFFFF) 프레임 아래 ＋ = 칸 둘 #ffffff · 호스트 투명 · 칸 Fill 색 칸 보임', async ({ page }) => {
  const s = await scene(page, false);
  await pick(page, s.f); await rpTab(page, 'design');
  let hx = await hexField(page);
  if (!hx) { const b = await page.evaluate(() => { const e = document.querySelector('#panel-right #ss-fill-add'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    expect(b, '[전제] 프레임 Fill ＋ 있음').toBeTruthy(); await page.mouse.click(b.x, b.y); await frames2(page); hx = await hexField(page); }
  expect(hx && hx.own, '[전제] 프레임 Fill 색 칸 보임').toBe(true);
  await page.mouse.click(hx.x, hx.y); await page.keyboard.press('Meta+a'); await page.keyboard.type('FFFFFF'); await page.keyboard.press('Enter'); await frames2(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  await r17(page, s, 'R17b');
  expect(s.errs).toEqual([]);
});
/* ★R15b(ngopen 6e603c06c 짚음 · 탑-b 261220): 프레임 ★그림 배경(Fill 칩 고르개 Image 탭 · 파일 고르기 진짜 · 시험 그림) → 아래 ＋ = 칸 둘 다 그 그림 보임 · 호스트 그림 0 · ⌘Z 한 번 = 처음 */
const PNG8 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC', 'base64');
test('R15b ★그림 배경 프레임 아래 ＋ = 칸 둘 다 그 그림 · 호스트 그림 0 · ⌘Z 한 번 = 처음', async ({ page }) => {
  const s = await scene(page, false);
  await pick(page, s.f); await rpTab(page, 'design');
  const sw = page.locator('#panel-right #ss-bg-color').locator('xpath=..'); await sw.scrollIntoViewIfNeeded(); await sw.click();
  await expect(page.locator('.goya-cp-popover'), '[전제] Fill 칩 고르개 열림').toBeVisible();
  await page.locator('.goya-cp-tab[data-tab="image"]').click();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-el="imgZone"]')]);
  await chooser.setFiles({ name: 'r245.png', mimeType: 'image/png', buffer: PNG8 });
  await page.waitForFunction((f) => !!document.getElementById(f).dataset.bgImg, s.f);
  await page.keyboard.press('Escape'); await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const img0 = await page.evaluate((f) => document.getElementById(f).dataset.bgImg, s.f);
  const sv0 = await saved(page);
  await plusDown(page, s, '칸', 'bottom');
  const h = await hostAt(page); expect(h, '[전제] ＋ 뒤 새 그리드 호스트').toBeTruthy();
  const st = await page.evaluate(({ id, img0 }) => { const e = document.getElementById(id), g = window.readFrameGrid(e);
    const one = (x) => ({ key: x.dataset.bgImg === img0, css: /url\(/.test(getComputedStyle(x).backgroundImage), layer: !!x.querySelector(':scope > .sec-bg-clip') });
    return { host: one(e), cells: g.cells.sort((a, b) => (a.r - b.r) || (a.c - b.c)).map((k) => one(k.el)) }; }, { id: h.id, img0 });
  console.log('#245 R15b', JSON.stringify(st));
  expect({ host: st.host.key || st.host.css, cells: st.cells.map((k) => k.key && k.css) }, `★R15b 칸 둘 다 그 그림(키·화면) · 호스트 그림 0 ${JSON.stringify(st)}`).toEqual({ host: false, cells: st.cells.map(() => true) });
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  const noDrag = (t) => t.replace(/\sdraggable=\\?"[^"\\]*\\?"/g, '');
  expect({ host: await hostAt(page), img: await page.evaluate((f) => document.getElementById(f)?.dataset.bgImg === undefined ? null : true, s.f), bytes: noDrag(await saved(page)) === noDrag(sv0) }, '★R15b ⌘Z 한 번 = 처음(프레임 그림 그대로)')
    .toEqual({ host: null, img: true, bytes: true });
  expect(s.errs).toEqual([]);
});
