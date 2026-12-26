/* U403 FRAME 켬 화면(지디 261227 · 탑-b 967d05c4c · 탑 = 시험 손) — 깃발 frame 켬:
 *  F1 70 section: Fill 머리 접기(#sec-fill-toggle) · 몸 checker 단추(#sec-bg-img-empty) 없음 · 양성 = frame 끔이면 몸 checker 단추 있음(같은 고르개가 잡음)
 *  F2 68 zoom: Fill 머리 접기(#zm-fillstd-toggle) · 머리에 checker 톤 없음 · 채움 없음이면 몸 ＋(#zm-fillstd-add) 눌러 채움 생김(#zm-fill-color)
 *  F3 28 frame: Fill 머리 접기(#ss-fill-toggle) · 채움 없음이면 몸 ＋(#ss-fill-add) 눌러 채움 생김(#ss-bg-color)
 *  F4 ngc: Templates 절·#ss-tpl-toggle 없음(칸은 템플릿 안 됨)
 *  frame 13·59·115 몸 checker 칸 = cpImageTone 뒤 덧(지디) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');

const has = (page, sel) => page.evaluate((s) => { const e = document.querySelector('#panel-right ' + s); return !!(e && e.getClientRects().length); }, sel);
const reopen = (page, fam) => page.evaluate(async (f) => {
  const F = window.dstdApply.FAMILY; for (const k of Object.keys(f)) F[k] = f[k];
  const t = window.__u3T; window.__u3Last = undefined;
  if (t && t.classList.contains('section-block')) window.selectSection(t); else if (t) window.openPanelForBlock(t);
}, fam);
const stable = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const s = window.__u3Last === h; window.__u3Last = h; return s; }, null, { polling: 'raf', timeout: 30000 });

test('F1 70 section — 머리 접기 · 몸 checker 없음 · 양성 = 끔이면 몸 checker 있음', async ({ page }) => {
  test.setTimeout(90000);
  const errs = await boot(page);
  await openBlock(page, '70');
  expect(await has(page, '#sec-fill-toggle'), '★F1 70 Fill 머리 접기').toBe(true);
  expect(await has(page, '#sec-bg-img-empty'), '★F1 70 켬인데 몸 checker 단추 남음').toBe(false);
  await reopen(page, { frame: false }); await stable(page);
  expect(await has(page, '#sec-bg-img-empty'), '[양성] F1 frame 끔이면 몸 checker 단추 있음(고르개가 잡음)').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const [n, tog, add, made, tag] of [['68', '#zm-fillstd-toggle', '#zm-fillstd-add', '#zm-fill-color', 'F2'], ['28', '#ss-fill-toggle', '#ss-fill-add', '#ss-bg-color', 'F3']]) {
  test(`${tag} ${n} — 머리 접기 · 채움 없음이면 몸 ＋ 눌러 채움 생김`, async ({ page }) => {
    test.setTimeout(90000);
    const errs = await boot(page);
    await openBlock(page, n);
    expect(await has(page, tog), `★${tag} ${n} Fill 머리 접기 ${tog}`).toBe(true);
    if (n === '68') expect(await page.evaluate(() => !!document.querySelector('#panel-right [id^="zm"][id$="checker-tone-on"]')), '★F2 68 머리에 checker 톤(zoom 은 checker 없음)').toBe(false);
    const addOn = await has(page, add), madeOn = await has(page, made);
    console.log(`[fr ${n}] ＋ ${addOn} · 채움 칸 ${madeOn}`);
    expect(addOn || madeOn, `[전제] ${n} 채움 없음(＋) 또는 채움 있음(색 칸) 둘 중 하나`).toBe(true);
    if (addOn) {
      await page.locator('#panel-right ' + add).click();
      await stable(page);
      expect(await has(page, made), `★${tag} ${n} ＋ 누름 → 채움 칸 ${made} 생김`).toBe(true);
    } else test.info().annotations.push({ type: '못 잼', description: `${n} 기본 채움 있음 → ＋ 경로 안 잼` });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('F4 ngc — Templates 절·#ss-tpl-toggle 없음', async ({ page }) => {
  test.setTimeout(90000);
  const errs = await boot(page);
  await openBlock(page, 'ngc');
  const r = await page.evaluate(() => ({ tog: !!document.querySelector('#panel-right #ss-tpl-toggle'), tpl: [...document.querySelectorAll('#panel-right .prop-section-title')].some((e) => /^\s*Templates?\b/i.test(e.textContent) && e.getClientRects().length) }));
  expect(r, '★F4 ngc 켬인데 Templates 남음').toEqual({ tog: false, tpl: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});
