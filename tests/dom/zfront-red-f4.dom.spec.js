/* zfront-red-f4 — ⌘⌥] «맨 위로» 뒤 층 버그 빨 셋(현빈 OK «분할 집행» · 지디 판 · 탑 261215 · 앱 0 · 바탕 train f0f594922)
 *   장면 = s0pos 탐침 그대로(~/.gd-work/s0pos-keep/zfront-probe.dom.spec.js): 섹션 흐름 에셋 ab(.row 안 · 그림 300×200) + IAL 글 tb(섹션 직속 · ab 위에 걸침: 에셋 왼 +150 · 위 +60)
 *   ab 고르고 ⌘⌥](Meta+Alt+BracketRight) 뒤:
 *   R1 [빨] tb 위 «빈 자리»(tb 안 · 그림 오른끝 +10 · row 띠 투명 · 캔버스 안) 진짜 클릭 = tb 고름 — 탐침: 그 점 맨 위 = ab 의 row(투명) · tb 는 그 밑
 *   R2 [대조] 같은 판 그림 위(tb 밖) 진짜 클릭 = ab 고름(초 유지)
 *   R3 [빨] 그 뒤 새 블럭 넣기(섹션 흐름 글 · addTextBlock) = 그 섹션 맨 위 — 계산 z 가 섹션 안 다른 것 최대보다 큼 · elementFromPoint(새 블럭 가운데) = 새 블럭
 *      탐침(f0f594922): 새 IAL 글 · ⌘C/⌘V · ⌘D = z 80 > 79 = 이미 맨 위(그 길은 초) · 흐름 글 = z 0 < 79(⌘⌥] 올린 ab 단위) → 그 길로 잼
 *   ①«맨 위로 = 그림만» 은 0.9.16 몫(손 0).
 * 지금 판(f0f594922 ×3): R3 3/3 빨(새 z 0 · 다른 것 최대 79) · R2 초 · ★R1 3/3 초 = 헤드리스 재현 0(그 점 맨 위가 ab row 인데도 클릭이 tb 를 고름 · 미카사 실손 재현과 갈림) → R1 은 지킴으로 둠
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
  return { tb: s.some((e) => e === tb || e === tp || tp.contains(e) || e.contains(tb)) || document.activeElement?.closest?.('[data-zz="tb"]') != null, ab: s.some((e) => e === ab || e === au || e.contains(ab)) }; });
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
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); });
  await page.mouse.click(pt[0], pt[1]);
  await until(page, () => !!document.querySelector('#canvas .selected'));
  const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return (e?.className || e?.tagName) + ' ⊂ ' + (e?.closest('[data-zz]')?.dataset.zz || (e?.closest('.row') ? 'row' : '-')); }, pt);
  expect((await picked(page)).tb, `⌘⌥] 뒤 tb 위 빈 자리 클릭이 tb 를 못 고름(그 점 맨 위 = ${hit})`).toBe(true);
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
    const units = [...sec.children, ...document.getElementById('sM-in').children].filter((e) => e !== nw && !e.contains(nw) && !e.classList.contains('section-hitzone') && !e.classList.contains('section-inner') && getComputedStyle(e).position !== 'static');
    const others = Math.max(...units.map(z), -Infinity), b = nw.getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    const ab = document.querySelector('[data-zz="ab"]').getBoundingClientRect();
    return { over: b.left < ab.right && b.right > ab.left && b.top < ab.bottom && b.bottom > ab.top, zNew: z(nw), zOthers: others, top: !!e?.closest('[data-zz="nw"]') || nw.contains(e), hit: (e?.className || e?.tagName) + ' ⊂ ' + (e?.closest('[data-zz]')?.dataset.zz || '-') }; });
  expect({ zAbove: r.zNew > r.zOthers, top: r.top }, `⌘⌥] 뒤 새 블럭이 섹션 맨 위 아님(새 z ${r.zNew} · 다른 것 최대 ${r.zOthers} · 가운데 맨 위 = ${r.hit})`).toEqual({ zAbove: true, top: true });
  expect(errs, errs.join('\n')).toEqual([]);
});
