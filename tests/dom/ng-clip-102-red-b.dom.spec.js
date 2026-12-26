/* ng-clip-102-red-b — 0.9.16 102 NEWGRID-CELL-CLIP-NOKEY-VS-TRUE-ASSET-SHRINK-01 빨 먼저(지디 판 ⓑ · 탑-b 261226 · imac-탑-b-빨 · 앱 0 · 바탕 1b543a62f + 100 이웃 맞춤 8a9dc1612)
 *   원문(지디): 잣대 = Figma — Clip content 켜고 끄기는 자식 크기를 바꾸지 않음 · 지금 새 칸(키 없음 · 넓은 에셋 줄여 칸 폭) 끔→다시 켬 = 키 true → 에셋 커짐(265→700) = 틀림 → 다시 켬 = 키 지움(키 없음 = 켬)
 *   ★설계 안 받음 — 겉 행동만 · 옛 값 = 바탕 판 실측 · 차림·고름·잼 = #100 시험(ng-newcell-clip-panel-100-red-b) 손 그대로 · 단 에셋 max-width 안 건드림(칸 기본 줄임)
 *   R1 ★키 없는 칸 끔 → 다시 켬 왕복 = 에셋 폭 같음(칸 폭 맞춤 · ±1)
 *   R2 ★다시 켬 뒤 칸 키 없음 · 패널 켬 · computed overflow clip
 *   G1 [지킴] false 칸(옛→새 바꾼 칸 꼴 · ng-110 R5) = 패널 끔 · overflow visible · 키·에셋 폭 그대로
 *   G2 [지킴] 옛 true 칸 든 문서 열기(serializeProject → 비움 → applyProjectData) = 에셋 넓이 그대로(줄임 없음 · 옛 꼴) · 패널 켬 · 저장 바이트 연 전후 같음
 * 진짜 클릭 · ⌘ 키 0 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene } = require('./_ng-clip-scene.js');

const OVER = 260;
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
  return { clip: c.dataset.clipContent ?? null, ov: cs.overflowX, aw: t ? t.offsetWidth : null, cw: c.clientWidth, over: Math.round((right - R.right + R.left - left) / k), seenOutside: !!t && hits.some((h) => t === h || t.contains(h)) };
}, id);
/* 칸 A: tA 뺌 · 에셋 aWide(폭 = 칸 + OVER · style.width = 손잡이 키 · ★max-width 안 건드림 = 칸 기본 줄임 그대로 — 원문 «넓은 에셋 줄여 칸 폭») · key = 저장 키 꼴(옛 문서 흉내) */
async function dress(page, s, key = null) {
  await page.evaluate(({ A, OVER, sec, key }) => { const c = document.getElementById(A); document.getElementById('tA')?.remove();
    if (key === 'false') c.dataset.gfCell = '{}'; if (key !== null) c.dataset.clipContent = key;
    window.deselectAll(); window.selectSection(document.getElementById(sec)); window._activeFrame = c; window.addAssetBlock({});
    const ab = [...c.querySelectorAll('.asset-block')].pop(); ab.id = 'aWide'; ab.style.width = (c.offsetWidth + OVER) + 'px'; ab.style.height = '24px';
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); }, { A: s.cells[0], OVER, sec: s.sec, key });
  await settle(page);
  return look(page, s.cells[0]);
}
const reopen = async (page) => {
  await page.evaluate(async () => { const o = window.serializeProject(); window.deselectAll(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); window.deselectAll(); window._activeFrame = null; });
  await settle(page); await frames2(page);
};
const clickClip = async (page) => { await tab(page, 'design'); await page.locator('#ss-clip-toggle').click(); await frames2(page); await settle(page); };


test('R1 ★키 없는 칸 끔 → 다시 켬 = 에셋 폭 같음(칸 폭 맞춤)', async ({ page }) => {
  const s = await scene(page);
  const a0 = await dress(page, s);
  expect({ clip: a0.clip, ov: a0.ov, fit: a0.aw <= a0.cw }, `[전제] 새 칸 = 키 없음 · clip · 에셋 줄여 칸 폭 ${JSON.stringify(a0)}`).toEqual({ clip: null, ov: 'clip', fit: true });
  await pickCellEmpty(page, s, s.cells[0]);
  await clickClip(page); const off = await look(page, s.cells[0]);
  await clickClip(page); const on = await look(page, s.cells[0]);
  console.log('#102 R1', JSON.stringify({ a0, off, on }));
  expect(off.clip, '[전제] 끔 = 키 false(100 ⓑ)').toBe('false');
  expect(Math.abs(on.aw - a0.aw) <= 1, `★왕복 뒤 에셋 폭 ${a0.aw} → ${on.aw} (키 ${on.clip})`).toBe(true);
  expect(s.errs).toEqual([]);
});

test('R2 ★다시 켬 뒤 칸 키 없음 · 패널 켬 · 잘림(overflow clip)', async ({ page }) => {
  const s = await scene(page);
  await dress(page, s);
  await pickCellEmpty(page, s, s.cells[0]);
  await clickClip(page); await clickClip(page);
  const on = await look(page, s.cells[0]);
  expect({ clip: on.clip, panel: await panelClip(page), ov: on.ov }, '★다시 켬 = 키 없음 · 패널 켬 · clip').toEqual({ clip: null, panel: true, ov: 'clip' });
  expect(s.errs).toEqual([]);
});

test('G1 [지킴] false 칸 = 패널 끔 · overflow visible · 키·에셋 폭 그대로', async ({ page }) => {
  const s = await scene(page);
  const a0 = await dress(page, s, 'false');
  expect([a0.clip, a0.ov], '[전제] false 칸 = 키 false · visible').toEqual(['false', 'visible']);
  await pickCellEmpty(page, s, s.cells[0]);
  expect(await panelClip(page), 'G1 패널 끔').toBe(false);
  await unpick(page);
  const a1 = await look(page, s.cells[0]);
  expect({ clip: a1.clip, ov: a1.ov, aw: a1.aw }, 'G1 키·overflow·에셋 폭 그대로').toEqual({ clip: a0.clip, ov: a0.ov, aw: a0.aw });
  expect(s.errs).toEqual([]);
});

test('G2 [지킴] 옛 true 칸 문서 열기 = 에셋 넓이 그대로(옛 꼴) · 패널 켬 · 저장 바이트 같음', async ({ page }) => {
  const s = await scene(page);
  const a0 = await dress(page, s, 'true');
  expect({ clip: a0.clip, ov: a0.ov, wide: a0.aw > a0.cw + OVER - 30 }, `[전제] 옛 true 칸 = 에셋 안 줄임(넓음) ${JSON.stringify(a0)}`).toEqual({ clip: 'true', ov: 'clip', wide: true });
  const b0 = await page.evaluate(() => window.serializeProject());
  await reopen(page);
  const a1 = await look(page, s.cells[0]);
  const b1 = await page.evaluate(() => window.serializeProject());
  await pickCellEmpty(page, s, s.cells[0]);
  const panel = await panelClip(page);
  await unpick(page);
  const b2 = await page.evaluate(() => window.serializeProject());
  expect({ clip: a1.clip, aw: a1.aw, panel }, 'G2 연 뒤 키 true · 에셋 폭 그대로 · 패널 켬').toEqual({ clip: 'true', aw: a0.aw, panel: true });
  expect({ open: b1 === b0, picked: b2 === b0 }, 'G2 저장 바이트 = 연 전과 같음(열기 · 고름 뒤)').toEqual({ open: true, picked: true });
  expect(s.errs).toEqual([]);
});
