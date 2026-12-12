/* golden0915-f4-shape-words.dom.spec.js — 0.9.15 정답지 «train 에 아직 없는 낱말» 22·25 몫(f4 · 지디 261213 01:0x · 빈 낱말 38 임자표 EMPTY-WORDS-38-f4 d6fb1c27)
 *   ★지금 앱엔 빨이 맞음(시험 먼저 · 앱 손 0) · 나눔 = f4 22·25 / f5 27·68 · 같은 파일 두 손 0(pos golden0915-pos-shape 손 0)
 *   정본 = srv ctgt 22 cae194c3 · 25 08aa14f0 (11 열 «옛» → «새» · ★짐작 낱말 = 지디 V 거리)
 *   장면 닿는 줄만: 22:26 · 25:6 · 25:9 · 25:24·25 · 25:27 · ★별 낱말(22·25:6 «Clear star color» · :12 «Star N» · «Only star N …») = 별 고름 장면 = 27 몫(f5) · 22:6·:9 원 낱말 = 사각엔 그 줄 없음 → 25 장면으로 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const PAD_WHY = 'Shapes have no padding — set size with W·H';
const titled = (page, sec, t) => page.evaluate(([sec, t]) => [...document.querySelectorAll(`#panel-right .prop-section[data-sec="${sec}"] [title]`)].filter((e) => e.getAttribute('title') === t).map((e) => ({ dis: e.getAttribute('aria-disabled') === 'true', nat: e.disabled === true })), [sec, t]);
const koTitles = (page, sec) => page.evaluate((sec) => [...document.querySelectorAll(`#panel-right .prop-section[data-sec="${sec}"] [title], #panel-right .prop-section[data-sec="${sec}"] [aria-label]`)].flatMap((e) => [e.getAttribute('title'), e.getAttribute('aria-label')]).filter((t) => t && /[가-힣]/.test(t)), sec);

for (const [nn, kind] of [['22', 'rectangle'], ['25', 'ellipse']]) {
  test(`W${nn}a shape-${kind} ctgt:${nn === '22' ? 26 : 27} — Design Padding 흐림 까닭 = «${PAD_WHY}»(aria-disabled · native disabled 0) · 한글 title 0`, async ({ page }) => {
    await openBlock(page, `addShapeBlock('${kind}')`, 'shape-block'); await rpTab(page, 'design'); await raf(page);
    const got = await titled(page, 'padding', PAD_WHY);
    expect.soft(got.length, `★${nn} Padding 까닭 title «${PAD_WHY}»`).toBeGreaterThan(0);
    expect.soft(got.every((x) => x.dis), `★${nn} 까닭 단 칸 = aria-disabled`).toBe(true);
    expect.soft(got.some((x) => x.nat), `★${nn} native disabled 0(막힘 = aria-disabled)`).toBe(false);
    expect.soft(await koTitles(page, 'padding'), `★${nn} Padding 절 title·aria 한글 0`).toEqual([]);
  });
}

test('W25b shape-ellipse ctgt:9 · 6 — 원 둘 = Fill 에 «Circle 1» · «Circle 2» 색 줄 + 지우기 = 줄 끝 슬롯 «Clear circle colors»', async ({ page }) => {
  await openBlock(page, "addShapeBlock('ellipse')", 'shape-block'); await rpTab(page, 'component');
  const c = page.locator('#shape-ellipse-count-num');
  expect(await c.count(), '[전제] #shape-ellipse-count-num 있음').toBe(1);
  await c.fill('2'); await c.press('Enter'); await raf(page);
  await rpTab(page, 'design'); await raf(page);
  const labs = await page.evaluate(() => [0, 1].map((i) => document.querySelector(`#shape-ellipse-c${i}-row .prop-label`)?.textContent.trim() ?? null));
  expect.soft(labs, '★25:9 원마다 색 줄 라벨 «Circle N»(옛 «N번 원»)').toEqual(['Circle 1', 'Circle 2']);
  const rs = await page.evaluate(() => { const e = document.getElementById('shape-ellipse-colors-reset'); if (!e) return null;
    return { t: e.getAttribute('title'), a: e.getAttribute('aria-label'), slot: e.dataset.part, txt: e.textContent.replace(/\s+/g, ' ').trim(), inFill: !!e.closest('#panel-right .prop-section[data-sec="fill"]') }; });
  expect.soft(rs, '★25:6 #shape-ellipse-colors-reset 있음').not.toBeNull();
  if (rs) {
    expect.soft(rs.t, '★25:6 title «Clear circle colors»(옛 단추 글 «개별 색 지우기»)').toBe('Clear circle colors');
    expect.soft(rs.slot, '★25:6 넓은 글 단추 → 줄 끝 슬롯 ↺(data-part=end-slot)').toBe('end-slot');
    expect.soft(rs.txt, '★25:6 보이는 단추 글 0(아이콘)').toBe('');
    expect.soft(rs.inFill, '★25:6 Fill 절 안').toBe(true);
  }
  expect.soft(await koTitles(page, 'fill'), '★25 Fill 절 title·aria 한글 0').toEqual([]);
});

test('W25c shape-ellipse ctgt:25 — Offset Path Join 흐림 까닭 = «Circles have no corners»(aria-disabled · native 0)', async ({ page }) => {
  await openBlock(page, "addShapeBlock('ellipse')", 'shape-block'); await rpTab(page, 'component'); await raf(page);
  const j = await page.evaluate(() => { const e = document.getElementById('shape-offset-join'); return e && { t: e.getAttribute('title'), dis: e.getAttribute('aria-disabled'), nat: e.disabled === true }; });
  expect.soft(j, '★25:25 #shape-offset-join 있음').not.toBeNull();
  if (j) expect.soft([j.t, j.dis, j.nat], '★25:25 title «Circles have no corners»(옛 «원은 모서리 종류가 없어요») · aria-disabled · native disabled 0').toEqual(['Circles have no corners', 'true', false]);
});

test('W22c shape-rectangle ctgt:24 — [지킴] 사각 Join = 막힘 0(원 까닭 안 붙음)', async ({ page }) => {
  await openBlock(page, "addShapeBlock('rectangle')", 'shape-block'); await rpTab(page, 'component'); await raf(page);
  const j = await page.evaluate(() => { const e = document.getElementById('shape-offset-join'); return e && [e.getAttribute('aria-disabled') === 'true' || e.disabled === true, e.getAttribute('title')]; });
  expect.soft(j && j[0], '★22:24 사각 #shape-offset-join 막힘 0').toBe(false);
  expect.soft(j && j[1], '★22:24 사각 Join 에 «Circles have no corners» 0').not.toBe('Circles have no corners');
});
