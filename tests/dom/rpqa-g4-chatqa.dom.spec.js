/* rpqa-g4-chatqa.dom.spec.js — 0.9.14 우측패널 검수 g4 · lane chatqa (시트 257·260·262·263)
 *   #1  chat — noHit 안내 문장이 패널 prop-hint 줄로 늘 보이지 않는다 · data-sec 없는 절 0 ([지킴] 바닥 55868e2ef 초록 = 공용 S7 이 이미 고침)
 *   #10 chat — Fill 절에 라벨 왼쪽 손짠 줄(.prop-row > .prop-label) 0 · «우측 배경» = 라벨 위(.prop-field-label) · 칸 id·키 그대로 Fill 안
 *   #12 qa  — 티켓·제목·판정 = special «Ticket» · Templates 절 안에 정보 줄 0 ([지킴] 바닥 초록 = B16 fa7b20637 이 이미 고침)
 *   #13 qa  — 항목 없으면 «Checklist» 절째 없음(빈 절 0) · 항목 있으면 절 + 줄
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=list tests/dom/rpqa-g4-chatqa.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.deselectAll?.(); window.selectSection(c.querySelector('.section-block')); });
  return errs;
}
const chat = (page) => page.evaluate(() => {
  window.addChatBlock({ messages: [1, 2, 3].map((i) => ({ text: '메시지' + i, align: i % 2 ? 'left' : 'right' })) });
  const b = document.querySelector('.chat-block'); window.deselectAll?.(); return b.id;
});
const qa = (page, items) => page.evaluate((items) => {
  const before = new Set(document.querySelectorAll('.qa-block')); window.addQABlock(items ? { items } : {});
  const b = [...document.querySelectorAll('.qa-block')].find((x) => !before.has(x));
  delete b.dataset.feedback; window.selectBlock(b.id); window.showQAProperties(b); return b.id;
}, items);
const titles = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section')].filter((s) => s.offsetParent).map((s) => s.querySelector('.prop-sec-title-text')?.textContent.trim() || ''));

test('#1 chat noHit — 안내 문장 prop-hint 줄 0 · data-sec 없는 보이는 절 0 ([지킴])', async ({ page }) => {
  const errs = await scene(page);
  const id = await chat(page);
  const r0 = await waitStableRect(page, `#${id} .chb-btext[data-msg-idx="1"]`); await page.mouse.click(r0.cx, r0.cy);
  await page.waitForFunction(() => /한 번 더 누르면/.test(document.querySelector('#panel-right .prop-block-label')?.title || ''));
  const r = await page.evaluate(() => ({
    hint: [...document.querySelectorAll('#panel-right .prop-hint')].filter((h) => h.offsetParent && /한 번 더 누르면/.test(h.textContent)).length,
    noSec: [...document.querySelectorAll('#panel-right .panel-body > *')].filter((e) => e.offsetParent && /한 번 더 누르면/.test(e.textContent) && !e.closest('[data-sec]')).length,
  }));
  expect(r).toEqual({ hint: 0, noSec: 0 });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('#10 chat Fill — 손짠 줄 0 · 우측 배경 = 라벨 위 · 칸 Fill 안', async ({ page }) => {
  const errs = await scene(page);
  const id = await chat(page);
  await page.evaluate((id) => { window.selectBlock(id); }, id);
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"]', { state: 'attached' });
  const r = await page.evaluate(() => {
    const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
    const lab = [...f.querySelectorAll('.prop-field-label')].find((e) => e.textContent.trim() === 'Right fill'   /* 426행(8e6fd9413) 낱말 영어 */);
    const hex = document.getElementById('chb-bg-right-hex');
    return {
      rowsNoPart: [...f.querySelectorAll('.prop-row')].filter((row) => row.querySelector(':scope > .prop-label') && !row.closest('[data-part]')).length,
      labelAbove: !!lab && !!hex && lab.getBoundingClientRect().bottom <= hex.getBoundingClientRect().top + 1,
      inFill: f.contains(hex),
      left: !!document.getElementById('chb-bg-left-hex')?.closest('.ui-fill-layer'),
    };
  });
  expect(r).toEqual({ rowsNoPart: 0, labelAbove: true, inFill: true, left: true });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('#12 qa — 티켓 = special Ticket · Templates 안 정보 줄 0 ([지킴])', async ({ page }) => {
  const errs = await scene(page);
  await qa(page, [{ text: '하나' }]);
  const r = await page.evaluate(() => {
    const secs = [...document.querySelectorAll('#panel-right .prop-section')];
    const tk = secs.find((s) => s.querySelector('.prop-sec-title-text')?.textContent.trim() === 'Ticket');
    const tp = secs.find((s) => s.dataset.sec === 'template');
    return { ticket: tk?.dataset.sec || null, tplInfo: tp ? /티켓|판정/.test(tp.textContent) : null };
  });
  expect(r).toEqual({ ticket: 'special', tplInfo: false });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('#13 qa — 항목 없으면 Checklist 절 없음 · 있으면 절 + 줄', async ({ page }) => {
  const errs = await scene(page);
  /* ★기대 바뀜(⑥ ea9db622a · MISSING-⑥:138 · 13590 — prop-qa special «Checklist» = Component 탭 절) → Component 보기에서 셈 */
  const compOn = () => page.evaluate(() => document.querySelector('#panel-right .panel-body')?.getAttribute('data-rp-view'));   // 지디 리뷰 ③ — 탭 흐려 rpTab 무동작이면 «없음» 이 공짜 초록 → 세기 전 Component 보기 단언
  await qa(page, null); await rpTab(page, 'component');
  expect(await compOn(), '[전제] 빈 qa — Component 보기 켜짐').toBe('component');
  expect(await titles(page)).not.toContain('Checklist');
  await qa(page, [{ text: '하나' }, { text: '둘' }]); await rpTab(page, 'component');
  expect(await compOn(), '[전제] 항목 qa — Component 보기 켜짐').toBe('component');
  expect(await titles(page)).toContain('Checklist');
  const rows = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section')].find((s) => s.querySelector('.prop-sec-title-text')?.textContent.trim() === 'Checklist').querySelectorAll('.prop-row').length);
  expect(rows).toBe(2);
  expect(errs, errs.join('\n')).toEqual([]);
});
