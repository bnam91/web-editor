/* rpqa-shared-s15.dom.spec.js — 0.9.14 우측패널 검수 공용 S15(탑 판정 · g1#24 · S2 잔여)
 *   S15 글 패딩 손짠 줄 넷(상하·좌우·좌측·우측) → 표준 패딩 슬롯 세 줄(asks A8 그릇 때문에 한 줄 대신 세 줄)
 *         ① ↕ 상하만(S2 yId 꼴 · 그릇 밖) ② 그릇(#txt-ph-wrap) 안 ↔ 한 칸 + 옛 사슬 txt-ph-chain ③ 풂 = L/R(txt-pl-row)
 *   태그 = ②③ 그릇째 숨고 ① ↕ 만 보임 · 보통 글 = ①② 보임(잠금) · id·키·배선 그대로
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
    phInWrap: !!document.getElementById('txt-ph-number')?.closest('#txt-ph-wrap'), pvInWrap: !!document.getElementById('txt-pv-number')?.closest('#txt-ph-wrap'),
    chainInPh: !!document.getElementById('txt-ph-chain')?.closest('#txt-ph-row'),
    shown: ['txt-pv-number', 'txt-ph-number', 'txt-pl-number', 'txt-pr-number'].filter(vis) }; });

test('S15 보통 글 — 패딩 = 표준 슬롯(↕ · ↔+사슬 · L/R)', async ({ page }) => {
  const errs = await open(page, 'body');
  const r = await read(page);
  console.log('S15 body', JSON.stringify(r));
  expect([r.pv, r.ph, r.pl, r.pr], '★표준 패딩 슬롯').toEqual(['pad', 'pad', 'pad-lr', 'pad-lr']);
  expect([r.pvInWrap, r.phInWrap, r.chainInPh], '↕ 그릇 밖 · ↔ 그릇 안 · 사슬 = ↔ 줄').toEqual([false, true, true]);
  expect(r.shown, '잠금 = ↕ · ↔').toEqual(['txt-pv-number', 'txt-ph-number']);
  await page.click('#txt-ph-chain');
  expect((await read(page)).shown, '풂 = ↕ · L · R').toEqual(['txt-pv-number', 'txt-pl-number', 'txt-pr-number']);
  await page.fill('#txt-pv-number', '14'); await page.press('#txt-pv-number', 'Enter');
  await expect.poll(() => page.evaluate(() => [window.__b.style.paddingTop, window.__b.style.paddingBottom].join(' '))).toBe('14px 14px');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S15 태그 — ↔·L/R 그릇째 숨고 ↕ 만', async ({ page }) => {
  const errs = await open(page, 'label');
  const r = await read(page);
  console.log('S15 label', JSON.stringify(r));
  expect(r.pv, '★↕ = 표준 슬롯').toBe('pad');
  expect(r.shown, '태그 = ↕ 만').toEqual(['txt-pv-number']);
  expect(errs, errs.join('\n')).toEqual([]);
});
