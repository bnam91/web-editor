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
  expect.soft(s.found && s.vis && !s.dim && s.rid === 'color', `★V1 vb-g0-hex 보임·흐림 아님·문서 color 줄 안(rid) ${JSON.stringify(s)}`).toBe(true);   /* 첫 판 «보임» 만 = 음성 blk51 도 통(rid '') → 문서 줄 안까지 */
  if (s.vis) { await typeIn(page, 'vb-g0-hex', '12AB34');
    const hit = await page.evaluate(() => { const v = document.querySelector('#canvas .vector-block.selected') || document.querySelector('#canvas .vector-block'); return [...(v?.querySelectorAll('[fill],[stroke],[style]') || [])].some((e) => /12ab34|rgb\(18, 171, 52\)/i.test((e.getAttribute('fill') || '') + (e.getAttribute('stroke') || '') + (e.getAttribute('style') || ''))); });
    console.log(`[v69m hex 뒤] 벡터에 12ab34 = ${hit}`); expect.soft(hit, '★V2 hex → 벡터 색').toBe(true); }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P 75 Layout gap·padding 산', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '75');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const g = await slot(page, 'section-gap-number'), px = await slot(page, 'page-padx-number'); console.log(`[p75] ${JSON.stringify([g, px])}`);
  expect.soft(g.found && g.vis && !g.dim && g.rid === 'gap', `★P1 section-gap-number 보임·흐림 아님·문서 gap 줄 안 ${JSON.stringify(g)}`).toBe(true);
  expect.soft(px.found && px.vis && !px.dim && px.rid === 'indiv-pad', `★P1 page-padx-number 보임·흐림 아님·문서 indiv-pad 줄 안 ${JSON.stringify(px)}`).toBe(true);
  const look = () => page.evaluate(() => { const c = document.getElementById('canvas'); const cs = getComputedStyle(c); const ss = [...c.querySelectorAll(':scope > .section-block, .section-block')].slice(0, 2).map((s) => s.getBoundingClientRect()); const inner = c.querySelector('.section-block .section-inner');
    return { rowGap: cs.rowGap, gap: cs.gap, pl: cs.paddingLeft, between: ss.length === 2 ? Math.round(ss[1].top - ss[0].bottom) : null, vars: cs.getPropertyValue('--page-pad-x') + '|' + cs.getPropertyValue('--section-gap'), innerPL: inner ? getComputedStyle(inner).paddingLeft : null }; });
  await page.evaluate(async () => { if (!document.querySelector('#canvas .section-block')) await window.addSection(); window.deselectAll?.(); }); await page.evaluate(() => window.showPageProperties?.() ?? document.querySelector('#canvas')?.click()); await settle(page);   /* 75 장면 = 섹션 0 → 패딩 갈 곳 없음(첫 판 내 자 빈칸) · 섹션 하나 둔 채 페이지 패널 */
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const a = await look(); if (g.vis) await typeIn(page, 'section-gap-number', 37); const b = await look(); if (px.vis) await typeIn(page, 'page-padx-number', 21); const c = await look();
  console.log(`[p75 꼴] 전 ${JSON.stringify(a)} · gap37 ${JSON.stringify(b)} · padx21 ${JSON.stringify(c)}`);
  expect.soft(b.rowGap === '37px' || b.gap.startsWith('37px') || b.between === 37 || /37/.test(b.vars), `★P2 gap 37 → 캔버스 ${JSON.stringify(b)}`).toBe(true);
  expect.soft(c.innerPL, `★P2 padx 21 → 섹션 section-inner padding-left ${JSON.stringify([b, c])}`).toBe('21px');
  expect(errs, errs.join(' | ')).toEqual([]);
});
