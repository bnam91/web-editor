/* rp-386-section-toolbar-ab-over-overflow-f8 — #386 SECTION-TOOLBAR-AB-STEALS-CLICK-OVER-OVERFLOW-01(현빈 0.9.15 · 지디 판 · 탑 261219 · 빨 손 f8 · 고칠 손 pos · 앱 0 · 바탕 train c570b2e2d)
 *   원문(ORIG-0915-hb-A.md f4b71615): 섹션 위로 넘친(IAL·자름 끔) 글 자리를 누르면 섹션 도구줄 A/B 단추가 클릭을 먼저 받아 A/B 사본이 생김
 *     — Figma = 위에 그려진 콘텐츠가 클릭 받음(그 글이 골라짐) · ⌘Z 로 풀림 · 곁 IAL D′
 *   차림 = 섹션 둘(sA 위 · sD 아래 · sD 자름 끔 data-overflow-visible) · sD 에 글 하나 IAL(떠 있음)로 sD 윗변 위로 넘쳐 sD 도구줄(top −22 · 오른쪽) 자리를 덮음 · sD 고름(도구줄 보임)
 *   R1 ★ 넘친 글이 덮은 A/B 단추 자리를 진짜 마우스로 누름 → A/B 사본 0(섹션 수 그대로 · data-variation-group 0) + 그 글이 골라짐
 *   K1 [지킴] 글이 안 덮은 A/B 단추(글 없는 섹션)는 그대로 눌려 사본이 생김(단추 일 자체는 산다)
 *   점 = 단추 상자 가운데 · [전제] 그 점이 글 상자 안 · 창 안 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, withText = true) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async (withText) => {
    window.applyZoom?.(100); window.deselectAll?.();
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); await window.addSection();
    const [sA, sD] = [...c.querySelectorAll('.section-block')]; sA.id = 'sA386'; sD.id = 'sD386';
    sD.dataset.overflowVisible = 'true';
    let tid = null;
    if (withText) {
      window.deselectAll(); window.selectSection(sD); window._activeFrame = null;
      const b0 = new Set(sD.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '섹션 위로 넘친 글 넘친 글 넘친 글' });
      const t = [...sD.querySelectorAll('.text-block')].find((e) => !b0.has(e)); t.id = 't386'; tid = t.id;
      const O = window.OverlayFloat; O.enterFloat(O.posElOf(t)); const p = O.posElOf(t);
      const W = sD.offsetWidth; p.style.width = '300px'; p.style.left = (W - 320) + 'px'; p.style.top = '-60px';
      p.dataset.offsetX = String(W - 320); p.dataset.offsetY = '-60'; window._overlaySecClip?.(p);
    }
    window.rebindAll?.({ preserveHistory: true });
    window.deselectAll(); window.selectSection(sD);
    sD.scrollIntoView({ block: 'center' });
    window.clearHistory?.(); window.pushHistory?.();
    return { tid, secN: c.querySelectorAll('.section-block').length };
  }, withText);
  await waitZoomSettled(page, 100);   // 시험 손봄(탑 261219 · 인텔 K1 장면 안 먹음) — 배율 멈춤 뒤 잼 · 뜻 무변
  await f2(page); await f2(page);
  return { errs, ...s };
}
/* 시험 손봄(탑 261219) — 단추 상자가 두 rAF 사이 같을 때까지(스크롤·배율 멎음) · 점 = 정수(Math.round 그대로) · 뜻 무변 */
const abPoint = async (page) => { let a; await expect.poll(async () => { const b = await abPoint1(page); const same = JSON.stringify(a) === JSON.stringify(b); a = b; await f2(page); return same; }, { timeout: 3000 }).toBe(true); return a; };
const abPoint1 = (page) => page.evaluate(() => { const b = document.querySelector('#sD386 > .section-toolbar .st-ab-btn'); if (!b) return null; const r = b.getBoundingClientRect();
  const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2), t = document.getElementById('t386'), T = t?.getBoundingClientRect();
  return { x, y, shown: r.width > 0 && r.height > 0, inView: y > 0 && y < innerHeight && x > 0 && x < innerWidth, inText: !!T && x > T.left && x < T.right && y > T.top && y < T.bottom, who: (() => { const e = document.elementFromPoint(x, y); const h = e?.closest('button') || e; return h ? `${h.tagName.toLowerCase()}.${(h.getAttribute('class') || '').split(' ').join('.')}`.slice(0, 50) : null; })() }; });
const state = (page) => page.evaluate(() => ({ secN: document.querySelectorAll('#canvas .section-block').length, variations: document.querySelectorAll('#canvas .section-block[data-variation-group]').length,
  textSel: !!document.getElementById('t386')?.matches('.selected, .selected *') || !!document.getElementById('t386')?.closest('.selected') }));

test('R1 ★#386 넘친 글이 덮은 A/B 단추 자리 누름 = 사본 0 · 그 글이 골라짐', async ({ page }) => {
  const s = await scene(page, true);
  const p = await abPoint(page);
  expect(p && { shown: p.shown, inView: p.inView, inText: p.inText }, `[전제] A/B 단추 보임·창 안 · 그 점이 넘친 글 상자 안 ${JSON.stringify(p)}`).toEqual({ shown: true, inView: true, inText: true });
  await page.mouse.click(p.x, p.y); await f2(page); await f2(page);
  const a = await state(page);
  expect({ secN: a.secN, variations: a.variations }, `★A/B 사본 0(섹션 ${s.secN} 그대로) · 점 임자 «${p.who}»`).toEqual({ secN: s.secN, variations: 0 });
  expect(a.textSel, '★누른 자리의 넘친 글이 골라짐(Figma = 위에 그려진 콘텐츠가 클릭 받음)').toBe(true);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('K1 [지킴] 글이 안 덮은 A/B 단추 = 눌러 사본 생김', async ({ page }) => {
  const s = await scene(page, false);
  const p = await abPoint(page);
  expect(p && { shown: p.shown, inView: p.inView, inText: p.inText }, `[전제] A/B 단추 보임·창 안 · 덮은 글 0 ${JSON.stringify(p)}`).toEqual({ shown: true, inView: true, inText: false });
  await page.mouse.move(p.x, p.y); await f2(page);   // 시험 손봄 — 올려 둔 뒤 다시 잼(눌림 전 rect)
  const q = await abPoint(page);
  expect(q.who, `[전제] 누를 점 임자 = A/B 단추 ${JSON.stringify(q)}`).toMatch(/st-ab-btn/);
  await page.mouse.click(q.x, q.y);
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .section-block').length), { timeout: 3000 }).toBe(s.secN + 1);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});
