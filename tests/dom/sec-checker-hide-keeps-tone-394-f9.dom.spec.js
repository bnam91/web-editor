/* sec-checker-hide-keeps-tone-394-f9 — #394 빨 먼저(현빈 결정 · 탑 261219 · f9 시험 손 · 고칠 손 typo · 앱 0 · 바탕 train 01ebcfe16)
 *   원문: 섹션 체크 배경 «다크» 인 채 Hide 누름 → 톤 키(checkerTone) 걷힘 → 다시 켜면 라이트
 *   까닭(typo·f9 읽음): prop-section.js Checker 줄 단추 #sec-bg-img-empty = _chk(false) 고정 → 다크 켜짐 + Hide = 라이트로 바뀌고 체커 켜진 채 · checkerTone 지움
 *   H1 [빨] 다크 체커 → Hide(진짜 누름) = 체커 꺼짐(bgImgEmpty 없음) · checkerTone «dark» 그대로 · 단추 글 «Show checker»
 *   H2 [빨] 이어서 Show = 체커 켜짐 + 다크(checkerTone dark)
 *   HC [대조] 라이트 체커 → Hide = 꺼짐 · 다시 Show = 라이트(fill-12777 R8 길 · 지금 초)
 *   고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, dark) {
  const errs = await bootApp(page);
  await page.evaluate(async (dark) => {
    const s = await window.addSection(); s.id = 'sK'; s.dataset.bgImgEmpty = '1'; if (dark) s.dataset.checkerTone = 'dark'; else delete s.dataset.checkerTone;
    window.deselectAll(); window.selectSection(s); await window.showSectionProperties?.(s);
  }, dark);
  await expect.poll(() => page.evaluate(() => document.getElementById('sec-bg-img-empty')?.textContent.trim() ?? null), { message: '[전제] Checker 줄 = Hide checker' }).toBe('Hide checker');
  return errs;
}
const st = (page) => page.evaluate(() => { const s = document.getElementById('sK'); return { on: s.dataset.bgImgEmpty ?? null, tone: s.dataset.checkerTone ?? null, text: document.getElementById('sec-bg-img-empty')?.textContent.trim() ?? null }; });
async function press(page) {
  const b = page.locator('#panel-right #sec-bg-img-empty'); await b.scrollIntoViewIfNeeded(); await b.click();
  await f2(page);
}

test('H1·H2 [빨] #394 다크 체커 → Hide = 꺼짐 · 톤 dark 그대로 → Show = 다크', async ({ page }) => {
  const errs = await scene(page, true);
  await press(page);
  await expect.poll(() => st(page), { message: '★H1 다크 → Hide = 꺼짐 · checkerTone dark 그대로 · Show checker' }).toEqual({ on: null, tone: 'dark', text: 'Show checker' });
  await press(page);
  await expect.poll(() => st(page), { message: '★H2 다시 Show = 다크로 켜짐' }).toEqual({ on: '1', tone: 'dark', text: 'Hide checker' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('HC [대조] 라이트 체커 → Hide = 꺼짐 → Show = 라이트', async ({ page }) => {
  const errs = await scene(page, false);
  await press(page);
  await expect.poll(() => st(page), { message: 'HC 라이트 → Hide = 꺼짐' }).toEqual({ on: null, tone: null, text: 'Show checker' });
  await press(page);
  await expect.poll(() => st(page), { message: 'HC 다시 Show = 라이트' }).toEqual({ on: '1', tone: null, text: 'Hide checker' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
