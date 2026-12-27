/* U403 지디 ⓑ 9 줄 가름 탐침(탑 261227) — 깃발 켬 · 기본 상태에서 안 보이는 줄이 그 상태로 바꾸면 보이나
 *   보임 전 = false · 상태 바꾼 뒤 = true 면 «상태 줄»(stateWhy 감) · 둘 다 false 면 «죽은 칸» 후보
 *   상태 바꾸기 = 앱 컨트롤 누름(62 재질 custom · 63 선 꼴 wavy/circle · 65 화살 kind curve/hand · 73 count 꼴 icon · 58 섹션 가져오기) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const visOf = (page, ids) => page.evaluate((ids) => ids.map((id) => { const e = document.getElementById(id) || document.querySelector(`#panel-right [data-rid="${id}"]`); const row = e?.closest('[data-rid]') || e?.closest('.prop-row') || e;
  const b = row?.getBoundingClientRect(); return { id, found: !!e, vis: !!b && b.width > 0 && b.height > 0 }; }), ids);
const CASES = [
  { n: '62', ids: ['stk-coin-face', 'stk-coin-side'], why: 'js/props/_coin-look.js:58-62 재질 custom 만', act: async (p) => p.locator('#panel-right [data-coin-metal="custom"]').first().click() },
  { n: '63', ids: ['stk-hlb-amp-num', 'stk-hlb-period-num'], why: 'js/props/prop-sticker.js:322-325 선 꼴 wavy(진폭·주기)', act: async (p) => p.locator('#panel-right [data-style="wavy"]').first().click() },
  { n: '65', ids: ['stk-arrow-bend'], why: 'js/props/prop-sticker-arrow.js:69 kind curve', act: async (p) => p.locator('#panel-right [data-arrow-kind="curve"]').first().click() },
  { n: '65', ids: ['stk-arrow-reroll'], why: 'js/props/prop-sticker-arrow.js:73 kind hand', act: async (p) => p.locator('#panel-right [data-arrow-kind="hand"]').first().click() },
  { n: '73', ids: ['stk-count-glyph', 'stk-count-icon-pick'], why: 'js/props/prop-sticker-count.js:148·153 꼴 icon', act: async (p) => p.locator('#panel-right [data-count-style="icon"]').first().click() },
  { n: '58', ids: ['mkp-toggle-sec-btn'], why: 'js/props/prop-mockup.js:56-61 섹션 이어짐(sourceSec)', act: async (p) => { const id = await p.evaluate(async () => { const mine = document.querySelector('.mockup-block.selected, .mockup-block')?.closest('.section-block'); const sel = mine; await window.addSection(); const s = [...document.querySelectorAll('#canvas .section-block')].find((x) => x !== mine && x.id && !x.querySelector('.mockup-block')); const mk = sel?.querySelector('.mockup-block'); if (mk?.id) window.selectBlock(mk.id); return s?.id || ''; });   /* 2판 빈 입력(openBlock 이 섹션을 목업 자리 하나만 남김 · 내 자 빈칸) → 섹션 하나 더 만들고 목업 다시 고름 */
      await p.locator('#mkp-sec-id-input').fill(id); await p.locator('#mkp-capture-btn').click(); await p.waitForFunction(() => document.querySelector('.mockup-block.selected, .mockup-block')?.dataset.sourceSec, null, { timeout: 15000 }).catch(() => {}); } },
];
for (const c of CASES) test(`S ${c.n} ${c.ids.join('·')}`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, c.n);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page);
  const before = await visOf(page, c.ids);
  await c.act(page); await settle(page);
  if (c.n === '58') await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()), await settle(page);
  const after = await visOf(page, c.ids);
  if (c.n === '58') console.log(`[s58 근거] ${JSON.stringify(await page.evaluate(() => { const m = document.querySelector('.mockup-block.selected') || document.querySelector('.mockup-block'); const b = document.getElementById('mkp-toggle-sec-btn');
    return { src: m?.dataset.sourceSec ?? null, input: document.getElementById('mkp-sec-id-input')?.value ?? null, appNode: !!b && !b.closest('[data-std-empty]'), inSkel: !!b?.closest('[data-std-empty]'), hid: b?.closest('[data-rid]')?.hidden ?? null, toast: document.querySelector('.toast, #toast')?.textContent?.slice(0, 60) ?? null }; }))}`);
  console.log(`[s${c.n}] 전 ${JSON.stringify(before)} · 뒤 ${JSON.stringify(after)} · ${c.why}`);
  expect.soft(before.every((x) => !x.vis), `기본 상태 안 보임 ${JSON.stringify(before)}`).toBe(true);
  expect.soft(after.every((x) => x.vis), `★상태 바꾼 뒤 보임 ${JSON.stringify(after)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
