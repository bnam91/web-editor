/* prop-section-bottom-gap.dom.spec.js — PROP-SECTION-EXPANDED-BOTTOM-GAP-14-VS-10-01 (0.9.12 별건 · 미카사 261112 · 결정 ㉠ 지디 261116)
 * 텍스트 패널: 펼친 Effects 카드 아래 → 다음 구분선 14px, 펼친 Stroke 마지막 행 → 구분선 10px.
 * 뿌리(css/editor-props.css): .prop-cell-card margin-bottom 10 + .prop-section padding-bottom 4 = 14 · .prop-row margin-bottom 6 + 4 = 10.
 * 고침 ㉠: .prop-cell-card:last-child { margin-bottom: 6px } 한 줄 — 절 끝 = 10 · 카드 «사이» 10 은 그대로.
 *   B1 ★펼친 Effects(그림자 카드) 절 끝 = 10 = 펼친 Stroke 절 끝 — 기하(마지막 내용 아래 → 다음 절 구분선 위) ＋ 계산값(margin-bottom + padding-bottom)
 *   B2 [지킴] 로렐 셀 카드 «사이» = 10(마지막 아닌 카드 margin-bottom 10px)
 * 양성대조(srv 미실행): 그 한 줄을 빼면(PROP-GAP-CTL.patch) B1 빨강(Effects 14) · B2 초록.
 *   ㉡(.prop-cell-card margin-bottom 10→6)으로 고쳤다면 B2 빨강(카드 사이 6) — B2 가 그 길을 막는다.
 * ⛔고정 대기 0 · 앱 = bootApp.
 */
const { test, expect } = require('@playwright/test');
const { addFx, fxAddKeys, openFxBody } = require('./_fx-add.js');
/* ★기대 바뀜(시안 v10 · 현빈 GO 261120): 텍스트 Effects ＋ = 단추(#txt-fx-add-btn) → 종류 메뉴(#txt-fx-menu [data-fx]) — 옛 고르개 #txt-fx-add 없음 */
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');   // FIXQ-0914 ⓐ·S B2 — ⑥ f6 켬: 로렐 셀 카드 = content(tabmove-⑥ #lrl-cell-* notab→component · 13590) → Component 탭에서 잼

/** 절 끝 여백 — 그 절의 «마지막 보이는 내용» 아래 → 다음 보이는 형제 절의 위(구분선 border-top). */
const tailGap = (page, secId, lastSel) => page.evaluate(([secId, lastSel]) => {
  const sec = document.getElementById(secId);
  const last = [...sec.querySelectorAll(lastSel)].filter((e) => e.offsetParent !== null).pop();
  let next = sec.nextElementSibling; while (next && next.offsetParent === null) next = next.nextElementSibling;
  if (!last || !next) return { err: `last ${!!last} next ${!!next}` };
  const cs = (e) => getComputedStyle(e);
  return {
    geom: Math.round(next.getBoundingClientRect().top - last.getBoundingClientRect().bottom),
    calc: parseFloat(cs(last).marginBottom) + parseFloat(cs(sec).paddingBottom),
    nextBorder: cs(next).borderTopWidth,
  };
}, [secId, lastSel]);

test('B1 ★펼친 Effects 절 끝 = 펼친 Stroke 절 끝 = --ui-sec-body-pb', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection();
    window.addTextBlock('body', { content: '절 끝 여백' });
    const tb = c.querySelector('.text-block[data-type="body"]'); window.selectBlock(tb.id); return tb.id;
  });
  await expect(page.locator('#txt-fx-add-btn'), '★기대 바뀜(C7 넓은 판 · 13108 E1 effects_v1.5 — Effects 머리 [+] 걷음 → 펼친 몸 맨 위 효과 드롭다운 #<P>-fx-add · 탑 261208) — 머리 ＋ 0').toHaveCount(0);
  await expect(page.locator('#txt-fx-add'), '[전제] Effects 몸 효과 드롭다운').toBeAttached();
  await openFxBody(page, 'txt'); await addFx(page, 'txt', 'shadow');   // 옛 = #txt-fx-add-btn → #txt-fx-menu [data-fx=shadow]   // 붙이면 그 카드가 펼쳐진 채 다시 그려진다(wireFxSection)
  await expect(page.locator('#txt-fxsh-card.expanded'), '[전제] 그림자 카드 펼침').toBeVisible();
  await page.evaluate(() => { const c = document.getElementById('txt-stroke-on'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); });   // 토글 input 은 감춰져 있다(text-stroke-align.dom.spec.js 와 같은 손)
  await expect(page.locator('#txt-stroke-controls'), '[전제] Stroke 펼침').toBeVisible();
  /* 8910 live(w4-8910-verdict · section-effects@main · 블럭 04 · 절 Effects · 행 rid effects) — 깃발 켬 판은 카드 아래 표준 줄(.prop-std-rest)이 더 있어 «카드 → 다음 절» 이 절 끝이 아님 → 자 = Effects 몸 마지막 보이는 요소 · 끔 판 옛 카드 자 그대로 */
  const fxStd = await page.evaluate(() => !!document.querySelector('#txt-fx-section .prop-sec-body > .prop-std'));
  const fx = await tailGap(page, 'txt-fx-section', fxStd ? '#txt-fx-section .prop-sec-body > *' : '#txt-fx-list > .prop-cell-card');
  const st = await tailGap(page, 'txt-stroke-section', '#txt-stroke-controls > *');
  console.log('  B1:', JSON.stringify({ id, fx, st }));
  /* ★기대 바뀜(재설계 1차 v9 · Figma F1-1): 절 몸 아래 여백 토큰 --ui-sec-body-pb = 16(옛 10 · editor-base.css) — 숫자를 박지 않고 토큰을 읽는다(둘이 같다 = 이 칸의 뜻) */
  const pb = await page.evaluate(() => { const p = document.createElement('div'); p.style.paddingBottom = 'var(--ui-sec-body-pb)'; document.body.appendChild(p); const v = parseFloat(getComputedStyle(p).paddingBottom); p.remove(); return v; });
  expect(pb, '[전제] 토큰 = 16').toBe(16);
  expect(st, 'Stroke 절 끝(기준)').toMatchObject({ geom: pb, calc: pb });
  expect(fx, '★Effects 절 끝 = Stroke 절 끝(옛 14)').toMatchObject({ geom: pb, calc: pb });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('B2 [지킴] 로렐 셀 카드 사이 = 10px', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sL"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>');
    window.rebindAll?.(); window.applyZoom?.(100);
    window.deselectAll?.(); window.selectSection(document.getElementById('sL'));
    window.addLaurelBlock({ gridCols: 2, gridRows: 2 });
    const b = [...document.querySelectorAll('#sL .laurel-block')].pop();
    window.showLaurelProperties(b);
  });
  await rpTabFor(page, '.prop-cell-card[data-cell-idx]', 'component');
  const r = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.prop-cell-card[data-cell-idx]')];
    if (cards.length < 2) return { n: cards.length };
    return { n: cards.length, gap: Math.round(cards[1].getBoundingClientRect().top - cards[0].getBoundingClientRect().bottom), mb: getComputedStyle(cards[0]).marginBottom };
  });
  console.log('  B2:', JSON.stringify(r));
  expect(r.n, '[전제] 셀 카드 4').toBe(4);
  expect({ gap: r.gap, mb: r.mb }, '카드 사이 10 그대로').toEqual({ gap: 10, mb: '10px' });
  expect(errs, errs.join('\n')).toEqual([]);
});
