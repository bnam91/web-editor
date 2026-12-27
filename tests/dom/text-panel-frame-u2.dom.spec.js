/* text-panel-frame-u2 — 텍스트 패널을 틀(_panel-frame.js)로 옮긴 뒤의 두 계약. (right-panel-unify U2 · 2026-11-13)
 *
 * B1 ★절 아래 여백 = 틀 토큰 하나 (시트 PROP-SECTION-EXPANDED-BOTTOM-GAP-14-VS-10-01)
 *    옛 판: 펼친 Effects 절만 아래 14px(카드 margin-bottom 10 + 절 padding 4) · 다른 절 10px(줄 margin 6 + 4).
 *    계약: 펼친 절의 «보이는 마지막 내용 아래 ↔ 절 아래끝» = --ui-sec-body-pb, 절마다 같다(맨 끝 절 = 틀의 패널 끝 여백 --ui-space-2).
 *    ⇒ 그 간격이 «내용의 꼬리 margin» 이 아니라 «틀 토큰» 에서 와야 한다.
 *    내장 양성대조(B1b): 같은 판정 함수로 Effects 카드 꼬리에 margin-bottom 을 심으면 그 절이 걸린다.
 *    바깥 양성대조: css/editor-props.css 패널 절 블록에서 «몸통 마지막 내용 margin-bottom 0» 줄을 지우면 B1 빨강.
 * R1 ★타입을 바꾸면 패널을 다시 그린다 — Tag 전용 칸(모서리=Appearance · 배경=Fill · 높이=Size)이 제 절에 서고, Body 로 돌아가면 걷힌다 · 포커스는 누른 단추로.
 *    양성대조: prop-text-wireup-type.js 의 `rerender?.()` 를 지우면 Tag 로 바꿔도 #label-radius-number 가 없어 빨강(A3 전엔 -slider).
 * 앱 통째(bootApp) · 헤드리스 · CDP·라이브 인스턴스 무접촉.
 */
const { test, expect } = require('@playwright/test');
const { pickTextKind } = require('./_text-kind.js');   // #364 ⓑ — 글 꼴 바꾸기 손(칩 누름 | select 고름 · f7 머지 뒤 칩 갈래 지움)
const { addFx } = require('./_fx-add.js');
/* ★기대 바뀜(시안 v10 · 현빈 GO 261120): 텍스트 Effects ＋ = 단추(#txt-fx-add-btn) → 종류 메뉴(#txt-fx-menu [data-fx]) — 옛 고르개 #txt-fx-add 없음 */
const { bootApp } = require('./_root-harness.js');
const { addKind } = require('./_block-roster-294.js');
/* ★기대 바뀜(366 C 차례 5 · 근거 = pos f41843736 comp 절 Design 숨김 · ad894f04b kind 띠 Design 숨김 · C5 e840b7d31 합침 · 탑 차례 5 ②) — comp 칸(kind 띠·content)은 Component 탭 · 탭 줄 없는 패널엔 아무 일 0 */
const rpTabIf = async (page, k) => { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && !(await t.isDisabled()) && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); } };

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); const sec = c.querySelector('.section-block'); window.__secEl = () => sec; window.clearHistory?.(); });
  return errs;
}
async function openText(page) {
  const r = await addKind(page, { cls: 'text-block', entry: 'addTextBlock' });
  expect(r.err, '[전제] 텍스트 블럭을 넣었다').toBeUndefined();
  await page.evaluate((id) => window.selectBlock(id), r.id);
  await expect(page.locator('#panel-right .prop-section[data-sec="typography"]'), '[전제] 틀로 그린 텍스트 패널').toBeAttached();
  return r.id;
}

