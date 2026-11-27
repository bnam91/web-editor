/* r18-w2-fill.dom.spec.js — 미카사 18판 220 · 채팅·그래프 Fill 절 = 표준 칠 줄(눈·−) (탑 워커 typo 261127)
 *   몸 색 칸(옛 id)이 .ui-fill[data-part=fill] › .ui-fill-layer 안 · 눈·− 단추가 보인다.
 *   눈 = 막힘(두 렌더러가 fillHidden 키를 안 읽는다 → 새 키 0 · 저장 무변) · − = 막힘 + 까닭 title(지울 뜻의 키 없음).
 *   나머지 부위 색 줄(옛 id)은 같은 Fill 절 안 그대로 · 색 쓰기 = 옛 키 그대로(왕복).
 * ★빨강 기대(바탕 refs/tp-srv/std128-h e72248414): F1 · F2 (손짠 줄 = 표준 부품 0). F3 = 지킴(바탕도 초록).
 * 지혜맥 DOM 0 — 쓰기만(탑이 srv 헤드리스) · 고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function boot(page, add, cls) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    await window[add]();
    const b = sec.querySelector('.' + cls); b.id = 'rB'; window.selectBlock(b.id); document.activeElement?.blur?.();
  }, { add, cls });
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"]', { state: 'attached' });
  return errs;
}
const fillUi = (page, colorId, prefix, parts) => page.evaluate(([colorId, prefix, parts]) => {
  const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
  const hex = document.getElementById(`${colorId}-hex`), eye = document.getElementById(`${prefix}-eye`), rm = document.getElementById(`${prefix}-remove`);
  return {
    std: f.querySelectorAll('.ui-fill[data-part="fill"]').length,
    inLayer: !!hex?.closest('.ui-fill[data-part="fill"] > .ui-fill-layer[data-fill-index="0"]') && f.contains(hex),
    eye: eye ? eye.getAttribute('aria-disabled') : 'none', rm: rm ? rm.getAttribute('aria-disabled') : 'none', rmWhy: !!rm?.title,
    parts: parts.every((p) => f.contains(document.getElementById(`${p}-hex`))),
  };
}, [colorId, prefix, parts]);

test('F1 채팅 Fill — 좌측 배경 = 표준 칠 줄 · 눈 막힘 · − 막힘+까닭 · 나머지 셋 그대로 Fill 안', async ({ page }) => {
  const errs = await boot(page, 'addChatBlock', 'chat-block');
  expect(await fillUi(page, 'chb-bg-left', 'chb-fill', ['chb-bg-right', 'chb-color-left', 'chb-color-right']))
    .toEqual({ std: 1, inLayer: true, eye: 'true', rm: 'true', rmWhy: true, parts: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F2 그래프 Fill — 라벨 색상 = 표준 칠 줄 · 눈 막힘 · − 막힘+까닭 · 카테고리 색 그대로 Fill 안', async ({ page }) => {
  const errs = await boot(page, 'addGraphBlock', 'graph-block');
  expect(await fillUi(page, 'grb-label', 'grb-fillsec', ['grb-xlabel']))
    .toEqual({ std: 1, inLayer: true, eye: 'true', rm: 'true', rmWhy: true, parts: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F3 왕복 — 채팅 좌측 배경 hex 입력 = dataset.bgLeft(옛 키) · 눈·− 눌러도 키 0', async ({ page }) => {
  const errs = await boot(page, 'addChatBlock', 'chat-block');
  await page.fill('#chb-bg-left-hex', '#ff0000'); await page.press('#chb-bg-left-hex', 'Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById('rB').dataset.bgLeft)).toBe('#ff0000');
  for (const id of ['chb-fill-eye', 'chb-fill-remove']) await page.evaluate((id) => document.getElementById(id)?.click(), id);
  expect(await page.evaluate(() => { const d = document.getElementById('rB').dataset; return [d.bgLeft, d.fillHidden ?? null]; })).toEqual(['#ff0000', null]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
