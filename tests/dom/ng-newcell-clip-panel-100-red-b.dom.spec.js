/* ng-newcell-clip-panel-100-red-b — 0.9.16 100행 NEWGRID-NEWCELL-CLIP-PANEL-OFF-CANVAS-CLIPS-01 빨 먼저(지디 GO · 탑-b 261226 · imac-탑-b-빨 · 앱 0 · 바탕 98 고침 가지 ae92a718c)
 *   원문(지디 판): 새 그리드 새 칸(Clip content 키 없음) = 캔버스에서 넘친 자식 잘림 = 맞음(Figma 프레임 기본 켬) · 패널 Clip content 칸 끔으로 보임 = 틀림 → 키 없으면 켬으로 보여야
 *   ★설계 안 받음 — 겉 행동만 · 옛 값 = 바탕 판 실측(#98 살핌 판: 새 칸 키 없음 · computed overflow clip · #ss-clip-toggle 끔 · 한 번 누름 = 'true' · 다시 누름 = 키 지움)
 *   차림 = _ng-clip-scene 2×2 · 칸 A 글 tA 뺌 → 칸 A 에 에셋 aWide(폭 = 칸 + 260 · style.width = 손잡이 키 · max-width none · ng-110·355·#98 같은 손)
 *   칸 고름 = 칸 빈 자리(85%·80%) 진짜 클릭 둘(첫 = 그리드 · 둘째 = 칸 · #98 같은 길) · 토글 = #ss-clip-toggle 진짜 클릭 · ⌘ 키 0 · 고정 대기 0
 *   R1 ★새 칸(키 없음) 고름 → 패널 Clip content 켬 — [전제] 키 없음 · overflow clip · 넘친 자식 칸 밖에 안 보임(잘림)
 *   R2 ★그 칸 Clip 끔(누름) → 패널 끔 · 캔버스 안 잘림(overflow visible · 칸 밖에 자식 보임) · 다시 누름 → 패널 켬 · 잘림
 *   R3 ★키 없는 옛 저장(칸 clipContent 키 없음) 열기(serializeProject → 캔버스 비움 → applyProjectData) → 칸 고름 패널 켬
 *   R4 ★(지디 ⓑ ⑥) 새 칸 끔 → 저장 → 다시 열기 = 끔 유지(패널 끔 · overflow visible · 칸 밖 보임) — ⑤⑦ = R2
 *   ※ 바탕에선 R2·R4 도 빨(지금 새 칸 «끔» 누름이 먹지 않음: 패널이 끔으로 보여 누르면 'true' = 켬 — 바탕 실측) · 그대로 적음
 *   G1 [지킴] 끈 칸(옛→새 바꾼 칸 꼴 data-gf-cell + 키 'false' · ng-110 R5) 고름 = 패널 끔 · overflow visible · 키 'false' 그대로
 *   G2 [지킴] 키 없는 칸 열고 고르고 저장 = 키 새로 안 생김 · 저장 바이트(serializeProject) 연 것과 같음 · 양성대조(ⓑ ⑧) 누른 뒤 저장 = 바이트 다름 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene } = require('./_ng-clip-scene.js');

const OVER = 260;
const around = (s, at, r = 60) => s.slice(Math.max(0, at - r), at + r);   /* 실패 글에 첫 다름 둘레 r 자만 보임(저장 바이트 보여주기 · fixed-window-census W1 = 소스 고정 창 아님) */
async function tab(page, k) { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await frames2(page); } }
/* 칸 고름 = 실앱 꼴(칸 빈 자리 첫 클릭 = 그리드 · 둘째 = 칸) — 두 클릭 다 빈 자리(가운데는 칸 안 에셋이 받을 수 있음 · #98 첫 판) */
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
const unpick = async (page) => { await page.evaluate(() => { document.activeElement?.blur?.(); window.deselectAll(); window._activeFrame = null; }); await frames2(page); };
const panelClip = async (page) => { await tab(page, 'design'); return page.evaluate(() => { const e = document.getElementById('ss-clip-toggle'); return e && e.getClientRects().length ? e.checked : null; }); };
/* 칸 꼴 — 키 · computed overflow · 넘침 합(왼+오른 · 레이아웃 px) · 칸 오른끝 밖 +8 점(열 틈 16 안)에 자식이 보이나 */
const look = (page, id) => page.evaluate((id) => {
  const c = document.getElementById(id); if (!c) return null; const cs = getComputedStyle(c), R = c.getBoundingClientRect(), k = R.width / c.offsetWidth;
  const kids = [...c.querySelectorAll('.asset-block')]; const right = Math.max(...kids.map((x) => x.getBoundingClientRect().right), R.right), left = Math.min(...kids.map((x) => x.getBoundingClientRect().left), R.left);
  const t = kids[0], tr = t ? t.getBoundingClientRect() : null;
  /* 안 고른 프레임 안은 pointer-events 0(_ng-clip-scene 주) → 잴 동안만 에셋 auto · 히트 검사는 overflow 자름을 따름 = 칸 밖에 보이나 */
  const pe = t ? t.style.pointerEvents : ''; if (t) t.style.pointerEvents = 'auto';
  /* elementsFromPoint(여럿) — 고른 칸이면 그 점 맨 위 = 고름 덧칠(손잡이 등)이라 하나만 보면 놓침(고침 첫 판 R2·R4: 끔·visible 인데 false) · 자름은 그대로 따름 */
  const hits = tr ? document.elementsFromPoint(Math.min(R.right + 8, innerWidth - 2), tr.top + tr.height / 2) : [];
  if (t) t.style.pointerEvents = pe;
  return { clip: c.dataset.clipContent ?? null, ov: cs.overflowX, over: Math.round((right - R.right + R.left - left) / k), seenOutside: !!t && hits.some((h) => t === h || t.contains(h)) };
}, id);
/* 칸 A: tA 뺌 · 에셋 aWide(칸 + OVER) · conv = 옛→새 바꾼 칸 꼴(data-gf-cell + 'false' · ng-110 R5 = 옛 문서 흉내) */
async function dress(page, s, conv = false) {
  await page.evaluate(({ A, OVER, sec, conv }) => { const c = document.getElementById(A); document.getElementById('tA')?.remove();
    if (conv) { c.dataset.gfCell = '{}'; c.dataset.clipContent = 'false'; }
    window.deselectAll(); window.selectSection(document.getElementById(sec)); window._activeFrame = c; window.addAssetBlock({});
    const ab = [...c.querySelectorAll('.asset-block')].pop(); ab.id = 'aWide'; ab.style.maxWidth = 'none'; ab.style.width = (c.offsetWidth + OVER) + 'px'; ab.style.height = '24px';
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); }, { A: s.cells[0], OVER, sec: s.sec, conv });
  await settle(page);
  const m = await look(page, s.cells[0]);
  expect(m.over >= OVER - 24, `[전제] A 자식 칸 밖 넘침 합 ${m.over}px(${OVER} 바람)`).toBe(true);
  return m;
}
const reopen = async (page) => {
  await page.evaluate(async () => { const o = window.serializeProject(); window.deselectAll(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); window.deselectAll(); window._activeFrame = null; });
  await settle(page); await frames2(page);
};
const clickClip = async (page) => { await tab(page, 'design'); await page.locator('#ss-clip-toggle').click(); await frames2(page); await settle(page); };

