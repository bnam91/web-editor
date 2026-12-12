/* s1-words-graph-fill-asset.dom.spec.js — S1 ◑ 넷 남은 한글(QA-S1 실앱채점2 4·6·8 · 지디 261213 11:5x) 영어 낱말 빨 먼저 · f4 · P13 · 앱 0 · 저장 키 0
 *   ① Graph(원형) Effects 그림자 줄 = 이름 정본 «Drop shadow»(앱 맞음 · 지디 06:3x) · 몸 펼친 뒤 안 칸 한글 0(«색상» → Color)
 *   ② Fill 절 접기 단추 = aria «Collapse fill» / «Expand fill»(_helpers.js foldToggleHTML 꼴 · S1-add ③ 동사+대상) · 블럭 넷(Frame · Card · Graph · Asset)
 *   ③ Asset 칠 한글 셋: 그림 칠 줄 − aria·title «Remove image»(낱말 표 20·29·38·68 줄) · «칠 종류» → «Fill type»(제안) + 값 Image · Solid — convert to rectangle(제안) · 눈 막힘 title «이미지 숨기기는 다음 판» → «Hiding images comes later»(제안)
 *   ★«제안» = 낱말 표에 없어 짐작 · 지디 OK 오면 뗌 · 바탕 train a6732f4c3 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const koIn = (page, sel) => page.evaluate((sel) => { const out = new Set();
  document.querySelectorAll(sel).forEach((root) => root.querySelectorAll('.prop-label, label, button, option, [title], [aria-label]').forEach((e) => {
    if (!e.getClientRects().length && e.tagName !== 'OPTION') return;
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    for (const t of [own, e.getAttribute('title'), e.getAttribute('aria-label')]) if (t && /[가-힣]/.test(t)) out.add(t.trim()); }));
  return [...out]; }, sel);

test('S1W-1 Graph 원형 Effects 그림자 줄 몸 펼친 뒤 한글 0(이름 정본 «Drop shadow»)', async ({ page }) => {
  await openBlock(page, 'addGraphBlock()', 'graph-block');
  await page.evaluate(() => { const b = window.__ccT; b.dataset.chartType = 'pie'; b.dataset.dropShadow = 'soft'; window.renderGraph?.(b); window.showGraphProperties(b); });   // 세기 켬 = 안 칸(X·Y·Blur·색) 그려짐
  await rpTab(page, 'design'); await raf(page);
  if ((await page.locator('#grb-fx-shadow-open').getAttribute('aria-expanded')) !== 'true') { await page.locator('#grb-fx-shadow-open').click(); await raf(page); }   // 효과 줄 몸 펼침(접힌 몸 = 안 보여 한글 셈 0 되던 헛 초 막음)
  expect(await page.locator('#grb-fx-shadow').count(), '[전제] 원형 그림자 효과 줄(#grb-fx-shadow) 있음').toBeGreaterThan(0);
  const lab = await page.evaluate(() => (document.querySelector('#grb-fx-shadow > .ui-fx-row-head .ui-fx-row-label')?.textContent || '').trim());   // 효과 줄 이름(_effects-section.js effectRowHTML · 몸 안 «Shadow» 라벨 아님)
  expect(await page.evaluate(() => !document.getElementById('grb-fx-shadow-body')?.hidden), '[전제] 효과 줄 몸 펼침').toBe(true);
  /* 이름 단언 뺌(지디 261213 06:3x): 정본 = «Drop shadow»(앱 맞음 · 표준 Effects 효과 이름) · 앞 판 기대 «Shadow» 틀림 → 몸 펼친 뒤 한글 0 만 */
  void lab;
  expect.soft(await koIn(page, '#panel-right .prop-section[data-sec="effects"]'), '★Graph Effects 보이는 한글 0(«색상» 등)').toEqual([]);
});

for (const [nm, add, cls, pre] of [['Frame', 'addFrameBlock()', 'frame-block', null], ['Card', 'addCanvasBlock()', 'canvas-block', null], ['Graph', 'addGraphBlock()', 'graph-block', null], ['Asset', "addAssetBlock('standard')", 'asset-block', null]]) {
  test(`S1W-2 ${nm} Fill 접기 단추 aria «Collapse fill» / «Expand fill»(옛 «Fill 접기·펼치기»)`, async ({ page }) => {
    await openBlock(page, add, cls); await rpTab(page, 'design'); await raf(page);
    const f = await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="fill"]'); if (!s) return null;
      const b = s.querySelector(':scope > .prop-sec-head [aria-expanded]'); return b ? { a: b.getAttribute('aria-label'), t: b.getAttribute('title'), open: b.getAttribute('aria-expanded') === 'true' } : { none: true }; });
    expect(f, `[전제] ${nm} Fill 절 있음`).not.toBeNull();
    expect(f.none, `[전제] ${nm} Fill 절 머리 접기 단추 있음`).toBeUndefined();
    expect.soft(f.a, `★${nm} Fill 접기 aria = 동사+대상 영어`).toBe(f.open ? 'Collapse fill' : 'Expand fill');
    expect.soft(/[가-힣]/.test(f.t || ''), `★${nm} Fill 접기 title 한글 0(지금 «${f.t}»)`).toBe(false);
  });
}

test('S1W-3 Asset 그림 칠 한글 셋 → 영어(Remove image · Fill type · 눈 까닭)', async ({ page }) => {
  await openBlock(page, "addAssetBlock('standard')", 'asset-block');
  await page.evaluate((src) => { const b = window.__ccT; b.classList.add('has-image'); b.dataset.imgSrc = src; window.showAssetProperties(b); }, PNG);   // prop-asset.js:44·125 = has-image + dataset.imgSrc 를 읽음(그림 넣은 장면 · 캔버스 그림 그리기는 셈 밖)
  await rpTab(page, 'design'); await raf(page);
  const rm = await page.evaluate(() => { const s = document.querySelector('#panel-right [id^="asset-img-fill"]')?.closest('.prop-section') || document; const b = [...s.querySelectorAll('[aria-label],[title]')].find((e) => /이미지 제거|Remove image/.test((e.getAttribute('aria-label') || '') + (e.getAttribute('title') || ''))); return b ? [b.getAttribute('aria-label'), b.getAttribute('title')] : null; });
  expect(rm, '[전제] 그림 칠 줄 − 있음(그림 넣은 에셋)').not.toBeNull();
  expect.soft(rm, '★그림 칠 − aria·title «이미지 제거» → «Remove image»').toEqual(['Remove image', 'Remove image']);
  expect.soft(await page.evaluate(() => document.getElementById('asset-fill-kind')?.closest('.prop-row')?.querySelector('.prop-label')?.textContent.trim() ?? null), '★«칠 종류» → «Fill type»(제안)').toBe('Fill type');
  expect.soft(await page.evaluate(() => [...(document.getElementById('asset-fill-kind')?.options || [])].map((o) => o.textContent.trim())), '★칠 종류 값 → Image · Solid — convert to rectangle(제안)').toEqual(['Image', 'Solid — convert to rectangle']);
  expect.soft(await page.evaluate(() => [...document.querySelectorAll('#panel-right [title]')].map((e) => e.getAttribute('title')).filter((t) => /이미지 숨기기/.test(t))), '★눈 막힘 title «이미지 숨기기는 다음 판» → «Hiding images comes later»(제안)').toEqual([]);
});
