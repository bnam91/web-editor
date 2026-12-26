/* U403 39 버즈 절 나눔 받는 자(탑-b f408da605 · 지디 묶음2 ★덧 · 탑) — 깃발 켬 · Component 탭
 *   B1 Buzz·Card·Motion·Profile 네 절 · 그려진 줄 = 제 절(머리 이름) · 절마다 보이는 줄 ≥1
 *   B2 배치(bzf-layout) 바꾼 뒤 · 프로필(bzf-pf-on) 켠 뒤에도 B1 그대로 — #bzf-section outerHTML 다시 그림(frame.js R4)
 *   B3 매 단계 두 벌 0(같은 data-rid 둘 이상) · 빈 껍데기 0(보이는 절인데 보이는 컨트롤 0)
 *   ★음성 = blk45(a2498ccf3 · special:Buzz 한 절) — B1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const SEC = { Buzz: ['bzf-n-minus', 'bzf-layout', 'bzf-spread-number', 'bzf-overlap'], Card: ['bzf-bg', 'bzf-scale-number', 'bzf-width-number'], Motion: ['bzf-reroll', 'bzf-seed', 'bzf-offset-number', 'bzf-gap-number', 'bzf-angle-number', 'bzf-range-number', 'bzf-dir', 'bzf-depth'], Profile: ['bzf-pf-on', 'bzf-pf-img', 'bzf-pf-emoji', 'bzf-pf-side', 'bzf-pfsize-slider', 'bzf-pfgap-slider', 'bzf-pf-overlay'] };

test('B 39 버즈 네 절 · 다시 그려도 그대로', async ({ page }) => {
  test.setTimeout(120000); const errs = await boot(page); await openBlock(page, '39');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page);
  const look = () => page.evaluate((SEC) => { const P = document.getElementById('panel-right'); const vis = (e) => !!e && e.getBoundingClientRect().height > 0;
    const CTL = 'input,select,button,textarea,[role="button"],[contenteditable]';
    const out = {}; const wrong = []; const dup = [];
    for (const [name, rids] of Object.entries(SEC)) { out[name] = 0;
      for (const rid of rids) { const all = P.querySelectorAll(`[data-rid="${rid}"]`); if (all.length > 1) dup.push(`${rid}×${all.length}`); const e = all[0]; if (!e || !vis(e)) continue;
        const s = e.closest('.prop-section'); const head = (s?.querySelector('.prop-sec-title, .prop-section-header, .prop-sec-head, .prop-section-title')?.textContent || '').trim();
        if (head.includes(name)) out[name]++; else wrong.push(`${rid}@${head.slice(0, 20) || '?'}`); } }
    const empty = [...P.querySelectorAll('.prop-section')].filter((s) => vis(s) && ![...s.querySelectorAll(CTL)].some((c) => vis(c) && !c.closest('.prop-section-header, .prop-sec-head'))).map((s) => (s.querySelector('.prop-sec-title, .prop-section-header, .prop-sec-head, .prop-section-title')?.textContent || s.dataset.sec || '?').trim().slice(0, 20));
    return { out, wrong, dup, empty }; }, SEC);
  const check = (tag, o) => { console.log(`[b39 ${tag}] ${JSON.stringify(o)}`);
    expect.soft(Object.values(o.out).every((v) => v >= 1) && o.wrong.length === 0, `★B1/B2 ${tag} 네 절·제 절 ${JSON.stringify(o)}`).toBe(true);
    expect.soft(o.dup, `★B3 ${tag} 두 벌 0`).toEqual([]); expect.soft(o.empty, `★B3 ${tag} 빈 껍데기 0`).toEqual([]); };
  check('처음', await look());
  const alt = page.locator('#panel-right #bzf-layout .prop-align-btn:not(.active)').first();
  if (await alt.count()) { await alt.click(); await settle(page); check('배치 뒤', await look()); } else check('배치 단추 없음', { out: {}, wrong: ['#bzf-layout 없음'], dup: [], empty: [] });
  const pf = page.locator('#panel-right #bzf-pf-on');
  if (await pf.count()) { await pf.click({ force: true }); await settle(page); check('프로필 뒤', await look()); } else check('프로필 단추 없음', { out: {}, wrong: ['#bzf-pf-on 없음'], dup: [], empty: [] });
  await page.locator('#panel-right').screenshot({ path: test.info().outputPath('b39-component.png') });
  expect(errs, errs.join(' | ')).toEqual([]);
});
