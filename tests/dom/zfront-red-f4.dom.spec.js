/* zfront-red-f4 — ⌘⌥] «맨 위로» 뒤 층 버그 빨 셋(현빈 OK «분할 집행» · 지디 판 · 탑 261215 · 앱 0 · 바탕 train f0f594922)
 *   장면 = s0pos 탐침 그대로(~/.gd-work/s0pos-keep/zfront-probe.dom.spec.js): 섹션 흐름 에셋 ab(.row 안 · 그림 300×200) + IAL 글 tb(섹션 직속 · ab 위에 걸침: 에셋 왼 +150 · 위 +60)
 *   ab 고르고 ⌘⌥](Meta+Alt+BracketRight) 뒤:
 *   R1 [빨] tb 위 «빈 자리»(tb 안 · 그림 오른끝 +10 · row 띠 투명 · 캔버스 안) 진짜 클릭 = tb 고름 — 탐침: 그 점 맨 위 = ab 의 row(투명) · tb 는 그 밑
 *   R2 [대조] 같은 판 그림 위(tb 밖) 진짜 클릭 = ab 고름(초 유지)
 *   R3 [빨] 그 뒤 새 블럭 넣기(섹션 흐름 글 · addTextBlock) = 그 섹션 맨 위 — 계산 z 가 섹션 안 다른 것 최대보다 큼 · elementFromPoint(새 블럭 가운데) = 새 블럭
 *      탐침(f0f594922): 새 IAL 글 · ⌘C/⌘V · ⌘D = z 80 > 79 = 이미 맨 위(그 길은 초) · 흐름 글 = z 0 < 79(⌘⌥] 올린 ab 단위) → 그 길로 잼
 *   ①«맨 위로 = 그림만» 은 0.9.16 몫(손 0).
 * ★0baeb2329 의 R1 «초» = 판정 헐거움(고른 섹션이 tb 를 품어 참 · s0pos 261216) → 고름 판정을 그 블럭·단위·그 안으로 좁힘(섹션·조상 0)
 * ③ 덧 넷(대성 리뷰 빈틈 · 지디 · 탑 261216 · 줄마다 테스트 따로):
 *   R3b [빨] 올린 단위보다 DOM 앞 블럭(g0) 고른 채 넣기(insertAfterSelected) = 새 것 z = 섹션 최대
 *   R3c 넣고 ⌘Z 한 번 = 전(섹션 층 값 data-z-layer·--flz·--ovz 와 DOM 바이트)
 *   R3d 같은 섹션 30번 넣기 = 층 값이 띠 안: 올린 흐름 --flz 가 흐름 기본 2 이하로 안 감 · 떠 있는 것 --ovz 가 스티커 55 이하로 안 감(f4 읽음 · 뜻 다르면 지디 판)
 *   R3e insertAfterSelected 바로 부르는 길(아래 목록 45) 중 대표 여섯 넣기 = 새 것 z = 섹션 최대
 *     목록(f0f594922 grep): js/block-factory.js:246 · js/block-factory.js:312 · js/block-factory.js:582 · js/block-factory.js:698 · js/block-factory.js:894 · js/block-factory.js:996 · js/block-factory.js:1061 · js/block-factory.js:1222 · js/block-factory.js:1287 · js/block-factory.js:1337 · js/block-factory.js:1477 · js/block-factory.js:1758 · js/block-factory.js:2224 · js/block-factory.js:2254 · js/block-factory.js:3314 · js/block-factory.js:3510 · js/block-factory.js:3549 · js/blocks/banner-block.js:171 · js/blocks/banner02-block.js:464 · js/blocks/buzz-frame.js:414 · js/blocks/canvas-block.js:1652 · js/blocks/cert-block.js:366 · js/blocks/chat-block.js:332 · js/blocks/comparison-block.js:850 · js/blocks/coupon-block.js:451 · js/blocks/grid-block.js:3386 · js/blocks/iconify-block.js:81 · js/blocks/infocard-block.js:166 · js/blocks/innercard-block.js:104 · js/blocks/laurel-block.js:506 · js/blocks/mockup-block.js:289 · js/blocks/mockup-block.js:422 · js/blocks/modal-block.js:1104 · js/blocks/qa-block.js:98 · js/blocks/quote-block.js:695 · js/blocks/radial-block.js:985 · js/blocks/slide-block.js:727 · js/blocks/step-block.js:392 · js/blocks/vector-block.js:454 · js/blocks/vector-block.js:480 · js/blocks/vector-block.js:498 · js/drag-utils.js:600 · js/drag-utils.js:621 · js/editor.js:2531 · js/frame-grid.js:1387
 * 잼: 고름 = .selected 가 tb/ab(또는 그 posEl·row) 안 · 기다림 = 조건(rAF 둘 · 고름 바뀜) · 고정 대기 0.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const until = async (page, fn, arg) => { await page.waitForFunction(fn, arg, { timeout: 2000 }).catch(() => {}); await f2(page); };

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((PX) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sM" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sM-in"><div class="gap-block" data-type="gap" id="g0" style="height:20px"></div><div class="gap-block" data-type="gap" id="gTall" style="height:400px"></div></div></div>`);
    window.rebindAll?.(); window.applyZoom?.(100); window.deselectAll?.(); window.selectSection?.(document.getElementById('sM')); window.selectBlock?.(document.getElementById('g0'));
    let b0 = new Set(document.querySelectorAll('#canvas .asset-block')); window.addAssetBlock();
    const ab = [...document.querySelectorAll('#canvas .asset-block')].find((e) => !b0.has(e)); window.setAssetImageFromSrc(ab, PX); ab.style.width = '300px'; ab.style.height = '200px'; ab.dataset.zz = 'ab';
    window.deselectAll(); window.selectSection?.(document.getElementById('sM'));
    b0 = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body');
    const tb = [...document.querySelectorAll('.text-block')].find((e) => !b0.has(e)); tb.dataset.zz = 'tb';
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(tb)); const p = window.OverlayFloat.posElOf(tb);
    const ar = ab.getBoundingClientRect(), sr = document.getElementById('sM').getBoundingClientRect();
    p.style.left = Math.round(ar.left - sr.left + 150) + 'px'; p.style.top = Math.round(ar.top - sr.top + 60) + 'px'; p.dataset.offsetX = p.style.left; p.dataset.offsetY = p.style.top;
    window.deselectAll(); window.pushHistory?.('준비');
  }, PX);
  await waitZoomSettled(page, 100);
  return errs;
}
const picked = (page) => page.evaluate(() => { const s = [...document.querySelectorAll('#canvas .selected')];
  const tb = document.querySelector('[data-zz="tb"]'), tp = window.OverlayFloat.posElOf(tb), ab = document.querySelector('[data-zz="ab"]'), au = window.OverlayFloat.flowLayerUnitOf(ab);
  /* ★판정 좁힘(s0pos 짚음 261216): «고른 것이 tb/ab 를 품음»(e.contains) = 섹션 고름도 참이 됐다(R1 헛초) → 그 블럭·그 단위·그 안 요소만 · 섹션·조상 0 */
  return { tb: s.some((e) => e === tb || e === tp || tp.contains(e)) || document.activeElement?.closest?.('[data-zz="tb"]') != null, ab: s.some((e) => e === ab || e === au || au.contains(e)), sel: s.map((e) => e.id || String(e.className).split(' ')[0]) }; });
