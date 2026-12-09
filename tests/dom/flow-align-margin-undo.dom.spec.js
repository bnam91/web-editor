/* flow-align-margin-undo.dom.spec.js — 흐름 정렬 ⌘Z · «margin 길» 블럭(C8b de403ba96 A1 · editor.js _alignByMarginIfStuck) · 지디 판정 · 짠 손 = c8b-test(고친 손 pos 326b31a27 과 다름) · ⛔앱 손 0
 *   장면 = 흐름 줄 안 심플 카드(.canvas-block) · 쿠폰(.coupon-block) — 패널 폭 칸으로 300(부모보다 좁게) · 고른 뒤 이력 비움 · 누름 = Position 흐름 정렬 진짜 단추(API 부름 0)
 *   M1 l → c → ⌘Z 한 번 = 왼쪽 자리(x = l 직후 ±1) + 인라인 margin-left/right 바이트 · align-self = l 직후와 같음
 *   M2 c → r → l → r → c → ⌘Z ×4 = 한 칸씩 r · l · r · c 자리로(±1)
 *   M3 [지킴] margin 길 아닌 블럭(글 body · 작은 에셋) l → c → ⌘Z = l 직후 꼴(자리 · 글자 정렬 · align-self · margin) 그대로 돌아옴
 *   바탕 cbef9eb92 = M1·M2 빨강 기대 · 기다림 = 값 조건(고정 sleep 0) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, make, cls, widthId) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'fmS'; window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make); const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = b.id || 'fmB'; window.__fmId = b.id;
    b.scrollIntoView({ block: 'center' }); window.deselectAll(); window.selectBlock(b.id);
  }, { make, cls });
  const flow = '#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"]';
  await page.locator(flow).first().waitFor({ state: 'attached' });
  if (widthId) {   // 패널 폭 칸(사람 길)으로 300 — 부모보다 좁게 · 다시 그린 패널에서 시작
    const w = page.locator(`#${widthId}`).first();
    await expect(w, `[전제] 폭 칸 #${widthId}`).toBeVisible();
    await w.fill('300'); await w.press('Enter');
    await expect.poll(() => page.evaluate(() => { const b = document.getElementById(window.__fmId), sec = b.closest('.section-block'); return Math.abs(Math.round(b.getBoundingClientRect().width / (sec.getBoundingClientRect().width / sec.offsetWidth)) - 300) <= 2; }), { message: '[전제] 폭 칸 300 먹음(±2)' }).toBe(true);
  }
  await page.evaluate(() => { window.deselectAll(); window.selectBlock(window.__fmId); window.clearHistory?.(); });
  await page.locator(flow).first().waitFor({ state: 'attached' });
  return errs;
}
/* 자리 요소(posElOf · 없으면 블럭)의 섹션 기준 x(레이아웃 px) · 인라인 margin 좌우 · align-self · 글 칸 text-align */
const st = (page) => page.evaluate(() => {
  const b = document.getElementById(window.__fmId), p = window.OverlayFloat?.posElOf?.(b) || b, sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth;
  const r = b.getBoundingClientRect(), s = sec.getBoundingClientRect(), t = b.querySelector('[contenteditable], .tb-body');
  return { x: Math.round((r.left - s.left) / z), w: Math.round(r.width / z), ml: p.style.marginLeft, mr: p.style.marginRight, as: p.style.alignSelf, ta: t ? getComputedStyle(t).textAlign : null,
    ov: !!b.closest('[data-overlay-block="true"]'), inner: Math.round((sec.querySelector('.section-inner')?.clientWidth || 0)) };
});
const btn = (page, k) => page.locator(`#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align="${k}"]`).first();
const press = async (page, k) => { await expect(btn(page, k), `[전제] 흐름 정렬 ${k} 산 단추`).toBeEnabled(); await btn(page, k).click(); };
const cmdZ = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); };
const near = (a, b) => Math.abs(a - b) <= 1;

const MARGIN = [['심플 카드', 'addCanvasBlock()', 'canvas-block', 'cvb-w'], ['쿠폰', 'addCouponBlock()', 'coupon-block', 'cpn-width-number']];
for (const [name, make, cls, wid] of MARGIN) {
  test(`M1 ${name}(margin 길 · 폭 300) l → c → ⌘Z 한 번 = l 자리 + margin·align-self 바이트 l 직후`, async ({ page }) => {
    const errs = await scene(page, make, cls, wid);
    const s0 = await st(page);
    expect(Math.abs(s0.w - 300) <= 2, `[전제] 폭 300(지금 ${s0.w} · 안쪽 ${s0.inner})`).toBe(true);
    await press(page, 'l');
    await expect.poll(() => st(page).then((s) => s.ov), { message: '[전제] 흐름 그대로' }).toBe(false);
    const sl = await st(page);
    await press(page, 'c');
    await expect.poll(() => st(page).then((s) => s.x), { message: '[전제] c = 자리 옮김' }).not.toBe(sl.x);
    await cmdZ(page);
    await expect.poll(() => st(page).then((s) => ({ x: near(s.x, sl.x), ml: s.ml, mr: s.mr, as: s.as })), { message: `★⌘Z 한 번 = l 자리(${sl.x}) + margin·align-self 바이트 l 직후` }).toEqual({ x: true, ml: sl.ml, mr: sl.mr, as: sl.as });
    expect(errs, errs.join(' | ')).toEqual([]);
  });

  test(`M2 ${name}(margin 길 · 폭 300) c → r → l → r → c → ⌘Z ×4 = r · l · r · c 한 칸씩`, async ({ page }) => {
    const errs = await scene(page, make, cls, wid);
    const xs = [];
    for (const k of ['c', 'r', 'l', 'r', 'c']) {
      const before = (await st(page)).x;
      await press(page, k);
      if (xs.length) await expect.poll(() => st(page).then((s) => s.x), { message: `[전제] ${k} = 자리 옮김` }).not.toBe(before);
      xs.push((await st(page)).x);
    }
    const want = [xs[3], xs[2], xs[1], xs[0]];   // 뒤에서 r · l · r · c
    for (let i = 0; i < 4; i++) {
      await cmdZ(page);
      await expect.poll(() => st(page).then((s) => near(s.x, want[i])), { message: `★⌘Z ${i + 1} 번째 = ${['r', 'l', 'r', 'c'][i]} 자리(${want[i]} · 잰 차례 ${xs.join(' → ')})` }).toBe(true);
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

const PLAIN = [['글 body', "addTextBlock('body')", 'text-block'], ['작은 에셋', "addAssetBlock('small')", 'asset-block']];
for (const [name, make, cls] of PLAIN) {
  test(`M3 [지킴] ${name}(margin 길 아님) l → c → ⌘Z = l 직후 꼴 그대로`, async ({ page }) => {
    const errs = await scene(page, make, cls, null);
    await press(page, 'l');
    const sl = await st(page);
    await press(page, 'c');
    const sc = await st(page);
    if (JSON.stringify(sc) !== JSON.stringify(sl)) {   // c 가 아무것도 안 바꿨으면(이미 그 꼴) 이력 칸 없음 → ⌘Z 안 누름
      await cmdZ(page);
      await expect.poll(() => st(page).then((s) => ({ x: near(s.x, sl.x), ta: s.ta, ml: s.ml, mr: s.mr, as: s.as })), { message: '★⌘Z 한 번 = l 직후 꼴(옛 동작 그대로)' }).toEqual({ x: true, ta: sl.ta, ml: sl.ml, mr: sl.mr, as: sl.as });
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
