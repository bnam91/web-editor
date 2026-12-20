/* rp-300-float-paste-other-section-xy-f4 — #300 T5-15628-14 빨(범위 막음 줄 · 탑 261217 · 바탕 train b42d2846b · 앱 0 · 고칠 손 f9)
 *   원문(현빈 15628-14): «ab_44q60_if7onvk 복사해 ★다른 섹션에 붙여넣으면 ★x,y값 유지가 안 됨»
 *   장면 = 섹션 둘(sA·sB) · sA 에 에셋(standard) → 떠 있게(OverlayFloat.enterFloat · 자유 배치 절대) → 패널 Position X 230 · Y 170(앱 칸 · 섹션 안 상대)
 *   복사·붙이기 = 앱 안 길(window.copySelected · window.pasteClipboard = 메뉴와 같은 몸 · 진짜 ⌘C 0 · 시스템 클립보드 0)
 *   R1 [빨] sB 고른 채 붙이기 = 새 블럭 sB 안 · 떠 있음 · 섹션 안 x,y(style.left/top 과 그려진 자리) = 원본 230,170
 *   ★지디 판 261217 «한 규칙(Figma)»: 붙일 때 원본 x,y 그대로 — 그 자리가 붙일 섹션 안이고 화면에 보이면 · 아니면(섹션 밖 · 안 보임) 보이는 화면 가운데 · 같은 섹션·다른 섹션 똑같이(같은 섹션 = 원본 위 겹침 · offset 0)
 *   R2a·R2b [빨] 같은 섹션(섹션 고름 · 원본 고른 그대로) = 230,170 겹침
 *   R3 [지킴] 원본 자리(Y 900)가 붙일 섹션(sB 키 < 900 · 에셋은 sB 에 들어갈 키) 밖 = 보이는 화면 가운데(sB 안 · 보임 · 가운데 ±4)
 *   R4 [빨] 같은 섹션이나 그 자리(Y 170)가 스크롤로 안 보임 = 보이는 화면 가운데(sA 안 · 보임 · 가운데 ±4)
 *   ★지디 판 ⓑ 261217 «출처의 꼴을 지킴»: 떠 있던 블럭 = 어느 섹션에 붙여도 떠 있는 채 + 위 한 규칙 · 흐름이던 블럭 = 흐름 삽입 그대로(x,y 없음) · 새 저장 키 0
 *   R5 [빨] 떠 있는 에셋 → 흐름 섹션 sB 안 흐름 글(TB) 고른 채 붙이기 = sB 위 떠 있음(흐름에 안 낌) + 230,170 · 사본 data-* 키 ⊆ 원본 키(새 저장 키 0)
 *   R6 [지킴] 흐름 글(sA) → sB 고른 채 붙이기 = sB 흐름 삽입(떠 있음 0 · absolute 0 · left/top 0) — 지금 그대로
 *   지금(b42d2846b) 꼴 = 늘 보이는 화면 가운데(editor.js 오버레이 갈래 _viewportCenterInContainerLocal · C3) → R1·R2 빨 · R3 = 지금도 초(지킴 · 2판 실측)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const X0 = 230, Y0 = 170;
let XY = [X0, Y0];

async function scene(page, tallA = 0, tallB = 0) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async ([tallA, tallB]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const a = [...c.querySelectorAll('.section-block')].pop(); a.id = 'sA';
    await window.addSection(); const b = [...c.querySelectorAll('.section-block')].pop(); b.id = 'sB';
    window.applyZoom?.(50);
    for (const [sec, h, id] of [[a, tallA, 'gTall'], [b, tallB, 'gTallB']]) if (h) { sec.querySelector('.section-inner').insertAdjacentHTML('beforeend', `<div class="gap-block" id="${id}" data-type="gap" style="height:${h}px"></div>`); }
    window.rebindAll?.();
    window.deselectAll(); window.selectSection(a); window._activeFrame = null;
    const before = new Set(document.querySelectorAll('.asset-block')); window.addAssetBlock('standard');
    const ab = [...document.querySelectorAll('.asset-block')].find((q) => !before.has(q)); ab.id = 'AB';
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(ab) || ab);
    window.deselectAll(); window.clearHistory?.();
  }, [tallA, tallB]);
  await waitZoomSettled(page, 50);
  return errs;
}
/** 떠 있는 에셋 하나의 자리 — 섹션 안 상대(style 과 그려진 자리 · 배율 나눔) */
const info = (page, el) => page.evaluate((el) => {
  const p = window.OverlayFloat.posElOf(el) || el, s = p.closest('.section-block'), z = p.offsetWidth ? p.getBoundingClientRect().width / p.offsetWidth : 1;
  const r = p.getBoundingClientRect(), sr = s.getBoundingClientRect();
  return { sec: s.id, ov: p.dataset.overlayBlock ?? null, left: p.style.left, top: p.style.top, vx: Math.round((r.left - sr.left) / z), vy: Math.round((r.top - sr.top) / z) };
}, el);
async function pickAB(page) {
  await page.evaluate(() => document.getElementById('AB').scrollIntoView({ block: 'center' })); await raf(page);
  /* 고름 = _c7-scene clickEl 꼴(그 요소에 누름 사건 직접 · 겹침에 안 흔들림) — 1판: 화면 점 클릭이 위 여백(gap)을 맞힘 */
  await page.evaluate(() => { const el = document.getElementById('AB'), b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); });
  await raf(page);
  await expect(page.locator('#panel-right .prop-section[data-sec="position"] input[id$="-x-number"]').first(), '[전제] 떠 있는 에셋 Position X 칸').toBeVisible();
}
async function setXY(page) {
  for (const [a, v] of [['x', XY[0]], ['y', XY[1]]]) {
    const i = page.locator(`#panel-right .prop-section[data-sec="position"] input[id$="-${a}-number"]`).first();
    await i.fill(String(v)); await i.press('Enter');
  }
  await raf(page);
}
async function copyPasteTo(page, secId, beforePaste) {   // secId = null → 원본 고른 그대로 붙임 · beforePaste = 붙이기 전 스크롤 등
  const abH = await page.evaluateHandle(() => document.getElementById('AB'));
  const a = await info(page, abH);
  expect([a.sec, a.ov, a.left, a.top], `[전제] 원본 sA · 떠 있음 · X ${X0} Y ${Y0}(${JSON.stringify(a)})`).toEqual(['sA', 'true', XY[0] + 'px', XY[1] + 'px']);
  await page.evaluate(() => window.copySelected());
  const n0 = await page.evaluate(() => document.querySelectorAll('.asset-block').length);
  if (secId) await page.evaluate((id) => { window.deselectAll(); window.selectSection(document.getElementById(id)); }, secId);
  if (beforePaste) await beforePaste();
  await page.evaluate(() => window.pasteClipboard());
  await page.waitForFunction((n0) => document.querySelectorAll('.asset-block').length > n0, n0, { timeout: 3000 });
  await raf(page);
  const nw = await page.evaluateHandle(() => [...document.querySelectorAll('.asset-block')].find((q) => q.id !== 'AB' && q.closest('.section-block')));
  return { a, b: await info(page, nw) };
}
test('R1 [빨] #300 떠 있는 에셋 복사 → 다른 섹션(sB) 고른 채 붙이기 = sB 안 · 떠 있음 · x,y 원본 그대로', async ({ page }) => {
  XY = [X0, Y0];
  const errs = await scene(page);
  await pickAB(page); await setXY(page);
  const { a, b } = await copyPasteTo(page, 'sB');
  expect([b.sec, b.ov], `[전제] 새 블럭 sB · 떠 있음(${JSON.stringify(b)})`).toEqual(['sB', 'true']);
  expect([b.left, b.top, b.vx, b.vy], `#300 다른 섹션 붙이기 x,y 유지(원본 ${JSON.stringify(a)} · 지금 ${JSON.stringify(b)})`).toEqual([a.left, a.top, a.vx, a.vy]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/** 붙인 것이 «보이는 화면 가운데»인가 — 붙일 섹션 ∩ #canvas-wrap 보이는 칸의 가운데 ±4(화면 px) · 섹션 안 · 보임 */
const centred = (page, secId) => page.evaluate((secId) => {
  const nw = [...document.querySelectorAll('.asset-block')].find((q) => q.id !== 'AB' && q.closest('.section-block')); const p = window.OverlayFloat.posElOf(nw) || nw;
  const r = p.getBoundingClientRect(), s = document.getElementById(secId).getBoundingClientRect(), w = document.getElementById('canvas-wrap').getBoundingClientRect();
  const v = { l: Math.max(s.left, w.left), t: Math.max(s.top, w.top), r: Math.min(s.right, w.right), b: Math.min(s.bottom, w.bottom) };
  const inSec = r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1, seen = r.top >= w.top - 1 && r.bottom <= w.bottom + 1;
  const fits = r.width <= v.r - v.l && r.height <= v.b - v.t;
  const dc = [Math.round((r.left + r.right) / 2 - (v.l + v.r) / 2), Math.round((r.top + r.bottom) / 2 - (v.t + v.b) / 2)];
  return { sec: p.closest('.section-block')?.id, inSec, seen, centre: !fits || (Math.abs(dc[0]) <= 4 && Math.abs(dc[1]) <= 4), dc, left: p.style.left, top: p.style.top };
}, secId);
for (const [id, secId, note] of [['R2a', 'sA', '같은 섹션 · 섹션 고른 채'], ['R2b', null, '같은 섹션 · 원본 고른 그대로']]) {
  test(`${id} [빨] #300 ${note} 붙이기 = 원본 위 겹침(x,y 230,170 · offset 0)`, async ({ page }) => {
    XY = [X0, Y0];
    const errs = await scene(page);
    await pickAB(page); await setXY(page);
    const { a, b } = await copyPasteTo(page, secId);
    expect([b.sec, b.ov, b.left, b.top, b.vx, b.vy], `#300 ${note} = 원본 위 겹침(원본 ${JSON.stringify(a)} · 지금 ${JSON.stringify(b)})`).toEqual(['sA', 'true', a.left, a.top, a.vx, a.vy]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('R3 [지킴] #300 원본 자리(Y 900)가 붙일 섹션 sB 밖 = 보이는 화면 가운데', async ({ page }) => {
  XY = [X0, 900];
  const errs = await scene(page, 1500, 500);   // 2판: sB 283 < 에셋 키 → sB 에 여백 500(에셋 들어갈 키 · 900 보다 작음)
  await pickAB(page); await setXY(page);
  const h = await page.evaluate(() => [document.getElementById('sB').offsetHeight, document.getElementById('AB').offsetHeight]);
  expect(h[0] < 900 && h[1] < h[0], `[전제] sB 키 < 900 · 에셋 키 < sB 키(${h})`).toBe(true);
  const { b } = await copyPasteTo(page, 'sB', () => page.evaluate(() => document.getElementById('sB').scrollIntoView({ block: 'center' })));
  const c = await centred(page, 'sB');
  expect(c, `#300 섹션 밖 자리 = sB 보이는 화면 가운데(붙인 것 ${JSON.stringify(b)} · 잼 ${JSON.stringify(c)})`).toMatchObject({ sec: 'sB', inSec: true, seen: true, centre: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R4 [빨] #300 같은 섹션이나 그 자리(Y 170)가 스크롤로 안 보임 = 보이는 화면 가운데', async ({ page }) => {
  XY = [X0, Y0];
  const errs = await scene(page, 4000);
  await pickAB(page); await setXY(page);
  const { b } = await copyPasteTo(page, 'sA', async () => {
    await page.evaluate(() => document.getElementById('gTall').scrollIntoView({ block: 'end' })); await raf(page);
    const hid = await page.evaluate(() => { const r = document.getElementById('AB').getBoundingClientRect(), w = document.getElementById('canvas-wrap').getBoundingClientRect(); return { hid: r.top < w.top || r.top > w.bottom, abTop: Math.round(r.top), wTop: Math.round(w.top) }; });
    expect(hid.hid, `[전제] 스크롤 뒤 원본 자리(x,y 점) 안 보임(${JSON.stringify(hid)})`).toBe(true);
  });
  const c = await centred(page, 'sA');
  expect(c, `#300 안 보이는 자리 = sA 보이는 화면 가운데(붙인 것 ${JSON.stringify(b)} · 잼 ${JSON.stringify(c)})`).toMatchObject({ sec: 'sA', inSec: true, seen: true, centre: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

const tap = (page, id) => page.evaluate((id) => { const el = document.getElementById(id), b = el.getBoundingClientRect();
  const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
  el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, id);
const addFlowText = (page, secId, id, txt) => page.evaluate(([secId, id, txt]) => { const sec = document.getElementById(secId); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
  const b = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body', { content: txt }); const t = [...document.querySelectorAll('.text-block')].find((q) => !b.has(q)); t.id = id; window.deselectAll(); }, [secId, id, txt]);
test('R5 [빨] #300 ⓑ 떠 있는 에셋 → 흐름 섹션 sB 흐름 글 고른 채 붙이기 = 떠 있음 + 230,170 · 새 저장 키 0', async ({ page }) => {
  XY = [X0, Y0];
  const errs = await scene(page);
  await addFlowText(page, 'sB', 'TB', '흐름 글 B');
  await pickAB(page); await setXY(page);
  const keys0 = await page.evaluate(() => { const p = window.OverlayFloat.posElOf(document.getElementById('AB')) || document.getElementById('AB'); return Object.keys(p.dataset); });
  await page.evaluate(() => window.copySelected());
  const n0 = await page.evaluate(() => document.querySelectorAll('.asset-block').length);
  await page.evaluate(() => window.deselectAll()); await tap(page, 'TB'); await raf(page);
  expect(await page.evaluate(() => document.getElementById('TB').classList.contains('selected') || !!document.getElementById('TB').closest('.selected')), '[전제] sB 흐름 글 고름').toBe(true);
  await page.evaluate(() => window.pasteClipboard());
  await page.waitForFunction((n0) => document.querySelectorAll('.asset-block').length > n0, n0, { timeout: 3000 });
  const nw = await page.evaluateHandle(() => [...document.querySelectorAll('.asset-block')].find((q) => q.id !== 'AB' && q.closest('.section-block')));
  const b = await info(page, nw);
  const extra = await page.evaluate(([el, k0]) => { const p = window.OverlayFloat.posElOf(el) || el; return Object.keys(p.dataset).filter((k) => !k0.includes(k)); }, [nw, keys0]);
  expect([b.sec, b.ov, b.left, b.top], `#300 ⓑ 떠 있는 에셋 → 흐름 섹션 = 떠 있음 + 원 x,y(지금 ${JSON.stringify(b)})`).toEqual(['sB', 'true', X0 + 'px', Y0 + 'px']);
  expect(extra, '★새 저장 키 0(사본 data-* ⊆ 원본)').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R6 [지킴] #300 ⓑ 흐름 글(sA) → sB 고른 채 붙이기 = sB 흐름 삽입(떠 있음 0 · 좌표 0)', async ({ page }) => {
  const errs = await scene(page);
  await addFlowText(page, 'sA', 'TA', '흐름 글 A');
  await tap(page, 'TA'); await raf(page);
  await page.evaluate(() => window.copySelected());
  const n0 = await page.evaluate(() => document.querySelectorAll('.text-block').length);
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('sB')); });
  await page.evaluate(() => window.pasteClipboard());
  await page.waitForFunction((n0) => document.querySelectorAll('.text-block').length > n0, n0, { timeout: 3000 });
  const r = await page.evaluate(() => { const t = [...document.querySelectorAll('.text-block')].find((q) => q.id !== 'TA' && q.textContent.includes('흐름 글 A')); const p = window.OverlayFloat.posElOf(t) || t.closest('.frame-block[data-text-frame]') || t;
    return { sec: t.closest('.section-block')?.id, ov: p.dataset.overlayBlock ?? null, pos: p.style.position, left: p.style.left, top: p.style.top, inFlow: !!p.closest('.section-inner') }; });
  expect(r, '[지킴] 흐름 글 = sB 흐름 삽입 그대로').toEqual({ sec: 'sB', ov: null, pos: '', left: '', top: '', inFlow: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