async function raiseAsset(page) {
  const apt = await page.evaluate(() => { const r = document.querySelector('[data-zz="ab"]').getBoundingClientRect(); return [r.left + 20, r.top + 20]; });
  await page.mouse.click(apt[0], apt[1]);
  await until(page, () => !!document.querySelector('[data-zz="ab"]').closest('.selected, [data-zz="ab"].selected') || document.querySelector('[data-zz="ab"]').classList.contains('selected'));
  expect((await picked(page)).ab, '[전제] 그림 클릭 = ab 고름').toBe(true);
  const z0 = await page.evaluate(() => getComputedStyle(window.OverlayFloat.flowLayerUnitOf(document.querySelector('[data-zz="ab"]'))).zIndex);
  await page.keyboard.press('Meta+Alt+BracketRight');
  await until(page, (z0) => getComputedStyle(window.OverlayFloat.flowLayerUnitOf(document.querySelector('[data-zz="ab"]'))).zIndex !== z0, z0);
  return apt;
}

test('R1 [빨] ⌘⌥] 뒤 tb 위 빈 자리(그림 밖 · row 투명) 클릭 = tb 고름', async ({ page }) => {
  const errs = await scene(page);
  await raiseAsset(page);
  const pt = await page.evaluate(() => { const tr = window.OverlayFloat.posElOf(document.querySelector('[data-zz="tb"]')).getBoundingClientRect(), ar = document.querySelector('[data-zz="ab"]').getBoundingClientRect();
    const w = document.getElementById('canvas-wrap').getBoundingClientRect(), x = ar.right + 10;   // 그림 오른끝 +10 = tb 안 · 그림 밖 · 캔버스 안(첫 판 tb 오른끝 −4 는 우측 패널 밑이었다)
    return x < tr.right && x < w.right ? [x, tr.top + tr.height / 2] : null; });
  expect(pt, '[전제] 그림 오른끝 +10 이 tb 안 · 캔버스 안').not.toBeNull();
  expect(await page.evaluate(([x, y]) => document.elementsFromPoint(x, y).some((e) => e.closest('[data-zz="tb"]')), pt), '[전제] 그 점 밑에 tb 가 있음').toBe(true);
  expect(await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), au = window.OverlayFloat.flowLayerUnitOf(document.querySelector('[data-zz="ab"]')); return !!e && (e === au || (au.contains(e) && !e.closest('[data-zz="ab"] .asset-img'))); }, pt), '[전제] 그 점 맨 위 = ab 의 row(투명 · 그림 밖)').toBe(true);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); });
  await page.mouse.click(pt[0], pt[1]);
  await until(page, () => !!document.querySelector('#canvas .selected'));
  const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return (e?.className || e?.tagName) + ' ⊂ ' + (e?.closest('[data-zz]')?.dataset.zz || (e?.closest('.row') ? 'row' : '-')); }, pt);
  const pk = await picked(page);
  expect(pk.tb, `⌘⌥] 뒤 tb 위 빈 자리 클릭이 tb 를 못 고름(그 점 맨 위 = ${hit} · 고른 것 ${pk.sel.join(',')})`).toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R2 [대조] ⌘⌥] 뒤 그림 위 클릭 = ab 고름', async ({ page }) => {
  const errs = await scene(page);
  const apt = await raiseAsset(page);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); });
  await page.mouse.click(apt[0], apt[1]);
  await until(page, () => !!document.querySelector('#canvas .selected'));
  expect((await picked(page)).ab, '[대조] ⌘⌥] 뒤 그림 클릭 = ab 고름').toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R3 [빨] ⌘⌥] 뒤 새로 넣은 흐름 글 = 그 섹션 맨 위(계산 z 최대 · elementFromPoint 맨 위)', async ({ page }) => {
  const errs = await scene(page);
  await raiseAsset(page);
  await page.evaluate(() => { window.deselectAll(); window.selectSection?.(document.getElementById('sM'));
    const b0 = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('h2'); const t = [...document.querySelectorAll('.text-block')].find((e) => !b0.has(e)); t.dataset.zz = 'nw'; window.deselectAll(); });   // 흐름 글 하나(섹션 흐름 · IAL 아님)
  await f2(page);
  const r = await page.evaluate(() => { const nw = window.OverlayFloat.posElOf(document.querySelector('[data-zz="nw"]')), sec = document.getElementById('sM');
    const z = (e) => { const v = parseInt(getComputedStyle(e).zIndex, 10); return Number.isFinite(v) ? v : 0; };
    const units = [...sec.children, ...document.getElementById('sM-in').children].filter((e) => e !== nw && !e.contains(nw) && !([...e.classList].some((c) => c.startsWith('section-'))) && getComputedStyle(e).position !== 'static');   /* ★자 갈음(f8 탐침 261220): 섹션 UI(.section-toolbar z200 · hitzone · bottom-handle · section-inner 등 section-* 직속)는 셈 밖 = 내용 층 중 맨 위 */
    const others = Math.max(...units.map(z), -Infinity), b = nw.getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    const ab = document.querySelector('[data-zz="ab"]').getBoundingClientRect();
    return { over: b.left < ab.right && b.right > ab.left && b.top < ab.bottom && b.bottom > ab.top, zNew: z(nw), zOthers: others, top: !!e?.closest('[data-zz="nw"]') || nw.contains(e), hit: (e?.className || e?.tagName) + ' ⊂ ' + (e?.closest('[data-zz]')?.dataset.zz || '-') }; });
  expect({ zAbove: r.zNew > r.zOthers, top: r.top }, `⌘⌥] 뒤 새 블럭이 섹션 맨 위 아님(새 z ${r.zNew} · 다른 것 최대 ${r.zOthers} · 가운데 맨 위 = ${r.hit})`).toEqual({ zAbove: true, top: true });
  expect(errs, errs.join('\n')).toEqual([]);
});

