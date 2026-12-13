/* find-by-text-v25.dom.spec.js — FIND-BY-TEXT «끊길 아홉» 남은 둘 중 ① prop-vector.js:25(f4 · 지디 GO · pos 셈 · 탑 261213 · 앱 0 · 고침 pos · 바탕 train 33cb2b5ee)
 *   지금 = colorFieldHTML(…).replace('aria-label="Color"', `aria-label="색 ${k + 1}"`) → 공용 칸 이름 «Color» 글에 기댐
 *   고칠 길(pos) = colorFieldHTML 이 받는 label 옵션으로 넘기고 .replace 걷음 · ★고친 뒤에도 aria 낱말 = 지금 낱말 그대로 · 보이는 라벨 안 바뀜
 *   ★지금 앱 = 초 · 공용 «Color» 글만 바꾼 사본 = 빨(끊김 증거) · 고친 뒤 = 그 사본에서도 초 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const SVG2 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10"><rect width="10" height="10" fill="#ff0000"/><rect x="10" width="10" height="10" fill="#0000ff"/></svg>';

test('V25 prop-vector:25 — 두 색 SVG Fill 줄 hex aria = «색 1»·«색 2»(지금 낱말 그대로) · 보이는 라벨에 그 이름 0', async ({ page }) => {
  await openBlock(page, `window.addVectorBlock(${JSON.stringify(SVG2)}, { w: 80, h: 40 })`, 'vector-block');
  await rpTab(page, 'design'); await raf(page);
  const r = await page.evaluate(() => {
    const aria = [0, 1].map((k) => document.querySelector(`#panel-right #vb-g${k}-hex`)?.getAttribute('aria-label') ?? null);
    const sec = document.querySelector('#panel-right #vb-g0-hex')?.closest('.prop-section[data-sec]');
    const vis = sec ? [...sec.querySelectorAll('*')].filter((e) => e.getClientRects().length).map((e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim()).filter(Boolean) : null;
    return { aria, vis };
  });
  expect(r.aria[0] !== null && r.aria[1] !== null, '[전제] vb-g0-hex · vb-g1-hex 있음(두 색 줄)').toBe(true);
  expect.soft(r.aria, '★색 칸 aria = 지금 낱말 그대로(색 1 · 색 2)').toEqual(['색 1', '색 2']);
  expect.soft((r.vis || []).filter((t) => /^색 \d+$/.test(t)), '★보이는 라벨에 «색 N» 글 0(이름 = aria 만 · 8910 fill_v1.14)').toEqual([]);
});
