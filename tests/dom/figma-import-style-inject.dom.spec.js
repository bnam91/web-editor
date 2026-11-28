/* figma-import-style-inject — 0.9.13 FIGMA-IMPORT-STYLE-INJECTION-01 «Figma JSON 파일 가져오기» 주입 막기(보안)
 *   싱크 = js/io/import-figma-json.js convertFrameToSectionHTML(style="…" 에 JSON 값 그대로) → insertAdjacentHTML · 미리보기 목록 innerHTML(폭·높이).
 * 칸:
 *   FI1 악성 글꼴·크기·색·배경·그림 src 든 프레임 가져오기 → onerror 안 돎(__pwn 없음) · 새 섹션에 img 0 · 글 블럭은 들어옴(글 그대로)
 *   FI2 미리보기 목록(파일 고르기 길) — 폭·높이에 태그 → 목록에 img 0 · onerror 안 돎 · 숫자만 보임
 *   FI3 프레임 이름에 <img …> → 섹션 data-name 은 글자 그대로 · 태그 안 생김(_escapeAttr 는 속성 안 · < 남아도 안전함을 파싱 DOM 으로 가름)
 *   FI4 [음성] 정상 프레임(Inter · 12px · #ffffff) → 그 스타일 그대로
 * 바닥(13a6a5c8e) 대조: FI1·FI2 빨강 예측.
 * ⛔고정 대기 0(조건 대기 · rAF 두 번은 «이미지 오류 사건이 돌 틈»).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const EVIL = "x'><img src=x onerror=window.__pwn=1>";
const BAD = '36px"><img src=x onerror=window.__pwn=2>';
const settle = (page) => page.evaluate(() => new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 50)));

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(() => { delete window.__pwn; });
  return errs;
}
const imp = (page, frames) => page.evaluate(async (frames) => {
  const before = new Set([...document.querySelectorAll('#canvas .section-block')].map((s) => s.id));
  (await import('/js/io/import-figma-json.js')).importFigmaFrames(frames);
  return [...document.querySelectorAll('#canvas .section-block')].filter((s) => !before.has(s.id)).map((s) => s.id);
}, frames);

test('FI1 악성 값 → onerror 안 돎 · img 0 · 글은 들어옴', async ({ page }) => {
  await setup(page);
  const ids = await imp(page, [{ name: 'F', width: 860, background: 'red;"><img src=x onerror=window.__pwn=3>', children: [
    { type: 'TEXT', x: 0, y: 0, width: 100, height: 20, text: '안전한 글', style: { fontSize: BAD, fontFamily: EVIL, color: 'red;"><img src=x onerror=window.__pwn=4>', letterSpacing: BAD, lineHeight: BAD } },
    { type: 'IMAGE', x: 0, y: 100, width: 10, height: BAD, imageData: 'x" onerror="window.__pwn=5' }] }]);
  expect(ids.length).toBe(1);
  await settle(page);
  expect(await page.evaluate(() => window.__pwn)).toBeUndefined();
  expect(await page.evaluate((id) => document.getElementById(id).querySelectorAll('img').length, ids[0])).toBe(0);
  expect(await page.evaluate((id) => [...document.getElementById(id).querySelectorAll('.text-block')].map((t) => t.innerText.trim()), ids[0])).toEqual(['안전한 글']);
});

test('FI2 미리보기 목록 — 폭·높이 태그 → img 0', async ({ page }) => {
  await setup(page);
  await page.evaluate(async (BAD) => {
    const json = JSON.stringify({ frames: [{ name: 'F', width: '<img src=x onerror=window.__pwn=6>', height: BAD, children: [] }] });
    const m = await import('/js/io/import-figma-json.js');
    const file = new File([json], 'evil.json', { type: 'application/json' });
    m.openFigmaImportPreview({ target: { files: [file], value: 'x' } });
  }, BAD);
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#figma-import-list .figma-sec-row').length)).toBe(1);
  await settle(page);
  expect(await page.evaluate(() => document.querySelectorAll('#figma-import-list img').length)).toBe(0);
  expect(await page.evaluate(() => window.__pwn)).toBeUndefined();
  expect(await page.evaluate(() => document.querySelector('#figma-import-list .figma-sec-row').innerText)).toMatch(/860×780/);
  await page.evaluate(() => window.closeFigmaImportModal?.());
});

test('FI3 프레임 이름 태그 → data-name 글자 그대로 · 태그 0', async ({ page }) => {
  await setup(page);
  const nm = '<img src=x onerror=window.__pwn=7>';
  const ids = await imp(page, [{ name: nm, width: 860, children: [] }]);
  await settle(page);
  expect(await page.evaluate((id) => document.getElementById(id).dataset.name, ids[0])).toBe(nm);
  expect(await page.evaluate((id) => document.getElementById(id).querySelectorAll('img').length, ids[0])).toBe(0);
  expect(await page.evaluate(() => window.__pwn)).toBeUndefined();
});

test('FI4 [음성] 정상 값 그대로', async ({ page }) => {
  const errs = await setup(page);
  const ids = await imp(page, [{ name: 'Ok', width: 860, children: [{ type: 'TEXT', x: 0, y: 0, width: 100, height: 20, text: '정상', style: { fontSize: 12, fontWeight: 400, color: '#ffffff', fontFamily: 'Inter' } }] }]);
  const st = await page.evaluate((id) => { const e = document.getElementById(id).querySelector('.text-block > div'); return { fs: e.style.fontSize, c: e.style.color, ff: e.style.fontFamily }; }, ids[0]);
  expect(st).toEqual({ fs: '12px', c: 'rgb(255, 255, 255)', ff: 'Inter, sans-serif' });
  expect(errs).toEqual([]);
});
