/* find-by-text-b8.dom.spec.js — «글로 찾기» B 무리(지금 맞음 · 공용 부품 글 바뀌면 끊김) 짝 시험(f4 · 지디 FIND-BY-TEXT 판 · 탑 261213 · 앱 0)
 *   근거 = srv FIND-BY-TEXT-s0pos.md d6435cc9 §B 일곱(prop-vector:25 = s0pos 겹침이라 뺌 · 탑) · 고침 네갭 = 글 대신 id/data 로 찾기 → 이 시험은 «찾아서 하는 일»(동작)을 잰다
 *   ★지금 앱 = 초가 맞음(지금 맞음 꼴) · 공용 부품 글만 바꾼 사본 = 빨(끊김 증거) · 고친 뒤 = 그 사본에서도 초 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const design = async (page, add, cls) => { await openBlock(page, add, cls); await rpTab(page, 'design'); await raf(page); };

test('B1 liner-transform:659 — 곡선 글 Typography 줄간격 칸 = 흐림(disabled · aria-disabled · 까닭 title)', async ({ page }) => {
  await design(page, "addLinerBlock('arc-up')", 'text-block');
  const r = await page.evaluate(() => { const e = document.querySelector('#panel-right .prop-section[data-sec="typography"] input[id$="-lh-number"]');
    return e ? [e.disabled, e.getAttribute('aria-disabled'), /곡선/.test(e.title || '')] : null; });
  expect(r, '[전제] Typography 줄간격 칸(*-lh-number) 있음').not.toBeNull();
  expect(r, '★줄간격 칸 흐림 + 까닭').toEqual([true, 'true', true]);
});

test('B4 prop-asset:133 — 그림 칠 − 단추 = «Remove image»(aria·title)', async ({ page }) => {
  await design(page, "addAssetBlock('standard')", 'asset-block');
  await page.evaluate((src) => { const b = window.__gT; window.setAssetImageFromSrc?.(b, src); window.showAssetProperties?.(b); }, PNG); await raf(page);
  const r = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="fill"] [aria-label]')].map((e) => e.getAttribute('aria-label')).filter((a) => /^Remove /.test(a)));
  expect(r.length, '[전제] Fill 절 − 단추 있음').toBeGreaterThan(0);
  expect(r, '★그림 칠 − = Remove image(Remove fill 아님)').toContain('Remove image');
  expect(r, '★Remove fill 남음 0').not.toContain('Remove fill');
});

test('B5 prop-shape:304 — 가리기 못 받는 도형(다각형) Effects ＋ title = 까닭 덧', async ({ page }) => {
  await design(page, "addShapeBlock('polygon')", 'shape-block');
  const t = await page.evaluate(() => document.querySelector('#panel-right .prop-section[data-sec="effects"] select[id$="-fx-add"]')?.getAttribute('title') ?? null);   // 글 말고 id 꼴로 찾음
  expect(t, '[전제] Effects ＋ 고르개(*-fx-add) 있음').not.toBeNull();
  expect(t, '★다각형 = 까닭 덧(블러로 가리기는 사각형·원만)').toMatch(/사각형·원/);
});

test('B6 prop-text-template:385 — 말풍선 Stroke 위치 고르개 = 까닭 title · Inside option 막힘', async ({ page }) => {
  await design(page, "addSpeechBubbleBlock('left')", 'text-block');
  await page.evaluate(() => { const c = document.querySelector('#panel-right input[id$="-stroke-on"]'); if (c && !c.checked) c.click(); }); await raf(page);
  const r = await page.evaluate(() => { const s = document.querySelector('#panel-right select[data-field="stroke-align"]'); if (!s) return null;
    const o = s.querySelector('option[value="inside"]'); return { title: !!s.title, inDis: !!o?.disabled, inAria: o?.getAttribute('aria-disabled') }; });
  expect(r, '[전제] Stroke 위치 고르개(data-field=stroke-align) 있음').not.toBeNull();
  expect(r, '★고르개 까닭 title · Inside option disabled + aria-disabled').toEqual({ title: true, inDis: true, inAria: 'true' });
});

test('B8 prop-gap:23 — 간격 Height 칸 끝 단위 px', async ({ page }) => {
  await design(page, 'addGapBlock(undefined,{asSibling:true})', 'gap-block');
  const r = await page.evaluate(() => { const i = document.querySelector('#panel-right #gap-number') || document.querySelector('#panel-right #gap-h-number'); if (!i) return null;
    const u = i.parentElement?.querySelector('.prop-unit'); return u?.textContent.trim() ?? ''; });
  expect(r, '[전제] 간격 높이 칸 있음').not.toBeNull();
  expect(r, '★칸 끝 단위 px').toBe('px');
});

test('B2 prop-comparison:146 — 비교표 그림 칸 가리기 절 라벨 = «블러»(공용 «강도» 갈음)', async ({ page }) => {
  const PX = PNG;
  await design(page, `window.addComparisonBlock({ cols: [{ title: 'A', rows: [{ type: 'text', text: 'a0' }] }, { title: 'B', rows: [{ type: 'image', text: '', imgSrc: '${PNG}', imgFit: 'cover' }] }] })`, 'comparison-block');
  await page.evaluate(() => { const b = window.__gT; window.cmpSetActiveCell?.(b, { colIdx: 1, rowIdx: 0 }); window.showComparisonProperties?.(b); }); await raf(page);
  const r = await page.evaluate(() => { const n = document.querySelector('#panel-right #cmp-cell-redact-number'); if (!n) return null;
    return n.closest('.prop-row')?.querySelector('.prop-label')?.textContent.trim() ?? ''; });
  expect(r, '[전제] 그림 칸 가리기 칸(#cmp-cell-redact-number) 있음').not.toBeNull();
  expect(r, '★라벨 = Blur(공용 «강도» 를 이 블럭 말로)').toBe('Blur');
});

test('B3 overlay-float:213 — 떠 있는 표 끌어 옮긴 뒤 패널 X/Y = 정본(offsetX/Y)', async ({ page }) => {
  await design(page, 'addTableBlock()', 'table-block');
  await page.evaluate(() => { const b = window.__gT; b.id = 'bT'; window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(b)); window.deselectAll(); });
  await raf(page);
  const m = await page.evaluate(() => { const r = window.OverlayFloat.posElOf(document.getElementById('bT')).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(m[0], m[1]); await raf(page);
  await page.waitForFunction(() => !!document.querySelector('#panel-right input[aria-label="X position"], #panel-right input[id$="-x-number"]'), null, { timeout: 5000 });
  await page.mouse.move(m[0], m[1]); await page.mouse.down(); await page.mouse.move(m[0] + 30, m[1] + 20, { steps: 8 }); await page.mouse.move(m[0] + 60, m[1] + 40, { steps: 8 }); await page.mouse.up(); await raf(page);
  const got = await page.evaluate(() => { const w = window.OverlayFloat.posElOf(document.getElementById('bT'));
    const x = document.querySelector('#panel-right input[id$="-x-number"]'), y = document.querySelector('#panel-right input[id$="-y-number"]');
    return { off: [w.dataset.offsetX, w.dataset.offsetY], panel: [x?.value ?? null, y?.value ?? null], ids: [x?.id ?? null, y?.id ?? null] }; });
  console.log('[B3 실측]', JSON.stringify(got));
  expect(got.panel[0] !== null && got.off[0] !== undefined, '[전제] 떠 있는 표 X/Y 칸 · 정본 offsetX 있음').toBe(true);
  expect(got.off, '[전제] 끌어서 실제로 옮겨짐(정본 바뀜)').not.toEqual(['0', '0']);
  expect(got.panel, '★패널 X/Y = 정본(다시 안 골라도)').toEqual(got.off);
});

/* ── N1~N3(실앱채점2 XCHECK-find-by-text 새 셋 · 지디 최종: N1·N2 = 네갭 · N3 = s0pos P13 쪽 시험(nk-p13 가지)) ── */
const { bootApp } = require('./_root-harness.js');
test('N1 inspector:171 — 에셋 0 개 «개요» 이미지 줄 우클릭 = 메뉴 뜸(라벨 글로 고름)', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1000 });
  await bootApp(page);
  await page.evaluate(() => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="nS" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="nI"></div></div>');
    window.rebindAll?.(); window.deselectAll?.(); });   // asset 0 = 줄 값 0 · 표식 없는 줄(글로 고르는 갈래 · inspector-row-ctx R2 ⒜ 꼴)
  await page.locator('.panel-tab[data-tab="inspector"]').click();
  const row = page.locator('#inspector-stats-body > .insp-section').first().locator('.insp-stat-row')
    .filter({ has: page.locator('.insp-stat-label', { hasText: /^(이미지|Images?)$/ }) }).first();   // 시험은 두 말 다 받음 = 앱 글 바뀜만 잰다
  await expect(row, '[전제] «개요» 이미지 줄 보임(0 개 = 표식 없는 줄)').toBeVisible();
  expect(await row.getAttribute('data-jump'), '[전제] 0 개 = data-jump 없음(글로 고르는 갈래)').toBeNull();
  const b = await row.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2, { button: 'right' });
  await expect(page.locator('#insp-row-ctx-menu'), '★우클릭 ⇒ 메뉴 뜸').toBeVisible();
});

test('N2 index.html:1820 — Figma 꺼진 판 = 내보내기 메뉴 «Figma 업로드» 항목 막힘(aria-disabled)', async ({ page }) => {
  await bootApp(page);
  const r = await page.evaluate(() => { const e = document.querySelector('.pub-dd-item[onclick^="openFigmaUploadModal"]');   // 글 말고 onclick 으로 찾음
    return { en: window.FIGMA_ENABLED, has: !!e, aria: e?.getAttribute('aria-disabled') ?? null }; });
  expect(r.en, '[전제] FIGMA_ENABLED = false 판').toBe(false);
  expect(r.has, '[전제] 업로드 항목 있음').toBe(true);
  expect(r.aria, '★Figma 업로드 항목 = 막힘').toBe('true');
});
