/* ng-cell-paste-clip-panel-98-red-b — 0.9.16 98 NEWGRID-CELL-PASTE-CLIP-PANEL-SHOWS-OFF-01 빨 먼저(지디 GO · 탑-b 261226 · imac-탑-b-빨 · 앱 0 · 바탕 tp/0916-newgrid-fixes 45baf82b7)
 *   원문(미카사3 실앱): 새 그리드 칸 A(면별 테두리 · Clip content 켬 · 자식이 칸 밖 260px 넘침) 복사 → 칸 B 붙임 → B 고르면 패널 «Clip content» 꺼짐으로 보임
 *     · 저장 키 clipContent=true · B overflow=clip · 캔버스 실제 잘림(그림·키 맞음 · 패널 표시만 틀림)
 *   ★설계 안 받음 — 겉 행동만 · 패널 칸·꼴 = 바탕 판 실측(인텔 살핌 판: 칸 패널 Design #ss-clip-toggle «Clip content» · Stroke «Per-side weight» #ss-stroke-sides-btn → Custom → #ss-stroke-w-top/right/bottom/left)
 *   차림 = _ng-clip-scene 2×2(칸 A 글 tA · 칸 B 글 tB) → 칸 A 진짜 고름(그리드 → 칸 빈 자리 · f8 #449 길) → Clip content 진짜 누름 · 면별 굵기 6/1/3/2 · 테두리색 FF0000(패널 fill)
 *     → 칸 A 에 에셋 aWide(폭 = 칸 + 260 · style.width = 손잡이 키 · ng-110·355 같은 손 · 100/102 뒤 켬(키 없음) = 줄임 유지라 넘침 합은 로그로만)
 *   복사·붙이기 = ClipboardEvent 합성(_ng-clip-scene · 진짜 ⌘ 키 0 · 시스템 클립보드 0) · 칸 B 찾기 = 꼴(그리드 칸 r0 c1 · id 안 믿음)
 *   R1 ★A copy → B 고르고 paste → 고른 채(붙인 직후 · 고른 것 = B) 패널 Clip content 칸 값 = B 의 clipContent 키(켬) — [전제] B 키 = A(100/102 뒤 키 없음 = 켬 · 옛 'true') · overflow = A(clip|hidden) · 면별 6/1/3/2 · (잘림 = 이 시험 밖 · ng-110/355 몫)
 *   K1 [대조] B 놓고 다시 고름 = 패널 켬(바탕 실측: 다시 고르면 맞음 · 붙인 직후만 틀림)
 *   R2 ★그 뒤 A 다시 고름 = 패널 켬(A 키 'true' → 100/102 뒤 키 없음)
 *   G1 [지킴] clip 끈 칸(100 뒤: 새 칸 처음 켬 → 한 번 누름 = 끔 'false' · 옛 #110 = 키 지움) 복사·붙임 → 붙인 직후·다시 고름 = 패널 꺼짐 · B 키·overflow = A 와 같음(끈 그대로) · A 키·overflow 무변
 *   G2 [지킴] 옛→새 바꾼 칸(data-gf-cell + 키 'false' · ng-110 R5 꼴 · overflow visible) 복사·붙임 → 붙인 직후·다시 고름 = 패널 꺼짐 · B 키 false · visible = A
 *   ★잘림(자식이 칸 밖에서 잘리나) = 이 시험 밖 · ng-110/355 몫 — 여기선 패널 표시 = 칸 키·computed overflow 만 잼
 *   ★100/102 맞춤(blk69″ · 지디 판 261228 · 탑-b · 앱 0): 새 칸 키 없음 = 켬(패널 처음 켬) · 누름 = 끔 'false' · 다시 누름 = 켬 = 키 지움
 *     → 켬 칸 A = 끔 → 다시 켬(키 없음) · R1·K1·R2 는 B 를 먼저 끔('false')으로 둬 «붙이기 전 B 패널(끔)이 남음» 을 계속 잡음 · G1 끔 = 'false'(B 처음 켬 → 남으면 켬으로 보임)
 * 진짜 클릭 · ⌘ 키 0(값 = fill) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, clip } = require('./_ng-clip-scene.js');

const OVER = 260;
async function tab(page, k) { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await frames2(page); } }
/* 칸 고름 = 실앱 꼴(칸 빈 자리 첫 클릭 = 그리드 · 둘째 = 칸 · _ng-clip-scene pickHost 와 같은 뜻) — 두 클릭 다 «빈 자리»(85%·80%) · 가운데는 칸 안 에셋이 받을 수 있음(첫 판) */
async function pickCellEmpty(page, s, cellId) {
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const p = await page.evaluate((id) => { const R = document.getElementById(id).getBoundingClientRect(); return { x: Math.round(R.left + R.width * 0.85), y: Math.round(R.top + R.height * 0.8) }; }, cellId);
  const own = () => page.evaluate(({ p, id, host }) => { const e = document.elementFromPoint(p.x, p.y); return { ok: !!e && !e.closest('.text-block, .asset-block') && [id, host].some((i) => { const t = document.getElementById(i); return t && (t === e || t.contains(e)); }), at: e ? (e.id || String(e.className).slice(0, 40)) : null }; }, { p, id: cellId, host: s.host });
  let o = await own(); expect(o.ok, `[전제] 칸 ${cellId} 빈 자리 점 임자(${o.at})`).toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((h) => window._activeFrame?.id === h, s.host), '[전제] 첫 클릭 = 그리드').toBe(true);
  o = await own(); expect(o.ok, `[전제] 둘째 클릭 점 임자(${o.at})`).toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((c) => window._activeFrame?.id === c && !document.querySelector('#canvas .text-block.selected, #canvas .asset-block.selected'), cellId), `[전제] 칸 ${cellId} 고름(글·에셋 안 고름)`).toBe(true);
}
/* 칸 B 먼저 끔('false') — 붙이기 전 B 패널 = 끔 → 붙인 뒤 다시 안 그리면(98 결함) 끔이 남아 보임 */
async function offCell(page, s, id) {
  await pickCellEmpty(page, s, id); await tab(page, 'design');
  const tg = page.locator('#ss-clip-toggle'); expect(await tg.isChecked(), `[전제] ${id} 키 없음 = 패널 켬(100)`).toBe(true);
  await tg.click(); await frames2(page);
  expect(await page.evaluate((i) => document.getElementById(i).dataset.clipContent ?? null, id), `[전제] ${id} 끔 = 'false'`).toBe('false');
  await unpick(page);
}
const unpick = async (page) => { await page.evaluate(() => { document.activeElement?.blur?.(); window.deselectAll(); window._activeFrame = null; }); await frames2(page); };
const setNum = async (page, sel, v) => { const f = page.locator(sel); await expect(f, `[전제] ${sel} 보임`).toBeVisible(); await f.fill(String(v)); await f.press('Enter'); await frames2(page); };
/* 칸 A 꾸밈: Clip content(켬 · on=false 면 켬 → 다시 눌러 끔) · 면별 6/1/3/2 · 색 FF0000 · 에셋 aWide 폭 = 칸 + OVER */
async function dressA(page, s, on, conv = false) {
  const A = s.cells[0];
  /* conv = 옛→새 바꾼 칸 꼴(data-gf-cell 표식 + 키 'false' · ng-110 R5 와 같은 손 = 옛 문서 흉내) — 토글 안 누름 */
  if (conv) await page.evaluate((id) => { const b = document.getElementById(id); b.dataset.gfCell = '{}'; b.dataset.clipContent = 'false'; window.clearHistory?.(); window.pushHistory?.(); }, A);
  await pickCellEmpty(page, s, A); await tab(page, 'design');
  const tg = page.locator('#ss-clip-toggle');
  if (!conv) { expect(await tg.isChecked(), '[전제] 새 칸 키 없음 = 패널 Clip content 켬(100)').toBe(true); await tg.click(); await frames2(page); if (on) { await tg.click(); await frames2(page); } }
  /* 100/102: 끔 = 'false' · 다시 켬 = 키 지움(키 없음 = 켬) · conv = 'false'(토글 안 누름) */
  const key = await page.evaluate((id) => document.getElementById(id).dataset.clipContent ?? null, A);
  expect(on && !conv ? key === null : key === 'false', `[전제] A clipContent 키 ${key}`).toBe(true);
  await setNum(page, '#ss-border-w-num', 2);
  await page.locator('#ss-stroke-sides-btn').click(); await frames2(page);
  await page.locator('#ss-stroke-sides-edges [data-edge-preset="custom"]').click(); await frames2(page);
  for (const [side, v] of [['top', 6], ['right', 1], ['bottom', 3], ['left', 2]]) await setNum(page, `#ss-stroke-w-${side}`, v);
  await setNum(page, '#ss-border-hex', 'FF0000');
  await unpick(page);
  /* 자식 = 칸 A 에 에셋 aWide(넘침 합은 로그로만 · 잘림 = ng-110/355 몫) · 폭 = 칸 폭 + OVER(앱 손잡이와 같은 키 style.width px · ng-110 · frame-grid-355 와 같은 손) */
  /* 칸 A 글 tA 는 뺌(장면 몫 · 원문 칸 A = 넘친 자식만) — 에셋 낮게(24) 위에 둬 가운데·85%/80% 빈 자리 클릭이 에셋에 안 닿게(첫 판: 첫 클릭이 에셋을 고름) */
  await page.evaluate(({ A, OVER, sec }) => { const c = document.getElementById(A); document.getElementById('tA')?.remove(); window.deselectAll(); window.selectSection(document.getElementById(sec)); window._activeFrame = c; window.addAssetBlock({});
    const ab = [...c.querySelectorAll('.asset-block')].pop(); ab.id = 'aWide'; ab.style.maxWidth = 'none'; ab.style.width = (c.offsetWidth + OVER) + 'px'; ab.style.height = '24px';
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; }, { A, OVER, sec: s.sec });
  await settle(page);
  const m = await look(page, A);
  const aw = await page.evaluate(() => { const a = document.getElementById('aWide'); return { ow: a.offsetWidth, st: a.style.width, mw: getComputedStyle(a).maxWidth }; });
  /* 켬(키 없음) = 자름 + 줄임 유지(102) → 자식이 칸 안으로 줄어 넘침이 안 생김 = 이 장면에서 «잘렸나» 는 못 잼 → 넘침·밖 보임은 재기만(로그)
     · 켬의 실제 그림은 computed overflow 로 잼(clip|hidden · visible 이면 키 없음 = 켬이 그림에 안 먹은 것) · 끔은 재기만 */
  if (on) expect(['clip', 'hidden'].includes(m.ov), `[전제] A 켬(키 없음) = 칸 computed overflow ${m.ov}(clip|hidden 바람) · 넘침 합 ${m.over}px · 밖 보임 ${m.seenOutside} · aWide ${JSON.stringify(aw)}`).toBe(true);
  expect(m.sides, '[전제] A 면별 굵기').toEqual(['6px', '1px', '3px', '2px']);
  return m;
}
/* 칸 꼴 — 키 · overflow · 면별 굵기 · 자식 칸 밖 넘침 합(왼+오른 · 레이아웃 px · 에셋이 가운데라 양쪽 131/131 = 첫 판) · 칸 오른끝 밖 점에 자식이 보이나 */
const look = (page, id) => page.evaluate((id) => {
  const c = document.getElementById(id); if (!c) return null; const cs = getComputedStyle(c), R = c.getBoundingClientRect(), k = R.width / c.offsetWidth;   /* 화면 px ÷ 배율 = 레이아웃 px(첫 판: 650 에셋이 화면 131) */
  const kids = [...c.querySelectorAll('.asset-block')]; const right = Math.max(...kids.map((k) => k.getBoundingClientRect().right), R.right), left = Math.min(...kids.map((k) => k.getBoundingClientRect().left), R.left);
  const t = kids[0], tr = t ? t.getBoundingClientRect() : null;
  const at = tr ? document.elementFromPoint(Math.min(R.right + 8, innerWidth - 2), tr.top + tr.height / 2) : null;
  return { clip: c.dataset.clipContent ?? null, ov: cs.overflowX, sides: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
    over: Math.round((right - R.right + R.left - left) / k), seenOutside: !!(at && t && t.contains(at)) };
}, id);
const cellAt = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const g = window.readFrameGrid(document.getElementById(host)); const k = g.cells.find((x) => x.r === r && x.c === c); return k ? k.el.id : null; }, { host, r, c });
const panelClip = async (page) => { await tab(page, 'design'); return page.evaluate(() => { const e = document.getElementById('ss-clip-toggle'); return e && e.getClientRects().length ? e.checked : null; }); };

