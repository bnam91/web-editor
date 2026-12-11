/* rpqa-shared-s17.dom.spec.js — 0.9.14 우측패널 검수 공용 S17(탑 브리프 더함 2 · g2#13 · asks 1ac36d052 K2 chipTops)
 *   S17 코인 각인 기호 칩 줄 — 라벨 없음(라벨 칸을 주면 칩 다섯이 공용 .prop-align-btn 최소 폭 때문에 두 줄) →
 *         공용 칩 줄(라벨 + 칩 다섯 이하)이 한 줄을 버팀 · 코인 «기호» 라벨 되살림 · 칩 글자 안 잘림
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s17.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');

test('S17 코인 기호 칩 줄 = 라벨 + 칩 다섯 한 줄', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    const b = window.makeStickerBlock({ shape: 'coin', seed: 201, x: 120, y: 80 }); (sec.querySelector('.section-inner') || sec).appendChild(b); window.bindStickerSelect?.(b);
    window.deselectAll?.(); window.selectBlock?.(b.id) ?? b.click();
  });
  await page.waitForSelector('#stk-coin-glyphs [data-coin-glyph]', { state: 'attached' });
  await rpTabFor(page, '#stk-coin-glyphs', 'component');   // ★⑤ f5 켬(COMP_TAB_FAMILY.f5 · 현빈 13590): 코인 기호 칩 = Special 절 = Component 탭
  await page.waitForSelector('#stk-coin-glyphs [data-coin-glyph]');
  const r = await page.evaluate(() => { const g = document.getElementById('stk-coin-glyphs'); const chips = [...g.querySelectorAll('[data-coin-glyph]')];
    const row = g.closest('.prop-row'), metal = document.getElementById('stk-coin-metal')?.closest('.prop-row');
    return { label: row.querySelector(':scope > .prop-label')?.textContent.trim() || '', tops: new Set(chips.map((b) => Math.round(b.getBoundingClientRect().top))).size,
      fit: chips.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent.trim()), rowH: Math.round(row.getBoundingClientRect().height), metalH: Math.round(metal.getBoundingClientRect().height),
      w: chips.map((b) => Math.round(b.getBoundingClientRect().width)) }; });
  console.log('S17', JSON.stringify(r));
  expect(r.label, '★기호 줄 라벨').toBe('기호');
  expect(r.tops, '★칩 다섯 한 줄').toBe(1);
  expect(r.fit, '★칩 글자 안 잘림').toEqual([]);
  expect(r.rowH, '줄 높이 = 재질 줄').toBe(r.metalH);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* S17 [지킴] 공용 칩 줄 규칙은 «칩 크기를 묶음에 맡긴» 줄에만 — 칩이 스스로 flex 를 정한 줄(쿠폰 프리셋 = 칩마다 한 줄 flex:1 0 100%)은 옛 그대로 줄 바꿈
 *   (탑 bi8n01c6d: panel-section-gate G3 «coupon-block: kind›프리셋 sw831>cw211» · coupon-presets C-P4b·C-P5 «covered by» — 바닥 c2a861e43 초록) */
test('S17 [지킴] 쿠폰 프리셋 칩 = 한 줄에 하나씩 · 줄 안 넘침 · 칩 가운데가 칩', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec); window.addCouponBlock();
    const b = sec.querySelector('.coupon-block'); window.deselectAll?.(); window.selectBlock?.(b.id);
  });
  await page.waitForSelector('#cpn-presets [data-cpn-preset]', { state: 'attached' });
  await rpTabFor(page, '#cpn-presets', 'component');   // ★전제 바뀜(⑥ f6 켬 13590): 쿠폰 프리셋 칩 = Kind 띠 = Component 탭 · Design 보기 숨김(보임 기다리다 시간 넘김) → 탭 열고 잼
  await page.waitForSelector('#cpn-presets [data-cpn-preset]');
  const r = await page.evaluate(() => { const g = document.getElementById('cpn-presets'); const chips = [...g.querySelectorAll('[data-cpn-preset]')]; const row = g.closest('.prop-row');
    const hit = chips.filter((b) => { const q = b.getBoundingClientRect(); const e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return e === b || b.contains(e); }).length;
    return { n: chips.length, tops: new Set(chips.map((b) => Math.round(b.getBoundingClientRect().top))).size, sw: row.scrollWidth, cw: row.clientWidth, hit }; });
  console.log('S17 cpn', JSON.stringify(r));
  expect(r.n, '[전제] 프리셋 칩 둘 이상').toBeGreaterThan(1);
  expect(r.tops, '★칩마다 한 줄').toBe(r.n);
  expect(r.sw, '★줄 안 넘침').toBeLessThanOrEqual(r.cw);
  expect(r.hit, '★칩 가운데 = 그 칩').toBe(r.n);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* S17-2(미카사 29판 ◑2/3 · RPQA-S17-CHIP-ROW-ONE-LINE-01) — ① 코인 «없음» 칩(폭 21)이 글자를 «없/음» 두 줄로 꺾음 · ② [곁] 카드 «그라데이션» 칩 4 줄 끝이 다른 줄보다 28 넘침
 *   잼 = 칩 글자 줄 수(Range rects · 꺾임 0) · 칩 글자 안 잘림(scrollWidth ≤ clientWidth) · 줄 넘침 0(줄 오른쪽 ≤ 같은 절 다른 줄 오른쪽) — 누름 점 무변 */
