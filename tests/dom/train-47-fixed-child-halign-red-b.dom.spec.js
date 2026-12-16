/* train-47-fixed-child-halign-red-b.dom.spec.js — #47 FRAME-CHILD-HALIGN-GAP-01 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 train aece5f46a
 *   원문: 프레임 안 자식(폭 좁은 블럭)의 가로 정렬이 프레임 정렬과 자식 자기 정렬 사이에서 갈리는 자리 — 뜻 = srv reviews/330-r3-261202.md 3번(지디 ⓐ · 대성 짚음):
 *     패딩 있는 흐름 프레임 가로 정렬 바꾸면 Fixed 자식은 alignSelf 만(frame-geometry.js applyFrameHAlignToChild) · full-bleed(applyBlockFullBleed) 다시 안 함
 *   장면: 섹션 > Stack 프레임(좌우 패딩 40) > 옛 그리드 Fixed(data-full-bleed + W 300 = updateGridBlock width → data-fb-w · 프레임 패딩 뚫고 놓임 · 0.9.14 에서 fbW 를 쓰는 건 그리드뿐)
 *   R1 프레임 고름 → Position 자식 줄 진짜 누름 r → l → c = 그때마다 Fixed 자식이 Fixed 자리(패딩 뚫은 가장자리 · 가운데) 다시 놓임
 *      기대(applyBlockFullBleed 규칙): r = 자식 오른 끝 = 프레임 안 테두리 오른 끝(패딩 뚫음) · l = 왼 끝 = 프레임 안 테두리 왼 끝 · c = 프레임 가운데 · 폭 300 그대로
 *   대조 K1 같은 자리 Fixed 아닌 에셋 = r/l/c 가 프레임 내용 상자(패딩 안) 끝·가운데로 감
 *   고름 = 앱 프레임 고름 문(showFrameProperties · Stack 프레임은 캔버스 누름으로 안 골라짐 · #245 와 같음) · 누름 = 진짜 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const BTN = (k) => `#panel-right [data-float-align-row="child"] [data-float-align="${k}"]`;
const PAD = 40, FBW = 300;

async function scene(page, fixed) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ fixed, PAD, FBW }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameBlock({ fullWidth: true }); const f = [...sec.querySelectorAll('.frame-block')].pop(); f.id = f.id || 'F47';
    f.dataset.padX = String(PAD); f.style.paddingLeft = PAD + 'px'; f.style.paddingRight = PAD + 'px';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = f;
    let a;
    if (fixed) {   // Fixed = 0.9.14 에서 fbW 키를 쓰는 유일한 길 = 옛 그리드(prop-grid W 칸 · updateGridBlock width → setFullBleedWidth)
      const before = new Set(sec.querySelectorAll('.grid-block')); window.addGridBlock({});
      a = [...sec.querySelectorAll('.grid-block')].find((x) => !before.has(x)); a.id = a.id || 'G47';
      a.dataset.fullBleed = 'true'; window.updateGridBlock(a.id, { width: FBW });
    } else {
      const before = new Set(sec.querySelectorAll('.asset-block')); window.addAssetBlock('small');
      a = [...sec.querySelectorAll('.asset-block')].find((x) => !before.has(x)); a.id = a.id || 'A47';
    }
    window.deselectAll(); window._activeFrame = null;
    f.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { f: f.id, a: a.id, inF: f.contains(a), flow: f.dataset.freeLayout !== 'true', fbW: a.dataset.fbW ?? null };
  }, { fixed, PAD, FBW });
  await frames2(page);
  return { errs, ...ids };
}
const geo = (page, s) => page.evaluate(({ f, a }) => { const F = document.getElementById(f), A = document.getElementById(a), fr = F.getBoundingClientRect(), ar = A.getBoundingClientRect(), cs = getComputedStyle(F), n = (v) => parseFloat(v) || 0;
  const sc = document.getElementById('canvas-scaler'), z = sc.getBoundingClientRect().width / sc.offsetWidth;   // 화면 배율 — 계산 스타일·offset 은 배치 px
  const inL = fr.left + n(cs.borderLeftWidth) * z, inR = fr.right - n(cs.borderRightWidth) * z;
  return { inL, inR, cL: inL + n(cs.paddingLeft) * z, cR: inR - n(cs.paddingRight) * z, aL: ar.left, aR: ar.right, aW: Math.round(ar.width / z), z: +z.toFixed(3), ow: A.offsetWidth, pw: A.parentElement.clientWidth, pcls: A.parentElement.className.split(' ')[0], ml: A.style.marginLeft, w: A.style.width, as: A.style.alignSelf || A.closest('.row')?.style.alignSelf || '' }; }, s);
async function pickFrame(page, s) {
  await page.evaluate((id) => { const f = document.getElementById(id); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.showFrameHandles?.(f); }, s.f);
  await rpTab(page, 'design'); await frames2(page);
  if (!(await page.evaluate(() => !!document.querySelector('#panel-right [data-float-align-row="child"]')))) {
    const t = await page.evaluate(() => { const e = document.querySelector('#panel-right [data-align-target-v="child"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    if (t) { await page.mouse.click(t.x, t.y); await frames2(page); }
  }
  expect(await page.evaluate(() => !!document.querySelector('#panel-right [data-float-align-row="child"]')), '[전제] 프레임 Position 정렬 줄 = 자식 모드').toBe(true);
}
async function press(page, k) {
  const p = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, BTN(k));
  expect(p, `[전제] 정렬 단추 ${k} 보임`).toBeTruthy();
  await page.mouse.click(p.x, p.y); await frames2(page);
}
const near = (a, b) => Math.abs(a - b) <= 1.5;

test('R1 ★패딩 40 Stack 프레임 · Fixed 자식(fbW 300) — 자식 줄 r → l → c = Fixed 자리(패딩 뚫은 끝·가운데) 다시 놓임', async ({ page }) => {
  const s = await scene(page, true);
  expect({ inF: s.inF, flow: s.flow }, '[전제] 흐름 프레임 안 에셋').toEqual({ inF: true, flow: true });
  const g0 = await geo(page, s);
  expect({ fbW: s.fbW, w: g0.aW }, `[전제] Fixed 폭 300(${JSON.stringify(g0)})`).toEqual({ fbW: String(FBW), w: FBW });
  await pickFrame(page, s);
  const out = {};
  for (const k of ['r', 'l', 'c']) {
    await press(page, k); const g = await geo(page, s);
    out[k] = { ok: k === 'r' ? near(g.aR, g.inR) : k === 'l' ? near(g.aL, g.inL) : near((g.aL + g.aR) / 2, (g.inL + g.inR) / 2), w: g.aW, as: g.as, aL: Math.round(g.aL - g.inL), aR: Math.round(g.inR - g.aR) };
  }
  console.log('#47 R1', JSON.stringify(g0), JSON.stringify(out));
  expect(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { ok: v.ok, w: v.w }])), `★R1 Fixed 자식 = 정렬마다 Fixed 자리(안 테두리 기준 왼/오 틈 ${JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [v.aL, v.aR, v.as]])))})`)
    .toEqual({ r: { ok: true, w: FBW }, l: { ok: true, w: FBW }, c: { ok: true, w: FBW } });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 같은 자리 Fixed 아닌 에셋 — 자식 줄 r → l → c = 프레임 내용 상자(패딩 안) 끝·가운데', async ({ page }) => {
  const s = await scene(page, false);
  await pickFrame(page, s);
  const out = {};
  for (const k of ['r', 'l', 'c']) {
    await press(page, k); const g = await geo(page, s);
    out[k] = k === 'r' ? near(g.aR, g.cR) : k === 'l' ? near(g.aL, g.cL) : near((g.aL + g.aR) / 2, (g.cL + g.cR) / 2);
  }
  console.log('#47 K1', JSON.stringify(out));
  expect(out, 'K1 = 내용 상자 정렬').toEqual({ r: true, l: true, c: true });
  expect(s.errs).toEqual([]);
});
