/* rp-395-section-bar-overlap-frame-bar.dom.spec.js — #395 SECTION-BAR-OVERLAP-FRAME-BAR-CENTER-01 빨 먼저(intel-탑-b-245 · 탑-b 261219 · 현빈 0.9.15 · 바탕 train 01ebcfe16(#248 1b3d550c0 품음) · 앱 0)
 *   원문 «섹션 바닥에 붙은 스택 프레임을 고른 채 섹션 바 가운데 32×4px 를 끌면 프레임 바(z 98)가 받아 프레임 높이가 바뀜 — 같은 자리·같은 꼴 바 둘이라 눈으로 못 가름 · 곁 #248»
 *   근거 = hub-in/mikasa3/248/QA-248-intel-미카사3.md «덧(지디)» · 지디 판: 겹친 32×4 = 섹션 바가 받음 · 프레임 바는 바 위 반쪽만
 *   장면 = rp-248 장면(스택 프레임 + 글) + 프레임 뒤 형제 걷음 → 프레임 바닥 = 섹션 바닥 − 4(미카사3 726/730 꼴 · 모자라면 담는 쪽 아래 패딩만 채움) · 배율 100 · 프레임 고름 = rp-248 frameSel 꼴
 *   [전제] 프레임 바(.ss-stack-bar) 상자 ∩ 섹션 띠(섹션 바닥 ±4 화면) ≠ 0 (겹침 있음)
 *   R1 겹친 줄 가운데 점 진짜 끌기 +80 = 섹션 높이 늘어남 · 프레임 높이·minHeight 무변
 *   K1 [대조] 겹침 밖 프레임 바(바 위 끝 +1) 진짜 끌기 +80 = 프레임 minHeight 생김(높이 늘어남)
 *   진짜 마우스 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const D = 80;
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 's395'; window.deselectAll(); window.selectSection(sec);
    const pre = new Set(sec.querySelectorAll('.frame-block')); window.addFrameBlock();
    const f = [...sec.querySelectorAll('.frame-block')].find((e) => !pre.has(e) && !e.dataset.textFrame); f.id = f.id || 'f395';
    window._activeFrame = f; window.addTextBlock('body', { content: 'stack child' });
    const tb = [...sec.querySelectorAll('.text-block')].pop(); const unit = tb.closest('.frame-block[data-text-frame="true"]') || tb; if (!f.contains(unit)) f.appendChild(unit.closest('.row') || unit);
    if (f.dataset.freeLayout === 'true') window.__convertFreeLayoutToStack?.(f); f.style.minHeight = ''; delete f.dataset.height;   /* ★기대 바뀜(#437 · f4 261220): 변환이 이제 Free 높이(520)를 바닥으로 이어받음 → 이 장면 뜻(내용에 맞춘 스택 프레임) 그대로 두려 그 바닥만 걷음 */
    /* 프레임 바닥 = 섹션 바닥(미카사3 «프레임 밑 gap 지워»): 프레임을 담은 줄 뒤 형제 걷음 */
    let top = f; while (top.parentElement && top.parentElement !== sec && !top.parentElement.classList.contains('section-inner')) top = top.parentElement;
    let n = top.nextElementSibling; while (n) { const nx = n.nextElementSibling; if (!n.classList.contains('section-bottom-handle') && !n.classList.contains('section-hitzone')) n.remove(); n = nx; }
    /* 미카사3 실측 꼴 = 프레임 바닥이 섹션 바닥보다 4 위(726 vs 730) → 바 아래 반만 섹션 띠와 겹침 */
    const gap = sec.getBoundingClientRect().bottom - f.getBoundingClientRect().bottom;
    if (gap < 4) { const inner = top.parentElement; inner.style.paddingBottom = `${(parseFloat(getComputedStyle(inner).paddingBottom) || 0) + 4 - gap}px`; }
    const s2 = await window.addSection(); s2.id = 's395b';
    window.deselectAll(); window.applyZoom?.(100); window.rebindAll?.({ preserveHistory: true }); window.clearHistory?.(); window.pushHistory?.();
    sec.scrollIntoView({ block: 'center' });
    return { sec: sec.id, f: f.id };
  });
  await waitZoomSettled(page, 100);   // 시험 손봄(탑 261219 · 인텔 장면 안 먹음) — 배율 멈춤 뒤 잼 · 뜻 무변
  await raf(page);
  return { errs, ...ids };
}
const frameSel = (page, id) => page.evaluate((i) => { const f = document.getElementById(i); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.hideFrameHandles?.(); window.showFrameHandles?.(f); }, id);
const st = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); return { mh: e.style.minHeight, off: e.offsetHeight }; }, id);
/* 바 상자 · 섹션 띠(섹션 바닥 ±4) · 겹침 */
/* 시험 손봄(탑 261219) — 상자가 두 rAF 사이 같을 때까지 잼(스크롤·배율 멎음) · 뜻 무변 */
const geo = async (page, s) => { let a = null; await expect.poll(async () => { const b = await geo1(page, s); const same = JSON.stringify(a) === JSON.stringify(b); a = b; await raf(page); return same; }, { timeout: 3000 }).toBe(true); return a; };
const geo1 = (page, s) => page.evaluate(({ sec, f }) => {
  const b = document.querySelector('#ss-handles-overlay .ss-stack-bar'), sr = document.getElementById(sec).getBoundingClientRect(), fr = document.getElementById(f).getBoundingClientRect();
  const q = b && b.getBoundingClientRect(), band = [sr.bottom - 4, sr.bottom + 4];
  return { bar: q && q.width > 0 ? { l: q.left, t: q.top, r: q.right, b: q.bottom } : null, band, fBottom: fr.bottom, secBottom: sr.bottom };
}, s);
async function realDrag(page, p, dy) {
  await page.mouse.move(p.x, p.y - 60); await raf(page); await page.mouse.move(p.x, p.y, { steps: 8 }); await raf(page);
  await page.mouse.down(); await page.mouse.move(p.x, p.y + dy, { steps: 10 }); await page.mouse.up(); await raf(page);
}