/** 펼친 절마다 «보이는 마지막 내용 아래 ↔ 절 아래끝». 맨 끝 절·보이는 내용 없는 절은 뺀다. */
const readGaps = (page) => page.evaluate(() => {
  /* ★기대 바뀜(Q1 · 현빈 GO 261120) — Layout 묶음(.prop-sec-group · 몸 여럿)도 절 하나로 잰다 */
  const secs = [...document.querySelectorAll('#panel-right .panel-body > .prop-section[data-sec], #panel-right .panel-body > .prop-sec-group')];
  const out = [];
  secs.forEach((s, i) => {
    if (s.classList.contains('is-collapsed')) return;
    let maxB = -Infinity;
    for (const el of s.querySelectorAll('.prop-sec-body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden') maxB = Math.max(maxB, r.bottom);
    }
    if (maxB === -Infinity) return;
    out.push({ sec: s.dataset.sec || 'layout-group', last: i === secs.length - 1, gap: Math.round((s.getBoundingClientRect().bottom - maxB) * 100) / 100 });
  });
  const css = getComputedStyle(document.documentElement);
  return { gaps: out, tok: parseFloat(css.getPropertyValue('--ui-sec-body-pb')), tokLast: parseFloat(css.getPropertyValue('--ui-space-2')), std: !!document.querySelector('#panel-right .prop-std') };
});
/* 맨 끝 절은 틀이 패널 끝 여백(--ui-space-2)을 따로 준다 — 그 절도 «꼬리 margin 0 + 토큰» 이어야 한다 */
/* 8910 live(w4-8910-verdict · 블럭 04 · 13 절 다 · 끝 Templates 도) = 모든 절 끝 같음 · «끝 절 = --ui-space-2» 규칙은 표준에 없음 — 깃발 켬 판(.prop-std) 기대 = 모든 절 끝 --ui-sec-body-pb(16) · 끔 판 옛 끝 절 규칙 그대로 */
const judgeGaps = ({ gaps, tok, tokLast, std }) => gaps.filter((g) => Math.abs(g.gap - (g.last && !std ? tokLast : tok)) > 0.5).map((g) => `${g.sec}=${g.gap}`);

