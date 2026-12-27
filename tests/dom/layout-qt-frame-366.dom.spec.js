/* layout-qt-frame-366.dom.spec.js — 366 L(layout_v1.12 ㉠ · v1.21 ② · v1.23) 인용구 12 · 프레임 28 (탑 판정 ㉠㉡ · 지디 Q3·Q4 안)
 *   Q1 인용구 = Layout 묶음 맨 위 «Alignment» 라벨 + 정렬 줄(가로 qt-align-group | 세로 qt-valign-group) · 패딩 = qt-padx/pady 그대로(씀) + Individual padding 엔드슬롯 흐림(disabled)
 *      · W·H 칸 없음(지디 확정 · 표준과 다름) · Gap·꼴 남김(Q4)
 *   F1 프레임 = Layout 묶음 맨 위 «Alignment» 라벨 + 정렬 6 한 줄(ss-align-* id 그대로) · 그 다음 Dimensions · 패딩 = Individual 엔드슬롯 흐림(누르면 칸 숨김 = 동작 사라짐 막음)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/layout-qt-frame-366.dom.spec.js
 */
const { test, expect } = require('@playwright/test');   const { installDimField } = require('./_dim-field.js'); test.beforeEach(async ({ page }) => { await installDimField(page); });   // S1 ④ 흐림 읽기 한 벌(지디 조건 ③ · 줄 번호 안 밀게 한 줄)
const { bootApp } = require('./_root-harness.js');
const { toChild } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545·15546 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, make, show, sel) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ([make, show, sel]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); window.selectSection(s); await eval(make); const b = [...document.querySelectorAll(`#canvas ${sel}`)].pop(); window.deselectAll(); window.selectBlock?.(b.id); window[show](b); }, [make, show, sel]);
  await raf(page);
  return errs;
}
const groupTop = (page) => page.evaluate(() => { const g = document.querySelector('#panel-right .prop-sec-group'); if (!g) return null;
  const firstPart = g.querySelector(':scope > .prop-sec-part'); const body = firstPart?.querySelector(':scope > .prop-sec-body');
  const firstEl = body && [...body.children].find((e) => e.getClientRects().length);
  /* 표준(카탈로그 sections/section-layout@main.json) 이 그렇게 정함 — 절 Layout · 행 rid dimensions 라벨 @lbl-dimensions · 깃발 켬 판 첫 자식 = .prop-std 감싸개 → 이름 = 첫 보이는 줄의 라벨 칸(.labtxt) · 끔 판 옛 첫 자식 글 그대로 */
  const nameEl = firstEl?.matches('.prop-std') ? [...firstEl.querySelectorAll(':scope > .lrow')].find((e) => e.getClientRects().length)?.querySelector('.labtxt') : firstEl;
  return { part: firstPart?.dataset.sec ?? null, first: nameEl?.textContent.trim().slice(0, 20) ?? null, firstCls: firstEl?.className ?? null, firstAlign: !!firstEl?.querySelector('.prop-align-btn') }; });
const indivBtn = (page, xId) => page.evaluate((xId) => { const row = document.getElementById(xId)?.closest('.prop-row'); const b = row?.querySelector(':scope > button.prop-chain-btn[data-part="end-slot"]');
  return b ? { label: b.getAttribute('aria-label'), dis: b.disabled, title: !!b.title } : null; }, xId);

