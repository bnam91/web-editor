/* parity5-layer-drop-panel-w-f4.dom.spec.js — PARITY5 곁(미카사 GRADE-PARITY5-15c0aee2a ◑1 · 지디 새 줄 · 탑 261213) · f4 · 빨 먼저 · 앱 0 · 바탕 15c0aee2a(f5)
 *   무엇: 새 그리드 호스트를 고른 채 레이어 줄을 끌어 자유배치 프레임(frA · 안쪽 716) 줄에 놓은 «바로 뒤» Design W 칸(#ss-width-num) = 573(= 놓인 폭)
 *     지금 = 놓기 전 흐름 폭 남음(앱 716 · 이 장면 섹션 안쪽)(패널이 놓기 뒤 다시 안 그려짐 · 다시 고르면 573) = 빨
 *   길 = 레이어 패널 HTML5 끌기(layer-panel-items.js _bindLayerInto · dragstart→dragover→drop→dragend · 미카사 실클릭 길) · 장면 = parity5-free-frame-grid-width(f3) 꼴
 *   양성대조 = 레이어 줄로 다시 고르면 573(지금도 초) · 전제 = 놓인 폭 573 · 놓기 전 W 716 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const SEC = `<div class="section-block" id="sF" data-section="1" data-name="sF"><div class="section-hitzone"></div><div class="section-inner" id="innerF">
  <div class="gap-block" data-type="gap" style="height:30px"></div>
  <div class="frame-block" id="frA" data-free-layout="true" style="position:relative;width:716px;height:420px;margin:0 auto;background:#f4f4f8"></div>
  <div class="gap-block" data-type="gap" style="height:60px"></div></div></div>`;
const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const wBox = (page) => page.evaluate(() => document.getElementById('ss-width-num')?.value ?? null);

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1400 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await bootApp(page);
  const id = await page.evaluate((html) => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true });
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    window.selectSection(document.getElementById('sF')); window._activeFrame = null;
    const h = window.addFrameGrid({ cols: 2, rows: 2 }); window.buildLayerPanel?.(); return typeof h === 'string' ? h : h?.id;
  }, SEC);
  await raf2(page);
  await page.evaluate((id) => document.getElementById(id)._layerItem.click(), id);   // 레이어 줄로 고름(미카사 길)
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), { message: '[전제] 호스트 고름' }).toBe(true);
  const w0 = await page.evaluate((id) => document.getElementById(id).offsetWidth, id);   // 흐름 폭(이 장면 = 섹션 안쪽 · 앱 실측 716)
  await expect.poll(() => wBox(page), { message: `[전제] 놓기 전 W 칸 = 흐름 폭 ${w0}` }).toBe(String(w0));
  expect(w0, '[전제] 놓기 전 폭 ≠ 573').not.toBe(573);
  return { errs, id };
}
/* 레이어 줄 끌어 frA 줄 머리 가운데에 놓기 — 한 DataTransfer 로 dragstart→dragover→drop→dragend */
const layerDrop = (page, id) => page.evaluate((id) => {
  const src = document.getElementById(id)._layerItem, fr = document.getElementById('frA')._layerItem;
  const srcH = src.querySelector('.layer-item-header, .layer-row, [draggable="true"]') || src;
  const dst = fr.querySelector('.layer-item-header, .layer-row') || fr;
  const r = dst.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, dt = new DataTransfer();
  const fire = (el, type, cx, cy) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt, clientX: cx, clientY: cy }));
  const sr = srcH.getBoundingClientRect();
  fire(srcH, 'dragstart', sr.left + 8, sr.top + sr.height / 2);
  fire(dst, 'dragenter', x, y); fire(dst, 'dragover', x, y); fire(dst, 'drop', x, y); fire(srcH, 'dragend', x, y);
  return { hadSrc: !!srcH, hadDst: !!dst };
}, id);