async function copyAtoB(page, s) {
  await pickCellEmpty(page, s, s.cells[0]); await clip(page, 'copy');
  await pickCellEmpty(page, s, s.cells[1]); await clip(page, 'paste'); await settle(page); await frames2(page);
  const B = await cellAt(page, s.host, 0, 1);
  /* 붙인 직후 = 고른 채(사람 길: 칸 B 고르고 붙임 → 그대로 패널 봄) — 그때 패널 Clip content */
  const now = await page.evaluate((B) => ({ active: window._activeFrame?.id || null, isB: window._activeFrame?.id === B, key: document.getElementById(B)?.dataset.clipContent ?? null, sel: [...document.querySelectorAll('#canvas .selected')].map((e) => e.id || e.className.slice(0, 30)) }), B);
  const nowPanel = await panelClip(page);
  console.log('#98 paste-now', JSON.stringify({ B, now, nowPanel }));
  await unpick(page);
  expect(B, '[전제] 붙인 뒤 칸 r0 c1').not.toBeNull();
  return { B, now, nowPanel };
}

test('R1 ★칸 A(면별 테두리 · Clip 켬 · 넓은 자식) copy → 칸 B 고르고 paste → 고른 채 B = 패널 Clip content 켬(= B 키)', async ({ page }) => {
  const s = await scene(page);
  const a = await dressA(page, s, true); await offCell(page, s, s.cells[1]);
  const { B, now, nowPanel } = await copyAtoB(page, s);
  const b = await look(page, B);
  console.log('#98 R1', JSON.stringify({ B, now, nowPanel, a, b }));
  /* 넘침 합·밖 보임은 안 맞댐 — 102 줄임 유지라 둘 다 0 이면 늘 참(뜻 없음 · 위 로그로만) · ov = A(dressA 가 clip|hidden 박음) */
  expect({ clip: b.clip, ov: b.ov, sides: b.sides }, '[전제] 붙은 B = A(키 없음 = 켬 · overflow clip|hidden · 면별 6/1/3/2)(원문: 그림·키 맞음)')
    .toEqual({ clip: null, ov: a.ov, sides: ['6px', '1px', '3px', '2px'] });
  expect({ isB: now.isB, key: now.key }, '[전제] 붙인 직후 고른 것 = B · B 키 없음(= A · 켬)').toEqual({ isB: true, key: null });
  expect(nowPanel, `★붙인 직후 B 고른 채 패널 Clip content = B 키(${now.key})`).toBe(true);
  expect(s.errs).toEqual([]);
});

