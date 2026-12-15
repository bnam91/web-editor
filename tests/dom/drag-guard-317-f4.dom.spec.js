/* drag-guard-317-f4 — #317 + T6-08 공용 «끌기 막기» 빨·대조(f4 · 지디 판 · 탑 261215 · 앱 0 · 바탕 train ad989c74b)
 *   까닭 실측(f4 탐침 k5p): 섹션 직속 IAL 에셋을 포인터로 끄는 동안 그 밑 흐름 gap(gTall)에 네이티브 dragstart 가 뜨고(dragstart:gTall)
 *   에셋 그림에 pointercancel 이 와 포인터 끌기가 26px 에서 끊긴다 — 미카사 REPRO-317 ②(290→265 · ⌘Z 한 번 = 자리 그대로).
 * K5c 빨: 미카사 꼴(에셋 오른끝 94% · 가운데 높이 잡기 → 커서를 섹션 왼끝 안 12px)로 끌되 놓는 높이를 흐름 첫 gap(gA) 위로 —
 *   밑 gTall 이 네이티브로 옮겨지는 판(흐름 순서가 바뀜) → 고른 채(사람처럼) ⌘Z 한 번 = 에셋 300,60 · 흐름 순서 처음 그대로.
 *   ★전제 = «끌기 중 밑 gTall 에 네이티브 dragstart 가 왔다»(사건 탐침) — 옮겨졌느냐로 걸면 고친 판(막기)에선 영영 안 선다(s0pos 3dbfa4032 · 탑 261215).
 * 대조(지금 초 · 고친 뒤도 초여야 — 막기가 네이티브 끌기를 넓게 죽이지 않는지):
 *   C1 흐름 글 끌기(포인터 무장 없음 · 네이티브) = 옮겨짐(Body 를 Heading 위로 → BH)
 *   C2 섹션 순서 끌기 = 옮겨짐(레이어 패널 섹션 머리 S2 를 S1 머리 위로 → S2,S1,S3)
 *      (캔버스 섹션 라벨은 css pointer-events:none 이라 진짜 마우스로 못 잡는다 — 진짜 손의 섹션 순서 길 = 레이어 패널 섹션 머리)
 *   C3 레이어 패널 블럭 줄 끌기 = 캔버스 블럭 순서 바뀜(S1 의 둘째 gap 줄을 첫째 줄 위로)
 *   C4 포인터 끌기 중 창 blur(포인터 끌기 끊김) 뒤 다음 섹션 순서 끌기 = 옮겨짐(막기가 남지 않음) — 지금 초
 * 지금 판(ad989c74b ×3): K5c 3/3 빨(⌘Z 뒤 이력 pos 그대로 · len +1 = 미카사 ② 꼴) · C1~C4 3/3 초.
 * 잼: 순서 = DOM 순서 · 이력 = getHistoryTip().pos(메시지) · 놓은 뒤 «이력 멎음»(연속 rAF 여섯 번 seq·len 그대로) · 고정 대기 0.
 * 안 잰 것: 실앱(일렉트론) 진짜 OS 끌기 · ⇧⌘Z · T6-08 E1~E3 · #319 K3(손 0 · 고침 판에서 같이).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const STEPS = 20;
const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const histQuiet = (page) => page.waitForFunction(() => { const t = window.getHistoryTip?.(); const k = t ? t.seq + '/' + t.len : 'n';
  if (window.__dg !== k) { window.__dg = k; window.__dgn = 0; return false; } return ++window.__dgn >= 6; }, null, { polling: 'raf', timeout: 5000 });
const tip = (page) => page.evaluate(() => { const t = window.getHistoryTip?.(); return t ? t.pos + '/' + t.len : 'n/a'; });
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function drag(page, a, b, { dwell = false } = {}) {
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  for (let i = 1; i <= STEPS; i++) await page.mouse.move(a[0] + (b[0] - a[0]) * i / STEPS, a[1] + (b[1] - a[1]) * i / STEPS);
  if (dwell) for (const d of [1, 0, 1, 0]) { await page.mouse.move(b[0] + d, b[1]); await f2(page); }   // 놓을 자리에서 dragover 몇 번(레이어 패널 놓기 줄이 그 자리로 잡히게)
  await page.mouse.up();
}
const SEC3 = ['S1', 'S2', 'S3'].map((id) => `<div class="section-block" id="${id}" data-section="1" data-name="${id}"><div class="section-hitzone"><span class="section-label" draggable="true">${id}</span></div><div class="section-inner">${id === 'S1' ? '<div class="gap-block" data-type="gap" id="g1" style="height:80px"></div><div class="gap-block" data-type="gap" id="g2" style="height:120px"></div>' : '<div class="gap-block" data-type="gap" style="height:160px"></div>'}</div></div>`).join('');
const secOrder = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas > .section-block, #canvas .section-block')].filter((e, i, a) => a.indexOf(e) === i).map((e) => e.id).join(','));
async function threeSections(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((html) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); c.insertAdjacentHTML('beforeend', html);
    window.rebindAll?.(); window.applyZoom?.(100); window.deselectAll?.(); window.buildLayerPanel?.(); }, SEC3);
  await waitZoomSettled(page, 100);
  await histQuiet(page);
  expect(await secOrder(page), '[전제] 섹션 순서 S1,S2,S3').toBe('S1,S2,S3');
  return errs;
}
/* 섹션 순서 끌기 = 레이어 패널 섹션 머리(.layer-section-header · draggable) — 진짜 손의 섹션 순서 길 */
const headerPt = (page, id) => page.evaluate((id) => { const h = [...document.querySelectorAll('.layer-section-header')].find((e) => e.querySelector('.layer-section-name')?.textContent.trim() === id);
  if (!h) return null; h.scrollIntoView({ block: 'center' }); const r = h.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.top + r.height * 0.25]; }, id);
