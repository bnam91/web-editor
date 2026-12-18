/* _align-child.js — 0.9.14.1(현빈 15545·15551 · 지디 판 · 탑 «옛 정렬 DOM 길만 갈음») 공용 도움
 *   «안의 블럭 정렬» = Position 정렬 줄 끝 토글 [data-align-target-v="child"] 진짜 누름 → 줄 [data-float-align-row="child"] 그 칸 진짜 누름(page.mouse · 맞힌 요소 단언)
 *   옛 #ss-align-* · 그리드 #grd-halign-group/#grd-valign-group = 숨은 릴레이(같은 값 길 · overlay-float.js _INNER_TARGET) → 시험은 새 줄을 누름
 *   토글 없는 자리(noSelf · 섹션 · 떠 있는 프레임 · 그리드 칸) = 줄이 처음부터 child → 토글 누름 건너뜀 */
const { expect } = require('@playwright/test');
const { waitStableRect, openPos } = require('./_root-harness.js');
const { clickAt } = require('./_click-at.js');

const CHILD_ROW = '#panel-right [data-float-align-row="child"]';
const TOGGLE = '#panel-right [data-align-target-v="child"]';
/* 옛 이름 → 칸(l c r t m b) — 옛 시험의 단추 id 를 그대로 넘겨도 됨 */
const KEY = { 'ss-align-left': 'l', 'ss-align-hcenter': 'c', 'ss-align-right': 'r', 'ss-align-top': 't', 'ss-align-vcenter': 'm', 'ss-align-bottom': 'b',
  left: 'l', center: 'c', right: 'r', top: 't', middle: 'm', bottom: 'b' };
const key = (v) => KEY[v] || v;
const childBtn = (v) => `${CHILD_ROW} [data-float-align="${key(v)}"]`;

async function pressAt(page, sel, label) {
  await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel);
  const b = await waitStableRect(page, sel);
  await clickAt(page, b.cx, b.cy, { sel }, { label });
}
/** 줄을 «안의 블럭 정렬»로(토글 있으면 진짜 누름 · 이미 child 거나 토글 없는 자리면 그대로) */
async function toChild(page) {
  await openPos(page);
  if (!(await page.locator(CHILD_ROW).count())) {
    await expect(page.locator(TOGGLE), '[전제] 줄 끝 «안의 블럭 정렬» 토글 하나').toHaveCount(1);
    await pressAt(page, TOGGLE, '토글 «안의 블럭 정렬»');
    await expect(page.locator(TOGGLE), '[전제] 토글 child 켜짐').toHaveAttribute('aria-pressed', 'true');
  }
  await expect(page.locator(CHILD_ROW), '[전제] «안의 블럭 정렬» 줄 보임').toBeVisible();
}
/** 줄을 «나 정렬»로 되돌림(이미 나면 그대로) — #302(잠정 0.9.16 · 뜻 바뀜): 나/자식 단추 둘 → 자식 단추 하나 on/off · «나» = 같은 단추 다시 눌러 끔 */
async function toSelf(page) {
  if (await page.locator(CHILD_ROW).count()) {
    await pressAt(page, TOGGLE, '토글 «안의 블럭 정렬» 끔(= 나)');
    await expect(page.locator(TOGGLE), '[전제] 토글 끔 = 나').toHaveAttribute('aria-pressed', 'false');
  }
  await expect(page.locator(CHILD_ROW), '[전제] «나 정렬» 줄(자식 줄 숨음)').toHaveCount(0);
}
/** childAlign(page, v) — v = 'l'|'c'|'r'|'t'|'m'|'b' 또는 옛 id('ss-align-left')·이름('left'·'top') */
async function childAlign(page, v, { chain } = {}) {
  await toChild(page);
  if (chain !== undefined) {   // 옛 #ss-align-* 길 = 글자 정렬 안 건드림 → 그 길과 같은 뜻을 재려면 chain:false(사슬 «Also align text» 진짜 누름으로 끔)
    const ch = `${CHILD_ROW} [data-align-text-chain]`;
    if ((await page.locator(ch).getAttribute('aria-pressed')) !== String(chain)) await pressAt(page, ch, `사슬 ${chain ? '켬' : '끔'}`);
    await expect(page.locator(ch), `[전제] 사슬 ${chain}`).toHaveAttribute('aria-pressed', String(chain));
  }
  await pressAt(page, childBtn(v), `«안의 블럭 정렬» ${key(v)}`);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}
/** 자식 줄에서 켜진 칸(.active) — 옛 #ss-align-* .active 자리 */
const childLit = (page, keys = 'lcr') => page.evaluate(([ROW, keys]) => [...keys].filter((k) => document.querySelector(`${ROW} [data-float-align="${k}"]`)?.classList.contains('active')), [CHILD_ROW, keys]);

module.exports = { CHILD_ROW, TOGGLE, childBtn, toChild, toSelf, childAlign, childLit };
