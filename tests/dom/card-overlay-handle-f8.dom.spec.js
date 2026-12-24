/* card-overlay-handle-f8.dom.spec.js — 카드 오버레이 손잡이(현빈 결정 18946 · 시트 0.9.16 17행 CARD-IMG-RATIO-CANVAS-DRAG-01 · 시험 손 f8 · 짓는 손 f7 것 안 봄)
 *   바탕 = 카드 173b2a868 + 새 그리드 7f4fd573a 로컬 merge
 *   실측(바탕): 분리(Separate) = 카드 칸 두 번 누름 → 안쪽 그리드(그림↔라벨) 줄 손잡이 .fg-gutter[axis=row](_fgHost = 카드 안 그리드) 보임 · 끌기 됨
 *               겹침(Overlay) = 두 번 누름 → 카드 칸 고름 · 카드 안 손잡이 0(호스트 끝 손잡이만)
 *   요구(지디): 겹침에서도 분리 꼴과 같은 카드 안 손잡이로 끌기 · 같은 저장 길(data-card-h-ratio) · 새 패널 칸 0
 *   O1 ① 두 번 누름 → 카드 안 손잡이(분리 꼴: .fg-gutter · axis row · 폭 ≈ 카드)
 *   O2 ② 끌기 → 모든 카드 같이 높이 바뀜 · 라벨은 그림 위 겹친 채(겹침 위치·카드 배경 그림 그대로)
 *   O3 ③ 위로 끝까지 끌어도 라벨 다 보임(라벨 상자 ⊆ 카드) — 바닥 높이 실측 로그
 *   O4 ④ ⌘Z 한 번 = 끌기 앞 높이 · O5 ⑤ 저장 → 다시 열기 같은 높이 · O6 ⑥ PNG 찍기 사본·HTML 내보내기 같은 높이
 *   O8 덧(시험 먼저 규칙 · 짓는 쪽 곁 흠) 고른 겹침 카드의 빈 그림 칸 클릭 = 콘솔 오류 0(pageerror · Maximum call stack 0)
 *   O7 ⑦ 끈 뒤 Ratio 칸 = 지금 꼴(1:1 아님) · 1:1 다시 고르면 먹음 · S1 ⑧ [지킴] 분리 모드 줄 끌기 그대로
 *   ⛔고정 대기 0 · 고름 = 진짜 클릭(첫 = 호스트 · 두 번 = 카드 안)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
require('./_ng-admin.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, mode, cols = 2) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ([mode, cols]) => {
    window.applyZoom?.(100);
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); await window.addSection();
    window.selectSection(document.querySelector('#canvas .section-block'));
    const id = window.addCardListBlock(); const h = document.getElementById(id);
    if (cols > 1) { window.frameGridResize(h, cols, 1); window.cardListAfterAddCol?.(h); }
    if (mode === 'overlay') window.cardListApply(h, 'label:mode', 'overlay');
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, [mode, cols]);
  await waitZoomSettled(page, 100); await f2(page);
  return { errs, id };
}
const cards = (page, id) => page.evaluate((id) => [...document.getElementById(id).children].filter((c) => window.isFrameGridCell(c)).map((c) => {
  const q = c.getBoundingClientRect(), lab = c.querySelector('[data-card-role="label"]'), box = lab?.querySelector(':scope > [data-card-role="label-box"]');
  const lq = lab?.getBoundingClientRect(), bq = box?.getBoundingClientRect(), med = c.querySelector('[data-card-role="media"]');
  return { id: c.id, h: c.offsetHeight, w: c.offsetWidth, top: q.top, bot: q.bottom, l: q.left, r: q.right, medH: med?.offsetHeight ?? null,
    lab: lq ? { top: lq.top, bot: lq.bottom } : null, box: bq ? { top: bq.top, bot: bq.bottom, h: box.offsetHeight } : null,
    bg: c.classList.contains('sec-bg-empty') || !!c.dataset.bgImg };
}), id);
const hostKeys = (page, id) => page.evaluate((id) => { const h = document.getElementById(id); return { pos: h.dataset.cardLabelPos || 'bottom', hr: h.dataset.cardHRatio ?? null, pct: h.dataset.cardImgPct ?? null, ratio: h.dataset.cardRatio ?? null }; }, id);
/* 첫 클릭 = 호스트 · 두 번 누름 = 카드 안(분리 = 안쪽 그리드) */
async function enterCard(page, id) {
  const c = (await cards(page, id))[0];
  const x = (c.l + c.r) / 2, y = c.top + 24;
  await page.mouse.click(x, y); await f2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), '[전제] 첫 클릭 = 카드 목록 고름').toBe(true);
  await page.mouse.dblclick(x, y); await f2(page);
  return c;
}
/* 카드 안 손잡이 = .fg-gutter · axis row · 그 손잡이의 그리드(_fgHost)가 카드 안 */
const innerHandle = (page, cardId) => page.evaluate((cid) => {
  const card = document.getElementById(cid);
  const e = [...document.querySelectorAll('#ss-handles-overlay .fg-gutter')].find((g) => g._fgHost && g._fgHost !== card.parentElement && card.contains(g._fgHost) && g.style.display !== 'none' && g.getClientRects().length);
  if (!e) return null; const q = e.getBoundingClientRect();
  return { cls: e.className, axis: e.dataset.axis, x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width, h: q.height };
}, cardId);
async function dragAt(page, x, y, dx, dy) { await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(x + dx * i / 8, y + dy * i / 8); await page.mouse.up(); await f2(page); }
async function overlayDrag(page, id, dy) {
  const c = await enterCard(page, id);
  const hd = await innerHandle(page, c.id);
  expect(hd, '★카드 오버레이 손잡이 — 두 번 누른 뒤 카드 안 손잡이 있음').not.toBeNull();
  await dragAt(page, hd.x, hd.y, 0, dy);
  return hd;
}

