/* prop-title-row-vcenter.dom.spec.js — 0912 t2-03(Effects 「효과 추가」) · t2-04(Stroke 토글)
 * 절이 «접혀» 머리줄만 남을 때 손잡이가 «위 구분선 ~ 아래 구분선(다음 절 border-top)» 사이 세로 가운데인가.
 * 고치기 전: 머리줄 margin-bottom 6 + .prop-section padding-bottom 4 = 아래만 10px ⇒ 손잡이 −5px(위로 치우침).
 * 양성대조: css/editor-props.css 의 `.prop-section-title-row { … margin-bottom: -4px }` 를 6px 로 되돌리고
 *           `.prop-section > .prop-section-title-row + *` 줄을 지우면 V1 이 −5 로 빨강.
 * V2: 펼친 Stroke 의 머리줄 ↔ 내용 간격이 고치기 전과 같은 6px (펼침 리듬 불변).
 */
const { test, expect } = require('@playwright/test');
/* ★기대 바뀜(시안 v10 · 현빈 GO 261120): 텍스트 Effects ＋ = 단추(#txt-fx-add-btn) → 종류 메뉴(#txt-fx-menu [data-fx]) — 옛 고르개 #txt-fx-add 없음 */
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { clickAt } = require('./_click-at.js');

const TOL = 0.5;
const SEC = '[id="secT"]';
const SEC_HTML = '<div class="section-block" id="secT" style="position:relative;height:460px;background:#f4f4f6"><div class="section-inner"></div></div>';

async function setupText(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((html) => { document.getElementById('canvas').innerHTML = html; window.rebindAll?.(); window.applyZoom?.(100); }, SEC_HTML);
  const r = await waitStableRect(page, SEC);
  await clickAt(page, r.left + r.width * 0.9, r.top + r.height * 0.9, { sel: SEC }, { label: '섹션 고르기' });
  await page.evaluate(() => window.toggleFpDropdown?.('fp-text-dropdown'));
  await page.locator('#fp-text-dropdown .fp-menu-item', { hasText: 'Body' }).first().click();
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#secT .text-block').length)).toBe(1);
  await expect(page.locator('#txt-stroke-section')).toBeVisible();
  return errs;
}

/* 손잡이 중심 − (위 구분선 아래끝 ~ 절 아래끝) 중점. 절 아래끝 = 다음 절 border-top 위끝. */
const readCenter = (page, secId) => page.evaluate((id) => {
  const s = document.getElementById(id);
  const row = s?.querySelector(':scope > .prop-section-title-row');
  const ctl = row && [...row.children].find((c) => !c.classList.contains('prop-section-title') && c.getClientRects().length);   // 366 A 기대 바뀜 — 숨긴 옛 ＋(display none) 말고 «보이는» 손잡이(접기 토글)
  if (!ctl) return null;
  const sb = s.getBoundingClientRect(), cb = ctl.getBoundingClientRect();
  const top = sb.top + parseFloat(getComputedStyle(s).borderTopWidth);
  return Math.round(((cb.top + cb.height / 2) - (top + sb.bottom) / 2) * 100) / 100;
}, secId);
/* ★기대 바뀜(13143 판정 · ab8c20700 · 탑 261208): «잼 = 머리 rect · pb8 은 머리 아래 여백» — 접힌 절 상자는 pb8 만큼 아래로 길어 상자 가운데가 4px 밀린다
   → V1 손잡이 가운데 = 머리 줄(.prop-section-title-row) rect 기준 · 옛 readCenter(절 상자 기준)는 다른 단언(:81·:83)에 그대로 */
const readHeadCenter = (page, secId) => page.evaluate((id) => {
  const s = document.getElementById(id);
  const row = s?.querySelector(':scope > .prop-section-title-row');
  const ctl = row && [...row.children].find((c) => !c.classList.contains('prop-section-title') && c.getClientRects().length);
  if (!ctl) return null;
  const rb = row.getBoundingClientRect(), cb = ctl.getBoundingClientRect();
  return Math.round(((cb.top + cb.height / 2) - (rb.top + rb.bottom) / 2) * 100) / 100;
}, secId);