test('P5 곁 — 새 그리드 레이어 끌어 자유 프레임에 놓은 바로 뒤 W 칸 = 573', async ({ page }) => {
  const { errs, id } = await scene(page);
  await layerDrop(page, id); await raf2(page);
  const g = await page.evaluate((id) => { const el = document.getElementById(id), fr = document.getElementById('frA'); return { inFrame: fr.contains(el), w: el.offsetWidth, fcw: fr.clientWidth, sel: el.classList.contains('selected') }; }, id);
  expect(g.inFrame, '[전제] 레이어 놓기로 frA 안').toBe(true);
  expect(g.w, '[전제] 놓인 폭 = round(716 × 0.8) = 573(PARITY 5 bdba6d213)').toBe(Math.round(g.fcw * 0.8));
  expect(g.sel, '[전제] 놓은 뒤에도 고름 그대로').toBe(true);
  await expect.poll(() => wBox(page), { message: '★놓은 바로 뒤 Design W 칸(#ss-width-num) = 573(지금 놓기 전 폭 남음 · 미카사 ◑1)', timeout: 3000 }).toBe(String(g.w));
  expect(errs).toEqual([]);
});
test('P5 곁 양성대조 — 놓은 뒤 레이어 줄로 다시 고르면 W 칸 = 573', async ({ page }) => {
  const { id } = await scene(page);
  await layerDrop(page, id); await raf2(page);
  await page.evaluate((id) => { window.deselectAll?.(); document.getElementById(id)._layerItem.click(); }, id);
  await expect.poll(() => wBox(page), { message: '다시 고름 = 573', timeout: 3000 }).toBe('573');
});

/* f5 덧 — 받기 몸 _acceptIntoFrame 바로(f3 parity5 into 꼴 · 레이어 놓기가 부르는 몸) · 고르지 않은 채 놓으면 다른 블럭 패널 그대로 */
const intoA = (page, id) => page.evaluate((id) => { const el = document.getElementById(id), fr = document.getElementById('frA'); let u = el; const p = el.closest('.row'); if (p && !p.contains(fr)) u = p; return fr._acceptIntoFrame ? fr._acceptIntoFrame(u, null) : 'no-accept'; }, id);
test('P5 곁 — 고른 채 _acceptIntoFrame 바로 뒤 W 칸 = 573(다시 안 고름)', async ({ page }) => {
  const { errs, id } = await scene(page);
  expect(await intoA(page, id), '[전제] frA 받기 몸이 받음').toBe(true); await raf2(page);
  const w = await page.evaluate((id) => document.getElementById(id).offsetWidth, id);
  expect(w, '[전제] 놓인 폭 573').toBe(573);
  await expect.poll(() => wBox(page), { message: '★_acceptIntoFrame 바로 뒤 W 칸 = 573', timeout: 3000 }).toBe('573');
  expect(errs).toEqual([]);
});
test('P5 곁 대조 — 다른 블럭(frA) 고른 채 호스트를 넣으면 패널 = frA 그대로(W 716 · 호스트로 안 바뀜)', async ({ page }) => {
  const { id } = await scene(page);
  await page.evaluate(() => { window.deselectAll?.(); document.getElementById('frA')._layerItem.click(); });
  await expect.poll(() => page.evaluate(() => document.getElementById('frA').classList.contains('selected')), { message: '[전제] frA 고름' }).toBe(true);
  await expect.poll(() => wBox(page), { message: '[전제] frA W 칸 716' }).toBe('716');
  expect(await intoA(page, id), '[전제] frA 받기 몸이 받음').toBe(true); await raf2(page);
  const s = await page.evaluate((id) => ({ fr: document.getElementById('frA').classList.contains('selected'), host: document.getElementById(id).classList.contains('selected') }), id);
  expect.soft(s, '고름 = frA 그대로 · 호스트 안 고름').toEqual({ fr: true, host: false });
  expect.soft(await wBox(page), 'W 칸 = frA 716 그대로').toBe('716');
});
