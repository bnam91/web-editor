/* oldgrid-page-words.dom.spec.js — 옛 그리드 Component 줄 이름 + 페이지 Design 줄 남은 한글 = 영어 낱말 빨 먼저(f4 · 지디 261213 10:4x · P13 · 앱 0 · 저장 키 0)
 *   근거 = 미카사 GRADE-S1-redo-16-22-9bfd-미카사.md 덧(cca0a8a6) · 낱말 = srv ctgt 29(옛 그리드 «옛» → «새») · LABEL-DISAMBIG-0915-EN U1·U21(Collapse · Expand)
 *   ★페이지 낱말(Exclude asset blocks · Grid guide · Padding guide · Reference images · Columns · Gutter) = «제안»(지디 11:0x: 8910 live 페이지 열 = 0.9.14 앱 한글 캡처 · std 낱말 표(component_std EN13 LAB·VAL·TT · LABEL-DISAMBIG-0915-EN) grep = 없음 → 짐작 · 낱말 표 «제안» 줄 덧 · 지디 OK 오면 «제안» 뗌)
 *   단언 둘 꼴: ① 그 칸 낱말 = 영어(정확히) ② 그 보기의 보이는 라벨·단추 글·title·aria 한글 0(P13 · 견본 값 셈 밖) — 지금 앱 빨이 맞음 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
/* 보이는 한글 — 라벨·단추 글·title·aria(입력 값·견본 글 셈 밖) */
const koVisible = (page, roots) => page.evaluate((roots) => {
  const P = document.getElementById('panel-right'); if (!P) return ['(패널 없음)'];
  const out = new Set(), vis = (e) => e.getClientRects().length > 0;
  /* 범위(지디 12:5x · 07:0x) = 그 블럭(페이지) 제 칸만 · 공용 다섯(머리 블럭 이름·탭·Template·Export·변수 서랍) + 공용 6(정렬 단추 이름 · alignBtn .prop-align-btn) 셈 밖 */
  const R = roots ? [...P.querySelectorAll(roots)] : [P];
  R.flatMap((r) => [...r.querySelectorAll('.prop-label, .prop-field-label, .prop-sec-title-text, label, button, option, [title], [aria-label]')]).forEach((e) => {
    if (!vis(e) && e.tagName !== 'OPTION') return;
    if (e.matches('.prop-align-btn')) return;   // 정렬 단추 이름(alignBtn · 공용 6 · 지디 07:0x) 셈 밖 — 칸 이름(가로 정렬 줄·title)은 그 블럭 몫이라 셈
    if (e.tagName === 'OPTION' && !vis(e.parentElement)) return;
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    for (const t of [own, e.getAttribute('title'), e.getAttribute('aria-label')]) if (t && /[가-힣]/.test(t)) out.add(t.trim());
  });
  return [...out];
}, roots);
const labOf = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); if (!e) return null;
  const l = e.closest('label') || e.closest('.prop-row')?.querySelector('label, .prop-label'); return (l?.textContent || '').replace(/\s+/g, ' ').trim(); }, id);

