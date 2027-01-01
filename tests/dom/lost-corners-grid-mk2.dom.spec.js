/* lost-corners-grid-mk2 — 켬 잃음 ③ «모서리 따로»(29·37·55 블럭 바탕) 재는 시험(미카사2 · 지디 청 270101 · 판 f8)
 * 바탕 00836f5d8 · 잃음 잼 = 대성(lost7-off-on-00836f5d8.png d6ca8e49 · 산 화면 «네 칸 나오고 다시 누르면 접힘 · 단추·네 칸은 옛 Background 카드 자리»)
 * 판 셋 = all-on · only-chart(29·37·55 묶음) · all-off(잣대 = 끔 앱 · A·B 둘 다 초록이어야 함)
 * 블럭마다: 블럭 바탕 켬(dataset blockBgOn=1 · corners-parts grid-bg 와 같은 꼴) → 두 탭 중 #grd-bbg-corners 가 보이는 탭에서
 *   ① 진짜 클릭 → aria-pressed=true · 네 칸 #grd-bbg-radius-num-tl/tr/br/bl 보임 ② 네 칸에 0·10·20·30 → dataset blockBgRadiusTl… 저장
 *   ③ 다시 진짜 클릭 → aria-pressed=false · 네 칸 안 보임 · 네 키 지움
 * 기대: A(00836f5d8) = 켬 둘 빨 · 끔 초 · B(f3 고침) = 셋 다 초 · FAMILY = overlay(앱 파일 손 0) */
const { test, expect } = require('@playwright/test');
const fs = require('fs'); const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const U = require('./_u403-S1.js');

const FAMS = ['text', 'asset', 'shape', 'frame', 'card', 'sticker', 'chart', 'misc', 'next'];
const MODES = [['all-on', FAMS], ['only-chart', ['chart']], ['all-off', []]];
const famOverlay = (on) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^export const FAMILY = \{[^}]*\}/m, () => `export const FAMILY = { ${FAMS.map((f) => `${f}: ${on.includes(f)}`).join(', ')} }`)]]);
const panelHTML = (page, n) => page.evaluate((k) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(k); }), n);
async function settle(page, msg) { await expect.poll(async () => { const a = await panelHTML(page, 1); return a.length > 0 && a === await panelHTML(page, 2); }, { timeout: 30000, message: msg }).toBe(true); }
async function tabTo(page, tab) { await page.evaluate((tb) => { const b = document.querySelector(`#panel-right [data-rp-tab="${tb}"]`); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); }, tab); await settle(page, tab + ' 탭'); }
const vis = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }, id);
const T4 = ['tl', 'tr', 'br', 'bl'];

for (const [mode, on] of MODES) for (const n of ['29', '37', '55']) test(`모서리 따로 ${mode} ${n} — 켜면 네 칸 · 값 저장 · 다시 누르면 접힘`, async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay: famOverlay(on) });
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  expect(await page.evaluate(() => ({ ...window.dstdApply.FAMILY })), '[전제] 깃발').toEqual(Object.fromEntries(FAMS.map((f) => [f, on.includes(f)])));
  await U.openBlock(page, n);
  await page.evaluate(() => { const g = window.__u4T; g.dataset.blockBgOn = '1'; g.dataset.blockBgRadius = '8'; window.renderGridBlock?.(g); window.applyGridBlockBg?.(g); window.openPanelForBlock(g); });
  await settle(page, n + ' 바탕 켠 뒤 패널');
  let tab = null;
  for (const tb of ['design', 'component']) { await tabTo(page, tb); if (await vis(page, 'grd-bbg-corners')) { tab = tb; break; } }
  expect(tab, `★${mode} ${n} 모서리 따로 단추(#grd-bbg-corners)가 어느 탭에도 안 보임`).not.toBeNull();
  const btn = page.locator('#panel-right #grd-bbg-corners');
  await btn.click(); await settle(page, '켬 누른 뒤');
  expect(await btn.getAttribute('aria-pressed'), `★${mode} ${n} 누르면 켜짐`).toBe('true');
  expect(await Promise.all(T4.map((t) => vis(page, 'grd-bbg-radius-num-' + t))), `★${mode} ${n} 네 칸 보임`).toEqual([true, true, true, true]);
  for (const [i, t] of T4.entries()) { const l = page.locator('#panel-right #grd-bbg-radius-num-' + t); await l.fill(String(i * 10)); await l.press('Enter'); }
  await settle(page, '네 칸 넣은 뒤');
  expect(await page.evaluate(() => ['Tl', 'Tr', 'Br', 'Bl'].map((k) => window.__u4T.dataset['blockBgRadius' + k])), `★${mode} ${n} 네 값 저장`).toEqual(['0', '10', '20', '30']);
  await page.locator('#panel-right #grd-bbg-corners').click(); await settle(page, '끔 누른 뒤');
  expect(await page.locator('#panel-right #grd-bbg-corners').getAttribute('aria-pressed'), `★${mode} ${n} 다시 누르면 꺼짐`).toBe('false');
  expect(await Promise.all(T4.map((t) => vis(page, 'grd-bbg-radius-num-' + t))), `★${mode} ${n} 네 칸 접힘`).toEqual([false, false, false, false]);
  expect(await page.evaluate(() => Object.keys(window.__u4T.dataset).filter((k) => /^blockBgRadius(Tl|Tr|Br|Bl)$/.test(k))), `★${mode} ${n} 끄면 네 키 지움`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
