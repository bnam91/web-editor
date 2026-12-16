/* overlay-shrink-gap-drag-226.dom.spec.js — 0.9.13 226행 OVERLAY-SHRINK-GAP-NATIVE-DRAG-01(태양 워커 261126)
 *   근거 = 미카사 GRADE-0913close-1 196 곁 관찰(07·10·12) · 196-13-hit-test: 오버레이를 켜면 섹션이 줄어 고른 떠 있는 블럭이 «자기 섹션 밖(다음 섹션 위)»에 걸린다.
 *   다음 섹션이 쌓임 맥락(z 2)으로 그 위에 그려져 블럭은 가려지고 고른 상자(손잡이)만 보인다 → 그 상자 안을 누르면 hit = 다음 섹션 gap-block(draggable)
 *   → 네이티브 끌기(dragstart · mouseup 0) · 블럭 안 움직임 · 다음 클릭 삼킴.
 *   G1 고른 떠 있는 블럭의 상자 안(다음 섹션 위)을 눌러 끎 → dragstart 0 · mouseup 1 · 블럭이 따라옴 · gap 은 제자리
 *   G2 [지킴] 안 고른 떠 있는 블럭(가려져 안 보임)이 걸린 자리 = 다음 섹션 몫(블럭 손 0) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, { clip = false } = {}) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (clip) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s1 = await window.addSection(); s1.id = 's1'; const s2 = await window.addSection(); s2.id = 's2';
    window.applyZoom?.(50);
    window.deselectAll(); window.selectSection(s1);
    const before = new Set(s1.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle');
    const r = [...s1.querySelectorAll('.shape-block')].find((x) => !before.has(x)); r.id = 'rV';
    window.updateShapeBlock('rV', { width: 200, height: 200 });
    const OF = window.OverlayFloat, pe = OF.posElOf(r); OF.enterFloat(pe);
    const y = s1.clientHeight - 60, x = 300;   // 아래 140 이 섹션 밖(다음 섹션 위)에 걸림
    if (clip) delete s1.dataset.overflowVisible;   // 섹션 Clip content 켬(키 없음 = 자름)
    window.__pe226 = pe; window.__xy226 = [x, y];   // 자리 잡기 = 아래 따로 evaluate(_applyOverlayPos · 자리 + 섹션 밖 크롭 값 --sec-clip 한 길)
    window.deselectAll(); window.clearHistory?.();
    window.__ev = { dragstart: 0, mouseup: 0 };
    document.addEventListener('dragstart', () => window.__ev.dragstart++, true);
    document.addEventListener('mouseup', () => window.__ev.mouseup++, true);
  }, clip);
  /* ★기대 바뀜(판 · 지디 261127 226 가름): 긴 장면 evaluate 안의 동적 import() 가 판마다 1~3칸 «Execution context was destroyed … navigation» 으로 끝났다
     — srv 탐침: 몸은 끝까지 돎([S] 6 · import 뒤) · 문서 요청·CDP 컨텍스트 파괴 0 · 페이지 안 넘어감 = 돌려받는 자리의 Playwright 쪽 · import 를 따로 evaluate 로 떼면 18/18 ⇒ 뜻(장면) 그대로 떼기만 */
  await page.evaluate(async () => { const m = await import(new URL('js/overlay-float.js', document.baseURI).href); m._applyOverlayPos(window.__pe226, ...window.__xy226); });
  await waitZoomSettled(page, 50);
  return errs;
}
const stablePe = async (page) => waitStableRect(page, `[id="${await page.evaluate(() => window.OverlayFloat.posElOf(document.getElementById('rV')).id || 'rV')}"]`); /* #39 누를 점 재기 전 블럭(posEl) 상자 멈춤 · 점 셈 그대로 */ /* 블럭 상자 안 · 다음 섹션 위 한 점(블럭 아래쪽 1/4) */
const probe = async (page) => (await stablePe(page), page.evaluate(() => {
  const pe = window.OverlayFloat.posElOf(document.getElementById('rV')), r = pe.getBoundingClientRect(), s2 = document.getElementById('s2').getBoundingClientRect();
  const x = r.left + r.width / 2, y = Math.max(s2.top + 10, r.bottom - r.height / 4);
  const hit = document.elementFromPoint(x, y);
  return { x, y, inS2: y > s2.top && y < r.bottom, hitSec: hit?.closest('.section-block')?.id ?? null, hitInBlock: pe.contains(hit), rect: [r.left, r.top] };
}));
/* 섹션 사이 틈(블럭이 «보이는» 자리) = 다음 섹션 머리 히트존(투명 · z 8) 안 · 블럭 상자 안 · 라벨·배지 밖 */
const probeGap = async (page) => (await stablePe(page), page.evaluate(() => {
  const pe = window.OverlayFloat.posElOf(document.getElementById('rV')), r = pe.getBoundingClientRect();
  const s1 = document.getElementById('s1').getBoundingClientRect(), hz = document.querySelector('#s2 > .section-hitzone').getBoundingClientRect();
  const x = r.right - 8, y = Math.max(s1.bottom + 2, hz.top + 4);
  const hit = document.elementFromPoint(x, y);
  return { x, y, inBlock: x > r.left && x < r.right && y > r.top && y < r.bottom, hit: hit ? (hit.id || hit.className) : null, hitIsHz: !!hit?.matches('#s2 > .section-hitzone'), clip: getComputedStyle(pe).clipPath };
}));
const selState = (page) => page.evaluate(() => { const r = document.getElementById('rV'), pe = window.OverlayFloat.posElOf(r); return { block: r.classList.contains('selected') || pe.classList.contains('selected'), s2: document.getElementById('s2').classList.contains('selected') }; });
const rectV = (page) => page.evaluate(() => { const r = window.OverlayFloat.posElOf(document.getElementById('rV')).getBoundingClientRect(); return [r.left, r.top]; });

