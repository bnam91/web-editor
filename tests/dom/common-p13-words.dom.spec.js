/* common-p13-words.dom.spec.js — 공용 부품 한글 P13 빨 먼저(f4 · 지디 261213 07:5x · 앱 0 · 저장 키 0)
 *   낱말 = srv COMMON-P13-WORDS-f4.md(cd139c32 · typo LABEL-COMMON-P13-typo a8c0ef3d 1~5 맞춤 · 나머지 «제안» = 지디 확인 거리)
 *   부품 단위 · 고정 장면(옛 그리드 29 = Design 표준 절 · 페이지 = Export·높이 · 에셋 = 캔버스 ✕) · 단언 둘 꼴: ① 그 부품 보이는 한글 0 ② 낱말 단언(정확히)
 *   흐린 칸 까닭 title(aria-disabled 칸·그 안) = 셈 밖 · 지금 앱(f9dde3289) 빨이 맞음 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
/* 그 부품(roots) 안 보이는 한글 — 글·title·aria·placeholder · 흐린 칸 까닭 title 셈 밖 */
const ko = (page, roots) => page.evaluate((roots) => { const out = new Set();
  document.querySelectorAll(roots).forEach((r) => [r, ...r.querySelectorAll('*')].forEach((e) => {
    if (!e.getClientRects().length && e.tagName !== 'OPTION') return;
    const dis = e.getAttribute('aria-disabled') === 'true' || !!e.closest('[aria-disabled="true"]');
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
    for (const [k, t] of [['text', own], ['title', e.getAttribute('title')], ['aria', e.getAttribute('aria-label')], ['ph', e.getAttribute('placeholder')]]) {
      if (k === 'title' && dis) continue;
      if (t && /[가-힣]/.test(t)) out.add(t.trim());
    } }));
  return [...out]; }, roots);
const has = (page, attr, v) => page.evaluate(([a, v]) => [...document.querySelectorAll(`[${a}]`)].some((e) => e.getAttribute(a) === v), [attr, v]);
const hasText = (page, sel, v) => page.evaluate(([s, v]) => [...document.querySelectorAll(s)].some((e) => e.textContent.replace(/\s+/g, ' ').trim() === v), [sel, v]);
/* ★기대 바뀜(네갭 110 판 B · 지디 «표 밖 낱말 = 앱 한글 그대로» · LABEL-DISAMBIG «제안» Q1~Q8): 한글 0 단언에서 이 정확한 글만 셈 밖(판정 나면 지움 · 넓은 규칙 0) */
const KO_PENDING = new Set(['Template 접기', '템플릿 이름', '폴더', '태그', '태그 (쉼표 구분)', 'Export 접기', '전체 섹션 내보내기']);
const KO_PENDING_RE = [/^전체 \d+개 섹션을 내보냅니다$/];   // Q8 · 개수 자리만 숫자
const koNotPending = (a) => a.filter((t) => !KO_PENDING.has(t) && !KO_PENDING_RE.some((r) => r.test(t)));
const secRoot = (k) => `#panel-right .prop-section[data-sec="${k}"]`;

test('C1 머리(블럭 이름 줄) — Click to copy · Change type · 한글 0', async ({ page }) => {
  // 장면 = 인용구(kinds 둘: Text·Quote → 머리 이름 = 종류 바꾸기 메뉴 단추 · 지디 12:1x V) — 그리드는 종류 메뉴 꼴이 장면 따라 달라 갈음
  await openBlock(page, 'addQuoteBlock()', 'quote-block'); await rpTab(page, 'design'); await raf(page);
  expect(await page.locator('#panel-right .prop-block-id').count(), '[전제] 머리 id 줄 있음').toBeGreaterThan(0);
  expect.soft(await has(page, 'title', 'Click to copy'), '★«클릭하여 복사» → «Click to copy»(typo #1)').toBe(true);
  expect.soft(await has(page, 'title', 'Change type'), '★«종류 바꾸기» → «Change type»(제안)').toBe(true);
  expect.soft(await ko(page, '#panel-right .prop-block-label, #panel-right .prop-block-header'), '★머리 보이는 한글 0').toEqual([]);
});

test('C2 Template — Save as block template · New folder… · 한글 0', async ({ page }) => {
  await openBlock(page, 'addGridBlock()', 'grid-block'); await rpTab(page, 'design'); await raf(page);
  expect(await page.locator('#blk-tpl-toggle').count(), '[전제] Template 머리 토글 있음').toBe(1);
  if ((await page.locator('#blk-tpl-toggle').getAttribute('aria-expanded')) !== 'true') { await page.locator('#blk-tpl-toggle').click(); await raf(page); }
  expect.soft(await hasText(page, '#panel-right *', 'Save as block template'), '★«블록 템플릿으로 저장» → «Save as block template»(제안)').toBe(true);
  expect.soft(koNotPending(await ko(page, '#panel-right [id^="blk-tpl"], #panel-right .prop-section:has(#blk-tpl-toggle)')), '★Template 보이는 한글 0(블록·기타·새 폴더...·펼치기 title)').toEqual([]);
});

