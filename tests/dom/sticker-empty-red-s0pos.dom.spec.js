/* sticker-empty-red-s0pos.dom.spec.js — 스티커 켬 패널 «빈 줄» 빨 시험(srv-탑 261230 · 지디 판 · 시험 손 s0pos · 판정 f3 · 고친 이 f7 · 그 가지·diff·번들 안 봄 · 앱 js/css 안 읽음)
 *  기대 = grade-in/sticker-empty-expect-s0pos.md(덧 앞 b7521035 · 덧 5a616a7f) · A = 6c9c3d966 · 값 = 아이맥 실측
 *  빈 줄 = 보이는(getClientRects) 가장 안 .prop-std [data-rid] 줄 · 안 칸(input·select·textarea·button · .ui-fold 빼고) ≥1 · 안 칸 다 rects 0
 *    → 새 정의(덧 5a616a7f) = 빈 줄 0 이어야 초(줄째 rects 0) · 옛 정의(b7521035 «높이 0») 셈은 annotation «old» 로만 적음(f3 표 두 줄 · 지디 조건 ②)
 *  E3 62 금속 gold(처음)·silver = 빈 줄 0 · custom = coin-face·coin-side 줄·칸 보임(대조)
 *  E2 65 꼴 straight(처음)·elbow·curve·hand = 빈 줄 0 · curve = bend 보임 · hand = reroll 보임(대조)
 *  E1 63 = 지킴(A 에서 빈 줄 못 냄 · 튼튼함 · 두 판 초) · N1 이웃 39·40·70 켬 줄(rid|글) = 바탕 · N2 끔 패널 글 여섯 = 바탕(fixtures/sticker-empty-base-6c9c3d966.json)
 *  상태 바꿈 = 패널 단추 진짜 클릭 · 고정 기다림 0(줄 모습이 두 번 잇달아 같을 때까지 expect.poll) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock, tab } = require('./_u403-S3.js');
const BASE = require('./fixtures/sticker-empty-base-6c9c3d966.json');
const ID = /^[a-z]+_[a-z0-9]+(_[a-z0-9]+)?$/;

const snap = () => [...document.querySelectorAll('#panel-right .panel-body [data-rid]')].map((r) => r.dataset.rid + ':' + r.getClientRects().length + ':' + Math.round(r.getBoundingClientRect().height)).join(',') + '|' + document.querySelectorAll('#panel-right .panel-body .ui-fold[aria-expanded="false"]').length;
async function settle(page) { let prev = null; await expect.poll(async () => { const s = await page.evaluate(snap); const ok = s === prev; prev = s; return ok; }, { timeout: 8000, intervals: [100, 150, 200, 300, 400] }).toBe(true); }
async function unfold(page) {
  await page.evaluate(() => { for (let i = 0; i < 6; i++) { const f = [...document.querySelectorAll('#panel-right .panel-body .ui-fold')].filter((b) => b.getClientRects().length && b.getAttribute('aria-expanded') === 'false'); if (!f.length) break; f.forEach((b) => ['mousedown', 'mouseup', 'click'].forEach((t) => b.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window })))); } });
  await settle(page);
}
async function go(page, t) { expect(await tab(page, t), `[전제] ${t} 탭 누름`).toBeTruthy(); await settle(page); await unfold(page); }
async function open(page, n) { await page.setViewportSize({ width: 1500, height: 1100 }); const errs = await boot(page); await openBlock(page, n); return errs; }
const empties = () => [...document.querySelectorAll('#panel-right .panel-body .prop-std [data-rid]')].filter((r) => !r.querySelector('[data-rid]') && r.getClientRects().length)
  .map((r) => { const c = [...r.querySelectorAll('input, select, textarea, button')].filter((e) => !e.classList.contains('ui-fold')); return { r, c }; })
  .filter(({ c }) => c.length && !c.some((e) => e.getClientRects().length))
  .map(({ r }) => ({ rid: r.dataset.rid, h: Math.round(r.getBoundingClientRect().height * 10) / 10, mt: getComputedStyle(r).marginTop }));
const rowShow = (page, rid) => page.evaluate((x) => { const r = document.querySelector(`#panel-right .panel-body [data-rid="${x}"]`); if (!r) return { none: true };
  const c = [...r.querySelectorAll('input, select, textarea, button')]; return { rects: r.getClientRects().length, h: Math.round(r.getBoundingClientRect().height), cv: c.filter((e) => e.getClientRects().length).length, nc: c.length }; }, rid);
/* 두 탭 빈 줄 · 새 정의 단언 + 옛 정의 셈 annotation */
async function noEmpty(page, n, st) {
  const out = {};
  for (const t of ['component', 'design']) { await go(page, t); out[t] = await page.evaluate(empties); }
  await go(page, 'component');
  const old = [...out.component, ...out.design].filter((e) => e.h > 0).length;
  test.info().annotations.push({ type: `${n} ${st}`, description: `new ${out.component.length + out.design.length} · old ${old} · ${JSON.stringify(out)}` });
  expect(out, `${n} ${st} 빈 줄 0(줄 rects 있고 안 칸 다 숨음 · 두 탭)`).toEqual({ component: [], design: [] });
}
async function click(page, sel) { const b = page.locator(`#panel-right .panel-body ${sel}`).first(); await expect(b, `[전제] ${sel} 보임`).toBeVisible(); await b.click(); await settle(page); }

