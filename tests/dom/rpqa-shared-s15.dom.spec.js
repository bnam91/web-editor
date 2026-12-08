/* rpqa-shared-s15.dom.spec.js — 0.9.14 우측패널 검수 공용 S15(탑 판정 · g1#24 · S2 잔여)
 *   S15 글 패딩 손짠 줄 넷(상하·좌우·좌측·우측) → 표준 패딩 슬롯 세 줄(asks A8 그릇 때문에 한 줄 대신 세 줄)
 *         ① ↕ 상하만(S2 yId 꼴 · 그릇 밖) ② 그릇(#txt-ph-wrap) 안 ↔ 한 칸 + 옛 사슬 txt-ph-chain ③ 풂 = L/R(txt-pl-row)
 *   태그 = ★기대 바뀜(현빈 12768 Q4 (나)) 보통 글과 같음(①② 보임 · 옛 A8 = ②③ 그릇째 숨고 ① ↕ 만) · 보통 글 = ①② 보임(잠금) · id·키·배선 그대로
 *   [지킴] 상하 칸 Enter = padding-top/bottom · 사슬 풂 = L/R 줄 보임
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s15.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function open(page, kind) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (kind) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    window.addTextBlock(kind); const b = kind === 'label' ? [...sec.querySelectorAll('.text-block')].filter((t) => t.querySelector('.tb-label')).pop() : [...sec.querySelectorAll('.text-block')].pop();
    window.deselectAll?.(); b.classList.add('selected'); window.showTextProperties(b); window.__b = b;
  }, kind);
  await page.waitForSelector('#txt-pv-number', { state: 'attached' });
  return errs;
}
const read = (page) => page.evaluate(() => { const vis = (id) => { const e = document.getElementById(id); return !!e && !!(e.offsetWidth || e.offsetHeight) && getComputedStyle(e.closest('.ui-s2-cell') || e).visibility !== 'hidden'; };
  const slot = (id) => document.getElementById(id)?.closest('.ui-lay-slot[data-part="layout"]')?.dataset.slot || '';
  return { pv: slot('txt-pv-number'), ph: slot('txt-ph-number'), pl: slot('txt-pl-number'), pr: slot('txt-pr-number'),
    chainInRow: !!document.getElementById('txt-ph-chain')?.closest('.ui-s2-main')?.querySelector('#txt-ph-number'),
    shown: ['txt-pv-number', 'txt-ph-number', 'txt-pl-number', 'txt-pt-number', 'txt-pr-number', 'txt-pb-number'].filter(vis) }; });

test('S15 보통 글 — 패딩 = 표준 슬롯(↕ · ↔+사슬 · L/R)', async ({ page }) => {
  const errs = await open(page, 'body');
  const r = await read(page);
  console.log('S15 body', JSON.stringify(r));
  /* ★기대 바뀜(366 L · layout_v1.23 글 패딩 판정 (가) · 탑 OK): 옛 세 슬롯(↕ · ↔+사슬 그릇 · L/R) → 표준 한 묶음(data-slot pad-indiv) · 엔드슬롯 = 좌우 칸 줄 끝
     잠금 = ↔ · ↕ 한 줄 / 풂 = 왼 · 위 · 오른 · 아래(위·아래 = 상하 한 값) · 상하 칸 Enter 뜻 = 위 칸 Enter(같은 값) */
  expect([r.pv, r.ph, r.pl, r.pr], '★표준 패딩 묶음 하나').toEqual(['pad-indiv', 'pad-indiv', 'pad-indiv', 'pad-indiv']);
  expect(r.chainInRow, '엔드슬롯 = 좌우 칸 줄').toBe(true);
  expect(r.shown, '잠금 = ↕ · ↔(한 줄)').toEqual(['txt-pv-number', 'txt-ph-number']);
  await page.click('#txt-ph-chain');
  expect((await read(page)).shown, '풂 = 왼 · 위 · 오른 · 아래').toEqual(['txt-pl-number', 'txt-pt-number', 'txt-pr-number', 'txt-pb-number']);
  await page.fill('#txt-pt-number', '14'); await page.press('#txt-pt-number', 'Enter');
  await expect.poll(() => page.evaluate(() => [window.__b.style.paddingTop, window.__b.style.paddingBottom].join(' '))).toBe('14px 14px');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S15 태그 — ★기대 바뀜(12768) ↔·↕ 보임(보통 글과 같음 · 옛 A8 = ↔·L/R 그릇째 숨고 ↕ 만)', async ({ page }) => {
  const errs = await open(page, 'label');
  const r = await read(page);
  console.log('S15 label', JSON.stringify(r));
  expect(r.pv, '★↕ = 표준 패딩 묶음(366 L 기대 바뀜)').toBe('pad-indiv');
  expect(r.shown, '★기대 바뀜(현빈 12768 Q4 (나)) 태그 = 보통 글과 같음(↕ · ↔ 한 줄) — 옛 [txt-pv-number] 만(A8 그릇째 숨김)').toEqual(['txt-pv-number', 'txt-ph-number']);
  expect(errs, errs.join('\n')).toEqual([]);
});