test('G1 고른 떠 있는 블럭이 다음 섹션 위에 걸린 자리를 눌러 끎 → 네이티브 끌기 0 · mouseup 1 · 블럭이 따라옴', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.deselectAll(); window.selectShapeBlock(document.getElementById('rV')); });
  await raf(page);
  const p = await probe(page);
  expect([p.inS2, p.hitSec, p.hitInBlock], `[전제] ${JSON.stringify(p)} 누를 점 = 블럭 상자 안 · 다음 섹션이 맞음(블럭 아님)`).toEqual([true, 's2', false]);
  const r0 = await rectV(page);
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  await page.mouse.move(p.x + 30, p.y + 10, { steps: 5 }); await page.mouse.move(p.x + 60, p.y + 20, { steps: 5 });
  await page.mouse.up(); await raf(page);
  const ev = await page.evaluate(() => window.__ev), r1 = await rectV(page);
  console.log('[G1 실측]', JSON.stringify({ p, r0, r1, ev }));
  expect(ev, '★네이티브 끌기 0 · mouseup 1(삼킴 없음)').toEqual({ dragstart: 0, mouseup: 1 });
  expect(r1[0] - r0[0] > 20, `★블럭이 오른쪽으로 따라옴 ${r0} → ${r1}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G2 [지킴] 안 고른 떠 있는 블럭이 걸린 자리 = 다음 섹션 몫(블럭 손 0)', async ({ page }) => {
  const errs = await scene(page);
  const p = await probe(page), r0 = await rectV(page);
  expect([p.inS2, p.hitSec], '[전제]').toEqual([true, 's2']);
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  await page.mouse.move(p.x + 60, p.y + 20, { steps: 6 }); await page.mouse.up(); await raf(page);
  expect(await rectV(page), '★블럭 제자리').toEqual(r0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 미카사 9판(실앱 진짜 마우스) — 섹션 사이 회색 틈에서 «보이는» 걸친 블럭을 눌러도 다음 섹션 머리 히트존이 받음 ⇒ 섹션 7 이 골라짐.
   FigCraft 판정(crates/doc/src/geometry.rs:151 hit_leaf «The innermost visible, unlocked node under pt … honouring clip content»):
   겹친 자리 누름 = 맨 위에 «그려진» 것. 히트존은 투명 틀이라 그 자리 맨 위에 그려진 것은 걸친 블럭이다. */
for (const selected of [false, true]) {
  test(`G3 섹션 사이 틈(보이는 걸친 블럭 · 히트존 위) ${selected ? '고른 채' : '안 고른 채 첫'} 누름·끎 → 블럭이 받음 · 네이티브 끌기 0 · mouseup 1`, async ({ page }) => {
    const errs = await scene(page);
    if (selected) { await page.evaluate(() => { window.deselectAll(); window.selectShapeBlock(document.getElementById('rV')); }); await raf(page); }
    const p = await probeGap(page);
    expect([p.inBlock, p.hitIsHz, p.clip], `[전제] 맨 위 요소 = 다음 섹션 히트존 · 블럭 상자 안 · 블럭 안 잘림 ${JSON.stringify(p)}`).toEqual([true, true, 'none']);
    const r0 = await rectV(page);
    await page.mouse.move(p.x, p.y); await page.mouse.down();
    await page.mouse.move(p.x + 30, p.y - 10, { steps: 5 }); await page.mouse.move(p.x + 60, p.y - 20, { steps: 5 });
    await page.mouse.up(); await raf(page);
    const ev = await page.evaluate(() => window.__ev), r1 = await rectV(page);
    console.log(`[G3 ${selected} 실측]`, JSON.stringify({ p, r0, r1, ev }));
    expect(ev, '★네이티브 끌기 0 · mouseup 1').toEqual({ dragstart: 0, mouseup: 1 });
    expect(r1[0] - r0[0] > 20, `★블럭이 따라옴 ${r0} → ${r1}`).toBe(true);
    expect((await selState(page)).s2, '★다음 섹션 안 골라짐').toBe(false);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('G4 섹션 사이 틈 그냥 클릭(안 고른 채) → 걸친 블럭이 골라짐 · 다음 섹션 아님', async ({ page }) => {
  const errs = await scene(page);
  const p = await probeGap(page);
  expect([p.inBlock, p.hitIsHz], `[전제] ${JSON.stringify(p)}`).toEqual([true, true]);
  await page.mouse.click(p.x, p.y); await raf(page);
  expect(await selState(page), '★블럭 고름 · 섹션 2 안 고름').toEqual({ block: true, s2: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G5 [지킴] 섹션 Clip content 켬(걸친 부분 안 그려짐) → 섹션 사이 틈 클릭 = 다음 섹션 몫', async ({ page }) => {
  const errs = await scene(page, { clip: true });
  const p = await probeGap(page);
  expect([p.inBlock, p.hitIsHz, p.clip !== 'none'], `[전제] 잘림 ${JSON.stringify(p)}`).toEqual([true, true, true]);
  const r0 = await rectV(page);
  await page.mouse.click(p.x, p.y); await raf(page);
  expect([(await selState(page)).block, await rectV(page)], '★블럭 안 고름 · 제자리').toEqual([false, r0]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