test('R1 겹친 32×4 줄 진짜 끌기 = 섹션 높이 바뀜 · 프레임 무변', async ({ page }) => {
  const s = await scene(page);
  await frameSel(page, s.f); await raf(page);
  const g = await geo(page, s);
  expect(g.bar, `[전제] 프레임 바 보임 (${JSON.stringify(g)})`).not.toBe(null);
  /* 겹침 자리 = 섹션 띠 ∩ 바 원래 꼴(프레임 바닥 ±4 · 고친 뒤 바가 줄어도 같은 자리를 누름) */
  const y0 = Math.max(g.band[0], g.fBottom - 4), y1 = Math.min(g.band[1], g.fBottom + 4);
  expect(y1 - y0, `[전제] 섹션 띠 ∩ 프레임 바 자리 겹침 ≥ 2 (${JSON.stringify(g)})`).toBeGreaterThanOrEqual(2);
  const p = { x: Math.round((g.bar.l + g.bar.r) / 2), y: Math.round((y0 + y1) / 2) };   // 시험 손봄 — 정수 점(인텔 소수 좌표 723.4 꼴) · 겹침 ≥ 2 안
  const sec0 = await st(page, s.sec), f0 = await st(page, s.f);
  await realDrag(page, p, D);
  const sec1 = await st(page, s.sec), f1 = await st(page, s.f);
  expect({ secGrew: sec1.off - sec0.off >= D - 4, fMh: f1.mh, fOff: f1.off }, `R1 (${JSON.stringify({ p, g, sec0, sec1, f0, f1 })})`).toEqual({ secGrew: true, fMh: f0.mh, fOff: f0.off });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 겹침 밖 프레임 바(위 끝 +1) 진짜 끌기 = 프레임 높이 바뀜', async ({ page }) => {
  const s = await scene(page);
  await frameSel(page, s.f); await raf(page);
  const g = await geo(page, s);
  expect(g.bar, '[전제] 프레임 바 보임').not.toBe(null);
  const p = { x: Math.round((g.bar.l + g.bar.r) / 2), y: Math.ceil(g.bar.t) + 1 };   // 시험 손봄 — 정수 점(바 위 끝 올림 +1 · 뜻 = 바 위 끝 +1 그대로)
  expect(p.y < g.band[0], `[전제] 누를 점 = 섹션 띠 밖 (${JSON.stringify(g)})`).toBe(true);
  const own = await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('.ss-stack-bar'), p);
  expect(own, '[전제] 누를 점 임자 = 프레임 바').toBe(true);
  const f0 = await st(page, s.f);
  await realDrag(page, p, D);
  const f1 = await st(page, s.f);
  expect({ mhSet: !!f1.mh, grew: f1.off - f0.off >= D - 4 }, `K1 (${JSON.stringify({ g, f0, f1 })})`).toEqual({ mhSet: true, grew: true });
  expect(s.errs).toEqual([]);
});
