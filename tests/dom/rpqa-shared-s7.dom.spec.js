/* rpqa-shared-s7.dom.spec.js — 0.9.14 우측패널 검수 공용 S7(탑 판정 GO · g1 typo#15 · g4#1)
 *   S7 줄 안 고른(noHit) 줄 주인 패널 — 줄바 절 = 힌트 한 줄뿐(prop-hint «…한 번 더 누르면…») → 줄바 절 안 그림(현빈 t2-05 그리드 꼴)
 *         같은 문장 = 블럭 이름줄(.prop-block-label) title · 줄 고른 상태 줄바는 그대로
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s7.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function chat(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    window.addChatBlock({ messages: [1, 2, 3].map((i) => ({ text: '메시지' + i, align: i % 2 ? 'left' : 'right' })) });
    window.deselectAll?.(); return document.querySelector('.chat-block').id;
  });
  return { errs, id };
}
const click = async (page, sel) => { const r = await waitStableRect(page, sel); await page.mouse.click(r.cx, r.cy); };   // 고정 대기 0(W3) — 누른 뒤는 부르는 쪽이 조건으로 기다림
const TITLE = '메시지를 한 번 더 누르면 줄 편집 · 줄을 두 번 누르면 글자 편집';
const waitTitle = (page) => page.waitForFunction((t) => document.querySelector('#panel-right .prop-block-label')?.title === t, TITLE);
const read = (page) => page.evaluate(() => ({
  bar: document.querySelectorAll('#ln-line-panel [data-scope="line"]').length,
  hint: [...document.querySelectorAll('#panel-right .prop-hint')].some((h) => /한 번 더 누르면/.test(h.textContent)),
  title: document.querySelector('#panel-right .prop-block-label')?.title || '',
  add: !!document.getElementById('grd-line-add-kind'),
}));

test('S7 noHit 챗 — 줄바 절 없음 · 같은 문장 = 블럭 이름줄 title', async ({ page }) => {
  const { errs, id } = await chat(page);
  await click(page, `#${id} .chb-btext[data-msg-idx="1"]`);
  await waitTitle(page);
  const r = await read(page);
  console.log('S7', JSON.stringify(r));
  expect(r.hint, '★힌트 줄 걷음').toBe(false);
  expect(r.bar, '★noHit 줄바 절 안 그림(t2-05 꼴)').toBe(0);
  expect(r.title, '★같은 문장 = 블럭 이름줄 title').toBe(TITLE);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S7 [지킴] 메시지 고른 뒤 줄바 그대로(＋ 줄 추가) · title 걷힘', async ({ page }) => {
  const { errs, id } = await chat(page);
  await click(page, `#${id} .chb-btext[data-msg-idx="1"]`);
  await waitTitle(page);
  await click(page, `#${id} .chb-btext[data-msg-idx="1"]`);
  await page.waitForFunction(() => !!document.getElementById('grd-line-add-kind'));
  const r = await read(page);
  expect(r.add, '＋ 줄 추가').toBe(true);
  expect(r.bar).toBeGreaterThan(0);
  expect(r.title).toBe('');
  expect(errs, errs.join('\n')).toEqual([]);
});