test('V1 접힌 Stroke(꺼짐)·Effects(빈) — 손잡이가 위아래 구분선 사이 세로 가운데(≤0.5px)', async ({ page }) => {
  const errs = await setupText(page);
  expect(await page.locator('#txt-stroke-on').isChecked(), '전제: Stroke 꺼짐(접힘)').toBe(false);
  expect(await page.locator('#txt-fx-list').count(), '전제: Effects 에 걸린 효과 없음(접힘)').toBe(0);
  expect(await page.locator('#txt-fx-add-btn').count(), '★기대 바뀜(C7 넓은 판 · 13108 E1 effects_v1.5 — Effects 머리 [+] 걷음 → 펼친 몸 맨 위 효과 드롭다운 #<P>-fx-add · 탑 261208) — 머리 ＋ 0(손잡이 = 접기 단추)').toBe(0);
  expect(await page.locator('#txt-fx-add').count(), '전제: 「효과 추가」 = 몸 드롭다운 하나').toBe(1);
  /* ★기대 바뀜(13108 E1): 빈 Effects 도 몸 = 효과 드롭다운 → 처음 펼침 · 이 줄의 전제 «접힌 Effects» 는 머리 접기 단추를 진짜로 눌러 만든다 */
  const fxFold = page.locator('#txt-fx-section > .prop-sec-head [data-fold-for], #txt-fx-section > .prop-section-title-row [data-fold-for]').first();
  if ((await fxFold.count()) && (await fxFold.getAttribute('aria-expanded')) === 'true') await fxFold.click();
  const d = { stroke: await readHeadCenter(page, 'txt-stroke-section'), fx: await readHeadCenter(page, 'txt-fx-section') };
  console.log('[V1] 손잡이 − 구분선 중점(px) ' + JSON.stringify(d));
  expect(d.stroke, 'Stroke 토글').not.toBe(null);
  expect(d.fx, 'Effects 드롭다운').not.toBe(null);
  expect(Math.abs(d.stroke), `Stroke 토글 ${d.stroke}px`).toBeLessThanOrEqual(TOL);
  expect(Math.abs(d.fx), `Effects 드롭다운 ${d.fx}px`).toBeLessThanOrEqual(TOL);
  expect(errs).toEqual([]);
});

/* ★U2(right-panel-unify) 의도 갱신 — 틀(_panel-frame.js)에서 머리↔몸 간격 = 제목 아래 padding «하나»(--ui-sec-head-py · U0 결정).
   옛 6px(title-row 음수 margin + 다음 형제 margin-top)은 틀이 껐다 ⇒ «제목 글자 상자 아래 ↔ 내용 위» = 그 토큰이어야 한다.
   양성대조: editor-props.css 의 `.prop-section[data-sec] > .prop-sec-head + .prop-sec-body { margin-top: 0 }` 를 지우면 간격이 토큰보다 커져 빨강. */
test('V2 펼친 Stroke — 제목 글자 상자 아래 ↔ 내용 위 = --ui-sec-head-py (틀의 펼침 리듬)', async ({ page }) => {
  const errs = await setupText(page);
  /* ★차림 바뀜(S · 현빈 13540 ⑨ cea896474 «Stroke 토글 = 접기만 · 절 늘 펼침»): 이미 펼친 절을 머리 토글로 누르면 «접힘» → 접혀 있을 때만 누름(옛 = 켜기 토글 한 번) */
  if (!(await page.locator('#txt-stroke-controls').isVisible())) await page.locator('#txt-stroke-section > .prop-sec-head :is([data-fold-for], label.prop-sec-add):visible').click();
  await expect(page.locator('#txt-stroke-controls')).toBeVisible();
  const m = await page.evaluate(() => {
    const t = document.querySelector('#txt-stroke-section > .prop-section-title-row > .prop-section-title');
    const tr = t.getBoundingClientRect(), cs = getComputedStyle(t);
    const c = document.getElementById('txt-stroke-controls').getBoundingClientRect();
    const tok = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-sec-head-py'));
    return { gap: Math.round((c.top - (tr.bottom - parseFloat(cs.paddingBottom) - parseFloat(cs.borderBottomWidth))) * 100) / 100, tok };
  });
  console.log('[V2] 펼침 간격 ' + JSON.stringify(m));
  expect(m.tok, '★전제 — 토큰이 읽힌다').toBeGreaterThan(0);
  expect(m.gap).toBeCloseTo(m.tok, 1);
  expect(errs).toEqual([]);
});
/* PV1 양성대조(366 A 자 고침 — readCenter «보이는 첫 손잡이»): Stroke 머리 보이는 손잡이를 3px 내리면 자가 0.5px 넘게 잡는다 */
test('PV1 양성대조 — Stroke 머리 손잡이 3px 내리면 자가 잡음', async ({ page }) => {
  await setupText(page);
  const d0 = await readCenter(page, 'txt-stroke-section');
  await page.evaluate(() => { const row = document.querySelector('#txt-stroke-section > .prop-section-title-row'); const c = [...row.children].find((x) => !x.classList.contains('prop-section-title') && x.getClientRects().length); c.style.position = 'relative'; c.style.top = '3px'; });
  const d1 = await readCenter(page, 'txt-stroke-section');
  console.log('[PV1]', d0, '→', d1);
  expect(Math.abs(d1 - d0), '★PV1 손잡이 3px 옮겼는데 자가 못 잡음').toBeGreaterThan(TOL);
});