/* ── ③ 덧 넷 ── */
const LAYERS = `(() => { const sec = document.getElementById('sM'); const z = (e) => { const v = parseInt(getComputedStyle(e).zIndex, 10); return Number.isFinite(v) ? v : 0; };
  const units = () => [...sec.children, ...document.getElementById('sM-in').children].filter((e) => !([...e.classList].some((c) => c.startsWith('section-'))));   // ★섹션 UI 뺌(f8 탐침 · 내용 층만)
  return { z, units, snap: () => units().map((e) => [e.id || e.className.split(' ')[0], e.dataset.zLayer || '', e.style.getPropertyValue('--flz'), e.style.getPropertyValue('--ovz')].join('|')).join(' ; '),
    maxOther: (el) => Math.max(...units().filter((e) => e !== el && !e.contains(el) && !el.contains(e) && getComputedStyle(e).position !== 'static').map(z), -Infinity) }; })()`;
/* 새로 넣고 그 «흐름 단위»(row/tf) 를 돌려줌 — 넣기 전 섹션 자식 집합 차 */
async function addAndUnit(page, call, pickId) {
  return page.evaluate(([call, pickId, L]) => { const T = eval(L); window.deselectAll();
    if (pickId) window.selectBlock?.(pickId); else window.selectSection?.(document.getElementById('sM'));
    const before = new Set(T.units()); (0, eval)(call); const nw = T.units().find((e) => !before.has(e));
    if (!nw) return { none: true }; nw.dataset.zzNew = '1'; return { z: T.z(nw), others: T.maxOther(nw), id: nw.id || nw.className.split(' ')[0] }; }, [call, pickId, LAYERS]);
}
test('R3b [빨] ⌘⌥] 뒤 올린 단위보다 DOM 앞 블럭(g0) 고른 채 넣기 = 새 것 z 섹션 최대', async ({ page }) => {
  const errs = await scene(page); await raiseAsset(page);
  const r = await addAndUnit(page, "window.addTextBlock('h2')", 'g0');
  expect(r.none, '[전제] 새 단위 생김').toBeUndefined();
  const before = await page.evaluate(() => { const nw = document.querySelector('[data-zz-new]'), au = window.OverlayFloat.flowLayerUnitOf(document.querySelector('[data-zz="ab"]')); return !!(nw.compareDocumentPosition(au) & Node.DOCUMENT_POSITION_FOLLOWING); });
  expect(before, '[전제] 새 단위가 올린 ab 단위보다 DOM 앞').toBe(true);
  expect(r.z > r.others, `R3b DOM 앞에 넣은 새 블럭 z ${r.z} ≤ 섹션 다른 것 최대 ${r.others}`).toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});
