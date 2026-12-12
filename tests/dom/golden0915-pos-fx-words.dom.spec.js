/* golden0915-pos-fx-words.dom.spec.js — 0.9.15 정답지: Effects 값·카드 머리 «반사·그림자» → 영어(지디 261213 00:2x ② · 만든 손 ≠ 시험 손 · 고침 = 네갭)
 *   ★지금 앱(train d87239cbc)엔 빨이 맞음(시험 먼저 · 앱 손 0) · 근거 GRADE-S1-16-30-미카사 16 «고르개 값 «반사»·«그림자» = 한글» · CMP-S1-S1c-미카사 Effects 덧
 *   낱말: 그림자 = «Drop shadow»(8910 effects 시안 Figma 낱말 · S1-add 0959a2eec Effects 머리 같음) · 반사 = «Reflection»(★짐작 — 8910 effects_v1.11 에 영어 없음 · S1-add 6def9519a 법 «표에 없는 것 = 같은 꼴 영어 이름»)
 *   자리 = js/effects-registry.js 고르개 option(t.label) + js/effects-shadow.js·effects-reflect.js 카드 머리 .prop-cell-card-title · 장면 = 프레임(prefix ss) · 나머지 일곱 이름 = S1-add 몫(셈 밖) */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const WANT = { shadow: 'Drop shadow', reflect: 'Reflection' };

test('FX1 프레임 Effects 고르개 값 — 그림자 = Drop shadow · 반사 = Reflection', async ({ page }) => {
  const errs = await openBlock(page, 'window.addFrameBlock()', 'frame-block');
  await rpTab(page, 'design');
  const opt = await page.evaluate(() => Object.fromEntries([...(document.getElementById('ss-fx-add')?.options || [])].map((o) => [o.value, o.textContent.trim()])));
  expect(Object.keys(opt), '[전제] #ss-fx-add 고르개에 shadow·reflect 있음').toEqual(expect.arrayContaining(['shadow', 'reflect']));
  for (const [k, w] of Object.entries(WANT)) expect.soft(opt[k], `★고르개 값 ${k} = ${w}`).toBe(w);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('FX2 프레임 Effects 카드 머리 — 붙인 그림자 = Drop shadow · 반사 = Reflection', async ({ page }) => {
  const errs = await openBlock(page, 'window.addFrameBlock()', 'frame-block');
  await rpTab(page, 'design');
  for (const k of Object.keys(WANT)) {   // 앱 배선 그대로: 고르개 change → addKey(k) → 패널 다시 그림
    await page.evaluate((k) => { const s = document.getElementById('ss-fx-add'); s.value = k; s.dispatchEvent(new Event('change', { bubbles: true })); }, k);
    await expect.poll(() => page.evaluate((k) => !!document.querySelector(`#panel-right .prop-cell-card[data-fx-type="${k}"]`), k), { message: `[전제] ${k} 카드 붙음` }).toBe(true);
  }
  const head = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#panel-right .prop-cell-card[data-fx-type]')].map((c) => [c.dataset.fxType, c.querySelector('.prop-cell-card-title')?.textContent.trim()])));
  for (const [k, w] of Object.entries(WANT)) expect.soft(head[k], `★카드 머리 ${k} = ${w}`).toBe(w);
  expect(errs, errs.join(' | ')).toEqual([]);
});
