/* text-pad-indiv-366.dom.spec.js — 366 L(layout_v1.23) 글 패딩 = 표준 꼴: 한 줄[좌우 txt-ph · 상하 txt-pv] + Individual padding 엔드슬롯(txt-ph-chain)
 *   펼치면 왼(txt-pl)·위(txt-pt)·오른(txt-pr)·아래(txt-pb) · 판정(탑 · 지디 Q3 «값·저장·동작 같음이면 GO» 안 (가)): 위·아래 = 둘 다 상하 한 값(txt-pv)에 묶음 · 왼·오 = 옛 잠금 풂 그대로
 *   I1 처음(잠금) = 한 줄 [좌우 · 상하] + 엔드슬롯 «Individual padding»(aria-pressed=false) · 네 칸 안 보임 · 옛 줄(txt-ph-row · txt-pl-row) 없음
 *   I2 엔드슬롯 누름 = 펼침: 좌우·상하 칸 안 보임 · 왼·위·오른·아래 보임 · 저장 키 padXLinked '0'(옛 풂) · 왼·오 값 그대로 · 위·아래 = 상하 값
 *   I3 펼친 채 위 칸 고침 = 아래 칸·상하 값·글 위아래 패딩 같이 · 왼 고침 = 오른 그대로(풂)
 *   I4 다시 누름 = 접힘(잠금): 오른 = 왼(옛 잠금 동작) · padXLinked '1'
 *   I5 [지킴] 펼침/접힘 오가도(손 안 댐) 상하·좌우 값 · 저장 바이트 그대로
 *   I6 태그(06) = ★기대 바뀜(현빈 12768 Q4 (나)) 좌우 쪽(좌우 칸 · 왼·오 · 엔드슬롯)·상하 칸 다 보임 · 라벨 덧 0(옛 A8 = 좌우 쪽 숨김 · 상하 라벨 Padding)
 *   I8(태양 리뷰 ⓑ · 지디 → ★기대 바뀜 12768) 태그 + 풂 저장(padXLinked '0') = 보통 글과 같은 펼침(네 칸) · 라벨 덧 0 · 저장 키 그대로(옛 = 접힌 한 줄 꼴 + 라벨 «Padding»)
 *      · 펼친 본문 → 태그 바꿈 = 펼침 그대로 · 다시 본문 = 펼침 그대로
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/text-pad-indiv-366.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { pickTextKind } = require('./_text-kind.js');   // #364 ⓑ — 글 꼴 바꾸기 손(칩 누름 | select 고름 · f7 머지 뒤 칩 갈래 지움)
const { bootApp } = require('./_root-harness.js');
const { rpTab, showComp } = require('./_comp-tab.js');   // 차례 5 Component 틀 공용 도우미(Design 숨음 + Component 보이고 눌림 · 지디 C7 조건)
/* ★기대 바뀜(차례 5 · pos ad894f04b — Type 띠(kind) = Design 숨김 · Component 에서만): 타입 단추 = «Design 숨음 + Component 보이고 눌림» 단언 뒤 누름 → Design 으로 돌아옴(뒤 칸은 옛 길 그대로) */
const typeClick = async (page, sel) => { await (await showComp(page, sel, { what: `타입 단추 ${sel}` })).click(); await rpTab(page, 'design'); };

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, type = 'body') {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (type) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); window.selectSection(s); window.addTextBlock(type);
    const tb = [...document.querySelectorAll('#canvas .text-block')].pop(); tb.id = tb.id || 'tpI'; tb.style.paddingTop = '10px'; tb.style.paddingBottom = '10px'; tb.style.paddingLeft = '6px'; tb.style.paddingRight = '6px'; tb.dataset.padXLinked = '1'; tb.dataset.customPadL = '1'; tb.dataset.customPadR = '1';   // 저장본 꼴(잠금 동작이 다는 손댐 표시가 이미 있는 판 — I5 바이트 비교의 바탕)
    window.deselectAll(); }, type);
  await show(page);
  return errs;
}
const show = async (page) => { await page.evaluate(() => { const tb = [...document.querySelectorAll('#canvas .text-block')].pop(); window.deselectAll(); window.selectBlock?.(tb.id); window.showTextProperties(tb); }); await raf(page); };
const vis = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return !!(e && e.getClientRects().length); }, id);
const st = (page) => page.evaluate(() => { const tb = [...document.querySelectorAll('#canvas .text-block')].pop(), v = (id) => document.getElementById(id)?.value ?? null;
  return { pt: tb.style.paddingTop, pb: tb.style.paddingBottom, pl: tb.style.paddingLeft, pr: tb.style.paddingRight, linked: tb.dataset.padXLinked ?? null,
    pv: v('txt-pv-number'), ph: v('txt-ph-number'), l: v('txt-pl-number'), r: v('txt-pr-number'), t: v('txt-pt-number'), b: v('txt-pb-number'),
    btn: document.getElementById('txt-ph-chain')?.getAttribute('aria-pressed') ?? null, btnLabel: document.getElementById('txt-ph-chain')?.getAttribute('aria-label') ?? null }; });
