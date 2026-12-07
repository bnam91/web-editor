/* sec-layout-12781.dom.spec.js — 현빈 12781(결정노트 3 · 섹션 Layout (B) 표준 꼴) + 12783 (가) · 시안 layout_v1.23·70 · 탑 판정
 *   새 키 0 · 섹션이 못 받는 칸 = 흐림(disabled + 까닭 title · v1.4 꼴) · id·배선·저장 무변
 *   E1 Alignment = 한 줄 6(#sec-align-group) · 가로 3 = 옛 단추(sec-align-left/center/right) 그대로 · 세로 3 = 흐림(못 누름 · 까닭 title · 12783)
 *   E2 Padding = 두 칸 [↔ sec-padx] [↕ 흐림] + 엔드슬롯 «Individual padding» · 켬 = 네 칸 [↔(좌우 한 값 · 왼 자리)·위]/[오른·아래] · 오른·위 흐림 · 아래 = #sec-padb-number(옮김) · 따로 Bottom 줄 0
 *   E3 [지킴] 옮긴 아래 칸 = 옛 배선(섹션 padding-bottom) · 좌우 칸 = 옛 배선(inner padding)
 *   E4 Dimensions 끝 = 빈칸(사슬·📌 없음) · 📌(sec-pin-btn) = Component 탭 섹션 전용 절(id 그대로)
 *   E5 Layout 머리 엔드슬롯 둘 = 슬라이드 모드 · 접기(그 차례)
 *   E6 [지킴] Clip content 그대로 · 패딩 제외 0
 *   E7 12777 R7 섹션 Templates·Export 처음 = 펼침(template_v1.8 · export_v1.8 · STD_FOLD 몫) · 머리 단추 = 접기
 *   E8 12777 R4(탑 (가)) Layout 칸 라벨→칸 = --ui-space-1 · 글 블럭 줄 38→40 · Stroke·Appearance 손 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/sec-layout-12781.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); s.id = 'sE1'; window.deselectAll?.(); window.selectSection(s); window.showSectionProperties(s);
  });
  await raf(page);
  return errs;
}
const COMP = ['kind', 'content', 'special'];

test('E1 Alignment 한 줄 6 — 가로 3 옛 단추 · 세로 3 흐림(까닭)', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => { const g = document.getElementById('sec-align-group'); if (!g) return null;
    return [...g.querySelectorAll('button')].map((b) => ({ id: b.id || null, dis: b.disabled, why: !!(b.disabled && b.title), sec: g.closest('.prop-section[data-sec]')?.dataset.sec })); });
  expect(r, '★Alignment 한 줄 묶음(#sec-align-group) 없음').not.toBeNull();
  expect(r.map((b) => b.id), '★가로 3 = 옛 id · 세로 3 = 새 키 없음(id 0)').toEqual(['sec-align-left', 'sec-align-center', 'sec-align-right', null, null, null]);
  expect(r.map((b) => b.dis), '★세로 3 = 흐림(못 누름)').toEqual([false, false, false, true, true, true]);
  expect(r.slice(3).every((b) => b.why), '★세로 3 = 까닭 title').toBe(true);
  expect(r[0].sec, '[전제] Layout 절').toBe('layout');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E2 Padding 두 칸 + Individual — 켬 = 네 칸 · 아래 = sec-padb · 따로 Bottom 줄 0', async ({ page }) => {
  const errs = await scene(page);
  const cells = () => page.evaluate(() => { const slot = document.getElementById('sec-padx-number')?.closest('.ui-lay-slot'); if (!slot) return null;
    return { kind: slot.dataset.slot, shown: [...slot.querySelectorAll('input[type="number"]')].filter((n) => n.getClientRects().length).map((n) => ({ id: n.id || null, dis: n.disabled, why: n.disabled ? n.title : '' })),
      btn: slot.querySelector('[data-indiv-btn]')?.getAttribute('aria-label') ?? null, padbIn: slot.contains(document.getElementById('sec-padb-number')),
      padbRows: document.querySelectorAll('#panel-right #sec-padb-number').length }; });
  const a = await cells();
  expect(a && a.kind, '★Padding = 표준 패딩 묶음(pad-indiv)').toBe('pad-indiv');
  expect(a.shown, '★접힘 = [↔ sec-padx] [↕ 흐림 · 까닭]').toEqual([{ id: 'sec-padx-number', dis: false, why: '' }, { id: null, dis: true, why: '섹션은 위 패딩이 없어요 — 아래는 개별 패딩에서' }]);
  expect([a.btn, a.padbIn, a.padbRows], '★엔드슬롯 Individual padding · 아래 칸 = 그 묶음 안 하나(따로 Bottom 줄 0)').toEqual(['Individual padding', true, 1]);
  await page.click('#panel-right .ui-lay-slot[data-slot="pad-indiv"] [data-indiv-btn]'); await raf(page);
  const b = await cells();
  const LR = '섹션 좌우는 한 값 — ↔ 칸';
  expect(b.shown, '★켬 = 네 칸 [↔(좌우 한 값 · 왼 자리)·위]/[오른·아래] · 오른·위 흐림 · 아래 = sec-padb').toEqual([
    { id: 'sec-padx-number', dis: false, why: '' }, { id: null, dis: true, why: '섹션은 위 패딩이 없어요' }, { id: null, dis: true, why: LR }, { id: 'sec-padb-number', dis: false, why: '' }]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E3 [지킴] 옮긴 아래 칸 · 좌우 칸 = 옛 배선', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { const b = document.querySelector('#panel-right [data-indiv-btn]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); });
  await raf(page);
  for (const [id, v] of [['sec-padb-number', '40'], ['sec-padx-number', '24']]) { await page.fill(`#${id}`, v); await page.press(`#${id}`, 'Enter'); await raf(page); }
  const r = await page.evaluate(() => { const s = document.getElementById('sE1'), i = s.querySelector('.section-inner'); return { b: s.style.paddingBottom, x: i.style.paddingLeft }; });
  expect(r, '★아래 = 섹션 padding-bottom · 좌우 = inner padding-left(옛 배선)').toEqual({ b: '40px', x: '24px' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E4 Dimensions 끝 = 빈칸 · 📌 = Component 섹션 전용 절', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate((COMP) => { const row = document.getElementById('sec-height-value').closest('.ui-s2-main');
    const pin = document.getElementById('sec-pin-btn');
    return { endBtn: row.querySelectorAll(':scope > button').length, ratio: !!document.getElementById('sec-ratio'), pinSec: pin?.closest('.prop-section[data-sec]')?.dataset.sec ?? null, comp: COMP.includes(pin?.closest('.prop-section[data-sec]')?.dataset.sec) }; }, COMP);
  expect([r.endBtn, r.ratio], '★Dimensions 끝 = 빈칸(사슬·📌 단추 0)').toEqual([0, false]);
  expect(r.comp, `★📌 = Component 절(kind/content/special) — 지금 ${r.pinSec}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E5 Layout 머리 엔드슬롯 = 슬라이드 모드 · 접기', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => { const head = document.getElementById('sec-padx-number').closest('.prop-sec-group')?.querySelector(':scope > .prop-sec-head');
    return head ? [...head.querySelectorAll(':scope > button')].map((b) => (b.classList.contains('ui-lay-slide') ? 'slide' : b.hasAttribute('data-fold-for') ? 'fold' : b.className)) : null; });
  expect(r, '★Layout 묶음 머리 = [슬라이드 · 접기]').toEqual(['slide', 'fold']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E6 [지킴] Clip content 그대로 · 패딩 제외 0', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => ({ clip: document.getElementById('sec-clip-content')?.closest('.prop-section[data-sec]')?.dataset.sec ?? null, fb: document.querySelectorAll('#panel-right [id$="-fullbleed-toggle"]').length }));
  expect(r).toEqual({ clip: 'padding', fb: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E7 12777 R7 — 섹션 Templates·Export 처음 = 펼침(template_v1.8 · export_v1.8) · 머리 단추 = 접기', async ({ page }) => {
  const errs = await scene(page);
  const st = () => page.evaluate(() => ['sec-tpl', 'sec-export'].map((k) => ({ k, shown: !!document.getElementById(`${k}-form`)?.getClientRects().length, exp: document.getElementById(`${k}-toggle`)?.getAttribute('aria-expanded') ?? null })));
  expect(await st(), '★처음 = 두 폼 펼침').toEqual([{ k: 'sec-tpl', shown: true, exp: 'true' }, { k: 'sec-export', shown: true, exp: 'true' }]);
  await page.locator('#sec-export-toggle').click(); await raf(page);
  expect((await st())[1], '★머리 단추 = 접기').toEqual({ k: 'sec-export', shown: false, exp: 'false' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E8 12777 R4 — Layout 칸 라벨→칸 = --ui-space-1(layout_v1.13 ③ · v1.14 · 탑 (가)) · 글 블럭 줄 40 · Stroke·Appearance 손 0', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { const s = document.getElementById('sE1'); window.selectSection(s); window.addTextBlock('body');
    const tb = [...s.querySelectorAll('.text-block')].pop(); window.deselectAll?.(); window.selectBlock?.(tb.id); window.showTextProperties(tb); });
  await raf(page);
  const r = await page.evaluate(() => { const tok = (n) => { const d = document.createElement('div'); d.style.width = `var(${n})`; document.body.appendChild(d); const w = getComputedStyle(d).width; d.remove(); return w; };
    const lay = document.querySelector('#panel-right .ui-layout [data-field="layout-w"]')?.closest('.ui-s2-cell'), oth = document.querySelector('#panel-right .ui-appearance .ui-s2-cell, #panel-right .ui-stroke2 .ui-s2-cell');
    const row = lay?.closest('.ui-s2-main');
    return { lay: lay && getComputedStyle(lay).rowGap, s1: tok('--ui-space-1'), oth: oth ? getComputedStyle(oth).rowGap : null, s05: tok('--ui-space-0_5'), rowOk: (() => { if (!row) return null; const sp = lay.querySelector(':scope > span'), inp = lay.querySelector(':scope > .prop-icon-input'); const h = (e) => e.getBoundingClientRect().height; return Math.round(h(row)) === Math.round(h(sp) + parseFloat(getComputedStyle(lay).rowGap) + h(inp)); })() }; });   // 줄 높이 = 라벨 + 라벨→칸 + 칸(배율 상쇄 · 숫자 문턱 0 — dom-screen-px-census)
  expect(r.lay, '★Layout 칸 라벨→칸 = --ui-space-1').toBe(r.s1);
  expect(r.rowOk, '★글 블럭 Layout 줄 = 라벨 + --ui-space-1 + 칸(표준 줄 높이 · 옛 라벨→칸 0_5)').toBe(true);
  expect(r.oth === null || r.oth === r.s05, `[지킴] Stroke·Appearance 칸 = --ui-space-0_5 그대로(${r.oth})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