test('B1 ★펼친 절 아래 여백이 전부 --ui-sec-body-pb — Effects(카드 있음)도 다른 절과 같다', async ({ page }) => {
  const errs = await scene(page);
  await openText(page);
  await addFx(page, 'txt', 'reflect');   // ★기대 바뀜(C7 넓은 판 · 13108 E1 — Effects 머리 [+] 걷음 → 몸 드롭다운 · grad _fx-add addFx/openFxBody · 탑 261208) — 옛 = #txt-fx-add-btn → [data-fx=reflect]   // 카드가 있는 Effects — 옛 14px 자리
  await expect(page.locator('#txt-fx-list'), '[전제] Effects 에 카드가 섰다').toBeAttached();
  const m = await readGaps(page);
  console.log('[B1] ' + JSON.stringify(m));
  expect(m.tok > 0 && m.tokLast > 0, '[전제] 토큰이 읽힌다').toBe(true);
  expect(m.gaps.map((g) => g.sec), '[전제] Effects 와 다른 펼친 절을 같이 잰다').toEqual(expect.arrayContaining(['effects', 'typography', 'fill']));
  expect(judgeGaps(m), `토큰 ${m.tok}px 와 다른 절`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('B1b ★내장 양성대조 — Effects 카드 꼬리에 margin 을 심으면 판정이 그 절을 잡는다', async ({ page }) => {
  await scene(page);
  await openText(page);
  await addFx(page, 'txt', 'reflect');   // ★기대 바뀜(C7 넓은 판 · 13108 E1 — Effects 머리 [+] 걷음 → 몸 드롭다운 · grad _fx-add addFx/openFxBody · 탑 261208) — 옛 = #txt-fx-add-btn → [data-fx=reflect]
  await expect(page.locator('#txt-fx-list')).toBeAttached();
  /* 8910 live(w4-8910-verdict · section-effects@main · 블럭 04 · 절 Effects · 행 rid effects) — 깃발 켬 판 Effects 몸 마지막 보이는 것 = 효과 드롭다운 줄(.prop-std-rest) → 심는 자리 = 그 몸의 마지막 보이는 요소 · 끔 판 옛 #txt-fx-list 꼬리 그대로 */
  await page.evaluate(() => { const l = document.getElementById('txt-fx-list'), body = l.closest('.prop-sec-body'), std = body?.querySelector(':scope > .prop-std');
    const last = std ? [...body.children].filter((e) => e.getClientRects().length).pop() : (l.lastElementChild || l); last.style.marginBottom = '17px'; });
  expect(judgeGaps(await readGaps(page)).join(' | '), '★꼬리 margin 을 못 잡는다 — B1 은 공짜 초록이다').toContain('effects=');
});

/* ★기대 바뀜(표준 Appearance/Layout · 현빈 261124 L-4/7 슬라이더 걷음 · C3) — 태그 높이 = 부품 한 칸(#label-pill-height-number · Size 절 그대로) */
test('R1 ★Body → Tag → Body — 태그 칸이 제 절(Appearance·Fill·Size)에 섰다 걷힌다(타입 바꿈 = 다시 그림)', async ({ page }) => {
  const errs = await scene(page);
  await openText(page);
  /* ★기대 바뀜(표준 Appearance A3 · 현빈 261124 L-4/7) — 태그 모서리 = 숫자 칸 label-radius-number 하나(슬라이더 걷음) */
  const where = () => page.evaluate(() => Object.fromEntries(['label-radius-number', 'label-bg-color', 'label-pill-height-number', 'label-shape-select']
    .map((id) => [id, document.getElementById(id)?.closest('.prop-section[data-sec]')?.dataset.sec ?? null])));
  expect(Object.values(await where()), '[전제] Body 엔 태그 칸 0').toEqual([null, null, null, null]);
  await rpTabIf(page, 'component');   // ★기대 바뀜(366 C 차례 5 · ad894f04b) — Type 띠(kind) = Component 탭
  await pickTextKind(page, 'tb-label', { via: 'plain', back: null });
  await expect(page.locator('#label-radius-number')).toBeAttached();
  /* ★기대 갈음(지디 261227 16 갈래 (가) · b14d25e1): 태그 배경색·높이·Style 셋 = Component 탭 06 Tag 제 절 special:Tag(6e5ac5ad6) · 모서리 = appearance 그대로 */
  expect(await where()).toEqual({ 'label-radius-number': 'appearance', 'label-bg-color': 'special',   /* ★기대 바뀜(⑥-d ① 7dc0e6379 · 13590) — 태그 배경색 줄 = Component Type 끝(data-own=kind) */  'label-pill-height-number': 'special', 'label-shape-select': 'special' });   // ★기대 바뀜(366 L · 현빈 12601 · f96e6b4d2) — 태그 높이 = 태그에만 있는 칸 → Kind   // ★기대 바뀜(327 · 지디·탑 261201): Tag Style = Kind 절 «Style» 드롭다운 ·   // ★기대 바뀜(rpqa asks A8 · 지디 261128 «Tag Style = Appearance» — Tag 꼴 고르기 칩이 Typography 에서 Appearance 로)
  /* #364 ⓑ — 칩 active | select 값(f7 머지 뒤 칩 갈래 지움) */
  expect(await page.evaluate(() => { const s = document.querySelector('#type-section #txt-kind'); return s ? s.value : (document.querySelector('#type-section [data-cls="tb-label"]')?.classList.contains('active') ? 'tb-label' : null); }), '다시 그린 패널도 Tag 가 골라짐').toBe('tb-label');
  /* a11y — 다시 그린 뒤 포커스가 누른 타입 단추에 있다. 양성대조: wireTypeSection 의 `…[data-cls=…]?.focus()` 를 지우면 빨강(포커스가 body) */
  expect(await page.evaluate(() => document.activeElement?.matches?.('#type-section [data-cls="tb-label"], #type-section #txt-kind') ?? false), '포커스가 Tag 단추(| Text style 고르개)로 돌아왔다').toBe(true);
  await rpTabIf(page, 'component');   // ★기대 바뀜(366 C 차례 5 · ad894f04b) — Type 띠(kind) = Component 탭
  await pickTextKind(page, 'tb-body', { via: 'plain', back: null });
  await expect(page.locator('#label-radius-number')).toHaveCount(0);
  /* ★기대 바뀜(표준 Appearance/Layout · 현빈 261124 L-4/7 슬라이더 걷음 · C3): A4 — Body 글에도 Appearance(Opacity 칸만)가 선다 ⇒ «절이 걷힌다» 가 아니라 «태그 모서리 칸이 걷힌다»(위 줄) + Opacity 칸만 남는다 */
  await expect(page.locator('#panel-right .prop-section[data-sec="appearance"] #txt-opacity')).toHaveCount(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
