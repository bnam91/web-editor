/* rp-423-stack-bar-looks-like-section-bar-f4.dom.spec.js — #423(지디 · 0.9.15 · 안 막음 · 바탕 train 8eae5b842 · 고칠 손 f7)
 *   기대 = 프레임 스택 바(.ss-stack-bar)의 «보이는 꼴»(::after 가 있으면 그것 · 없으면 바 자신)이 섹션 하단 막대(.section-bottom-handle::after)와 같음:
 *          44×4 · 반경 2px · 색 --ui-accent-primary · 불투명 .35(평소) / .6(고름) / .9(바 hover)
 *   K0 [대조] 섹션 막대 = 위 꼴(섹션 hover .35 · 막대 hover .9 · 섹션 고름 .6 · 고름+막대 hover = 고름 규칙이 이겨 .6 — 앱 그대로)
 *   R  스택 프레임 바 = 섹션 막대와 «네 꼴» 다 같음(hover · 바 hover · 고름 · 고름+바 hover) = 보임 때도 섹션 꼴(hover 에도 보임)
 *   G  프레임 안 글 진짜 누름 = 고름 결과 무변(train 8eae5b842 = 글·프레임 둘 다 .selected) · #395 반쪽·끌기 높이 = rp-395 그대로(이웃 ×1)
 *   진짜 마우스 · 고정 대기 0 · ⛔앱 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 's423'; window.deselectAll(); window.selectSection(sec);
    const pre = new Set(sec.querySelectorAll('.frame-block')); window.addFrameBlock();
    const f = [...sec.querySelectorAll('.frame-block')].find((e) => !pre.has(e) && !e.dataset.textFrame); f.id = 'f423';
    window._activeFrame = f; window.addTextBlock('body', { content: 'stack child' });
    const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.id = tb.id || 't423'; const unit = tb.closest('.frame-block[data-text-frame="true"]') || tb; if (!f.contains(unit)) f.appendChild(unit.closest('.row') || unit);
    if (f.dataset.freeLayout === 'true') window.__convertFreeLayoutToStack?.(f); f.style.minHeight = ''; delete f.dataset.height;   /* ★기대 바뀜(#437 · f4 261220): 변환이 이제 Free 높이(520)를 바닥으로 이어받음 → 이 장면 뜻(내용에 맞춘 스택 프레임) 그대로 두려 그 바닥만 걷음 */
    const inner = sec.querySelector('.section-inner'); if (inner) inner.style.paddingBottom = '160px';   // 프레임 바 ≠ 섹션 띠(#395 겹침 밖)
    window.deselectAll(); window.applyZoom?.(100); window.rebindAll?.({ preserveHistory: true }); window.clearHistory?.(); window.pushHistory?.();
    sec.scrollIntoView({ block: 'center' });
    return { sec: sec.id, f: f.id, t: tb.id, stack: f.dataset.freeLayout !== 'true' };
  });
  await waitZoomSettled(page, 100); await raf(page);
  return { errs, ...ids };
}
const frameSel = (page, id) => page.evaluate((i) => { const f = document.getElementById(i); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.hideFrameHandles?.(); window.showFrameHandles?.(f); }, id);
/* 보이는 꼴 — ::after 가 그려지면 그것(섹션 막대 꼴) · 아니면 바 자신 · 불투명 = 보이는 부분 × 바 자신 */
const LOOK = (sel) => `(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el || !el.getClientRects().length || getComputedStyle(el).display === 'none') return null;
  const a = getComputedStyle(el, '::after'), useA = a.content && a.content !== 'none' && a.content !== 'normal', s = useA ? a : getComputedStyle(el), r = el.getBoundingClientRect();
  const w = useA ? parseFloat(a.width) : r.width, h = useA ? parseFloat(a.height) : r.height;
  const op = (parseFloat(s.opacity) * (useA ? parseFloat(getComputedStyle(el).opacity) : 1));
  return { w: Math.round(w), h: Math.round(h), r: s.borderTopLeftRadius, bg: s.backgroundColor, op: Math.round(op * 100) / 100 }; })()`;
