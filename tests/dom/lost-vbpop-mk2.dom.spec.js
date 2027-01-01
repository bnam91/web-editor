/* lost-vbpop-mk2 — 켬 잃음 ④ «69 Stroke 설정 팝 자리» 재는 시험(미카사2 · 지디 청 270101 · 판 f8)
 * 바탕 00836f5d8 · 잃음 잼 = 대성(lost7-off-on-00836f5d8.png d6ca8e49 · 끔 = ⫶ 누르면 «Stroke settings» 팝이 Stroke 줄 밑에 뜸 · 켬 = 기준 부모 0×0 로 자리 잃음)
 * 판 셋 = all-on · only-asset(69·69m 묶음) · all-off(잣대 = 끔 앱 · A·B 둘 다 초록이어야 함)
 * 블럭 69 · 69m 마다: 두 탭 중 #vb-stroke-more 가 보이는 탭에서 진짜 클릭 →
 *   ① #vb-stroke-pop 크기 > 0 · 뷰포트 안 · 패널(#panel-right)과 겹침 ② 팝 안 끝모양 «square» 단추 가운데 맨 위 요소 = 그 단추(가려지지 않음)
 *   ③ 그 단추 진짜 클릭(5 s) → 블럭 svg 첫 도형 계산값 stroke-linecap = square(vector-multicolor-stroke strokeCs 와 같은 잣대)(값 먹음)
 * 기대: A(00836f5d8) = 켬 둘 빨 · 끔 초 · B(f4 고침) = 셋 다 초 · FAMILY = overlay(앱 파일 손 0) */
const { test, expect } = require('@playwright/test');
const fs = require('fs'); const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const U = require('./_u403-S1.js');

const FAMS = ['text', 'asset', 'shape', 'frame', 'card', 'sticker', 'chart', 'misc', 'next'];
const MODES = [['all-on', FAMS], ['only-asset', ['asset']], ['all-off', []]];
const famOverlay = (on) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^export const FAMILY = \{[^}]*\}/m, () => `export const FAMILY = { ${FAMS.map((f) => `${f}: ${on.includes(f)}`).join(', ')} }`)]]);
const panelHTML = (page, n) => page.evaluate((k) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(k); }), n);
async function settle(page, msg) { await expect.poll(async () => { const a = await panelHTML(page, 1); return a.length > 0 && a === await panelHTML(page, 2); }, { timeout: 30000, message: msg }).toBe(true); }
async function tabTo(page, tab) { await page.evaluate((tb) => { const b = document.querySelector(`#panel-right [data-rp-tab="${tb}"]`); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); }, tab); await settle(page, tab + ' 탭'); }
const vis = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }, sel);
const SQ = '#vb-stroke-pop [data-field="stroke-cap"] [data-value="square"]';

for (const [mode, on] of MODES) for (const n of ['69', '69m']) test(`Stroke 설정 팝 ${mode} ${n} — 제자리에 뜨고 눌림`, async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay: famOverlay(on) });
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  expect(await page.evaluate(() => ({ ...window.dstdApply.FAMILY })), '[전제] 깃발').toEqual(Object.fromEntries(FAMS.map((f) => [f, on.includes(f)])));
  await U.openBlock(page, n);
  let tab = null;
  for (const tb of ['design', 'component']) { await tabTo(page, tb); if (await vis(page, '#panel-right #vb-stroke-more')) { tab = tb; break; } }
  expect(tab, `[전제] ${mode} ${n} ⫶(#vb-stroke-more) 보이는 탭`).not.toBeNull();
  await page.locator('#panel-right #vb-stroke-more').click();
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const g = await page.evaluate((sq) => {
    const p = document.getElementById('vb-stroke-pop'), pr = document.getElementById('panel-right').getBoundingClientRect();
    if (!p) return { there: false };
    const r = p.getBoundingClientRect(), b = document.querySelector(sq), br = b ? b.getBoundingClientRect() : null;
    const top = br ? document.elementFromPoint(br.left + br.width / 2, br.top + br.height / 2) : null;
    return { there: true, w: Math.round(r.width), h: Math.round(r.height),
      inView: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
      onPanel: r.right > pr.left && r.left < pr.right && r.bottom > pr.top && r.top < pr.bottom,
      sqOnTop: !!(b && top && (top === b || b.contains(top))) };
  }, SQ);
  expect(g.there, `[전제] ${mode} ${n} 팝(#vb-stroke-pop) 있음`).toBe(true);
  expect.soft([g.w > 0, g.h > 0], `★${mode} ${n} 팝 크기 > 0 · 잰 ${g.w}×${g.h}`).toEqual([true, true]);
  expect.soft(g.inView, `★${mode} ${n} 팝 뷰포트 안`).toBe(true);
  expect.soft(g.onPanel, `★${mode} ${n} 팝이 패널과 겹침(제자리)`).toBe(true);
  expect(g.sqOnTop, `★${mode} ${n} 팝 안 «square» 단추가 맨 위(보이고 누를 수 있음)`).toBe(true);
  await page.locator(SQ).click({ timeout: 5000 });
  await expect.poll(() => page.evaluate(() => { const e = window.__u4T.querySelector('.vb-inner svg :is(path, line, polyline, polygon, rect, circle, ellipse)'); return e ? getComputedStyle(e).strokeLinecap : null; }), { timeout: 5000, message: `★${mode} ${n} square 눌러 값 먹음` }).toBe('square');
  expect(errs, errs.join(' | ')).toEqual([]);
});
