/* ng-cell-fill-paste-bg-red-f8.dom.spec.js — 새 그리드 «칠한 칸» 복사 → 붙이기 = 칸 배경 사라짐 빨 먼저(지디 · rc-6 실을 버그 · 시험 손 f8 · 고칠 손 f7 · 바탕 rc-5 512f62746 · 앱 0)
 *   근거 = 미카사 실앱 hub-0915/mikasa/QA-half10-7c81/ 253-P4-frame.png · 277-P1.png · m277diag.log
 *     «붙은 칸 data-bg #ffcc00 · 계산 배경 rgba(0, 0, 0, 0) · 인라인 background 없음»
 *   ★배경색만 잼(자름·테두리·그림자 = #39 · 0.9.16 · 이 판 밖)
 *   차림 = _ng-clip-scene 2×2(행 1 = 칸 A·B 글 · 행 2 빈) → 칸 A 진짜 클릭 둘(그리드 → 칸 빈 자리 · #449 길) → Fill hex 진짜 타자 FFCC00 Enter(#449 와 같은 길)
 *   복사·붙이기 = ClipboardEvent 합성(_ng-clip-scene · 진짜 키 0 · 시스템 클립보드 0) · 행 고름 = 행 머리띠 진짜 클릭 · 섹션 고름 = selectSection
 *   다시 열기 = serializeProject → 캔버스 비움 → applyProjectData(열기 길) · 붙인 것 찾기 = 꼴로(id 안 믿음)
 *   R1 칸 A copy → 섹션 paste = 그리드 밖 새 프레임(칸 A 글) 계산 배경 #ffcc00 · 다시 열기 뒤도
 *   R2 행 1 copy → 행 2 머리띠 고름 paste = 새 행 3 의 칸(2,0) 계산 배경 #ffcc00 · 다시 열기 뒤도
 *   R3 행 1 copy → 섹션 paste = 새 그리드 1×2 의 칸(0,0) 계산 배경 #ffcc00 · 다시 열기 뒤도
 *   K1 [대조] 칠한 칸 A 그 자체 = 계산 배경 #ffcc00 · 다시 열기 뒤도(칠하기·열기 길이 칸 색을 그린다)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ng-cell-fill-paste-bg-red-f8.dom.spec.js */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, clip, pickHost, tapBand } = require('./_ng-clip-scene.js');

const Y = 'rgb(255, 204, 0)';
const visAt = (page, sel) => page.evaluate((sel) => { const e = document.querySelector('#panel-right ' + sel); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'center' });
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, o = document.elementFromPoint(x, y); return { x, y, own: o === e || e.contains(o) }; }, sel);
async function tab(page, k) { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await frames2(page); } }
async function typeHex(page, hex) {   // #449 typeHex 와 같은 길 — 투명 칸 = Fill ＋ 먼저
  let f = null; for (const k of ['design', 'component']) { await tab(page, k); f = await visAt(page, '#ss-bg-hex');
    if (!f) { const add = await visAt(page, '#ss-fill-add'); if (add && add.own) { await page.mouse.click(add.x, add.y); await frames2(page); f = await visAt(page, '#ss-bg-hex'); } }
    if (f) break; }
  expect(f && f.own, '[전제] Fill hex 칸 보임 · 점 임자').toBe(true);
  await page.mouse.click(f.x, f.y); await page.keyboard.press('Meta+a'); await page.keyboard.type(hex); await page.keyboard.press('Enter'); await frames2(page);
}
/* 칸 고름 = #449 pickCell 길: 그리드 → 칸 «빈 자리»(85%·80%) 둘째 진짜 클릭 — 가운데 점은 칸 안 글(tA)을 고름(첫 ×3 에서 앎: 패널 = Text Block · Fill hex 0) */
const ptCellEmpty = (page, id) => page.evaluate((id) => { const R = document.getElementById(id).getBoundingClientRect(); return { x: Math.round(R.left + R.width * 0.85), y: Math.round(R.top + R.height * 0.8) }; }, id);
async function pickCell(page, s, k) {
  await pickHost(page, s, k);
  const p = await ptCellEmpty(page, s.cells[k]);
  const o = await page.evaluate(({ p, ids }) => { const e = document.elementFromPoint(p.x, p.y); return { ok: !!e && !e.closest('.text-block') && ids.some((i) => { const t = document.getElementById(i); return t && (t === e || t.contains(e)); }), at: e ? (e.id || String(e.className).slice(0, 40)) : null }; }, { p, ids: [s.cells[k], s.host] });
  expect(o.ok, `[전제] 칸 빈 자리 점 임자(${o.at})`).toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((c) => window._activeFrame?.id === c && !document.querySelector('#canvas .text-block.selected'), s.cells[k]), '[전제] 칸 고름(둘째 진짜 클릭 · 글 안 고름)').toBe(true);
}
const unpick = async (page) => { await page.evaluate(() => { document.activeElement?.blur?.(); window.deselectAll(); window._activeFrame = null; }); await frames2(page); };
const pickSec = async (page, s) => { await page.evaluate((sec) => { window.deselectAll(); window._activeFrame = null; window.selectSection(document.getElementById(sec)); }, s.sec); await frames2(page); };
const pickRow = async (page, s, i, first = true) => { if (first) await pickHost(page, s); await tapBand(page, 'row', i);
  expect(await page.evaluate(() => { const b = window.frameGridBandSel?.(); return b ? `${b.axis}${b.i}` : null; }), `[전제] 행 ${i + 1} 머리띠 고름`).toBe(`row${i}`); };