const look = (page, sel) => page.evaluate(LOOK(sel));
const accent = (page) => page.evaluate(() => { const d = document.createElement('div'); d.style.background = 'var(--ui-accent-primary)'; document.body.appendChild(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; });
const want = (bg, op) => ({ w: 44, h: 4, r: '2px', bg, op });
const G_NOW = { sel: ['F', 'T'] };   // train 8eae5b842 에서 뜬 값(글·프레임 둘 다 .selected · 차례 정렬)
const BAR = '#ss-handles-overlay .ss-stack-bar', SBH = '#s423 > .section-bottom-handle';
async function hoverEl(page, sel) {   // 띠 위쪽 줄(섹션 안 · 경계 밖 반쪽은 남이 받음) + 임자 확인
  const b = await page.locator(sel).first().boundingBox(); const p = { x: b.x + b.width / 2, y: sel === BAR ? b.y + b.height - 2 : b.y + Math.min(2, b.height / 2) };   // ★기대 바뀜(#441 안쪽 · f7 b1950fd99): 프레임 바 띠 위 반 = 변 안 블럭 위 = 블럭 임자(R4) → 바 hover 점 = 띠 아래 반(변 밖)
  await page.mouse.move(p.x, p.y, { steps: 4 }); await raf(page);
  expect(await page.evaluate(({ x, y, sel }) => !!document.elementFromPoint(x, y)?.closest(sel.split(' ').pop()), { ...p, sel }), `[전제] hover 점 임자 = ${sel}`).toBe(true);
}

/* 네 꼴 — 섹션(S)과 스택 프레임(F)에 같은 손짓: hover(안 고름) · 바 hover(안 고름) · 고름 · 고름+바 hover */
async function states(page, s, kind) {
  const out = {};
  const host = kind === 'S' ? `#${s.sec} .section-inner` : `#${s.f}`, bar = kind === 'S' ? SBH : BAR;
  const unsel = async () => { await page.mouse.move(5, 5); await page.evaluate(() => { window.deselectAll(); window.hideFrameHandles?.(); }); await raf(page); };
  const hoverHost = async () => { const b = await page.locator(host).boundingBox(); await page.mouse.move(b.x + b.width - 12, b.y + Math.min(40, b.height / 2), { steps: 4 }); await raf(page); };
  const select = () => (kind === 'S' ? page.evaluate(() => window.selectSection(document.getElementById('s423'))) : frameSel(page, s.f)).then(() => raf(page));
  await unsel(); await hoverHost(); out.hover = await look(page, bar);
  if (out.hover) { await hoverEl(page, bar); out.barHover = await look(page, bar); } else out.barHover = null;
  await unsel(); await select(); out.sel = await look(page, bar);
  if (out.sel) { await hoverEl(page, bar); out.selBarHover = await look(page, bar); } else out.selBarHover = null;
  return out;
}
test('K0 [대조] 섹션 하단 막대 = 44×4 · r2 · accent · hover .35 · 막대 hover .9 · 고름 .6', async ({ page }) => {
  const s = await scene(page); const A = await accent(page);
  const S = await states(page, s, 'S');
  console.log('[K0]', JSON.stringify(S));
  expect([S.hover, S.barHover, S.sel], 'K0 섹션 막대 계산 꼴').toEqual([want(A, 0.35), want(A, 0.9), want(A, 0.6)]);
  expect(s.errs).toEqual([]);
});
test('R #423 스택 프레임 바 = 섹션 막대와 같은 계산 꼴(네 꼴 · hover 에도 보임)', async ({ page }) => {
  const s = await scene(page);
  expect(s.stack, '[전제] 스택 프레임').toBe(true);
  const S = await states(page, s, 'S'), Fr = await states(page, s, 'F');
  console.log('[R]', JSON.stringify({ S, F: Fr }));
  expect(Fr.sel, '[전제] 고른 스택 프레임 바 보임').not.toBe(null);
  expect(Fr, 'R ★프레임 바 = 섹션 막대(hover .35 · 바 hover .9 · 고름 .6 · 고름+바 hover = 섹션과 같음)').toEqual(S);
  expect(s.errs).toEqual([]);
});
test('G 프레임 안 글 진짜 누름 = 고름 결과 지금 그대로(글·프레임)', async ({ page }) => {
  const s = await scene(page);
  const b = await page.locator(`#${s.t}`).boundingBox();
  await page.mouse.click(b.x + 8, b.y + b.height / 2); await raf(page);
  const r = await page.evaluate(({ t, f }) => ({ sel: [...document.querySelectorAll('#canvas .selected')].map((e) => e.id === f ? 'F' : e.id === t || e.contains(document.getElementById(t)) ? 'T' : 'other').sort() }), s);
  console.log('[G]', JSON.stringify(r));
  expect(r, 'G 프레임 안 글 진짜 누름 = 지금(train 8eae5b842) 그대로').toEqual(G_NOW);
  expect(s.errs).toEqual([]);
});
