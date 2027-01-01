/* s169-card-size-hit-mk2 — S169(31 고른 카드 · 켬) 재는 시험(미카사2 · 지디 판 270101 · 쓴 손≠고칠 손 · 고침 f3 · 판 f8)
 * 바탕 96ad566be(dev 머리) · 잰 것 = 탑-b 가름(stacked-red-탑-b-verdict.md S169): 흐린 Title size(#cvbsel-size) 자리 누름 → #cvbsel-bg-pick 이 받음
 *   + Card 절 끝 빈 «Card fill» 줄 하나 더 · 뿌리 의심 card.js:166(색 견본 안 input 만 옮김)
 * 판 셋 = all-on · only-card(31 묶음) · all-off(끔 바이트 0 지킴 = 끔 앱 그대로)
 * 장면 = rp-176 ⑥ 과 같은 길: addCanvasBlock → cvbCardSelect(b,[0]) + showSimpleCardProperties(고른 카드 패널)
 *   ① #cvbsel-size 가 보이는 탭에서 그 가운데 점의 맨 위 요소 = #cvbsel-size 의 줄(가장 가까운 [data-rid]) 안 · #cvbsel-bg-pick(과 그 견본) 아님
 *      → 그 점을 page.mouse.click 으로 눌러도 카드 바탕색(dataset.cards) 그대로
 *   ② 패널 안 보이는 «Card fill» 이름표 = 하나
 *   끔 판: #cvbsel-size 가 있으면 ① 같은 단언 · 없으면 적기만 / ② 같은 단언
 * 기대: A(96ad566be) = 켬 둘 빨 · 끔 초 · B(f3 고침) = 셋 다 초 · FAMILY = overlay(앱 파일 손 0) */
const { test, expect } = require('@playwright/test');
const fs = require('fs'); const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');

const FAMS = ['text', 'asset', 'shape', 'frame', 'card', 'sticker', 'chart', 'misc', 'next'];
const MODES = [['all-on', FAMS], ['only-card', ['card']], ['all-off', []]];
const famOverlay = (on) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^export const FAMILY = \{[^}]*\}/m, () => `export const FAMILY = { ${FAMS.map((f) => `${f}: ${on.includes(f)}`).join(', ')} }`)]]);
const panelHTML = (page, n) => page.evaluate((k) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(k); }), n);
async function settle(page, msg) { await expect.poll(async () => { const a = await panelHTML(page, 1); return a.length > 0 && a === await panelHTML(page, 2); }, { timeout: 30000, message: msg }).toBe(true); }
async function tabTo(page, tab) { await page.evaluate((tb) => { const b = document.querySelector(`#panel-right [data-rp-tab="${tb}"]`); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); }, tab); await settle(page, tab + ' 탭'); }
const vis = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }, id);

for (const [mode, on] of MODES) test(`S169 31 고른 카드 ${mode} — Title size 자리 = 그 칸이 받음 · Card fill 줄 하나`, async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay: famOverlay(on) });
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  expect(await page.evaluate(() => ({ ...window.dstdApply.FAMILY })), '[전제] 깃발').toEqual(Object.fromEntries(FAMS.map((f) => [f, on.includes(f)])));
  const id = await page.evaluate(async () => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.();
    const sec = await window.addSection(); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('#canvas .canvas-block')); await window.addCanvasBlock();
    const b = [...document.querySelectorAll('#canvas .canvas-block')].find((x) => !before.has(x));
    b.scrollIntoView({ block: 'center' }); window.cvbCardSelect(b, [0]); window.showSimpleCardProperties(b); return b.id;
  });
  await settle(page, '고른 카드 패널');
  let tab = null;
  for (const tb of ['design', 'component']) { await tabTo(page, tb); if (await vis(page, 'cvbsel-size')) { tab = tb; break; } }
  if (on.length) expect(tab, `[전제] ${mode} #cvbsel-size 보이는 탭`).not.toBeNull();
  if (tab) {
    const h = await page.evaluate(() => {
      const s = document.getElementById('cvbsel-size'), r = s.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const e = document.elementFromPoint(x, y), row = s.closest('[data-rid]'), pick = document.getElementById('cvbsel-bg-pick'), sw = pick?.closest('.prop-color-swatch') || pick;
      return { x, y, at: e ? `${e.tagName}#${e.id}.${String(e.className).slice(0, 40)}` : null, inRow: !!(e && (e === s || s.contains(e) || (row && row.contains(e)))), onPick: !!(e && sw && (e === sw || sw.contains(e))) };
    });
    expect.soft(h.onPick, `★${mode} Title size 자리 맨 위 = #cvbsel-bg-pick 아님 · 잰 ${h.at}`).toBe(false);
    expect.soft(h.inRow, `★${mode} Title size 자리 맨 위 = 그 칸의 줄 안 · 잰 ${h.at}`).toBe(true);
    const c0 = await page.evaluate((i) => document.getElementById(i).dataset.cards, id);
    await page.mouse.click(h.x, h.y);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    expect.soft(await page.evaluate((i) => document.getElementById(i).dataset.cards, id), `${mode} Title size 자리 누름 = 카드 값 그대로`).toBe(c0);
  } else console.log(`[${mode}] #cvbsel-size 없음(끔 판 적기만)`);
  /* ② 있는 탭 통틀어(탭 없으면 한 번) 보이는 «Card fill» 이름표 */
  let fills = 0;
  const tabs = await page.evaluate(() => ['design', 'component'].filter((t) => !!document.querySelector(`#panel-right [data-rp-tab="${t}"]`)));
  for (const tb of (tabs.length ? tabs : [null])) { if (tb) await tabTo(page, tb);
    fills += await page.evaluate(() => [...document.querySelectorAll('#panel-right *')].filter((e) => e.getClientRects().length && [...e.childNodes].some((t) => t.nodeType === 3 && t.textContent.trim() === 'Card fill')).length); }
  expect.soft(fills, `★${mode} 보이는 «Card fill» 이름표 = 하나`).toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
