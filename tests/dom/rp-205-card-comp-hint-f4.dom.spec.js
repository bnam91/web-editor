/* rp-205-card-comp-hint-f4 — #205 T1-15360-6-1 빨(범위 T 게이트 · 탑 261217 · 실앱 intel-미카사3 ◑ scope-train-7 s205-component · 바탕 train b42d2846b · 앱 0 · 고칠 손 f7)
 *   원문: 카드 prop-hint 없애기(뜻은 체크 title) — Design 쪽은 됨(cvb-fullbleed · cvb-imgbg title) · Component 탭 «Add rows with ＋ on the canvas. Double-click to edit.» 남음(prop-simple-card.js:425)
 *   R1 [빨] 31 카드 Component 탭 = 보이는 .prop-hint 0 · 그 글이 화면 글로 안 보임(뜻은 title 로 · 자리는 고칠 손 몫 → 단언 = «패널 어딘가 title 에 Add rows with ＋» 만)
 *   K1 [대조] 31 카드 Design 탭 = .prop-hint 0(이미 됨) · Component 탭 Cards 라벨 있음(장면 살아 있음) */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const HINT = 'Add rows with ＋ on the canvas';
const look = (page) => page.evaluate((HINT) => {
  const p = document.getElementById('panel-right'), vis = (e) => !!e.offsetParent;
  return { hints: [...p.querySelectorAll('.prop-hint')].filter(vis).map((e) => e.textContent.trim()), shown: [...p.querySelectorAll('*')].filter(vis).some((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.includes(HINT))),
    inTitle: [...p.querySelectorAll('[title]')].some((e) => e.title.includes(HINT)), cards: [...p.querySelectorAll('.prop-field-label')].filter(vis).some((e) => /^Cards \d+/.test(e.textContent.trim())) };
}, HINT);
test('R1 [빨] #205 31 카드 Component 탭 = prop-hint 0 · «Add rows…» 화면 글 0 · 뜻 = title', async ({ page }) => {
  const errs = await openBlock(page, 'addCanvasBlock()', 'canvas-block'); await rpTab(page, 'component');
  const r = await look(page);
  expect(r.cards, `[전제] Component 탭 Cards 라벨(${JSON.stringify(r)})`).toBe(true);
  expect([r.hints, r.shown, r.inTitle], `#205 Component 탭 힌트(지금 ${JSON.stringify(r)})`).toEqual([[], false, true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('K1 [대조] 31 카드 Design 탭 = prop-hint 0(이미 됨)', async ({ page }) => {
  const errs = await openBlock(page, 'addCanvasBlock()', 'canvas-block'); await rpTab(page, 'design');
  expect((await look(page)).hints, '[대조] Design 탭 prop-hint').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
