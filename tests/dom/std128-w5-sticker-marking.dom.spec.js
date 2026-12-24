/* std128-w5-sticker-marking.dom.spec.js — 0.9.13 매트릭스 128 W5 묶음(Sticker · Marking) «칸 = 표준 부품 씀» 단언
 *   근거 = ~/tp-briefs/MATRIX.md ③ 각주 Sticker(position 모 · stroke 모 · special 옛) · Marking(position 모 · size 옛 · appearance 옛)
 *   빨강 기대: af05b05ae(dev-af) = P1·P2·S1·S2·S3·M1·M2·M3 빨강.
 *   ⛔Marking typography(라벨 크기·굵기)는 위험 칸으로 뺐다(표준 굵기 목록에 목록 밖 값 보임 길 없음 — N10 · 로그 «공용 물음»).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js std128-w5 --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function open(page, opts, count = null) {
  return page.evaluate(async ([opts, count]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.sticker-block'));
    window.addStickerBlock(opts);
    const b = [...sec.querySelectorAll('.sticker-block')].find((x) => !before.has(x));
    if (count) { b.dataset.count = '1'; b.dataset.countShape = count; b.dataset.shape = count === 'square' ? 'square' : 'circle'; window.renderStickerBlock?.(b); }
    window.deselectAll(); window.selectBlock?.(b.id); window.showStickerProperties(b); window.clearHistory?.();
    return b.id;
  }, [opts, count]);
}
const q = (page, sel) => page.evaluate((sel) => document.querySelectorAll(`#panel-right ${sel}`).length, sel);
const setNum = (page, sel, v) => page.evaluate(([sel, v]) => { const n = document.querySelector(sel); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, v]);

async function rotates(page, id, numSel) {
  expect(await q(page, `[data-sec="position"] :is(.prop-rot-row, .lrow[data-rid="rotation"]) ${numSel}`), `★Position 절 표준 회전 줄 ${numSel}`).toBe(1);
  await setNum(page, `#panel-right ${numSel}`, '30');
  const r = await page.evaluate((id) => { const b = document.getElementById(id); return { key: b.dataset.rotation, tf: /rotate\(30deg\)/.test(b.style.transform) }; }, id);
  expect(r, '회전 = 옛 키 rotation · 그려짐').toEqual({ key: '30', tf: true });
}

test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1500, height: 1100 }); });

for (const shape of ['circle', 'square', 'burst']) {
  test(`P1 Sticker ${shape} — Position 절 = 표준 회전(positionSectionHTML)`, async ({ page }) => {
    const errs = await bootApp(page);
    const id = await open(page, { shape });
    await rotates(page, id, '#stk-rot-num');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('P2 Marking — Position 절 = 표준 회전', async ({ page }) => {
  const errs = await bootApp(page);
  const id = await open(page, { shape: 'circle' }, 'circle');
  await rotates(page, id, '#stk-rot-num');
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const shape of ['circle', 'burst']) {
  test(`S1 Sticker ${shape} — Mark 테두리 = Stroke 절 표준(strokeSectionHTML + 머리 ＋/−) · 옛 키 ringBorderW/ringBorderColor`, async ({ page }) => {
    const errs = await bootApp(page);
    const id = await open(page, { shape });
    expect(await q(page, '[data-sec="stroke"] [data-part="stroke"] #stk-ring-bw-num'), '★Stroke 절 굵기 칸').toBe(1);
    expect(await q(page, '[data-sec="stroke"] #stk-ring-on'), '★머리 ＋/−').toBe(1);
    expect(await q(page, '#stk-mark-section #stk-ring-bw-num'), 'Mark 절에 테두리 없음').toBe(0);
    await page.click('#panel-right label:has(#stk-ring-on)');
    await setNum(page, '#panel-right #stk-ring-bw-num', '4');
    const w = await page.evaluate((id) => ({ key: document.getElementById(id).dataset.ringBorderW, drawn: document.getElementById(id).querySelector('svg.stk-mark circle')?.getAttribute('stroke-width') }), id);
    expect(w).toEqual({ key: '4', drawn: '4' });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

for (const [shape, nums] of [['circle', ['#stk-ring-size-num']], ['burst', ['#stk-burst-teeth-num', '#stk-burst-depth-num', '#stk-burst-round-num']], ['highlightB', ['#stk-hlb-thick-num']]]) {
  test(`S2 Sticker ${shape} — Special 절 늘 보이는 슬라이더 0 · 숫자 칸 id 그대로`, async ({ page }) => {
    const errs = await bootApp(page);
    await open(page, { shape });
    expect(await q(page, '[data-sec="special"] input[type="range"]'), '★Special 슬라이더').toBe(0);
    for (const n of nums) expect(await q(page, `[data-sec="special"] ${n}`), n).toBe(1);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('S3 Sticker burst — 톱니 수 칸 = 표준 슬롯 숫자(끌기 손잡이) · 옛 키 burstTeeth', async ({ page }) => {
  const errs = await bootApp(page);
  const id = await open(page, { shape: 'burst' });
  expect(await q(page, '[data-sec="special"] #stk-burst-teeth-num-scrub'), '★끌기 손잡이').toBe(1);
  await setNum(page, '#panel-right #stk-burst-teeth-num', '9');
  expect(await page.evaluate((id) => document.getElementById(id).dataset.burstTeeth, id)).toBe('9');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M1 Marking — Size 절 = 표준 Layout(layoutSizeRowHTML) · 슬라이더 0 · 옛 키 sizeW', async ({ page }) => {
  const errs = await bootApp(page);
  const id = await open(page, { shape: 'circle' }, 'circle');
  expect(await q(page, '[data-sec="size"] [data-part="layout"] #stk-count-size-num'), '★표준 Layout 크기 칸').toBe(1);
  expect(await q(page, '[data-sec="size"] input[type="range"]'), '슬라이더').toBe(0);
  await setNum(page, '#panel-right #stk-count-size-num', '84');
  expect(await page.evaluate((id) => document.getElementById(id).dataset.sizeW, id)).toBe('84');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M2 Marking 사각 — 모서리 = 표준 Appearance(radius) 한 벌 · 슬라이더 0 · 옛 키 countRadius', async ({ page }) => {
  const errs = await bootApp(page);
  const id = await open(page, { shape: 'square' }, 'square');
  expect(await q(page, '[data-sec="appearance"] .ui-appearance #stk-count-radius-num'), '★표준 Appearance 모서리 칸').toBe(1);
  expect(await q(page, '[data-sec="appearance"] .ui-appearance'), 'Appearance 부품 한 벌').toBe(1);
  expect(await q(page, '[data-sec="appearance"] input[type="range"]'), '슬라이더').toBe(0);
  await setNum(page, '#panel-right #stk-count-radius-num', '25');
  expect(await page.evaluate((id) => document.getElementById(id).dataset.countRadius, id)).toBe('25');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M3 Marking 원 — Appearance 는 Opacity 만(모서리 칸 없음)', async ({ page }) => {
  const errs = await bootApp(page);
  await open(page, { shape: 'circle' }, 'circle');
  expect(await q(page, '[data-sec="appearance"] #stk-count-radius-num')).toBe(0);
  expect(await q(page, '[data-sec="appearance"] .ui-appearance #stk-opacity')).toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── Comparison(std128 W5 넓힘 · 대성 cmp-unify 위) — position 옛 · typography 옛 · special 옛 · content 옛(그림 칸 확대 슬라이더) ── */