const type = async (page, id, v) => { await page.fill(`#${id}`, String(v)); await page.press(`#${id}`, 'Enter'); await raf(page); };

test('I1 처음(잠금) = 한 줄 [좌우 · 상하] + Individual padding · 네 칸 안 보임', async ({ page }) => {
  const errs = await scene(page);
  const s = await st(page);
  console.log('[I1 실측]', JSON.stringify(s));
  expect([s.btnLabel, s.btn], '★엔드슬롯 = Individual padding · 처음 안 눌림(잠금)').toEqual(['Individual padding', 'false']);
  expect([await vis(page, 'txt-ph-number'), await vis(page, 'txt-pv-number')], '★한 줄 좌우·상하 보임').toEqual([true, true]);
  expect(await Promise.all(['txt-pl-number', 'txt-pt-number', 'txt-pr-number', 'txt-pb-number'].map((id) => vis(page, id))), '★네 칸 안 보임').toEqual([false, false, false, false]);
  expect(await page.evaluate(() => [!!document.getElementById('txt-ph-row'), !!document.getElementById('txt-pl-row')]), '★옛 줄 없음').toEqual([false, false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I2·I3·I4 펼침 = 네 칸 · 위·아래 = 상하 한 값 · 왼·오 = 풂 · 접힘 = 잠금(오른 = 왼)', async ({ page }) => {
  const errs = await scene(page);
  await page.click('#txt-ph-chain'); await raf(page);
  const s2 = await st(page);
  console.log('[I2 펼침]', JSON.stringify(s2));
  expect([s2.btn, s2.linked], '★펼침 = 눌림 · 저장 키 옛 풂').toEqual(['true', '0']);
  expect([await vis(page, 'txt-ph-number'), await vis(page, 'txt-pv-number')], '★펼침 = 좌우·상하 칸 안 보임').toEqual([false, false]);
  expect(await Promise.all(['txt-pl-number', 'txt-pt-number', 'txt-pr-number', 'txt-pb-number'].map((id) => vis(page, id))), '★네 칸 보임').toEqual([true, true, true, true]);
  expect([s2.l, s2.r, s2.t, s2.b], '★왼·오 값 그대로 · 위·아래 = 상하 값').toEqual(['6', '6', '10', '10']);
  await type(page, 'txt-pt-number', 14);
  const s3 = await st(page);
  expect([s3.t, s3.b, s3.pv, s3.pt, s3.pb], '★위 고침 = 아래·상하·글 위아래 같이').toEqual(['14', '14', '14', '14px', '14px']);
  await type(page, 'txt-pl-number', 20);
  const s3b = await st(page);
  expect([s3b.pl, s3b.pr], '★왼 고침 = 오른 그대로(풂)').toEqual(['20px', '6px']);
  await page.click('#txt-ph-chain'); await raf(page);
  const s4 = await st(page);
  console.log('[I4 접힘]', JSON.stringify(s4));
  expect([s4.btn, s4.linked, s4.pr, s4.ph], '★접힘 = 잠금 · 오른 = 왼(옛 잠금 동작)').toEqual(['false', '1', '20px', '20']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I5 [지킴] 펼침/접힘 오가도(손 안 댐) 값·저장 바이트 그대로', async ({ page }) => {
  const errs = await scene(page);
  const b0 = await page.evaluate(() => window.getSerializedCanvas()), s0 = await st(page);
  await page.click('#txt-ph-chain'); await raf(page);
  await page.click('#txt-ph-chain'); await raf(page);
  const s1 = await st(page), b1 = await page.evaluate(() => window.getSerializedCanvas());
  expect([s1.pt, s1.pb, s1.pl, s1.pr, s1.linked], '[지킴] 값 그대로').toEqual([s0.pt, s0.pb, s0.pl, s0.pr, s0.linked]);
  expect(b1 === b0, '[지킴] 저장 바이트 그대로').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I6 태그(06) = ★기대 바뀜(현빈 12768 Q4 (나)) 좌우 쪽 보임 · 상하 칸 보임(옛 A8 숨김 걷음)', async ({ page }) => {
  const errs = await scene(page, 'label');
  expect([await vis(page, 'txt-ph-number'), await vis(page, 'txt-ph-chain'), await vis(page, 'txt-pv-number')], '★태그 = 좌우 칸·엔드슬롯·상하 다 보임(보통 글과 같음)').toEqual([true, true, true]);   // ★기대 바뀜(12768) — 옛 [false, false, true](태그 = 좌우 칸·엔드슬롯 숨김)
  expect(await page.evaluate(() => document.getElementById('txt-pv-number')?.closest('.ui-s2-cell')?.querySelector(':scope > span')?.textContent ?? null), '★태그 상하 칸 라벨 덧 0(좌우 칸이 첫 칸 · 옛 A8 «Padding»)').toBe('');   // ★기대 바뀜(12768) — 옛 'Padding'
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ③(탑 관문 «더함도 잼») — 새 칸 위·아래가 상하 한 값에 묶인 것의 이력: 펼친 채 위 칸 한 번 고침 = 이력 한 칸 · ⌘Z 한 번 = 위·아래·상하·글 위아래 같이 되돌아감 */
test('I7 펼친 채 위 칸 고침 = 이력 한 칸 · ⌘Z 한 번 = 위·아래·상하 같이 되돌아감', async ({ page }) => {
  const errs = await scene(page);
  await page.click('#txt-ph-chain'); await raf(page);
  await page.evaluate(() => window.clearHistory?.());
  await type(page, 'txt-pt-number', 18);
  expect((await st(page)).pt, '[전제] 위 = 18').toBe('18px');
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page); await raf(page);
  const z = await page.evaluate(() => { const tb = [...document.querySelectorAll('#canvas .text-block')].pop(); return [tb.style.paddingTop, tb.style.paddingBottom, tb.dataset.padXLinked ?? null]; });
  console.log('[I7 ⌘Z]', JSON.stringify(z));
  expect(z, '★⌘Z 한 번 = 위·아래 같이 10 · 저장 키(풂) 그대로').toEqual(['10px', '10px', '0']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I8 태그 + 풂 저장 = ★기대 바뀜(현빈 12768 Q4 (나)) 보통 글과 같은 펼침(네 칸 · 라벨 덧 0) · 타입 바꿈 오감', async ({ page }) => {
  const errs = await scene(page);
  const lab = () => page.evaluate(() => document.getElementById('txt-pv-number')?.closest('.ui-s2-cell')?.querySelector(':scope > span')?.textContent ?? null);
  const four = () => Promise.all(['txt-pl-number', 'txt-pt-number', 'txt-pr-number', 'txt-pb-number'].map((id) => vis(page, id)));
  await page.click('#txt-ph-chain'); await raf(page);
  expect(await four(), '[전제] 본문 펼침 = 네 칸').toEqual([true, true, true, true]);
  await pickTextKind(page, 'tb-label'); await raf(page);
  const a = { pv: await vis(page, 'txt-pv-number'), four: await four(), lab: await lab(), linked: await page.evaluate(() => [...document.querySelectorAll('#canvas .text-block')].pop().dataset.padXLinked ?? null) };
  console.log('[I8 태그로]', JSON.stringify(a));
  expect(a, '★펼친 본문 → 태그 = 펼침 그대로(네 칸 · 상하 칸 안 보임 · 라벨 덧 0) · 저장 키 그대로').toEqual({ pv: false, four: [true, true, true, true], lab: '', linked: '0' });   // ★기대 바뀜(12768) — 옛 { pv: true, four: 넷 false, lab: 'Padding' }(태그 = 접힌 꼴)
  await show(page);
  const b = { pv: await vis(page, 'txt-pv-number'), four: await four(), lab: await lab() };
  console.log('[I8 다시 그림]', JSON.stringify(b));
  expect(b, '★태그 + 풂 저장 다시 그림 = 펼침(네 칸) · 라벨 덧 0').toEqual({ pv: false, four: [true, true, true, true], lab: '' });   // ★기대 바뀜(12768) — 옛 접힌 꼴 · 라벨 Padding
  await pickTextKind(page, 'tb-body'); await raf(page);
  const c = { four: await four(), pv: await vis(page, 'txt-pv-number'), lab: await lab(), btn: await vis(page, 'txt-ph-chain') };
  expect(c, '★다시 본문 = 펼침 돌아옴 · 상하 라벨 빈칸 · 단추 보임').toEqual({ four: [true, true, true, true], pv: false, lab: '', btn: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
