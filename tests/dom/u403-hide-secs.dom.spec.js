/* U403 hideEmptySecs 37 양성 받는 자(지디 261227 · 대성 blk57 · 탑 · 안 돎)
 *   깃발 켬 · 37 인포 Design: S1 Effects 절 숨음(막힌 ＋ 만 = 꺼진 칸) · S2 블럭 배경 켬(updateGridBlock blockBg on = ＋ 가 풀리는 앱 상태 · prop-grid.js:3136)
 *   → 다시 그린 뒤 Effects 절 다시 보임 + 산 컨트롤 ≥1(멱등 · 칸이 차면 다시 보임)
 *   ★음성 = blk56(빈 절 규칙 없음) — S1 빨이어야(막힌 ＋ 절 보임) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const fx = (page) => page.evaluate(() => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };
  const s = [...document.querySelectorAll('#panel-right .prop-section[data-sec="effects"]')];
  return s.map((x) => ({ vis: vis(x), hidden: x.hidden || !!x.closest('[hidden]'), add: (() => { const b = x.querySelector('.prop-fx-add-btn'); return b ? { vis: vis(b), dis: b.disabled } : null; })(),
    live: [...x.querySelectorAll('input, select, button, textarea')].filter((c) => vis(c) && !c.disabled && !c.matches('.ui-fold')).map((c) => c.id || c.className).slice(0, 6) })); });
test('S 켬 37 Effects 숨음 → 배경 켜면 보임', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '37');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const a = await fx(page); console.log(`[hs 37 처음] ${JSON.stringify(a)}`);
  expect.soft(a.length > 0 && a.every((x) => !x.vis), `★S1 Effects 절 숨음(막힌 ＋ 만) ${JSON.stringify(a)}`).toBe(true);
  const id = await page.evaluate(() => document.querySelector('#canvas .selected[id]')?.id || '');
  await page.evaluate((id) => { window.updateGridBlock?.(id, { blockBg: { on: true } }); window.selectBlock(id); }, id); await settle(page);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const b = await fx(page); console.log(`[hs 37 배경 켬 뒤] ${JSON.stringify(b)}`);
  expect.soft(b.some((x) => x.vis && x.live.length > 0), `★S2 배경 켬 → Effects 절 다시 보임·산 컨트롤 ${JSON.stringify(b)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* P 63·64·65 Position 절(지디 · blk57 에서 숨음) — 전 판(blk56)에 산 컨트롤 0 이었나 찍기 + 후 판 숨음 · 판정: 산 컨트롤 0 인데 보이면 빈 절(빨) · 산 컨트롤 있는데 숨으면 잃음(빨) */
for (const n of ['63', '64', '65']) test(`P 켬 ${n} Position 절`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const o = await page.evaluate(() => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };
    return [...document.querySelectorAll('#panel-right .prop-section')].filter((s) => /^\s*Position\b/.test(s.querySelector('.prop-sec-title, .prop-section-title, summary, h4')?.textContent || ''))
      .map((s) => ({ vis: vis(s), live: [...s.querySelectorAll('input, select, button, textarea')].filter((c) => vis(c) && !c.disabled && !c.readOnly && !c.matches('.ui-fold, .ui-lay-slide')).map((c) => c.id || c.getAttribute('aria-label') || c.className).slice(0, 8),
        any: [...s.querySelectorAll('input, select, button, textarea')].map((c) => `${c.id || c.getAttribute('aria-label') || c.className}${c.disabled ? '(dis)' : ''}${c.readOnly ? '(ro)' : ''}${vis(c) ? '' : '(안보임)'}`).slice(0, 10) })); });
  console.log(`[hs pos ${n}] ${JSON.stringify(o)}`);
  expect.soft(o.every((s) => s.vis === (s.live.length > 0)), `★P 보임 = 산 컨트롤 있음(빈 절 보임 0 · 산 절 숨음 0) ${JSON.stringify(o)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
