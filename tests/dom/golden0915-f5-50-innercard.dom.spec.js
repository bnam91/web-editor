/* golden0915-f5-50-innercard.dom.spec.js — 0.9.15 목표 패널 정답지 · innercard(ctgt 50.tsv · f5 · 지디 261212 06:0x B)
 *   근거 줄: 50:2 content = 줄마다 글 칸(.icd-line-input · 꼴 그대로) · Component 절 = content 하나 · 그림자 = Effects(Design 탭 · 이 정답지 밖) */
const { test, expect } = require('@playwright/test');
const G = require('./_golden0915-f5.js');
const ADD = 'addInnerCardBlock()', CLS = 'innercard-block';

// ★지금도 맞음(짐작 · 정적 · 판 0) — 목표 = 지금 꼴(content 하나 · 줄 글 칸 · 50:2 «꼴 그대로») · 빨 거리 = 한글 라벨 있으면 그 줄만
test('G50-1 Component 절 = content 하나 · 줄 글 칸 · 한글 0', async ({ page }) => {
  const errs = await G.scene(page, ADD, CLS);
  await G.expectSecOrder(page, ['content']);
  expect(await page.locator('#panel-right .prop-section[data-sec="content"] .icd-line-input').count(), '줄 글 칸 ≥ 1').toBeGreaterThanOrEqual(1);
  await G.expectNoHangul(page);
  expect(errs, errs.join(' | ')).toEqual([]);
});