/* 칠 = 칸 A 진짜 고름 → hex FFCC00 → 칸 A 계산 배경 노랑 [전제] */
async function paintA(page, s) {
  await pickCell(page, s, 0); await typeHex(page, 'FFCC00'); await unpick(page);
  const a = await bgOf(page, { kind: 'cell', rows: 2, r: 0, c: 0 });
  expect(a, '[전제] 칸 A 칠함 = data-bg #ffcc00 · 계산 노랑').toMatchObject({ found: 1, bg: '#ffcc00', color: Y });
}
/* 배경 읽기 — 꼴로 찾음: cell = 행 rows 개인 그리드의 칸(r,c) · out = 그리드 밖 프레임 중 «칸 A 글» 든 것 */
const bgOf = (page, q) => page.evaluate(({ q, Y }) => {
  const C = document.getElementById('canvas'); let hit = [];
  if (q.kind === 'cell') hit = [...C.querySelectorAll('.frame-block[data-layout="grid"]')].map((h) => window.readFrameGrid(h)).filter((g) => g.rows.length === q.rows)
    .flatMap((g) => g.cells.filter((k) => k.r === q.r && k.c === q.c).map((k) => k.el));
  else hit = [...C.querySelectorAll('.section-block .frame-block')].filter((f) => f.dataset.textFrame !== 'true' && f.dataset.gridCell !== 'true' && f.dataset.layout !== 'grid'
    && !f.parentElement.closest('.frame-block[data-layout="grid"]') && [...f.querySelectorAll('.text-block')].some((t) => t.textContent.trim() === '칸 A 글'));
  const e = hit[0]; if (!e) return { found: 0 };
  const cs = getComputedStyle(e), bf = getComputedStyle(e, '::before');
  return { found: hit.length, bg: e.dataset.bg ?? null, color: cs.backgroundColor === Y || bf.backgroundColor === Y ? Y : cs.backgroundColor, inline: e.style.backgroundColor || null };
}, { q, Y });
async function reopen(page) {
  await page.evaluate(async () => { const o = window.serializeProject(); window.deselectAll(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); window.deselectAll(); window._activeFrame = null; });
  await settle(page); await frames2(page);
}
async function both(page, q, tag) {
  const now = await bgOf(page, q); await reopen(page); const after = await bgOf(page, q);
  const src = await bgOf(page, { kind: 'cell', rows: q.kind === 'cell' && q.rows === 3 ? 3 : 2, r: 0, c: 0 });
  console.log(tag, JSON.stringify({ now, after, src }));
  return { now, after, src };
}
const want = { found: 1, color: Y };
const pick2 = (o) => ({ found: o.found, color: o.color });

test('K1 [대조] 칠한 칸 A 그 자체 = 계산 배경 #ffcc00 · 저장 → 다시 열기 뒤도', async ({ page }) => {
  const s = await scene(page);
  await paintA(page, s);
  await reopen(page);
  expect(pick2(await bgOf(page, { kind: 'cell', rows: 2, r: 0, c: 0 })), 'K1 다시 열기 뒤 칸 A 노랑').toEqual(want);
  expect(s.errs).toEqual([]);
});
test('R1 ★칠한 칸 A copy → 섹션 paste = 새 프레임 계산 배경 #ffcc00 · 저장 → 다시 열기 뒤도', async ({ page }) => {
  const s = await scene(page);
  await paintA(page, s);
  await pickCell(page, s, 0); await clip(page, 'copy');
  await pickSec(page, s); await clip(page, 'paste'); await settle(page); await frames2(page);
  const r = await both(page, { kind: 'out' }, '#cellbg R1');
  expect(pick2(r.src), '[전제] 다시 열기 뒤 원 칸 A 노랑').toEqual(want);
  expect({ now: pick2(r.now), after: pick2(r.after) }, `★R1 붙인 프레임 배경 ${JSON.stringify(r)}`).toEqual({ now: want, after: want });
  expect(s.errs).toEqual([]);
});
test('R2 ★칠한 칸 든 행 1 copy → 행 2 고르고 paste = 새 행 3 칸(2,0) 계산 배경 #ffcc00 · 저장 → 다시 열기 뒤도', async ({ page }) => {
  const s = await scene(page);
  await paintA(page, s);
  await pickRow(page, s, 0); await clip(page, 'copy');
  await pickRow(page, s, 1, false); await clip(page, 'paste'); await settle(page);
  const r = await both(page, { kind: 'cell', rows: 3, r: 2, c: 0 }, '#cellbg R2');
  expect(pick2(r.src), '[전제] 다시 열기 뒤 원 칸 A 노랑(3행 그리드)').toEqual(want);
  expect({ now: pick2(r.now), after: pick2(r.after) }, `★R2 새 행 칸 배경 ${JSON.stringify(r)}`).toEqual({ now: want, after: want });
  expect(s.errs).toEqual([]);
});
test('R3 ★칠한 칸 든 행 1 copy → 섹션 paste = 새 그리드 칸(0,0) 계산 배경 #ffcc00 · 저장 → 다시 열기 뒤도', async ({ page }) => {
  const s = await scene(page);
  await paintA(page, s);
  await pickRow(page, s, 0); await clip(page, 'copy');
  await pickSec(page, s); await clip(page, 'paste'); await settle(page); await frames2(page);
  const r = await both(page, { kind: 'cell', rows: 1, r: 0, c: 0 }, '#cellbg R3');
  expect(pick2(r.src), '[전제] 다시 열기 뒤 원 칸 A 노랑').toEqual(want);
  expect({ now: pick2(r.now), after: pick2(r.after) }, `★R3 새 그리드 칸 배경 ${JSON.stringify(r)}`).toEqual({ now: want, after: want });
  expect(s.errs).toEqual([]);
});
