/* grid-ratio-history-red-bb.dom.spec.js — GRID-RATIO-HISTORY-LAZY-01 빨 시험(탑-b 261229 · 짓는 손 imac-탑-b-빨 · 고치는 손 따로 · 앱 0 · 바탕 v16base 69d479590)
 * 뜻: 29·37·55 그리드 Component › Ratio 칸에 비율 넣음(Enter) 직후 = 이력 수 +1(⌘Z 누르기 전) · ⌘Z 한 번 = 앞 비율
 *   지금(바탕) = 넣은 뒤 이력 수 그대로 · ⌘Z 뒤 +1 → ① 빨 기대 · 표 30 은 범위 밖
 * 장면 = 내 옛 grid-ratio-undo-red(a6bb4e1b5 · 옛 꼴 지킴 시험 · 그대로 둠)와 같은 길: _u403-S3 openBlock · 깃발 = 판 파일 그대로(FAMILY 얼림)
 *   넣기 = 칸 진짜 누름 → 글 전부 고름 → keyboard.type → Enter · 칸 밖(blur) 뒤 합성 keydown ⌘Z(진짜 ⌘ 키 0)
 *   이력 수 = window.historyStack 길이(런타임 잼) · 앱 js/css 안 읽음 · 고정 기다림 0 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');

const settle = (page) => page.waitForFunction(() => new Promise((res) => { const P = document.getElementById('panel-right'); let a = P ? P.innerHTML : '';
  const tick = () => { const now = P ? P.innerHTML : ''; if (now === a) res(true); else { a = now; requestAnimationFrame(() => requestAnimationFrame(tick)); } };
  requestAnimationFrame(() => requestAnimationFrame(tick)); }), null, { polling: 'raf', timeout: 30000 });   // 참일 때만 풀림 — raf 두 번 사이 패널 글 같으면
const compTab = async (page) => { await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]'); if (b && b.getAttribute('aria-selected') !== 'true') b.click(); }); await settle(page); };
const look = (page) => page.evaluate(() => { const e = document.getElementById('grd-col-ratio'); return { val: e ? e.value : null, len: (window.historyStack || []).length }; });
const undoKey = (page) => page.evaluate(() => { document.activeElement?.blur?.(); const ev = new KeyboardEvent('keydown', { key: 'z', code: 'KeyZ', metaKey: true, bubbles: true, cancelable: true }); document.body.dispatchEvent(ev); });   // 합성 ⌘Z(진짜 키 0)

for (const n of ['29', '37', '55']) test(`① ${n} 그리드 Ratio 칸 넣음(Enter) 직후 이력 +1 · ⌘Z 한 번 = 앞 비율`, async ({ page }) => {
  test.setTimeout(120000);
  const errs = await boot(page);
  const flags = await page.evaluate(() => { const F = window.dstdApply.FAMILY; const v = JSON.stringify(F); Object.freeze(F); return v; });   // 판 파일 깃발 그대로(openBlock 다 켬 막음)
  await openBlock(page, n);
  expect(await page.evaluate(() => JSON.stringify(window.dstdApply.FAMILY)), '[전제] 깃발 = 판 파일 그대로').toBe(flags);
  await page.evaluate(() => window.clearHistory?.());
  await compTab(page);
  const inp = page.locator('#grd-col-ratio');
  await expect(inp, '[전제] Ratio 칸 #grd-col-ratio 보임').toBeVisible();
  const s0 = await look(page);
  const nCol = String(s0.val).split(':').length;
  expect(s0.val !== null && nCol >= 2, `[전제] 비율 칸 값 있음 · 열 ≥2(${s0.val})`).toBe(true);
  const want = ['1', '2', ...Array(Math.max(0, nCol - 2)).fill('1')].join(':');
  await inp.click(); await inp.evaluate((e) => e.select());
  await page.keyboard.type(want); await page.keyboard.press('Enter');
  await settle(page);
  const s1 = await look(page);
  expect(s1.val, `[전제] ${n} 넣은 뒤 값 = ${want}`).toBe(want);
  expect(s1.len, `★${n} 넣음(Enter) 직후 이력 수 = 앞 ${s0.len} +1 (잰 ${s1.len})`).toBe(s0.len + 1);
  await undoKey(page); await settle(page);
  const s2 = await look(page);
  expect(s2.val, `★${n} ⌘Z 한 번 뒤 Ratio = 앞 비율 «${s0.val}» (잰 «${s2.val}»)`).toBe(s0.val);
  expect(errs, errs.join(' | ')).toEqual([]);
});