test('O1 카드 오버레이 손잡이 ① 두 번 누름 → 카드 안 손잡이(분리 모드와 같은 꼴)', async ({ page }) => {
  const s = await scene(page, 'separate');
  const c0 = await enterCard(page, s.id); const sep = await innerHandle(page, c0.id);
  expect(sep, '[전제] 분리 모드 = 카드 안 손잡이 있음(바탕 실측)').not.toBeNull();
  const o = await scene(page, 'overlay');
  expect((await hostKeys(page, o.id)).pos.startsWith('overlay-'), '[전제] 겹침 모드').toBe(true);
  const c = await enterCard(page, o.id); const hd = await innerHandle(page, c.id);
  expect(hd, '★카드 오버레이 손잡이 — 겹침에서도 카드 안 손잡이').not.toBeNull();
  expect({ cls: hd.cls.split(/\s+/).includes('fg-gutter'), axis: hd.axis, wide: hd.w >= c.w * 0.8, thick: Math.abs(hd.h - sep.h) <= 1 }, `★분리 꼴과 같음 — 겹침 ${JSON.stringify(hd)} · 분리 ${JSON.stringify(sep)}`).toEqual({ cls: true, axis: 'row', wide: true, thick: true });
  expect([...s.errs, ...o.errs]).toEqual([]);
});

test('O2 카드 오버레이 손잡이 ② 끌기 → 모든 카드 같이 높이 바뀜 · 라벨은 그림 위 겹친 채', async ({ page }) => {
  const s = await scene(page, 'overlay');
  const c0 = await cards(page, s.id), k0 = await hostKeys(page, s.id);
  expect(c0.length, '[전제] 카드 둘').toBe(2);
  await overlayDrag(page, s.id, 80);
  const c1 = await cards(page, s.id), k1 = await hostKeys(page, s.id);
  expect({ changed: c1[0].h - c0[0].h >= 40, same: Math.abs(c1[0].h - c1[1].h) <= 1 }, `★모든 카드 같이 높이 바뀜 ${c0.map((c) => c.h)} → ${c1.map((c) => c.h)}`).toEqual({ changed: true, same: true });
  expect(k1.hr !== k0.hr && Number(k1.hr) > 0, `★저장 길 = data-card-h-ratio(${k0.hr} → ${k1.hr})`).toBe(true);
  for (const c of c1) expect({ pos: k1.pos, bg: c.bg, inCard: !!c.lab && c.lab.top >= c.top - 1 && c.lab.bot <= c.bot + 1, atBottom: !!c.lab && Math.abs(c.lab.bot - c.bot) <= 2 },
    `★라벨 = 그림(카드 배경) 위 겹친 채 ${JSON.stringify(c)}`).toEqual({ pos: k0.pos, bg: true, inCard: true, atBottom: true });
  expect(s.errs).toEqual([]);
});

