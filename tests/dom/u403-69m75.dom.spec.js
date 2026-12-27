/* U403 대성 blk52 다리 고침 받는 자(탑) — 깃발 켬
 *   V 69m 여러 색 벡터 Fill color 줄 = vb-g0 칸이 문서 칸에 산 채 보임 · hex 바꿈 → 벡터 svg 에 그 색
 *   P 75 페이지 Layout gap:0-1 = section-gap-number 산·보임 · 37 넣음 → #canvas 섹션 사이 37px · 패딩 슬롯 page-padx-number 산 · 21 넣음 → 캔버스 계산 꼴 바뀜
 *   ★음성 = blk51(c18252844 · 69m color 줄 빈 채 숨음 · 75 gap 흐림 «이 칸을 받지 않아요») — V1·P1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const slot = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); const b = e?.getBoundingClientRect(); const row = e?.closest('[data-rid]');
  return { id, found: !!e, vis: !!b && b.width > 0 && b.height > 0, rid: row?.dataset.rid || '', inDoc: !!e?.closest('[data-std-slot], .lslot, [data-slot]') || !!row, dim: !!e?.closest('[data-std-dim]') }; }, id);
const typeIn = async (page, id, v) => { const l = page.locator(`#${id}`); await l.fill(String(v)); await l.press('Enter'); await settle(page); };

test('V 69m Fill vb-g0 산·hex 바꿈', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '69m');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const s = await slot(page, 'vb-g0-hex'); console.log(`[v69m] ${JSON.stringify(s)}`);
  expect.soft(s.found && s.vis && !s.dim, `★V1 vb-g0-hex 보임·흐림 아님 ${JSON.stringify(s)}`).toBe(true);
  if (s.vis) { await typeIn(page, 'vb-g0-hex', '12AB34');
    const hit = await page.evaluate(() => { const v = document.querySelector('#canvas .vector-block.selected') || document.querySelector('#canvas .vector-block'); return [...(v?.querySelectorAll('[fill],[stroke],[style]') || [])].some((e) => /12ab34|rgb\(18, 171, 52\)/i.test((e.getAttribute('fill') || '') + (e.getAttribute('stroke') || '') + (e.getAttribute('style') || ''))); });
    console.log(`[v69m hex 뒤] 벡터에 12ab34 = ${hit}`); expect.soft(hit, '★V2 hex → 벡터 색').toBe(true); }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P 75 Layout gap·padding 산', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '75');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const g = await slot(page, 'section-gap-number'), px = await slot(page, 'page-padx-number'); console.log(`[p75] ${JSON.stringify([g, px])}`);
  expect.soft(g.found && g.vis && !g.dim, `★P1 section-gap-number 보임·흐림 아님 ${JSON.stringify(g)}`).toBe(true);
  expect.soft(px.found && px.vis && !px.dim, `★P1 page-padx-number 보임·흐림 아님 ${JSON.stringify(px)}`).toBe(true);
  const look = () => page.evaluate(() => { const c = document.getElementById('canvas'); const cs = getComputedStyle(c); const ss = [...c.querySelectorAll(':scope > .section-block, .section-block')].slice(0, 2).map((s) => s.getBoundingClientRect());
    return { rowGap: cs.rowGap, gap: cs.gap, pl: cs.paddingLeft, between: ss.length === 2 ? Math.round(ss[1].top - ss[0].bottom) : null, vars: cs.getPropertyValue('--page-pad-x') + '|' + cs.getPropertyValue('--section-gap') }; });
  const a = await look(); if (g.vis) await typeIn(page, 'section-gap-number', 37); const b = await look(); if (px.vis) await typeIn(page, 'page-padx-number', 21); const c = await look();
  console.log(`[p75 꼴] 전 ${JSON.stringify(a)} · gap37 ${JSON.stringify(b)} · padx21 ${JSON.stringify(c)}`);
  expect.soft(b.rowGap === '37px' || b.gap.startsWith('37px') || b.between === 37 || /37/.test(b.vars), `★P2 gap 37 → 캔버스 ${JSON.stringify(b)}`).toBe(true);
  expect.soft(JSON.stringify(c) !== JSON.stringify(b), `★P2 padx 21 → 캔버스 꼴 바뀜 ${JSON.stringify([b, c])}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