const chipText = (page, sel) => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((b) => { const r = document.createRange(); r.selectNodeContents(b);
  const lines = new Set([...r.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top))).size;
  return { t: b.textContent.trim(), w: Math.round(b.getBoundingClientRect().width), lines, cut: b.scrollWidth > b.clientWidth + 1 }; }), sel);

test('S17-2 코인 기호 칩 — 글자 꺾임 0 · 안 잘림 · 한 줄', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    const b = window.makeStickerBlock({ shape: 'coin', seed: 201, x: 120, y: 80 }); (sec.querySelector('.section-inner') || sec).appendChild(b); window.bindStickerSelect?.(b);
    window.deselectAll?.(); window.selectBlock?.(b.id) ?? b.click();
  });
  await page.waitForSelector('#stk-coin-glyphs [data-coin-glyph]', { state: 'attached' });
  await rpTabFor(page, '#stk-coin-glyphs', 'component');   // ★⑤ f5 켬(COMP_TAB_FAMILY.f5 · 현빈 13590): 코인 기호 칩 = Special 절 = Component 탭
  await page.waitForSelector('#stk-coin-glyphs [data-coin-glyph]');
  const chips = await chipText(page, '#stk-coin-glyphs [data-coin-glyph]');
  const row = await page.evaluate(() => { const g = document.getElementById('stk-coin-glyphs'); const r = g.closest('.prop-row'); return { sw: r.scrollWidth, cw: r.clientWidth, tops: new Set([...g.children].map((b) => Math.round(b.getBoundingClientRect().top))).size }; });
  console.log('S17-2 coin', JSON.stringify({ chips, row }));
  expect(chips.filter((c) => c.lines > 1).map((c) => c.t), '★칩 글자 꺾임 0').toEqual([]);
  expect(chips.filter((c) => c.cut).map((c) => c.t), '★칩 글자 안 잘림').toEqual([]);
  expect(row.tops, '칩 한 줄').toBe(1);
  expect(row.sw, '줄 안 넘침').toBeLessThanOrEqual(row.cw);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S17-2 카드 그라데이션 칩 줄 — 줄 끝 = 같은 절 다른 줄 끝 · 글자 꺾임 0', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    const made = window.makeCanvasBlock({ cardMode: 'simple' }); (sec.querySelector('.section-inner') || sec).appendChild(made.row); window.rebindAll?.(); window.deselectAll?.(); window.selectBlock?.(made.block.id);
  });
  await page.waitForSelector('.cvb-grad-preset');
  const r = await page.evaluate(() => { const row = document.querySelector('.cvb-grad-preset').closest('.prop-row'); const s = row.closest('.prop-section[data-sec]');
    const vis = (e) => !!(e.offsetWidth || e.offsetHeight);
    const others = [...s.querySelectorAll('.prop-row, .prop-color-row')].filter((e) => e !== row && vis(e) && !e.contains(row) && !row.contains(e)).map((e) => Math.round(e.getBoundingClientRect().right));
    return { right: Math.round(row.getBoundingClientRect().right), othersMax: Math.max(...others), n: others.length, sw: row.scrollWidth, cw: row.clientWidth, tops: new Set([...row.querySelectorAll('.cvb-grad-preset')].map((b) => Math.round(b.getBoundingClientRect().top))).size }; });
  const chips = await chipText(page, '.cvb-grad-preset');
  console.log('S17-2 card', JSON.stringify({ r, chips }));
  expect(r.n, '[전제] 같은 절 다른 줄').toBeGreaterThan(0);
  expect(r.right, '★줄 끝 ≤ 다른 줄 끝(넘침 0)').toBeLessThanOrEqual(r.othersMax);
  expect(r.sw, '줄 안 넘침').toBeLessThanOrEqual(r.cw);
  expect(r.tops, '칩 넷 한 줄').toBe(1);
  expect(chips.filter((c) => c.lines > 1 || c.cut).map((c) => c.t), '칩 글자 꺾임·잘림 0').toEqual([]);
  expect(errs, errs.join('\n')).toEqual([]);
});