test('R3c ⌘⌥] 뒤 넣고 ⌘Z 한 번 = 층 값·DOM 바이트 전 그대로', async ({ page }) => {
  const errs = await scene(page); await raiseAsset(page);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); });
  const s0 = await page.evaluate((L) => { const T = eval(L); return { layers: T.snap(), html: document.getElementById('sM').outerHTML.replace(/ class="[^"]*"/g, '') }; }, LAYERS);
  await addAndUnit(page, "window.addTextBlock('h2')", null);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); });
  await page.keyboard.press('Meta+z');
  await until(page, () => !document.querySelector('[data-zz-new]'));
  const s1 = await page.evaluate((L) => { const T = eval(L); return { layers: T.snap(), html: document.getElementById('sM').outerHTML.replace(/ class="[^"]*"/g, '') }; }, LAYERS);
  const at = (() => { let i = 0; while (i < s0.html.length && s0.html[i] === s1.html[i]) i++; return i; })();
  expect({ layers: s1.layers === s0.layers, html: s1.html === s0.html }, `R3c 넣고 ⌘Z 한 번 — 층 값 ${s1.layers === s0.layers ? '같음' : s0.layers + ' → ' + s1.layers} · DOM ${s1.html === s0.html ? '같음' : `다름 @${at} «${s0.html.slice(Math.max(0, at - 50)).slice(0, 110)}» vs «${s1.html.slice(Math.max(0, at - 50)).slice(0, 110)}»`}`).toEqual({ layers: true, html: true });
  expect(errs, errs.join('\n')).toEqual([]);
});
test('R3d ⌘⌥] 뒤 같은 섹션 30번 넣기 = 층 값 띠 안(올린 흐름 --flz > 2 · 떠 있는 것 --ovz > 55)', async ({ page }) => {
  const errs = await scene(page); await raiseAsset(page);
  for (let i = 0; i < 30; i++) await addAndUnit(page, "window.addTextBlock('body')", null);
  const r = await page.evaluate((L) => { const T = eval(L); const flz = [], ovz = [];
    T.units().forEach((e) => { const f = parseInt(e.style.getPropertyValue('--flz'), 10), o = parseInt(e.style.getPropertyValue('--ovz'), 10); if (Number.isFinite(f)) flz.push(f); if (Number.isFinite(o)) ovz.push(o); });
    return { flzMin: flz.length ? Math.min(...flz) : null, ovzMin: ovz.length ? Math.min(...ovz) : null, n: T.units().length }; }, LAYERS);
  expect({ flz: r.flzMin == null || r.flzMin > 2, ovz: r.ovzMin == null || r.ovzMin > 55 }, `R3d 30번 넣은 뒤 층 값 띠 밖(올린 흐름 --flz 최소 ${r.flzMin} · 떠 있는 것 --ovz 최소 ${r.ovzMin} · 단위 ${r.n})`).toEqual({ flz: true, ovz: true });
  expect(errs, errs.join('\n')).toEqual([]);
});
for (const [name, call] of [['글', "window.addTextBlock('h2')"], ['에셋', 'window.addAssetBlock()'], ['도형', "window.addShapeBlock('rectangle')"], ['프레임', 'window.addFrameBlock()'], ['옛 그리드', 'window.addGridBlock()'], ['아이콘 원', 'window.addIconCircleBlock()']]) {
  test(`R3e ⌘⌥] 뒤 insertAfterSelected 길 · ${name} 넣기 = 새 것 z 섹션 최대`, async ({ page }) => {
    const errs = await scene(page); await raiseAsset(page);
    const r = await addAndUnit(page, call, null);
    expect(r.none, `[전제] ${name} 새 단위 생김`).toBeUndefined();
    expect(r.z > r.others, `R3e ${name}(${r.id}) z ${r.z} ≤ 섹션 다른 것 최대 ${r.others}`).toBe(true);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
