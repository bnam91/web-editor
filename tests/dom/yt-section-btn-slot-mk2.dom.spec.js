/* yt-section-btn-slot-mk2.dom.spec.js — 한 칸 [둘] ⓑ 74 유튜브 섹션 단추(지디 GO · 다리만 · 켬만 · 시험 손 = 미카사2 · 판 f8)
 *   흠(대성 one-slot-two 3bd6950f): 켬 다리 frame export-section 한 칸에 #sec-export-btn·#sec-yt-preview-btn 둘 → 91·92(끔 183).
 *   장면 = 대성 실측: addYoutubeThumbSection() → animGifVisible = () => true(관리자 길) → showSectionProperties(.section-block[data-thumb=youtube]) →
 *     Design 탭 → #sec-export-toggle aria-expanded false 면 누름.
 *   켬 단언(all-on): 두 단추 폭 ≥ 제 .slot × 0.8 · scrollHeight ≤ clientHeight · 가운데 누름 = 그 단추 ·
 *     preview 누름 = #yt-preview-overlay 섬(display flex) · Escape = 없어짐 · 바깥 http 요청 0. ⛔#sec-export-btn 누름 0(진짜 내보내기).
 *   끔(all-off) = 잣대 [measure] · 누름 동작만. dev 켬 91/183 · 92/183 → 고침 183/183(74 는 폭만 A 를 가름). 고정 대기 0. */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { showAny } = require('./_grid-comp.js');

const famOverlay = (on) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8')
  .replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/(\w+)\s*:\s*(true|false)/g, (_, k) => `${k}: ${on}`))]]);
const ph = (page, k) => page.evaluate((n) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(n); }), k);
const settle = (page, what) => expect.poll(async () => { const a = await ph(page, 1); return a.length > 0 && a === await ph(page, 2); }, { timeout: 30000, message: `[전제] ${what} 패널 멈춤·안 빔` }).toBe(true);
/* 폭 = offsetWidth / 제 .slot offsetWidth · 넘침 = scrollHeight / clientHeight(레이아웃 px · Z3) · 누름 = 가운데 점 맨 위 요소가 그 단추 */
const look = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); if (!e) return null; const s = e.closest('.slot');
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y);
  return { vis: e.getClientRects().length > 0, slot: !!s, w: e.offsetWidth, slotW: s ? s.offsetWidth : null, sh: e.scrollHeight, ch: e.clientHeight, x, y, hit: !!h && (h === e || e.contains(h)) }; }, id);
async function bootMode(page, mode) {
  const on = mode === 'all-on';
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page, { overlay: famOverlay(on) });
  const fam = await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || {}));
  expect(fam.length > 0 && fam.every((v) => v === on), `[전제] FAMILY 다 ${on}(${mode})`).toBe(true);
}
function judgeBtn(g, id, mode) {
  console.log(`[measure] ${mode} #${id} ${JSON.stringify(g)}`);
  expect(g && g.vis, `[전제] ${mode} #${id} 보임`).toBe(true);
  expect(g.hit, `★${mode} #${id} 가운데 누름 = 그 단추`).toBe(true);
  if (mode !== 'all-on') return;   // 끔 = 잣대 [measure] 만(켬만 단언 · 지디 판)
  expect(g.slot, `[전제] 켬 #${id} 표준 줄 .slot 안`).toBe(true);
  expect(g.w >= g.slotW * 0.8, `★켬 #${id} 폭 ${g.w} ≥ 제 .slot ${g.slotW} × 0.8`).toBe(true);
  expect(g.sh <= g.ch, `★켬 #${id} 글 안 넘침(scrollHeight ${g.sh} ≤ clientHeight ${g.ch})`).toBe(true);
}

async function scene(page, mode) {
  await bootMode(page, mode);
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); window.addYoutubeThumbSection(); });
  await expect.poll(() => page.evaluate(() => !!document.querySelector('.section-block[data-thumb=youtube]')), { timeout: 30000, message: '[전제] 유튜브 섹션 생김' }).toBe(true);
  await page.evaluate(() => { window.animGifVisible = () => true; window.showSectionProperties(document.querySelector('.section-block[data-thumb=youtube]')); });
  await settle(page, `${mode} 유튜브 섹션 패널`);
  const t = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="design"]');
  if (await t.count() && !(await t.isDisabled()) && (await t.getAttribute('aria-selected')) !== 'true') { await t.evaluate((e) => e.click()); await settle(page, `${mode} Design 탭`); }
  await page.waitForSelector('#sec-export-toggle', { state: 'attached', timeout: 15000 });
  if ((await page.locator('#sec-export-toggle').getAttribute('aria-expanded')) === 'false') {
    await page.locator('#sec-export-toggle').click();
    await expect(page.locator('#sec-export-toggle'), `[전제] ${mode} Export 펼침`).toHaveAttribute('aria-expanded', 'true');
    await settle(page, `${mode} Export 펼침`);
  }
}
for (const mode of ['all-on', 'all-off']) {
  test(`Y1 ${mode} — #sec-export-btn·#sec-yt-preview-btn 폭·안 넘침·누름 자리`, async ({ page }) => {
    await scene(page, mode);
    for (const id of ['sec-export-btn', 'sec-yt-preview-btn']) judgeBtn(await look(page, id), id, mode);
  });
  test(`Y2 ${mode} — #sec-yt-preview-btn 누름 = #yt-preview-overlay(flex) · Escape = 없어짐 · 바깥 요청 0`, async ({ page }) => {
    await scene(page, mode);
    const origin = new URL(page.url()).origin; const out = [];
    page.on('request', (r) => { const u = r.url(); if (/^https?:/.test(u) && new URL(u).origin !== origin) out.push(u); });
    const g = await look(page, 'sec-yt-preview-btn');
    expect(g && g.vis && g.hit, `[전제] ${mode} preview 보임·가운데 맞음`).toBe(true);
    await page.mouse.click(g.x, g.y);
    const ov = () => page.evaluate(() => { const o = document.getElementById('yt-preview-overlay'); return !!o && o.getClientRects().length > 0 && getComputedStyle(o).display === 'flex'; });
    await expect.poll(ov, { timeout: 10000, message: `★${mode} preview 누른 뒤 #yt-preview-overlay 섬(flex)` }).toBe(true);
    await page.keyboard.press('Escape');
    await expect.poll(ov, { timeout: 10000, message: `★${mode} Escape 뒤 overlay 없어짐` }).toBe(false);
    expect(out, `★${mode} preview 바깥 http 요청 0`).toEqual([]);
  });
}