test('O3 카드 오버레이 손잡이 ③ 위로 끝까지 끌어도 라벨 다 보임(바닥 실측)', async ({ page }) => {
  const s = await scene(page, 'overlay');
  const c = await enterCard(page, s.id); const hd = await innerHandle(page, c.id);
  expect(hd, '★카드 오버레이 손잡이 — 카드 안 손잡이 있음').not.toBeNull();
  await dragAt(page, hd.x, hd.y, 0, -(hd.y - 60));
  const c1 = await cards(page, s.id);
  console.log('[O3 바닥 실측]', JSON.stringify(c1.map((k) => ({ h: k.h, box: k.box?.h }))));
  for (const k of c1) expect(!!k.box && k.box.top >= k.top - 1 && k.box.bot <= k.bot + 1 && k.h >= k.box.h, `★라벨 상자 다 보임 — 카드 ${k.h} · 라벨 상자 ${JSON.stringify(k.box)}`).toBe(true);
  expect(s.errs).toEqual([]);
});

test('O4 카드 오버레이 손잡이 ④ ⌘Z 한 번 = 끌기 앞 높이', async ({ page }) => {
  const s = await scene(page, 'overlay');
  const h0 = (await cards(page, s.id)).map((c) => c.h), k0 = await hostKeys(page, s.id);
  await overlayDrag(page, s.id, 80);
  const h1 = (await cards(page, s.id)).map((c) => c.h);
  expect(h1[0] !== h0[0], `[전제] 끌기로 높이 바뀜 ${h0} → ${h1}`).toBe(true);
  await page.keyboard.press('Meta+z'); await f2(page);
  expect({ h: (await cards(page, s.id)).map((c) => c.h), hr: (await hostKeys(page, s.id)).hr }, '★⌘Z 한 번 = 끌기 앞').toEqual({ h: h0, hr: k0.hr });
  expect(s.errs).toEqual([]);
});

test('O5 카드 오버레이 손잡이 ⑤ 저장 → 다시 열기 같은 높이', async ({ page }) => {
  const s = await scene(page, 'overlay');
  await overlayDrag(page, s.id, 80);
  const h1 = (await cards(page, s.id)).map((c) => c.h);
  await page.evaluate(async () => { window.deselectAll(); const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); });
  await f2(page);
  const h2 = (await cards(page, s.id)).map((c) => c.h);
  expect(h2.every((v, i) => Math.abs(v - h1[i]) <= 1), `★다시 열기 같은 높이 ${h1} → ${h2}`).toBe(true);
  expect(s.errs).toEqual([]);
});

test('O6 카드 오버레이 손잡이 ⑥ PNG 찍기 사본 · HTML 내보내기 같은 높이', async ({ page, context }) => {
  const s = await scene(page, 'overlay');
  await overlayDrag(page, s.id, 80);
  await page.evaluate(() => window.deselectAll()); await f2(page);
  const cv = await cards(page, s.id), h1 = cv.map((c) => c.h);
  const png = await page.evaluate(async (ids) => {
    const m = await import(new URL('js/io/export-image.js', location.href).href);
    const sec = document.querySelector('#canvas .section-block');
    const clone = await m.prepareCloneForCapture(sec, sec.offsetWidth, false);
    const out = ids.map((id) => clone.querySelector('#' + CSS.escape(id))?.offsetHeight ?? null);
    clone.remove?.(); return out;
  }, cv.map((c) => c.id));
  expect(png.every((v, i) => v != null && Math.abs(v - h1[i]) <= 1), `★PNG 찍기 사본 카드 높이 ${png} = 캔버스 ${h1}`).toBe(true);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => { window.__admin._forceState({ ok: true, isAdmin: true }); window.exportHTMLFile(); return null; })]);
  const html = require('fs').readFileSync(await dl.path(), 'utf8');
  const p2 = await context.newPage(); await p2.setViewportSize({ width: 1440, height: 1000 }); await p2.setContent(html, { waitUntil: 'load' });
  const eh = await p2.evaluate((ids) => ids.map((id) => document.getElementById(id)?.offsetHeight ?? null), cv.map((c) => c.id));
  await p2.close();
  expect(eh.every((v, i) => v != null && Math.abs(v - h1[i]) <= 1), `★HTML 내보내기 카드 높이 ${eh} = 캔버스 ${h1}`).toBe(true);
  expect(s.errs).toEqual([]);
});

