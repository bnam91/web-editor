/* s1-add-labels — S1 덧(train 90b1fd0d4 뒤 · 지디 261212) 실패널 표적: X7 칠 접기·펼치기 · X8 그래프 원형 그림자 줄 · X9 에셋 어두운 막
 *   유닛 s1-shared-parts X7~X9 와 짝(소스·함수 출력) — 여기는 실제 패널 노드 · 누름 뒤 배선이 다시 다는 aria·title 까지
 *   ⛔waitForTimeout 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/s1-add-labels.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTabFor } = require('./_comp-tab.js');
const KO = /[ㄱ-ㆎ가-힣]/;
const tick = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

test('X7 에셋 Fill 머리 토글 — 펼침 = aria «Collapse fill»·title «Collapse» / 접힘 = «Expand fill»·«Expand» · 누름 뒤에도', async ({ page }) => {
  const errs = await openBlock(page, "addAssetBlock('standard')", 'asset-block');
  const sel = '#asset-fill-toggle, #asset-fill-add';
  await rpTabFor(page, sel, 'design');
  const st = () => page.evaluate((sel) => { const b = document.querySelector(sel); return b ? { id: b.id, exp: b.getAttribute('aria-expanded'), aria: b.getAttribute('aria-label'), title: b.getAttribute('title') } : null; }, sel);
  const want = (s) => (s.exp === 'true' ? ['Collapse fill', 'Collapse'] : ['Expand fill', 'Expand']);
  const s0 = await st();
  expect(s0, '[전제] Fill 머리 토글').not.toBeNull();
  expect([s0.aria, s0.title], `처음 ${JSON.stringify(s0)}`).toEqual(want(s0));
  await page.click(sel); await tick(page);
  const s1 = await st();
  expect(s1?.exp, '[전제] 누름 = 펼침 바뀜').not.toBe(s0.exp);
  expect([s1.aria, s1.title], `누른 뒤 ${JSON.stringify(s1)}`).toEqual(want(s1));
  expect(errs || [], (errs || []).join(' | ')).toEqual([]);
});

test('X8 그래프 원형 — 그림자 줄 라벨 «Shadow»(«그림자» 0) · 값 None/Soft/Strong', async ({ page }) => {
  const errs = await openBlock(page, "addGraphBlock({ chartType: 'pie' })", 'graph-block');
  await rpTabFor(page, '#grb-drop-group', 'design').catch(() => rpTabFor(page, '#grb-drop-group', 'component'));
  const r = await page.evaluate(() => { const g = document.getElementById('grb-drop-group'); const row = g?.closest('.prop-row'); return row ? { lab: row.querySelector('.prop-label')?.textContent.trim(), vals: [...g.querySelectorAll('button')].map((b) => b.textContent.trim()) } : null; });
  expect(r, '[전제] 원형 그림자 줄').not.toBeNull();
  expect(r.lab).toBe('Shadow');
  expect(r.vals).toEqual(['None', 'Soft', 'Strong']);
  expect(errs || [], (errs || []).join(' | ')).toEqual([]);
});

test('X9 에셋 어두운 막 엔드슬롯 — aria «Dark overlay» · title «Overlay» · 누름 뒤에도 · 한글 0', async ({ page }) => {
  const errs = await openBlock(page, "addAssetBlock('standard')", 'asset-block');
  await rpTabFor(page, '#asset-overlay-toggle', 'design');
  const st = () => page.evaluate(() => { const b = document.getElementById('asset-overlay-toggle'); return b ? [b.getAttribute('aria-label'), b.getAttribute('title'), b.getAttribute('aria-pressed')] : null; });
  const s0 = await st();
  expect(s0, '[전제] 어두운 막 단추').not.toBeNull();
  expect(s0.slice(0, 2)).toEqual(['Dark overlay', 'Overlay']);
  await page.click('#asset-overlay-toggle'); await tick(page);
  const s1 = await st();
  expect(s1[2], '[전제] 누름 = 켬끔 바뀜').not.toBe(s0[2]);
  expect(s1.slice(0, 2), '누른 뒤').toEqual(['Dark overlay', 'Overlay']);
  expect(KO.test(s1.slice(0, 2).join('')), '한글 0').toBe(false);
  expect(errs || [], (errs || []).join(' | ')).toEqual([]);
});