test('R1 ★새 칸(키 없음 · 캔버스 잘림) 고름 = 패널 Clip content 켬', async ({ page }) => {
  const s = await scene(page);
  const a = await dress(page, s);
  expect({ clip: a.clip, ov: a.ov, seenOutside: a.seenOutside }, '[전제] 새 칸 = 키 없음 · overflow clip · 넘친 자식 잘림(원문: 캔버스 맞음)').toEqual({ clip: null, ov: 'clip', seenOutside: false });
  await pickCellEmpty(page, s, s.cells[0]);
  expect(await panelClip(page), '★키 없는 새 칸 패널 Clip content = 켬(캔버스 잘림과 같음)').toBe(true);
  expect(s.errs).toEqual([]);
});

test('R2 ★새 칸 Clip 끔 → 패널 끔 · 캔버스 안 잘림 · 다시 켬 → 패널 켬 · 잘림', async ({ page }) => {
  const s = await scene(page);
  await dress(page, s);
  await pickCellEmpty(page, s, s.cells[0]);
  await clickClip(page);
  const off = { panel: await panelClip(page), ...(await look(page, s.cells[0])) };
  await clickClip(page);
  const on = { panel: await panelClip(page), ...(await look(page, s.cells[0])) };
  console.log('#100 R2', JSON.stringify({ off, on }));
  expect({ panel: off.panel, ov: off.ov, seenOutside: off.seenOutside }, `★끔 = 패널 끔 · overflow visible · 칸 밖 보임 (키 ${off.clip})`).toEqual({ panel: false, ov: 'visible', seenOutside: true });
  expect({ panel: on.panel, ov: on.ov, seenOutside: on.seenOutside }, `★다시 켬 = 패널 켬 · overflow clip · 잘림 (키 ${on.clip})`).toEqual({ panel: true, ov: 'clip', seenOutside: false });
  expect(s.errs).toEqual([]);
});