test('O7 카드 오버레이 손잡이 ⑦ 끈 뒤 Ratio 칸 = 지금 꼴(1:1 아님) · 1:1 다시 고르면 먹음', async ({ page }) => {
  const s = await scene(page, 'overlay');
  await overlayDrag(page, s.id, 80);
  const hDrag = (await cards(page, s.id)).map((c) => c.h);
  /* 호스트 고름(패널 Card 절) */
  const c = (await cards(page, s.id))[0];
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await f2(page);
  await page.mouse.click((c.l + c.r) / 2, c.top + 24); await f2(page);
  const sel = '#panel-right select[data-cdl="img:ratio"]';
  await page.waitForSelector(sel, { state: 'attached', timeout: 5000 });
  const shown = await page.evaluate((s) => { const e = document.querySelector(s); return e.options[e.selectedIndex]?.textContent.trim() ?? null; }, sel);
  expect(!!shown && shown !== '1:1', `★끈 뒤 Ratio 칸 = 지금 꼴(1:1 아님) — 보임 «${shown}»`).toBe(true);
  await page.selectOption(sel, '1:1'); await f2(page);
  const k = await hostKeys(page, s.id), h2 = (await cards(page, s.id)).map((x) => x.h);
  expect({ ratio: k.ratio, hrGone: k.hr == null, moved: h2[0] !== hDrag[0] }, `★1:1 다시 고름 먹음 ${hDrag} → ${h2}`).toEqual({ ratio: '1:1', hrGone: true, moved: true });
  expect(s.errs).toEqual([]);
});

test('S1 [지킴] ⑧ 분리 모드 줄 끌기 그대로 — 그림 줄 늘면 모든 카드 같이 · 카드 높이 같음', async ({ page }) => {
  const s = await scene(page, 'separate');
  const c0 = await cards(page, s.id), k0 = await hostKeys(page, s.id);
  const c = await enterCard(page, s.id); const hd = await innerHandle(page, c.id);
  expect(hd, '[전제] 분리 모드 카드 안 손잡이').not.toBeNull();
  await dragAt(page, hd.x, hd.y, 0, 40);
  const c1 = await cards(page, s.id), k1 = await hostKeys(page, s.id);
  expect({ grew: c1[0].medH - c0[0].medH >= 20, sameMed: Math.abs(c1[0].medH - c1[1].medH) <= 1, sameH: Math.abs(c1[0].h - c1[1].h) <= 1, pct: k1.pct !== k0.pct },
    `★분리 줄 끌기 — 그림 ${c0.map((x) => x.medH)} → ${c1.map((x) => x.medH)} · 카드 ${c1.map((x) => x.h)} · pct ${k0.pct} → ${k1.pct}`).toEqual({ grew: true, sameMed: true, sameH: true, pct: true });
  expect(s.errs).toEqual([]);
});

test('O8 카드 오버레이 손잡이 덧 — 고른 겹침 카드의 빈 그림 칸 클릭 = 콘솔 오류 0(Maximum call stack 0)', async ({ page }) => {
  const pe = []; page.on('pageerror', (e) => pe.push(String(e && e.message || e)));
  page.on('console', (m) => { if (m.type() === 'error') pe.push('console: ' + m.text()); });
  const s = await scene(page, 'overlay');
  const c = await enterCard(page, s.id);
  expect(await page.evaluate((cid) => { const k = document.getElementById(cid); return k.classList.contains('selected') || k.classList.contains('fg-cell-selected') || !!k.querySelector('.selected'); }, c.id), '[전제] 두 번 누름 = 그 카드 고름').toBe(true);
  const k = (await cards(page, s.id))[0];
  expect(k.bg, '[전제] 빈 그림 = 카드 배경 자리표시(겹침)').toBe(true);
  const y = k.lab ? (k.top + k.lab.top) / 2 : k.top + 40;   // 라벨 위 = 빈 그림 칸
  await page.mouse.click((k.l + k.r) / 2, y); await f2(page);
  await page.mouse.click((k.l + k.r) / 2, y); await f2(page);
  expect(pe.filter((x) => /Maximum call stack/i.test(x)), '★Maximum call stack 0').toEqual([]);
  expect([...pe, ...s.errs], '★빈 그림 칸 클릭 = 콘솔 오류 0').toEqual([]);
});
