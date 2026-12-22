/* rp-260-graph-handles-wh-f5.dom.spec.js — 우측패널 #260(T2-15510-32 «그래프 블럭에 핸들 필요») 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f3 · 앱 0 · train 468cd3229 위 · 지디: Figma 꼴 · 에셋과 같은 공용 손잡이·공용 W/H 줄 · 새 꼴 0
 *   자 = 같은 판 에셋 블럭(지금 초) — 다섯 가지를 에셋으로 먼저 재고(대조 · 다 초여야) 그래프에 같은 잣대:
 *   ① 고름 → #ss-handles-overlay 손잡이 보임 수 = 에셋과 같음(지금 에셋 = 크기 넷 + 반지름 넷) ② 오른아래(se) 손잡이 끌기 = 블럭 크기 바뀜
 *   ③ 우측 Size 절 W 숫자 칸(…-w-number · layoutSizeRowHTML 공용 줄) 있음 ④ ⌘Z 한 번 = 끌기 전 크기 ⑤ 고르고 풀기만 = 저장(serializeProject) 바이트 무변(옛 문서)
 *   자리 짐작 = overlay-handles.js showAssetResizeHandles 꼴 · block-drag.js showGraphProperties 길 · props/prop-graph.js:528 Size 절(지금 Height 하나) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function measure(page, add, cls) {
  const id = await page.evaluate(async ({ add, cls }) => {
    window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll(`#canvas .${cls}`)); (0, eval)(add);
    const b = [...document.querySelectorAll(`#canvas .${cls}`)].find((e) => !pre.has(e)); window.deselectAll(); b.scrollIntoView({ block: 'center' }); return b.id;
  }, { add, cls });
  await raf(page);
  const before = await page.evaluate(() => window.serializeProject());
  const c = await page.evaluate((i) => { const r = document.getElementById(i).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
  await page.mouse.click(c.x, c.y); await raf(page);
  /* 고정 대기 200 → 이벤트 기다림(유닛 W3·W4 · 탑): 고름 뒤 #ss-handles-overlay 에 보이는 손잡이 섬 · 안 오면 넘어가 단언이 잰다(그래프 고치기 전 = 0) */
  await page.waitForFunction(() => [...(document.getElementById('ss-handles-overlay')?.children || [])].some((e) => /handle/.test(e.className) && e.getClientRects().length), null, { timeout: 3000 }).catch(() => {});
  await raf(page);
  const h = await page.evaluate(() => { const o = document.getElementById('ss-handles-overlay'), vis = (e) => e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
    const hs = o ? [...o.children].filter((e) => vis(e) && /handle/.test(e.className)) : []; const se = hs.find((e) => e.classList.contains('se') && !/radius|rotate/.test(e.className));
    const sr = se?.getBoundingClientRect(); return { n: hs.length, kinds: [...new Set(hs.map((e) => e.className))].sort(), se: sr ? { x: sr.left + sr.width / 2, y: sr.top + sr.height / 2 } : null }; });
  /* ★기대 바뀜(dstd 표준 절 켬 · Layout 묶음 size·layout·padding = 한 절 · W 칸 = dimensions 줄) — 옛 = data-sec size 절 안 */
  const wId = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]:is([data-sec="size"],[data-sec="layout"],[data-sec="padding"]):not([hidden]) input[type="number"]')].find((e) => /-w-number$/.test(e.id) && e.getClientRects().length)?.id || null);
  const size = () => page.evaluate((i) => { const r = document.getElementById(i).getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }, id);
  const s0 = await size(); let s1 = null, s2 = null;
  if (h.se) {
    await page.mouse.move(h.se.x, h.se.y); await page.mouse.down(); await page.mouse.move(h.se.x - 60, h.se.y + 50, { steps: 8 }); await page.mouse.up(); await raf(page);
    s1 = await size(); await page.keyboard.press('Meta+z'); await raf(page);
    /* 고정 대기 150 → 이벤트 기다림: ⌘Z 뒤 크기가 끌기 뒤 값에서 바뀜 · 안 오면 넘어가 단언이 잰다 */
    await page.waitForFunction(([i, a]) => { const r = document.getElementById(i).getBoundingClientRect(); return Math.round(r.width) !== a[0] || Math.round(r.height) !== a[1]; }, [id, s1], { timeout: 3000 }).catch(() => {});
    s2 = await size();
  }
  await page.evaluate(() => window.deselectAll()); await raf(page);
  const same = await page.evaluate((a) => a === window.serializeProject(), before);
  /* ⑤ 는 끌기·⌘Z 뒤라 «되돌린 뒤 바이트 = 처음» — 손잡이 끌기 없는 판(se 없음)이면 고르고 풀기만 */
  return { id, n: h.n, kinds: h.kinds, se: !!h.se, wId, s0, s1, s2, same };
}

test('#260 그래프 = 에셋과 같은 손잡이 · W 칸 · 끌기 크기 · ⌘Z 한 칸 · 바이트 무변', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.addSection(); });
  const A = await measure(page, 'addAssetBlock()', 'asset-block');
  console.log('HDL asset', JSON.stringify(A));
  expect(A.n, '[전제] 대조 에셋 손잡이 보임').toBeGreaterThan(0);
  expect(A.se && A.wId, '[전제] 대조 에셋 = se 손잡이 · W 칸').toBeTruthy();
  expect(A.s1, '[전제] 대조 에셋 se 끌기 = 크기 바뀜').not.toEqual(A.s0);
  expect(A.s2, '[전제] 대조 에셋 ⌘Z 한 번 = 처음 크기').toEqual(A.s0);
  expect(A.same, '[전제] 대조 에셋 되돌린 뒤 저장 바이트 = 처음').toBe(true);
  const G = await measure(page, 'addGraphBlock()', 'graph-block');
  console.log('HDL graph', JSON.stringify(G));
  /* 기대 갈음(지디 ⓐ · 뜻 바뀜): 그래프 = 반경 손잡이 숨김(그래프 패널에 반경 칸 없음 · 고른 동안 모서리 0 · 샤샤 리뷰 #9) → 크기 손잡이 넷만(에셋 공용 asset-overlay-handle).
     옛 기대 = 에셋과 같은 수(8 = 크기 넷 + 반경 넷). 반경 손잡이 0 은 rp-260-graph-drag-keys T5 가 따로 잰다. */
  const sizeKinds = A.kinds.filter((k) => !/radius|rotate/.test(k));
  expect.soft(G.n, `★① 그래프 고름 = 크기 손잡이 넷(에셋 공용 꼴 · 반경 숨김 · 지디 ⓐ)`).toBe(4);
  expect.soft(G.kinds, '★① 손잡이 종류 = 에셋 공용 크기 꼴만(새 꼴 0 · 반경 0)').toEqual(sizeKinds);
  expect.soft(G.se, '★② 오른아래(se) 크기 손잡이 있음').toBe(true);
  if (G.se) {
    expect.soft(G.s1, '★② se 끌기 = 그래프 크기 바뀜').not.toEqual(G.s0);
    expect.soft(G.s2, '★④ ⌘Z 한 번 = 끌기 전 크기').toEqual(G.s0);
  }
  expect.soft(G.wId, '★③ 우측 Size 절 W 숫자 칸(…-w-number · 공용 W/H 줄)').not.toBeNull();
  expect.soft(G.same, '★⑤ (끌기·⌘Z 뒤 / 고르고 풀기만) 저장 바이트 = 처음(옛 문서 무변)').toBe(true);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
