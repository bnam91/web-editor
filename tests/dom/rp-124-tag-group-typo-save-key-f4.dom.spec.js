/* rp-124-tag-group-typo-save-key-f4.dom.spec.js — #124 TAG-GROUP-TYPO-SAVE-KEY-01(현빈 13587 (가) · 0.9.15)
 *   «태그 글자도 바꿀 수 있게 새로 저장되게 · 옛 프로젝트는 지금 모양 그대로 열림»
 *   R1 09 태그 묶음 Typography 크기 칸(#lg-size-number) = 살아 있음 · 진짜 키로 20 Enter → 모든 태그 글자 20px
 *   R2 R1 뒤 저장(serializeProject) → 다시 엶(applyProjectData) = 태그 글자 20px 그대로(새 저장 키)
 *   R3 굵기(#lg-font-weight) 400 → 모든 태그 400(기본 700) · 저장→다시 엶 그대로
 *   G1 [지킴] 옛 문서(키 없음) 열기→저장 = 바이트 같음 · 태그 글자 크기 = 열기 전 css 값 그대로(D1 열 때 고치기 0)
 * 바탕 train 365503f41: Typography 칸 = 흐림 + «태그 글꼴은 아직 저장 안 됨»(C8b (나)) → R1~R3 빨 · G1 초.
 * 저장 키 이름·내보내기(Figma/PNG/JSON) = 고칠 손 몫 · 이 파일은 단언 0. ⛔앱 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'r124s'; window.deselectAll(); window.selectSection(sec);
    window.addLabelGroupBlock(); const b = [...sec.querySelectorAll('.label-group-block')].pop(); b.id = 'r124b';
    b.scrollIntoView({ block: 'center' }); window.deselectAll(); window.selectBlock('r124b'); window.clearHistory?.();
  });
  await page.locator('#lg-gap-number').waitFor({ state: 'attached' });
  await rpTab(page, 'design');
  return errs;
}
const tags = (page) => page.evaluate(() => [...document.querySelectorAll('#r124b .label-item')].map((it) => { const cs = getComputedStyle(it); return { fs: cs.fontSize, fw: cs.fontWeight }; }));
const reopen = (page) => page.evaluate(async () => {
  const s = window.serializeProject(); await window.applyProjectData(JSON.parse(s));
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return !!document.getElementById('r124b');
});
const liveOf = (page, id) => page.evaluate((id) => { const e = document.querySelector(`#panel-right #${id}`); return e ? { vis: !!e.getClientRects().length, live: !e.disabled && e.getAttribute('aria-disabled') !== 'true' && !e.readOnly, title: e.title || '' } : null; }, id);

test('R1+R2 #124 태그 묶음 글자 크기 = 칸 살아 있음 · 20 → 모든 태그 20px · 저장→다시 엶 그대로', async ({ page }) => {
  const errs = await scene(page);
  const t0 = await tags(page);
  expect(t0.length, '[전제] 태그 ≥2').toBeGreaterThanOrEqual(2);
  expect(t0.every((t) => t.fs !== '20px'), `[전제] 처음 크기 20px 아님(${t0.map((t) => t.fs)})`).toBe(true);
  const f = await liveOf(page, 'lg-size-number');
  expect(f, '[전제] Typography 크기 칸 있음').not.toBe(null);
  expect(f.live, `R1 ★크기 칸 살아 있음(지금 흐림 · title «${f.title}»)`).toBe(true);
  await page.locator('#lg-size-number').click({ clickCount: 3 });
  await page.keyboard.type('20'); await page.keyboard.press('Enter');
  expect((await tags(page)).map((t) => t.fs), 'R1 ★모든 태그 글자 20px').toEqual(t0.map(() => '20px'));
  expect(await reopen(page), '[전제] 다시 연 뒤 블럭 있음').toBe(true);
  expect((await tags(page)).map((t) => t.fs), 'R2 ★저장→다시 엶 = 20px 그대로(새 저장 키)').toEqual(t0.map(() => '20px'));
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R3 #124 태그 묶음 굵기 400 → 모든 태그 400 · 저장→다시 엶 그대로', async ({ page }) => {
  const errs = await scene(page);
  const t0 = await tags(page);
  expect(t0.every((t) => t.fw !== '400'), `[전제] 처음 굵기 400 아님(${t0.map((t) => t.fw)})`).toBe(true);
  const f = await liveOf(page, 'lg-font-weight');
  expect(f, '[전제] 굵기 칸 있음').not.toBe(null);
  expect(f.live, `R3 ★굵기 칸 살아 있음(지금 흐림 · title «${f.title}»)`).toBe(true);
  await page.locator('#lg-font-weight').selectOption('400');
  expect((await tags(page)).map((t) => t.fw), 'R3 ★모든 태그 400').toEqual(t0.map(() => '400'));
  await reopen(page);
  expect((await tags(page)).map((t) => t.fw), 'R3 ★저장→다시 엶 = 400 그대로').toEqual(t0.map(() => '400'));
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G1 #124 [지킴] 옛 문서(키 없음) 열기→저장 = 바이트 같음 · 태그 글자 = 열기 전 css 그대로', async ({ page }) => {
  const errs = await scene(page);
  const t0 = await tags(page);
  const r = await page.evaluate(async () => {
    const tick = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const s0 = window.serializeProject(); await window.applyProjectData(JSON.parse(s0)); await tick();
    const s1 = window.serializeProject(); await window.applyProjectData(JSON.parse(s1)); await tick();
    const s2 = window.serializeProject();
    /* 양성대조 — 태그 하나에 글자 크기 심으면 같은 자가 다름을 잡나 */
    const it = document.querySelector('#r124b .label-item'); const old = it.style.fontSize; it.style.fontSize = '31px';
    const s3 = window.serializeProject(); it.style.fontSize = old;
    return { same: s1 === s2, plantCaught: s3 !== s2 };
  });
  expect(r.plantCaught, 'G1 [양성대조] 한 칸 심음 = 다름 잡힘').toBe(true);
  expect(r.same, 'G1 ★옛 문서 열기→저장 = 바이트 같음').toBe(true);
  expect((await tags(page)).map((t) => t.fs), 'G1 ★다시 연 태그 글자 = 열기 전 css 그대로').toEqual(t0.map((t) => t.fs));
  expect(errs, errs.join(' | ')).toEqual([]);
});
