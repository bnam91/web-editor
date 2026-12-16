/* frame-grid-253-cell-paste-out-red.dom.spec.js — 시트 0.9.15 253행 T2-15510-25 «칸도 결국 프레임 → 복사해 그리드 밖에 붙여넣기 가능하게(재사용)» 빨 먼저
 *   (intel-탑-b-ngopen · 지디 판 261216 ④ = (가) 칸 통째 프레임 하나(꾸밈 + 안 블럭 · Figma 프레임 복사 꼴) · 바탕 ng 25578fbfa · 앱 0)
 *   복사·붙이기 = ClipboardEvent 합성만(진짜 키 0 · 시스템 클립보드 0 · _ng-clip-scene) · 섹션 고름 = selectSection(고름 길은 이 판 밖)
 *   지금: 한 칸 고름 copy = 블럭 복사 길(copySelected · 칸 범위 클립 frameGridCopyCells 는 .fg-cell-selected 범위만 — 첫 ×3 에서 앎) → 섹션 paste 결과를 R1 이 잼
 *   R1 칸 B(체크 배경 + 글 «칸 B 글») 고름 → copy → 섹션 고름 → paste = 섹션에 그리드 밖 프레임 하나 새로(칸 아님 · 그리드 아님) · 안에 «칸 B 글» · 체크 배경(bgImgEmpty 1) 따라옴
 *        · 그리드 그대로(2×2 · 칸 글 그대로) · ⌘Z 한 번 = 새 프레임 0
 *   K1 [대조] 칸 A copy → 빈 칸 11 고르고 paste = 칸 11 에 «칸 A 글»(#277 K1 과 같은 길)
 *   ×3(인텔 자물쇠 · 셋째 판): R1 빨 3/3 = 새 프레임에 «칸 B 글» 은 옴 · 체크 배경(bgImgEmpty) 안 따라옴 · K1 초 3/3
 *     (첫·둘째 판 = 시험 자 실수: 한 칸 copy 를 칸 클립으로 짐작 · 섹션의 글 감싼 프레임까지 셈 → 고침)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-253-cell-paste-out-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, clip, pickCell, grid } = require('./_ng-clip-scene.js');

/* 섹션에 있는, 그리드·칸이 아닌 «새» 프레임들(붙이기 전에 있던 것 = window.__pre 빼고 — 글 감싼 프레임이 섹션에 이미 있음 · 첫 다시 판에서 앎) */
const markPre = (page, s) => page.evaluate((sec) => { window.__pre = new Set(document.getElementById(sec).querySelectorAll('.frame-block')); }, s.sec);
const outFrames = (page, s) => page.evaluate(({ host, sec }) => [...document.getElementById(sec).querySelectorAll('.frame-block')]
  .filter((f) => f.dataset.textFrame !== 'true')   // 글 감싼 틀(data-text-frame · 붙인 칸 프레임 안)은 «새 프레임» 아님 — pos 595c441eb 탐침2
  .filter((f) => !(window.__pre || new Set()).has(f) && f.id !== host && !document.getElementById(host).contains(f) && f.dataset.gridCell !== 'true' && f.dataset.layout !== 'grid')
  .map((f) => ({ text: [...f.querySelectorAll('.text-block')].map((t) => t.textContent.trim()), checker: f.dataset.bgImgEmpty === '1' })), s);

test('K1 [대조] 칸 A copy → 빈 칸 11 고르고 paste = 칸 11 에 칸 A 글', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 0); await clip(page, 'copy');
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);   // 고름 놓음(다음 첫 클릭 = 그리드)
  await pickCell(page, s, 3); await clip(page, 'paste'); await settle(page);
  expect((await grid(page, s.host)).text, 'K1 칸 11 = 칸 A 글(#277 K1 과 같은 길)').toEqual(['00:칸 A 글', '01:칸 B 글', '10:', '11:칸 A 글']);
  expect(s.errs).toEqual([]);
});

test('R1 칸 B copy → 섹션 고르고 paste = 그리드 밖 프레임 하나(꾸밈 + 안 블럭) · 그리드 그대로 · ⌘Z 한 번 = 0', async ({ page }) => {
  const s = await scene(page);
  const g0 = await grid(page, s.host);
  expect(g0.text, '[전제] 2×2 · 칸 A·B 글').toEqual(['00:칸 A 글', '01:칸 B 글', '10:', '11:']);
  await pickCell(page, s, 1); await clip(page, 'copy');
  await page.evaluate((sec) => { window.deselectAll(); window._activeFrame = null; window.selectSection(document.getElementById(sec)); }, s.sec); await frames2(page);
  expect(await page.evaluate((sec) => document.getElementById(sec).classList.contains('selected') && !document.querySelector('#canvas .frame-block.selected'), s.sec), '[전제] 섹션만 고름').toBe(true);
  await markPre(page, s);
  await clip(page, 'paste'); await settle(page); await frames2(page);
  expect(await outFrames(page, s), 'R1 섹션에 새 프레임 하나 = 칸 B 글 + 체크 배경').toEqual([{ text: ['칸 B 글'], checker: true }]);
  expect(await grid(page, s.host), 'R1 그리드 그대로').toEqual(g0);
  expect(await page.evaluate(() => window.__osWrites >= 0), '[전제] OS 클립 쓰기 막힘').toBe(true);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z'); await settle(page);
  expect(await outFrames(page, s), 'R1 ⌘Z 한 번 = 새 프레임 0').toEqual([]);
  expect(s.errs).toEqual([]);
});