test('C3 변수 서랍 — Add variable · No variables · 한글 0', async ({ page }) => {
  await openBlock(page, 'addGridBlock()', 'grid-block'); await rpTab(page, 'design');
  await page.evaluate(() => document.getElementById('var-panel-toggle')?.click?.()); await raf(page);
  expect(await page.locator('#var-add-new-btn').count(), '[전제] 변수 서랍 ＋ 단추 있음').toBe(1);
  expect.soft(await page.locator('#var-add-new-btn').getAttribute('title'), '★«변수 추가» → «Add variable»(typo #2)').toBe('Add variable');
  expect.soft(await ko(page, '#var-panel'), '★변수 서랍 보이는 한글 0(변수 없음 — + 버튼으로 추가 · — 없음 —)').toEqual([]);
});

test('C4 페이지 Export·높이 — Expand export · Total height · 한글 0', async ({ page }) => {
  await openBlock(page, 'addGridBlock()', 'grid-block');
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties?.(); }); await rpTab(page, 'design'); await raf(page);
  expect(await page.locator('#page-export-toggle').count(), '[전제] 페이지 Export 토글 있음').toBe(1);
  expect.soft(await page.locator('#page-export-toggle').getAttribute('title'), '★«Export 펼치기» → «Expand export»(제안)').toMatch(/^(Expand|Collapse) export$/);
  expect.soft(await page.locator('#rp-height-total').getAttribute('title'), '★높이 합계 title(typo #3)').toBe('Total height of all sections — layout px for export (scale-independent)');
  if ((await page.locator('#page-export-toggle').getAttribute('aria-expanded')) !== 'true') { await page.locator('#page-export-toggle').click(); await raf(page); }
  expect.soft(koNotPending(await ko(page, '#panel-right .prop-section:has(#page-export-toggle), #panel-right :has(> #rp-height-total)')), '★Export·높이 보이는 한글 0(860px (기본) · 780px (쿠팡) · GIF (정적/애니메이션) · 전체 높이)').toEqual([]);
});

test('C5 슬라이드 모드 · Component 없음 까닭 — 영어(typo #4·#5)', async ({ page }) => {
  await openBlock(page, 'addGridBlock()', 'grid-block'); await rpTab(page, 'design'); await raf(page);
  expect.soft(await has(page, 'title', 'Slide mode — use sliders for size, padding and gap (click again for number fields)'), '★슬라이드 모드 title(typo #5)').toBe(true);
  expect.soft(await has(page, 'aria-label', 'Slide mode'), '★aria «슬라이드 모드» → «Slide mode»').toBe(true);
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties?.(); }); await raf(page);
  const t = await page.evaluate(() => document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.getAttribute('title') ?? null);
  expect.soft(t, '★Component 없음 까닭(typo #4 · 흐림 까닭이지만 낱말 표 줄이라 단언)').toBe('This block has no Component settings');
});

for (const k of ['position', 'size', 'padding', 'layout', 'fill', 'stroke', 'appearance']) {
  test(`C6 옛 그리드 Design 표준 절 ${k} — 보이는 한글 0(흐린 칸 까닭 title 셈 밖)`, async ({ page }) => {
    await openBlock(page, 'addGridBlock()', 'grid-block'); await rpTab(page, 'design'); await raf(page);
    expect(await page.locator(secRoot(k)).count(), `[전제] ${k} 절 있음`).toBeGreaterThan(0);
    expect.soft(await ko(page, secRoot(k)), `★옛 그리드 Design ${k} 보이는 한글 0(COMMON-P13-WORDS-f4 ⑧)`).toEqual([]);
  });
}

test('C7 캔버스 ✕(에셋 그림 지우기) title «Remove image»', async ({ page }) => {
  await openBlock(page, "addAssetBlock('standard')", 'asset-block');
  await page.evaluate((src) => window.setAssetImageFromSrc?.(window.__ccT, src), PNG); await raf(page);
  const t = await page.evaluate(() => window.__ccT?.querySelector('.asset-overlay-clear')?.getAttribute('title') ?? null);
  expect(t, '[전제] 캔버스 ✕(.asset-overlay-clear) 있음').not.toBeNull();
  expect.soft(t, '★캔버스 ✕ title «이미지 제거» → «Remove image»(낱말 표 · 지디 07:5x 덧)').toBe('Remove image');
});

test('C8 Appearance Opacity 끌기 손잡이 title = «Opacity · drag to change»(끌기 title 정본 꼴 «X · drag to change»)', async ({ page }) => {
  // 지디 12:5x 정정 — «Opacity» 단독 거둠(8910 근거 없음) · 정본 = 끌기 title «X · drag to change» 꼴 · 지금 = «Opacity — 좌우로 끌면 바뀐다»(_appearance-section.js _appCell) → 빨이 맞음 · 고침 네갭
  await openBlock(page, "addAssetBlock('standard')", 'asset-block'); await rpTab(page, 'design'); await raf(page);
  const t = await page.evaluate(() => document.querySelector('#panel-right #asset-opacity-scrub')?.getAttribute('title') ?? null);
  expect(t, '[전제] Opacity 끌기 손잡이(#asset-opacity-scrub) 있음').not.toBeNull();
  expect.soft(t, '★Opacity 끌기 title «Opacity · drag to change»(한글 풀이 0)').toBe('Opacity · drag to change');
});
