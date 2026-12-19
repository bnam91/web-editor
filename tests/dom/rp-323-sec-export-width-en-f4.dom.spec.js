/* rp-323-sec-export-width-en-f4.dom.spec.js — 범위 #323 LABEL-SEC-EXPORT-WIDTH-KO-01(빨 · 시험 손 f4 · 고칠 손 typo · 바탕 train c570b2e2d).
 * 원문: «섹션 내보내기 폭 칸 글 한글 그대로 — 860px (기본)·780px (쿠팡)·1280px (유튜브)·이 섹션 내보내기(prop-section.js:798)».
 * 잣대 = 같은 앱 페이지 패널 Export 폭 칸(prop-page.js #page-export-width «860px (default)» · «780px (Coupang)» · «1000px») = 한 앱 한 말.
 * R1 [빨] 보통 섹션 #sec-export-width 칸 글 = 페이지 패널과 같음 · 한글 0.
 * R2 [빨] 유튜브 썸네일 섹션(data-thumb=youtube)의 1280 칸 = «1280px (YouTube)»(탑 판).
 * R3 [빨] #sec-export-btn 글 = «Export this section»(탑 판 · LABEL-DISAMBIG Q7 «Export all sections» 짝).
 * K1 [대조] 페이지 패널 #page-export-width 칸 글 = 영어(지금 초). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const HAN = /[\u3131-\u318E\uAC00-\uD7A3]/;
async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.__s = [...c.querySelectorAll('.section-block')].pop();
  });
  return errs;
}
const secOpts = (page) => page.evaluate(async () => {
  window.selectSection(window.__s); await window.showSectionProperties(window.__s);   // 비동기(export-width-1000-upscale U7 꼴)
  const sel = document.getElementById('sec-export-width'), btn = document.getElementById('sec-export-btn');
  return { opts: sel ? [...sel.options].map((o) => ({ v: o.value, t: o.textContent.trim() })) : null, btn: btn ? btn.textContent.trim() : null };
});

test('R1 [빨] 보통 섹션 폭 칸 글 = 페이지 패널과 같음 · 한글 0', async ({ page }) => {
  const errs = await setup(page);
  const r = await secOpts(page);
  expect(r.opts, '전제: 폭 칸 있음').not.toBeNull();
  expect(r.opts.map((o) => o.v), '전제: 보통 섹션 = 860·780·1000').toEqual(['860', '780', '1000']);
  expect(r.opts.map((o) => o.t)).toEqual(['860px (default)', '780px (Coupang)', '1000px']);
  expect(errs).toEqual([]);
});

test('R2 [빨] 유튜브 썸네일 섹션 1280 칸 = 한글 0', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { window.__s.dataset.thumb = 'youtube'; });
  const r = await secOpts(page);
  const o = (r.opts || []).find((x) => x.v === '1280');
  expect(o, '전제: 썸네일 섹션 = 1280 칸 있음').toBeTruthy();
  expect(o.t, `한글 0 — «${o.t}»`).not.toMatch(HAN);
  expect(o.t).toBe('1280px (YouTube)');   // 탑 판 261219
  expect(errs).toEqual([]);
});

test('R3 [빨] 섹션 내보내기 단추 글 = 한글 0', async ({ page }) => {
  const errs = await setup(page);
  const r = await secOpts(page);
  expect(r.btn, '전제: 단추 있음').not.toBeNull();
  expect(r.btn.length).toBeGreaterThan(0);
  expect(r.btn, `한글 0 — «${r.btn}»`).not.toMatch(HAN);
  expect(r.btn).toBe('Export this section');   // 탑 판 261219 · LABEL-DISAMBIG Q7 «Export all sections» 짝
  expect(errs).toEqual([]);
});

test('K1 [대조] 페이지 패널 폭 칸 = 영어', async ({ page }) => {
  const errs = await setup(page);
  const t = await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties(); const s = document.querySelector('#panel-right #page-export-width'); return s ? [...s.options].map((o) => o.textContent.trim()) : null; });
  expect(t).toEqual(['860px (default)', '780px (Coupang)', '1000px']);
  expect(errs).toEqual([]);
});
