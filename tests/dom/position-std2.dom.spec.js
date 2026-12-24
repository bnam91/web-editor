/* position-std2 — 0.9.14 RP-STD2-MATRIX-B11 Position 손짠 남은 칸 · 유닛 짝 = tests/unit/position-std2.test.mjs
 * Q1 흐름 안 텍스트 — Position 몸 = 부품(«X / Y» 라벨 · data-pos-flow 줄 · X/Y disabled + 까닭 툴팁) · 패널 열어도 저장 바이트 무변
 * Q2 떠 있는 텍스트 — X 칸 = offsetX · 40 입력 → 같은 키(dataset.offsetX) · ⌘Z 한 번 = 옛 값
 * Q3 코인 — 머리 [슬라이드] = 부품(S13 뒤 산다 · 회전 칸 stk-rot-num) · 몸 옛 그대로(stk-coin-x/y) · X 입력 → 같은 키(data-x) · ⌘Z 한 번 · 바이트 무변
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    try { localStorage.removeItem('goditor.rotSlideMode'); } catch (_) {}
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sec1" style="position:relative;height:420px"><div class="section-hitzone"></div><div class="section-inner" id="inner1"></div></div>');
    window.rebindAll?.();
  });
  return errs;
}
const type = (page, sel, v) => page.evaluate(([sel, v]) => { const i = document.querySelector(sel); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, v]);
const posBody = (page, xId) => page.evaluate((xId) => {
  const sec = document.querySelector('#panel-right .prop-section[data-sec="position"]'), x = document.getElementById(xId);
  return { inPos: !!(sec && x && sec.contains(x)), xyLabel: [...(sec?.querySelectorAll('.prop-field-label[data-pos-xy], .lrow[data-rid="position"] .labtxt') || [])].some((l) => l.textContent.trim() === 'Position'),   /* ★기대 바뀜(dstd 켬 · section-position@main 줄 위 라벨 @lbl-position) */
      // ★기대 바뀜(323 POSITION-XY-LABEL-RENAME-01 · 현빈 11577 — 옛 «X / Y»)
    flowRow: !!x?.closest('[data-pos-flow="1"]'), disabled: !!x && (x.disabled || x.getAttribute('aria-disabled') === 'true'), tip: x?.title || '', value: x?.value ?? null };
}, xId);

async function addText(page) {
  await page.evaluate(() => {
    document.getElementById('sec1').classList.add('selected');
    const was = new Set(document.querySelectorAll('.frame-block[data-text-frame]')); window.addTextBlock('body');
    const tf = [...document.querySelectorAll('.frame-block[data-text-frame]')].find((e) => !was.has(e)); tf.id = 'tfQ';
    const tb = tf.querySelector('.text-block'); window.deselectAll?.(); window.selectBlock?.(tb.id || tf.id); window.showTextProperties(tb); window.clearHistory?.();
  });
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await page.waitForSelector('#txt-x-number');
}

test('Q1 흐름 안 텍스트 — Position 몸 = 부품(X / Y 라벨 · 흐름 줄 disabled + 툴팁) · 바이트 무변', async ({ page }) => {
  const errs = await scene(page); await addText(page);
  const h = await page.evaluate(() => window.getSerializedCanvas());
  const r = await posBody(page, 'txt-x-number');
  expect(r, '★부품 몸(흐름)').toMatchObject({ inPos: true, xyLabel: true, disabled: false, value: '0' });   /* ★기대 바뀜(dstd 켬 · 표준 X·Y 칸은 옛 data-pos-flow 줄 밖 · 흐름 X/Y 활성·값 = 그대로 잼) */
    // ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y 활성 · 값 = 흐름 자리(글 = 0) · 현빈 13121·13264·13320 · pos db2e0a850)
  expect(r.tip, '★«흐름이라 못 씀» 막힘 툴팁 걷힘').not.toMatch(/흐름 안 블럭은 자리가 흐름으로/);
  await page.evaluate(() => window.showTextProperties(document.querySelector('#tfQ .text-block')));
  expect(await page.evaluate(() => window.getSerializedCanvas()) === h, '★패널 다시 열어도 저장 바이트 무변').toBe(true);
  expect(errs).toEqual([]);
});

test('Q2 떠 있는 텍스트 — X = offsetX · 40 → 같은 키 · ⌘Z 한 번', async ({ page }) => {
  const errs = await scene(page); await addText(page);
  await page.click('#txt-overlay-toggle');
  await expect.poll(() => posBody(page, 'txt-x-number').then((r) => [r.disabled, r.xyLabel])).toEqual([false, true]);   /* ★기대 바뀜(dstd 켬 · flowRow = 옛 줄 꼴) */
 
  const off = () => page.evaluate(() => document.getElementById('tfQ').dataset.offsetX ?? null);
  const before = await off();
  expect((await posBody(page, 'txt-x-number')).value, '★X 칸 = offsetX').toBe(String(parseInt(before) || 0));
  await page.evaluate(() => window.clearHistory?.());
  await type(page, '#txt-x-number', 40);
  expect(await off(), '★같은 키 dataset.offsetX').toBe('40');
  await page.evaluate(() => window.undo());
  await expect.poll(off, '★⌘Z 한 번 = 옛 값').toBe(before);
  expect(errs).toEqual([]);
});

test('Q3 코인 — 머리 슬라이드 = 부품(disabled) · 몸 옛 칸 · X → data-x · ⌘Z 한 번 · 바이트 무변', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => {
    const b = window.makeStickerBlock({ shape: 'coin', seed: 201, coinTilt: 60, coinDir: 0, x: 120, y: 80 }); b.id = 'coinQ';
    document.getElementById('sec1').appendChild(b); window.bindStickerSelect?.(b);
    window.deselectAll?.(); window.selectBlock?.('coinQ'); window.showStickerProperties(b); window.clearHistory?.();
  });
  await page.waitForSelector('#stk-coin-x');
  const h = await page.evaluate(() => window.getSerializedCanvas());
  /* ★기대 바뀜(rpqa asks S13 g2#12 · 탑 261128) — 코인도 Rotation 칸(stk-rot-num · 원·사각·글·아이콘 스티커와 같은 부품)이 생겨 슬라이드 = 같은 부품 id stk-rot-slide · 산다 · X/Y 몸 그대로 */
  const head = await page.evaluate(() => { const s = document.getElementById('stk-rot-slide'), sec = document.querySelector('#panel-right .prop-section[data-sec="position"]');
    return { slide: !!s, inHead: !!s?.closest('.prop-sec-head') && !!sec?.contains(s), disabled: !!s?.disabled, part: s?.dataset.part ?? null, x: !!sec?.contains(document.getElementById('stk-coin-x')), rot: !!sec?.contains(document.getElementById('stk-rot-num')) }; });
  expect(head, '★머리 슬라이드 0 · 몸 = 옛 X 칸 + 회전 칸').toEqual({ slide: false, inHead: false, disabled: false, part: null, x: true, rot: true });   // ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y 활성 · 값 = 흐름 자리(글 = 0) · 현빈 13121·13264·13320 · pos db2e0a850)
  expect(await page.evaluate(() => window.getSerializedCanvas()) === h, '★패널 열어도 저장 바이트 무변').toBe(true);
  const dx = () => page.evaluate(() => document.getElementById('coinQ').dataset.x ?? null);
  const before = await dx();
  await type(page, '#stk-coin-x', 150);
  expect(await dx(), '★같은 키 data-x').toBe('150');
  await page.evaluate(() => window.undo());
  await expect.poll(dx, '★⌘Z 한 번 = 옛 값').toBe(before);
  expect(errs).toEqual([]);
});
