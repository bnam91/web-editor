/* figma-file-import-undo — 0.9.14 146 FIGMA-FILE-IMPORT-CLEARS-HISTORY-01
 *   입구 = Figma JSON 파일 가져오기 doFigmaImport(모달 확인) → importFigmaFrames(frames, checked).
 *   옛 길: rebindAll() 기본 = clearHistory → 가져온 뒤 ⌘Z 로 «가져오기 전»에 못 감(쟝 실측 이력 len 4→2).
 * 칸:
 *   FI1 ⌘Z 한 번 = 가져오기 전 섹션 수 · ⌘⇧Z = 가져온 뒤(섹션 이름 그대로)
 *   FI2 [지킴] 왕복 뒤 캔버스 바이트 = 가져온 직후와 같음(가져오기 결과 무변)
 *   (⌘V 길 = figma-clipboard-paste FP7 그대로)
 * ⛔고정 대기 0(expect.poll).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const FRAMES = [{ name: '파일 가져오기', width: 860, children: [{ type: 'TEXT', x: 0, y: 0, width: 100, height: 20, text: '가', style: { fontSize: 36 } }] }];

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    for (let i = 0; i < 3; i++) await window.addSection();
    window.pushHistory?.('장면');
    document.activeElement?.blur?.();
  });
  return errs;
}
const secCount = (page) => page.evaluate(() => document.querySelectorAll('#canvas .section-block').length);
const canvasHtml = (page) => page.evaluate(() => document.getElementById('canvas').innerHTML);
/* 모달 확인 단추와 같은 길 — 미리보기 체크칸 하나 + doFigmaImport */
const fileImport = (page) => page.evaluate((frames) => {
  window._figmaImportData = { frames };
  const box = document.createElement('div'); box.id = '__fi';
  box.innerHTML = '<input type="checkbox" class="figma-import-cb" data-idx="0" checked>';
  document.body.appendChild(box);
  window.doFigmaImport();
  box.remove();
  window.deselectAll?.();
}, FRAMES);

test('FI1 파일 가져오기 → ⌘Z 한 번 = 가져오기 전 · ⌘⇧Z = 가져온 뒤', async ({ page }) => {
  const errs = await scene(page);
  await fileImport(page);
  await expect.poll(() => secCount(page)).toBe(4);
  await page.keyboard.press('Meta+z');
  await expect.poll(() => secCount(page), '★가져오기 전으로 못 감(rebindAll 이 이력을 지움)').toBe(3);
  await page.keyboard.press('Meta+Shift+z');
  await expect.poll(() => secCount(page)).toBe(4);
  expect(await page.evaluate(() => [...document.querySelectorAll('#canvas .section-block')].pop().dataset.name)).toBe('파일 가져오기');
  expect(errs).toEqual([]);
});

test('FI2 [지킴] ⌘Z·⌘⇧Z 왕복 뒤 캔버스 = 가져온 직후 그대로', async ({ page }) => {
  await scene(page);
  await fileImport(page);
  await expect.poll(() => secCount(page)).toBe(4);
  const h0 = await canvasHtml(page);
  await page.keyboard.press('Meta+z');
  await expect.poll(() => secCount(page)).toBe(3);
  await page.keyboard.press('Meta+Shift+z');
  await expect.poll(() => secCount(page)).toBe(4);
  expect(await canvasHtml(page)).toBe(h0);
});
