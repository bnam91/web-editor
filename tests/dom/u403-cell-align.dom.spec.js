/* U403 표칸 정렬 단추 받는 자(탑-b 문서 30 scene:cell 정렬 둘 5e6e8b6 · 대성 칸 장면 몸 · 탑 · 안 돎)
 *   깃발 켬 · 표칸 장면: data-ha 3 · data-va 3 이 문서 줄(rid) 안(rest 밖) · 안 눌린 단추 누름 → .cell-selected td style text-align / vertical-align = 그 값
 *   apply(prop-table-cell.js:91) 는 누르면 패널을 다시 그림 → 두 번째 누름 = 새로 그린 패널의 배선(리스너 다시 붙음)까지 잼
 *   ★음성 = 단추 흩음 + 앱 :100-101 옛 꼴('#tblc-halign-group [data-ha]') — 누름 무반응으로 빨이어야(blk54 음성A 와 같은 덫) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const G = [['ha', 'textAlign'], ['va', 'verticalAlign']];
for (const [attr, css] of G) test(`C 켬 표칸 data-${attr}`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, 'x:showTableCellProperties');
  /* 정렬 단추 탭 = 다리 자리(대성 blk55 special:Cell = Component 탭) — Design 에 보이는 단추 없으면 Component 로(첫 판은 Design 만 봐 양성·음성 둘 다 단추 0 = 내 자 결함) */
  const tabOf = async () => { for (const tab of ['design', 'component']) { await page.evaluate((t) => document.querySelector(`#panel-right [data-rp-tab="${t}"]`)?.click(), tab); await settle(page);
    if (await page.evaluate((a) => [...document.querySelectorAll(`#panel-right [data-${a}]`)].some((b) => b.getBoundingClientRect().width > 0), attr)) return tab; } return 'none'; };
  for (const k of ['처음', '다시 그린 뒤']) {
  const tab = await tabOf(); console.log(`[cell ${k} ${attr}] 탭 ${tab}`);
    const o = await page.evaluate(([attr, css]) => { const bs = [...document.querySelectorAll(`#panel-right [data-${attr}]`)].filter((b) => b.getBoundingClientRect().width > 0);
      const td = document.querySelector('#canvas td.cell-selected'); const b = bs.find((x) => !x.classList.contains('active'));
      return { n: bs.length, inSlot: bs.filter((x) => !x.closest('.prop-std-rest') && x.closest('.prop-std [data-rid]')).length, rid: [...new Set(bs.map((x) => x.closest('[data-rid]')?.dataset.rid || ''))], td: !!td, before: td?.style[css] || '', val: b?.dataset[attr] ?? null }; }, [attr, css]);
    if (o.val !== null) await page.locator(`#panel-right [data-${attr}="${o.val}"]`).first().click(); await settle(page);
    const after = await page.evaluate((css) => document.querySelector('#canvas td.cell-selected')?.style[css] || '', css);
    console.log(`[cell ${k} ${attr}] 단추 ${o.n} · 칸 안 ${o.inSlot} · rid ${JSON.stringify(o.rid)} · 고른 칸 ${o.td} · 누른 ${o.val} · ${css} ${o.before}→${after}`);
    expect.soft(o.td && o.val !== null, `${k} 고른 칸·안 눌린 단추 있음 ${JSON.stringify(o)}`).toBe(true);
    expect.soft(o.inSlot, `★${k} 단추 3 이 문서 줄 안(rest 밖) ${JSON.stringify(o)}`).toBe(3);
    expect.soft(after, `★${k} 누름 → 고른 칸 ${css}`).toBe(o.val);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});
