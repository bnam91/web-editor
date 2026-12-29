/* ⑨ 75 Layout Guide «Padding guide» 라벨 빨 시험(f3 · 짓는 손 = 대성 · 지디 261229)
 * 근거 = grade-in/g4-lg-padguide-b0bc.md(af627e42) + b0bc1ebdd 끔 런타임 + 8896091fe 켬·끔 런타임(헤드리스 잼 261229 · 1280×720 기본 창)
 * ⛔ 안 봄: 대성 G1·고침 커밋 · 앱 js/css grep 0 · 요소 = 라벨 글로 찾음(.ui-check-label «Padding guide» / «Grid guide» → 줄 [data-rid] 켬 · .prop-row 끔)
 * 잰 값(이 시험의 기대):
 *   8896 켬: Padding guide 71/70(잘림) · Grid guide 51/51 · 글자 11px · 줄 높이 24 · 견본 16×16 줄 왼쪽에서 119.6 · 위에서 4(두 줄 같음)
 *   끔(b0bc1ebdd = 8896 깃발 아홉 false 같은 값): Padding guide 71/71 · Grid guide 51/51 · 11px · 줄 높이 24 · 견본 16×16 · 왼쪽 107 · 위 4
 * 8896 켬에서 빨 = ① 하나(값 줄 scrollW/clientW) · 초 = ② 양성 · ③ · ④ · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock, tab } = require('./_u403-S3.js');

const steady = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const same = window.__lgLast === h; window.__lgLast = h; return same; }, null, { polling: 'raf', timeout: 15000 });
const M = (t) => { const P = document.getElementById('panel-right'); const lab = [...P.querySelectorAll('.ui-check-label')].find((e) => e.textContent.trim() === t && e.getClientRects().length); if (!lab) return null;
  const row = lab.closest('[data-rid]') || lab.closest('.prop-row'), sw = row.querySelector('.prop-color-swatch'), rr = row.getBoundingClientRect(), s = sw?.getBoundingClientRect();
  return { text: lab.textContent.trim(), sw: lab.scrollWidth, cw: lab.clientWidth, fs: getComputedStyle(lab).fontSize, rowH: +rr.height.toFixed(1), swatch: s ? { w: +s.width.toFixed(1), h: +s.height.toFixed(1), dx: +(s.left - rr.left).toFixed(1), dy: +(s.top - rr.top).toFixed(1) } : null, std: !!lab.closest('.prop-std') }; };
const row = (page, t) => page.evaluate(M, t);
const note = (n, v) => test.info().annotations.push({ type: n, description: JSON.stringify(v) });
const near = (a, b) => Math.abs(a - b) <= 0.5;

async function on75(page) { await boot(page); await openBlock(page, '75'); await tab(page, 'design'); await steady(page); }

test('① 켬 75 «Padding guide» 라벨 넘침 0 · 글·글자 크기 무변', async ({ page }) => {
  await on75(page);
  const r = await row(page, 'Padding guide'); note('잼', r);
  expect(r?.std, '[전제] 켬 = 표준 줄').toBe(true);
  expect.soft(r.text, '글 무변').toBe('Padding guide');
  expect.soft(r.fs, '글자 크기 무변(8896 켬 11px)').toBe('11px');
  expect.soft(r.sw, `«Padding guide» scrollWidth ≤ clientWidth — 값 ${r.sw}/${r.cw}`).toBeLessThanOrEqual(r.cw);
});

test('② 양성 — 켬 75 «Grid guide» 라벨 넘침 0', async ({ page }) => {
  await on75(page);
  const r = await row(page, 'Grid guide'); note('잼', r);
  expect(r?.std, '[전제] 켬 = 표준 줄').toBe(true);
  expect(r.sw, `«Grid guide» scrollWidth ≤ clientWidth — 값 ${r.sw}/${r.cw}`).toBeLessThanOrEqual(r.cw);
});

test('③ 켬 75 두 줄 견본 자리·크기 · 줄 높이 무변(8896 켬 잰 값)', async ({ page }) => {
  await on75(page);
  for (const t of ['Padding guide', 'Grid guide']) {
    const r = await row(page, t); note(t, r);
    expect.soft(r.rowH, `${t} 줄 높이 24`).toBe(24);
    expect.soft([r.swatch?.w, r.swatch?.h], `${t} 견본 16×16`).toEqual([16, 16]);
    expect.soft(near(r.swatch?.dx, 119.6) && near(r.swatch?.dy, 4), `${t} 견본 자리 = 줄 왼쪽 119.6 · 위 4 — 값 ${JSON.stringify(r.swatch)}`).toBe(true);
  }
});

test('④ 끔(깃발 아홉 false) = 바탕 끔(b0bc1ebdd) 같음', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }); window.addSection(); window.deselectAll(); });
  await page.waitForFunction(() => [...document.querySelectorAll('#panel-right .ui-check-label')].some((e) => e.textContent.trim() === 'Padding guide' && e.getClientRects().length && !e.closest('.prop-std')), null, { timeout: 15000 });
  await tab(page, 'design'); await steady(page);
  const B = { 'Padding guide': { sw: 71, cw: 71 }, 'Grid guide': { sw: 51, cw: 51 } };
  for (const t of Object.keys(B)) {
    const r = await row(page, t); note(t, r);
    expect.soft(r.std, `${t} 끔 = 표준 줄 아님`).toBe(false);
    expect.soft([r.sw, r.cw, r.fs, r.rowH], `${t} 끔 = 바탕 끔 ${B[t].sw}/${B[t].cw} · 11px · 줄 24`).toEqual([B[t].sw, B[t].cw, '11px', 24]);
    expect.soft(r.swatch && [r.swatch.w, r.swatch.h, near(r.swatch.dx, 107), near(r.swatch.dy, 4)], `${t} 끔 견본 = 바탕 끔 16×16 · 왼쪽 107 · 위 4 — 값 ${JSON.stringify(r.swatch)}`).toEqual([16, 16, true, true]);
  }
});
