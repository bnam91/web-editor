/* golden0915-f5-40-coupon.dom.spec.js — 0.9.15 목표 패널 정답지 · coupon(ctgt 40.tsv · f5 · 지디 261212 06:0x B)
 *   ★지금 앱(c249b77b9) = 빨강이 맞음(시험 먼저) · 고칠 곳 = LANE-IMPL-f5-0915.md §1 coupon 줄
 *   근거 줄: 40:2 kind «Preset» = select 다섯(지디 261212 OK · 번호 0) · 40:3 칸 다섯 항목(check + 쉐브론) · 40:4 열린 칸 Text·Text size·Text weight·Text color(칸 닫기 글 단추 = 쉐브론 하나) · 40:5 Stub color */
const { test, expect } = require('@playwright/test');
const G = require('./_golden0915.js');
const ADD = 'addCouponBlock()', CLS = 'coupon-block';
const PRESETS = ['Perforated', 'Split', 'Layered shadow', 'Compact', 'Dark header'];
const SLOTS = ['Top line', 'Big number', 'Unit', 'Bottom line', 'Stub/header text'];   // PREBAKE 261212 — DISAMBIG §8 aria «Show big number · … · Show stub/header text» 와 한 낱말(40:3)

test.describe('golden0915 40 coupon', () => {
  // ★지금도 맞음(짐작 · 정적 · 판 0) — 절 차례 kind → content → Coupon = 지금 꼴과 같음 · 빨 거리 = G40-2~5
  test('G40-1 절 차례 = kind → content → Coupon', async ({ page }) => {
    const errs = await G.scene(page, ADD, CLS);
    await G.expectSecOrder(page, ['kind', 'content', 'special:Coupon']);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test('G40-2 kind — Preset = select 다섯(영어 · 번호 0)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    await G.expectLabels(page, 'kind', ['Preset']);
    const sel = await page.evaluate(() => { const k = document.querySelector('#panel-right .prop-section[data-sec="kind"]'), s = k?.querySelector('select.prop-select');
      return s ? { opts: [...s.options].map((o) => o.textContent.trim()).filter((t) => t && !/^Choose/.test(t)), chips: k.querySelectorAll('[data-cpn-preset]:not(option)').length } : null; });
    expect(sel, 'kind 띠 Preset select · 칩 단추 0').toEqual({ opts: PRESETS, chips: 0 });
  });
  test('G40-3 content — 칸 다섯 = 항목 머리(영어 이름 + check + 쉐브론)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    const heads = await page.evaluate(() => [...document.querySelectorAll('#panel-right [data-cpn-open]')].filter((e) => e.getClientRects().length).map((b) => {
      const row = b.closest('.prop-row, .prop-cell-card, [data-cpn-slot]') || b.parentElement;
      return { name: row.querySelector('.prop-label')?.textContent.trim() ?? '', check: !!row.querySelector('[data-cpn-on]'), exp: b.getAttribute('aria-expanded') };
    }));
    expect(heads.map((h) => h.name), '항목 이름').toEqual(SLOTS);
    expect(heads.every((h) => h.check && (h.exp === 'true' || h.exp === 'false')), '머리 = check + 쉐브론(aria-expanded)').toBe(true);
  });
  test('G40-4 열린 칸 — Text · Text size · Text weight · Text color · 닫기 = 쉐브론(글 단추 0)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    await page.locator('#panel-right [data-cpn-open]').first().click(); await G.raf(page);
    await G.expectIds(page, ['#cpn-slot-text', '#cpn-slot-weight', '#cpn-slotcol-hex']);
    await G.expectRowLabel(page, '#cpn-slot-text', 'Text');
    await G.expectRowLabel(page, '#cpn-slot-weight', 'Text weight');
    await G.expectRowLabel(page, '#cpn-slotcol-hex', 'Text color');
    await G.expectLabels(page, 'content', ['Text size']);
    expect(await page.locator('#cpn-slot-close').count(), '«칸 닫기 — 목록으로» 글 단추 0(열린 칸 머리 쉐브론 하나)').toBe(0);
    await expect(page.locator('#panel-right [data-cpn-open][aria-expanded="true"]'), '열린 칸 쉐브론 하나').toHaveCount(1);
  });
  test('G40-5 Coupon — Stub color · 한글 0(P13)', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    await G.expectRowLabel(page, '#cpn-stub-hex', 'Stub color');
    await G.expectNoHangul(page);
  });  test('G40-6 kind 줄 끝 ↻(40:2 · GOLDEN-W-v28 #10) — REDRAW 끝 슬롯 title «Reapply» · aria «Reapply preset»', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    const sel = '#panel-right .prop-section[data-sec="kind"] [data-part="end-slot"]';
    await G.expectEndSlot(page, sel, 'Reapply');   // 지디 261212
    expect.soft(await page.evaluate((s) => document.querySelector(s)?.getAttribute('aria-label'), sel), '40:2 ↻ aria = Reapply preset').toBe('Reapply preset');
  });
  test('G40-7 칸 다섯 고정(40:3 · GOLDEN-W-v28 #12) — ＋·−·▲▼ 안 그림(늘 안 되는 단추 0) · 양성 = 칸 다섯 보이기 check 다섯', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    const s = await page.evaluate(() => { const c = document.querySelector('#panel-right .prop-section[data-sec="content"]'); if (!c) return null;
      const vis = [...c.querySelectorAll('button, [role="button"]')].filter((e) => e.getClientRects().length);
      const nm = (e) => `${e.getAttribute('title') || ''} ${e.getAttribute('aria-label') || ''}`;
      return { on: [...c.querySelectorAll('[data-cpn-on]')].filter((e) => e.getClientRects().length).length,
        add: vis.filter((e) => /\bAdd\b/.test(nm(e))).length, rm: vis.filter((e) => /\b(Remove|Delete)\b/.test(nm(e))).length,
        move: vis.filter((e) => /\bMove\b|[▲▼↑↓]/.test(nm(e) + e.textContent)).length }; });
    expect(s, '[전제] content 절 있음').not.toBeNull();
    expect(s, '칸 다섯 보이기 check 5(양성) · ＋ 0 · − 0 · ▲▼ 0').toEqual({ on: 5, add: 0, rm: 0, move: 0 });
  });
});