test('K1 [대조] 붙인 뒤 B 놓고 다시 고름 = 패널 Clip content 켬(= B 키)', async ({ page }) => {
  const s = await scene(page);
  await dressA(page, s, true); await offCell(page, s, s.cells[1]);
  const { B } = await copyAtoB(page, s);
  await pickCellEmpty(page, s, B);
  expect(await panelClip(page), 'K1 B 다시 고름 패널 켬').toBe(true);
  expect(s.errs).toEqual([]);
});

test('R2 ★붙인 뒤 A 다시 고름 = 패널 Clip content 켬(= A 키)', async ({ page }) => {
  const s = await scene(page);
  await dressA(page, s, true); await offCell(page, s, s.cells[1]);
  const { B } = await copyAtoB(page, s);
  await pickCellEmpty(page, s, B); await unpick(page);
  const a = await look(page, s.cells[0]);
  expect(a.clip, '[전제] A 키 없음(= 켬) 그대로').toBe(null);
  await pickCellEmpty(page, s, s.cells[0]);
  expect(await panelClip(page), '★A 다시 고름 패널 Clip content 켬').toBe(true);
  expect(s.errs).toEqual([]);
});

test('G1 [지킴] Clip 끈 칸 A copy → B paste → B 고름 = 패널 꺼짐 · B 키·자름 = A 와 같음 · A 무변', async ({ page }) => {
  const s = await scene(page);
  const a0 = await dressA(page, s, false);
  const { B, nowPanel } = await copyAtoB(page, s);
  const a1 = await look(page, s.cells[0]), b = await look(page, B);
  expect(nowPanel, 'G1 붙인 직후 B 고른 채 패널 꺼짐').toBe(false);
  console.log('#98 G1', JSON.stringify({ a0, a1, b }));
  expect({ a: [a1.clip, a1.ov, a1.seenOutside], b: [b.clip, b.ov] }, 'G1 키·자름: A 무변 · B = A').toEqual({ a: [a0.clip, a0.ov, a0.seenOutside], b: [a0.clip, a0.ov] });
  await pickCellEmpty(page, s, B);
  expect(await panelClip(page), 'G1 B 고름 패널 Clip content 꺼짐').toBe(false);
  await pickCellEmpty(page, s, s.cells[0]);
  expect(await panelClip(page), 'G1 A 고름 패널 꺼짐 그대로').toBe(false);
  expect(s.errs).toEqual([]);
});

test('G2 [지킴] 옛→새 바꾼 칸(키 false · 넘침 보임) A copy → B paste → 붙인 직후·다시 고름 = 패널 꺼짐 · B 키 false · overflow visible = A', async ({ page }) => {
  const s = await scene(page);
  const a0 = await dressA(page, s, false, true);
  expect([a0.clip, a0.ov], '[전제] A = 키 false · computed overflow visible(ng-110 R5 꼴)').toEqual(['false', 'visible']);
  const { B, nowPanel } = await copyAtoB(page, s);
  const a1 = await look(page, s.cells[0]), b = await look(page, B);
  console.log('#98 G2', JSON.stringify({ a0, a1, b, nowPanel }));
  expect(nowPanel, 'G2 붙인 직후 B 고른 채 패널 꺼짐').toBe(false);
  expect({ a: [a1.clip, a1.ov], b: [b.clip, b.ov] }, 'G2 키·자름: A 무변 · B = A(false · visible)').toEqual({ a: ['false', 'visible'], b: ['false', 'visible'] });
  await pickCellEmpty(page, s, B);
  expect(await panelClip(page), 'G2 B 다시 고름 패널 꺼짐').toBe(false);
  expect(s.errs).toEqual([]);
});