test('STK E3 62 코인 금속 gold·silver = 빈 줄 0 · custom = 앞면·옆면 보임', async ({ page }) => {
  test.setTimeout(120000); const errs = await open(page, '62');
  await noEmpty(page, '62', 'gold(처음)');
  await click(page, '[data-coin-metal="silver"]'); await noEmpty(page, '62', 'silver');
  await click(page, '[data-coin-metal="custom"]');
  for (const rid of ['stk-coin-face', 'stk-coin-side']) { const s = await rowShow(page, rid); expect(s.rects > 0 && s.h > 0 && s.cv > 0, `62 custom ${rid} 줄·칸 보임(대조 · 잰 ${JSON.stringify(s)})`).toBe(true); }
  await noEmpty(page, '62', 'custom');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('STK E2 65 화살표 꼴 넷 = 빈 줄 0 · curve = Bend · hand = Reroll 보임', async ({ page }) => {
  test.setTimeout(150000); const errs = await open(page, '65');
  await noEmpty(page, '65', 'straight(처음)');
  for (const [k, show] of [['elbow', null], ['curve', 'stk-arrow-bend'], ['hand', 'stk-arrow-reroll'], ['straight', null]]) {
    await click(page, `[data-arrow-kind="${k}"]`);
    if (show) { const s = await rowShow(page, show); expect(s.rects > 0 && s.h > 0 && s.cv > 0, `65 ${k} ${show} 줄·칸 보임(대조 · 잰 ${JSON.stringify(s)})`).toBe(true); }
    await noEmpty(page, '65', k);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('STK E1 63 형광펜 — 빈 줄 0(지킴 · A 에서 못 냄 · 튼튼함)', async ({ page }) => {
  test.setTimeout(150000); const errs = await open(page, '63');
  await noEmpty(page, '63', '처음');
  for (const c of ['[data-style="wavy"]', '[data-doodle="circle"]', '[data-style="marker"]', '[data-doodle="scratch"]']) { await click(page, c); await noEmpty(page, '63', c); }
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 70 = 섹션 · Component 탭 없음(A 재기 1 · tab() = false) → Design 만 */
const TABS = (n) => (n === '70' ? ['design'] : ['design', 'component']);
const onRows = () => [...document.querySelectorAll('#panel-right .panel-body .prop-std [data-rid]')].filter((r) => !r.querySelector('[data-rid]') && r.getClientRects().length).map((r) => r.dataset.rid + '|' + (r.innerText || '').replace(/\s+/g, ' ').trim());
for (const n of ['39', '40', '70']) test(`STK N1 ${n} 이웃 켬 패널 줄 수·글 = 바탕(지킴)`, async ({ page }) => {
  test.setTimeout(120000); const errs = await open(page, n);
  for (const t of TABS(n)) { await go(page, t); expect(await page.evaluate(onRows), `${n} ${t} 켬 줄(rid|글) = 바탕`).toEqual(BASE.on[n][t]); }
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const n of ['62', '63', '65', '39', '40', '70']) test(`STK N2 ${n} 끔 패널 글 = 바탕(지킴)`, async ({ page }) => {
  test.setTimeout(120000); const errs = await open(page, n);
  for (const t of TABS(n)) await go(page, t);
  await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }); const t = window.__u3T; if (t && t.classList.contains('section-block')) { window.deselectAll?.(); window.selectSection(t); } else if (t) window.openPanelForBlock(t); });
  await settle(page);
  const lines = await page.evaluate(() => { const b = document.querySelector('#panel-right .panel-body') || document.querySelector('#panel-right'); return (b.innerText || '').split('\n').map((s) => s.trim()).filter(Boolean); });
  expect(lines.filter((s) => !ID.test(s)), `${n} 끔 패널 보이는 글 = 바탕(블럭 id 줄 뺌)`).toEqual(BASE.off[n]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