test('W1 옛 그리드 Component — 줄 이름 영어(Target · Ratio · Equal column widths · Horizontal alignment … · Add block below grid) · 보이는 한글 0', async ({ page }) => {
  await openBlock(page, 'addGridBlock()', 'grid-block'); await rpTab(page, 'component'); await raf(page);
  expect(await page.locator('#grd-target').count(), '[전제] 대상 고르개 있음').toBe(1);
  expect.soft(await page.evaluate(() => document.querySelector('#grd-target-row .prop-label')?.textContent.trim() ?? null), '★«대상» → «Target»').toBe('Target');
  expect.soft(await labOf(page, 'grd-col-ratio'), '★«비율» → «Ratio»(ctgt 29 · 지디 01:5x #2)').toBe('Ratio');
  expect.soft(await page.evaluate(() => [...document.querySelectorAll('#panel-right [title]')].some((e) => e.getAttribute('title') === 'Horizontal alignment · all columns')), '★title «가로 정렬 · 모든 열» → «Horizontal alignment · all columns»').toBe(true);
  expect.soft(await page.evaluate(() => [...document.querySelectorAll('#panel-right option')].some((o) => o.textContent.trim() === 'Add block below grid')), '★option «＋ 블럭 넣기 (그리드 밑)…» → «Add block below grid»').toBe(true);
  expect.soft(await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-label, #panel-right button, #panel-right label')].some((e) => e.textContent.trim() === 'Equal column widths' || e.getAttribute('aria-label') === 'Equal column widths' || e.getAttribute('title') === 'Equal column widths')), '★«균등» → «Equal column widths»').toBe(true);
  expect.soft(await koVisible(page, '.prop-section[data-sec="kind"], .prop-section[data-sec="content"], .prop-section[data-sec^="content-"], .prop-section[data-sec="special"]'), '★옛 그리드 Component 제 칸(kind·content·special 절) 보이는 한글 0(P13 · 공용 다섯 셈 밖)').toEqual([]);
});

test('W2 옛 그리드 Design — 머리 단추 aria 영어(Outer stroke · Cell lines) · 그 두 단추 title·aria 한글 0(범위 좁힘 · 지디 11:0x)', async ({ page }) => {
  await openBlock(page, 'addGridBlock()', 'grid-block'); await rpTab(page, 'design'); await raf(page);
  const arias = await page.evaluate(() => [...document.querySelectorAll('#panel-right [aria-label]')].map((e) => e.getAttribute('aria-label')));
  expect.soft(arias.includes('Outer stroke'), '★aria «블럭 외곽선» → «Outer stroke»').toBe(true);
  expect.soft(arias.includes('Cell lines'), '★aria «칸 사이 줄» → «Cell lines»').toBe(true);
  /* 범위 = 이 두 머리 단추(옛 aria 든 것 포함)만 — Design 표준 절 낱말(S0·S1 몫)은 셈 밖 */
  const ko = await page.evaluate(() => [...document.querySelectorAll('#panel-right [aria-label]')].filter((e) => /^(Outer stroke|Cell lines|블럭 외곽선|칸 사이 줄)$/.test(e.getAttribute('aria-label') || ''))
    .flatMap((e) => [e.getAttribute('title'), e.getAttribute('aria-label')]).filter((t) => t && /[가-힣]/.test(t)));
  expect.soft(ko, '★Outer stroke · Cell lines 단추 title·aria 한글 0(«블럭 외곽선 켜기» → «Add stroke» · «칸 사이 줄 켜기» → «Add cell lines» · ctgt 29)').toEqual([]);
});

test('W3 페이지(고른 것 없음) Design — Padding · Layout Guide 줄 이름 영어 · 보이는 한글 0', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1200 }); await bootApp(page);
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties?.(); }); await rpTab(page, 'design'); await raf(page);
  expect(await page.locator('#page-grid-on').count(), '[전제] 페이지 패널(#page-grid-on) 있음').toBe(1);
  expect.soft(await labOf(page, 'page-padx-asset'), '★«에셋블록 제외» → «Exclude asset blocks»(제안)').toBe('Exclude asset blocks');
  expect.soft(await labOf(page, 'page-grid-on'), '★«그리드 가이드» → «Grid guide»(제안)').toBe('Grid guide');
  expect.soft(await labOf(page, 'page-pad-hint-on'), '★«패딩 비주얼» → «Padding guide»(제안)').toBe('Padding guide');
  expect.soft(await page.evaluate(() => { const b = document.getElementById('spl-link-count'); return (b?.closest('.prop-row')?.querySelector('.prop-label')?.textContent || '').trim() || null; }), '★«참고 이미지» → «Reference images»(제안)').toBe('Reference images');
  expect.soft(await page.evaluate(() => [document.getElementById('spl-collapse-all')?.getAttribute('aria-label') ?? null, document.getElementById('spl-expand-all')?.getAttribute('aria-label') ?? null]), '★접기·펼치기 → Collapse all · Expand all(U1 · U21 · ★기대 바뀜 #428 아이콘 단추 = 이름 aria-label)').toEqual(['Collapse all', 'Expand all']);
  if (await page.locator('#page-grid-opts-btn').count() && (await page.locator('#page-grid-opts-btn').getAttribute('aria-pressed')) !== 'true') { await page.locator('#page-grid-opts-btn').click(); await raf(page); }
  expect.soft(await page.evaluate(() => [...document.querySelectorAll('#page-grid-opts .prop-label')].map((e) => e.textContent.trim())), '★칼럼·거터 → Columns · Gutter(제안)').toEqual(['Columns', 'Gutter']);
  expect.soft(await koVisible(page, '[data-own="special:Layout Guide"], .prop-section[data-sec-state="special:Layout Guide"], .prop-row:has(#page-padx-asset)'), '★페이지 제 칸(Padding «에셋블록 제외» · Layout Guide) 보이는 한글 0(P13 · 공용 다섯 셈 밖)').toEqual([]);
});