async function sectionDrag(page, srcId, dstId) {
  const a = await headerPt(page, srcId), b = await headerPt(page, dstId);
  expect(!!a && !!b, `[전제] 레이어 패널에 ${srcId}·${dstId} 섹션 머리`).toBe(true);
  const hit = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.layer-section-header[draggable="true"]'), a);
  expect(hit, '[전제] 누를 점 = 레이어 섹션 머리(draggable)').toBe(true);
  await drag(page, [a[0], a[1]], [b[0], b[2]], { dwell: true });
  await histQuiet(page);
}

test('K5c [빨] IAL 에셋 오른끝 잡아 섹션 왼끝 쪽 · 밑 gTall 네이티브로 옮겨지는 판 → 고른 채 ⌘Z 한 번 = 전 자리·전 흐름 순서', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((PX) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sM" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sM-in"><div class="gap-block" data-type="gap" id="gA" style="height:40px"></div><div class="gap-block" data-type="gap" id="gTall" style="height:500px"></div></div></div>`);
    window.rebindAll?.(); window.applyZoom?.(100); window.deselectAll?.(); window.selectSection?.(document.getElementById('sM')); window.selectBlock?.(document.getElementById('gTall'));
    const before = new Set(document.querySelectorAll('#canvas .asset-block')); window.addAssetBlock();
    const ab = [...document.querySelectorAll('#canvas .asset-block')].find((e) => !before.has(e)); window.setAssetImageFromSrc(ab, PX); ab.style.width = '240px'; ab.style.height = '200px';
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(ab)); const p = window.OverlayFloat.posElOf(ab);
    p.style.left = '300px'; p.style.top = '60px'; p.dataset.offsetX = '300'; p.dataset.offsetY = '60'; p.dataset.dg = 'asset';
    window.deselectAll?.(); window.pushHistory?.('Ignore Auto Layout 켬');
  }, PX);
  await waitZoomSettled(page, 100);
  await histQuiet(page);
  const flow = () => page.evaluate(() => [...document.getElementById('sM-in').children].filter((e) => !e.dataset.dg).map((e) => e.id || e.className.split(' ')[0]).join(','));
  const at = () => page.evaluate(() => { const b = document.querySelector('[data-dg="asset"]'); return { parent: b.parentElement.id, left: parseFloat(b.style.left), top: parseFloat(b.style.top) }; });
  const f0 = await flow(), a0 = await at(), t0 = await tip(page);
  expect(a0, '[전제] 에셋 = 섹션 직속 300,60').toEqual({ parent: 'sM', left: 300, top: 60 });
  await page.evaluate(() => { window.__dgev = []; for (const t of ['dragstart', 'pointercancel']) document.addEventListener(t, (e) => window.__dgev.push(t + ':' + (e.target.id || String(e.target.className).split(' ')[0])), true); });
  const p = await page.evaluate(() => { const b = document.querySelector('[data-dg="asset"]'); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), s = document.getElementById('sM').getBoundingClientRect(), g = document.getElementById('gA').getBoundingClientRect();
    return { a: [r.left + r.width * 0.94, r.top + r.height / 2], b: [Math.round(s.left + 12), Math.round(g.top + 4)] }; });
  await waitZoomSettled(page, 100);
  await page.mouse.click(p.a[0], p.a[1]);
  await page.waitForFunction(() => document.querySelector('[data-dg="asset"]')?.classList.contains('selected'));
  await drag(page, p.a, p.b);
  await histQuiet(page);
  const f1 = await flow(), a1 = await at(), t1 = await tip(page), ev = await page.evaluate(() => window.__dgev);
  /* 전제 = «밑 gTall 에 네이티브 dragstart 가 왔다»(옮겨졌느냐가 아니라 — 고친 판은 그 옮김을 막으니 옮김 전제로는 영영 안 선다 · s0pos 3dbfa4032 · 탑 261215) */
  expect(ev.includes('dragstart:gTall'), `[전제] 끌기 중 밑 gTall 에 네이티브 dragstart 가 옴(흐름 ${f0} → ${f1} · 사건 ${ev.join(' ')})`).toBe(true);
  await page.keyboard.press('Meta+z');   // 고른 채(사람처럼)
  await histQuiet(page);
  const f2 = await flow(), a2 = await at(), t2 = await tip(page);
  expect({ asset: a2, flow: f2 }, `IAL 에셋 걸침 끌기(밑 gTall 네이티브 옮김) 뒤 ⌘Z 한 번 — 전 자리·전 흐름 순서 아님(놓은 뒤 에셋 ${a1.left},${a1.top} · 흐름 ${f1} · 이력 ${t0} → ${t1} → ${t2})`).toEqual({ asset: a0, flow: f0 });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C1 [대조] 흐름 글 끌기(네이티브) = 옮겨짐 — Body 를 Heading 위로 → BH', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window.applyZoom?.(100);
    const b0 = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('h2'); [...document.querySelectorAll('.text-block')].find((e) => !b0.has(e)).dataset.dg = 'H';
    const b1 = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body'); [...document.querySelectorAll('.text-block')].find((e) => !b1.has(e)).dataset.dg = 'B';
    window.deselectAll();
  });
  await waitZoomSettled(page, 100);
  const ord = () => page.evaluate(() => [...document.querySelectorAll('[data-dg]')].map((e) => e.dataset.dg).join(''));
  expect(await ord(), '[전제] HB').toBe('HB');
  const p = await page.evaluate(() => { const B = document.querySelector('[data-dg="B"]'); B.scrollIntoView({ block: 'center' }); const b = B.getBoundingClientRect(), h = document.querySelector('[data-dg="H"]').getBoundingClientRect();
    return { a: [b.left + b.width / 2, b.top + b.height / 2], b: [h.left + h.width / 2, h.top + 3] }; });
  await waitZoomSettled(page, 100);
  await drag(page, p.a, p.b);
  await histQuiet(page);
  expect(await ord(), '흐름 글 네이티브 끌기 — 안 옮겨짐').toBe('BH');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C2 [대조] 섹션 순서 끌기(레이어 패널 섹션 머리) = 옮겨짐 — S2 를 S1 위로', async ({ page }) => {
  const errs = await threeSections(page);
  await sectionDrag(page, 'S2', 'S1');
  expect(await secOrder(page), '섹션 머리 끌기 — 순서 안 바뀜').toBe('S2,S1,S3');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C3 [대조] 레이어 패널 블럭 줄 끌기 = 캔버스 블럭 순서 바뀜 — S1 둘째 gap 줄을 첫째 줄 위로', async ({ page }) => {
  const errs = await threeSections(page);
  const g = () => page.evaluate(() => [...document.querySelectorAll('#S1 .gap-block')].map((e) => e.id).join(','));
  expect(await g(), '[전제] S1 블럭 g1,g2').toBe('g1,g2');
  const p = await page.evaluate(() => { const rows = [...document.querySelectorAll('.layer-item[draggable="true"]')].filter((e) => e.offsetWidth);
    const s1h = [...document.querySelectorAll('.layer-section-header')].find((e) => e.querySelector('.layer-section-name')?.textContent.trim() === 'S1');
    const mine = rows.filter((r) => s1h && (s1h.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_FOLLOWING)).filter((r) => { const nh = [...document.querySelectorAll('.layer-section-header')].find((h) => h !== s1h && (s1h.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING)); return !nh || (r.compareDocumentPosition(nh) & Node.DOCUMENT_POSITION_FOLLOWING); });
    if (mine.length < 2) return { err: 'S1 줄 ' + mine.length };
    mine[1].scrollIntoView({ block: 'center' }); const a = mine[1].getBoundingClientRect(), b = mine[0].getBoundingClientRect();
    return { a: [a.left + a.width / 2, a.top + a.height / 2], b: [b.left + b.width / 2, b.top + b.height * 0.25] }; });
  expect(p.err, `[전제] 레이어 패널 S1 블럭 줄 둘 ${p.err || ''}`).toBeUndefined();
  await drag(page, p.a, p.b, { dwell: true });
  await histQuiet(page);
  expect(await g(), '레이어 블럭 줄 끌기 — 캔버스 순서 안 바뀜').toBe('g2,g1');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('C4 [대조] 포인터 끌기 중 창 blur 뒤 다음 섹션 순서 끌기 = 옮겨짐(막기 남지 않음)', async ({ page }) => {
  const errs = await threeSections(page);
  await page.evaluate((PX) => { const s = document.getElementById('S1'); window.selectSection?.(s);
    const before = new Set(document.querySelectorAll('#canvas .asset-block')); window.addAssetBlock();
    const ab = [...document.querySelectorAll('#canvas .asset-block')].find((e) => !before.has(e)); window.setAssetImageFromSrc(ab, PX); ab.style.width = '120px'; ab.style.height = '80px';
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(ab)); const p = window.OverlayFloat.posElOf(ab); p.style.left = '300px'; p.style.top = '40px'; p.dataset.dg = 'asset'; window.deselectAll?.(); }, PX);
  await histQuiet(page);
  const a = await page.evaluate(() => { const b = document.querySelector('[data-dg="asset"]'); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(a[0], a[1]);
  await page.waitForFunction(() => document.querySelector('[data-dg="asset"]')?.classList.contains('selected'));
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(a[0] + i * 8, a[1] + i * 4);
  await page.evaluate(() => { window.dispatchEvent(new Event('blur')); document.querySelector('[data-dg="asset"] img')?.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true })); });
  await page.mouse.up();
  await histQuiet(page);
  await sectionDrag(page, 'S2', 'S1');
  expect(await secOrder(page), '포인터 끌기가 blur 로 끊긴 뒤 섹션 머리 끌기 — 순서 안 바뀜(막기가 남음)').toBe('S2,S1,S3');
  expect(errs, errs.join('\n')).toEqual([]);
});
