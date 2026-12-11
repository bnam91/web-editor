/* rpqa-asks-s13 — 0.9.14 우측패널 검수 S13 블럭 사이 꼴(탑 261128 · out-cross) · 다수 꼴로 소수를 맞춤
 *   P1 g2#12 이펙트(glow)·코인 스티커 — Position 절에 Rotation 칸(stk-rot-num · 원·사각·글·아이콘 스티커와 같은 부품)
 *   P2 g2#13 코인 두께·광택·번짐 = 표준 슬롯 숫자(슬라이더 0) · 섹션 파티클 번짐도 같은 슬롯(두 곳 같이)
 *   P3 g1#23 에셋 Position — Alignment → X/Y(글·디바이더·iconify 와 같은 순서)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)
const { secFxPart } = require('./_sec-std-paths.js');   // ★409 ④(0b45e11bf · 지디 판정 ① (가) · 현빈 12381 · fill_v1.10 · ④ F5) 옛 길 «#sec-fxpart-toggle 단추» → 새 길 «Effects 드롭다운 #sec-fx-select»

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec); });
  return errs;
}
const sticker = (page, shape) => page.evaluate((shape) => { window.addStickerBlock({ shape }); const b = [...document.querySelectorAll('#canvas .sticker-block')].pop(); window.selectBlock?.(b.id); window.showStickerProperties(b); }, shape);
const secOf = (page, id) => page.evaluate((id) => document.getElementById(id)?.closest('.prop-section[data-sec]')?.dataset.sec || null, id);

for (const shape of ['glow', 'coin']) {
  test(`S13 P1 ${shape} 스티커 — Position = Rotation 칸`, async ({ page }) => {
    const errs = await boot(page);
    await sticker(page, shape);
    await page.waitForSelector('#panel-right .prop-block-name');
    expect(await secOf(page, 'stk-rot-num')).toBe('position');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('S13 P2 코인 슬롯 숫자 · 파티클 번짐 = 슬롯', async ({ page }) => {
  const errs = await boot(page);
  await sticker(page, 'coin');
  await page.waitForSelector('#stk-coin-blur-num', { state: 'attached' });
  await rpTabFor(page, '#stk-coin-blur-num', 'component');   // ★⑤ f5 켬(COMP_TAB_FAMILY.f5 · 현빈 13590): 코인 슬롯 숫자 = Special 절 = Component 탭
  await page.waitForSelector('#stk-coin-blur-num');
  const r = await page.evaluate(() => ({
    range: document.querySelectorAll('#stk-coin-section input[type="range"]').length,
    slots: ['stk-coin-k-num', 'stk-coin-gloss-num', 'stk-coin-blur-num'].map((id) => !!document.getElementById(id)?.closest('[data-slot="number"]')),
  }));
  expect(r).toEqual({ range: 0, slots: [true, true, true] });   // ★기대 바뀜(기호 줄 라벨 뺌 — 라벨 칸이 칩 다섯을 두 줄로 떨어뜨림 · K2 chipTops · 공용 칩 최소 폭 = 공용 필요)
  await page.evaluate(() => { window.deselectAll?.(); const s = document.querySelector('#canvas .section-block'); s.classList.add('selected'); return window.showSectionProperties(s); });
  await page.waitForSelector('#panel-right #sec-fx-select');   // ★409 ④(0b45e11bf · 지디 판정 ① (가) · 현빈 12381 · fill_v1.10 · ④ F5) 옛 길 «#sec-fxpart-toggle 단추» → 새 길 «Effects 드롭다운 #sec-fx-select»
  await secFxPart(page);
  await page.waitForSelector('[data-fxpart-axis="blur"]');
  expect(await page.evaluate(() => { const n = document.querySelector('[data-fxpart-axis="blur"]'); return { slot: !!n.closest('[data-slot="number"]'), range: !!n.closest('.prop-row').querySelector('input[type="range"]') }; })).toEqual({ slot: true, range: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S13 P3 에셋 Position — Alignment 먼저 · X/Y 다음', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => { window.addAssetBlock(); const b = [...document.querySelectorAll('#canvas .asset-block')].pop(); window.selectBlock?.(b.id); window.showAssetProperties?.(b); });
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await page.waitForSelector('#asset-align-group');
  expect(await page.evaluate(() => { const a = document.getElementById('asset-align-group'), x = document.getElementById('asset-x-number'); return !!x && !!(a.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING); })).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