async function openCmp(page) {
  return page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.comparison-block'));
    window.addComparisonBlock();
    const b = [...sec.querySelectorAll('.comparison-block')].find((x) => !before.has(x));
    window.deselectAll(); window.selectBlock?.(b.id); window.showComparisonProperties(b); window.clearHistory?.();
    return b.id;
  });
}

test('C1 Comparison — Position = 표준(머리 슬라이드 + IAL · positionHeadToolsHTML)', async ({ page }) => {
  const errs = await bootApp(page);
  await openCmp(page);
  expect(await q(page, '#panel-right #cmp-rot-slide'), '★슬라이드 엔드슬롯 걷음(13121 P2 · position_v1.6)').toBe(0);   // ★기대 바뀜 · 옛 = 머리 [슬라이드] 1
  expect(await q(page, '[data-sec="position"] .prop-sec-head #cmp-float-toggle'), 'IAL id 그대로').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C2 Comparison — Typography = 표준 크기칸 둘 · 슬라이더 0 · 옛 키 titleFont/rowFont', async ({ page }) => {
  const errs = await bootApp(page);
  const id = await openCmp(page);
  expect(await q(page, '[data-sec="typography"] input[type="range"]'), '슬라이더').toBe(0);
  expect(await q(page, '[data-sec="typography"] #cmp-tfont-size-number'), '★제목 크기칸').toBe(1);
  expect(await q(page, '[data-sec="content"] #cmp-rfont-size-number'), '★내용 크기칸 = Component Content(C7 ① 13264·13320 둘째 크기)').toBe(1);   // ★기대 바뀜 · 옛 = typography
  expect(await q(page, '[data-sec="typography"] #cmp-rfont-size-number'), '★Design Typography 엔 0').toBe(0);
  await setNum(page, '#panel-right #cmp-tfont-size-number', '30');
  expect(await page.evaluate((id) => document.getElementById(id).dataset.titleFont, id)).toBe('30');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C3 Comparison — Featured 강조 크기 = 표준 슬롯 숫자(소수) · 슬라이더 0', async ({ page }) => {
  const errs = await bootApp(page);
  const id = await openCmp(page);
  expect(await q(page, '[data-sec="special"] input[type="range"]'), '슬라이더').toBe(0);
  expect(await q(page, '[data-sec="special"] #cmp-scale-num-scrub'), '★끌기 손잡이').toBe(1);
  await setNum(page, '#panel-right #cmp-scale-num', '1.35');
  expect(await page.evaluate((id) => document.getElementById(id).dataset.featScale, id)).toBe('1.35');
  expect(errs, errs.join(' | ')).toEqual([]);
});
