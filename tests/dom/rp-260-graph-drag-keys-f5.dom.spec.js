/* rp-260-graph-drag-keys-f5.dom.spec.js — #260 덧(샤샤 리뷰 REVIEW-59fd09846 #5·#6·#8·#10 · 탑) 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f3 · 앱 0 · f3 59fd09846 위
 *   T1 se 끌기 첫 틱 = 그려진 차트 높이에서 이어짐(튐 0) — 막대(키 없음 = 240) · ★방사형(키 없음 = 520 · prop-graph.js:407 · 지금 overlay-handles ch0 = 240 으로 튐)
 *   T2 e(가로)만 끌기 = 폭만 바뀜 · ★chartHeight 키 새로 안 생김(키 없던 그래프)
 *   T3 끌기 최소 폭 = 패널 W 칸 최소(grb-w-number min) — ★지금 ASSET_W_MIN 60
 *   T4 [지킴] 키 없는 옛 꼴 그래프(막대·방사형) 고르고 풀기만 = 저장 바이트 같음
 *   반경 손잡이 몫 = 지디 판 뒤(손 0) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function graph(page, chartType) {
  const id = await page.evaluate((t) => {
    window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll('#canvas .graph-block')); window.addGraphBlock({ chartType: t });
    const b = [...document.querySelectorAll('#canvas .graph-block')].find((e) => !pre.has(e)); window.deselectAll(); b.scrollIntoView({ block: 'center' }); return b.id;
  }, chartType);
  await raf(page);
  return id;
}
const keyOf = (page, id) => page.evaluate((i) => { const b = document.getElementById(i); return { type: b.dataset.chartType, ch: b.dataset.chartHeight ?? null, w: b.style.width }; }, id);
async function pick(page, id) {
  const c = await page.evaluate((i) => { const r = document.getElementById(i).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
  await page.mouse.click(c.x, c.y); await raf(page);
  await page.waitForFunction(() => [...(document.getElementById('ss-handles-overlay')?.children || [])].some((e) => /handle/.test(e.className) && e.getClientRects().length), null, { timeout: 3000 }).catch(() => {});
  await raf(page);
}
const handle = (page, dir) => page.evaluate((d) => {
  const o = document.getElementById('ss-handles-overlay');
  const h = [...(o?.children || [])].find((e) => e.getClientRects().length && /handle/.test(e.className) && e.classList.contains(d) && !/radius|rotate/.test(e.className));
  const r = h?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
}, dir);
async function drag(page, p, dx, dy, steps = 6) { await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + dx, p.y + dy, { steps }); await page.mouse.up(); await raf(page); }

test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1600, height: 1100 }); });

test('#260 T1 se 끌기 첫 틱 = 그려진 차트 높이에서 이어짐(막대 240 · 방사형 520 · 튐 0)', async ({ page }) => {
  const errs = await bootApp(page); await page.evaluate(() => { window.addSection(); });
  for (const [t, drawn] of [['bar-v', 240], ['radial', 520]]) {
    const id = await graph(page, t);
    const k0 = await keyOf(page, id);
    expect(k0.ch, `[전제] ${t} 새 그래프 = chartHeight 키 없음(그려진 높이 = ${drawn} · prop-graph.js:407)`).toBe(null);
    await pick(page, id);
    const se = await handle(page, 'se');
    expect(se, `[전제] ${t} se 손잡이 보임`).not.toBe(null);
    /* 화면 10px = 캔버스 10/배율 px(첫 판: 배율 0.4 라 막대 240+25=265 = 맞음 · 기대를 배율로 나눔) */
    const sc = await page.evaluate(() => { const t = document.getElementById('canvas-scaler')?.style.transform || ''; return parseFloat(t.match(/scale\(([^)]+)\)/)?.[1] || '1'); });
    await drag(page, se, 0, 10, 2);
    const k1 = await keyOf(page, id);
    const want = drawn + 10 / sc;
    console.log('T1', t, JSON.stringify({ k0, k1, sc, want }));
    const ch = parseInt(k1.ch);
    expect.soft(Math.abs(ch - want) <= 2 / sc + 1, `★T1 ${t} se 아래 10px = ${drawn} 에서 이어진 높이(≈${Math.round(want)}) · 지금 ${k1.ch}`).toBe(true);
    await page.evaluate(() => window.deselectAll()); await raf(page);
  }
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* 그래프 손잡이 = 모서리 넷(e 변 손잡이 없음 · 첫 판 실측) → se 를 가로로만 끌기 = newH = startH 길(샤샤 #6 과 같은 길) */
test('#260 T2 가로로만 끌기(se dy 0) = 폭만 바뀜 · chartHeight 키 새로 안 생김', async ({ page }) => {
  const errs = await bootApp(page); await page.evaluate(() => { window.addSection(); });
  for (const t of ['bar-v', 'radial']) {
    const id = await graph(page, t);
    await pick(page, id);
    const e = await handle(page, 'se');
    expect(e, `[전제] ${t} se 손잡이 보임`).not.toBe(null);
    const w0 = await page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().width), id);
    await drag(page, e, -40, 0);
    const k1 = await keyOf(page, id), w1 = await page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().width), id);
    console.log('T2', t, JSON.stringify({ w0, w1, k1 }));
    expect(w1, `[전제·대조] ${t} 가로 끌기 = 폭 바뀜`).not.toBe(w0);
    expect.soft(k1.ch, `★T2 ${t} 가로만 끌기 = chartHeight 키 새로 안 생김(키 없던 그래프)`).toBe(null);
    await page.evaluate(() => window.deselectAll()); await raf(page);
  }
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#260 T3 끌기 최소 폭 = 패널 W 칸이 받는 최소(한 값 · 둘 다 잼)', async ({ page }) => {
  const errs = await bootApp(page); await page.evaluate(() => { window.addSection(); });
  /* (가) W 칸이 받는 최소 — 칸에 그 밑 값(10)을 넣으면 고쳐지는 값 */
  const a = await graph(page, 'bar-v');
  await pick(page, a);
  const wf = page.locator('#grb-w-number');
  await expect(wf, '[전제] 패널 W 칸(grb-w-number) 보임').toBeVisible();
  await wf.click(); await page.keyboard.press('Meta+a'); await page.keyboard.type('10'); await page.keyboard.press('Enter'); await raf(page);
  const fieldMin = await page.evaluate((i) => parseFloat(document.getElementById(i).style.width) || Math.round(document.getElementById(i).getBoundingClientRect().width), a);
  const fieldVal = parseFloat(await wf.inputValue());
  await page.evaluate(() => window.deselectAll()); await raf(page);
  /* (나) 끌기 최소 — se 를 왼쪽 끝 너머로 */
  const b = await graph(page, 'bar-v');
  await pick(page, b);
  const se = await handle(page, 'se');
  expect(se, '[전제] se 손잡이 보임').not.toBe(null);
  await drag(page, se, -1500, 0, 10);
  const dragMin = await page.evaluate((i) => parseFloat(document.getElementById(i).style.width), b);
  console.log('T3', JSON.stringify({ fieldMin, fieldVal, dragMin }));
  expect(fieldMin > 10, `[전제] W 칸에 10 = 그 밑이라 최소로 고쳐짐(${fieldMin})`).toBe(true);
  expect.soft(fieldVal, `[지킴] W 칸 글 = 고친 폭(${fieldMin})`).toBe(fieldMin);
  expect.soft(dragMin, `★T3 끌기 최소 = W 칸이 받는 최소 한 값(칸 ${fieldMin} · 끌기 ${dragMin})`).toBe(fieldMin);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#260 T4 [지킴] 키 없는 옛 꼴 그래프 고르고 풀기만 = 저장 바이트 같음(막대·방사형)', async ({ page }) => {
  const errs = await bootApp(page); await page.evaluate(() => { window.addSection(); });
  const ids = [await graph(page, 'bar-v'), await graph(page, 'radial')];
  for (const id of ids) {
    expect((await keyOf(page, id)).ch, '[전제] 키 없는 옛 꼴').toBe(null);
    const before = await page.evaluate(() => window.serializeProject());
    await pick(page, id);
    await page.evaluate(() => window.deselectAll()); await raf(page);
    expect.soft(await page.evaluate((a) => a === window.serializeProject(), before), `[지킴] ${id} 고르고 풀기만 = 저장 바이트 같음`).toBe(true);
  }
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* 지디 ⓐ(탑) — 그래프 = 반경 손잡이 숨김 · 크기 손잡이 넷. 양성대조 = 숨김 없는 f3 59fd09846 판에서 빨 · [대조] 에셋은 반경 넷 그대로 */
test('#260 T5 그래프 고름 = 반경 손잡이 0(asset-radius-handle) · [대조] 에셋 반경 넷', async ({ page }) => {
  const errs = await bootApp(page); await page.evaluate(() => { window.addSection(); });
  const count = () => page.evaluate(() => { const o = document.getElementById('ss-handles-overlay'), vis = (e) => e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
    const all = [...(o?.children || [])].filter(vis); return { radius: all.filter((e) => e.classList.contains('asset-radius-handle')).length, size: all.filter((e) => e.classList.contains('asset-overlay-handle')).length }; });
  const ab = await page.evaluate(() => { window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec); const pre = new Set(document.querySelectorAll('#canvas .asset-block')); window.addAssetBlock(); const b = [...document.querySelectorAll('#canvas .asset-block')].find((e) => !pre.has(e)); window.deselectAll(); b.scrollIntoView({ block: 'center' }); return b.id; });
  await raf(page); await pick(page, ab);
  const A = await count(); console.log('T5 asset', JSON.stringify(A));
  expect(A.radius, '[대조] 에셋 고름 = 반경 손잡이 넷 그대로').toBe(4);
  await page.evaluate(() => window.deselectAll()); await raf(page);
  const g = await graph(page, 'bar-v'); await pick(page, g);
  const G = await count(); console.log('T5 graph', JSON.stringify(G));
  expect(G.size, '[전제] 그래프 고름 = 크기 손잡이 넷').toBe(4);
  expect.soft(G.radius, '★T5 그래프 고름 = 반경 손잡이 0(지디 ⓐ 숨김)').toBe(0);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* R1(샤샤 돌려 볼 것 · 탑) — 캔버스 클릭 말고 ① 레이어 패널 줄 눌러 고름 ② 크기 끈 뒤 ⌘Z 직후 = 크기 손잡이 넷(공용 showHandlesFor 길)
 *   [대조] 캔버스 클릭 고름 = 넷 · 에셋은 같은 두 길에서 손잡이 있음 */
const sizeHandles = (page) => page.evaluate(() => { const o = document.getElementById('ss-handles-overlay');
  return [...(o?.children || [])].filter((e) => e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.classList.contains('asset-overlay-handle')).length; });
async function viaLayer(page, id) {
  await page.evaluate(() => { window.deselectAll(); window.buildLayerPanel?.(); }); await raf(page);
  const q = await page.evaluate((i) => { const b = document.getElementById(i), row = b.closest('.row');
    const it = [...document.querySelectorAll('.layer-item, .layer-frame, [class*=layer]')].find((x) => x._dragTarget === b || x._dragTarget === row);
    if (!it) return null; it.scrollIntoView({ block: 'nearest' }); const r = it.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
  expect(q, `[전제] ${id} 레이어 줄 있음`).not.toBe(null);
  await page.mouse.click(q[0], q[1]); await raf(page);
  await page.waitForFunction((i) => document.getElementById(i)?.classList.contains('selected'), id, { timeout: 3000 }).catch(() => {});
  await raf(page);
}
async function afterUndo(page, id) {
  await pick(page, id);
  const se = await handle(page, 'se');
  expect(se, `[전제] ${id} se 손잡이`).not.toBe(null);
  const s0 = await page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().width), id);
  await drag(page, se, -40, 0);
  await page.keyboard.press('Meta+z'); await raf(page);
  await page.waitForFunction(([i, w]) => Math.round(document.getElementById(i).getBoundingClientRect().width) === w, [id, s0], { timeout: 3000 }).catch(() => {});
  await raf(page);
}

test('#260 R1 레이어 줄 고름 · 끌고 ⌘Z 직후 = 크기 손잡이 넷 · [대조] 캔버스 클릭 넷 · 에셋 같은 길 손잡이 있음', async ({ page }) => {
  const errs = await bootApp(page); await page.evaluate(() => { window.addSection(); });
  const ab = await page.evaluate(() => { window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec); const pre = new Set(document.querySelectorAll('#canvas .asset-block')); window.addAssetBlock(); const b = [...document.querySelectorAll('#canvas .asset-block')].find((e) => !pre.has(e)); window.deselectAll(); b.scrollIntoView({ block: 'center' }); return b.id; });
  await raf(page);
  const g = await graph(page, 'bar-v');
  /* [대조] 캔버스 클릭 */
  await pick(page, g); const cg = await sizeHandles(page);
  expect(cg, '[대조] 그래프 캔버스 클릭 고름 = 크기 손잡이 넷').toBe(4);
  /* 에셋 = 같은 두 길 */
  await viaLayer(page, ab); const la = await sizeHandles(page);
  await afterUndo(page, ab); const ua = await sizeHandles(page);
  /* 그래프 = 같은 두 길 */
  await viaLayer(page, g); const lg = await sizeHandles(page);
  await page.evaluate(() => window.deselectAll()); await raf(page);
  await afterUndo(page, g); const ug = await sizeHandles(page);
  console.log('R1', JSON.stringify({ cg, la, ua, lg, ug }));
  expect(la, '[대조] 에셋 레이어 줄 고름 = 손잡이 있음').toBeGreaterThan(0);
  expect(ua, '[대조] 에셋 끌고 ⌘Z 직후 = 손잡이 있음').toBeGreaterThan(0);
  expect.soft(lg, '★R1① 그래프 레이어 줄 고름 = 크기 손잡이 넷').toBe(4);
  expect.soft(ug, '★R1② 그래프 끌고 ⌘Z 직후 = 크기 손잡이 넷').toBe(4);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
