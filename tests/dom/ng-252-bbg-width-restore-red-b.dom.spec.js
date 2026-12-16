/* ng-252-bbg-width-restore-red-b.dom.spec.js — #252 T2-15510-24 재현 → 빨 · imac-탑-b-빨 · 앱 0
 *   현빈 원문: 새 그리드(ss_44q60_ayx68iu) 블록배경 켠 상태서 너비 아웃라인 핸들로 줄였다 펼치면 처음값 복원 안 됨
 *   재현(인텔 · ng c0fad2d36 · 배율 100 · 꽉 찬 2×2): 오른 변 손잡이(.ss-resize-handle.e) 진짜 끌기 −200 → 놓음 → +300(넘겨 폄)
 *     블록배경 끔 = 796(처음 폭 · 섹션 안쪽)에서 멈춤 · 블록배경 켬 = 896 까지 커짐 → 감싼 틀(856) 밖 70 · 처음 꼴(틀 좌우 30 · 칸 398) 안 옴
 *     (−200 → +200 정확히 = 보이는 값 돌아옴 · 호스트 100% → 796px 굳음은 블록배경 없이도 같음 = 이 줄 뜻 밖)
 *   빨 R1 = 블록배경 켠 꽉 찬 그리드 −200 → +300 = 처음 꼴(호스트 796 · 틀 856 · 좌우 30 · 칸 398)
 *   대조(초) K1 = 블록배경 끈 같은 끌기 = 처음 꼴 · K2 = 폭 600 호스트(틀 min-content hug · 5-7) 블록배경 켬 −200 → +200 = 처음 꼴
 *   R2(네갭 리뷰 · 탑-b) = stack 프레임 안(섹션 직속 아님) 새 그리드 + 블록배경 — −200 → +300 = 호스트 = 틀 부모 안쪽 − 틀 좌우 패딩·테두리·마진 · 배경 밖 0
 *   ⚠ #255(T2-27 «배경 밖 나가게» 옵션)와 맞닿음 — 기본 = 못 나감으로 봄 · 판 = 탑-b/지디 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const D = 200;
async function openNg(page) {   // newgrid-5-6-5-7-f4 openNg 꼴
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page);
  await page.evaluate(async () => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.applyZoom?.(100); window.deselectAll?.(); await window.addSection();
    window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); window._activeFrame = null;
    window.__gHost = document.getElementById(window.addFrameGrid({ cols: 2, rows: 2 })); });
  await page.waitForFunction(() => !!window.__gHost, null, { timeout: 15000 });
  expect(await page.evaluate(() => window.currentZoom), '[전제] 배율 100%').toBe(100);
}
async function pickHost(page) {
  if (await page.evaluate(() => window.__gHost.classList.contains('selected') && !!document.querySelector('#ss-handles-overlay .ss-resize-handle.e'))) return;
  await page.evaluate(() => { const h = window.__gHost; h.scrollIntoView({ block: 'center' }); const b = h.getBoundingClientRect(), t = document.elementFromPoint(b.left + 3, b.top + 3) || h;
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + 3, clientY: b.top + 3 };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((k) => t.dispatchEvent(new (k.startsWith('pointer') ? PointerEvent : MouseEvent)(k, o))); });
  await expect.poll(() => page.evaluate(() => window.__gHost.classList.contains('selected')), { message: '[전제] 새 그리드 호스트 고름', timeout: 6000 }).toBe(true);
}
async function bbgOn(page) {
  const ok = await page.evaluate(() => { const b = document.getElementById('ss-grid-bbg-toggle'); if (b && !b.disabled) { b.click(); return 'btn'; } return window.frameGridBlockBg?.(window.__gHost) ? 'fn' : null; });
  expect(ok, '[전제] 블럭 배경 켬').toBeTruthy();
  await expect.poll(() => page.evaluate(() => window.__gHost.parentElement?.dataset.gridBbg === '1'), { message: '[전제] 감싼 틀 생김', timeout: 5000 }).toBe(true);
  await raf(page);
}
const snap = (page) => page.evaluate(() => { const h = window.__gHost, w = h.parentElement, H = h.getBoundingClientRect(), W = w.getBoundingClientRect();
  return { hostW: Math.round(H.width), hostDsW: h.dataset.width ?? null, hostStyleW: h.style.width, hostFB: h.dataset.fullBleed ?? null, wrapW: Math.round(W.width), wrapL: Math.round(H.left - W.left), wrapR: Math.round(W.right - H.right),
    wrapStyleW: w.dataset.gridBbg === '1' ? w.style.width : '(no wrap)', cells: [...h.children].filter((k) => window.isFrameGridCell?.(k)).map((k) => k.offsetWidth) }; });
async function dragE(page, dx) {
  const p = await page.evaluate(() => { const e = document.querySelector('#ss-handles-overlay .ss-resize-handle.e'); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(p, '[전제] 호스트 오른 변 손잡이(.ss-resize-handle.e) 보임').toBeTruthy();
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + dx / 2, p.y, { steps: 6 }); await page.mouse.move(p.x + dx, p.y, { steps: 6 }); await raf(page); await page.mouse.up(); await raf(page);
}
for (const [title, bbg, w0, back] of [
  ['★R1 블록배경 켠 꽉 찬 새 그리드 — −200 → +300(넘겨 폄) = 처음 꼴(틀 안)', true, null, 300],
  ['K1 [대조] 블록배경 끈 꽉 찬 새 그리드 — −200 → +300 = 처음 꼴', false, null, 300],
  ['K2 [대조] 블록배경 켠 폭 600 새 그리드(틀 hug) — −200 → +200 = 처음 꼴', true, 600, 200],
]) {
  test(title, async ({ page }) => {
    await openNg(page);
    if (w0) await page.evaluate((w0) => { const h = window.__gHost; window.deselectAll(); h.classList.add('selected'); window._activeFrame = h; window.showFrameProperties(h); const e = document.getElementById('ss-width-num'); e.value = String(w0); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); window.deselectAll(); }, w0);
    if (w0) expect(await page.evaluate(() => window.__gHost.offsetWidth), `[전제] 호스트 폭 ${w0}`).toBe(w0);
    if (bbg) { await pickHost(page); await bbgOn(page); }
    await pickHost(page); await raf(page);
    let _w = -1;   // 장면 굳음 기다림(섹션 폭 늦게 잡히면 첫 판 318 — 인텔 ×3 중 1 실측)
    await expect.poll(async () => { const w = (await snap(page)).hostW, ok = w === _w && w >= 500; _w = w; return ok; }, { message: '[전제] 호스트 폭 굳음(≥500 · 두 번 같음)', timeout: 6000, intervals: [100] }).toBe(true);
    const s0 = await snap(page);
    await dragE(page, -D);
    const s1 = await snap(page);
    expect(s1.hostW, `[전제] 줄임 먹음(${s0.hostW} → ${s1.hostW})`).toBe(s0.hostW - D);
    await pickHost(page);
    await dragE(page, +back);
    const s2 = await snap(page);
    console.log('#252', title, '\n S0', JSON.stringify(s0), '\n S1', JSON.stringify(s1), '\n S2', JSON.stringify(s2));
    const look = (x) => ({ hostW: x.hostW, wrapW: x.wrapW, wrapL: x.wrapL, wrapR: x.wrapR, cells: x.cells });
    expect(look(s2), `${title.startsWith('★') ? '★' : ''}줄였다 편 뒤 보이는 꼴 = 처음(호스트·틀 폭 · 틀 좌우 · 칸 폭)`).toEqual(look(s0));
  });
}
async function pickDeep(page) {   // R2 — 프레임 안 호스트: 누를 때마다 한 겹씩 들어감(프레임 → 틀 → 호스트) · 호스트 골라지면 멈춤
  for (let n = 0; n < 4; n++) {
    if (await page.evaluate(() => window.__gHost.classList.contains('selected') && !!document.querySelector('#ss-handles-overlay .ss-resize-handle.e'))) return;
    await page.evaluate(() => { const h = window.__gHost; h.scrollIntoView({ block: 'center' }); const b = h.getBoundingClientRect(), t = document.elementFromPoint(b.left + 3, b.top + 3) || h;
      const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + 3, clientY: b.top + 3 };
      ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((k) => t.dispatchEvent(new (k.startsWith('pointer') ? PointerEvent : MouseEvent)(k, o))); });
    await raf(page);
  }
  expect(await page.evaluate(() => window.__gHost.classList.contains('selected')), '[전제] 새 그리드 호스트 고름(프레임 안 · 누름 넷 안)').toBe(true);
}
test('★R2 stack 프레임 안 새 그리드 + 블록배경 — −200 → +300 = 호스트 = 틀 부모 안쪽 − 틀 좌우 패딩(배경 밖 0)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page);
  await page.evaluate(async () => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.applyZoom?.(100); window.deselectAll?.(); await window.addSection();
    const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameBlock({ fullWidth: true }); const f = [...sec.querySelectorAll('.frame-block')].pop(); f.id = f.id || 'stackF'; window.__f = f;   // stack(흐름) 프레임 = fullWidth 꼴(블록배경 틀과 같은 makeFrameBlock 갈래)
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const h = document.getElementById(window.addFrameGrid({ cols: 2, rows: 2 })); window.__gHost = h;
    if (typeof f._acceptIntoFrame === 'function') f._acceptIntoFrame(h); else f.appendChild(h);   // 새 그리드 입구는 섹션 자리만 → 레이어 놓기 문(_acceptIntoFrame · C7c 66)으로 프레임 안에
    window.deselectAll(); window._activeFrame = null; });
  await page.waitForFunction(() => !!window.__gHost, null, { timeout: 15000 });
  expect(await page.evaluate(() => ({ inFrame: window.__gHost.parentElement === window.__f, stack: window.__f.dataset.freeLayout !== 'true' && getComputedStyle(window.__f).position !== 'absolute', secDirect: window.__f.parentElement.classList.contains('section-inner') })),
    '[전제] 새 그리드 = stack 프레임 직속 · 프레임 = 섹션 흐름 안(그리드는 섹션 직속 아님)').toEqual({ inFrame: true, stack: true, secDirect: true });
  await pickDeep(page); await bbgOn(page);
  expect(await page.evaluate(() => window.__gHost.parentElement.parentElement === window.__f), '[전제] 감싼 틀 = 프레임 안').toBe(true);
  await pickDeep(page); await raf(page);
  let _w = -1;
  await expect.poll(async () => { const w = (await snap(page)).hostW, ok = w === _w && w >= 300; _w = w; return ok; }, { message: '[전제] 호스트 폭 굳음', timeout: 6000, intervals: [100] }).toBe(true);
  const s0 = await snap(page);
  await dragE(page, -D);
  const s1 = await snap(page);
  expect(s1.hostW, `[전제] 줄임 먹음(${s0.hostW} → ${s1.hostW})`).toBe(s0.hostW - D);
  await pickDeep(page);
  await dragE(page, +300);
  const s2 = await snap(page);
  const room = await page.evaluate(() => { const w = window.__gHost.parentElement, p = w.parentElement, cp = getComputedStyle(p), cw = getComputedStyle(w), n = (v) => parseFloat(v) || 0;
    const inner = p.clientWidth - n(cp.paddingLeft) - n(cp.paddingRight);
    return { inner, want: Math.round(inner - n(cw.paddingLeft) - n(cw.paddingRight) - n(cw.borderLeftWidth) - n(cw.borderRightWidth) - n(cw.marginLeft) - n(cw.marginRight)), padR: Math.round(n(cw.paddingRight)) }; });
  console.log('#252 R2', JSON.stringify(room), '\n S0', JSON.stringify(s0), '\n S1', JSON.stringify(s1), '\n S2', JSON.stringify(s2));
  expect({ hostW: s2.hostW, outside: s2.wrapR < room.padR }, `★R2 넘겨 편 뒤 호스트 = 틀 부모 안쪽 ${room.inner} − 틀 좌우 = ${room.want} · 배경 밖 0(오른 여백 ${s2.wrapR} ≥ 틀 패딩 ${room.padR})`).toEqual({ hostW: room.want, outside: false });
});
