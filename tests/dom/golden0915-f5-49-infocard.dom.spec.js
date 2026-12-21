/* golden0915-f5-49-infocard.dom.spec.js — 0.9.15 목표 패널 정답지 · infocard(ctgt 49·51·52·53.tsv · 같은 줄 · f5 · 지디 261212 06:0x B)
 *   ★지금 앱(c249b77b9) = 빨강이 맞음(시험 먼저) · 고칠 곳 = LANE-IMPL-f5-0915.md §1 infocard 줄
 *   근거 줄: :2 kind «Variant» = select Stat/Price/Review · :3 칸 이름 영어(prop-infocard.js _FIELDS 짝) · :4 Card = Accent · Text color · Subtext(v2.6.2 줄임 · 전체 이름 title/aria · X44 정정)
 *            강조 = 가격·리뷰만 산 칸 → countup 흐림+까닭(지디 조건부 칸 · aria-disabled + title · disabled 0) */
const { test, expect } = require('@playwright/test');
const G = require('./_golden0915.js');
const CLS = 'infocard-block';
/* v2.6.2 줄임(지디 261212): 라벨 짧게 · 전체 이름 = 줄 title 이나 칸 aria-label 에 남음 */
const fullName = (page, sel) => page.evaluate((s) => { const e = document.querySelector('#panel-right ' + s), r = e?.closest('.prop-row, .prop-color-row');
  return [r?.getAttribute('title'), e?.getAttribute('aria-label'), r?.querySelector('.prop-label')?.getAttribute('title')].filter(Boolean).join(' | '); }, sel);
const V = {
  countup: { fields: ['Label', 'Value', 'Unit', 'Footnote'], accentOff: true },   // PREBAKE 261212 — W29 Footnote
  price: { fields: ['Label', 'Original', 'Sale price', 'Currency', 'Discount', 'Badge'], accentOff: false },   // PREBAKE 261212 — W31 Sale price · W33 Discount · W34 Badge(줄 title = U37 «Badges (comma-separated)»)
  review: { fields: ['Rating', 'Author', 'Body', 'Date'], accentOff: false },
};

for (const [v, X] of Object.entries(V)) {
  test.describe(`golden0915 49 infocard · ${v}`, () => {
    const ADD = `addInfoCardBlock({ variant: '${v}' })`;
    // ★지금도 맞음(짐작 · 정적 · 판 0) — 절 차례 kind → content → Card = 지금 꼴과 같음 · 빨 거리 = -2·-3·-4
    test(`G49-${v}-1 절 차례 = kind → content → Card`, async ({ page }) => {
      const errs = await G.scene(page, ADD, CLS);
      await G.expectSecOrder(page, ['kind', 'content', 'special:Card']);
      expect(errs, errs.join(' | ')).toEqual([]);
    });
    test(`G49-${v}-2 kind — Variant = select Stat/Price/Review`, async ({ page }) => {
      await G.scene(page, ADD, CLS);
      await G.expectSelect(page, '#ifc-variant', ['Stat', 'Price', 'Review']);
      await G.expectRowLabel(page, '#ifc-variant', 'Variant');
    });
    test(`G49-${v}-3 content — 칸 이름 영어(${X.fields.join(' · ')})`, async ({ page }) => {
      await G.scene(page, ADD, CLS);
      const got = await page.evaluate(() => [...document.querySelectorAll('#panel-right .ifc-field[data-key]')].map((f) => f.closest('.prop-row')?.querySelector('.prop-label')?.textContent.trim() ?? ''));
      expect(got, '칸 이름').toEqual(X.fields);
      if (v === 'price') expect.soft(await fullName(page, '.ifc-field[data-key="originalPrice"]'), '«Original» 전체 이름 Original price = title/aria(v2.6.2)').toContain('Original price');
    });
    test(`G49-${v}-4 Card — Accent · Text color · Subtext(전체 이름 title/aria)${X.accentOff ? ' · 강조 흐림+까닭' : ''}`, async ({ page }) => {
      await G.scene(page, ADD, CLS);
      await G.expectIds(page, ['#ifc-accent-hex', '#ifc-text-hex', '#ifc-sub-hex']);
      await G.expectRowLabel(page, '#ifc-accent-hex', 'Accent');   // v2.6.2 줄임 · 지디 261212
      await G.expectRowLabel(page, '#ifc-text-hex', 'Text color');
      await G.expectRowLabel(page, '#ifc-sub-hex', 'Subtext');   // v2.6.2 줄임 · 지디 261212
      expect.soft(await fullName(page, '#ifc-accent-hex'), 'Accent 전체 이름 = title/aria').toContain('Accent color');
      expect.soft(await fullName(page, '#ifc-sub-hex'), 'Subtext 전체 이름 = title/aria').toContain('Secondary text color');
      if (X.accentOff) await G.expectDisabledWhy(page, '#ifc-accent-hex');
      await G.expectNoHangul(page);
    });
  });
}