test('Q1 인용구 = 맨 위 Alignment + 정렬 줄 · 패딩 씀 + Individual 흐림 · W·H 없음', async ({ page }) => {
  const errs = await scene(page, 'window.addQuoteBlock()', 'showQuoteProperties', '.quote-block');
  const t = await groupTop(page);
  console.log('[Q1 실측]', JSON.stringify(t));
  expect([t && t.part, t && t.first], '★Layout 묶음 맨 위 = Dimensions(현빈 13417 · 지디 · a0c34359f · 다른 글 블럭과 같이 W·H Hug)').toEqual(['size', 'Dimensions']);   // ★기대 바뀜(V · C8 A comp3 a0c34359f): 옛 = padding «Padding»(C7 13262)   // ★기대 바뀜(C7 ② 13262·13108 · comp3 084f3e101): 인용구 Layout = Gap 만 · 세로 정렬 = Component Marks · 옛 = layout «Alignment»
  expect(await page.evaluate(() => [!!document.getElementById('qt-align-group'), !!document.getElementById('qt-valign-group')]), '정렬 줄 id 그대로').toEqual([true, true]);
  expect(await page.evaluate(() => [window.__dimState(document.getElementById('qt-padx-number')), window.__dimState(document.getElementById('qt-pady-number'))]), '[지킴] 패딩 칸 씀').toEqual([false, false]);   /* ★기대 바뀜(S1 · DISABLED-TEXT-INPUT-TO-ARIA-01): 흐림 = _dim-field.js __dimState(글·숫자 칸 = readonly + aria-disabled 셋 다 · 그 밖 = disabled · 반쪽 = mixed) */
  expect(await indivBtn(page, 'qt-padx-number'), '★Individual padding 엔드슬롯 흐림 · title 한 줄').toEqual({ label: 'Individual padding', dis: true, title: true });
  expect(await page.evaluate(() => ['qt-width-number', 'qt-height-number'].map((id) => { const e = document.getElementById(id); return e ? { dis: window.__dimState(e), shown: e.getClientRects().length > 0 } : null; })), '★W·H 칸 = 있음 · 막힘(Hug · 자연 폭 = 저장 키 없음)').toEqual([{ dis: true, shown: true }, { dis: true, shown: true }]);   // ★기대 바뀜(V · 현빈 13417 · 지디 · a0c34359f): 옛 «W·H 칸 없음(지디 확정 · 표준과 다름)» 을 같은 손이 뒤집음   /* ★기대 바뀜(S1 · DISABLED-TEXT-INPUT-TO-ARIA-01): 흐림 = _dim-field.js __dimState(글·숫자 칸 = readonly + aria-disabled 셋 다 · 그 밖 = disabled · 반쪽 = mixed) */
  expect(await page.evaluate(() => [!!document.getElementById('qt-gap-number'), !!document.getElementById('qt-layout-group')]), '[Q4] Gap·꼴 남김').toEqual([true, true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F1 프레임 = 맨 위 Alignment + 정렬 6 한 줄 · 그 다음 Dimensions · Individual 흐림', async ({ page }) => {
  const errs = await scene(page, 'window.addFrameBlock()', 'showFrameProperties', '.frame-block:not([data-text-frame])');
  const t = await groupTop(page);
  console.log('[F1 실측]', JSON.stringify(t));
  /* ★기대 바뀜(0.9.14.1 · 현빈 15546 «섹션 빼고 Layout 절 보이는 정렬 단추 0» · 지디 판) — 옛: 맨 위 보이는 줄 = 정렬 6(ss-align-*) → 지금: ss-align-* = 숨은 릴레이(id 그대로 · 한 무리) · 정렬 = Position «안의 블럭 정렬» 줄 */
  /* ★기대 바뀜(0.9.14.1 G1 고침 cf09badea · s0pos · 지디·탑 판) — 프레임 Layout 조각 안 냄 · 숨은 정렬 단추 = Padding 조각 끝 — 묶음 첫 조각 = size(Layout 조각 없음) */
  expect([t && t.part, t && t.firstAlign], '★Layout 묶음 맨 위 = size 몸(Layout 조각 없음 · G1) · 보이는 정렬 줄 아님').toEqual(['size', false]);   // ★기대 바뀜(V · 현빈 13077·13320 layout_v1.29·v1.30 · 1b06973e5): 정렬 6 = 공용 layoutAlignHTML six · «Alignment» 라벨 걷음
  expect(await page.evaluate(() => { const g = document.querySelector('#panel-right .prop-sec-group');
    return { layoutPart: g ? g.querySelectorAll(':scope > .prop-sec-part[data-sec="layout"]').length : -1, label: !![...(g?.querySelectorAll('.prop-field-label') || [])].find((l) => l.textContent.trim() === 'Alignment'), vis: g ? [...g.querySelectorAll('.prop-align-btn')].filter((x) => x.getClientRects().length).length : -1 }; }), '★Layout 조각 0(G1 · 빈 머리 절 안 냄) · «Alignment» 라벨 0 · 묶음 보이는 정렬 단추 0').toEqual({ layoutPart: 0, label: false, vis: 0 });
  const row = await page.evaluate(() => { const ids = ['ss-align-left', 'ss-align-hcenter', 'ss-align-right', 'ss-align-top', 'ss-align-vcenter', 'ss-align-bottom'].map((id) => document.getElementById(id));
    return { all: ids.every(Boolean), hidden: ids.every((b) => b && !b.getClientRects().length), sameGroup: new Set(ids.map((b) => b?.parentElement)).size === 1, part: ids[0]?.closest('.prop-sec-part')?.dataset.sec ?? null }; });
  expect(row, '★정렬 6 = id 그대로 · 한 무리 · 숨은 릴레이(15546) · 자리 = Padding 조각 끝(G1)').toEqual({ all: true, hidden: true, sameGroup: true, part: 'padding' });
  await toChild(page);
  expect(await page.locator('#panel-right [data-float-align-row="child"] .prop-align-btn:visible').count(), '★정렬 6 새 자리 = Position «안의 블럭 정렬» 줄').toBe(6);
  const order = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-sec-group > .prop-sec-part')].map((p) => p.dataset.sec));
  expect(order.slice(0, 2), '★순서 = Dimensions(size) → Padding(G1 · Layout 조각 없음)').toEqual(['size', 'padding']);
  expect(await indivBtn(page, 'ss-padx-num'), '★Individual padding 엔드슬롯 흐림 · title 한 줄').toEqual({ label: 'Individual padding', dis: true, title: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
