/* rp-289-chain-dim-no-text-f4 — #289 HF09141-CHAIN-DIM-NO-TEXT-01 빨(지디 판 261217 «흐림» · 176 규약 = aria-disabled + 까닭 title · 누름 = 값 바꿈 0 · 탑 배치 ASSIGN-JUDGE15 · 바탕 train 287194b3d · 앱 0 · 고칠 손 s0fill)
 *   원문 = 미카사 QA-HF09141-CHAIN-e9c3bebc5 ②③ — 글 없는 블럭에서 «Also align text» 사슬이 산 채로 눌림(할 일 0)
 *   지디 낱말 판 → s0fill 고름(탑 261217): 흐림 title = «Can't change when the block has no text»(공용 상수 하나 · 8910 에 이 사슬 흐림 글 0 · 그리드 칸 사슬 «Can't change when the target is a cell» 꼴)
 *   R14 · R22 [빨] 에셋 · 사각형 = 보이는 사슬 다 흐림 + 까닭 · 누름 = ALIGN_TEXT_CHAIN 그대로 (지금 = Position 흐름 정렬 줄 끝 사슬 산 채 · _helpers.js floatAlignRowHTML chain 기본 true)
 *   R39 · R55 [빨] Buzz · duo(안 .text-block 0) = 정렬 «자식» 모드 사슬 흐림 + 까닭 · 누름 값 바꿈 0
 *   K04 [대조] 04 글 = 사슬 산 채 · 누름 = 켬/끔 바뀜 (글 있는 블럭 무변) · K48 [대조] 48 배너(안 글 블럭) 자식 모드 = 산 채 · 바뀜
 *   ⓘ 덧(39 첫 부팅 «켜진 채 흐림» · AFTER:34)은 판 없음 → 단언 0 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const LIVE_TITLE = 'Also align text — horizontal align also sets Text alignment on text blocks (vertical stays separate)';   // _helpers.js ALSO_ALIGN_TEXT.title
const WHY = "Can't change when the block has no text";   // s0fill 고른 공용 흐림 글(탑 261217)
const VIS = '#panel-right [data-align-text-chain]';
const chains = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((x) => x.offsetParent).map((x) => ({ dis: x.getAttribute('aria-disabled'), title: x.getAttribute('title') || '' })), VIS);
const onNow = (page) => page.evaluate(() => window.ALIGN_TEXT_CHAIN.on);
const kids = (page) => page.evaluate(() => { const id = document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.getAttribute('data-copy-id'); const b = id && document.getElementById(id); return b ? b.querySelectorAll('.text-block').length : -1; });
async function clickFirst(page) { const h = await page.evaluateHandle((sel) => [...document.querySelectorAll(sel)].find((x) => x.offsetParent), VIS); await h.asElement().click({ force: true }); }   // 흐린 사슬(aria-disabled=true)도 진짜 누름 — Playwright 는 aria-disabled 를 «안 켜짐»으로 봐 30초 기다림(s0fill 85dad64bb R14) · 단언(누름 값 바꿈 0) 그대로
async function open(page, add, cls, child) {
  const errs = await openBlock(page, add, cls); await rpTab(page, 'design');
  if (child) {
    const tv = page.locator('#panel-right [data-align-target-v="child"]');
    await expect(tv, '[전제] 정렬 줄 끝 «자식» 토글 있음').toHaveCount(1);
    await tv.click();
    await expect(page.locator('#panel-right [data-align-target-box] > [data-float-align-row="child"]'), '[전제] 자식 모드 줄').toHaveCount(1);
  }
  const c = await chains(page);
  expect(c.length, `[전제] 보이는 사슬 ≥1(${JSON.stringify(c)})`).toBeGreaterThan(0);
  const a = await onNow(page); await clickFirst(page); const b = await onNow(page);
  return { errs, c, a, b, k: await kids(page) };
}
const DIMMED = (c) => c.map((x) => [x.dis, x.title]);
for (const [nn, add, cls, child] of [['14', "addAssetBlock('standard')", 'asset-block', false], ['22', "addShapeBlock('rectangle')", 'shape-block', false],
  ['39', 'addBuzzBlock()', 'frame-block', true], ['55', 'addDuoBlock()', 'grid-block', true]]) {
  test(`R${nn} [빨] #289 글 없는 ${nn}${child ? ' 자식 모드' : ''} «Also align text» 사슬 = 흐림 + 까닭 · 누름 값 바꿈 0`, async ({ page }) => {
    const { errs, c, a, b, k } = await open(page, add, cls, child);
    expect(k, `[전제] ${nn} 안 .text-block 0`).toBe(0);
    expect(DIMMED(c), `#289 ${nn} 사슬 흐림 + 까닭 title(지금 ${JSON.stringify(c)})`).toEqual(c.map(() => ['true', WHY]));
    expect(b, `#289 ${nn} 흐린 사슬 누름 = ALIGN_TEXT_CHAIN 그대로(앞 ${a} → 뒤 ${b})`).toBe(a);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
for (const [nn, add, cls, child] of [['04', "addTextBlock('body')", 'text-block', false], ['48', 'addBannerBlock()', 'frame-block', true]]) {
  test(`K${nn} [대조] 글 있는 ${nn}${child ? ' 자식 모드' : ''} 사슬 = 산 채 · 누름 = 켬/끔 바뀜(무변)`, async ({ page }) => {
    const { errs, c, a, b, k } = await open(page, add, cls, child);
    if (child) expect(k, `[전제] ${nn} 안 .text-block ≥1`).toBeGreaterThan(0);
    expect(c[0].dis, `[대조] ${nn} 사슬 산 채(${JSON.stringify(c)})`).toBeNull();
    expect(b, `[대조] ${nn} 사슬 누름 = 켬/끔 바뀜`).toBe(!a);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