test('R3 ★키 없는 옛 저장 열기 → 칸 고름 = 패널 Clip content 켬', async ({ page }) => {
  const s = await scene(page);
  await dress(page, s);
  await reopen(page);
  const a = await look(page, s.cells[0]);
  expect({ clip: a.clip, ov: a.ov, seenOutside: a.seenOutside }, '[전제] 연 칸 = 키 없음 · clip · 잘림').toEqual({ clip: null, ov: 'clip', seenOutside: false });
  await pickCellEmpty(page, s, s.cells[0]);
  expect(await panelClip(page), '★연 옛 칸(키 없음) 패널 켬').toBe(true);
  expect(s.errs).toEqual([]);
});

test('R4 ★새 칸 Clip 끔 → 저장 → 다시 열기 = 끔 유지(패널 끔 · 캔버스 안 자름)', async ({ page }) => {
  const s = await scene(page);
  await dress(page, s);
  await pickCellEmpty(page, s, s.cells[0]);
  await clickClip(page);
  const off = { panel: await panelClip(page), ...(await look(page, s.cells[0])) };
  await unpick(page); await reopen(page);
  const back = await look(page, s.cells[0]);
  await pickCellEmpty(page, s, s.cells[0]);
  const panel = await panelClip(page);
  console.log('#100 R4', JSON.stringify({ off, back, panel }));
  expect({ panel: off.panel, ov: off.ov, seenOutside: off.seenOutside }, `★끔 (키 ${off.clip})`).toEqual({ panel: false, ov: 'visible', seenOutside: true });
  expect({ panel, ov: back.ov, seenOutside: back.seenOutside }, `★다시 연 뒤 끔 유지 (키 ${back.clip})`).toEqual({ panel: false, ov: 'visible', seenOutside: true });
  expect(s.errs).toEqual([]);
});

test('G1 [지킴] 끈 칸(키 false · 옛→새 바꾼 칸 꼴) 고름 = 패널 끔 · overflow visible · 키 그대로', async ({ page }) => {
  const s = await scene(page);
  const a = await dress(page, s, true);
  expect({ clip: a.clip, ov: a.ov, seenOutside: a.seenOutside }, '[전제] 끈 칸 = false · visible · 칸 밖 보임').toEqual({ clip: 'false', ov: 'visible', seenOutside: true });
  await pickCellEmpty(page, s, s.cells[0]);
  expect(await panelClip(page), 'G1 끈 칸 패널 끔').toBe(false);
  await unpick(page);
  expect((await look(page, s.cells[0])).clip, 'G1 키 false 그대로').toBe('false');
  expect(s.errs).toEqual([]);
});

test('G2 [지킴] 키 없는 칸 열고 고르고 저장 = 키 새로 안 생김 · 저장 바이트 연 것과 같음 · 양성대조 누른 뒤 다름', async ({ page }) => {
  const s = await scene(page);
  await dress(page, s);
  await reopen(page);
  const b0 = await page.evaluate(() => window.serializeProject());
  await pickCellEmpty(page, s, s.cells[0]); await panelClip(page); await unpick(page);
  const b1 = await page.evaluate(() => window.serializeProject());
  const n = (t) => (t.match(/clip-content|clipContent/g) || []).length;
  const at = b0 === b1 ? -1 : [...b0].findIndex((ch, i) => ch !== b1[i]);
  expect({ same: b0 === b1, keys: [n(b0), n(b1)] }, `G2 저장 바이트 · 첫 다름 ${at} «${at >= 0 ? around(b0, at) : ''}» ↔ «${at >= 0 ? around(b1, at) : ''}»`).toEqual({ same: true, keys: [n(b0), n(b0)] });
  expect((await look(page, s.cells[0])).clip, 'G2 칸 키 없음 그대로').toBeNull();
  /* 양성대조(지디 ⓑ ⑧): 끈 뒤 저장 = 바이트 다름(이 자가 다름을 잡을 수 있나) */
  await pickCellEmpty(page, s, s.cells[0]); await clickClip(page); await unpick(page);
  const b2 = await page.evaluate(() => window.serializeProject());
  expect(b2 !== b0, 'G2 양성대조 — Clip 누른 뒤 저장 바이트 다름').toBe(true);
  expect(s.errs).toEqual([]);
});
